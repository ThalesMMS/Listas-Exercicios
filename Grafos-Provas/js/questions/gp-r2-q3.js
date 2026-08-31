/*
 * gp-r2-q3.js — Fixture de harness R2 (provas): laços e arestas paralelas (issue #3).
 * ID estável: gp-r2-q3.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  /*
   * As paralelas ficam em A—B e o par antiparalelo em B—C, com DUAS arestas
   * em cada par. Não é enfeite: o kit espalha os arcos de um par em passos de
   * 28 unidades e escreve o rótulo a 13 do arco do meio, então um par com
   * TRÊS arestas rotuladas deixa dois rótulos a 14 unidades um do outro —
   * menos que a altura da pílula (21). Com A—B e B—C carregando duas arestas
   * cada, os rótulos ficam a 40 e todos os quatro casos (laço, paralelas,
   * antiparalelas) continuam no mesmo desenho.
   */
  var graph = {
    nodes: [
      { id: "A", x: 160, y: 210 },
      { id: "B", x: 400, y: 210 },
      { id: "C", x: 640, y: 210 },
    ],
    edges: [
      { from: "A", to: "A", id: "loop", label: "2" },
      { from: "A", to: "B", id: "ab1", label: "p" },
      { from: "A", to: "B", id: "ab2", label: "q" },
      { from: "B", to: "C", id: "bc", label: "r" },
      { from: "C", to: "B", id: "cb", label: "s" },
    ],
  };

  function build() {
    return [
      G.svgStep(
        "Laço e paralelas não colapsam",
        "<p>Um laço sai e volta ao mesmo vértice. As duas arestas A→B ganham curvaturas opostas, e o par antiparalelo B→C / C→B se abre para os dois lados da mesma corda. Nada é desenhado em linha reta sobreposta, e nenhum rótulo cobre outro.</p>",
        VIEW,
        function (svg) { G.draw(svg, graph, { view: VIEW, directed: true }); }
      ),
      G.svgStep(
        "Revelação por shown",
        "<p>Com <code>shown: 2</code> só o laço e a primeira paralela aparecem. A e B continuam no mesmo lugar — o layout não “pula”. </p>",
        VIEW,
        function (svg) {
          G.draw(svg, graph, {
            view: VIEW, directed: true, shown: 2, active: ["A"],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Multiarestas precisam de identidade (<code>id</code>) para <code>activeEdges</code> não confundir p com q.</p>",
        function (host) {
          G.classifiedEdges(host, [
            { from: "A", to: "A", kind: "laço" },
            { from: "A", to: "B", kind: "paralela p" },
            { from: "A", to: "B", kind: "paralela q" },
            { from: "B", to: "C", kind: "antiparalela r" },
            { from: "C", to: "B", kind: "antiparalela s" },
          ]);
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-r2-q3",
    num: "R2",
    subject: "Grafos",
    section: "Infraestrutura",
    title: "Harness: laços e paralelas",
    type: "conceitual",
    tags: ["harness", "r2", "multiaresta"],
    hubDesc: "Fixture de harness R2 (provas) para laços e arestas paralelas; não substitui prova ausente.",
    statement: "Confirme que laços e arestas paralelas recebem geometria própria e cabem no viewBox.",
    provenance: {
      kind: "fixture",
      sourceId: "r2-harness-multiaresta",
      label: "Fixture de harness R2 (provas) — multiaresta",
      exam: "r2",
      item: "q3",
    },
    parts: [{ label: "Harness", build: build }],
  });
})();
