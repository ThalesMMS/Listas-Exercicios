# Grafos — Provas

Resoluções interativas das questões de prova de Teoria dos Grafos, agrupadas por
avaliação. Cópia independente do Explainer: JS puro, sem build, abre em `file://`.

## Como abrir

1. Pelo portal raiz: card **Grafos — Provas** em `../index.html`
2. Duplo clique em `index.html`, ou
3. `question.html?q=gp-p1-22-01-q1` (exemplo de questão de prova)

Navegação: `←` / `→` / espaço / `Home`. Tema claro/escuro no botão flutuante.
Voltar ao portal: o link do hub aponta para `../index.html`.

Nas páginas de questão, o bloco “Ver mais:” liga o enunciado a um conceito do
[Guia de Grafos](../Guia-de-Grafos/) quando `shared/related-guides.js` encontra
correspondência. Não invente provas: só há cards para avaliações inventariadas.

## Autoria

Contrato de IDs (`gp-<prova>-q<n>`), seções, namespaces e manifesto:
[`AUTHORING.md`](AUTHORING.md). O kit visual `EX.Grafos` (R2) é uma cópia
independente da API do guia; não há import cruzado de scripts da outra coleção.

## Testes

Na raiz do repositório, sem dependências externas:

```bash
node tests/grafos-r8.test.mjs
node --test tests/*.test.mjs
```
