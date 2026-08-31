# Transcrição integral dos enunciados — Prova 3

Texto copiado do que está visível nas páginas (PNG + `pdftotext -layout`), sem completar lacunas. Figuras descritas por lista de vértices/arestas conferida no JPEG extraído.

Cabeçalho comum (varia levemente a linha do curso):

> Pontifícia Universidade Católica de Minas Gerais – Ciência da Computação [ / Eng. de Software em 22-01]
> Disciplina: Teoria dos Grafos e Computabilidade
> Professor: Zenilton Kleber Gonçalves do Patrocínio Júnior
>
> 3ª AVALIAÇÃO - 20 pontos
>
> Nome: ________

---

## `gp-p3-22-01-q1` (04 pts)

Determine uma ordenação topológica para o grafo abaixo usando o método de Kahn (é obrigatório demonstrar o método passo a passo).

**Grafo (dígrafo):** vértices {A, B, C, D, E, F}. Arcos: B→A, B→E, B→F, A→E, E→F, E→D, F→C, C→D.

Figura: `figuras/p3-22-01-q1-kahn.png`.

---

## `gp-p3-22-01-q2` (05 pts)

Considere o seguinte grafo G = (V, E) e um emparelhamento M = { {2, 3}, {4, 6} }.

**Grafo:** V = {1,2,3,4,5,6}. Arestas: {1,2}, {2,3}, {3,4}, {3,6}, {4,6}, {4,5}.

Pede-se:

- a) Identifique um M-botão B (ou M-blossom) em G;
- b) Apresente o grafo e o emparelhamento resultantes da contração do blossom B, isto é, G/B e M/B;
- c) Determine um caminho M/B-aumentante em G/B;
- d) Realize a expansão (lifting) do caminho M/B-aumentante em G/B para determinar um caminho M-aumentante em G;
- e) Atualize o emparelhamento utilizando o caminho M-aumentante.

Figura: `figuras/p3-22-01-q2-matching.png`.

---

## `gp-p3-22-01-q3` (04 pts)

Determinar se o grafo abaixo é planar (justificando sua resposta). Em caso positivo, indicar seu número de faces e o grau de cada uma delas.

**Grafo:** V = {a,b,c,d,e,f,g,h,i,j}. Arestas: {a,g}, {a,h}, {a,i}, {b,g}, {b,h}, {b,i}, {b,c}, {c,d}, {c,f}, {f,e}, {f,j}. (K_{2,3} em {a,b}×{g,h,i} + caminho ramificado a partir de b.)

Figura: `figuras/p3-22-01-q3-planar.png`.

---

## `gp-p3-22-01-q4` (04 + 03 = 07 pts)

No problema de programação de horários de disciplinas, dadas as matrículas dos alunos em disciplinas, é necessário determinar os horários para as disciplinas de forma que os alunos assistam às aulas sem que haja conflito de horários e que a quantidade de horários (slots) seja a menor possível. Considerando o quadro abaixo indicando os alunos matriculados por disciplina e que cada disciplina necessita de apenas um horário (isto é, um único slot), pede-se:

- a) Forneça um modelo para o problema utilizando grafos. Você deve fornecer detalhes sobre a construção do grafo: tipo de grafo (direcionado ou não, ponderado ou não), o que representam os vértices, o que representam as arestas, entre outros que você julgue necessários. Além disso, você deve descrever qual o problema (envolvendo o grafo construído) deverá ser solucionado e possíveis métodos a serem utilizados.
- b) Determine o número mínimo de horários para o cenário descrito na tabela abaixo utilizando a abordagem descrita anteriormente.

Tabela (X = matrícula), conferida no PNG da página 2:

| Disciplina | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Matemática | X | | | | | | | X | | | | X | | | X | |
| Português | X | | | X | | | | | | | X | | | | | X |
| Inglês | | | | | | X | X | | | X | | | | | X | |
| Geografia | | | | X | X | | X | | X | | | | | | | |
| História | | | X | | | | | | | X | | | | X | | X |
| Física | | | X | | X | | | | | | | X | X | | | |
| Química | | X | | | | | | X | X | | | | | X | | |
| Biologia | | X | | | | X | | | | | X | | X | | | |

---

## `gp-p3-22-02-q1` (04 pontos)

Considere o seguinte grafo G = (V, E) e um emparelhamento M = { {1, 3}, {6, 7}, {4, 8} }.

**Grafo:** V = {1,…,8}. Arestas: {1,3}, {1,4}, {2,3}, {3,7}, {4,8}, {5,6}, {6,7}, {7,8}.

- a) Identifique um M-botão B (ou M-blossom) em G e apresente o grafo e o emparelhamento resultantes da contração do blossom B, isto é, G/B e M/B;
- b) Determine um caminho M/B-aumentante em G/B e realize a expansão (lifting) do caminho M/B-aumentante em G/B para determinar um caminho M-aumentante em G;
- c) Atualize o emparelhamento utilizando o caminho M-aumentante.

Figura: `figuras/p3-22-02-q1-blossom.png`.

---

## `gp-p3-22-02-q2` (04 pontos)

Uma empresa possui 04 máquinas para realizar 04 tarefas, sendo que cada máquina deve ser atribuída a uma única tarefa (e vice-versa). Os tempos de preparação (setup) de cada máquina para cada tarefa são indicados na tabela abaixo. Determine a atribuição de máquinas a tarefas que minimize o tempo total de setup.

| | Tarefa 01 | Tarefa 02 | Tarefa 03 | Tarefa 04 |
|---|---|---|---|---|
| Máquina 01 | 14 | 5 | 8 | 7 |
| Máquina 02 | 2 | 12 | 6 | 5 |
| Máquina 03 | 7 | 8 | 3 | 9 |
| Máquina 04 | 2 | 4 | 6 | 10 |

---

## `gp-p3-22-02-q3` (04 pontos)

Quantas faces possui um grafo planar com 04 vértices e 06 arestas? Justifique sua resposta (OBS: resposta sem justificativa será desconsiderada).

---

## `gp-p3-22-02-q4` (04 pontos)

Qual o número mínimo de cores necessário para colorir o mapa do Brasil (considerando-se que estados vizinhos tenham cores diferentes)? Justifique sua resposta utilizando um grafo dual (OBS: resposta sem justificativa será desconsiderada).

**Figura:** mapa político do Brasil em traço, sem nomes de estados. `figuras/p3-22-02-q4-mapa-brasil.png`.

---

## `gp-p3-22-02-q5` (04 pontos)

Forneça um algoritmo (passo a passo) para determinar um clique maximal de um grafo. Apresente um exemplo que ilustre cada uma das etapas do método proposto.

---

## `gp-p3-23-01-q1` (05 pts)

Com base no teorema de Berge, determine um emparelhamento máximo para o seguinte grafo.

**Grafo G (árvore):** V = {1,…,8}. Arestas: {1,3}, {1,4}, {2,3}, {3,7}, {4,8}, {5,6}, {6,7}.

Você deve iniciar com um emparelhamento M = ∅ e demonstrar cada iteração do método de cálculo (OBS: é obrigatório demonstrar o método passo a passo).

Figura: `figuras/p3-23-01-q1-berge.png` (mesmo bitmap que `figuras/p3-23-02-q1-berge.png`).

---

## `gp-p3-23-01-q2` (05 pts)

A prova de natação de revezamento 4 × 100 medley envolve quatro nadadores diferentes, os quais nadam sucessivamente distâncias de 100 metros nos estilos costas, peito, borboleta e livre. O treinador de uma equipe possui seis nadadores que podem fazer parte do revezamento. Os tempos médios (em segundos) dos nadadores em cada um dos estilos são os seguintes:

| | Costas | Peito | Borboleta | Livre |
|---|---|---|---|---|
| Nadador 1 | 65 | 73 | 63 | 57 |
| Nadador 2 | 67 | 70 | 65 | 58 |
| Nadador 3 | 68 | 72 | 69 | 55 |
| Nadador 4 | 67 | 75 | 70 | 59 |
| Nadador 5 | 71 | 69 | 75 | 57 |
| Nadador 6 | 69 | 71 | 66 | 59 |

Utilizando o método Húngaro, determine como o treinador deve atribuir nadadores aos estilos de forma a minimizar a soma dos tempos médios obtidos pelos quatro nadadores selecionados para a prova de revezamento. (OBS: é obrigatório demonstrar o método passo a passo).

---

## `gp-p3-23-01-q3` (05 pts)

Considere um grafo G simples conexo e planar com n vértices e m arestas. Prove que m ≤ 3n – 6, para m > 1.

---

## `gp-p3-23-01-q4` (05 pts)

Determine o número cromático do seguinte grafo e justifique sua resposta (resposta sem justificativa ou cuja justificativa não seja adequada será desconsiderada).

**Grafo (cubo Q3 desenhado no plano):** V = {a,b,c,d,e,f,g,h}. Arestas: {a,b}, {b,d}, {d,c}, {c,a}, {e,f}, {f,h}, {h,g}, {g,e}, {a,e}, {b,f}, {c,g}, {d,h}.

Figura: `figuras/p3-23-01-q4-cubo.png`.

---

## `gp-p3-23-02-q1` (04 pts)

Enunciado idêntico a `gp-p3-23-01-q1` (Berge, M = ∅, passo a passo), com a **mesma figura**. Pontuação 04 pts nesta edição.

---

## `gp-p3-23-02-q2` (04 pts)

A gerência de produção de uma empresa deve determinar qual operador será alocado para trabalhar em uma dada máquina. Os tempos médios (em minutos) para produção de um determinado item por cada operador em cada uma das máquinas são os seguintes:

| | Máquina 1 | Máquina 2 | Máquina 3 |
|---|---|---|---|
| Operador 1 | 50 | 44 | 35 |
| Operador 2 | 33 | 70 | 45 |
| Operador 3 | 48 | 75 | 50 |
| Operador 4 | 30 | 35 | 70 |
| Operador 5 | 70 | 25 | 30 |

Utilizando o método Húngaro, determine como a gerência deve atribuir operadores às máquinas de forma a minimizar a soma total dos tempos médios dos operadores alocados. (OBS: é obrigatório demonstrar o método passo a passo).

---

## `gp-p3-23-02-q3` (04 pts)

Quantas faces existem em um grafo planar de 32 vértices em que cada vértice possui grau 5? Justifique sua resposta (resposta sem justificativa adequada será desconsiderada).

---

## `gp-p3-23-02-q4` (04 pts)

Determine a solução (passo a passo) para o problema de transporte entre 04 pontos de oferta e 03 pontos de demanda. Você deve considerar na sua resolução o quadro de restrições técnicas abaixo com os custos unitários de transporte e valores de ofertas e demandas.

| Ponto de Oferta | Demanda 1 | Demanda 2 | Demanda 3 | Valor de oferta |
|---|---|---|---|---|
| 1 | 50 | 44 | 35 | 80 |
| 2 | 33 | 70 | 45 | 100 |
| 3 | 48 | 75 | 50 | 40 |
| 4 | 30 | 35 | 70 | 100 |
| Valor da Demanda | 150 | 100 | 70 | |

---

## `gp-p3-23-02-q5` (04 pts)

Considere o seguinte grafo:

**Grafo:** V = {a,b,c,d,e,f,g,i} (não há h). Arestas: {a,b}, {a,c}, {a,d}, {b,d}, {b,e}, {b,i}, {c,d}, {c,f}, {c,g}, {d,e}, {d,g}, {e,g}, {e,i}, {f,g}, {f,i}, {g,i}.

Pede-se:

- a) Um conjunto independente maximal;
- b) Um conjunto dominante minimal;
- c) Uma cobertura de vértices minimal; e
- d) Um clique maximal.

Figura: `figuras/p3-23-02-q5-especiais.png`.
