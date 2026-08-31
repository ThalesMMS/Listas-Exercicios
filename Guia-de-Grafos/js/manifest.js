/*
 * manifest.js — Lista ORDENADA de todos os scripts do Guia de Grafos.
 *
 * O loader carrega em ordem e, por fim, js/core/boot.js. A ordem dos guias
 * aqui é a ordem do hub (registry.grouped() preserva a ordem de registro).
 *
 * Contrato de IDs: conceitos usam gr-<slug>. Ver AUTHORING.md.
 * Não há fetch, módulos ES nem dependência de outras coleções.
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

    // --- guias (ordem = ordem no hub) ---
    // Infraestrutura (fixtures de harness; não é conteúdo de prova)
    "js/guias/gr-r1-fixture.js",
    "js/guias/gr-r2-dirigido.js",
    "js/guias/gr-r2-ponderado.js",
    "js/guias/gr-r2-multiaresta.js",
    "js/guias/gr-r2-busca.js",
    "js/guias/gr-r2-caminho-minimo.js",
    "js/guias/gr-r2-coloracao.js",
    "js/guias/gr-r2-rede-residual.js",
    // Preliminares
    "js/guias/gr-conjuntos-relacoes.js",
    "js/guias/gr-tecnicas-prova.js",
    // Fundamentos
    "js/guias/gr-modelagem.js",
    "js/guias/gr-definicao.js",
    "js/guias/gr-isomorfismo.js",
    // Representação
    "js/guias/gr-representacao.js",
    // Caminhos e conectividade
    "js/guias/gr-passeio-conectividade.js",
    "js/guias/gr-conectividade-forte.js",
    "js/guias/gr-kosaraju.js",
    "js/guias/gr-separabilidade.js",
    "js/guias/gr-biparticao.js",
    // Busca
    "js/guias/gr-busca-generica.js",
    "js/guias/gr-bfs.js",
    "js/guias/gr-dfs.js",
    "js/guias/gr-dfs-dirigida.js",
    // Árvores
    "js/guias/gr-arvores.js",
    "js/guias/gr-agm.js",
    "js/guias/gr-ciclos-agm.js",
    // Planaridade
    "js/guias/gr-planaridade.js",
    // Percursos especiais
    "js/guias/gr-euler-fleury.js",
    "js/guias/gr-hamilton.js",
    // Caminhos mínimos e fluxos
    "js/guias/gr-caminho-minimo.js",
    "js/guias/gr-bellman-ford.js",
    "js/guias/gr-floyd-warshall.js",
    "js/guias/gr-fluxo-maximo.js",
    "js/guias/gr-edmonds-karp-dinic.js",
    // Ordenação
    "js/guias/gr-ordenacao-topologica.js",
    // Emparelhamento e atribuição
    "js/guias/gr-emparelhamento.js",
    "js/guias/gr-edmonds-blossom.js",
    "js/guias/gr-atribuicao-hungaro.js",
    "js/guias/gr-transporte.js",
    "js/guias/gr-conjuntos-especiais.js",
    // Otimização
    "js/guias/gr-coloracao.js",
    "js/guias/gr-mapas-horarios.js",
  ],
};
