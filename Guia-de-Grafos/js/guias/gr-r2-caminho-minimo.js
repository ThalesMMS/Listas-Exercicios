/*
 * gr-r2-caminho-minimo.js — Fixture de harness R2: caminho mínimo (Dijkstra).
 * ID estável: gr-r2-caminho-minimo.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var nodes0 = [
    { id: "S", x: 150, y: 210, dist: 0, pred: "—" },
    { id: "A", x: 380, y: 120, dist: "∞", pred: "—" },
    { id: "B", x: 380, y: 300, dist: "∞", pred: "—" },
    { id: "T", x: 610, y: 210, dist: "∞", pred: "—" },
  ];
  var nodes1 = [
    { id: "S", x: 150, y: 210, dist: 0, pred: "—" },
    { id: "A", x: 380, y: 120, dist: 2, pred: "S" },
    { id: "B", x: 380, y: 300, dist: 5, pred: "S" },
    { id: "T", x: 610, y: 210, dist: "∞", pred: "—" },
  ];
  var edges = [
    { from: "S", to: "A", weight: 2 },
    { from: "S", to: "B", weight: 5 },
    { from: "A", to: "B", weight: 1 },
    { from: "A", to: "T", weight: 4 },
    { from: "B", to: "T", weight: 1 },
  ];

  function build() {
    return [
      G.svgStep(
        "Inicialização",
        "<p>d(S)=0 e os demais ∞. As anotações <code>d</code> e <code>π</code> ficam sob o nó; as coordenadas são as mesmas do passo seguinte.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodes0, edges: edges }, {
            view: VIEW, directed: true, active: ["S"],
          });
        }
      ),
      G.svgStep(
        "Relaxamento a partir de S",
        "<p>S torna-se <code>marked</code>. A e B recebem predecessores. T continua ∞ porque ainda não foi relaxado.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodes1, edges: edges }, {
            view: VIEW, directed: true,
            marked: ["S"], active: ["A"], highlight: ["B"],
            activeEdges: [["S", "A"]],
          });
        }
      ),
      G.domStep(
        "Tabela e prioridade",
        "<p>A tabela de distâncias e o heap de prioridade descrevem o mesmo estado do desenho. Nenhum número vive só no canvas.</p>",
        function (host) {
          G.distances(host, [
            { v: "S", d: 0, pred: "—", state: "fechado" },
            { v: "A", d: 2, pred: "S", state: "ativo" },
            { v: "B", d: 5, pred: "S", state: "aberto" },
            { v: "T", d: "∞", pred: "—", state: "aberto" },
          ], { activeRow: 1 });
          G.priority(host, [
            { v: "A", key: 2 },
            { v: "B", key: 5 },
            { v: "T", key: "∞" },
          ], { activeRow: 0 });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-r2-caminho-minimo",
    num: "R2",
    subject: "Grafos",
    section: "Infraestrutura",
    title: "Harness: caminho mínimo",
    type: "conceitual",
    tags: ["harness", "r2", "dijkstra"],
    hubDesc: "Fixture de harness R2 para distâncias, predecessores e prioridade.",
    statement: "Confirme que caminho mínimo reutiliza o kit com d, π, tabela e fila de prioridade.",
    provenance: {
      kind: "fixture",
      sourceId: "r2-harness-caminho-minimo",
      label: "Fixture de harness R2 — caminho mínimo",
      exam: null,
      item: "gr-r2-caminho-minimo",
    },
    parts: [{ label: "Harness", build: build }],
  });
})();
