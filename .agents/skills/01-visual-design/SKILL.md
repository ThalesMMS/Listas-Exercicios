---
name: explainer-visual-design
description: Use esta skill para desenhar ou revisar canvas, SVG e DOM visualmente ricos no estilo do projeto, preservando tema claro/escuro e progressão didática.
---

# Explainer Visual Design Skill

Use esta skill quando precisar criar visuais para passos didáticos.

## Objetivo

Criar visuais que ensinem por construção progressiva: tabelas, grafos, árvores, frames, heaps, proof trees, fitas, layouts de objeto, código realçado, diagramas UML e planos cartesianos.

## Escolha da superfície

### Use `dom` quando o foco for texto estruturado

- blocos de código;
- tabelas de trace;
- gramáticas;
- fórmulas;
- alternativas;
- callouts;
- checklists.

Preferir `EX.Content.code`, `EX.Content.table`, `EX.Content.callout`, `C.domStep`, `C.codeStep`, `C.tableStep`, `T.domStep`.

### Use `svg` quando o foco for estrutura

- árvore de herança;
- grafo de fluxo;
- autômato;
- heap linear;
- registro de ativação;
- dispatch table;
- proof tree;
- fluxograma.

Declare `view` quando o tamanho importar.

### Use `plane` quando o foco for geometria/grade

- pontos, pixels, janelas, linhas, polígonos;
- rasterização;
- vetores;
- transformações geométricas.

Declare `bounds` por passo.

## Regras de cor

Nunca fixe hex em diagramas novos. Use tokens.

SVG/DOM:

```js
fill: "var(--bg-soft)"
stroke: "var(--accent)"
color: "var(--ink-dim)"
```

Canvas:

```js
var COL = EX.CartesianPlane.COLORS;
plane.point(2, 3, { color: COL.accent, label: "P" });
```

Semântica visual:

- `accent`: foco principal.
- `green`: correto, aceito, resposta.
- `yellow`: item ativo ou passo atual.
- `orange`: transição ou alerta.
- `red`: erro ou rejeição.
- `muted`: contexto não ativo.

## Animação por revelação

Mantenha o layout estável. Não reposicione nós entre passos se a intenção for mostrar evolução. Use um modelo comum:

```js
function drawTree(svg, opts) {
  opts = opts || {};
  var active = opts.active || [];
  var shown = opts.shown == null ? Infinity : opts.shown;
  // desenhe sempre nas mesmas coordenadas; esconda/revele por índice
}
```

A cada passo, chame:

```js
visual: { type: "svg", view: [760, 420], draw: function (svg) { drawTree(svg, { shown: 3, active: ["B"] }); } }
```

## Padrões visuais recorrentes

### Trace de algoritmo

Crie o trace uma vez e gere steps a partir dele.

```js
var trace = [
  { i: 0, x: "inicial", out: "—" },
  { i: 1, x: "lê token", out: "ID" },
];

return EX.Walkthrough.fromTrace(trace, {
  title: function (e) { return "Passo " + e.i; },
  body: function (e) { return "<p>Agora: <span class='accent'>" + e.x + "</span>.</p>"; },
  render: function (e, i, all) {
    return { type: "dom", draw: function (host) {
      EX.Content.table(host, {
        headers: ["#", "ação", "saída"],
        rows: all.map(function (r) { return [r.i, r.x, r.out]; }),
        activeRow: i,
      });
    }};
  },
});
```

### Código com linhas ativas

```js
return EX.Walkthrough.code({
  code: "if (x < y) {\n  return x;\n}\nreturn y;",
  lang: "js",
  steps: [
    { lines: [1], title: "Testa o predicado", body: "<p>A decisão acontece aqui.</p>" },
    { lines: [2], title: "Ramo verdadeiro", body: "<p>Se o teste passou, devolve x.</p>" },
  ],
});
```

### SVG box + seta

```js
visual: {
  type: "svg",
  view: [560, 240],
  draw: function (svg) {
    C.box(svg, 60, 80, 150, 60, ["O", "sem x"], { fill: "var(--bg-soft)", stroke: "var(--border)" });
    svg.arrow(220, 110, 330, 110, { color: "var(--yellow)", strokeWidth: 3, head: 10 });
    C.box(svg, 340, 80, 160, 60, ["O[T/x]", "com x"], { fill: "var(--green-soft)", stroke: "var(--green)" });
  },
}
```

## Densidade visual

- Uma tela não deve exigir leitura microscópica.
- Prefira 4–8 elementos principais por passo.
- Se há muitos dados, use tabela DOM em vez de texto SVG minúsculo.
- Use `muted` para contexto e foco forte no item ativo.
- Evite legendas duplicadas quando a cor já comunica o papel.

## Corpo textual junto ao visual

O `body` deve explicar o que o visual demonstra:

- “A coluna destacada é o valor propagado para o próximo ponto do programa.”
- “O nó amarelo é o branch selecionado; os demais ficam visíveis apenas para contexto.”
- “O frame mantém `a` em offset fixo, por isso usamos `$fp`, não `$sp`.”

## QA visual

- Teste tema claro e escuro.
- Teste largura menor que 860px.
- Verifique se o SVG não corta setas ou labels.
- Verifique se `plane` tem `bounds` adequados.
- Verifique se não há texto claro em fundo claro ou escuro em fundo escuro.
- Verifique se o elemento ativo é inequívoco em cada passo.
