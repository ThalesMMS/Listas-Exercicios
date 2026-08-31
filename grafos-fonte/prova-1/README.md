# Grafos — corpus canônico da Prova 1

Fatia R3 da issue #4: quatro edições da 1ª avaliação (20 questões). Este diretório é fonte editorial, não a página Explainer.

## Esquema de IDs (contrato R1)

Questões:

```
gp-p1-<aa>-<ss>-q<n>
```

- `p1` = Prova 1
- `<aa>` = ano com dois dígitos (`22`, `23`)
- `<ss>` = semestre (`01`, `02`)
- `q<n>` = número da questão no PDF (`1`–`5`)

Subitens usam o sufixo da letra do enunciado: `gp-p1-22-01-q1a`.

| Arquivo original | ID da prova | Público no cabeçalho |
| --- | --- | --- |
| `originais/tgc-cc-es-prova1-22-01.pdf` | `p1-22-01` | CC / Eng. de Software |
| `originais/tgc-cc-prova1-22-02.pdf` | `p1-22-02` | Ciência da Computação |
| `originais/tgc-cc-prova1-23-01.pdf` | `p1-23-01` | Ciência da Computação |
| `originais/tgc-cc-prova1-23-02.pdf` | `p1-23-02` | Ciência da Computação |

O arquivo `22-01` traz `es` no nome porque o cabeçalho cita CC e ES; o ID estável ignora esse sufixo e usa só ano-semestre.

Conceitos tentativos (`gr-*`) estão em `matriz-conceitos.md`. São propostas para a issue #14; ainda não há Guia-de-Grafos nesta branch.

## Como reproduzir a conferência visual

Dependência: Poppler (`pdftotext`, `pdftoppm`, `pdfimages`, `pdfinfo`).

```bash
cd grafos-fonte/prova-1
pdfinfo originais/tgc-cc-es-prova1-22-01.pdf   # deve dizer Pages: 2
pdftotext -layout originais/tgc-cc-es-prova1-22-01.pdf -
pdftoppm -png -r 200 originais/tgc-cc-es-prova1-22-01.pdf /tmp/p1-22-01
pdfimages -png originais/tgc-cc-es-prova1-22-01.pdf /tmp/p1-22-01-img
```

- Páginas inteiras usadas nesta fatia: `conferencia/<arquivo>-<pagina>.png` (200 dpi).
- Fixtures de grafo: `figuras/` (imagens embutidas extraídas do PDF). Recorte de página **não** substitui o fixture.
- Extração textual auxiliar: `texto/` (`pdftotext -layout`). Grafos, setas e pesos **não** vêm do texto.

SHA-256 dos originais (bytes idênticos aos de `Grafos/Exercicios/Exercicios para Prova 1/`):

```
29750a6d0b972cb1c9ca95775a1c8280f097d2ad70735fe364684162f35ba72f  tgc-cc-es-prova1-22-01.pdf
8d691d4f5faf3d8178d7df33b51a5345d1d6d63f2abdba513a9b4565e2e08469  tgc-cc-prova1-22-02.pdf
5d73fe298d2e464feeaae74b05a771025bb4484fa3b37bc8a3bb5c1d9cb3db94  tgc-cc-prova1-23-01.pdf
c06d4fbed26906275fe44e68f6c4e57fb871c0a0ff5a58c06f79356dd6aae741  tgc-cc-prova1-23-02.pdf
```

## Conteúdo

| Arquivo | Função |
| --- | --- |
| `inventario.md` | Página a página: questão, subitens, figuras, tabelas, fórmulas, legibilidade |
| `gabaritos/p1-22-01.md` … `p1-23-02.md` | Enunciado integral, redesenho de figura, resposta, raciocínio |
| `cobertura.md` | Checklist das 20 questões |
| `matriz-conceitos.md` | prova → questão → `gr-*` |

## Convenções do curso usadas no gabarito

Tomadas dos slides em `Grafos/Slides/` (apoio; não substituem o enunciado):

- Grafo simples não direcionado com `n` vértices e `k` componentes: `n − k ≤ \|E\| ≤ C(n − k + 1, 2)`.
- Dígrafo conexo = grafo subjacente conexo = simplesmente conexo (S-conexo). Semifortemente conexo: para todo par, pelo menos um alcança o outro. Fortemente conexo: alcançabilidade mútua.
- Fecho transitivo direto `Γ⁺(v)` inclui `v`. Fecho inverso `Γ⁻(v)` inclui `v`.
- Base: `B` sem caminhos entre seus elementos, e todo vértice fora de `B` é alcançável a partir de algum vértice de `B`. Antibase: dual com fecho inverso. Base unitária = raiz; antibase unitária = antirraiz.
- Kosaraju: DFS em `G` salvando TT; reverso `G_R`; DFS em `G_R` em TT decrescente; cada árvore é um CFC.
- Semi-euleriano (slides): possui trajeto euleriano; todo euleriano é semi-euleriano. Equivale a conexo com 0 ou 2 vértices de grau ímpar.
- Semi-hamiltoniano: possui caminho hamiltoniano. Dirac / Ore / Bondy–Chvátal são condições suficientes (fecho hamiltoniano).
- Matriz de incidência dirigida nesta prova: `−1` na origem, `+1` no destino.

## Ambiguidade

Trecho ilegível ou figura com seta duvidosa **não** é completado em silêncio. Fica marcado como `AMBIGUIDADE` ou `HIPÓTESE` na questão afetada. As demais seguem.
