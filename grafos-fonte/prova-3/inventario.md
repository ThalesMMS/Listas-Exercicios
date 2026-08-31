# Inventário página a página — Prova 3

Legenda de legibilidade: **ok** = texto e figura nítidos no PNG 200 dpi; **atenção** = conferir figura extraída, não o `pdftotext`.

## Prova 2022-1 CC/ES — `tgc-cc-es-prova3-22-01.pdf`

Páginas no PDF: 2. Render: `render/tgc-cc-es-prova3-22-01-1.png`, `...-2.png`. Título visível: “3ª AVALIAÇÃO - 20 pontos”. Metadata do PDF diz “1ª AVALIAÇÃO” (irrelevante).

### Página 1 — questões 1, 2, 3 (13 pts)

| Campo | Conteúdo |
|---|---|
| Questões | Q1 (4 pts), Q2 (5 pts, itens a–e), Q3 (4 pts) |
| Figuras | Q1 DAG A–F (JPEG 263×244); Q2 matching 1–6 (JPEG 380×148); Q3 planar a–j (JPEG 373×197) |
| Tabelas | Nenhuma |
| Fórmulas | M = {{2,3},{4,6}}; G/B, M/B |
| Legibilidade | **ok**. Setas do DAG nítidas. Matching sem arestas cruzadas. Planar: K2,3 à esquerda + árvore à direita. |
| Arquivos | `figuras/p3-22-01-q1-kahn.png`, `...-q2-matching.png`, `...-q3-planar.png` |

### Página 2 — questão 4 (7 pts)

| Campo | Conteúdo |
|---|---|
| Questões | Q4 a–b (4+3 = 7 pts) |
| Figuras | Nenhuma |
| Tabelas | 8 disciplinas × 16 alunos, X de matrícula |
| Fórmulas | Nenhuma |
| Legibilidade | **ok**. Linhas zebradas. `pdftotext` desalinha os X; a transcrição veio do PNG. |
| Fixture | `fixtures/p3-22-01-q4-horarios.json` |

## Prova 2022-2 CC — `tgc-cc-prova3-22-02.pdf`

Páginas: 1. Render: `render/tgc-cc-prova3-22-02-1.png`. Cinco questões, 4 pts cada.

### Página 1 — questões 1–5

| Q | Tipo | Figuras / tabelas | Legibilidade |
|---|---|---|---|
| 1 | Blossom, itens a–c | Grafo 1–8 (JPEG 407×239). M = {{1,3},{6,7},{4,8}} | **ok**. C5 visível à direita; folhas 2 e 5. |
| 2 | Húngaro 4×4 | Tabela setup máquinas×tarefas | **ok**. Números inteiros alinhados. |
| 3 | Faces n=4 m=6 | Nenhuma | **ok** |
| 4 | Dual do Brasil | Mapa político B/W sem rótulos (JPEG 496×481) | **ok** o contorno; estados sem nomes — ver ambiguidades. |
| 5 | Algoritmo de clique maximal | Nenhuma (exemplo é do aluno) | **ok** |

Figura Q1: `figuras/p3-22-02-q1-blossom.png`. Mapa: `figuras/p3-22-02-q4-mapa-brasil.png`.

## Prova 2023-1 CC — `tgc-cc-prova3-23-01.pdf`

Páginas: 2. Q1–Q3 na p. 1 (5 pts cada); Q4 na p. 2 (5 pts).

### Página 1 — questões 1–3

| Q | Tipo | Figuras / tabelas | Legibilidade |
|---|---|---|---|
| 1 | Berge, M=∅ | Árvore 1–8 (JPEG 407×239), **idêntica** à 23-02 Q1 | **ok**. Sem aresta {7,8} (isso distingue da 22-02 Q1). |
| 2 | Húngaro 6×4 nadadores | Tabela tempos (s) | **ok** |
| 3 | Prova m ≤ 3n−6 | Fórmula `m ≤ 3n – 6`, `m > 1` | **ok**. Grafo “simples conexo e planar” no enunciado. |

### Página 2 — questão 4

| Campo | Conteúdo |
|---|---|
| Figura | Cubo Q3 em desenho planar: quadrados a–b–d–c e e–f–h–g + raios a–e, b–f, c–g, d–h |
| Legibilidade | **ok** |
| Arquivo | `figuras/p3-23-01-q4-cubo.png` |

## Prova 2023-2 CC — `tgc-cc-prova3-23-02.pdf`

Páginas: 2. Q1–Q4 na p. 1 (4 pts cada); Q5 na p. 2 (4 pts).

### Página 1 — questões 1–4

| Q | Tipo | Figuras / tabelas | Legibilidade |
|---|---|---|---|
| 1 | Berge, M=∅ | Mesmo JPEG que 23-01 Q1 (MD5 `84cbac0c…`) | **ok** |
| 2 | Húngaro 5×3 operadores | Tabela minutos | **ok**. Matriz retangular. |
| 3 | Faces, n=32, regular de grau 5 | Nenhuma | **ok** |
| 4 | Transporte 4 ofertas × 3 demandas | Quadro de restrições + ofertas/demandas | **ok**. Soma 320=320. |

### Página 2 — questão 5

| Campo | Conteúdo |
|---|---|
| Figura | Grafo a–g, i (sem **h**). JPEG 368×272 |
| Subitens | a independente maximal; b dominante minimal; c cobertura minimal; d clique maximal |
| Legibilidade | **ok**. Aresta b–i pela base. |
| Arquivo | `figuras/p3-23-02-q5-especiais.png` |

## Páginas sem questão?

Nenhuma. As 7 páginas têm enunciado ou continuação de questão. Não há folha só de cabeçalho, rasura ou anexo extra.

## Contagem

| Prova | Páginas | Questões | Subitens |
|---|---|---|---|
| 22-01 | 2 | 4 | Q2 a–e, Q4 a–b |
| 22-02 | 1 | 5 | Q1 a–c |
| 23-01 | 2 | 4 | — |
| 23-02 | 2 | 5 | Q5 a–d |
| **Total** | **7** | **18** | |

Logos PUC (img-000, 170×161) repetem nos quatro PDFs e **não** são conteúdo de questão.
