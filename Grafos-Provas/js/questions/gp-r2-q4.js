/*
 * gp-r2-q4.js — Fixture de harness R2 (provas): busca (BFS) com fila e classes de aresta.
 * ID estável: gp-r2-q4.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var nodes = [
    { id: "A", x: 160, y: 210 },
    { id: "B", x: 380, y: 120 },
    { id: "C", x: 380, y: 300 },
    { id: "D", x: 600, y: 210 },
  ];
  var edges = [
    { from: "A", to: "B", kind: "tree" },
    { from: "A", to: "C", kind: "tree" },
    { from: "B", to: "D", kind: "tree" },
    { from: "C", to: "D", kind: "cross" },
  ];

  function build() {
    return [
      G.svgStep(
        "BFS pinta a árvore de busca",
        "<p>Arestas <span class='ok'>tree</span> entram na árvore; a aresta C→D é <span class='accent'>cross</span> porque D já foi alcançado por B. Os nós não se movem.</p>",
        VIEW,
        function (svg) {
          G.drawSearch(svg, { nodes: nodes, edges: edges }, {
            view: VIEW, directed: true,
            marked: ["A", "B", "C"], active: ["D"],
          });
        }
      ),
      G.domStep(
        "Fila e visitados no mesmo estado",
        "<p>O painel da fila mostra quem espera; o conjunto visitado explica por que C→D não é árvore. Os dois painéis descrevem o mesmo instante do SVG anterior.</p>",
        function (host) {
          G.queue(host, ["D"], { active: 0 });
          G.stack(host, ["A", "C"]);
          G.visited(host, ["A", "B", "C"]);
          G.classifiedEdges(host, [
            { from: "A", to: "B", kind: "tree" },
            { from: "A", to: "C", kind: "tree" },
            { from: "B", to: "D", kind: "tree" },
            { from: "C", to: "D", kind: "cross" },
          ], { activeRow: 3 });
        }
      ),
      G.svgStep(
        "Níveis na anotação",
        "<p><code>level</code> vira o rótulo ℓ ao lado do nó. É o mesmo layout, agora com a camada da BFS visível.</p>",
        VIEW,
        function (svg) {
          var labeled = [
            { id: "A", x: 160, y: 210, level: 0, disc: 1, fin: 8 },
            { id: "B", x: 380, y: 120, level: 1, disc: 2, fin: 5 },
            { id: "C", x: 380, y: 300, level: 1, disc: 6, fin: 7 },
            { id: "D", x: 600, y: 210, level: 2, disc: 3, fin: 4 },
          ];
          G.drawTree(svg, { nodes: labeled, edges: edges }, {
            view: VIEW, directed: true, marked: ["A", "B", "C", "D"],
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-r2-q4",
    num: "R2",
    subject: "Grafos",
    section: "Infraestrutura",
    title: "Harness: busca",
    type: "conceitual",
    tags: ["harness", "r2", "bfs"],
    hubDesc: "Fixture de harness R2 (provas) para busca com fila e arestas classificadas.",
    statement: "Confirme que a busca reutiliza o kit com árvore/cross, fila, visitados e níveis.",
    provenance: {
      kind: "fixture",
      sourceId: "r2-harness-busca",
      label: "Fixture de harness R2 (provas) — busca",
      exam: "r2",
      item: "q4",
    },
    parts: [{ label: "Harness", build: build }],
  });
})();
