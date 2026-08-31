# Grafos R3 — fatia Prova 3

Corpus canônico das quatro 3ªs Avaliações (PUC Minas, Teoria dos Grafos e Computabilidade). Alimenta a issue #16 (18 exercícios interativos). **Não** é implementação Explainer: só fonte, inventário, transcrição, gabarito e fixtures.

## Origem

PDFs copiados de `Grafos/Exercicios/Exercicios para Prova 3/` (repo Grafos, não alterado):

| Prova | Arquivo | Páginas | Questões | Pontos |
|---|---|---|---|---|
| 2022-1 CC/ES | `originais/tgc-cc-es-prova3-22-01.pdf` | 2 | 4 | 20 |
| 2022-2 CC | `originais/tgc-cc-prova3-22-02.pdf` | 1 | 5 | 20 |
| 2023-1 CC | `originais/tgc-cc-prova3-23-01.pdf` | 2 | 4 | 20 |
| 2023-2 CC | `originais/tgc-cc-prova3-23-02.pdf` | 2 | 5 | 20 |

Total: **7 páginas, 18 questões**. Cabeçalho PDF às vezes diz “1ª AVALIAÇÃO”; o texto da página diz “3ª AVALIAÇÃO - 20 pontos”. Vale o texto visível.

## Como verificar

Cada página foi renderizada com Poppler (`pdftoppm -png -r 200`) e o texto extraído com `pdftotext -layout`. Figuras são JPEGs embutidos extraídos com `pdfimages`. Grafos, matrizes e tabelas foram conferidos contra o PNG da página, não só contra o texto.

```
pdftoppm -png -r 200 originais/<arquivo>.pdf render/<stem>
pdftotext -layout originais/<arquivo>.pdf texto/<stem>.txt
pdfimages -png originais/<arquivo>.pdf figuras/tmp
```

## Índice desta pasta

| Arquivo | Função |
|---|---|
| `inventario.md` | Página a página: questão, figuras, tabelas, fórmulas, legibilidade |
| `transcricao.md` | Enunciado integral de cada questão/subitem |
| `gabarito.md` | Resposta final + cadeia verificável |
| `esquema-ids.md` | `gp-*` e `gr-*` tentativos |
| `matriz-conceitos.md` | Prova → questão → conceitos |
| `ambiguidades.md` | Hipóteses e não-unicidade; nada completado em silêncio |
| `checklist.md` | Cobertura das 18 questões e 7 páginas |
| `originais/` | PDFs intactos |
| `render/` | PNG de cada página |
| `figuras/` | Grafos e mapa extraídos |
| `fixtures/` | JSON conferido (emparelhamentos, matrizes, dual, conjuntos) |
| `texto/` | Extração textual (não usar como verdade se divergir do PNG) |

## IDs das 18 questões

- `gp-p3-22-01-q1` … `q4`
- `gp-p3-22-02-q1` … `q5`
- `gp-p3-23-01-q1` … `q4`
- `gp-p3-23-02-q1` … `q5`

A figura de Berge de 23-01 Q1 e 23-02 Q1 é **o mesmo JPEG** (MD5 `84cbac0c…`).
