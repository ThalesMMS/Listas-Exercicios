(function () {
  "use strict";

  var CG_BASE = "../Guia-de-Computacao-Grafica/question.html?q=";
  var COMP_BASE = "../Guia-de-Compiladores/question.html?q=";
  var GRAFOS_BASE = "../Guia-de-Grafos/question.html?q=";

  function norm(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function textOf(q) {
    return norm([q.subject, q.section, q.title, (q.tags || []).join(" ")].join(" "));
  }

  function guide(base, id, title, terms) {
    var kind = "cg";
    if (base === COMP_BASE) kind = "comp";
    if (base === GRAFOS_BASE) kind = "grafos";
    return { href: base + encodeURIComponent(id), title: title, terms: terms.map(norm), kind: kind };
  }

  function kindOf(q) {
    var id = norm(q && q.id);
    if (id.indexOf("gp-") === 0 || id.indexOf("gr-") === 0) return "grafos";
    var blob = textOf(q || {});
    if (blob.indexOf("grafos") !== -1) return "grafos";
    if (blob.indexOf("compiladores") !== -1) return "comp";
    if (blob.indexOf("computacao grafica") !== -1) return "cg";
    return "";
  }

  var GUIDES = [
    guide(CG_BASE, "g01-transformacoes", "Transformações geométricas (coordenadas homogêneas)", [
      "transformações geométricas", "transformação", "homogênea", "rotação", "reflexão", "cisalhamento", "escala", "translação",
    ]),
    guide(CG_BASE, "g02-dda", "DDA para retas", [
      "dda", "rasterização de retas", "número de iterações = maior delta", "1º caso × 2º caso",
    ]),
    guide(CG_BASE, "g03-bresenham-reta", "Bresenham para retas", [
      "bresenham", "rasterização de retas", "ponto médio", "delta é sempre positivo",
    ]),
    guide(CG_BASE, "g04-bresenham-circ", "Bresenham para circunferências", [
      "rasterização de circunferências", "circunferência", "circunferências",
    ]),
    guide(CG_BASE, "g05-cohen-sutherland", "Cohen-Sutherland (recorte de retas)", [
      "cohen-sutherland", "códigos", "c1 & c2", "a ordem dos recortes",
    ]),
    guide(CG_BASE, "g06-liang-barsky", "Liang-Barsky (recorte de retas)", [
      "liang-barsky", "u₁", "u₂", "condicionais são aninhadas", "a ordem dos recortes",
    ]),
    guide(CG_BASE, "g07-sutherland-hodgman", "Sutherland-Hodgman (recorte de polígonos)", [
      "sutherland-hodgman", "recorte de polígonos", "lista de vértices", "a ordem dos recortes",
    ]),
    guide(CG_BASE, "g08-boundary-fill", "Boundary Fill", [
      "boundary fill", "conectividade", "preenchimento de áreas",
    ]),
    guide(CG_BASE, "g09-flood-fill", "Flood Fill", [
      "flood fill", "conectividade", "preenchimento de áreas",
    ]),
    guide(CG_BASE, "g10-scanline", "Scan-Line (preenchimento de polígonos)", [
      "scan-line", "scanline", "preenchimento de áreas",
    ]),
    guide(CG_BASE, "g11-octree", "Octree", [
      "octree", "representações de sólidos", "otimizações do ray casting",
    ]),
    guide(CG_BASE, "g12-bsp", "BSP Tree", [
      "bsp", "representações de sólidos",
    ]),
    guide(CG_BASE, "g13-csg", "CSG — Constructive Solid Geometry", [
      "csg", "constructive solid", "operações de conjunto", "representações de sólidos",
    ]),
    guide(CG_BASE, "g14-mandelbrot", "Mandelbrot / fractais", [
      "mandelbrot", "fractal", "fractais", "representações de sólidos",
    ]),
    guide(CG_BASE, "g16-parametrica", "Curvas paramétricas interpoladas", [
      "curvas paramétricas", "curva interpolada", "x(u)", "y(u)", "interpolada",
    ]),
    guide(CG_BASE, "g15-bezier", "Conversão interpolada → Bézier", [
      "bézier", "bezier", "matriz de conversão", "interpolada → bézier", "curvas paramétricas",
    ]),
    guide(CG_BASE, "g17-ray-casting", "Ray Casting", [
      "ray casting", "raycasting", "visibilidade",
    ]),
    guide(CG_BASE, "g18-phong", "Modelo de iluminação de Phong", [
      "iluminação", "phong", "especular", "difuso", "difusa", "fonte de luz", "dispersão",
    ]),
    guide(CG_BASE, "g19-sombreamento", "Sombreamento Flat, Gouraud e Phong", [
      "sombreamento", "gouraud", "flat", "shading",
    ]),
    guide(CG_BASE, "g20-textura", "Correção do mapeamento de textura", [
      "textura", "texture", "mapeamento", "procedural", "bump",
    ]),
    guide(CG_BASE, "g21-keyframing", "Key framing e in-betweening", [
      "key frame", "key frames", "keyframing", "in-betweens",
    ]),
    guide(CG_BASE, "g22-morphing", "Morphing por vértices e arestas", [
      "morphing",
    ]),
    guide(CG_BASE, "g23-cinematica", "Cinemática direta e inversa", [
      "cinemática", "cinematica", "direta × inversa", "inversa",
    ]),
    guide(CG_BASE, "g24-bones", "Bones: esqueleto e skinning", [
      "bones", "bone", "esqueleto", "juntas", "articulado", "rigging", "skinning",
    ]),

    guide(COMP_BASE, "c01-lexica", "Análise léxica (maximal munch)", [
      "lexico", "lexica", "flex", "longest-match", "trace",
      "cool.flex", "STR_CONST", "BOOL_CONST", "TYPEID", "OBJECTID",
    ]),
    guide(COMP_BASE, "c02-glc", "Gramáticas livres de contexto", [
      "glc", "gramatica", "gramaticas livres de contexto",
    ]),
    guide(COMP_BASE, "c03-fatoracao", "Fatoração à esquerda", [
      "fatoracao", "fatoracao a esquerda",
    ]),
    guide(COMP_BASE, "c04-recursao-esquerda", "Remoção de recursão à esquerda", [
      "recursao-a-esquerda", "recursao-indireta", "recursao",
    ]),
    guide(COMP_BASE, "c05-first-follow", "Conjuntos FIRST e FOLLOW", [
      "first", "follow",
    ]),
    guide(COMP_BASE, "c06-tabela-ll1", "Tabela LL(1) e teste de LL(1)", [
      "ll1", "parsing-table", "tabela ll",
    ]),
    guide(COMP_BASE, "c07-parsing-ll1", "Parsing preditivo LL(1)", [
      "parsing", "parse",
    ]),
    guide(COMP_BASE, "c08-escopo", "Escopo e tabela de símbolos", [
      "escopo", "sombra de let",
    ]),
    guide(COMP_BASE, "c09-regras-tipo", "Regras de inferência de tipos", [
      "inferencia", "tipos", "let", "ambiente",
    ]),
    guide(COMP_BASE, "c10-lub", "Hierarquia de classes e LUB", [
      "lub", "heranca",
    ]),
    guide(COMP_BASE, "c11-tipos-dispatch", "Tipos estáticos, dinâmicos e dispatch", [
      "metodo", "subtipo", "tipo-estatico", "tipo-dinamico", "dispatch",
    ]),
    guide(COMP_BASE, "c12-self-type", "SELF_TYPE", [
      "self_type",
    ]),
    guide(COMP_BASE, "c21-tabela-simbolos", "Tabelas de símbolos como estrutura de compilador", [
      "tabela de simbolos", "symbol table", "enter_scope", "exit_scope", "check_scope", "travessia recursiva", "passagens multiplas",
    ]),
    guide(COMP_BASE, "c22-semantica-linguagens", "Semântica formal de linguagens", [
      "semantica formal", "semantica de linguagens", "denotacional", "axiomatica", "definir linguagem por assembly",
    ]),
    guide(COMP_BASE, "c23-semantica-operacional", "Semântica operacional formal", [
      "semantica operacional", "environment", "store", "julgamento", "so e s", "efeitos colaterais",
    ]),
    guide(COMP_BASE, "c24-semantica-cool", "Semântica operacional de COOL", [
      "semantica de cool", "new t", "inicializacao hierarquica", "dispatch dinamico", "erros dinamicos",
    ]),
    guide(COMP_BASE, "c13-geracao-codigo", "Geração de código (máquina de pilha)", [
      "assembly", "pilha", "temporarios", "geracao de codigo",
    ]),
    guide(COMP_BASE, "c14-registros-ativacao", "Registros de ativação e layout de objetos", [
      "activation-record", "stack-frame", "registro de ativacao", "layout",
    ]),
    guide(COMP_BASE, "c25-runtime-organization", "Organização geral do runtime", [
      "runtime", "organizacao do runtime", "front-end", "back-end", "dados estaticos", "globais", "heap stack", "colisao heap",
    ]),
    guide(COMP_BASE, "c26-alinhamento-memoria", "Alinhamento de memória e padding", [
      "alinhamento", "padding", "word boundary", "dados desalinhados",
    ]),
    guide(COMP_BASE, "c27-codigo-intermediario", "Código intermediário / three-address code", [
      "codigo intermediario", "three-address", "three address", "temporarios ilimitados", "retargeting",
    ]),
    guide(COMP_BASE, "c32-otimizacao-dataflow", "Otimização e dataflow: visão geral", [
      "dataflow", "optimization overview", "cfg", "meet", "join", "lattice", "ponto fixo",
    ]),
    guide(COMP_BASE, "c15-otimizacao-local", "Otimização local (bloco básico)", [
      "otimizacao", "codigo-morto",
    ]),
    guide(COMP_BASE, "c16-propagacao-constantes", "Propagação de constantes", [
      "constantes", "fluxo", "laco", "ponto-fixo",
    ]),
    guide(COMP_BASE, "c17-vivacidade", "Análise de vivacidade", [
      "vivacidade", "dataflow",
    ]),
    guide(COMP_BASE, "c28-peephole-optimization", "Peephole optimization", [
      "peephole", "lhs", "rhs", "janela deslizante",
    ]),
    guide(COMP_BASE, "c30-cache-loop-interchange", "Cache e loop interchange", [
      "cache", "cache miss", "loop interchange", "hierarquia de memoria",
    ]),
    guide(COMP_BASE, "c18-rig-coloracao", "RIG e coloração de grafos", [
      "rig", "coloracao", "spill", "simplify",
    ]),
    guide(COMP_BASE, "c29-spilling-avancado", "Spilling avançado", [
      "spilling avancado", "coloracao otimista", "live range", "loads stores", "reconstruir o rig",
    ]),
    guide(COMP_BASE, "c33-gerenciamento-automatico-memoria", "Gerenciamento automático de memória: visão geral", [
      "automatic memory management", "gerenciamento automatico de memoria", "raizes", "alcancabilidade", "layout de frames",
    ]),
    guide(COMP_BASE, "c19-coleta-lixo", "Coleta de lixo: Mark-Sweep e Stop-Copy", [
      "gc", "mark-sweep", "copying",
    ]),
    guide(COMP_BASE, "c20-contagem-referencias", "Contagem de referências", [
      "reference-counting", "contagem de referencias",
    ]),
    guide(COMP_BASE, "c31-coleta-conservadora", "Coleta de lixo conservadora", [
      "coleta conservadora", "conservative collection", "c/c++", "parece ponteiro", "ponteiros ambiguos",
    ]),

    guide(GRAFOS_BASE, "gr-conjuntos-relacoes", "Conjuntos, relações e G = (V, E)", [
      "conjuntos", "relações", "funções", "cardinalidade", "quantificadores", "contrapositiva",
    ]),
    guide(GRAFOS_BASE, "gr-tecnicas-prova", "Técnicas de prova em grafos", [
      "contrapositiva", "contraexemplo", "aperto de mãos", "gr-degree-parity", "paridade de graus",
    ]),
    guide(GRAFOS_BASE, "gr-modelagem", "Modelagem e aplicações", [
      "modelagem", "königsberg", "konigsberg", "aplicações",
    ]),
    guide(GRAFOS_BASE, "gr-definicao", "Definição de grafo", [
      "gr-simple-graph", "gr-handshaking", "gr-edge-bounds", "gr-degree-parity", "paridade de graus",
    ]),
    guide(GRAFOS_BASE, "gr-isomorfismo", "Isomorfismo e subgrafos", [
      "isomorfismo", "gr-isomorphism", "gr-multigraph", "subgrafo", "invariantes",
    ]),
    guide(GRAFOS_BASE, "gr-representacao", "Matrizes e listas", [
      "gr-adjacency-list", "gr-adjacency-matrix", "gr-incidence-matrix", "matriz de incidência",
      "matriz de adjacência", "lista de adjacência",
    ]),
    guide(GRAFOS_BASE, "gr-passeio-conectividade", "Passeio, distância e fechos", [
      "gr-components", "gr-diameter", "gr-eccentricity", "diâmetro", "fecho transitivo",
      "gr-transitive-closure-fwd", "gr-transitive-closure-inv",
    ]),
    guide(GRAFOS_BASE, "gr-conectividade-forte", "Conectividade forte, fechos, base e antibase", [
      "gr-scc", "gr-s-conexo", "gr-sf-conexo", "gr-f-conexo", "s-conexo", "sf-conexo", "f-conexo",
      "fortemente conex", "gr-base", "gr-antibase", "base e antibase",
    ]),
    guide(GRAFOS_BASE, "gr-kosaraju", "Kosaraju: duas DFS e o grafo reverso", [
      "kosaraju", "gr-kosaraju",
    ]),
    guide(GRAFOS_BASE, "gr-separabilidade", "Separabilidade, cortes e k-conectividade", [
      "gr-separability", "gr-articulation", "gr-vertex-connectivity", "separável", "articulação",
    ]),
    guide(GRAFOS_BASE, "gr-biparticao", "Grafos bipartidos e teste por 2-coloração", [
      "bipartido", "gr-bipartite", "gr-bfs-2color", "2-coloração",
    ]),
    guide(GRAFOS_BASE, "gr-busca-generica", "Busca genérica", [
      "busca genérica", "gr-busca-generica",
    ]),
    guide(GRAFOS_BASE, "gr-bfs", "Busca em largura", [
      "gr-bfs", "busca em largura",
    ]),
    guide(GRAFOS_BASE, "gr-dfs", "Busca em profundidade", [
      "gr-dfs", "gr-dfs-edge-class", "classificação de arestas", "busca em profundidade",
    ]),
    guide(GRAFOS_BASE, "gr-dfs-dirigida", "DFS em grafos dirigidos", [
      "gr-dfs-intervals", "gr-dfs-edge-class", "dfs dirigida",
    ]),
    guide(GRAFOS_BASE, "gr-arvores", "Árvores e geradoras", [
      "árvore geradora", "ciclo fundamental", "floresta",
    ]),
    guide(GRAFOS_BASE, "gr-agm", "Árvore geradora mínima", [
      "agm", "kruskal", "prim", "union-find",
    ]),
    guide(GRAFOS_BASE, "gr-ciclos-agm", "Ciclos fundamentais e atualização da AGM", [
      "ciclos fundamentais", "ciclos-fundamentais", "caminhos-disjuntos", "caminhos disjuntos", "menger",
    ]),
    guide(GRAFOS_BASE, "gr-planaridade", "Planaridade e Euler", [
      "planaridade", "faces", "desigualdade planar", "k5", "k3,3",
    ]),
    guide(GRAFOS_BASE, "gr-euler-fleury", "Trajetos eulerianos e método de Fleury", [
      "gr-euler", "gr-semi-eulerian", "semi-euleriano", "semi-eurelian", "fleury",
    ]),
    guide(GRAFOS_BASE, "gr-hamilton", "Hamilton: Dirac, Ore, Bondy–Chvátal e DAG", [
      "gr-hamilton", "gr-semi-hamiltonian", "gr-dirac", "gr-ore", "gr-bondy-chvatal", "gr-dag-ham-path",
      "dirac", "bondy-chvátal", "semi-hamiltoniano",
    ]),
    guide(GRAFOS_BASE, "gr-caminho-minimo", "Caminhos mínimos", [
      "caminho-minimo", "dijkstra", "relaxamento",
    ]),
    guide(GRAFOS_BASE, "gr-bellman-ford", "Bellman-Ford", [
      "bellman-ford", "pesos-negativos", "peso negativo", "ciclo negativo",
    ]),
    guide(GRAFOS_BASE, "gr-floyd-warshall", "Floyd-Warshall", [
      "floyd-warshall", "todos os pares",
    ]),
    guide(GRAFOS_BASE, "gr-fluxo-maximo", "Fluxo máximo", [
      "fluxo", "corte-minimo", "corte mínimo", "ford-fulkerson", "rede residual",
    ]),
    guide(GRAFOS_BASE, "gr-edmonds-karp-dinic", "Edmonds-Karp e Dinic", [
      "edmonds-karp", "dinic",
    ]),
    guide(GRAFOS_BASE, "gr-ordenacao-topologica", "Ordenação topológica", [
      "kahn", "ordenacao-topologica", "ordenação topológica",
    ]),
    guide(GRAFOS_BASE, "gr-emparelhamento", "Emparelhamento e Teorema de Berge", [
      "emparelhamento", "berge", "caminho aumentante",
    ]),
    guide(GRAFOS_BASE, "gr-edmonds-blossom", "Algoritmo de Edmonds (blossom)", [
      "blossom", "lifting", "contração",
    ]),
    guide(GRAFOS_BASE, "gr-atribuicao-hungaro", "Atribuição e método Húngaro", [
      "húngaro", "atribuição", "dummy",
    ]),
    guide(GRAFOS_BASE, "gr-transporte", "Problema de transporte", [
      "transporte", "noroeste", "custos relativos",
    ]),
    guide(GRAFOS_BASE, "gr-conjuntos-especiais", "Conjuntos independentes, dominantes, coberturas e cliques", [
      "independente", "dominante", "cobertura", "clique", "maximal", "minimal",
    ]),
    guide(GRAFOS_BASE, "gr-coloracao", "Coloração de vértices", [
      "coloração", "número cromático", "welch-powell",
    ]),
    guide(GRAFOS_BASE, "gr-mapas-horarios", "Mapas e horários: construir o grafo", [
      "horários", "dualidade", "quatro cores", "mapa",
    ]),
  ];

  function forQuestion(q) {
    var haystack = textOf(q || {});
    var kind = kindOf(q || {});
    var seen = {};
    return GUIDES.filter(function (g) {
      if (kind && g.kind !== kind) return false;
      var hit = g.terms.some(function (term) {
        return term && haystack.indexOf(term) !== -1;
      });
      if (!hit || seen[g.href]) return false;
      seen[g.href] = true;
      return true;
    }).map(function (g) {
      return { href: g.href, title: g.title };
    });
  }

  window.RelatedGuides = { forQuestion: forQuestion };
})();
