/*
 * gp-p2-23-01-q1.js — Ciclos fundamentais de G1 (mesmo grafo A–G de 2022/1 Q1).
 *
 * Roteiro: constrói a AGM por Kruskal (a árvore de referência), enuncia a regra
 * do ciclo fundamental e depois isola UM ciclo por passo com focus + shown.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 440];

  var NODES = [
    { id: "A", x: 140, y: 70, title: "A — em G1 grau 2: AB(7), AD(5). Em T grau 2 (AD, AB): é a dobradiça entre D e B" },
    { id: "B", x: 380, y: 70, title: "B — em G1 grau 4: AB(7), BC(8), BD(9), BE(7). Em T grau 2 (AB, BE)" },
    { id: "C", x: 620, y: 70, title: "C — em G1 grau 2: BC(8), CE(5). Em T é folha: só CE" },
    { id: "D", x: 180, y: 220, title: "D — em G1 grau 4: AD(5), BD(9), DE(15), DF(6). Em T grau 2 (AD, DF)" },
    { id: "E", x: 500, y: 220, title: "E — em G1 grau 5: BE(7), CE(5), DE(15), EF(8), EG(9). Em T grau 3 (CE, BE, EG)" },
    { id: "F", x: 240, y: 380, title: "F — em G1 grau 3: DF(6), EF(8), FG(11). Em T é folha: só DF" },
    { id: "G", x: 560, y: 380, title: "G — em G1 grau 2: EG(9), FG(11). Em T é folha: só EG" },
  ];

  var ALL = [
    { from: "A", to: "B", weight: 7, id: "AB", title: "AB, peso 7 — 4ª aceita por Kruskal; entra na AGM" },
    { from: "A", to: "D", weight: 5, id: "AD", title: "AD, peso 5 — 1ª aceita por Kruskal; entra na AGM" },
    { from: "B", to: "C", weight: 8, id: "BC", title: "BC, peso 8 — rejeitada: fecha o ciclo fundamental B–E–C–B" },
    { from: "B", to: "D", weight: 9, id: "BD", title: "BD, peso 9 — rejeitada: fecha o ciclo fundamental B–A–D–B" },
    { from: "B", to: "E", weight: 7, id: "BE", title: "BE, peso 7 — 5ª aceita por Kruskal; entra na AGM" },
    { from: "C", to: "E", weight: 5, id: "CE", title: "CE, peso 5 — 2ª aceita por Kruskal; entra na AGM" },
    { from: "D", to: "E", weight: 15, id: "DE", title: "DE, peso 15 — rejeitada: fecha o ciclo fundamental D–A–B–E–D" },
    { from: "D", to: "F", weight: 6, id: "DF", title: "DF, peso 6 — 3ª aceita por Kruskal; entra na AGM" },
    { from: "E", to: "F", weight: 8, id: "EF", title: "EF, peso 8 — rejeitada: fecha o ciclo fundamental E–B–A–D–F–E" },
    { from: "E", to: "G", weight: 9, id: "EG", title: "EG, peso 9 — 6ª e última aceita por Kruskal; entra na AGM" },
    { from: "F", to: "G", weight: 11, id: "FG", title: "FG, peso 11 — rejeitada: fecha o ciclo F–D–A–B–E–G–F" },
  ];

  var MST = ["AD", "CE", "DF", "AB", "BE", "EG"];

  /* Ordem em que Kruskal examina as arestas (peso crescente, desempate estável). */
  var KRUSKAL = [
    { id: "AD", w: 5, ok: true, why: "A e D em componentes distintas" },
    { id: "CE", w: 5, ok: true, why: "C e E em componentes distintas" },
    { id: "DF", w: 6, ok: true, why: "liga F a {A,D}" },
    { id: "AB", w: 7, ok: true, why: "liga B a {A,D,F}" },
    { id: "BE", w: 7, ok: true, why: "funde {A,B,D,F} com {C,E}" },
    { id: "BC", w: 8, ok: false, why: "B e C já ligados por B–E–C" },
    { id: "EF", w: 8, ok: false, why: "E e F já ligados por E–B–A–D–F" },
    { id: "BD", w: 9, ok: false, why: "B e D já ligados por B–A–D" },
    { id: "EG", w: 9, ok: true, why: "G ainda estava isolado; EG (9) é examinada antes de FG (11)" },
    { id: "FG", w: 11, ok: false, why: "G já entrou pela aresta EG" },
    { id: "DE", w: 15, ok: false, why: "D e E já ligados por D–A–B–E" },
  ];

  var CYCLES = [
    {
      extra: "BC", w: 8, path: "B–E–C", cycle: "B–E–C–B",
      edges: ["BE", "CE", "BC"], nodes: ["B", "E", "C"],
      note: "triângulo: o caminho em T tem só duas arestas",
      quizAlts: [
        { text: "<code>B–E–C–B</code>", ok: true,
          why: "<p><code>BE</code> e <code>CE</code> estão em T e ligam B a C. Como T é árvore, esse caminho é o único.</p>" },
        { text: "<code>B–D–E–C–B</code>",
          why: "<p>usa <code>BD</code>, que ficou <em>fora</em> de T. Só se anda por arestas da árvore — senão dá para inventar quantos “ciclos” se quiser.</p>" },
        { text: "<code>B–A–D–E–C–B</code>",
          why: "<p>usa <code>DE</code> (15), também fora de T. E o próprio fato de existirem dois candidatos já denuncia o erro: em árvore o caminho entre dois vértices é único.</p>" },
      ],
    },
    {
      extra: "EF", w: 8, path: "E–B–A–D–F", cycle: "E–B–A–D–F–E",
      edges: ["BE", "AB", "AD", "DF", "EF"], nodes: ["E", "B", "A", "D", "F"],
      note: "E e F são vizinhos em G1, mas ficaram longe dentro de T",
    },
    {
      extra: "BD", w: 9, path: "B–A–D", cycle: "B–A–D–B",
      edges: ["AB", "AD", "BD"], nodes: ["B", "A", "D"],
      note: "triângulo formado pelas duas únicas arestas de A",
    },
    {
      extra: "FG", w: 11, path: "F–D–A–B–E–G", cycle: "F–D–A–B–E–G–F",
      edges: ["DF", "AD", "AB", "BE", "EG", "FG"], nodes: ["F", "D", "A", "B", "E", "G"],
      note: "o maior: atravessa cinco das seis arestas de T",
    },
    {
      extra: "DE", w: 15, path: "D–A–B–E", cycle: "D–A–B–E–D",
      edges: ["AD", "AB", "BE", "DE"], nodes: ["D", "A", "B", "E"],
      note: "a aresta mais cara de G1; nunca entraria na AGM",
    },
  ];

  var inT = {};
  MST.forEach(function (id) { inT[id] = true; });

  /* Verde = aresta de T; laranja = a aresta extra que este passo está fechando. */
  /* didatica.js (infra) é opcional: degrada para string vazia se ausente. */
  function ask(q, a, opts) {
    return typeof G.ask === "function" ? G.ask(q, a, opts) : "";
  }
  function choice(q, alts, opts) {
    return typeof G.choice === "function" ? G.choice(q, alts, opts) : "";
  }
  function checklist(host, items, opts) {
    if (typeof G.checklist === "function") G.checklist(host, items, opts);
  }
  function legend(svg, items, corner) {
    if (typeof G.svgLegend === "function") G.svgLegend(svg, items, { corner: corner || "top-left" });
  }

  function paint(extra) {
    return ALL.map(function (e) {
      var c = G.clone(e);
      if (inT[e.id]) c.kind = "tree";
      else if (extra && e.id === extra) c.kind = "back";
      return c;
    });
  }

  function cycleStep(c) {
    var reveal = "Em T, o único caminho de " + c.extra.charAt(0) + " até " + c.extra.charAt(1) +
      " é <strong>" + c.path + "</strong>. Devolver " + c.extra +
      " ao desenho fecha esse caminho e produz <strong>" + c.cycle + "</strong>.";
    var setup = "O passo mostra só T ∪ {" + c.extra + "}: como T é árvore, acrescentar uma aresta cria " +
      "exatamente um ciclo — nem zero, nem dois.";
    /*
     * No passo com quiz a ordem se inverte: monta-se a cena, pergunta-se, e só
     * depois o texto revela caminho e ciclo. Imprimir a resposta antes da
     * pergunta — como estava — esvazia a escolha e a nota do passo mente.
     */
    var body = c.quizAlts
      ? "<p>" + setup + " Fora a própria extra, o ciclo só pode usar aresta verde: é a única regra em " +
          "jogo aqui.</p>" +
        choice("Qual é o ciclo fundamental de <code>" + c.extra + "</code>?", c.quizAlts,
          { tag: "Escolha e confira no desenho" }) +
        "<p><strong>Conferência.</strong> " + reveal + " (" + c.note + ")</p>"
      : "<p>" + reveal + "</p>" +
        "<p>" + setup + " " + c.note + ".</p>";
    return G.svgStep(
      "Ciclo de " + c.extra + " (peso " + c.w + ")",
      body,
      VIEW,
      function (svg) {
        G.drawTree(svg, { nodes: NODES, edges: paint(c.extra) }, {
          view: VIEW,
          shown: MST.concat([c.extra]),
          activeEdges: c.edges,
          active: c.nodes,
          focus: true,
        });
        legend(svg, [
          { kind: "tree", label: "aresta da AGM" },
          { color: "var(--yellow)", label: "ciclo em foco" },
          { kind: "back", label: "extra " + c.extra },
        ], "bottom-left");
      }
    );
  }

  function build() {
    var steps = [
      G.svgStep(
        "Fixar a árvore antes de falar em ciclo",
        "<p>G1 tem n = 7 vértices e m = 11 arestas. “Ciclo fundamental” não é propriedade de G1 sozinho: " +
          "só faz sentido <em>em relação a uma árvore geradora</em>. O enunciado manda usar a AGM, então o " +
          "primeiro trabalho é obter T — a resposta muda se a árvore mudar.</p>" +
          "<p>Passe o mouse (ou o Tab) por um vértice para acender a vizinhança e conferir os pesos incidentes.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, { nodes: NODES, edges: paint() }, { view: VIEW });
        }
      ),
      G.domStep(
        "Kruskal: peso crescente, rejeitando quem fecha ciclo",
        "<p>A regra de Kruskal é uma só: percorra as arestas em ordem de peso não decrescente e aceite " +
          "a aresta somente quando ela unir <em>duas componentes diferentes</em>. Rejeitar é exatamente " +
          "“esta aresta fecharia um ciclo” — é a mesma ideia que a questão vai cobrar depois.</p>" +
          "<p>Seis aceitas (n − 1 = 6), custo 5 + 5 + 6 + 7 + 7 + 9 = <strong>39</strong>.</p>" +
          choice("Kruskal já aceitou <code>AD</code>, <code>CE</code>, <code>DF</code> e <code>AB</code>. " +
            "Qual entra a seguir?",
            [
              { text: "<code>BE</code> (7)", ok: true,
                why: "<p>é a mais leve ainda não examinada e funde as componentes {A,B,D,F} e {C,E}. " +
                  "Depois dela só falta alcançar G.</p>" },
              { text: "<code>BC</code> (8)", 
                why: "<p><code>BC</code> também uniria duas componentes — não fecha ciclo nenhum neste ponto. " +
                  "Mas pesa 8, e Kruskal examina em ordem de peso: <code>BE</code> (7) vem antes. " +
                  "Rejeitar não é o mesmo que “vir depois”.</p>" },
              { text: "<code>BD</code> (9)",
                why: "<p>além de ser mais pesada, <code>BD</code> nunca entraria: B e D já estão ligados " +
                  "por B–A–D. É rejeição por ciclo, não por peso.</p>" },
            ], { tag: "Decida antes de olhar a tabela" }),
        function (host) {
          EX.Content.table(host, {
            headers: ["aresta", "peso", "decisão", "por quê"],
            rows: KRUSKAL.map(function (k) {
              return [k.id, k.w, { html: k.ok ? "<b>aceita</b>" : "rejeita" }, k.why];
            }),
          });
          G.legend(host, [
            { kind: "tree", label: "aresta de T (AGM)" },
            { kind: "back", label: "aresta extra em foco" },
          ], { title: "Cores do diagrama" });
        }
      ),
      G.svgStep(
        "T = {AD, CE, DF, AB, BE, EG}, custo 39",
        "<p>Em verde, as seis arestas da AGM; em cinza, as cinco que sobraram. Toda aresta cinza tem as " +
          "duas pontas já conectadas dentro de T, e é essa conexão prévia que vira ciclo.</p>" +
          "<p>Repare que T não contém nenhuma das arestas caras (DE 15, FG 11): elas serão justamente as " +
          "que fecham os ciclos maiores.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, { nodes: NODES, edges: paint() }, {
            view: VIEW, activeEdges: MST, marked: ["A", "B", "C", "D", "E", "F", "G"],
          });
        }
      ),
      G.domStep(
        "Quantos ciclos existem, e como montar cada um",
        "<p>Cada aresta fora de T produz um e só um ciclo, então o número de ciclos fundamentais é o " +
          "<em>número ciclomático</em> m − n + 1. Aqui: 11 − 7 + 1 = <strong>5</strong>. Se você listar 4 " +
          "ou 6, algo está errado antes mesmo de conferir os ciclos.</p>" +
          ask("Sem olhar a tabela: quantas arestas de G1 ficam <em>fora</em> de T, e por que esse número " +
              "é exatamente o número de ciclos?",
              "<p>Fora de T ficam m − (n − 1) = 11 − 6 = <strong>5</strong> arestas. Cada uma cria um " +
              "ciclo e só um, porque em árvore há um único caminho entre as pontas — daí a igualdade " +
              "com m − n + 1.</p>",
              { hint: "<p>Toda árvore geradora de um grafo com n vértices tem exatamente n − 1 arestas. " +
                "Quantas sobram de 11?</p>" }),
        function (host) {
          EX.Content.definition(host, {
            term: "Ciclo fundamental de e = (u, v) ∉ T",
            html: "É o caminho <em>único</em> de u até v dentro de T, fechado pela própria aresta e. " +
              "Único porque numa árvore existe exatamente um caminho entre dois vértices quaisquer.",
          });
          EX.Content.table(host, {
            headers: ["quantidade", "valor", "de onde vem"],
            rows: [
              ["vértices (n)", 7, "A, B, C, D, E, F, G"],
              ["arestas (m)", 11, "as 11 do enunciado"],
              ["arestas de T", 6, "n − 1"],
              ["arestas fora de T", 5, "m − (n − 1)"],
              ["ciclos fundamentais", 5, "m − n + 1"],
            ],
            activeRow: 4,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: usar o caminho errado",
            html: "O caminho tem que ser percorrido <strong>dentro de T</strong>. Um erro comum é fechar " +
              "BC por B–D–E–C ou por B–C direto usando outra aresta extra: qualquer aresta fora de T no " +
              "meio do caminho invalida o ciclo. Outro erro é listar um ciclo por aresta de T — arestas " +
              "de T não geram ciclo nenhum.",
          });
        }
      ),
    ];

    CYCLES.forEach(function (c) { steps.push(cycleStep(c)); });

    steps.push(
      G.domStep(
        "Os cinco ciclos lado a lado",
        "<p>Repare no padrão: quanto mais longe as pontas da aresta extra caem dentro de T, maior o ciclo. " +
          "BC e BD viram triângulos porque suas pontas estão a duas arestas de distância; FG precisa " +
          "atravessar quase toda a árvore.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["extra", "peso", "caminho em T", "ciclo fundamental"],
            rows: CYCLES.map(function (c) { return [c.extra, c.w, c.path, c.cycle]; }),
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Conferência que quase ninguém faz",
            html: "<strong>Propriedade do ciclo:</strong> se T é AGM, em cada ciclo fundamental a aresta " +
              "extra tem peso <strong>≥</strong> ao de toda aresta de T do ciclo — ela é <em>máxima</em> " +
              "ali. Note o “≥”: com pesos empatados a extra pode apenas empatar no topo, então exigir que " +
              "ela seja <em>estritamente</em> a mais cara é forte demais. Aqui as desigualdades saem " +
              "estritas: BC 8 &gt; 7 e 5; EF 8 &gt; 7, 7, 5, 6; BD 9 &gt; 7 e 5; FG 11 &gt; 6, 5, 7, 7, 9; " +
              "DE 15 &gt; 5, 7, 7. E o teste vale nos dois sentidos: se alguma aresta <em>de T</em> dentro " +
              "de um ciclo fundamental fosse mais cara que a extra, bastaria trocar uma pela outra para " +
              "obter árvore mais barata — logo a sua T não seria mínima.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>AGM e os cinco ciclos fundamentais correspondentes.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "T = {AD, CE, DF, AB, BE, EG}, custo <strong>39</strong>. Ciclos fundamentais (5 = m − n + 1): " +
              "<strong>B–E–C–B</strong>, <strong>E–B–A–D–F–E</strong>, <strong>B–A–D–B</strong>, " +
              "<strong>F–D–A–B–E–G–F</strong>, <strong>D–A–B–E–D</strong>.",
          });
          checklist(host, [
            { text: "T tem n − 1 = 6 arestas e custo 39", cls: "ok" },
            { text: "cinco ciclos listados = m − n + 1 = 11 − 7 + 1", cls: "ok" },
            { text: "todo caminho intermediário usa só arestas de T", cls: "ok" },
            { text: "nenhuma aresta de T é mais cara que a extra do seu ciclo", cls: "ok" },
            { text: "nenhum ciclo repete vértice, e cada um fecha na aresta extra", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Pediu ciclo fundamental? Primeiro construa e <em>escreva</em> a árvore geradora.</li>" +
              "<li>Conte m − n + 1 e prepare esse tanto de linhas na folha.</li>" +
              "<li>Para cada aresta fora de T: ache o caminho em T entre as pontas e feche com ela.</li>" +
              "<li>Valide: dentro de cada ciclo, nenhuma aresta de T pode ser mais cara que a extra.</li>" +
              "</ol>",
          });
        }
      )
    );

    return steps;
  }

  EX.registry.add({
    id: "gp-p2-23-01-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 2 · 2023/1",
    title: "Ciclos fundamentais de G1",
    type: "computacional",
    tags: ["agm", "ciclos-fundamentais"],
    hubDesc: "Listar os cinco ciclos T ∪ {e} sobre a AGM A–G de custo 39.",
    statement:
      "<p>Determine todos os ciclos fundamentais do grafo G1 em relação a sua AGM.</p>" +
      "<p>G1 não direcionado, vértices A–G. Arestas: AB 7, AD 5, BC 8, BD 9, BE 7, CE 5, DE 15, DF 6, EF 8, EG 9, FG 11.</p>" +
      "<p>Layout: A, B, C no topo; D, E no meio; F, G embaixo.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-23-01-q1",
      label: "2ª avaliação 2023/1 · Q1",
      exam: "p2-23-01",
      item: "q1",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
