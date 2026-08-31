# Gabarito canônico — Prova 3

Resposta final em destaque; em seguida a cadeia que a justifica. Figuras e matrizes: `fixtures/`. Distinção maximal/minimal × máximo/mínimo aparece onde o enunciado pede a versão fraca.

Métodos alinhados aos slides do professor: Kahn (18), Berge/Edmonds (19), transporte noroeste + custos relativos (20), Húngaro com colunas dummy se a matriz não for quadrada (21), Euler/faces/dual (22), χ e quatro cores (23).

---

## `gp-p3-22-01-q1` — Kahn

**Resposta:** a única ordenação produzida por Kahn (a cada passo só um vértice tem grau de entrada 0) é

**B, A, E, F, C, D**

**Cadeia.** Dígrafo acíclico. Graus de entrada iniciais: B:0, A:1, C:1, D:2, E:2, F:2.

| Passo | Fila (indeg=0) | Remove | Atualiza | Indeg restantes |
|---|---|---|---|---|
| 0 | {B} | B | A←0, E←1, F←1 | A:0 E:1 F:1 C:1 D:2 |
| 1 | {A} | A | E←0 | E:0 F:1 C:1 D:2 |
| 2 | {E} | E | F←0, D←1 | F:0 C:1 D:1 |
| 3 | {F} | F | C←0 | C:0 D:1 |
| 4 | {C} | C | D←0 | D:0 |
| 5 | {D} | D | — | — |

Toda aresta u→v tem u antes de v na lista. Não há empate na fila: a ordem é única.

---

## `gp-p3-22-01-q2` — Blossom

M = {{2,3},{4,6}}. Expostos: 1 e 5. Ciclo ímpar 3–6–4 com uma aresta de M ({4,6}); 3 está emparelhado fora do ciclo (com 2).

**a)** B = {3,4,6}, base 3.

**b)** Contrair B ao supervertice b. G/B: vértices {1,2,b,5}, arestas {1,2}, {2,b}, {b,5}. M/B = {{2,b}} ({4,6} some por ser interna).

**c)** Caminho M/B-aumentante: **1 – 2 – b – 5** (1 e 5 expostos; 1–2 fora, 2–b em M, b–5 fora).

**d)** Lifting: entra-se em B pelo 3 (aresta 2–3) e sai-se pelo 4 (aresta 4–5). O caminho 3–4 é não-alternante (duas arestas fora de M seguidas). Pelo outro lado do triângulo: **1 – 2 – 3 – 6 – 4 – 5** (2–3 e 6–4 em M).

**e)** M′ = M △ P = **{{1,2},{3,6},{4,5}}**. Cardinalidade 3, emparelhamento perfeito, portanto máximo.

O caminho ingênuo 1–2–3–4–5 **não** é M-alternante: daí a necessidade do botão.

---

## `gp-p3-22-01-q3` — Planaridade

**Resposta:** o grafo **é planar**. Tem **3 faces**, de graus **4, 4 e 14**.

**Cadeia.** O desenho do PDF já é um grafo plano (arestas não se cruzam). Equivalente: K_{2,3} é planar e o restante é uma árvore colada em b; colar árvores preserva planaridade. Não contém subdivisão de K_5 nem de K_{3,3}.

n = 10, m = 11 (mão: soma dos graus 22). Euler para conexo plano: n − m + f = 2 ⇒ f = 3.

As duas faces internas do K_{2,3} são C4 (a–g–b–h–a e a–h–b–i–a), grau 4 cada. A face externa absorve o apêndice b–c–d / c–f–e / f–j: cada aresta pendente é percorrida duas vezes no bordo, grau 4 + 2×5 = 14. Checagem: 4+4+14 = 22 = 2m.

---

## `gp-p3-22-01-q4` — Horários

**a)** Grafo de conflito **não direcionado e não ponderado**. Vértice = disciplina. Aresta = as duas disciplinas compartilham pelo menos um aluno. Problema: **coloração de vértices**; o número mínimo de slots é χ(G). Métodos: verificação de bipartição, guloso, Welsh–Powell (o ótimo aqui é 2, então qualquer 2-coloração válida basta).

**b)** χ(G) = **2** slots.

**Cadeia.** Cada aluno aparece em exatamente duas disciplinas, então cada aluno gera uma aresta. O grafo é 4-regular em 8 vértices e é **K_{4,4}**, com partição

- Slot 1: Matemática, Geografia, História, Biologia
- Slot 2: Português, Inglês, Física, Química

As quatro disciplinas de cada lado não compartilham aluno (verificado na tabela). Há arestas, logo χ ≥ 2; a 2-coloração mostra χ = 2.

---

## `gp-p3-22-02-q1` — Blossom

M = {{1,3},{6,7},{4,8}}. Expostos: 2 e 5. Único ciclo: C5 = 1–3–7–8–4–1, com duas arestas de M no ciclo; 7 emparelhado fora (com 6).

**a)** B = {1,3,4,7,8}, base 7. G/B: {2,5,6,b}, arestas {2,b}, {5,6}, {6,b}. M/B = {{6,b}}.

**b)** Caminho em G/B: **2 – b – 6 – 5**. Lifting pela base: entra em 3 (desde 2) e sai em 7 (para 6). Caminho ímpar alternante na flor: 3–1–4–8–7. Em G: **2 – 3 – 1 – 4 – 8 – 7 – 6 – 5**.

**c)** M′ = **{{2,3},{1,4},{7,8},{5,6}}** (perfeito, máximo).

Nota: a floresta de Edmonds a partir de {2,5} já encontra esse caminho sem contrair; o enunciado mesmo assim pede o botão. O C5 é o único M-blossom.

A figura é a árvore de 23-01/23-02 Q1 **mais** a aresta {7,8}.

---

## `gp-p3-22-02-q2` — Húngaro 4×4

**Resposta (única):** Máquina 01→Tarefa 02 (5), 02→Tarefa 04 (5), 03→Tarefa 03 (3), 04→Tarefa 01 (2). **Custo 15.**

**Cadeia (Húngaro).**

1. Subtrair mínimo da linha: mins 5, 2, 3, 2.

```
9  0  3  2
0 10  4  3
4  5  0  6
0  2  4  8
```

2. Subtrair mínimo da coluna: mins 0, 0, 0, 2.

```
9  0  3  0
0 10  4  1
4  5  0  4
0  2  4  6
```

3. Cobertura mínima de zeros: 3 linhas < 4 (p.ex. coluna 1, linha 1, linha 3). α = 1 no uncovered (2,4).

4. Após viabilização:

```
10 0 3 0
 0 9 3 0
 5 5 0 4
 0 1 3 5
```

5. Quatro zeros independentes: (1,2), (2,4), (3,3), (4,1). König n = 4, atribuição ótima. Enumeração 4! confirma unicidade e custo 15.

---

## `gp-p3-22-02-q3` — Faces n=4 m=6

**Resposta: 4 faces.**

**Cadeia.** Hipótese de trabalho (simples + conexo + plano): o único grafo simples com 4 vértices e 6 arestas é K_4, que é planar. Euler: 4 − 6 + f = 2 ⇒ f = 4. Soma dos graus das faces = 12; K_4 plano tem quatro faces triangulares (grau 3). Inclui a face externa.

Se o enunciado admitisse multi-arestas, f ainda seria 4 por Euler (n e m fixos, conexo), mas os graus das faces poderiam mudar. A questão só pede o **número** de faces.

---

## `gp-p3-22-02-q4` — Dual do Brasil

**Resposta: 4 cores.**

**Cadeia.**

1. Dual G\*: um vértice por unidade federativa visível no mapa (26 estados + DF); aresta se a fronteira tem comprimento positivo (canto compartilhado não conta). G\* é planar (é dual de um mapa plano).
2. Teorema das quatro cores: χ(G\*) ≤ 4.
3. Há triângulos (ex.: MG–SP–RJ, BA–GO–MG) ⇒ χ ≥ 3.
4. Roda ímpar em GO: vizinhos incluem o C5 **MT–TO–BA–MG–MS–MT** (todas as fronteiras existem no mapa). Roda com ciclo ímpar ⇒ χ ≥ 4.
5. Logo χ = 4.

O mapa do PDF **não rotula** os estados; a identificação usa a cartografia padrão da mesma figura. DF–MG é fronteira curta; o C5 acima **não** depende dela. Ver `ambiguidades.md`.

---

## `gp-p3-22-02-q5` — Clique maximal

O enunciado pede **um** algoritmo e **um** exemplo do aluno. Não há grafo no PDF. O exemplo abaixo é **autoral**, marcado como tal.

**Algoritmo guloso (maximal, não necessariamente máximo):**

1. C ← ∅.
2. Enquanto existir v ∉ C adjacente a todos os vértices de C, escolha um tal v e faça C ← C ∪ {v}.
3. Devolva C.

C é clique (invariante) e maximal (nenhum vértice restante estende C). A ordem de escolha muda o clique; **maximal ≠ máximo**.

**Exemplo autoral.** Grafo P3 com um triângulo: V={1,2,3,4}, arestas {1,2},{2,3},{3,1},{3,4}.

- Ordem 4,3,2,1: C={4} → {4,3} e para (2 não é vizinho de 4). Clique maximal {3,4}, tamanho 2, **não** máximo.
- Ordem 1,2,3,4: C={1} → {1,2} → {1,2,3}. Clique máximo.

Isso ilustra a distinção que a issue #16 exige.

---

## `gp-p3-23-01-q1` e `gp-p3-23-02-q1` — Berge (mesma figura)

Árvore, n=8, m=7. ν(G) = 3 (não há emparelhamento perfeito: três folhas 2,5,8 distantes).

**Uma cadeia a partir de M=∅** (outras sequências também chegam a tamanho 3):

1. M=∅. P = 2–3 (ambos expostos). M ← {{2,3}}.
2. P = 5–6. M ← {{2,3},{5,6}}.
3. P = 4–8. M ← {{2,3},{5,6},{4,8}}.
4. Expostos: 1 e 7. Caminhos alternantes a partir deles morrem em vértices saturados (1–3–2, 1–4–8, 7–3–2, 7–6–5). Não há caminho M-aumentante.
5. **Berge:** M é máximo. |M| = 3.

Outros máximos: {{5,6},{3,7},{1,4}}, {{5,6},{3,7},{4,8}}, {{2,3},{6,7},{4,8}}, etc. Qualquer um de cardinalidade 3, com a prova de ausência de aumentante, atende.

---

## `gp-p3-23-01-q2` — Húngaro nadadores 6×4

Matriz não quadrada. Slides: acrescentar **duas colunas dummy de zeros** (nadadores não escalados).

**Custo ótimo: 254.** Há **três** atribuições ótimas (enumeração C(6,4)·4!):

| # | Costas | Peito | Borboleta | Livre | Fora | Soma |
|---|---|---|---|---|---|---|
| 1 | N1 (65) | N5 (69) | N2 (65) | N3 (55) | N4, N6 | 254 |
| 2 | N2 (67) | N5 (69) | N1 (63) | N3 (55) | N4, N6 | 254 |
| 3 | N4 (67) | N5 (69) | N1 (63) | N3 (55) | N2, N6 | 254 |

N5 no peito e N3 no livre entram em todas. Qualquer linha da tabela é gabarito; o Húngaro devolve uma delas conforme o desempate dos zeros.

**Redução.** Dummy faz o mínimo de cada linha ser 0. Mínimos das quatro colunas reais: 65, 69, 63, 55.

```
0 4 0 2  0 0
2 1 2 3  0 0
3 3 6 0  0 0
2 6 7 4  0 0
6 0 12 2 0 0
4 2 3 4  0 0
```

A cobertura e a operação de viabilização dependem de quais zeros dummy se marcam; o custo original das três soluções acima é o invariante.

---

## `gp-p3-23-01-q3` — Prova m ≤ 3n − 6

**Hipóteses do enunciado:** G simples, conexo, planar, m > 1.

**Cadeia.**

1. Simples + m > 1 ⇒ n ≥ 3 (com 2 vértices, simples implica m ≤ 1).
2. Tomar um desenho plano. Euler: n − m + f = 2, logo f = m − n + 2.
3. Simples ⇒ toda face tem grau ≥ 3. Relação das mãos: 2m = Σ deg(faces) ≥ 3f, portanto f ≤ 2m/3.
4. m − n + 2 ≤ 2m/3 ⇒ 2 − n ≤ −m/3 ⇒ m ≤ 3n − 6.

Igualdade em triangulações maximais (n ≥ 3).

---

## `gp-p3-23-01-q4` — χ do cubo

**Resposta: χ(G) = 2.**

**Cadeia.** G é o cubo Q3 (3-regular, 8 vértices, 12 arestas), desenhado sem cruzamentos. Toda face é C4; não há ciclo ímpar ⇒ **bipartido** ⇒ χ = 2 (há arestas, logo não é 1-colorível).

Partição: {a, d, f, g} cor 1; {b, c, e, h} cor 2. Cada aresta do desenho liga as duas partes.

ω(G) = 2 (só K2), compatível com χ = 2.

---

## `gp-p3-23-02-q2` — Húngaro operadores 5×3

Duas colunas dummy de zeros. **Ótimo único, custo 90:**

- Operador 1 → Máquina 3 (35)
- Operador 4 → Máquina 1 (30)
- Operador 5 → Máquina 2 (25)
- Operadores 2 e 3 não alocados

**Cadeia.** Após reduzir colunas (mins 30, 25, 30, 0, 0):

```
20 19  5  0 0
 3 45 15  0 0
18 50 20  0 0
 0 10 40  0 0
40  0  0  0 0
```

Cobertura < 5; α = 5 em (1,3). Após viabilização há zeros independentes (4,1), (1,3), (5,2) nas colunas reais. Enumeração C(5,3)·3! confirma unicidade.

---

## `gp-p3-23-02-q3` — Faces, n=32, grau 5

**Resposta: 50 faces**, no grafo conexo plano.

**Cadeia.** Hipótese extra (não escrita, mas necessária para Euler = 2): o grafo é **conexo**. Mãos: 2m = 32×5 = 160 ⇒ m = 80. Euler: 32 − 80 + f = 2 ⇒ f = 50.

Checagens: 2m = 160 ≥ 3f = 150 (faces ≥ 3); m = 80 ≤ 3·32 − 6 = 90. Grafo 5-regular planar com 32 vértices é realizável (icosaedro tem 12 vértices; 32 = 4-simplex truncado etc.); a questão só pede f.

Se o grafo não for conexo, Euler vira n − m + f = 1 + c e f muda. Documentado em ambiguidades; a leitura de prova é a conexa.

---

## `gp-p3-23-02-q4` — Transporte

Balanceado: oferta 320 = demanda 320.

**Ótimo único, custo 11560:**

| | D1 | D2 | D3 | oferta |
|---|---|---|---|---|
| O1 | 0 | 10 | 70 | 80 |
| O2 | 100 | 0 | 0 | 100 |
| O3 | 40 | 0 | 0 | 40 |
| O4 | 10 | 90 | 0 | 100 |
| demanda | 150 | 100 | 70 | |

10×44 + 70×35 + 100×33 + 40×48 + 10×30 + 90×35 = 11560.

**Cadeia (slides: noroeste + custos relativos).**

Noroeste inicial:

```
80   .   .
70  30   .
 .  40   .
 .  30  70     custo 17360
```

Ciclos de custo negativo no residual (equivalente a entrar variável com ĉ < 0) até não restar ĉ < 0. Custos reduzidos na base ótima são todos > 0 nas não-básicas ⇒ **solução única**. Sequência verificada (custo a cada ciclo): 17360 → 15560 → 13160 → 12350 → 11670 → **11560**.

---

## `gp-p3-23-02-q5` — Conjuntos especiais

O enunciado pede **maximal/minimal**, não máximo/mínimo. Qualquer conjunto com a propriedade de extensão/redução serve. Abaixo um exemplo canônico **e** um que não é ótimo, para não treinar o erro da issue #16.

Grafo conferido: 8 vértices {a,b,c,d,e,f,g,i}, 16 arestas (sem h). ω = 3, α = 3, cobertura mínima 5, dominação mínima 2.

| Item | Pedido | Exemplo canônico | Também válido (não ótimo) |
|---|---|---|---|
| a | independente **maximal** | {a, e, f} (é máximo, α=3) | {b, f} maximal de tamanho 2 |
| b | dominante **minimal** | {d, i} (é mínimo) | {a, e, f} minimal de tamanho 3 |
| c | cobertura **minimal** | {b, c, d, g, i} (é mínima; complemento de {a,e,f}) | outras minimais maiores existem |
| d | clique **maximal** | {a, c, d} (é máximo, triângulo) | todo triângulo da figura é maximal; não há K4 |

**Definições usadas.** Independente: sem aresta interna; maximal: não se pode acrescentar vértice. Dominante: todo vértice está no conjunto ou tem vizinho nele; minimal: nenhum subconjunto próprio é dominante. Cobertura: toda aresta toca o conjunto; minimal: analogamente. Clique: subgrafo completo; maximal: não se pode acrescentar.

{b, f} é independente maximal porque a, c, d, e, g, i todos tocam {b,f} — mostra que “maximal” não é “o maior”.
