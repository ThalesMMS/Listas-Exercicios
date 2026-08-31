# Ambiguidades, hipóteses e ilegibilidade — Prova 2

Regra: não completar lacuna em silêncio. Hipótese explícita **não** inventa peso, seta ou índice.

Nenhuma página está ilegível. Os pontos abaixo são de redação, rótulo ou método.

## Não bloqueiam o gabarito (hipótese única razoável)

| ID | Ponto | Hipótese adotada | Evidência |
| --- | --- | --- | --- |
| `gp-p2-22-01-q2` | Matriz D sem cabeçalhos de linha/coluna | Vértices 1..6 na ordem visual; caixa `k=i` usa o vértice i | Seis caixas k=1..k=6; convenção padrão de Floyd-Warshall |
| `gp-p2-22-01-q1` | Empate de peso (AD=CE=5, AB=BE=7) | Qualquer ordem de empate; a AGM é a mesma | Kruskal sobre o fixture |
| `gp-p2-22-02-q4` | Dígitos 1–6 ausentes da figura extraída | Rótulos do Word no PDF renderizado | `paginas/p2-22-02-1.png` vs `figuras/p2-22-02-G4-sem-rotulos.png` |
| `gp-p2-23-01-q2` | Enunciado pede s; desenho tem 1..7 | s = vértice 1 (única fonte) | G2 extraído; mesma matriz em 2023/2 Q2 |
| `gp-p2-22-02-q2`, `gp-p2-23-01-q2`, `gp-p2-23-02-q2` | Algoritmo de caminho mínimo não nomeado | Bellman-Ford (há peso negativo); Dijkstra fica incorreto | Fixtures com −4, −3, −2, −1 |
| `gp-p2-22-01-q3` e redes irmãs | Método de fluxo não nomeado | Ford-Fulkerson / Edmonds-Karp; **valor** e **corte residual-fonte** canônicos | Aulas da disciplina; teorema max-flow min-cut |
| `gp-p2-23-02-q1` | “chegar a outra **diretamente**” vs “alcançáveis ao menor custo” | Modelo = grafo não direcionado ponderado; solução = AGM, não K_n | Objetivo econômico e item (b) com tabela simétrica |
| `gp-p2-23-02-q4` | Typos (“um ele”, “suas as arestas” na Q2) | Transcrição literal; interpretação pela frase “apareça **antes** das … referenciadas” | PDF página 2 |

## Traços intermediários não únicos

O enunciado pede “passo a passo”. Distâncias finais, fluxo máximo, corte mínimo (lado da fonte na residual) e AGM destes fixtures são únicos. Já os **caminhos aumentantes**, a **ordem de relaxação** e o **empate lexicográfico vs. fila FIFO** dependem da implementação.

Cada gabarito declara a convenção usada (ordem das arestas no fixture; Edmonds-Karp com BFS na ordem dos vértices do JSON; Kahn com heap lexicográfico).

## Questões abertas (algoritmo + exemplo)

Não há “chave oficial” numérica. O gabarito canônico é um método que cumpre o enunciado (complexidade, a partir da AGM anterior, capacidade 1, etc.). Equivalências corretas (Prim vs Kruskal na modelagem de rodovias; Dinic vs Edmonds-Karp no Rango Bom) são aceitáveis na correção humana; R14 deve seguir o método documentado para os testes.

| ID | Exigência que não pode ser relaxada |
| --- | --- |
| `gp-p2-22-01-q4` | O(m) a partir da AGM anterior; recalcular Prim/Kruskal do zero é inválido |
| `gp-p2-22-02-q5`, `gp-p2-23-01-q5` | Disjunção em **arestas** (não em vértices); exemplo obrigatório |
| `gp-p2-23-02-q3` | Modelagem + algoritmo + complexidade; minimizar vouchers ≡ maximizar alocações |
| `gp-p2-23-02-q4` | Cada objeto uma vez; aparece antes dos referenciados |

## Conferências visuais que **não** ficaram em aberto

Estas setas/pesos foram checados na figura extraída (não só no OCR do `pdftotext`):

- Rede 2022/1 Q3 / 2023/1 G3: `3→1` (4), `2→3` (9), `4→2` (7). Não há `1→3` nem `3→2`.
- G1 2022/2: aresta `(d,h)=4`; **não** há `(e,h)`.
- G3 2022/2: `c→f` capacidade **30**, `a→e` **15**, retorno `f→b` **6**.
- G4 2023/1: `A→E` para baixo; **não** `E→A`.

## Nada bloqueado

Nenhuma das 18 questões fica sem gabarito. A Q2 de 2023/1 carrega a hipótese `s=1` no próprio arquivo da questão; se R14 discordar do rótulo, o fixture numérico (matriz 2023/2) permanece.
