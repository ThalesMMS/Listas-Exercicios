# AGENTS.md — Instruções para agentes de IA neste projeto

Este projeto é um conjunto de páginas didáticas interativas no estilo Explainer: listas de exercícios, guias e sessões didáticas com passos, canvas/diagramas e explicação lateral.

## Regra operacional principal

Crie ou modifique conteúdo preservando o estilo existente: **PT-BR, página estática, JS puro, visual rico, progressão passo a passo e explicação didática curta por passo**.

## Restrições técnicas obrigatórias

- Use apenas HTML, CSS, JavaScript puro e SVG/canvas local.
- Não use dependências externas, chamadas de API externas, `fetch`, bundlers, frameworks ou módulos ES.
- Cada arquivo JS novo deve ser uma IIFE que estende um namespace global (`window.EX`, `window.EX.TP5`, `window.EX.GuiaC`, etc.).
- A aplicação deve funcionar via `file://`.
- Registre todo arquivo novo em `js/manifest.js`, na ordem correta.
- Não edite HTML estrutural para personalização simples: use `js/config.js` quando existir.
- Componentes visuais devem ser funções puras de desenho/builder: recebem `host`, `svg` ou `plane`, desenham, e não guardam estado global.
- Todo texto vindo de dados deve ser escapado com `EX.util.escapeHtml`. Use `{ html: "..." }` apenas para HTML autoral e confiável.

## Contrato de autoria

Conteúdo moderno usa `EX.registry.add({ ... })`:

```js
EX.registry.add({
  id: "slug-unico",
  num: "01",
  subject: "Compiladores",
  section: "Análise Semântica",
  title: "Título curto e específico",
  type: "conceitual", // ou "computacional"
  tags: ["escopo", "tipos"],
  hubDesc: "Resumo curto para o card do hub.",
  statement: "Enunciado ou objetivo didático em HTML.",
  parts: [
    { label: "Resolução", build: function (ctx) { return steps; } }
  ],
});
```

Cada `build(ctx)` retorna `Step[]`:

```js
{
  title: "Título do passo",
  body: "<p>Explicação curta do que mudou e por quê.</p>",
  visual: { type: "dom" | "svg" | "plane" | "none", draw: function (...) {} }
}
```

## Regra didática

- Um passo deve ensinar **uma ideia**.
- O texto lateral deve explicar o **porquê**, não apenas descrever o desenho.
- O visual deve carregar a intuição: árvore, tabela, fita, frame, heap, grafo, proof tree, layout ou trace.
- Use revelação progressiva; evite pular direto para a resposta.
- Termine sequências longas com um passo de síntese, resposta compacta ou checklist.

## Regra específica para questões

Em questões, o enunciado deve ficar **completamente visível sempre** na seção `statement` do registro da questão. Mesmo que a resolução tenha muitos passos, o aluno não deve precisar voltar e avançar para reler o enunciado. O enunciado é um elemento extra, fixo no topo da página, e **não substitui** o canvas/visual didático do passo.

Quando o enunciado for longo:

- mantenha-o completo no `statement`;
- use HTML simples (`<p>`, `<ol>`, `<ul>`, `<code>`, tabela curta se necessário);
- não esconda premissas importantes dentro de passos posteriores;
- não use o primeiro passo apenas como “enunciado”. O primeiro passo já deve começar a resolver, organizar ou interpretar.

## Estilo visual

- Ver `DESIGN.md`.
- Use variáveis de tema: `var(--accent)`, `var(--green)`, `var(--yellow)`, `var(--red)`, etc.
- No canvas, use `EX.CartesianPlane.COLORS`.
- Não fixe cores em hex dentro de novos visuais, exceto quando estiver alterando o tema central deliberadamente.
- Mantenha layouts estáveis entre passos. Em animações por revelação, use o mesmo modelo e mude apenas `active`, `shown`, `highlight`, `marked`, etc.
- Declare `bounds` em cada visual `plane` e `view` em cada visual `svg` quando o enquadramento importar.
- Prefira componentes existentes: `EX.Content.*`, `EX.Walkthrough.*`, `EX.Slides.*`, `EX.Compilers.*`, `EX.TP5.*`, `EX.GuiaC.*`.

## Fluxo recomendado para criar conteúdo

1. Identifique o tipo: sessão, lista, guia, questão ou tópico.
2. Leia o material-fonte e extraia invariantes, exemplos, armadilhas e resposta final.
3. Esboce a sequência didática em 5–14 passos (12 é o alvo; passe disso só em tópico pesado, e nunca por acumular passo redundante).
4. Escolha uma superfície visual por passo: `dom`, `svg`, `plane` ou `none`.
5. Implemente usando helpers existentes antes de criar novos componentes.
6. Registre no manifesto.
7. Abra `index.html` ou `question.html?q=<id>` e teste navegação, tema claro/escuro, responsividade e console.

## Fluxo para modificar conteúdo existente

- Preserve `id` quando houver links existentes.
- Não remova passos que sustentam raciocínio sem substituir por alternativa equivalente.
- Se mudar uma explicação, garanta que o visual correspondente continue coerente.
- Se adicionar arquivo novo, registre em `js/manifest.js`.
- Se ajustar helper compartilhado, verifique todos os usos relacionados.

## Entrega e revisão

Antes de entregar alterações significativas:

- confira se a página abre via `file://`;
- percorra todos os passos com `←`, `→`, `espaço` e `Home`;
- teste tema claro e escuro;
- veja se há erros no console;
- confirme que não há dependências externas;
- confirme que enunciados de questões permanecem integralmente visíveis no topo;
- confirme que o último passo entrega síntese, resposta ou checklist.

## Respostas no chat

- Responda em Markdown simples.
- Ao citar trechos de código armazenados como strings HTML, explique o conteúdo renderizado em Markdown, não cole concatenações brutas de JS.
- Ao apresentar snippets, mantenha-os legíveis e executáveis.

If you are on branch main, do not create new branches.

When answering questions in the chat:

- Write the response as plain Markdown that the IDE chat can render.
- Use Markdown formatting: `**bold**`, `*italic*`, `` `inline code` ``, and fenced code blocks for actual code.
- Do **not** paste raw JavaScript string concatenations (e.g., `"<b>..." + "..."`) as part of the explanation text.
- When quoting text that is stored as HTML inside JS strings, extract the rendered text and present it in Markdown instead.
- Use file citations (`@/path/to/file.ext:line`) for references, but keep the code block content readable and runnable. Do not include the surrounding quotes or `+` operators unless the snippet is meant to show the actual source string literal.
- Avoid relying on HTML tags in the chat; they may not render as expected.
