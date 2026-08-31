/*
 * gr-conjuntos-especiais.js — Independente, dominante, cobertura, clique.
 * Maximal/minimal ≠ máximo/mínimo, com verificação automática das propriedades.
 *
 * R16: focus por passo (só o subconjunto em discussão fica aceso), notas de
 * grau/dominação nos vértices e tooltips com a vizinhança.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var U = EX.util;
  var VIEW = [760, 440];

  var V = ["a", "b", "c", "d", "e", "f", "g", "i"];
  var E = [
    ["a", "b"], ["a", "c"], ["a", "d"],
    ["b", "d"], ["b", "e"], ["b", "i"],
    ["c", "d"], ["c", "f"], ["c", "g"],
    ["d", "e"], ["d", "g"],
    ["e", "g"], ["e", "i"],
    ["f", "g"], ["f", "i"],
    ["g", "i"],
  ];
  var NODES = [
    { id: "a", x: 200, y: 70 },
    { id: "b", x: 80, y: 180 },
    { id: "c", x: 360, y: 80 },
    { id: "d", x: 220, y: 180 },
    { id: "e", x: 160, y: 300 },
    { id: "f", x: 560, y: 180 },
    { id: "g", x: 400, y: 240 },
    { id: "i", x: 300, y: 370 },
  ];
  var EDGES = E.map(function (e) {
    return { from: e[0], to: e[1], title: "aresta {" + e[0] + ", " + e[1] + "}" };
  });

  var NBR = {};
  V.forEach(function (v) {
    NBR[v] = [];
  });
  E.forEach(function (e) {
    NBR[e[0]].push(e[1]);
    NBR[e[1]].push(e[0]);
  });

  function inSet(S) {
    var s = {};
    (S || []).forEach(function (v) {
      s[v] = true;
    });
    return s;
  }

  function hasEdge(S) {
    var s = inSet(S);
    for (var i = 0; i < E.length; i++) {
      if (s[E[i][0]] && s[E[i][1]]) return true;
    }
    return false;
  }

  function isIndependent(S) {
    return !hasEdge(S);
  }

  function isMaximalIndependent(S) {
    if (!isIndependent(S)) return false;
    var s = inSet(S);
    for (var i = 0; i < V.length; i++) {
      var v = V[i];
      if (s[v]) continue;
      var touches = NBR[v].some(function (u) {
        return s[u];
      });
      if (!touches) return false;
    }
    return true;
  }

  function closed(S) {
    var s = inSet(S);
    var out = {};
    (S || []).forEach(function (v) {
      out[v] = true;
      NBR[v].forEach(function (u) {
        out[u] = true;
      });
    });
    return out;
  }

  function isDominating(S) {
    var cov = closed(S);
    return V.every(function (v) {
      return !!cov[v];
    });
  }

  function isMinimalDominating(S) {
    if (!isDominating(S)) return false;
    for (var i = 0; i < S.length; i++) {
      var T = S.filter(function (_, j) {
        return j !== i;
      });
      if (isDominating(T)) return false;
    }
    return true;
  }

  function isVertexCover(S) {
    var s = inSet(S);
    return E.every(function (e) {
      return s[e[0]] || s[e[1]];
    });
  }

  function isMinimalCover(S) {
    if (!isVertexCover(S)) return false;
    for (var i = 0; i < S.length; i++) {
      var T = S.filter(function (_, j) {
        return j !== i;
      });
      if (isVertexCover(T)) return false;
    }
    return true;
  }

  function isClique(S) {
    var s = inSet(S);
    for (var i = 0; i < S.length; i++) {
      for (var j = i + 1; j < S.length; j++) {
        var a = S[i], b = S[j];
        var ok = NBR[a].indexOf(b) >= 0;
        if (!ok) return false;
      }
    }
    return true;
  }

  function isMaximalClique(S) {
    if (!isClique(S)) return false;
    var s = inSet(S);
    for (var i = 0; i < V.length; i++) {
      var v = V[i];
      if (s[v]) continue;
      if (isClique(S.concat([v]))) return false;
    }
    return true;
  }

  function yn(ok) {
    return ok
      ? { html: "<span class='ok'>sim</span>" }
      : { html: "<span class='no'>não</span>" };
  }

  function setHtml(S) {
    return "{" + S.join(", ") + "}";
  }

  /* Quem domina cada vértice de fora de S: usado como nota curta no desenho. */
  function dominator(v, S) {
    var s = inSet(S);
    if (s[v]) return "em S";
    for (var i = 0; i < NBR[v].length; i++) {
      if (s[NBR[v][i]]) return "por " + NBR[v][i];
    }
    return "descoberto";
  }

  function nodesFor(opts) {
    opts = opts || {};
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = n.id + " — grau " + NBR[n.id].length +
        " · vizinhos: " + NBR[n.id].join(", ");
      if (opts.grau) c.note = "grau " + NBR[n.id].length;
      if (opts.dominacao) c.note = dominator(n.id, opts.dominacao);
      return c;
    });
  }

  function drawSet(svg, S, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: nodesFor(opts), edges: EDGES }, {
      view: VIEW,
      marked: S,
      active: opts.active,
      highlight: opts.highlight,
      activeEdges: opts.activeEdges,
      focus: opts.focus,
      focusNodes: opts.focusNodes,
      focusEdges: opts.focusEdges,
      dim: opts.dim,
    });
    svg.label(VIEW[0] / 2, 22, opts.caption || setHtml(S), {
      size: 13, weight: 700, color: "var(--ink-dim)",
    });
  }

  function verifyTable(host, rows, activeRow, lastHeader) {
    EX.Content.table(host, {
      headers: ["conjunto", "propriedade", "vale?", "maximal/minimal?", lastHeader || "|S|"],
      rows: rows,
      activeRow: activeRow,
    });
  }

  function build() {
    var indMax = ["a", "e", "f"];
    var indMaximal = ["b", "f"];
    var domMin = ["d", "i"];
    var domBigger = ["a", "e", "f"];
    var cover = ["b", "c", "d", "g", "i"];
    var clique = ["a", "c", "d"];

    return [
      G.svgStep(
        "Quatro papéis no mesmo grafo",
        "<p>Independente, dominante, cobertura e clique falam de <em>conjuntos de vértices</em> com testes locais diferentes. " +
          "O grafo (8 vértices, 16 arestas) permanece fixo; só o conjunto marcado muda.</p>" +
          "<p>As pílulas mostram o grau de cada vértice — é o número que decide quem é bom candidato a dominar (grau alto) " +
          "e quem é bom candidato a entrar num independente (grau baixo). Passe o mouse para ver a vizinhança.</p>",
        VIEW,
        function (svg) {
          drawSet(svg, [], { caption: "G · nenhum conjunto marcado", grau: true });
        }
      ),
      G.svgStep(
        "Conjunto independente",
        "<p>S é <span class='accent'>independente</span> se não contém aresta. " +
          "{a, e, f} não tem aresta interna — a verificação automática confirma. α(G) = 3, então este também é máximo; " +
          "aliás é o <em>único</em> independente de tamanho 3 neste grafo.</p>" +
          "<p>Com o resto do grafo escurecido, o teste fica visual: entre os três acesos não sobrou nenhuma linha forte.</p>",
        VIEW,
        function (svg) {
          drawSet(svg, indMax, {
            caption: "independente " + setHtml(indMax),
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Um independente menor que também trava",
        "<p>{b, f} tem só dois vértices e mesmo assim <span class='no'>não aceita</span> mais ninguém: " +
          "a, d, e, i tocam b; c, g, i tocam f. As arestas acesas são exatamente esse leque — juntas, alcançam os seis vértices de fora.</p>" +
          "<p>Esse é o momento decisivo do tópico: “não dá para acrescentar” é uma propriedade <em>local</em>, e ela não garante tamanho.</p>" +
          G.ask(
            "{b, f} não aceita mais ninguém. Isso prova que α(G) = 2?",
            "<p>Não. “Não dá para acrescentar” só olha os vizinhos de S — é um teste local. " +
              "α compara S com <em>todos</em> os independentes do grafo, e {a, e, f} tem 3 vértices dois a dois não adjacentes. " +
              "Um independente maximal pode ser tão pequeno quanto o grafo permitir.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir",
              hint: "<p>Tente montar um independente sem usar b nem f e veja até onde vai.</p>",
            }
          ),
        VIEW,
        function (svg) {
          drawSet(svg, indMaximal, {
            caption: "independente maximal " + setHtml(indMaximal),
            focus: true,
            // o argumento do passo É o leque de arestas que sai de b e de f e
            // alcança TODO vértice de fora. Com focus puro elas apagavam junto
            // com os vizinhos, e sobrava só o par verde sem justificativa.
            focusEdges: ["a|b", "b|d", "b|e", "b|i", "c|f", "f|g", "f|i"],
          });
        }
      ),
      G.domStep(
        "Maximal não é máximo",
        "<p>{b, f} é <span class='accent'>maximal</span>: todo vértice de fora toca S, então não se pode acrescentar ninguém. " +
          "Mas |S| = 2 &lt; α = 3. Maximal = não extensível; máximo = maior possível.</p>",
        function (host) {
          verifyTable(host, [
            [
              setHtml(indMax),
              "independente",
              yn(isIndependent(indMax)),
              yn(isMaximalIndependent(indMax)),
              String(indMax.length),
            ],
            [
              setHtml(indMaximal),
              "independente",
              yn(isIndependent(indMaximal)),
              yn(isMaximalIndependent(indMaximal)),
              String(indMaximal.length),
            ],
          ], 1);
          if (typeof G.selfCheck === "function") {
            G.selfCheck(host, {
              pergunta: "E o conjunto {a, e}: é independente? É maximal?",
              dica: "Maximal exige que TODO vértice de fora tenha vizinho dentro.",
              resposta: "<p>Independente: <b>" + (isIndependent(["a", "e"]) ? "sim" : "não") +
                "</b> (a e e não são adjacentes). Maximal: <b>" +
                (isMaximalIndependent(["a", "e"]) ? "sim" : "não") +
                "</b> — f não toca nem a nem e, então {a, e, f} ainda é independente.</p>",
            });
          }
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha de prova",
            html: "O enunciado que pede <b>maximal</b> aceita {b, f}; quem devolve só o máximo perdeu o ponto. O contrário também cai: pedir <b>máximo</b> e receber um maximal qualquer. Leia o adjetivo antes de responder.",
          });
        }
      ),
      G.svgStep(
        "Conjunto dominante",
        "<p>S é <span class='accent'>dominante</span> se todo vértice está em S ou tem vizinho em S (a vizinhança fechada cobre V). " +
          "A pílula de cada vértice fora de S diz <em>por quem</em> ele é dominado — nenhuma diz “descoberto”, então {d, i} domina.</p>" +
          "<p>É <b>mínimo</b>, e dá para conferir sem enumerar: o grau máximo aqui é 5, logo a vizinhança fechada N[v] de um vértice sozinho cobre no máximo 6 &lt; 8 vértices. " +
          "Nenhum vértice domina G sozinho, então γ(G) = 2. Sendo mínimo, é a fortiori minimal. Repare que d e i são justamente vértices de grau alto.</p>",
        VIEW,
        function (svg) {
          drawSet(svg, domMin, {
            caption: "dominante " + setHtml(domMin),
            dominacao: domMin,
            highlight: V.filter(function (v) {
              return domMin.indexOf(v) < 0;
            }),
          });
        }
      ),
      G.domStep(
        "Minimal não é mínimo",
        "<p>{a, e, f} também é dominante — a vizinhança fechada cobre V — e é <span class='accent'>minimal</span>: tirar qualquer um deixa alguém descoberto. " +
          "Tamanho 3 &gt; 2, então não é mínimo.</p>" +
          "<p>Minimalidade é testada por remoção, uma de cada vez; ser mínimo exige comparar com <em>todos</em> os dominantes possíveis.</p>",
        function (host) {
          verifyTable(host, [
            [
              setHtml(domMin),
              "dominante",
              yn(isDominating(domMin)),
              yn(isMinimalDominating(domMin)),
              String(domMin.length),
            ],
            [
              setHtml(domBigger),
              "dominante",
              yn(isDominating(domBigger)),
              yn(isMinimalDominating(domBigger)),
              String(domBigger.length),
            ],
          ], 1);
          EX.Content.callout(host, {
            kind: "note",
            title: "Por que {a, e, f} é minimal",
            html: "Tirando a, o próprio a fica descoberto (seus vizinhos b, c, d não estão em S). Tirando e, quem fica descoberto é o próprio e (vizinhos b, d, g, i, nenhum em S). Tirando f, sobra o próprio f. Cada elemento é crítico — e note que em todos os casos quem fica sem cobertura é o vértice removido, não um terceiro.",
          });
        }
      ),
      G.svgStep(
        "Cobertura de vértices",
        "<p>S é <span class='accent'>cobertura</span> se toda aresta tem uma ponta em S. A dualidade é exata e não exige maximalidade nenhuma: " +
          "S é independente <b>se e só se</b> V∖S é cobertura — dizer “nenhuma aresta dentro de S” é dizer “toda aresta toca o complemento”.</p>" +
          "<p>O que passa junto é o <em>adjetivo</em>: complementar de independente maximal é cobertura <b>minimal</b>; complementar de independente <b>máximo</b> é cobertura <b>mínima</b>. " +
          "Como {a, e, f} é máximo (α = 3), o complementar {b, c, d, g, i} é mínima, com β = 5. Daí <span class='accent'>Gallai</span>: α + β = 3 + 5 = 8 = |V|.</p>" +
          G.choice(
            "{b, f} é independente <em>maximal</em>, mas não máximo. Então o complementar {a, c, d, e, g, i} é o quê?",
            [
              {
                text: "cobertura <b>minimal</b> de tamanho 6 — e não mínima",
                ok: true,
                why: "<p>Maximal vira minimal, não mínima. 6 = 8 − 2, enquanto β = 5: existe cobertura menor ({b, c, d, g, i}), só que ela é o complementar de outro independente, o máximo.</p>",
              },
              {
                text: "cobertura mínima, já que {b, f} é maximal",
                why: "<p>É a troca de adjetivo que Gallai desfaz. |V∖S| = 8 − |S| só é mínimo quando |S| é <b>máximo</b>, e |{b, f}| = 2 &lt; α = 3.</p>",
              },
              {
                text: "nem chega a ser cobertura, porque b e f ficaram de fora",
                why: "<p>O complementar de um independente é <em>sempre</em> cobertura. Uma aresta descoberta teria as duas pontas fora do complemento, ou seja, as duas dentro de {b, f} — e {b, f} não tem aresta.</p>",
              },
            ]
          ),
        VIEW,
        function (svg) {
          drawSet(svg, cover, { caption: "cobertura " + setHtml(cover) });
        }
      ),
      G.domStep(
        "Cobertura minimal",
        "<p>A verificação tira um vértice de cada vez: se alguma aresta fica descoberta, o vértice era crítico. " +
          "Esta cobertura passa no teste de minimalidade (e também é mínima).</p>",
        function (host) {
          verifyTable(host, [
            [
              setHtml(cover),
              "cobertura",
              yn(isVertexCover(cover)),
              yn(isMinimalCover(cover)),
              String(cover.length),
            ],
          ]);
          EX.Content.callout(host, {
            kind: "note",
            title: "Dualidade",
            html: "S independente ⇔ V∖S é cobertura, sempre. O adjetivo acompanha em cada nível: maximal ⇔ minimal, máximo ⇔ mínima. Gallai fecha a conta: α + β = |V| = 8. Os testes são diferentes; o desenho é o mesmo grafo.",
          });
        }
      ),
      G.svgStep(
        "Clique maximal",
        "<p>S é <span class='accent'>clique</span> se todo par é adjacente. {a, c, d} é um triângulo: ω(G) = 3, então é máximo. " +
          "A verificação de maximalidade tenta acrescentar cada vértice de fora — nenhum completa K<sub>4</sub>.</p>" +
          "<p>Com o foco ligado, as três arestas internas ficam evidentes: clique é o oposto de independente (todas as arestas, em vez de nenhuma).</p>" +
          G.ask(
            "Por que nenhum vértice de fora completa um K<sub>4</sub> com {a, c, d}?",
            "<p>Para entrar, o candidato precisa ser adjacente aos <em>três</em> ao mesmo tempo — e falta sempre alguém: " +
              "b não vê c; e não vê a nem c; f não vê a nem d; g não vê a; i não vê nenhum dos três. " +
              "Logo {a, c, d} é maximal; e como ω(G) = 3, é também máxima.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir",
              hint: "<p>Para cada candidato, compare a lista de vizinhos dele com {a, c, d}: basta um faltar.</p>",
            }
          ),
        VIEW,
        function (svg) {
          drawSet(svg, clique, {
            caption: "clique " + setHtml(clique),
            activeEdges: ["a|c", "a|d", "c|d"],
            focus: true,
          });
        }
      ),
      G.domStep(
        "Checklist automático",
        "<p>Cada linha abaixo foi calculada pelas mesmas funções (independente, vizinhança fechada, cobertura de arestas, pares adjacentes) — não é um rótulo estático.</p>",
        function (host) {
          verifyTable(host, [
            [setHtml(indMax), "independente", yn(isIndependent(indMax)), yn(isMaximalIndependent(indMax)), "3 = α"],
            [setHtml(indMaximal), "independente", yn(isIndependent(indMaximal)), yn(isMaximalIndependent(indMaximal)), "2 &lt; α"],
            [setHtml(domMin), "dominante", yn(isDominating(domMin)), yn(isMinimalDominating(domMin)), "2 = γ"],
            [setHtml(domBigger), "dominante", yn(isDominating(domBigger)), yn(isMinimalDominating(domBigger)), "3 &gt; γ"],
            [setHtml(cover), "cobertura", yn(isVertexCover(cover)), yn(isMinimalCover(cover)), "5 = β"],
            [setHtml(clique), "clique", yn(isClique(clique)), yn(isMaximalClique(clique)), "3 = ω"],
          ], null, "|S| e o ótimo");
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Maximal/minimal é um teste local (não dá para estender/reduzir). Máximo/mínimo compara cardinalidade. A prova pede o primeiro; o segundo é mais forte.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Independente sem aresta interna; dominante cobre V pela vizinhança fechada; cobertura toca toda aresta; clique é subgrafo completo — e <b>maximal ≠ máximo</b>.",
          });
          EX.Content.table(host, {
            headers: ["conjunto", "teste local", "como verificar maximal/minimal"],
            rows: [
              ["independente", "nenhuma aresta dentro de S", "todo v ∉ S tem vizinho em S"],
              ["dominante", "N[S] = V", "remover qualquer v descobre alguém"],
              ["cobertura", "toda aresta toca S", "remover qualquer v descobre uma aresta"],
              ["clique", "todo par de S é adjacente", "nenhum v ∉ S é adjacente a todo S"],
            ],
          });
          G.legend(host, [
            { color: "var(--green)", label: "vértices de S" },
            { color: "var(--accent)", label: "dominados por S" },
            { color: "var(--yellow)", label: "aresta em destaque" },
          ]);
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-conjuntos-especiais",
    num: "05",
    subject: "Grafos",
    section: "Emparelhamento e atribuição",
    title: "Conjuntos independentes, dominantes, coberturas e cliques",
    type: "conceitual",
    tags: ["independente", "dominante", "cobertura", "clique", "maximal", "minimal"],
    hubDesc: "Quatro conjuntos especiais com verificação automática de maximalidade e minimalidade.",
    statement:
      "Distinga independente, dominante, cobertura de vértices e clique, e verifique maximal/minimal em vez de assumir máximo/mínimo.",
    provenance: {
      kind: "conceito",
      sourceId: "conjuntos-especiais",
      label: "Prova 3 — conjuntos independentes, dominantes, coberturas e cliques",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
