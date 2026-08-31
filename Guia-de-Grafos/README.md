# Guia de Grafos

Revisão conceitual interativa de Teoria dos Grafos, pensada para provas. Cópia
independente do Explainer: JS puro, sem build, abre em `file://`.

## Como abrir

1. Pelo portal raiz: card **Guia de Grafos** em `../index.html`
2. Duplo clique em `index.html`, ou
3. `question.html?q=gr-definicao` (exemplo de conceito)

Navegação: `←` / `→` / espaço / `Home`. Tema claro/escuro no botão flutuante.
Voltar ao portal: o link do hub aponta para `../index.html`.

As questões em [Grafos-Provas](../Grafos-Provas/) apontam para estes conceitos
quando há correspondência no corpus.

## Autoria

Contrato de IDs (`gr-*`), seções, namespaces e manifesto: [`AUTHORING.md`](AUTHORING.md).
O kit visual `EX.Grafos` (R2) desenha grafos, painéis de algoritmo e redes residuais.

## Testes

Na raiz do repositório, sem dependências externas:

```bash
node tests/grafos-r8.test.mjs
node --test tests/*.test.mjs
```
