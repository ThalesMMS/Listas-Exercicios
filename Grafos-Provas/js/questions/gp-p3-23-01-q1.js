/*
 * gp-p3-23-01-q1.js — Berge: matching máximo a partir de M = ∅.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * Layout: duas cadeias horizontais (2–3–7–6–5 embaixo, 1–4–8 em cima)
   * ligadas pela única aresta vertical {1,3}. Nenhuma aresta passa por cima
   * de vértice e as anotações caem em faixas livres.
   */
  var NODES = [
    { id: "1", x: 230, y: 120 },
    { id: "4", x: 400, y: 120 },
    { id: "8", x: 570, y: 120 },
    { id: "2", x: 80, y: 300 },
    { id: "3", x: 230, y: 300 },
    { id: "7", x: 400, y: 300 },
    { id: "6", x: 560, y: 300 },
    { id: "5", x: 690, y: 300 },
  ];
  var EDGES = [
    { from: "1", to: "3" },
    { from: "1", to: "4" },
    { from: "2", to: "3" },
    { from: "3", to: "7" },
    { from: "4", to: "8" },
    { from: "5", to: "6" },
    { from: "6", to: "7" },
  ];

  var M3 = [["2", "3"], ["5", "6"], ["4", "8"]];

  var NEIGH = {};
  EDGES.forEach(function (e) {
    (NEIGH[e.from] = NEIGH[e.from] || []).push(e.to);
    (NEIGH[e.to] = NEIGH[e.to] || []).push(e.from);
  });

  var LEG_M = { label: "aresta de M", kind: "path" };
  var LEG_OUT = { label: "fora de M", color: "var(--ink-dim)" };
  var LEG_SAT = { label: "saturado por M", color: "var(--green)" };
  var LEG_FOCO = { label: "exposto / em foco", color: "var(--yellow)" };

  function box(kind, title, html) {
    return '<div class="ex-callout ' + kind + '">' +
      '<div class="ex-callout-title">' + title + "</div>" +
      '<div class="ex-callout-body">' + html + "</div></div>";
  }

  function inPairs(pairs, a, b) {
    var i;
    for (i = 0; i < pairs.length; i++) {
      if ((pairs[i][0] === a && pairs[i][1] === b) || (pairs[i][0] === b && pairs[i][1] === a)) return true;
    }
    return false;
  }

  function satMap(M) {
    var s = {};
    (M || []).forEach(function (p) { s[p[0]] = p[1]; s[p[1]] = p[0]; });
    return s;
  }

  function withM(M) {
    return EDGES.map(function (e) {
      var c = G.clone(e);
      if (inPairs(M, e.from, e.to)) {
        c.kind = "path";
        c.title = "aresta de M: o par " + e.from + "–" + e.to + " está emparelhado";
      } else {
        c.title = "aresta fora de M: só serve se entrar alternando num caminho aumentante";
      }
      return c;
    });
  }

  function nodesWith(M, notes) {
    var sat = satMap(M);
    return NODES.map(function (n) {
      var c = G.clone(n);
      var viz = NEIGH[n.id].slice().sort();
      c.title = "vértice " + n.id + " · grau " + viz.length + " · vizinhos " + viz.join(", ") + " · " +
        (sat[n.id]
          ? "saturado por M no par " + n.id + "–" + sat[n.id]
          : "exposto: nenhuma aresta de M o cobre");
      if (notes && notes[n.id] != null) c.note = notes[n.id];
      return c;
    });
  }

  function draw(svg, M, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: nodesWith(M, opts.notes), edges: withM(M) }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { corner: "top-left" });
  }

  function build() {
    return [
      G.svgStep(
        "Lê o grafo: árvore, duas cadeias e a cota ⌊n/2⌋",
        "<p>n = 8 e m = 7. Como m = n − 1 e não há ciclo, G é uma <strong>árvore</strong> " +
          "(é o desenho da prova 2022/2 <em>sem</em> a aresta {7,8}). Ela se lê como duas cadeias — " +
          "2–3–7–6–5 embaixo e 1–4–8 em cima — presas pela única aresta {1,3}.</p>" +
          "<p>Com M = ∅ nenhum vértice está coberto: os oito estão <strong>expostos</strong>. " +
          "Daí sai de graça a cota ν(G) ≤ ⌊8/2⌋ = 4, e é dela que o método terá de descer.</p>" +
          G.ask(
            "A cota ⌊n/2⌋ = 4 já responde a questão?",
            "<p>Não. Ela só diz que <em>não cabem</em> mais de quatro arestas disjuntas. " +
              "Para valer 4 seria preciso <em>exibir</em> quatro arestas sem vértice em comum — e o " +
              "passo a passo vai mostrar que elas não existem nesta árvore.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          draw(svg, [], {
            active: ["1", "2", "3", "4", "5", "6", "7", "8"],
            legend: [LEG_OUT, { label: "exposto (M = ∅)", color: "var(--yellow)" }],
          });
        }
      ),
      G.domStep(
        "A regra: o que é um caminho M-aumentante",
        "<p>Três palavras decidem tudo. Um vértice é <strong>exposto</strong> quando nenhuma aresta de M o cobre. " +
          "Um caminho é <strong>M-alternante</strong> quando suas arestas se revezam fora de M / dentro de M. " +
          "Ele é <strong>M-aumentante</strong> quando, além de alternante, começa e termina em vértices expostos — " +
          "o que o obriga a ter um número ímpar de arestas, uma fora de M a mais do que dentro.</p>" +
          "<p>Trocar M por M Δ P (diferença simétrica) ao longo de um aumentante troca as pontas de lado e " +
          "aumenta |M| em exatamente 1. Berge fecha o método com o critério de parada.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Termo", "Definição operacional", "Papel na questão"],
            rows: [
              ["exposto", "nenhuma aresta de M o cobre", "onde um aumentante pode começar e terminar"],
              ["alternante", "as arestas se revezam fora de M / em M", "como a busca caminha"],
              ["aumentante", "alternante e com as duas pontas expostas", "único motivo para trocar M"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Teorema de Berge",
            html: "<pre class='formula'>M é máximo  ⇔  não existe caminho M-aumentante\nM ← M Δ P   ⇒   |M| cresce exatamente 1</pre>",
          });
        }
      ),
      G.svgStep(
        "Iteração 1: P = 2–3 e a troca M Δ P",
        "<p>Com M = ∅, qualquer aresta isolada já é um aumentante: uma única aresta fora de M com as duas " +
          "pontas expostas. A escolha é livre — nenhuma regra de desempate faz parte do método —, e aqui " +
          "seguimos por {2,3}; o passo “a cadeia de aumentos não é única” mostra aonde outra escolha chega.</p>" +
          "<p>M Δ ∅ = {{2,3}}, logo |M| = 1 e os vértices 2 e 3 passam a saturados (verde).</p>" +
          G.changed(["{2,3} entrou em M", "2 e 3 deixaram de ser expostos"]),
        VIEW,
        function (svg) {
          draw(svg, [["2", "3"]], {
            marked: ["2", "3"],
            activeEdges: [["2", "3"]],
            focus: true,
            legend: [LEG_M, LEG_SAT, LEG_OUT],
          });
        }
      ),
      G.svgStep(
        "Iteração 2: P = 5–6 na outra ponta",
        "<p>Repete-se o critério: 5 e 6 continuam expostos e {5,6} está fora de M, então P = 5–6 é aumentante. " +
          "|M| = 2.</p>" +
          "<p>Note que o método não precisa de estratégia global — ele só exige que <em>exista</em> um aumentante. " +
          "É por isso que ordens de varredura diferentes chegam a matchings máximos diferentes.</p>" +
          G.changed(["{5,6} entrou em M", "restam expostos 1, 4, 7 e 8"]),
        VIEW,
        function (svg) {
          draw(svg, [["2", "3"], ["5", "6"]], {
            marked: ["2", "3", "5", "6"],
            activeEdges: [["5", "6"]],
            focus: true,
            legend: [LEG_M, LEG_SAT, LEG_OUT],
          });
        }
      ),
      G.svgStep(
        "Iteração 3: P = 4–8 fecha |M| = 3",
        "<p>4 e 8 ainda estão expostos e {4,8} está fora de M: terceiro aumentante, |M| = 3.</p>" +
          "<p>Agora o desenho mostra o balanço: seis vértices saturados (verde) e apenas <strong>1 e 7</strong> " +
          "expostos (amarelo). O algoritmo só pode parar depois de provar que nenhum caminho aumentante " +
          "liga esses dois.</p>" +
          G.ask(
            "Sobraram dois expostos. Isso garante que ainda dá para aumentar?",
            "<p>Não. É preciso um caminho <em>alternante</em> entre eles. Ter dois expostos é condição " +
              "necessária, nunca suficiente.</p>",
            {
              tag: "Preveja",
              hint: "<p>Escreva o caminho de 1 até 7 e marque cada aresta com “fora de M” ou “em M”. " +
                "Se duas seguidas receberem a mesma marca, ele já não serve.</p>",
            }
          ),
        VIEW,
        function (svg) {
          draw(svg, M3, {
            marked: ["2", "3", "4", "5", "6", "8"],
            active: ["1", "7"],
            activeEdges: [["4", "8"]],
            legend: [LEG_M, LEG_SAT, LEG_FOCO],
          });
        }
      ),
      G.svgStep(
        "Busca alternante a partir de 1: dois becos sem saída",
        "<p>De um vértice exposto a busca só pode sair por aresta <em>fora</em> de M (amarelo) e, ao chegar num " +
          "vértice saturado, é <em>obrigada</em> a continuar pela aresta de M daquele vértice (azul).</p>" +
          G.choice(
            "A busca saiu de 1 e chegou em 3. Por qual aresta ela é obrigada a continuar?",
            [
              {
                text: "<code>3–2</code>",
                ok: true,
                why: "<p>3 está saturado pelo par {2,3}. Depois de uma aresta fora de M vem, " +
                  "obrigatoriamente, a aresta de M do vértice alcançado — e cada vértice saturado " +
                  "tem exatamente uma.</p>",
              },
              {
                text: "<code>3–7</code>",
                why: "<p>{3,7} está fora de M, igual a {1,3}: seriam duas arestas seguidas fora de M e o " +
                  "caminho deixaria de ser alternante. É exatamente daí que nasce o falso aumentante 1–3–7 " +
                  "do passo da armadilha, logo adiante.</p>",
              },
              {
                text: "as duas servem, a busca ramifica",
                why: "<p>Ramificar só é possível ao <em>sair</em> de um vértice exposto. Em vértice saturado " +
                  "a alternância não deixa escolha: a próxima aresta é a de M.</p>",
              },
            ],
            { tag: "Decida antes de conferir" }
          ) +
          "<p>1–3 → obrigatório 3–2, e 2 é saturado: o caminho 1–3–2 tem comprimento par e termina coberto. " +
          "1–4 → obrigatório 4–8, e 8 é saturado. Os dois ramos morrem em vértice saturado, então nenhum é aumentante.</p>",
        VIEW,
        function (svg) {
          draw(svg, M3, {
            active: ["1"],
            marked: ["2", "3", "4", "8"],
            activeEdges: [["1", "3"], ["2", "3"], ["1", "4"], ["4", "8"]],
            focus: true,
            legend: [LEG_M, { label: "fora de M, explorada", color: "var(--yellow)" }, LEG_SAT],
          });
        }
      ),
      G.svgStep(
        "Busca alternante a partir de 7: mesmos becos",
        "<p>Repetindo a partir do outro exposto: 7–3 → obrigatório 3–2 (para em 2, saturado); " +
          "7–6 → obrigatório 6–5 (para em 5, saturado).</p>" +
          "<p>Esgotamos as duas raízes possíveis — só se procura aumentante a partir de vértice exposto — " +
          "e nenhum ramo terminou em vértice exposto. Essa é a certificação que a banca cobra.</p>",
        VIEW,
        function (svg) {
          draw(svg, M3, {
            active: ["7"],
            marked: ["2", "3", "5", "6"],
            activeEdges: [["3", "7"], ["2", "3"], ["6", "7"], ["5", "6"]],
            focus: true,
            legend: [LEG_M, { label: "fora de M, explorada", color: "var(--yellow)" }, LEG_SAT],
          });
        }
      ),
      G.trapStep(
        "1 e 7 estão expostos, mas 1–3–7 não vale",
        "<p>O erro clássico: ver dois expostos, achar um caminho entre eles e declarar aumento. " +
          "O caminho 1–3–7 liga exposto a exposto, mas suas <em>duas</em> arestas estão fora de M — " +
          "duas seguidas fora de M, logo ele não é alternante.</p>" +
          "<p>Além disso ele tem comprimento par: num aumentante o número de arestas é sempre ímpar, " +
          "porque as fora de M têm de ser uma a mais que as de M.</p>" +
          box("danger", "Não é aumentante",
            "Trocar M ao longo de 1–3–7 <em>não</em> aumenta |M|: sairiam duas arestas e entraria uma só. " +
            "Alternância é obrigatória, não decorativa."),
        VIEW,
        function (svg) {
          draw(svg, M3, {
            active: ["1", "7"],
            marked: ["3"],
            activeEdges: [["1", "3"], ["3", "7"]],
            focus: true,
            legend: [LEG_M, { label: "caminho 1–3–7 (não alternante)", color: "var(--yellow)" }, LEG_SAT],
          });
        }
      ),
      G.domStep(
        "Berge conclui: M é máximo, ν(G) = 3",
        "<p>As buscas a partir de 1 e de 7 varreram todos os caminhos alternantes possíveis e nenhum terminou " +
          "em vértice exposto. Pelo teorema de Berge, M é máximo e ν(G) = 3.</p>" +
          "<p>Consequência: <strong>não existe emparelhamento perfeito</strong>. Com 8 vértices, um perfeito " +
          "precisaria de |M| = 4, e acabamos de provar que 4 é inatingível.</p>",
        function (host) {
          G.checklist(host, [
            { text: "|M| = 3 com as três arestas duas a duas disjuntas", cls: "ok" },
            { text: "restam exatamente dois expostos: 1 e 7", cls: "ok" },
            { text: "toda busca alternante a partir de 1 e de 7 morre em vértice saturado", cls: "ok" },
            { text: "logo não há aumentante ⇒ M é máximo (Berge)", cls: "ok" },
          ], { title: "Certificação exigida na prova" });
        }
      ),
      G.svgStep(
        "Certificado independente: cobertura {3, 4, 6}",
        "<p>Quem quiser um segundo argumento pode exibir uma <strong>cobertura por vértices</strong>: todo par " +
          "de M usa vértices distintos, então ν(G) ≤ τ(G) sempre.</p>" +
          "<p>Os vértices 3, 4 e 6 tocam as sete arestas (3+2+2 = 7), logo τ(G) ≤ 3 e portanto ν(G) ≤ 3. " +
          "Como já exibimos M com |M| = 3, os dois lados se encontram: ν = τ = 3.</p>",
        VIEW,
        function (svg) {
          draw(svg, M3, {
            active: ["3", "4", "6"],
            notes: { "3": "cobre 3", "4": "cobre 2", "6": "cobre 2" },
            legend: [LEG_M, { label: "cobertura por vértices", color: "var(--yellow)" }, LEG_OUT],
          });
        }
      ),
      G.domStep(
        "A cadeia de aumentos não é única",
        "<p>Trocar a ordem de varredura leva a outro M com a mesma cardinalidade. O que a banca corrige não é " +
          "<em>qual</em> matching saiu, e sim a cardinalidade 3 acompanhada da prova de ausência de aumentante.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Matching máximo (exemplos)", "|M|", "expostos"],
            rows: [
              ["{{2,3},{5,6},{4,8}}", "3", "1, 7"],
              ["{{5,6},{3,7},{1,4}}", "3", "2, 8"],
              ["{{2,3},{6,7},{4,8}}", "3", "1, 5"],
            ],
            activeRow: 0,
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Qualquer matching de cardinalidade 3 acompanhado da certificação de Berge atende ao enunciado.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Emparelhamento máximo com <strong>|M| = 3</strong>, por exemplo {{2,3},{5,6},{4,8}}. " +
              "Berge: não sobra nenhum caminho aumentante, logo ν(G) = 3 e não há emparelhamento perfeito.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Comece de M = ∅ e escreva <em>cada</em> iteração: caminho P, M Δ P, novo |M|.</li>" +
              "<li>Ao travar, liste os vértices expostos e mostre a busca alternante de cada um morrendo em vértice saturado.</li>" +
              "<li>Só então invoque Berge — a frase “não há caminho aumentante” sem a busca não vale ponto.</li>" +
              "<li>Se quiser reforço, exiba uma cobertura do mesmo tamanho: ν ≤ τ fecha a cota por cima.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-23-01-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 3 · 2023/1",
    title: "Berge: matching máximo na árvore",
    type: "computacional",
    tags: ["berge", "emparelhamento máximo", "caminho aumentante"],
    hubDesc: "Partir de M vazio, aumentar três vezes e aplicar Berge.",
    statement:
      "<p>Com base no teorema de Berge, determine um emparelhamento máximo para o seguinte grafo.</p>" +
      "<p><strong>Grafo G (árvore):</strong> V = {1,…,8}. Arestas: {1,3}, {1,4}, {2,3}, {3,7}, {4,8}, {5,6}, {6,7}.</p>" +
      "<p>Você deve iniciar com um emparelhamento M = ∅ e demonstrar cada iteração do método de cálculo " +
      "(OBS: é obrigatório demonstrar o método passo a passo).</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-23-01-q1",
      label: "3ª avaliação 2023/1 · Q1",
      exam: "p3-23-01",
      item: "q1",
    },
    answers: { matchingSize: 3, nu: 3 },
    parts: [{ label: "Resolução", build: build }],
  });
})();
