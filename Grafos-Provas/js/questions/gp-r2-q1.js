/*
 * gp-r2-q1.js — Fixture de harness R2 (provas): grafo dirigido (issue #3).
 * Não é conteúdo de aula. ID estável: gp-r2-q1.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var graph = {
    nodes: [
      { id: "A", x: 160, y: 200 },
      { id: "B", x: 380, y: 120 },
      { id: "C", x: 600, y: 200 },
    ],
    edges: [
      { from: "A", to: "B" },
      { from: "B", to: "C" },
      { from: "A", to: "C" },
    ],
  };

  function build() {
    return [
      G.svgStep(
        "Arcos têm sentido",
        "<p>Num grafo <span class='accent'>dirigido</span> a aresta (A,B) não é a mesma que (B,A). As setas deixam o sentido visível sem mudar as coordenadas dos nós.</p>",
        VIEW,
        function (svg) { G.draw(svg, graph, { view: VIEW, directed: true }); }
      ),
      G.svgStep(
        "O arco ativo é o passo atual",
        "<p>O layout permanece o mesmo. Só as flags mudam: <code>active</code> marca o vértice em exame e <code>activeEdges</code> o arco que estamos lendo.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, graph, {
            view: VIEW, directed: true,
            active: ["B"], highlight: ["A"],
            activeEdges: [["A", "B"]],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Helpers de desenho são puros: o mesmo <code>spec</code> gera o mesmo desenho. Revelação usa <code>active</code>, <code>shown</code>, <code>highlight</code> e <code>marked</code>.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Dirigido",
            html: "Seta = sentido. Posições fixas entre passos.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-r2-q1",
    num: "R2",
    subject: "Grafos",
    section: "Infraestrutura",
    title: "Harness: grafo dirigido",
    type: "conceitual",
    tags: ["harness", "r2", "dirigido"],
    hubDesc: "Fixture de harness R2 (provas) para arcos dirigidos; não substitui prova ausente.",
    statement: "Confirme que o kit desenha um grafo dirigido com layout estável e flags de destaque.",
    provenance: {
      kind: "fixture",
      sourceId: "r2-harness-dirigido",
      label: "Fixture de harness R2 (provas) — dirigido",
      exam: "r2",
      item: "q1",
    },
    parts: [{ label: "Harness", build: build }],
  });
})();
