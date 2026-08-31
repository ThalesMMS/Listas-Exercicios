# Esquema de IDs (tentativo, R1 ainda aberto)

Issue #2 (R1) define o contrato: conceitos `gr-*`, questões `gp-<prova>-q<n>`. R1 não publicou ainda o vocabulário canônico; esta fatia **propõe** IDs estáveis para a Prova 3. Se R1 escolher outros slugs, remapear só a coluna `gr-*` desta pasta — os `gp-*` abaixo já batem com o exemplo da tarefa (`gp-p3-22-01-q1`).

## Questões `gp-<prova>-q<n>`

`<prova>` = `p3-YY-PP` (ano e período da 3ª avaliação). O arquivo `tgc-cc-es-prova3-22-01.pdf` vira `p3-22-01` (turma CC/ES no mesmo PDF).

| ID | Arquivo | Página | Questão |
|---|---|---|---|
| `gp-p3-22-01-q1` | tgc-cc-es-prova3-22-01.pdf | 1 | Kahn |
| `gp-p3-22-01-q2` | tgc-cc-es-prova3-22-01.pdf | 1 | Blossom / Edmonds |
| `gp-p3-22-01-q3` | tgc-cc-es-prova3-22-01.pdf | 1 | Planaridade e faces |
| `gp-p3-22-01-q4` | tgc-cc-es-prova3-22-01.pdf | 2 | Horários por coloração |
| `gp-p3-22-02-q1` | tgc-cc-prova3-22-02.pdf | 1 | Blossom / Edmonds |
| `gp-p3-22-02-q2` | tgc-cc-prova3-22-02.pdf | 1 | Húngaro 4×4 |
| `gp-p3-22-02-q3` | tgc-cc-prova3-22-02.pdf | 1 | Faces (n=4, m=6) |
| `gp-p3-22-02-q4` | tgc-cc-prova3-22-02.pdf | 1 | Dual do mapa do Brasil |
| `gp-p3-22-02-q5` | tgc-cc-prova3-22-02.pdf | 1 | Clique maximal (algoritmo) |
| `gp-p3-23-01-q1` | tgc-cc-prova3-23-01.pdf | 1 | Berge, matching máximo |
| `gp-p3-23-01-q2` | tgc-cc-prova3-23-01.pdf | 1 | Húngaro 6×4 (nadadores) |
| `gp-p3-23-01-q3` | tgc-cc-prova3-23-01.pdf | 1 | Prova m ≤ 3n−6 |
| `gp-p3-23-01-q4` | tgc-cc-prova3-23-01.pdf | 2 | Número cromático (cubo Q3) |
| `gp-p3-23-02-q1` | tgc-cc-prova3-23-02.pdf | 1 | Berge (mesma figura que 23-01 Q1) |
| `gp-p3-23-02-q2` | tgc-cc-prova3-23-02.pdf | 1 | Húngaro 5×3 (operadores) |
| `gp-p3-23-02-q3` | tgc-cc-prova3-23-02.pdf | 1 | Faces, 32 vértices grau 5 |
| `gp-p3-23-02-q4` | tgc-cc-prova3-23-02.pdf | 1 | Transporte 4×3 |
| `gp-p3-23-02-q5` | tgc-cc-prova3-23-02.pdf | 2 | Independente / dominante / cobertura / clique |

Subitens usam sufixo `-a`, `-b`, … (`gp-p3-22-01-q2-a`).

## Conceitos `gr-*` tentativos

Alinhados às famílias da issue #16 e aos slides 18–23.

| ID tentativo | Conceito |
|---|---|
| `gr-ordenacao-topologica` | Ordenação topológica em DAG |
| `gr-kahn` | Método de Kahn (grau de entrada) |
| `gr-emparelhamento` | Matching; saturado vs exposto |
| `gr-emparelhamento-maximo` | Cardinalidade máxima |
| `gr-emparelhamento-maximal` | Maximal ≠ máximo |
| `gr-berge` | Teorema de Berge (sem caminho aumentante ⇒ máximo) |
| `gr-caminho-aumentante` | Caminho M-alternante com extremos expostos |
| `gr-edmonds-blossom` | M-botão, contração G/B, lifting |
| `gr-atribuicao` | Atribuição linear / emparelhamento bipartido ponderado |
| `gr-hungaro` | Método Húngaro (redução, cobertura de zeros, dummy) |
| `gr-transporte` | Hitchcock–Koopmans; noroeste; custos relativos |
| `gr-planaridade` | Grafo planar / plano; K5 e K3,3 |
| `gr-euler-faces` | n − m + f = 2; grau de face; 2m = soma dos graus |
| `gr-desigualdade-planar` | m ≤ 3n − 6 (simples, conexo, n ≥ 3) |
| `gr-dualidade` | Grafo dual de mapa / grafo plano |
| `gr-coloracao` | Coloração de vértices |
| `gr-numero-cromatico` | χ(G); ω(G) ≤ χ(G) ≤ 4 se planar |
| `gr-quatro-cores` | Teorema das quatro cores |
| `gr-clique` | Clique; maximal vs máximo; ω(G) |
| `gr-conjunto-independente` | Independente; maximal vs máximo (α) |
| `gr-conjunto-dominante` | Dominante; minimal vs mínimo |
| `gr-cobertura-vertices` | Vertex cover; minimal vs mínimo |
| `gr-maximal-vs-maximo` | Distinção maximal/minimal × máximo/mínimo |

Nenhum `gr-*` foi inventado fora dessas famílias. Questões puramente computacionais ainda apontam aos conceitos do método pedido.
