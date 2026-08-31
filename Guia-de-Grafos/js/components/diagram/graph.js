/*
 * graph.js — EX.Diagram.graph: grafo de nós e arestas com POSIÇÕES DADAS (SVG).
 *
 * Diferente de tree.js (layout automático), aqui o autor informa x,y de cada nó.
 * Bom para grafos genéricos: dependências, redes, fluxo, máquinas simples.
 *
 * Geometria (R2): laços, arestas paralelas/opostas com curvatura, revelação
 * estável por flags (active, shown, highlight, marked). Cores só via tokens.
 *
 * Legibilidade (R16): o desenho acontece em TRÊS PASSADAS — arestas, depois
 * rótulos de aresta, depois vértices — para que nada fique escondido por baixo
 * do que é desenhado depois. Rótulos usam pílula de fundo (svg.label) e o
 * conjunto em foco pode escurecer o resto do grafo (opts.focus / opts.dim).
 */
(function () {
  "use strict";
  var EX = (window.EX = window.EX || {});
  EX.Diagram = EX.Diagram || {};

  // Tamanhos em unidades do viewBox. O SVG costuma ser reduzido para caber na
  // coluna visual, então valores pequenos demais ficam ilegíveis na tela.
  var SIZE = {
    edgeLabel: 15,
    nodeLabel: 18,
    nodeLabelLong: 14,
  };

  var DIM_OPACITY = 0.3;

  function toSet(v) {
    var set = {};
    if (!v) return set;
    if (v instanceof Array || (v && typeof v.forEach === "function")) {
      v.forEach(function (k) {
        if (k == null) return;
        if (Array.isArray(k)) set[k[0] + "|" + k[1]] = true;
        else set[k] = true;
      });
    } else if (typeof v === "object") {
      for (var k in v) if (v.hasOwnProperty(k)) set[k] = true;
    }
    return set;
  }

  function isEmpty(set) {
    for (var k in set) if (set.hasOwnProperty(k)) return false;
    return true;
  }

  function undirectedKey(a, b) {
    return a < b ? a + "|" + b : b + "|" + a;
  }

  function edgeKeys(e) {
    var keys = [e.from + "|" + e.to, e.to + "|" + e.from];
    if (e.id != null) keys.push(String(e.id));
    return keys;
  }

  function inSet(set, keys) {
    for (var i = 0; i < keys.length; i++) if (set[keys[i]]) return true;
    return false;
  }

  function edgeVisible(e, i, shown) {
    if (shown == null || shown === Infinity) return true;
    if (typeof shown === "number") return i < shown;
    return inSet(toSet(shown), edgeKeys(e));
  }

  /*
   * Vértice ALHEIO no caminho de uma aresta reta.
   *
   * Quando três vértices são colineares (acontece em vários layouts de prova),
   * a aresta das pontas passa POR CIMA do vértice do meio — às vezes a zero
   * de distância. Como os vértices são pintados por último, com fundo opaco,
   * o leitor vê a aresta entrar e sair do círculo e lê como se fosse
   * incidente: 1—4 vira 1—3—4, e num passo de emparelhamento isso muda a
   * resposta que o aluno enxerga.
   *
   * Devolve o desvio (bend) que tira a curva de cima do bloqueador, com sinal
   * apontando para o lado oposto a ele, ou 0 quando o caminho está livre.
   */
  function detourAround(a, b, fromId, toId, nodes, pos) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var len2 = dx * dx + dy * dy;
    if (!len2) return 0;
    var len = Math.sqrt(len2);
    var worst = 0, worstSide = 1;
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.id === fromId || n.id === toId) continue;
      var p = pos[n.id];
      if (!p) continue;
      var t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
      if (t <= 0.08 || t >= 0.92) continue; // perto das pontas não atrapalha
      var cross = (dx * (p.y - a.y) - dy * (p.x - a.x)) / len;
      var dist = Math.abs(cross);
      var need = p.r + 8;
      if (dist >= need) continue;
      var clearance = need - dist;
      if (clearance > worst) {
        worst = clearance;
        // empurra para o lado OPOSTO ao bloqueador; em cima da linha (cross
        // ~ 0) escolhe um lado fixo, para o desenho ser determinístico
        worstSide = cross > 0.5 ? -1 : 1;
      }
    }
    if (!worst) return 0;
    // a quadrática passa a bend/2 da corda: dobra a folga necessária
    return worstSide * 2 * worst;
  }

  /*
   * Conjunto em foco: quem NÃO está nele é escurecido quando opts.focus é
   * verdadeiro. Por padrão deriva de active + highlight + marked + pontas de
   * activeEdges; opts.focusNodes substitui essa derivação por uma lista
   * explícita. A derivação automática não dá conta de dois casos comuns:
   *   - o passo destaca TODOS os vértices e focus vira um no-op silencioso;
   *   - o passo mostra um CORTE, e toda aresta do corte tem, por definição,
   *     uma ponta fora do conjunto — logo era escurecida justamente a aresta
   *     que o passo queria mostrar.
   * opts.dim (lista explícita) sempre escurece, mesmo sem focus.
   */
  function focusSet(edges, activeN, markedN, hi, activeE) {
    var set = {};
    var k;
    for (k in activeN) if (activeN.hasOwnProperty(k)) set[k] = true;
    for (k in markedN) if (markedN.hasOwnProperty(k)) set[k] = true;
    for (k in hi) if (hi.hasOwnProperty(k)) set[k] = true;
    if (!isEmpty(activeE)) {
      edges.forEach(function (e) {
        if (inSet(activeE, edgeKeys(e))) {
          set[e.from] = true;
          set[e.to] = true;
        }
      });
    }
    return set;
  }

  /*
   * EX.Diagram.graph(svg, spec, opts)
   *   spec:
   *     nodes: [{ id, label, x, y, r?, fill?, stroke?, title? }]
   *     edges: [{ from, to, id?, label?, directed?, color?, dashed?, kind?, title? }]
   *   opts:
   *     view:        [w,h] (default: 600x400)
   *     directed:    se true, arestas sem `directed` explícito viram setas
   *     highlight:   [ids] nós de interesse (accent)
   *     active:      [ids] nós do passo atual (amarelo)
   *     marked:      [ids] nós confirmados/visitados (verde)
   *     activeEdges: ids | "A|B" | [A,B]
   *     shown:       número (primeiras N arestas) | lista de ids/"A|B"
   *     nodeRadius:  raio padrão (default 26)
   *     kindColors:  { kind: cssColor }
   *     focus:       true escurece tudo que não está em foco no passo
   *     focusNodes:  [ids] conjunto EXPLÍCITO em foco (substitui a derivação)
   *     focusEdges:  arestas que ficam acesas mesmo cruzando a fronteira do
   *                  foco (ex.: as arestas de um corte)
   *     dim:         [ids] nós a escurecer explicitamente
   *     plainLabels: true desliga a pílula atrás dos rótulos de aresta
   *   Retorna mapa id -> {x,y}.
   */
  EX.Diagram.graph = function (svg, spec, opts) {
    opts = opts || {};
    spec = spec || {};
    var nodes = spec.nodes || [];
    var edges = spec.edges || [];
    var R = opts.nodeRadius || 26;

    var view = opts.view || [600, 400];
    svg.view(view[0], view[1]);

    var pos = {};
    nodes.forEach(function (n) {
      pos[n.id] = { x: n.x, y: n.y, r: n.r || R };
    });

    var hi = toSet(opts.highlight);
    var activeN = toSet(opts.active);
    var markedN = toSet(opts.marked);
    var activeE = toSet(opts.activeEdges);
    var dimN = toSet(opts.dim);
    var kindColors = opts.kindColors || {};

    var focusE = toSet(opts.focusEdges);
    var focus = null;
    if (opts.focusNodes) {
      var explicit = toSet(opts.focusNodes);
      if (!isEmpty(explicit)) focus = explicit;
    } else if (opts.focus) {
      var f = focusSet(edges, activeN, markedN, hi, activeE);
      // se o conjunto derivado cobre todo mundo, focus não teria efeito:
      // melhor não escurecer nada do que fingir que escureceu.
      var covers = true;
      nodes.forEach(function (n) { if (!f[n.id]) covers = false; });
      if (!isEmpty(f) && !covers) focus = f;
    }
    function nodeDimmed(id) {
      if (dimN[id]) return true;
      return !!focus && !focus[id];
    }
    function edgeDimmed(e, on) {
      if (on) return false;
      if (!isEmpty(focusE) && inSet(focusE, edgeKeys(e))) return false;
      if (dimN[e.from] || dimN[e.to]) return true;
      return !!focus && !(focus[e.from] && focus[e.to]);
    }

    var buckets = {};
    edges.forEach(function (e, i) {
      if (!pos[e.from] || !pos[e.to]) return;
      if (!edgeVisible(e, i, opts.shown)) return;
      var key = undirectedKey(e.from, e.to);
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(i);
    });

    // Inventário do que foi desenhado, para a camada de interação amarrar
    // ouvintes sem redesenhar (ver js/grafos/interact.js).
    var parts = { nodes: [], edges: [] };
    var edgeParts = {};

    // ---- Passada 1: arestas (os rótulos ficam para a passada 2) ----
    var pendingLabels = [];
    edges.forEach(function (e, i) {
      var a = pos[e.from], b = pos[e.to];
      if (!a || !b) return;
      if (!edgeVisible(e, i, opts.shown)) return;

      var keys = edgeKeys(e);
      var on = inSet(activeE, keys);
      var directed = e.directed != null ? !!e.directed : !!opts.directed;
      /*
       * Aresta em foco: se ela já tem cor de CLASSE (árvore, retorno, corte,
       * residual), a classe manda — era justamente no passo que explica a
       * classificação que o amarelo apagava essa informação. Sem classe, o
       * amarelo marca o foco. Em ambos os casos a espessura sobe.
       */
      var color = e.color || kindColors[e.kind] || (on ? "var(--yellow)" : "var(--ink-dim)");
      var sw = on ? 3.4 : 2;
      var dashed = e.dashed;
      var faded = edgeDimmed(e, on);
      var alpha = faded ? DIM_OPACITY : on ? 1 : 0.85;

      var bucket = buckets[undirectedKey(e.from, e.to)] || [i];
      var slot = bucket.indexOf(i);
      if (slot < 0) slot = 0;
      var nPar = bucket.length;
      /*
       * A perpendicular p = (-uy, ux) inverte de sinal junto com a direção da
       * aresta. Sem o fator canônico abaixo, u→v e v→u caem no MESMO ponto de
       * controle (mid + p·b == mid + (−p)·(−b)) e as duas antiparalelas ficam
       * uma exatamente por cima da outra — o que apagava a ida ou a volta em
       * toda rede residual. O sinal fixado pela ordem dos ids desfaz o empate.
       */
      var canon = String(e.from) < String(e.to) ? 1 : -1;
      /*
       * Com 3+ arestas no mesmo par, o passo de 28 punha o rótulo do arco do
       * meio a 13 da corda e o do vizinho a 27 — 14 unidades de separação
       * contra uma pílula de 21 de altura, ou seja, colisão garantida
       * qualquer que seja a posição dos vértices (provado por enumeração).
       * O passo maior abre espaço para os rótulos; com 1 ou 2 arestas nada
       * muda, que é o caso de 4634 das arestas do material.
       */
      var step = nPar >= 3 ? 46 : 28;
      var bend = (slot - (nPar - 1) / 2) * step * canon;

      // O rótulo herda a cor da aresta: assim o número fica visualmente
      // colado ao arco a que pertence (árvore verde, retorno laranja, corte
      // vermelho), em vez de todos saírem cinza.
      var tinted = e.color || kindColors[e.kind];
      var labelColor = on ? "var(--ink)" : tinted || "var(--ink-dim)";

      var slotKey = "e" + i;
      var mine = { from: e.from, to: e.to, label: e.label, directed: directed, els: [], hit: null };
      parts.edges.push(mine);
      edgeParts[slotKey] = mine;

      if (e.from === e.to) {
        var loop = drawLoop(svg, a, slot, nPar, directed, color, sw, dashed, alpha);
        mine.els.push(loop);
        if (loop.head) mine.els.push(loop.head);
        // o laço também precisa de alvo gordo, como as demais arestas
        mine.hit = svg.path(loop.attrs && loop.attrs.d ? loop.attrs.d : loop.getAttribute("d"), {
          stroke: "var(--ink)", strokeWidth: 16, fill: "none", opacity: 0,
        });
        if (mine.hit.style) mine.hit.style.pointerEvents = "all";
        if (e.title != null && svg.describe) svg.describe(mine.hit, e.title);
        if (e.title != null && svg.describe) svg.describe(loop, e.title);
        if (e.label != null) {
          pendingLabels.push({
            x: loop.labelX, y: loop.labelY, text: e.label,
            color: labelColor, on: on, alpha: alpha, owner: mine,
          });
        }
        return;
      }

      var dx = b.x - a.x, dy = b.y - a.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len, uy = dy / len;
      var x1 = a.x + ux * a.r, y1 = a.y + uy * a.r;
      var x2 = b.x - ux * b.r, y2 = b.y - uy * b.r;
      var head = 10 + sw * 1.5;
      var drawn;

      if (Math.abs(bend) < 1 && nPar === 1) {
        var detour = detourAround(a, b, e.from, e.to, nodes, pos);
        if (detour) {
          // grampeia para o ponto de controle não sair do viewBox
          var pxd = -uy, pyd = ux;
          var mxd = (x1 + x2) / 2, myd = (y1 + y2) / 2;
          var maxAbs = Math.abs(detour);
          if (pxd) {
            var lim = pxd > 0 ? (view[0] - 4 - mxd) / pxd : (4 - mxd) / pxd;
            if (lim > 0) maxAbs = Math.min(maxAbs, Math.abs(lim));
          }
          if (pyd) {
            var limY = pyd > 0 ? (view[1] - 4 - myd) / pyd : (4 - myd) / pyd;
            if (limY > 0) maxAbs = Math.min(maxAbs, Math.abs(limY));
          }
          bend = (detour > 0 ? 1 : -1) * maxAbs;
        }
      }
      if (Math.abs(bend) < 1 && nPar === 1) {
        if (directed) {
          drawn = svg.arrow(x1, y1, x2, y2, {
            color: color, strokeWidth: sw, dashed: dashed, head: head, opacity: alpha,
          });
        } else {
          drawn = svg.line(x1, y1, x2, y2, {
            stroke: color, strokeWidth: sw, dashed: dashed, opacity: alpha,
          });
        }
        mine.els.push(drawn);
        // Alvo de acerto: o traço visível tem 2 unidades, o que dá ~1,3 px na
        // tela depois da redução do SVG — impossível de acertar com o mouse e
        // mais ainda com o dedo. Esta linha transparente e grossa recebe o
        // ponteiro sem aparecer no desenho (nem no teste de bounds, que já
        // contabiliza os mesmos extremos da aresta visível).
        mine.hit = svg.line(x1, y1, x2, y2, {
          stroke: "var(--ink)", strokeWidth: 16, opacity: 0,
        });
        // opacity 0 sozinho não garante hit-test em todo navegador
        if (mine.hit.style) mine.hit.style.pointerEvents = "all";
        if (e.title != null && svg.describe) svg.describe(mine.hit, e.title);
        if (e.title != null && svg.describe) svg.describe(drawn, e.title);
        if (e.label != null) {
          // desloca perpendicularmente para o rótulo não cobrir a linha
          pendingLabels.push({
            x: (x1 + x2) / 2 - uy * 12,
            y: (y1 + y2) / 2 + ux * 12,
            text: e.label, color: labelColor, on: on, alpha: alpha, owner: mine,
          });
        }
        return;
      }

      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      var px = -uy, py = ux;
      var cxp = mx + px * bend, cyp = my + py * bend;
      drawn = svg.path("M " + x1 + " " + y1 + " Q " + cxp + " " + cyp + " " + x2 + " " + y2, {
        stroke: color, strokeWidth: sw, fill: "none", dashed: dashed, opacity: alpha,
      });
      mine.els.push(drawn);
      mine.hit = svg.path("M " + x1 + " " + y1 + " Q " + cxp + " " + cyp + " " + x2 + " " + y2, {
        stroke: "var(--ink)", strokeWidth: 16, fill: "none", opacity: 0,
      });
      if (mine.hit.style) mine.hit.style.pointerEvents = "all";
      if (e.title != null && svg.describe) svg.describe(mine.hit, e.title);
      if (e.title != null && svg.describe) svg.describe(drawn, e.title);
      if (directed) {
        var tx = x2 - cxp, ty = y2 - cyp;
        var tlen = Math.sqrt(tx * tx + ty * ty) || 1;
        mine.els.push(svg.arrow(
          x2 - (tx / tlen) * 10,
          y2 - (ty / tlen) * 10,
          x2, y2,
          { color: color, strokeWidth: sw, head: head, opacity: alpha }
        ));
      }
      if (e.label != null) {
        // o meio de uma quadrática está a bend/2 do meio da corda; afasta o
        // rótulo a partir DAÍ, não a partir do ponto de controle
        var half = bend / 2;
        var away = half + (bend >= 0 ? 13 : -13);
        pendingLabels.push({
          x: mx + px * away, y: my + py * away,
          text: e.label, color: labelColor, on: on, alpha: alpha, owner: mine,
        });
      }
    });

    // ---- Passada 2: rótulos de aresta, por cima de todas as arestas ----
    pendingLabels.forEach(function (L) {
      if (opts.plainLabels || !svg.label) {
        L.owner.els.push(svg.text(L.x, L.y, String(L.text), {
          size: SIZE.edgeLabel, color: L.color, mono: true, opacity: L.alpha,
        }));
        return;
      }
      L.owner.els.push(svg.label(L.x, L.y, String(L.text), {
        size: SIZE.edgeLabel,
        color: L.color,
        mono: true,
        weight: L.on ? 700 : null,
        haloStroke: L.on ? "var(--yellow)" : "var(--border-soft)",
        haloOpacity: L.alpha * 0.92,
      }));
    });

    // ---- Passada 3: vértices, sempre por cima ----
    nodes.forEach(function (n) {
      var p = pos[n.id];
      var role = activeN[n.id] ? "active" : markedN[n.id] ? "marked" : hi[n.id] ? "highlight" : "idle";
      var fill = n.fill || (
        role === "active" ? "var(--yellow-soft)" :
        role === "marked" ? "var(--green-soft)" :
        role === "highlight" ? "var(--accent-soft)" :
        "var(--bg-soft)"
      );
      /*
       * idle usava var(--accent), o mesmo de highlight — os dois papéis eram
       * indistinguíveis (só 1px de traço os separava, e o SVG chega reduzido a
       * 0,4x no celular). idle passa a ser neutro e accent fica reservado ao
       * vértice destacado.
       */
      var stroke = n.stroke || (
        role === "active" ? "var(--yellow)" :
        role === "marked" ? "var(--green)" :
        role === "highlight" ? "var(--accent)" :
        "var(--ink-dim)"
      );
      var sw = role === "idle" ? 2 : 3;
      var alpha = nodeDimmed(n.id) ? DIM_OPACITY : 1;

      var mineN = { id: n.id, label: n.label == null ? n.id : n.label, els: [], hit: null };
      parts.nodes.push(mineN);

      // anel externo destaca o vértice do passo sem mexer no layout
      if (role === "active" && alpha === 1) {
        mineN.els.push(svg.circle(p.x, p.y, p.r + 4, {
          fill: "none", stroke: stroke, strokeWidth: 1.5, opacity: 0.45,
        }));
      }
      var circ = svg.circle(p.x, p.y, p.r, {
        fill: fill, stroke: stroke, strokeWidth: sw, opacity: alpha,
      });
      mineN.els.push(circ);
      mineN.hit = circ;
      /*
       * O tooltip precisa dizer algo que o desenho NÃO diz. Repetir o rótulo
       * que já está dentro do círculo é informação zero; grau e vizinhança são
       * o que o aluno tenta contar a olho. Usa parts.edges — só as arestas
       * REALMENTE desenhadas neste passo —, senão com `shown` o tooltip
       * entregaria arestas que o passo ainda não revelou.
       */
      if (svg.describe) {
        svg.describe(circ, n.title != null ? n.title : describeNode(n, parts.edges));
      }
      var label = n.label == null ? n.id : String(n.label);
      var txt = svg.text(p.x, p.y, label, {
        weight: 700,
        size: label.length > 3 ? SIZE.nodeLabelLong : SIZE.nodeLabel,
        color: "var(--ink)",
        opacity: alpha,
      });
      // o rótulo não deve roubar o ponteiro do círculo
      if (txt && txt.style) txt.style.pointerEvents = "none";
      mineN.els.push(txt);

      /*
       * Alvo de toque: o círculo visível tem raio 26, o que dá ~10 px de raio
       * no celular — abaixo de qualquer recomendação de alvo tátil. Este
       * círculo invisível amplia a área sensível. Só é criado quando cabe
       * inteiro no viewBox, para não empurrar o bounding box do desenho.
       */
      var padHit = 10;
      if (
        p.x - p.r - padHit >= 0 && p.y - p.r - padHit >= 0 &&
        p.x + p.r + padHit <= view[0] && p.y + p.r + padHit <= view[1]
      ) {
        var big = svg.circle(p.x, p.y, p.r + padHit, {
          fill: "var(--ink)", stroke: "none", opacity: 0, cls: "ex-node-hit",
        });
        if (big.style) big.style.pointerEvents = "all";
        mineN.hit = big;
      }
    });

    if (typeof opts.onParts === "function") opts.onParts(parts);

    var out = {};
    for (var k in pos) if (pos.hasOwnProperty(k)) out[k] = { x: pos[k].x, y: pos[k].y };
    return out;
  };

  /*
   * Texto do <title> de um vértice: rótulo, grau e vizinhos. Em dígrafo separa
   * entrada e saída, que é a distinção que os alunos mais erram.
   */
  function describeNode(n, drawnEdges) {
    var id = n.id;
    var label = n.label == null ? id : n.label;
    var outs = [], ins = [], undirected = [];
    (drawnEdges || []).forEach(function (e) {
      if (e.from === id && e.to === id) {
        undirected.push("laço");
        return;
      }
      if (e.from === id) (e.directed ? outs : undirected).push(String(e.to));
      else if (e.to === id) (e.directed ? ins : undirected).push(String(e.from));
    });
    var bits = [String(label)];
    if (undirected.length) {
      bits.push("grau " + undirected.length);
      bits.push("vizinhos: " + undirected.join(", "));
    }
    if (outs.length) bits.push("saída (" + outs.length + "): " + outs.join(", "));
    if (ins.length) bits.push("entrada (" + ins.length + "): " + ins.join(", "));
    if (bits.length === 1) bits.push("sem aresta desenhada neste passo");
    return bits.join(" · ");
  }

  EX.Diagram.graphSizes = SIZE;

  /*
   * Laço (aresta de um vértice para ele mesmo). Devolve o <path> com labelX /
   * labelY anexados, para o rótulo ser desenhado na passada 2.
   */
  function drawLoop(svg, p, slot, count, directed, color, sw, dashed, alpha) {
    var spread = 0.45;
    var base = -Math.PI / 2;
    var ang = base + (slot - (count - 1) / 2) * spread;
    var lift = p.r + 30 + slot * 12;
    var a1 = ang - 0.75, a2 = ang + 0.75;
    var x1 = p.x + Math.cos(a1) * p.r;
    var y1 = p.y + Math.sin(a1) * p.r;
    var x2 = p.x + Math.cos(a2) * p.r;
    var y2 = p.y + Math.sin(a2) * p.r;
    var cxp = p.x + Math.cos(ang) * lift;
    var cyp = p.y + Math.sin(ang) * lift;
    var el = svg.path("M " + x1 + " " + y1 + " Q " + cxp + " " + cyp + " " + x2 + " " + y2, {
      stroke: color, strokeWidth: sw, fill: "none", dashed: dashed, opacity: alpha,
    });
    if (directed) {
      var tx = x2 - cxp, ty = y2 - cyp;
      var tlen = Math.sqrt(tx * tx + ty * ty) || 1;
      // devolvida junto com o path: sem isso a cabeça do laço não escurecia
      // nem acendia com o resto da aresta
      el.head = svg.arrow(
        x2 - (tx / tlen) * 8,
        y2 - (ty / tlen) * 8,
        x2, y2,
        { color: color, strokeWidth: sw, head: 9 + sw, opacity: alpha }
      );
    }
    el.labelX = p.x + Math.cos(ang) * (lift + 10);
    el.labelY = p.y + Math.sin(ang) * (lift + 10);
    return el;
  }
})();
