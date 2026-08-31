/*
 * gr-r2-coloracao.js — Fixture de harness R2: coloração de vértices.
 * ID estável: gr-r2-coloracao.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var edges = [
    { from: "A", to: "B" },
    { from: "B", to: "C" },
    { from: "C", to: "D" },
    { from: "D", to: "A" },
    { from: "A", to: "C" },
  ];

  function nodesWith(colors) {
    return [
      { id: "A", x: 260, y: 130, color: colors.A },
      { id: "B", x: 500, y: 130, color: colors.B },
      { id: "C", x: 500, y: 300, color: colors.C },
      { id: "D", x: 260, y: 300, color: colors.D },
    ];
  }

  function build() {
    return [
      G.svgStep(
        "Ainda sem cores",
        "<p>O grafo é o mesmo C<sub>4</sub> com diagonal. Colorir não pode mover vértices: só o traço do círculo muda.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, { nodes: nodesWith({}), edges: edges }, { view: VIEW });
        }
      ),
      G.svgStep(
        "Dois adjacentes não compartilham tom",
        "<p>O índice em <code>color</code> escolhe um token da paleta. A diagonal A–C impede 2-coloração, então C recebe a terceira cor. Vértices adjacentes nunca compartilham o mesmo tom.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: nodesWith({ A: 0, B: 1, C: 2, D: 1 }),
            edges: edges,
          }, { view: VIEW, active: ["C"], marked: ["A", "B", "D"] });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>χ(G)=3 neste exemplo porque a diagonal impede 2-coloração. A paleta usa só tokens de tema.</p>",
        function (host) {
          G.legend(host, [
            { tone: 0, label: "cor 0" },
            { tone: 1, label: "cor 1" },
            { tone: 2, label: "cor 2" },
          ], { title: "Paleta" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Coloração",
            html: "Mesmo layout; só <code>color</code> / <code>component</code> mudam o traço.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-r2-coloracao",
    num: "R2",
    subject: "Grafos",
    section: "Infraestrutura",
    title: "Harness: coloração",
    type: "conceitual",
    tags: ["harness", "r2", "coloração"],
    hubDesc: "Fixture de harness R2 para coloração por tokens de tema.",
    statement: "Confirme que a coloração usa a paleta de tokens e mantém o layout estável.",
    provenance: {
      kind: "fixture",
      sourceId: "r2-harness-coloracao",
      label: "Fixture de harness R2 — coloração",
      exam: null,
      item: "gr-r2-coloracao",
    },
    parts: [{ label: "Harness", build: build }],
  });
})();
