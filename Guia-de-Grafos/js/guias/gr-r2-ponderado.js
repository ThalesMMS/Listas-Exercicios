/*
 * gr-r2-ponderado.js — Fixture de harness R2: grafo ponderado (issue #3).
 * ID estável: gr-r2-ponderado.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var graph = {
    nodes: [
      { id: "S", x: 150, y: 210 },
      { id: "U", x: 380, y: 120 },
      { id: "V", x: 380, y: 300 },
      { id: "T", x: 610, y: 210 },
    ],
    edges: [
      { from: "S", to: "U", weight: 2 },
      { from: "S", to: "V", weight: 5 },
      { from: "U", to: "V", weight: 1 },
      { from: "U", to: "T", weight: 4 },
      { from: "V", to: "T", weight: 1 },
    ],
  };

  function build() {
    return [
      G.svgStep(
        "O rótulo é o peso",
        "<p>Sem um campo <code>label</code>, o kit usa <span class='accent'>weight</span> como rótulo da aresta. As posições dos nós não dependem dos pesos.</p>",
        VIEW,
        function (svg) { G.draw(svg, graph, { view: VIEW, directed: true }); }
      ),
      G.svgStep(
        "Caminho de peso 4",
        "<p>S→U→V→T soma 2+1+1. As arestas do caminho ficam em <code>kind: path</code>; o restante permanece como contexto.</p>",
        VIEW,
        function (svg) {
          var edges = graph.edges.map(function (e) {
            var c = G.clone(e);
            if ((c.from === "S" && c.to === "U") || (c.from === "U" && c.to === "V") || (c.from === "V" && c.to === "T")) {
              c.kind = "path";
            }
            return c;
          });
          G.draw(svg, { nodes: graph.nodes, edges: edges }, {
            view: VIEW, directed: true,
            marked: ["S", "U", "V", "T"],
            activeEdges: [["S", "U"], ["U", "V"], ["V", "T"]],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Peso e capacidade são dados da aresta; o desenho só os mostra. O caminho destacado não reposiciona o grafo.</p>",
        function (host) {
          G.distances(host, [
            { v: "S", d: 0, pred: "—" },
            { v: "U", d: 2, pred: "S" },
            { v: "V", d: 3, pred: "U" },
            { v: "T", d: 4, pred: "V" },
          ], { activeRow: 3 });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-r2-ponderado",
    num: "R2",
    subject: "Grafos",
    section: "Infraestrutura",
    title: "Harness: grafo ponderado",
    type: "conceitual",
    tags: ["harness", "r2", "peso"],
    hubDesc: "Fixture de harness R2 para pesos em arestas; não é tópico de prova.",
    statement: "Confirme que o kit rotula arestas pelo peso e destaca um caminho sem mover os nós.",
    provenance: {
      kind: "fixture",
      sourceId: "r2-harness-ponderado",
      label: "Fixture de harness R2 — ponderado",
      exam: null,
      item: "gr-r2-ponderado",
    },
    parts: [{ label: "Harness", build: build }],
  });
})();
