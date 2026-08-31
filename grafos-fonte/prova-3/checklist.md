# Checklist de cobertura — Prova 3

## Páginas (7/7)

Cada página tem PDF original + PNG + linha no `inventario.md`.

| # | Arquivo | Página PDF | PNG | Inventário |
|---|---|---|---|---|
| 1 | tgc-cc-es-prova3-22-01.pdf | 1 | render/tgc-cc-es-prova3-22-01-1.png | sim |
| 2 | tgc-cc-es-prova3-22-01.pdf | 2 | render/tgc-cc-es-prova3-22-01-2.png | sim |
| 3 | tgc-cc-prova3-22-02.pdf | 1 | render/tgc-cc-prova3-22-02-1.png | sim |
| 4 | tgc-cc-prova3-23-01.pdf | 1 | render/tgc-cc-prova3-23-01-1.png | sim |
| 5 | tgc-cc-prova3-23-01.pdf | 2 | render/tgc-cc-prova3-23-01-2.png | sim |
| 6 | tgc-cc-prova3-23-02.pdf | 1 | render/tgc-cc-prova3-23-02-1.png | sim |
| 7 | tgc-cc-prova3-23-02.pdf | 2 | render/tgc-cc-prova3-23-02-2.png | sim |

`pdfinfo`: 2 + 1 + 2 + 2 = 7. Nenhuma página fora.

## Questões (18/18)

Enunciado em `transcricao.md`, resposta em `gabarito.md`, conceitos em `matriz-conceitos.md`.

| # | ID | Página | Transcrição | Gabarito | Fixture / figura |
|---|---|---|---|---|---|
| 1 | gp-p3-22-01-q1 | 22-01 p.1 | sim | Kahn B,A,E,F,C,D | fixtures/p3-22-01-q1-kahn.json |
| 2 | gp-p3-22-01-q2 | 22-01 p.1 | a–e | blossom {3,4,6} | fixtures/p3-22-01-q2-matching.json |
| 3 | gp-p3-22-01-q3 | 22-01 p.1 | sim | planar, 3 faces | fixtures/p3-22-01-q3-planar.json |
| 4 | gp-p3-22-01-q4 | 22-01 p.2 | a–b | χ=2 | fixtures/p3-22-01-q4-horarios.json |
| 5 | gp-p3-22-02-q1 | 22-02 p.1 | a–c | blossom C5 | fixtures/p3-22-02-q1-blossom.json |
| 6 | gp-p3-22-02-q2 | 22-02 p.1 | sim | custo 15 | fixtures/p3-22-02-q2-hungaro.json |
| 7 | gp-p3-22-02-q3 | 22-02 p.1 | sim | 4 faces | Euler (sem figura) |
| 8 | gp-p3-22-02-q4 | 22-02 p.1 | sim | 4 cores | figuras/p3-22-02-q4-mapa-brasil.png |
| 9 | gp-p3-22-02-q5 | 22-02 p.1 | sim | algoritmo + exemplo autoral | — |
| 10 | gp-p3-23-01-q1 | 23-01 p.1 | sim | ν=3, Berge | fixtures/p3-23-01-q1-berge.json |
| 11 | gp-p3-23-01-q2 | 23-01 p.1 | sim | 254, 3 ótimos | fixtures/p3-23-01-q2-hungaro.json |
| 12 | gp-p3-23-01-q3 | 23-01 p.1 | sim | prova m≤3n−6 | — |
| 13 | gp-p3-23-01-q4 | 23-01 p.2 | sim | χ=2 | fixtures/p3-23-01-q4-cubo.json |
| 14 | gp-p3-23-02-q1 | 23-02 p.1 | sim | igual a 23-01-q1 | mesma figura |
| 15 | gp-p3-23-02-q2 | 23-02 p.1 | sim | custo 90 | fixtures/p3-23-02-q2-hungaro.json |
| 16 | gp-p3-23-02-q3 | 23-02 p.1 | sim | 50 faces | — |
| 17 | gp-p3-23-02-q4 | 23-02 p.1 | sim | custo 11560 | fixtures/p3-23-02-q4-transporte.json |
| 18 | gp-p3-23-02-q5 | 23-02 p.2 | a–d | conjuntos maximais/minimais | fixtures/p3-23-02-q5-especiais.json |

Contagem da issue #16: 4+5+4+5 = 18. Nenhuma questão de Prova 1, Prova 2 ou outro PDF.

## Figuras extraídas (9 de conteúdo + logos descartados)

| Figura | Questão |
|---|---|
| figuras/p3-22-01-q1-kahn.png | q1 |
| figuras/p3-22-01-q2-matching.png | q2 |
| figuras/p3-22-01-q3-planar.png | q3 |
| figuras/p3-22-02-q1-blossom.png | q1 |
| figuras/p3-22-02-q4-mapa-brasil.png | q4 |
| figuras/p3-23-01-q1-berge.png | q1 (23-01) |
| figuras/p3-23-01-q4-cubo.png | q4 |
| figuras/p3-23-02-q1-berge.png | q1 (23-02), MD5 = 23-01 q1 |
| figuras/p3-23-02-q5-especiais.png | q5 |

## Fora de escopo (não tocado)

Guia-de-Grafos, Grafos-Provas, prova-1, prova-2, portal, testes de UI, repo Grafos.

## Verificação Poppler

- `pdfinfo` páginas: 2, 1, 2, 2.
- `pdftoppm -png -r 200` gerou os 7 PNG.
- `pdftotext -layout` em `texto/`.
- `pdfimages -list` / `-png` para os JPEGs de grafo.
