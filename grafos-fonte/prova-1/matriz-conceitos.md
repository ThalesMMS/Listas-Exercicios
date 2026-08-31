# Matriz prova → questão → conceitos (`gr-*` tentativos)

IDs conceituais ainda não estão no Guia-de-Grafos (issue #2 / R1). Esta tabela alimenta a issue #14. Nenhum item sem origem na Prova 1.

| ID da questão | Conceitos | Família (#14) |
| --- | --- | --- |
| `gp-p1-22-01-q1` | `gr-simple-graph`, `gr-components`, `gr-edge-bounds`, `gr-handshaking` | limites de arestas / componentes / lema do aperto de mãos |
| `gp-p1-22-01-q2` | `gr-dfs`, `gr-dfs-edge-class`, `gr-adjacency-list` | DFS, classificação de arestas |
| `gp-p1-22-01-q3` | `gr-isomorphism`, `gr-digraph` | isomorfismo |
| `gp-p1-22-01-q4` | `gr-scc`, `gr-f-conexo` | conectividade / CFC |
| `gp-p1-22-01-q5` | `gr-eccentricity`, `gr-diameter`, `gr-bfs` | diâmetro |
| `gp-p1-22-02-q1` | `gr-handshaking`, `gr-degree-parity` | lema do aperto de mãos |
| `gp-p1-22-02-q2` | `gr-dfs`, `gr-dfs-intervals`, `gr-s-conexo`, `gr-sf-conexo`, `gr-f-conexo`, `gr-kosaraju`, `gr-scc` | DFS, intervalos, conectividade, Kosaraju |
| `gp-p1-22-02-q3` | `gr-isomorphism`, `gr-house-graph`, `gr-k2-3` | isomorfismo |
| `gp-p1-22-02-q4` | `gr-euler`, `gr-semi-eulerian` | Euler / Fleury (critério; Fleury não é pedido) |
| `gp-p1-22-02-q5` | `gr-separability`, `gr-articulation`, `gr-vertex-connectivity` | separabilidade |
| `gp-p1-23-01-q1` | `gr-simple-graph`, `gr-components`, `gr-edge-bounds`, `gr-handshaking` | limites de arestas / componentes |
| `gp-p1-23-01-q2` | `gr-incidence-matrix`, `gr-transitive-closure-fwd`, `gr-transitive-closure-inv`, `gr-base`, `gr-antibase` | matrizes, fechos, base e antibase |
| `gp-p1-23-01-q3` | `gr-adjacency-matrix`, `gr-dfs-edge-class`, `gr-s-conexo`, `gr-sf-conexo`, `gr-f-conexo`, `gr-kosaraju`, `gr-scc` | DFS, classificação, conectividade, Kosaraju |
| `gp-p1-23-01-q4` | `gr-isomorphism`, `gr-multigraph` | isomorfismo |
| `gp-p1-23-01-q5` | `gr-bipartite`, `gr-bfs-2color` | bipartição |
| `gp-p1-23-02-q1` | `gr-simple-graph`, `gr-components`, `gr-edge-bounds`, `gr-handshaking` | limites de arestas / componentes |
| `gp-p1-23-02-q2` | `gr-adjacency-matrix`, `gr-transitive-closure-fwd`, `gr-transitive-closure-inv`, `gr-base`, `gr-antibase` | matrizes, fechos, base e antibase |
| `gp-p1-23-02-q3` | `gr-incidence-matrix`, `gr-dfs`, `gr-dfs-intervals`, `gr-dfs-edge-class`, `gr-s-conexo`, `gr-sf-conexo`, `gr-f-conexo`, `gr-kosaraju`, `gr-scc` | DFS, intervalos, classificação, Kosaraju |
| `gp-p1-23-02-q4` | `gr-isomorphism`, `gr-multigraph` | isomorfismo |
| `gp-p1-23-02-q5` | `gr-hamilton`, `gr-semi-hamiltonian`, `gr-dirac`, `gr-ore`, `gr-bondy-chvatal`, `gr-dag-ham-path` | Hamilton |

## Vocabulário `gr-*` (rascunho para #14)

| ID | Significado curto |
| --- | --- |
| `gr-simple-graph` | Grafo simples não direcionado |
| `gr-handshaking` | Soma dos graus = 2\|E\|; nº de graus ímpares é par |
| `gr-edge-bounds` | Min/máx de arestas com `n` vértices e `k` componentes |
| `gr-components` | Componentes conexos |
| `gr-degree-parity` | Existência / contagem de graus pares e ímpares |
| `gr-adjacency-list` | Lista / estrutura de adjacência |
| `gr-adjacency-matrix` | Matriz de adjacência |
| `gr-incidence-matrix` | Matriz de incidência dirigida (−1/+1) |
| `gr-dfs` | Busca em profundidade |
| `gr-dfs-intervals` | Intervalo de vida [TD, TT] |
| `gr-dfs-edge-class` | Árvore, retorno, avanço, cruzamento |
| `gr-kosaraju` | Método de Kosaraju |
| `gr-scc` | Componente fortemente conexo |
| `gr-s-conexo` | Simplesmente conexo |
| `gr-sf-conexo` | Semifortemente conexo |
| `gr-f-conexo` | Fortemente conexo |
| `gr-transitive-closure-fwd` | Fecho transitivo direto |
| `gr-transitive-closure-inv` | Fecho transitivo inverso |
| `gr-base` | Base / raiz |
| `gr-antibase` | Antibase / antirraiz |
| `gr-isomorphism` | Isomorfismo |
| `gr-multigraph` | Multiarestas na definição por conjuntos |
| `gr-house-graph` | Grafo da casa / C5 + corda |
| `gr-k2-3` | K_{2,3} |
| `gr-digraph` | Dígrafo |
| `gr-eccentricity` | Excentricidade |
| `gr-diameter` | Diâmetro |
| `gr-bfs` | Busca em largura |
| `gr-separability` | Grafo separável, κ(G)=1 |
| `gr-articulation` | Vértice de articulação |
| `gr-vertex-connectivity` | Conectividade de vértices |
| `gr-bipartite` | Grafo bipartido |
| `gr-bfs-2color` | 2-coloração / BFS |
| `gr-euler` | Circuito / grafo euleriano |
| `gr-semi-eulerian` | Trajeto euleriano (inclui euleriano, no curso) |
| `gr-hamilton` | Ciclo hamiltoniano |
| `gr-semi-hamiltonian` | Caminho hamiltoniano |
| `gr-dirac` | Teorema de Dirac |
| `gr-ore` | Teorema de Ore |
| `gr-bondy-chvatal` | Teorema de Bondy–Chvátal / fecho hamiltoniano |
| `gr-dag-ham-path` | Caminho hamiltoniano em DAG |
