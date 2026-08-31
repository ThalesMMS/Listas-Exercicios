/*
 * gp-p3-22-02-q1.js — Blossom C5: contração, lifting e matching perfeito.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "2", x: 70, y: 200 },
    { id: "3", x: 210, y: 200 },
    { id: "1", x: 210, y: 70 },
    { id: "7", x: 370, y: 200 },
    { id: "4", x: 210, y: 340 },
    { id: "8", x: 370, y: 340 },
    { id: "6", x: 530, y: 200 },
    { id: "5", x: 670, y: 200 },
  ];
  var EDGES = [
    { from: "1", to: "3" },
    { from: "1", to: "4" },
    { from: "2", to: "3" },
    { from: "3", to: "7" },
    { from: "4", to: "8" },
    { from: "5", to: "6" },
    { from: "6", to: "7" },
    { from: "7", to: "8" },
  ];
  var M0 = [["1", "3"], ["6", "7"], ["4", "8"]];
  var M1 = [["2", "3"], ["1", "4"], ["7", "8"], ["5", "6"]];

  /* Ciclo ímpar candidato a botão e o caminho aumentante levantado. */
  var CYCLE = [["1", "3"], ["3", "7"], ["7", "8"], ["4", "8"], ["1", "4"]];
  var INSIDE = [["1", "3"], ["1", "4"], ["4", "8"], ["7", "8"]];
  var LIFTED = [["2", "3"], ["1", "3"], ["1", "4"], ["4", "8"], ["7", "8"], ["6", "7"], ["5", "6"]];

  /* Caixa de destaque em passo svg: mesmas classes de EX.Content.callout. */
  function box(kind, title, html) {
    return (
      '<div class="ex-callout ' + kind + '">' +
      '<div class="ex-callout-title">' + title + "</div>" +
      '<div class="ex-callout-body">' + html + "</div></div>"
    );
  }

  function inPairs(pairs, a, b) {
    var i;
    for (i = 0; i < pairs.length; i++) {
      if ((pairs[i][0] === a && pairs[i][1] === b) || (pairs[i][0] === b && pairs[i][1] === a)) return true;
    }
    return false;
  }

  /*
   * O número não aparece nesta figura: o que a aresta "diz" é se ela está
   * dentro ou fora de M — exatamente a informação que a alternância consome.
   */
  function withM(edges, M) {
    return edges.map(function (e) {
      var c = G.clone(e);
      var on = inPairs(M, e.from, e.to);
      if (on) c.kind = "path";
      c.title = "{" + e.from + "," + e.to + "} — " +
        (on ? "está EM M (aresta emparelhada)" : "livre: fora de M");
      return c;
    });
  }

  /* Anotações curtas por vértice, sem mexer nas coordenadas. */
  function nodesWith(extra) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      var x = extra && extra[n.id];
      if (x) {
        if (x.note != null) c.note = x.note;
        if (x.title != null) c.title = x.title;
      }
      return c;
    });
  }

  function drawG(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: nodesWith(opts.extra), edges: withM(EDGES, opts.M || M0) }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
      focusNodes: opts.focusNodes,
      focusEdges: opts.focusEdges,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { corner: "top-left" });
  }

  var GB_NODES = [
    { id: "2", x: 100, y: 210, note: "exposto", title: "2 — exposto: extremo possível do aumentante" },
    {
      id: "b", x: 300, y: 210, label: "b",
      title: "b — o botão B = {1,3,4,7,8} inteiro virou um vértice só",
    },
    { id: "6", x: 500, y: 210, title: "6 — emparelhado com a base 7, que agora está dentro de b" },
    { id: "5", x: 660, y: 210, note: "exposto", title: "5 — exposto: o outro extremo" },
  ];
  var GB_EDGES = [
    { from: "2", to: "b", title: "veio de {2,3}: 3 pertence a B" },
    { from: "6", to: "b", title: "veio de {6,7}: única aresta de M/B" },
    { from: "5", to: "6", title: "{5,6} não toca B, atravessa a contração intacta" },
  ];

  function drawGB(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: GB_NODES, edges: withM(GB_EDGES, [["6", "b"]]) }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
  }

  var LEGEND = [
    { label: "aresta de M", kind: "path" },
    { label: "aresta livre", color: "var(--ink-dim)" },
  ];

  function build() {
    return [
      G.svgStep(
        "Separar M dos vértices expostos",
        "<p>Um caminho <strong>M-aumentante</strong> alterna livre / de M / livre… e precisa " +
          "<em>começar e terminar</em> em vértice exposto. Por isso a primeira leitura da figura " +
          "não é “quais arestas existem”, e sim “quem ainda não tem par”.</p>" +
          "<p>M = {{1,3},{6,7},{4,8}} cobre seis vértices. Sobram <code>2</code> e <code>5</code>: " +
          "são os dois únicos extremos possíveis de qualquer aumentante neste grafo.</p>" +
          G.ask(
            "Com |V| = 8 e |M| = 3, quantos vértices ficam expostos?",
            "<p>8 − 2·3 = <strong>2</strong>. Como só há dois, todo aumentante liga " +
              "<code>2</code> a <code>5</code> — não existe outra escolha de extremos.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M0,
            highlight: ["2", "5"],
            marked: ["1", "3", "4", "6", "7", "8"],
            legend: LEGEND,
            extra: {
              2: { note: "exposto", title: "2 — exposto: nenhuma aresta de M o toca" },
              5: { note: "exposto", title: "5 — exposto: nenhuma aresta de M o toca" },
              1: { title: "1 — emparelhado com 3" },
              3: { title: "3 — emparelhado com 1" },
              4: { title: "4 — emparelhado com 8" },
              8: { title: "8 — emparelhado com 4" },
              6: { title: "6 — emparelhado com 7" },
              7: { title: "7 — emparelhado com 6, e 6 está FORA do ciclo" },
            },
          });
        }
      ),
      G.svgStep(
        "Localizar o único ciclo ímpar",
        "<p>Contrair só faz sentido onde existe ciclo <strong>ímpar</strong>: é ele que quebra a " +
          "busca alternada, porque num ciclo ímpar não dá para alternar até fechar a volta.</p>" +
          "<p>Confira por contagem, não por inspeção: |V| = 8, |E| = 8 e o grafo é conexo, então " +
          "há exatamente |E| − |V| + 1 = <strong>1</strong> ciclo independente. Ele é " +
          "<code>1–3–7–8–4–1</code>, de comprimento 5. Os vértices 2, 5 e 6 ficam pendurados " +
          "fora dele.</p>",
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M0,
            focus: true,
            active: ["1", "3", "7", "8", "4"],
            activeEdges: CYCLE,
            extra: { 7: { title: "7 — está no ciclo e emparelhado para fora dele" } },
          });
        }
      ),
      G.svgStep(
        "Conferir a definição de M-botão",
        "<p>Um ciclo de 2k+1 vértices é um <strong>M-botão</strong> quando tem exatamente k " +
          "arestas de M dentro dele. Aqui k = 2: <code>{1,3}</code> e <code>{4,8}</code> " +
          "(as duas em destaque). Sobra um vértice sem par dentro do ciclo — a <strong>base</strong>.</p>" +
          "<p>A base é <code>7</code>: ela é emparelhada, mas para <em>fora</em> do ciclo (com 6). " +
          "B = {1,3,4,7,8}.</p>" +
          box(
            "warn",
            "Armadilha de prova",
            "A base <strong>não</strong> precisa ser exposta — precisa ser o único vértice do " +
              "ciclo cuja aresta de M sai do ciclo. Contar 3 arestas de M dentro do C<sub>5</sub>, " +
              "ou eleger 3 como base, invalida a contração inteira."
          ),
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M0,
            focus: true,
            active: ["7"],
            marked: ["1", "3", "4", "8"],
            activeEdges: CYCLE,
            legend: LEGEND,
            extra: {
              7: { note: "base", title: "base do botão: emparelhada com 6, fora do ciclo" },
              1: { note: "par 3" },
              4: { note: "par 8" },
            },
          });
        }
      ),
      G.svgStep(
        "Contrair: G/B e M/B",
        "<p>Contrair colapsa B em um vértice único <code>b</code>. Toda aresta com uma ponta " +
          "em B e outra fora passa a incidir em <code>b</code>; as arestas <em>internas</em> a B " +
          "desaparecem — inclusive <code>{1,3}</code> e <code>{4,8}</code>, que eram de M.</p>" +
          "<p>Resultado: G/B tem V = {2, 5, 6, b} e E = {{2,b}, {6,b}, {5,6}}. " +
          "M/B = {{6,b}} — a única aresta de M que sobreviveu, porque era a da base.</p>" +
          G.ask(
            "Por que M/B não perde a propriedade de emparelhamento?",
            "<p>Porque só uma aresta de M tocava B de fora (a da base). Se houvesse duas, " +
              "<code>b</code> ficaria com grau 2 em M/B e M/B deixaria de ser emparelhamento — " +
              "é exatamente isso que a definição de base impede.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawGB(svg, { active: ["b"], highlight: ["2", "5"], marked: ["6"] });
          G.svgLegend(svg, LEGEND, { corner: "top-left" });
        }
      ),
      G.svgStep(
        "Caminho M/B-aumentante em G/B",
        "<p>Em G/B o grafo virou um caminho de quatro vértices, e aí a alternância se confere a olho:</p>" +
          "<p><code>2 – b</code> livre · <code>b – 6</code> em M/B · <code>6 – 5</code> livre. " +
          "Três arestas (ímpar), extremos <code>2</code> e <code>5</code> expostos: é aumentante.</p>",
        VIEW,
        function (svg) {
          drawGB(svg, {
            focus: true,
            highlight: ["2", "5"],
            marked: ["6", "b"],
            activeEdges: [["2", "b"], ["6", "b"], ["5", "6"]],
          });
        }
      ),
      G.svgStep(
        "Lifting: por onde o caminho entra e sai do botão",
        "<p>O <strong>lifting</strong> desfaz a contração trocando o vértice <code>b</code> " +
          "pelo trecho real dentro de B. Duas pontas já estão fixadas pelo caminho em G/B:</p>" +
          "<ul><li>a aresta <code>2–b</code> era, em G, a aresta <code>2–3</code> ⇒ o caminho " +
          "<strong>entra</strong> em <code>3</code>;</li>" +
          "<li>a aresta <code>b–6</code> era <code>7–6</code> ⇒ o caminho <strong>sai</strong> " +
          "pela base <code>7</code>.</li></ul>" +
          "<p>Falta só ligar 3 a 7 andando pelo ciclo. Há dois sentidos, e só um serve. " +
          "As duas primeiras arestas possíveis — <code>3–1</code> e <code>3–7</code> — estão " +
          "no desenho com o mesmo destaque; a legenda diz qual delas está em M.</p>" +
          G.choice(
            "Saindo de <code>3</code>, por qual aresta o caminho deve seguir dentro do botão?",
            [
              {
                text: "<code>3–1</code> — o sentido longo",
                ok: true,
                why: "<p>A aresta de entrada <code>2–3</code> é <em>livre</em>, então a " +
                  "próxima tem de estar <em>em M</em> — e <code>{1,3}</code> está.</p>",
              },
              {
                text: "<code>3–7</code> — o atalho direto até a base",
                why: "<p><code>{3,7}</code> também é livre. Duas arestas livres seguidas " +
                  "quebram a alternância, e o caminho deixa de ser M-alternante.</p>",
              },
              {
                text: "Tanto faz: o ciclo é simétrico",
                why: "<p>Não é. Num M-botão exatamente <strong>um</strong> dos dois sentidos " +
                  "sai da porta de entrada por aresta de M — é isso que faz a contração " +
                  "valer a pena.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          /*
           * As duas candidatas da escolha ({1,3} e {3,7}) precisam do MESMO peso
           * visual. Com o foco derivado de active/marked/highlight o vértice 1 ficava
           * de fora, e {1,3} — a resposta certa — era desenhada a 30% enquanto o
           * distrator {3,7} ficava aceso: a figura empurrava para o erro. Aqui o
           * conjunto em foco é explícito e inclui 1.
           */
          drawG(svg, {
            M: M0,
            focusNodes: ["2", "3", "1", "7", "6", "5"],
            focusEdges: [["1", "3"], ["3", "7"]],
            highlight: ["2", "5"],
            active: ["3", "7"],
            marked: ["6"],
            activeEdges: [["2", "3"], ["6", "7"], ["5", "6"]],
            legend: LEGEND,
            extra: {
              3: { note: "entra", title: "3 — porta de entrada: veio pela aresta livre 2–3" },
              7: { note: "sai (base)", title: "7 — base: sai por 7–6, que está em M" },
              1: { title: "1 — o outro sentido do ciclo passa por aqui" },
            },
          });
        }
      ),
      G.svgStep(
        "Armadilha: o atalho 3–7 quebra a alternância",
        "<p>O sentido curto do ciclo é <code>3–7</code>, uma aresta só. Tentador, e errado: " +
          "<code>2–3</code> é livre e <code>3–7</code> também é livre. Duas livres seguidas " +
          "não formam caminho alternante.</p>" +
          box(
            "danger",
            "Erro clássico",
            "Levantar o botão pelo caminho <em>mais curto</em>. O critério não é comprimento, " +
              "é paridade: o trecho dentro do botão tem de sair de 3 por uma aresta <strong>de M</strong> " +
              "e chegar à base por uma aresta <strong>livre</strong>. Um ciclo ímpar sempre oferece " +
              "exatamente um dos dois sentidos com essa propriedade."
          ),
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M0,
            focus: true,
            highlight: ["2"],
            active: ["3", "7"],
            activeEdges: [["2", "3"], ["3", "7"]],
            extra: {
              3: { note: "livre → livre" },
              7: { note: "base" },
            },
          });
        }
      ),
      G.svgStep(
        "O sentido longo é o que alterna: 3–1–4–8–7",
        "<p>Pelo outro sentido a alternância fecha: <code>3–1</code> em M · <code>1–4</code> livre · " +
          "<code>4–8</code> em M · <code>8–7</code> livre. Chega à base <code>7</code> por aresta " +
          "livre, e a saída <code>7–6</code> é de M. Encaixa dos dois lados.</p>" +
          G.ask(
            "Quantas arestas tem esse trecho, e por que isso importa?",
            "<p>Quatro — comprimento <strong>par</strong>. É o que mantém a paridade global do " +
              "caminho ímpar: 1 (entrada) + 4 (botão) + 2 (saída até 5) = 7 arestas.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M0,
            focus: true,
            active: ["3", "1", "4", "8", "7"],
            activeEdges: INSIDE,
            legend: LEGEND,
            extra: {
              3: { note: "entra" },
              7: { note: "base" },
            },
          });
        }
      ),
      G.svgStep(
        "Caminho M-aumentante completo em G",
        "<p>Juntando entrada, trecho do botão e saída: " +
          "<span class='accent'>2 – 3 – 1 – 4 – 8 – 7 – 6 – 5</span>.</p>" +
          "<p>Sete arestas alternando livre / M / livre / M / livre / M / livre, com " +
          "<code>2</code> e <code>5</code> expostos nas pontas. Quatro delas são livres e " +
          "três são de M — é essa diferença de um que aumenta o emparelhamento.</p>",
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M0,
            focus: true,
            highlight: ["2", "5"],
            active: ["3", "1", "4", "8", "7", "6"],
            activeEdges: LIFTED,
            legend: LEGEND,
          });
        }
      ),
      G.svgStep(
        "Trocar ao longo do caminho: M △ P",
        "<p>A diferença simétrica troca o papel de cada aresta <em>do caminho</em>: as três de M " +
          "saem, as quatro livres entram. Nada fora de P é tocado — aqui não sobrou nada fora.</p>" +
          "<p>M′ = {{2,3},{1,4},{7,8},{5,6}}: os oito vértices ficam emparelhados, " +
          "logo M′ é <strong>perfeito</strong> e, por isso, também máximo.</p>",
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M1,
            marked: ["1", "2", "3", "4", "5", "6", "7", "8"],
            legend: LEGEND,
            extra: {
              2: { note: "par 3" },
              5: { note: "par 6" },
            },
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Contração e lifting são obrigatórios porque o enunciado pede — mesmo quando a " +
          "floresta de Edmonds já enxergaria o aumentante direto.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Item", "Resultado"],
            rows: [
              ["a) B", "{1,3,4,7,8} (base 7); G/B = {2,5,6,b}; M/B = {{6,b}}"],
              ["b) P em G/B", "2 – b – 6 – 5"],
              ["b) lifting", "2 – 3 – 1 – 4 – 8 – 7 – 6 – 5"],
              ["c) M′", "{{2,3},{1,4},{7,8},{5,6}}  |M′| = 4"],
            ],
            activeRow: 3,
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Emparelhamento máximo (perfeito) de cardinalidade <strong>4</strong>.",
          });
          G.checklist(host, [
            { text: "base do botão = único vértice do ciclo emparelhado para fora", cls: "ok" },
            { text: "trecho dentro do botão tem comprimento par", cls: "ok" },
            { text: "caminho final alterna e tem as duas pontas expostas", cls: "ok" },
            { text: "|M′| = |M| + 1 = 4", cls: "ok" },
          ], { title: "Como reconhecer na prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Ciclo <strong>ímpar</strong> com k arestas de M dentro e um vértice sobrando " +
              "= botão. Contraia, resolva no grafo menor, e levante escolhendo o sentido que " +
              "sai da porta de entrada por uma aresta <strong>de M</strong>.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-22-02-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 3 · 2022/2",
    title: "Blossom C5: contração e lifting",
    type: "computacional",
    tags: ["emparelhamento", "blossom", "edmonds", "caminho aumentante"],
    hubDesc: "Contrair o C5, levantar o aumentante e obter o matching perfeito.",
    statement:
      "<p>Considere o grafo G = (V, E) e um emparelhamento M = {{1, 3}, {6, 7}, {4, 8}}.</p>" +
      "<p><strong>Grafo:</strong> V = {1,…,8}. Arestas: {1,3}, {1,4}, {2,3}, {3,7}, {4,8}, {5,6}, {6,7}, {7,8}.</p>" +
      "<ol>" +
      "<li>Identifique um M-botão B (ou M-blossom) em G e apresente G/B e M/B;</li>" +
      "<li>Determine um caminho M/B-aumentante em G/B e realize a expansão (lifting) para um caminho M-aumentante em G;</li>" +
      "<li>Atualize o emparelhamento utilizando o caminho M-aumentante.</li>" +
      "</ol>",
    provenance: {
      kind: "prova",
      sourceId: "p3-22-02-q1",
      label: "3ª avaliação 2022/2 · Q1",
      exam: "p3-22-02",
      item: "q1",
    },
    answers: { matchingSize: 4, matching: "{{2,3},{1,4},{7,8},{5,6}}" },
    parts: [{ label: "Resolução", build: build }],
  });
})();
