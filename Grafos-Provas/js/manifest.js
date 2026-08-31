/*
 * manifest.js — Lista ORDENADA de todos os scripts de Grafos-Provas.
 *
 * O loader carrega em ordem e, por fim, js/core/boot.js. A ordem das questões
 * aqui é a ordem do hub (registry.grouped() preserva a ordem de registro).
 *
 * Contrato de IDs: gp-<prova>-q<n>. Ver AUTHORING.md.
 * Não há fetch, módulos ES nem dependência de outras coleções.
 * Não invente provas ausentes: só registre questões inventariadas (R3) ou
 * o fixture de infraestrutura abaixo.
 */
window.EX_MANIFEST = {
  scripts: [
    // --- configuracao desta copia ---
    "js/config.js",

    // --- biblioteca + núcleo ---
    "js/lib/util.js",
    "js/core/registry.js",
    "js/surfaces/canvas-plane.js",
    "js/surfaces/svg.js",
    "js/surfaces/dom.js",
    "js/core/stage.js",
    "js/core/stepper.js",
    "js/core/theme.js",
    "../shared/related-guides.js",
    "js/core/layout.js",

    // --- componentes: plano (canvas) ---
    "js/components/plane/geometry.js",
    "js/components/plane/raster.js",

    // --- componentes: diagramas (svg) ---
    "js/components/diagram/tree.js",
    "js/components/diagram/graph.js",
    "js/components/diagram/automaton.js",
    "js/components/diagram/flowchart.js",
    "js/components/diagram/boxes.js",
    "js/components/diagram/uml.js",

    // --- componentes: conteúdo (dom) ---
    "js/components/content/table.js",
    "js/components/content/code.js",
    "js/components/content/callout.js",
    "js/components/content/chips.js",

    // --- templates ---
    "js/templates/slides.js",
    "js/templates/walkthrough.js",

    // --- namespace Grafos (kit visual: issue #3 / R2) ---
    "js/grafos/kit.js",
    "js/grafos/draw.js",
    "js/grafos/panels.js",
    "js/grafos/didatica.js",
    "js/grafos/interact.js",

    // --- questões (ordem = ordem no hub, agrupadas por prova) ---
    // Infraestrutura (fixtures de harness; não são provas)
    "js/questions/gp-r1-q1.js",
    "js/questions/gp-r2-q1.js",
    "js/questions/gp-r2-q2.js",
    "js/questions/gp-r2-q3.js",
    "js/questions/gp-r2-q4.js",
    "js/questions/gp-r2-q5.js",
    "js/questions/gp-r2-q6.js",
    "js/questions/gp-r2-q7.js",
    // Prova 1
    "js/questions/gp-p1-22-01-q1.js",
    "js/questions/gp-p1-22-01-q2.js",
    "js/questions/gp-p1-22-01-q3.js",
    "js/questions/gp-p1-22-01-q4.js",
    "js/questions/gp-p1-22-01-q5.js",
    "js/questions/gp-p1-22-02-q1.js",
    "js/questions/gp-p1-22-02-q2.js",
    "js/questions/gp-p1-22-02-q3.js",
    "js/questions/gp-p1-22-02-q4.js",
    "js/questions/gp-p1-22-02-q5.js",
    "js/questions/gp-p1-23-01-q1.js",
    "js/questions/gp-p1-23-01-q2.js",
    "js/questions/gp-p1-23-01-q3.js",
    "js/questions/gp-p1-23-01-q4.js",
    "js/questions/gp-p1-23-01-q5.js",
    "js/questions/gp-p1-23-02-q1.js",
    "js/questions/gp-p1-23-02-q2.js",
    "js/questions/gp-p1-23-02-q3.js",
    "js/questions/gp-p1-23-02-q4.js",
    "js/questions/gp-p1-23-02-q5.js",
    // Prova 2
    "js/questions/gp-p2-22-01-q1.js",
    "js/questions/gp-p2-22-01-q2.js",
    "js/questions/gp-p2-22-01-q3.js",
    "js/questions/gp-p2-22-01-q4.js",
    "js/questions/gp-p2-22-02-q1.js",
    "js/questions/gp-p2-22-02-q2.js",
    "js/questions/gp-p2-22-02-q3.js",
    "js/questions/gp-p2-22-02-q4.js",
    "js/questions/gp-p2-22-02-q5.js",
    "js/questions/gp-p2-23-01-q1.js",
    "js/questions/gp-p2-23-01-q2.js",
    "js/questions/gp-p2-23-01-q3.js",
    "js/questions/gp-p2-23-01-q4.js",
    "js/questions/gp-p2-23-01-q5.js",
    "js/questions/gp-p2-23-02-q1.js",
    "js/questions/gp-p2-23-02-q2.js",
    "js/questions/gp-p2-23-02-q3.js",
    "js/questions/gp-p2-23-02-q4.js",
    // Prova 3
    "js/questions/gp-p3-22-01-q1.js",
    "js/questions/gp-p3-22-01-q2.js",
    "js/questions/gp-p3-22-01-q3.js",
    "js/questions/gp-p3-22-01-q4.js",
    "js/questions/gp-p3-22-02-q1.js",
    "js/questions/gp-p3-22-02-q2.js",
    "js/questions/gp-p3-22-02-q3.js",
    "js/questions/gp-p3-22-02-q4.js",
    "js/questions/gp-p3-22-02-q5.js",
    "js/questions/gp-p3-23-01-q1.js",
    "js/questions/gp-p3-23-01-q2.js",
    "js/questions/gp-p3-23-01-q3.js",
    "js/questions/gp-p3-23-01-q4.js",
    "js/questions/gp-p3-23-02-q1.js",
    "js/questions/gp-p3-23-02-q2.js",
    "js/questions/gp-p3-23-02-q3.js",
    "js/questions/gp-p3-23-02-q4.js",
    "js/questions/gp-p3-23-02-q5.js",
  ],
};
