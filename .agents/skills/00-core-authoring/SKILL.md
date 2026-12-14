---
name: explainer-core-authoring
description: Use esta skill para criar ou revisar qualquer conteúdo no estilo Explainer do projeto: contrato EX.registry.add, Step[], partes, surfaces, manifesto e regras didáticas gerais.
---

# Explainer Core Authoring Skill

Use esta skill antes de qualquer criação/modificação de sessão, lista, guia, questão ou tópico.

## Objetivo

Produzir conteúdo didático interativo consistente com o projeto existente: páginas estáticas, PT-BR, JS puro, progressão em passos, visual didático e explicação lateral.

## Contrato do projeto

O formato moderno registra itens com `EX.registry.add`:

```js
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers; // ou EX.TP5 / EX.GuiaC conforme a pasta

  function build() {
    return [
      {
        title: "Primeiro passo",
        body: "<p>Explique uma ideia.</p>",
        visual: { type: "dom", draw: function (host) { host.innerHTML = "..."; } },
      },
    ];
  }

  EX.registry.add({
    id: "slug-unico",
    num: "01",
    subject: "Compiladores",
    section: "Análise Semântica",
    title: "Título curto",
    type: "conceitual",
    tags: ["tipos"],
    hubDesc: "Resumo curto para o card.",
    statement: "Objetivo ou enunciado em HTML.",
    parts: [{ label: "Guia", build: build }],
  });
})();
```

Cada `Step` tem:

- `title`: frase curta do passo;
- `body`: HTML didático do painel lateral;
- `visual`: opcional, com `type` e `draw`.

Tipos de `visual`:

```js
{ type: "dom", draw: function (host) {} }
{ type: "svg", view: [760, 420], draw: function (svg) {} }
{ type: "plane", bounds: [-5, 5, -5, 5], draw: function (plane) {} }
{ type: "none" }
```

## Regras técnicas obrigatórias

- JS puro, IIFE, namespace global.
- Sem ES modules.
- Sem `fetch`.
- Sem build.
- Sem dependências externas.
- Compatível com `file://`.
- Todo arquivo novo entra em `js/manifest.js`.
- Texto dinâmico deve ser escapado.
- HTML autoral pode usar classes do projeto (`accent`, `ok`, `no`, `muted`, `formula`, `ex-callout`).

## Workflow de autoria

1. **Classifique o item**: guia conceitual, questão, lista, sessão, tópico ou revisão.
2. **Extraia o núcleo**: objetivo, definições, regras, invariantes, exemplo, resposta final, erros comuns.
3. **Planeje passos**: 5–12 passos para item normal; 12–20 para revisões ou sessões grandes.
4. **Escolha superfícies**:
   - `dom`: código, tabela, fórmulas, alternativas, callouts;
   - `svg`: diagramas, árvores, grafos, frames, heaps, tabelas de dispatch;
   - `plane`: geometria, rasterização, coordenadas;
   - `none`: apenas quando texto for suficiente.
5. **Implemente com helpers** existentes antes de criar novos.
6. **Registre no manifesto**.
7. **Teste** com navegação, tema claro/escuro e console.

## Didática padrão

Cada passo deve ter apenas uma função didática:

- nomear uma regra;
- aplicar uma regra;
- avançar uma iteração;
- destacar um erro;
- comparar duas alternativas;
- consolidar a resposta.

Use esta sequência quando estiver em dúvida:

1. problema/motivação;
2. regra ou contrato;
3. modelo visual inicial;
4. passo 1 da execução;
5. passo 2 da execução;
6. caso crítico;
7. resposta/síntese.

## Metadata de qualidade

- `id`: slug estável, minúsculo, sem acentos.
- `num`: curto; aparece como badge.
- `title`: específico, não genérico.
- `hubDesc`: 1 frase, não repetir o título.
- `statement`: objetivo/enunciado completo.
- `tags`: termos de busca conceituais.
- `type`: rótulo visual. Use o vocabulário do projeto em que está editando.

## Regra para enunciados de questões

Em questões, `statement` deve conter o enunciado completo, sempre visível. Não coloque o enunciado apenas em um step. Não faça o canvas substituir o enunciado. O visual do step deve explicar/solucionar; o `statement` deve servir como referência permanente.

## Padrões de texto

Prefira:

- “A regra exige dois `Int`; por isso abrimos duas premissas.”
- “Salvamos `E1` porque a avaliação de `E2` sobrescreve `$a0`.”
- “O slot não muda; só o ponteiro para a implementação é substituído.”

Evite:

- “Veja o desenho.” sem interpretação.
- “Trivialmente” ou “obviamente”.
- Parágrafos longos que competem com o visual.

## Checklist rápido

Antes de concluir:

- [ ] O item está em PT-BR.
- [ ] Cada passo ensina uma ideia.
- [ ] O último passo sintetiza.
- [ ] As cores usam tokens de tema.
- [ ] O arquivo novo está no manifesto.
- [ ] Não há dependência externa.
- [ ] Questões têm `statement` completo.
- [ ] Console sem erros.
