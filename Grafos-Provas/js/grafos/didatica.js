/*
 * didatica.js — Padrões DIDÁTICOS reutilizáveis do kit EX.Grafos.
 *
 * O walkthrough tende a AFIRMAR-E-ILUSTRAR: cada passo mostra o resultado já
 * pronto. Aqui entram as peças do par PERGUNTA -> REVELAÇÃO, do "o que mudou
 * desde o passo anterior" e do fechamento por checklist — SEM gastar passos
 * (os testes limitam guias a 5–14 passos) e SEM quebrar a navegação linear:
 * tudo mora DENTRO do passo que já existe.
 *
 * Nada aqui registra ouvinte de evento: a revelação usa <details>/<summary>,
 * interativo por HTML puro. Logo funciona em file://, sobrevive ao shim de DOM
 * headless (que só guarda a string de innerHTML) e não depende de classList,
 * getBBox, dataset ou requestAnimationFrame.
 *
 * Segurança (igual a EX.Content.callout): `html` autorado por nós entra como
 * markup; rótulo vindo de dados passa por EX.util.escapeHtml.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var U = EX.util;
  var esc = U.escapeHtml;

  /* ----------------------------------------------------------------
   * 1. Micro-pergunta de autoverificação ANTES da revelação.
   *
   *   G.ask(pergunta, resposta, opts) -> string HTML para o `body` do passo
   *   opts: { tag, reveal, kind }
   *
   * Devolve STRING (não DOM): o autor concatena no body do passo que já
   * existe, então nenhum passo novo é criado e o orçamento 5–14 continua
   * valendo. Funciona em passo svg, dom, plane e none — ao contrário de um
   * painel DOM, que só existe em passo `dom`.
   * -------------------------------------------------------------- */
  G.ask = function (question, answer, opts) {
    opts = opts || {};
    var kind = opts.kind ? " " + esc(opts.kind) : "";
    /*
     * `hint` é a etapa do meio: quem travou abre a dica, tenta de novo e só
     * depois abre a resposta. Sem ela a única saída de quem não sabe é ler o
     * gabarito, que é justamente o que o par pergunta->revelação evita.
     */
    var hint = opts.hint
      ? '<details class="ex-ask-hint"><summary>' +
        esc(opts.hintLabel || "Ver dica") +
        '</summary><div class="ex-ask-hint-body">' + opts.hint + "</div></details>"
      : "";
    return (
      '<div class="ex-ask' + kind + '">' +
      '<p class="ex-ask-q"><span class="ex-ask-tag">' +
      esc(opts.tag || "Responda antes de avançar") +
      "</span> " + (question == null ? "" : question) + "</p>" +
      hint +
      '<details class="ex-ask-reveal"><summary>' +
      esc(opts.reveal || "Conferir resposta") +
      '</summary><div class="ex-ask-a">' +
      (answer == null ? "" : answer) +
      "</div></details></div>"
    );
  };

  /* ----------------------------------------------------------------
   * 1b. Múltipla escolha com feedback POR ALTERNATIVA.
   *
   *   G.choice(pergunta, alternativas, opts) -> string HTML para o `body`
   *   alternativas: [{ text, ok, why }]   (text/why são HTML autoral)
   *   opts: { tag, kind, shuffleHint }
   *
   * G.ask tem uma revelação só: quem chuta errado descobre a resposta certa,
   * mas não descobre POR QUE a sua estava errada. Aqui cada alternativa abre
   * a própria explicação, então o distrator vira conteúdo — é onde moram os
   * erros clássicos (TD no lugar de TT, Prim no lugar de Kruskal, grau do
   * grafo original no lugar do residual).
   *
   * A alternativa correta não pode ser distinguível antes de abrir. Por isso a
   * classe do <li> é `ex-choice-ok` / `ex-choice-no`, e NÃO `ok` / `no`: as
   * duas últimas são utilitárias GLOBAIS de components.css (verde/negrito e
   * vermelho/negrito) e pintariam a alternativa certa de verde ainda fechada,
   * entregando a resposta. Só o veredito revelado, dentro do <details>, usa cor.
   * -------------------------------------------------------------- */
  var KEYS = "abcdefghij";
  G.choice = function (question, options, opts) {
    opts = opts || {};
    var list = options || [];
    if (!list.length) return "";
    var kind = opts.kind ? " " + esc(opts.kind) : "";
    var out =
      '<div class="ex-choice' + kind + '">' +
      '<p class="ex-choice-q"><span class="ex-ask-tag">' +
      esc(opts.tag || "Escolha e só então confira") +
      "</span> " + (question == null ? "" : question) + "</p>" +
      '<ul class="ex-choice-opts">';
    list.forEach(function (o, i) {
      o = o || {};
      out +=
        '<li class="ex-choice-opt ' + (o.ok ? "ex-choice-ok" : "ex-choice-no") + '">' +
        "<details><summary>" +
        '<span class="ex-choice-key">' + esc(KEYS.charAt(i) || String(i + 1)) + ")</span> " +
        (o.text == null ? "" : o.text) +
        '</summary><div class="ex-choice-why">' +
        '<span class="ex-choice-verdict">' + (o.ok ? "Correta" : "Incorreta") + "</span> " +
        (o.why == null ? "" : o.why) +
        "</div></details></li>";
    });
    return out + "</ul></div>";
  };

  /* ----------------------------------------------------------------
   * 2. Faixa "o que mudou desde o passo anterior" (diff textual).
   * -------------------------------------------------------------- */
  G.changed = function (items, opts) {
    opts = opts || {};
    var list = items || [];
    if (!list.length) return "";
    var out = '<div class="ex-changed"><span class="ex-changed-tag">' +
      esc(opts.title || "Mudou agora") + "</span><ul>";
    list.forEach(function (it) {
      out += "<li>" + (it == null ? "" : String(it)) + "</li>";
    });
    return out + "</ul></div>";
  };

  /* ----------------------------------------------------------------
   * 3. DIFF PURO entre os specs de dois passos consecutivos.
   *
   *   G.diff(prev, curr) -> { nodes: [id], edges: ["id"|"from|to"], notes: [] }
   *
   * Compara só os campos que o kit já desenha/anota. Função PURA: não toca no
   * DOM nem muta a entrada. O autor alimenta `opts.delta` de G.draw com
   * .nodes e o body com .notes — os dois lados do diff (visual e textual)
   * saem do MESMO cálculo, então não podem divergir por descuido de escrita.
   * -------------------------------------------------------------- */
  var NODE_FIELDS = ["pred", "pi", "dist", "level", "disc", "fin", "color", "component", "role", "note"];
  var EDGE_FIELDS = ["kind", "flow", "label", "weight", "capacity", "cap", "dashed"];
  var NODE_NAMES = { pred: "π", pi: "π", dist: "d", level: "ℓ", disc: "descoberta", fin: "término", note: "nota" };

  function byId(nodes) {
    var m = {};
    (nodes || []).forEach(function (n) { if (n && n.id != null) m[n.id] = n; });
    return m;
  }
  function edgeKey(e) {
    return e.id != null ? String(e.id) : e.from + "|" + e.to;
  }
  function byEdge(edges) {
    var m = {};
    (edges || []).forEach(function (e) { if (e) m[edgeKey(e)] = e; });
    return m;
  }
  function show(v) { return v == null ? "—" : String(v); }

  G.diff = function (prev, curr) {
    prev = prev || {};
    curr = curr || {};
    var out = { nodes: [], edges: [], notes: [] };
    var pn = byId(prev.nodes), cn = byId(curr.nodes);
    (curr.nodes || []).forEach(function (n) {
      var old = pn[n.id];
      if (!old) {
        out.nodes.push(n.id);
        out.notes.push("<code>" + esc(n.id) + "</code> entrou no desenho");
        return;
      }
      var hit = false;
      NODE_FIELDS.forEach(function (f) {
        if (show(old[f]) === show(n[f])) return;
        hit = true;
        out.notes.push(
          esc(NODE_NAMES[f] || f) + "(<code>" + esc(n.id) + "</code>): " +
          esc(show(old[f])) + " → <strong>" + esc(show(n[f])) + "</strong>"
        );
      });
      if (hit) out.nodes.push(n.id);
    });
    var pe = byEdge(prev.edges), ce = byEdge(curr.edges);
    (curr.edges || []).forEach(function (e) {
      var k = edgeKey(e), old = pe[k];
      if (!old) {
        out.edges.push(k);
        out.notes.push("aresta <code>" + esc(e.from + "→" + e.to) + "</code> entrou no desenho");
        return;
      }
      var hit = false;
      EDGE_FIELDS.forEach(function (f) {
        if (show(old[f]) === show(e[f])) return;
        hit = true;
        out.notes.push(
          esc(f) + " de <code>" + esc(e.from + "→" + e.to) + "</code>: " +
          esc(show(old[f])) + " → <strong>" + esc(show(e[f])) + "</strong>"
        );
      });
      if (hit) out.edges.push(k);
    });
    (prev.nodes || []).forEach(function (n) {
      if (!cn[n.id]) out.notes.push("<code>" + esc(n.id) + "</code> saiu do desenho");
    });
    (prev.edges || []).forEach(function (e) {
      if (!ce[edgeKey(e)]) out.notes.push("aresta <code>" + esc(e.from + "→" + e.to) + "</code> saiu do desenho");
    });
    return out;
  };

  /* ----------------------------------------------------------------
   * 4. Checklist de síntese (superfície DOM).
   * -------------------------------------------------------------- */
  G.checklist = function (host, items, opts) {
    opts = opts || {};
    host.appendChild(U.el("div", "ex-callout-title", esc(opts.title || "Checklist de prova")));
    var ul = U.el("ul", "ex-checklist");
    (items || []).forEach(function (it) {
      var text = it && typeof it === "object" ? it.text : it;
      ul.appendChild(U.el("li", it && it.cls ? "ex-check " + it.cls : "ex-check",
        String(text == null ? "" : text)));
    });
    host.appendChild(ul);
    return ul;
  };

  /* ----------------------------------------------------------------
   * 5. Legenda DENTRO do SVG (os passos `svg` não tinham nenhuma, e o
   *    significado de verde/amarelo/azul muda de tópico para tópico).
   *
   *   G.svgLegend(svg, items, opts)   opts: { x, y, size, corner, width }
   *   items: { label, color } | { label, kind } | { label, tone: number }
   *
   * Todo x/y é grampeado no viewBox antes de desenhar, e o texto sai por
   * svg.label (que já grampeia a pílula inteira). Por construção nada
   * ultrapassa o enquadramento — o teste de bounds continua verde.
   * -------------------------------------------------------------- */
  G.svgLegend = function (svg, items, opts) {
    opts = opts || {};
    var list = items || [];
    if (!list.length || !svg || !svg.label) return null;
    var size = opts.size || 12;
    var lineH = size + 10;
    var box = size * 0.9;
    var w = svg.w || 760, h = svg.h || 420;
    var corner = opts.corner || "top-left";
    var x = opts.x != null ? opts.x
      : corner.indexOf("right") >= 0 ? w - (opts.width || 150) : 10;
    var y = opts.y != null ? opts.y
      : corner.indexOf("bottom") >= 0 ? h - list.length * lineH - 4 : 12;
    function cx(v) { return Math.min(Math.max(v, 2), Math.max(2, w - 2)); }
    function cy(v) { return Math.min(Math.max(v, 2), Math.max(2, h - 2)); }
    var g = svg.group ? svg.group({ cls: "ex-legend-svg" }) : null;
    list.forEach(function (it, i) {
      var yy = cy(y + i * lineH);
      var color = it.color;
      if (!color && it.kind) color = G.KIND[it.kind];
      if (!color && typeof it.tone === "number") color = G.paletteColor(it.tone);
      svg.rect(cx(x), cy(yy - box / 2), box, box, {
        fill: color || "var(--ink-mute)",
        stroke: "var(--border-soft)",
        strokeWidth: 1, rx: 2, parent: g,
      });
      var label = String(it.label == null ? "" : it.label);
      svg.label(cx(x + box + 6 + label.length * size * 0.31), yy, label, {
        size: size, mono: false, color: "var(--ink-dim)", haloOpacity: 0.85, parent: g,
      });
    });
    return g;
  };
  G.legendSvg = G.svgLegend; // alias

  /* ----------------------------------------------------------------
   * 6. Marca Δ nos vértices que mudaram (diff VISUAL).
   *
   * Sai por svg.label, a única primitiva do kit que grampeia dentro do
   * viewBox — por isso o marcador é uma pílula e não um anel r+8, que
   * estouraria o enquadramento num vértice colado na borda.
   * -------------------------------------------------------------- */
  G.deltaMarks = function (svg, pos, ids, opts) {
    opts = opts || {};
    if (!svg || !svg.label || !ids || !ids.length) return null;
    var R = opts.nodeRadius || 26;
    var made = [];
    ids.forEach(function (id) {
      var p = pos && pos[id];
      if (!p) return;
      made.push(svg.label(p.x + R * 0.85, p.y - R * 0.85, opts.glyph || "Δ", {
        size: opts.size || 12,
        color: "var(--ink)",
        haloStroke: "var(--yellow)",
        haloFill: "var(--yellow-soft)",
        haloOpacity: 1, padX: 3, padY: 2,
      }));
    });
    return made;
  };

  /* ----------------------------------------------------------------
   * 7. Fábricas de passo com PAPEL didático explícito.
   *
   * Embrulham svgStep/domStep acrescentando o selo ao título e o campo
   * `role`. O passo continua sendo {title, body, visual}, então Stage e
   * Stepper não mudam e os testes de forma de passo continuam valendo.
   * -------------------------------------------------------------- */
  function roled(step, role) {
    step.role = role;
    return step;
  }
  G.predictStep = function (title, body, ask, view, draw) {
    return roled(G.svgStep("Preveja: " + title, (body || "") + (ask || ""), view, draw), "predict");
  };
  G.trapStep = function (title, body, view, draw) {
    return roled(G.svgStep("Armadilha: " + title, body, view, draw), "trap");
  };
  G.synthStep = function (title, items, opts) {
    opts = opts || {};
    return roled(G.domStep("Síntese: " + title, opts.body || "", function (host) {
      if (typeof opts.draw === "function") opts.draw(host);
      G.checklist(host, items, { title: opts.checklistTitle });
    }), "synth");
  };
})();
