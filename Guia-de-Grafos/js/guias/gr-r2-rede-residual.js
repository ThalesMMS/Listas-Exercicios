/*
 * gr-r2-rede-residual.js — Fixture de harness R2: fluxo, residual e corte.
 * ID estável: gr-r2-rede-residual.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var nodes = [
    { id: "S", x: 150, y: 210, role: "source" },
    { id: "A", x: 380, y: 120 },
    { id: "B", x: 380, y: 300 },
    { id: "T", x: 610, y: 210, role: "sink" },
  ];
  var edges = [
    { from: "S", to: "A", capacity: 3, flow: 2 },
    { from: "S", to: "B", capacity: 2, flow: 1 },
    { from: "A", to: "B", capacity: 1, flow: 0 },
    { from: "A", to: "T", capacity: 2, flow: 2 },
    { from: "B", to: "T", capacity: 3, flow: 1 },
  ];

  function build() {
    return [
      G.svgStep(
        "Rótulo fluxo/capacidade",
        "<p>Sem <code>label</code>, a aresta mostra <span class='accent'>f/c</span>. S é fonte (verde) e T é sumidouro (vermelho). O layout permanece neste passo e nos próximos.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes, edges: edges }, { view: VIEW, directed: true });
        }
      ),
      G.svgStep(
        "Rede residual",
        "<p><code>residual: true</code> troca cada arco (c,f) pelos arcos residuais c−f (ida) e f (volta). As posições de S, A, B e T não mudam.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes, edges: edges }, {
            view: VIEW, directed: true, residual: true, active: ["A"],
          });
        }
      ),
      G.svgStep(
        "Corte S-lado {S,A}",
        "<p>Arestas com uma ponta no conjunto e outra fora ficam tracejadas (<code>kind: cut</code>). É o mesmo desenho de fluxo, com outra flag.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes, edges: edges }, {
            view: VIEW, directed: true,
            cut: { nodes: ["S", "A"] },
            highlight: ["S", "A"],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>A tabela de fluxo/capacidade deve bater com os rótulos do SVG. Residual e corte são vistas do mesmo estado, não grafos novos com layout diferente.</p>",
        function (host) {
          G.flowTable(host, edges, { activeRow: 0 });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Residual",
            html: "ida c−f, volta f. Corte = arestas que saem do lado da fonte.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-r2-rede-residual",
    num: "R2",
    subject: "Grafos",
    section: "Infraestrutura",
    title: "Harness: rede residual",
    type: "conceitual",
    tags: ["harness", "r2", "fluxo"],
    hubDesc: "Fixture de harness R2 para fluxo, residual e corte.",
    statement: "Confirme que o kit desenha f/c, a rede residual e um corte sem reposicionar nós.",
    provenance: {
      kind: "fixture",
      sourceId: "r2-harness-rede-residual",
      label: "Fixture de harness R2 — rede residual",
      exam: null,
      item: "gr-r2-rede-residual",
    },
    parts: [{ label: "Harness", build: build }],
  });
})();
