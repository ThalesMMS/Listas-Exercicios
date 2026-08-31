# Prova 2 — corpus canônico (Grafos R3)

Inventário, transcrição integral e gabarito verificável das **quatro** edições da 2ª Avaliação de Teoria dos Grafos (PUC Minas, Prof. Zenilton). Alimenta a issue #15.

**Escopo desta fatia:** somente `grafos-fonte/prova-2/`. Não há implementação Explainer aqui.

## Cobertura

| Edição | Arquivo original | Páginas | Questões | IDs |
| --- | --- | ---: | ---: | --- |
| 2022/1 CC+ES | `originais/tgc-cc-es-prova2-22-01.pdf` | 4 | 4 | `gp-p2-22-01-q1` … `q4` |
| 2022/2 CC | `originais/tgc-cc-prova2-22-02.pdf` | 1 | 5 | `gp-p2-22-02-q1` … `q5` |
| 2023/1 CC | `originais/tgc-cc-prova2-23-01.pdf` | 1 | 5 | `gp-p2-23-01-q1` … `q5` |
| 2023/2 CC | `originais/tgc-cc-prova2-23-02.pdf` | 2 | 4 | `gp-p2-23-02-q1` … `q4` |
| **Total** | | **8** | **18** | |

Cada questão vive em `questoes/<id>.md` (enunciado + resposta + raciocínio). Grafos, redes e matrizes vivem em `fixtures/*.json`, conferidos contra `paginas/*.png` (página inteira, 200 dpi) e `figuras/*.png` (imagem embutida extraída com `pdfimages`).

## Como a evidência foi produzida

1. Cópias dos PDFs de `/Volumes/ExternalSSD/GitHub/Grafos/Exercicios/Exercicios para Prova 2/` (o repositório Grafos **não** foi alterado).
2. `pdftoppm -png -r 200` → `paginas/`.
3. `pdftotext -layout` → conferência textual; **não** usado como fonte de pesos/setas.
4. `pdfimages -png` → `figuras/` (os desenhos reais, sem caixas de texto do Word).
5. Inspeção visual página a página e das figuras isoladas. Recortes intermediários foram descartados.
6. Algoritmos (Kruskal, Floyd-Warshall, Bellman-Ford, Edmonds-Karp, Kahn) executados sobre os fixtures.

Página inteira em PNG **não** substitui o fixture: pesos, capacidades e índices estão em JSON.

## Arquivos

| Caminho | Função |
| --- | --- |
| `esquema-ids.md` | Contrato `gp-*` / `gr-*` tentativo |
| `inventario.md` | Página a página |
| `matriz-conceitos.md` | prova → questão → conceitos |
| `ambiguidades.md` | Lacunas, hipóteses, o que bloqueia |
| `checklist.md` | 18 registros, 8 páginas |
| `originais/` | PDFs intactos |
| `paginas/` | Render Poppler 200 dpi |
| `figuras/` | Grafos extraídos |
| `fixtures/` | JSON estrutural |
| `questoes/` | Transcrição + gabarito |

## Reuso entre edições

- Grafo AGM A–G de 2022/1 Q1 **é o mesmo** G1 de 2023/1.
- Rede s-t de 2022/1 Q3 **é a mesma** G3 de 2023/1.
- G2 de 2023/1 **é a mesma** matriz D de 2023/2 Q2 (vértices 1–7).
