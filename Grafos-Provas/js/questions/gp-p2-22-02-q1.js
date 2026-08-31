/*
 * gp-p2-22-02-q1.js — Ciclos fundamentais de G1 em relação à AGM.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [820, 440];

  var NODES = [
    { id: "a", x: 70, y: 210 },
    { id: "b", x: 210, y: 70 },
    { id: "c", x: 210, y: 340 },
    { id: "d", x: 380, y: 70 },
    { id: "e", x: 380, y: 205 },
    { id: "f", x: 380, y: 340 },
    { id: "g", x: 560, y: 70 },
    { id: "h", x: 560, y: 340 },
    { id: "i", x: 740, y: 210 },
  ];

  var ALL = [
    { from: "a", to: "b", weight: 4, id: "ab" },
    { from: "a", to: "c", weight: 8, id: "ac" },
    { from: "b", to: "c", weight: 11, id: "bc" },
    { from: "b", to: "d", weight: 9, id: "bd" },
    { from: "c", to: "e", weight: 7, id: "ce" },
    { from: "c", to: "f", weight: 1, id: "cf" },
    { from: "d", to: "e", weight: 2, id: "de" },
    { from: "d", to: "g", weight: 7, id: "dg" },
    { from: "d", to: "h", weight: 4, id: "dh" },
    { from: "e", to: "f", weight: 6, id: "ef" },
    { from: "f", to: "h", weight: 2, id: "fh" },
    { from: "g", to: "h", weight: 14, id: "gh" },
    { from: "g", to: "i", weight: 9, id: "gi" },
    { from: "h", to: "i", weight: 10, id: "hi" },
  ];

  /* Ordem de Kruskal: peso crescente, desempate pelo rótulo da aresta. */
  var ORDER = ["cf", "de", "fh", "ab", "dh", "ef", "ce", "dg", "ac", "bd", "gi", "hi", "bc", "gh"];
  var FIRST5 = ["cf", "de", "fh", "ab", "dh"];
  var MST = ["cf", "de", "fh", "ab", "dh", "dg", "ac", "gi"];

  var CYCLES = [
    { extra: "ef", w: 6, cycle: "e–d–h–f–e", nodes: ["e", "d", "h", "f"], edges: ["de", "dh", "fh", "ef"] },
    { extra: "ce", w: 7, cycle: "c–f–h–d–e–c", nodes: ["c", "f", "h", "d", "e"], edges: ["cf", "fh", "dh", "de", "ce"] },
    { extra: "bd", w: 9, cycle: "b–a–c–f–h–d–b", nodes: ["b", "a", "c", "f", "h", "d"], edges: ["ab", "ac", "cf", "fh", "dh", "bd"] },
    { extra: "hi", w: 10, cycle: "h–d–g–i–h", nodes: ["h", "d", "g", "i"], edges: ["dh", "dg", "gi", "hi"] },
    { extra: "bc", w: 11, cycle: "b–a–c–b", nodes: ["b", "a", "c"], edges: ["ab", "ac", "bc"] },
    { extra: "gh", w: 14, cycle: "g–d–h–g", nodes: ["g", "d", "h"], edges: ["dg", "dh", "gh"] },
  ];

  function degree(id) {
    var d = 0;
    ALL.forEach(function (e) { if (e.from === id || e.to === id) d++; });
    return d;
  }

  /* O tooltip diz o que o número sozinho não diz: papel da aresta em T. */
  function nodes(extra) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = "vértice " + n.id + " · grau " + degree(n.id) + " em G1" +
        (extra && extra[n.id] ? " · " + extra[n.id] : "");
      return c;
    });
  }

  function paint(treeIds, extras) {
    var tset = {}, xset = {};
    (treeIds || []).forEach(function (id) { tset[id] = true; });
    (extras || []).forEach(function (id) { xset[id] = true; });
    return ALL.map(function (e) {
      var c = G.clone(e);
      if (tset[e.id]) {
        c.kind = "tree";
        c.title = "peso " + e.weight + " · aresta de T (aceita por Kruskal)";
      } else if (xset[e.id]) {
        c.kind = "back";
        c.color = "var(--orange)";
        c.title = "peso " + e.weight + " · fora de T: fecha exatamente um ciclo com T";
      } else {
        c.title = "peso " + e.weight + " · aresta de G1";
      }
      return c;
    });
  }

  /* Cada aresta extra recebe, no máximo, uma caixa: caixa em todo passo vira ruído. */
  var CYCLE_BOX = {
    ef: G.choice(
      "O caminho realçado é e–d–h–f, com três arestas. Mas <code>e–c–f</code> também liga e a f em " +
        "G1 e é mais curto — por que ele não dá um segundo ciclo fundamental para <code>ef</code>?",
      [
        {
          text: "Porque <code>ce</code> não está em T, e o ciclo fundamental só usa arestas de T mais a aresta extra.",
          ok: true,
          why: "<p>Exatamente. O ciclo fundamental vive em T ∪ {ef}, e nesse grafo o único caminho " +
            "de e a f é e–d–h–f. Ler o caminho no desenho de G1 em vez de lê-lo na árvore é o erro " +
            "clássico desta questão.</p>",
        },
        {
          text: "Porque o ciclo fundamental é sempre o <em>maior</em> ciclo que passa pela aresta extra.",
          why: "<p>Comprimento não decide nada. Se <code>ce</code> tivesse entrado em T no lugar de " +
            "outra aresta, o ciclo de <code>ef</code> passaria a ser justamente o triângulo curto — " +
            "quem manda é a árvore escolhida, não o tamanho.</p>",
        },
        {
          text: "Porque <code>ef</code> e <code>ce</code> não podem aparecer no mesmo ciclo.",
          why: "<p>Podem: e–c–f–e é um ciclo legítimo de G1. Ele só não é <em>fundamental em relação " +
            "a T</em>, porque usa duas arestas de fora de T ao mesmo tempo. Ciclo qualquer há muitos; " +
            "fundamentais são só 6.</p>",
        },
      ],
      { tag: "Escolha e só então confira" }
    ),
  };

  function cycleStep(k) {
    var c = CYCLES[k];
    return G.svgStep(
      "Ciclo de " + c.extra + " (" + c.w + "): " + c.cycle,
      "<p>Acrescente só <strong>" + c.extra + "</strong> a T. O ciclo aparece sozinho: é " +
        "a aresta extra (laranja) mais o <em>único</em> caminho de T entre suas pontas (amarelo). " +
        "Aqui esse caminho é " + c.cycle.replace("–" + c.cycle.charAt(0), "") + " lido a partir de " +
        c.extra.charAt(0) + ".</p>" +
        (CYCLE_BOX[c.extra] || ""),
      VIEW,
      function (svg) {
        G.drawTree(svg, { nodes: nodes(), edges: paint(MST, [c.extra]) }, {
          view: VIEW, focus: true, active: c.nodes, activeEdges: c.edges,
        });
      }
    );
  }

  function build() {
    return [
      G.svgStep(
        "Ordenar as 14 arestas por peso",
        "<p>Ciclo fundamental é definido <em>em relação a uma árvore geradora</em>. Então o primeiro " +
          "trabalho é obter a AGM. Kruskal varre as arestas em peso crescente, desempatando pelo " +
          "rótulo: cf 1, de 2, fh 2, ab 4, dh 4, ef 6, ce 7, dg 7, ac 8, bd 9, gi 9, hi 10, bc 11, gh 14.</p>" +
          "<p>Passe o mouse por um vértice para ver seu grau e acender sua vizinhança.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, { nodes: nodes(), edges: paint() }, { view: VIEW });
        }
      ),
      G.svgStep(
        "As cinco mais leves entram sem conflito",
        "<p>Regra de Kruskal: aceite a próxima aresta se ela liga dois <strong>componentes diferentes</strong>. " +
          "cf (1), de (2), fh (2), ab (4) e dh (4) passam — cada uma junta duas partes que ainda estavam " +
          "separadas. Depois de dh, os fragmentos são {a,b}, {c,d,e,f,h} e os isolados g, i.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, { nodes: nodes(), edges: paint(FIRST5) }, {
            view: VIEW, marked: ["a", "b", "c", "d", "e", "f", "h"],
          });
        }
      ),
      G.svgStep(
        "Recusa de ef (6) e ce (7): a regra do ciclo",
        "<p>ef e ce têm as duas pontas dentro do mesmo fragmento {c,d,e,f,h}. Aceitá-las fecharia um " +
          "ciclo, e uma árvore não tem ciclos. É exatamente esse ciclo recusado que a questão vai pedir " +
          "de volta no fim — recusar não é descartar, é adiar.</p>" +
          G.choice(
            "Por que Kruskal recusa <code>ce</code> (7)?",
            [
              {
                text: "Porque <code>c</code> e <code>e</code> já estão no <em>mesmo</em> componente parcial.",
                ok: true,
                why: "<p>Esse é o teste inteiro do algoritmo: <code>find(c) === find(e)</code>. " +
                  "O peso 7 nem chega a ser comparado com nada.</p>",
              },
              {
                text: "Porque já existe um caminho de <code>c</code> a <code>e</code> mais barato que 7.",
                why: "<p>Aqui é o contrário: o caminho c–f–h–d–e que já existe em T custa " +
                  "1 + 2 + 4 + 2 = 9, <em>mais</em> que os 7 de ce — e ce é recusada assim mesmo. " +
                  "Kruskal não compara custo de caminho, só pergunta se as pontas já estão ligadas.</p>",
              },
              {
                text: "Porque <code>c</code> e <code>e</code> já foram tocados por arestas aceitas.",
                why: "<p>Ter grau ≥ 1 em T não impede nada: <code>dg</code> (7) é aceita logo depois, " +
                  "e <code>d</code> já tinha duas arestas em T.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.drawTree(svg, { nodes: nodes(), edges: paint(FIRST5, ["ef", "ce"]) }, {
            view: VIEW, focus: true,
            active: ["c", "d", "e", "f", "h"],
            activeEdges: ["de", "dh", "fh", "cf", "ef", "ce"],
          });
        }
      ),
      G.svgStep(
        "T fecha com dg, ac e gi — custo 37",
        "<p>dg (7) traz g, ac (8) costura {a,b} ao resto, bd (9) é recusada (b e d já ligados) e gi (9) " +
          "traz i. Aí T tem n − 1 = 8 arestas e o algoritmo pode parar: hi, bc e gh só teriam pontas " +
          "dentro do único componente que restou.</p>" +
          "<p>Custo = 1 + 2 + 2 + 4 + 4 + 7 + 8 + 9 = <span class='accent'>37</span>. Há empates de peso " +
          "(de/fh, ab/dh, ce/dg, bd/gi), mas nenhum deles muda o resultado: qualquer critério de " +
          "desempate devolve esta mesma árvore. A AGM é única — logo a base de ciclos também é.</p>" +
          G.ask(
            "Sem listar nada ainda: <strong>quantos</strong> ciclos fundamentais a resposta tem de ter?",
            "<p>m − n + 1 = 14 − 9 + 1 = <strong>6</strong>. Equivalente: sobram m − (n − 1) = 14 − 8 = 6 " +
              "arestas fora de T, e cada uma responde por exatamente um ciclo.</p>",
            {
              tag: "Preveja",
              hint: "<p>Conte quantas arestas <em>não</em> entraram em T. Não precisa saber quais são.</p>",
              reveal: "Conferir o número",
            }
          ),
        VIEW,
        function (svg) {
          G.drawTree(svg, { nodes: nodes(), edges: paint(MST) }, {
            view: VIEW, marked: ["a", "b", "c", "d", "e", "f", "g", "h", "i"],
          });
        }
      ),
      G.domStep(
        "Quantos ciclos esperar: m − n + 1 = 6",
        "<p>T = {cf, de, fh, ab, dh, dg, ac, gi}. Sobram m − (n − 1) = 14 − 8 = 6 arestas fora de T, e " +
          "cada uma delas define <em>um</em> ciclo fundamental. Logo a resposta tem exatamente " +
          "m − n + 1 = 14 − 9 + 1 = 6 ciclos: nem mais, nem menos.</p>",
        function (host) {
          EX.Content.chips(host, MST.map(function (id) {
            return { text: id, cls: "green" };
          }));
          G.classifiedEdges(host, ORDER.map(function (id) {
            var e = ALL.filter(function (x) { return x.id === id; })[0];
            return { from: e.from, to: e.to, kind: MST.indexOf(id) >= 0 ? "T" : "extra → 1 ciclo" };
          }), { title: "Arestas na ordem de Kruskal · T vs. extra" });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: ciclo fundamental ≠ ciclo qualquer",
            html: "G1 tem muito mais de 6 ciclos (e–d–h–f–e e e–c–f–h–d–e são dois deles). A base " +
              "fundamental é só a família das 6 arestas fora de T. Trocar a árvore troca a base: " +
              "responder com uma árvore geradora qualquer, e não com a AGM, muda a lista inteira.",
          });
        }
      ),
      cycleStep(0),
      cycleStep(1),
      cycleStep(2),
      cycleStep(3),
      G.svgStep(
        "Os dois triângulos: bc (11) e gh (14)",
        "<p>Quando as pontas da aresta extra já são vizinhas em T por um caminho de duas arestas, o " +
          "ciclo fundamental é um triângulo: bc fecha b–a–c–b e gh fecha g–d–h–g. Repare que ambos " +
          "passam por um vértice de passagem (a e d) que não é ponta da aresta extra.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, { nodes: nodes(), edges: paint(MST, ["bc", "gh"]) }, {
            view: VIEW, focus: true,
            active: ["a", "b", "c", "d", "g", "h"],
            activeEdges: ["ab", "ac", "bc", "dg", "dh", "gh"],
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>AGM de custo 37 e os seis ciclos fundamentais, um por aresta fora de T.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["aresta extra", "peso", "caminho em T", "ciclo fundamental"],
            rows: CYCLES.map(function (c) {
              var inner = c.cycle.split("–");
              inner.pop();
              return [c.extra, c.w, inner.join("–"), c.cycle];
            }),
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "T = {cf, de, fh, ab, dh, dg, ac, gi}, custo <strong>37</strong>. Ciclos: " +
              "e–d–h–f–e, c–f–h–d–e–c, b–a–c–f–h–d–b, h–d–g–i–h, b–a–c–b, g–d–h–g.",
          });
          G.checklist(host, [
            { text: "T tem n − 1 = 8 arestas e liga os 9 vértices", cls: "ok" },
            { text: "6 = m − n + 1 ciclos entregues, um por aresta fora de T", cls: "ok" },
            { text: "todo ciclo usa exatamente uma aresta fora de T; o resto é caminho em T", cls: "ok" },
            { text: "nenhum ciclo repete vértice, e cada um começa e termina na mesma ponta", cls: "ok" },
            { text: "custo 1+2+2+4+4+7+8+9 = 37 confere com a soma das arestas verdes", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "1) construa a AGM; 2) conte m − n + 1 para saber quantos ciclos deve entregar; " +
              "3) para cada aresta fora de T, ache o único caminho entre as pontas <em>dentro de T</em> " +
              "e feche com a aresta. Confira o número de ciclos antes de entregar.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-22-02-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 2 · 2022/2",
    title: "Ciclos fundamentais de G1",
    type: "computacional",
    tags: ["agm", "ciclos-fundamentais", "kruskal"],
    hubDesc: "Obter a AGM de G1 e listar os seis ciclos T ∪ {e}.",
    statement:
      "<p>Determine todos os ciclos fundamentais do grafo G1 em relação a sua AGM.</p>" +
      "<p>G1 não direcionado, vértices a–i. Arestas e pesos:</p>" +
      "<p>ab 4, ac 8, bc 11, bd 9, ce 7, cf 1, de 2, dg 7, dh 4, ef 6, fh 2, gh 14, gi 9, hi 10.</p>" +
      "<p>Layout: a à esquerda; b acima de c; d acima de e acima de f; g acima de h; i à direita. Existe (d,h)=4; não existe (e,h).</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-22-02-q1",
      label: "2ª avaliação 2022/2 · Q1",
      exam: "p2-22-02",
      item: "q1",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
