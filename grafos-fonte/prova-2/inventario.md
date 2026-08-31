# Inventário página a página — Prova 2

Legenda de legibilidade: **ok** = texto e figuras nítidos; **hipótese** = dado inferido e declarado em `ambiguidades.md`.

## 2022/1 — `tgc-cc-es-prova2-22-01.pdf` (4 páginas)

Cabeçalho em todas: PUC Minas, Ciência da Comp. / Eng. de Software, Teoria dos Grafos e Computabilidade, Zenilton Kleber Gonçalves do Patrocínio Júnior, **2ª AVALIAÇÃO - 20 pontos**.

| Pág. | Arquivo render | Questão | Subitens | Figuras | Tabelas | Fórmulas | Legibilidade |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | `paginas/p2-22-01-1.png` | Q1 (03 pts) | passo a passo Kruskal | Grafo A–G ponderado; 6 quadros-resposta só com vértices | — | — | ok |
| 2 | `paginas/p2-22-01-2.png` | Q2 (06 pts) | Floyd-Warshall, caixas k=1..6 | — | matriz D 6×6; seis grades vazias 6×6 | D[i,j] ≠ 0; ∞ = ausência; (i,j) direcionada | ok; matriz **sem** cabeçalhos 1..6 (hipótese de indexação) |
| 3 | `paginas/p2-22-01-3.png` | Q3 (03+02=05 pts) | fluxo máx. + arestas do corte s-t mín. | Rede s,1,2,3,4,t | — | — | ok; setas conferidas na figura extraída |
| 4 | `paginas/p2-22-01-4.png` | Q4 (04+02=06 pts) | algoritmo O(m) + exemplo | — | — | T=(V_T,E_T); e={v,w}∈E(G); G−e | ok; “obrigatoriamente” e “a partir da anterior” sublinhados |

## 2022/2 — `tgc-cc-prova2-22-02.pdf` (1 página)

Cabeçalho: Ciência da Computação, mesma disciplina/professor, **2ª AVALIAÇÃO - 20 pontos**. Instrução: “Considerando os seguintes grafos, resolva as questões abaixo”.

| Pág. | Arquivo render | Questão | Subitens | Figuras | Tabelas | Fórmulas | Legibilidade |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | `paginas/p2-22-02-1.png` | Q1–Q5 (4 pts cada) | ver abaixo | G1, G2, G3, G4 no topo | — | — | ok |

Detalhe das figuras (página 1):

| Figura | Tipo | Arquivo extraído | Fixture |
| --- | --- | --- | --- |
| G1 | não direcionado, 9 vértices a–i, 14 arestas | `figuras/p2-22-02-G1.png` | `fixtures/p2-22-02-G1.json` |
| G2 | direcionado, s,a,b,c,d, pesos negativos | `figuras/p2-22-02-G2.png` | `fixtures/p2-22-02-G2.json` |
| G3 | rede s-t, 8 vértices | `figuras/p2-22-02-G3.png` | `fixtures/p2-22-02-G3.json` |
| G4 | DAG 1–6, sem pesos | `figuras/p2-22-02-G4-sem-rotulos.png` | `fixtures/p2-22-02-G4.json` |

G4: a figura embutida **não** contém os dígitos; os rótulos 1–6 são texto do Word sobrepostos. Conferidos no render da página (2 e 5 no topo, 1 e 4 no meio, 3 e 6 embaixo).

Questões na mesma página:

1. Ciclos fundamentais de G1 em relação à AGM (04).
2. Caminhos mínimos em G2 de s para todos (04), passo a passo.
3. Fluxo máximo passo a passo e arestas do corte de capacidade mínima em G3 (04).
4. Ordenação topológica de G4 por Kahn; ordem lexicográfica quando necessário (04).
5. Algoritmo para número máximo de caminhos disjuntos em **arestas** entre dois vértices de um dígrafo + exemplo (04).

## 2023/1 — `tgc-cc-prova2-23-01.pdf` (1 página)

Mesmo cabeçalho CC / 20 pontos. Mesma instrução e mesma lista de cinco enunciados que 2022/2; **grafos diferentes**.

| Pág. | Arquivo render | Questão | Subitens | Figuras | Tabelas | Fórmulas | Legibilidade |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | `paginas/p2-23-01-1.png` | Q1–Q5 (4 pts cada) | iguais aos de 2022/2 | G1–G4 | — | — | ok |

| Figura | Tipo | Arquivo extraído | Fixture | Reuso |
| --- | --- | --- | --- | --- |
| G1 | AGM A–G | `figuras/p2-23-01-G1.png` | `fixtures/p2-23-01-G1.json` | = 2022/1 Q1 |
| G2 | dígrafo 1–7, negativos | `figuras/p2-23-01-G2.png` | `fixtures/p2-23-01-G2.json` | = 2023/2 Q2 |
| G3 | rede s-t | `figuras/p2-23-01-G3.png` | `fixtures/p2-23-01-G3.json` | = 2022/1 Q3 |
| G4 | DAG A–F | `figuras/p2-23-01-G4.png` | `fixtures/p2-23-01-G4.json` | — |

Q2 pede o vértice **s**; G2 rotula **1–7**. Hipótese documentada: s = 1.

## 2023/2 — `tgc-cc-prova2-23-02.pdf` (2 páginas)

Cabeçalho CC / 20 pontos. Sem galeria de grafos; tabela e matriz tipográficas.

| Pág. | Arquivo render | Questão | Subitens | Figuras | Tabelas | Fórmulas | Legibilidade |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | `paginas/p2-23-02-1.png` | Q1 (03+02=05), Q2 (05), Q3 início | Q1 a, b | — | custos 4×4 cidades; matriz D 7×7 | p_{ij}; D[i,j] ≠ 0 | ok; Q3 corta no fim da página |
| 2 | `paginas/p2-23-02-2.png` | Q3 fim (05), Q4 (05) | modelagem + algoritmo + complexidade (Q3) | — | — | A_i = { j \| b_j preferência de a_i } | ok; “Descreva como modelar”, “descrição detalhada”, “complexidade” sublinhados |

Q3 atravessa as duas páginas; a transcrição em `questoes/gp-p2-23-02-q3.md` junta os dois fragmentos. Não há página 3.

## Contagem

- Páginas PDF: 4+1+1+2 = **8**. Todas têm original + PNG + linha neste inventário.
- Questões: 4+5+5+4 = **18**.
- Nenhuma página de Prova 1 ou Prova 3 entrou neste diretório.
