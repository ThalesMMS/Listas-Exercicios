---
name: explainer-didactic-session
description: Use esta skill para criar ou modificar sessões didáticas completas, como TP4/TP5, com múltiplas subsessões, partes, drills, checklists e visualizações progressivas.
---

# Didactic Session Skill

Use esta skill para módulos grandes de estudo: TP4, TP5 ou sessões equivalentes com várias subsessões.

## Objetivo

Transformar um tema amplo em uma sessão navegável, com sequência pedagógica, passos interativos, revisão e drills. A sessão deve funcionar como uma aula autônoma.

## Estrutura recomendada de pasta

```text
Nome-da-Sessao/
  index.html
  question.html        # ou section.html em legados
  README.md
  css/
    theme.css
    layout.css
    components.css
    sessao.css         # opcional
  js/
    manifest.js
    loader.js
    core/
    surfaces/
    components/
    templates/
    sessao/
      kit.js
      t00-overview.js
      t01-topico.js
      t02-topico.js
      ...
      tNN-exam-qa.js
  nome-ground-truth/
    00-overview.md
    01-topico.md
```

## Arquitetura do conteúdo

Cada arquivo `tNN-*.js` registra uma subsessão:

```js
EX.registry.add({
  id: "05-expression-codegen",
  num: "05",
  subject: "TP5 Compiladores",
  section: "Expressões",
  title: "Expression::code(): folhas, aritmética e controle",
  type: "computacional",
  tags: ["AST", "$a0", "code()"],
  hubDesc: "Como cada nó da AST deixa resultado em $a0 e usa pilha/temporários.",
  statement: "Mapear os principais nós de expressão para padrões de MIPS.",
  parts: [
    { label: "Expressões", build: buildExpressoes },
    { label: "Drills", build: buildDrills },
    { label: "Checklist", build: buildChecklist },
  ],
});
```

## Sequência didática para sessão grande

1. `00-overview`: mapa mental, objetivos, contrato da entrega/prova, arquivos importantes.
2. Fundamentos estruturais: dados, tabelas, frames, layouts.
3. Regras/invariantes: type checking, calling convention, dispatch, GC, etc.
4. Casos operacionais: trace de execução, exemplos de código, cálculo de offsets.
5. Erros e recuperação: o que aborta, o que recupera, onde checar.
6. Revisão: perguntas prováveis, drills, padrões de resposta, checklist.

## Design de partes

Use partes quando há modos de estudo diferentes:

- `Conceitos`: explicação visual guiada.
- `Rastreio`: execução passo a passo.
- `Drills`: perguntas curtas com respostas.
- `Implementação`: onde alterar código e invariantes.
- `Checklist`: revisão final.

Não crie abas para fragmentos pequenos que deveriam ser passos.

## Padrões de passos para sessões

### Passo de mapa mental

Mostra blocos do tema e deixa o aluno saber onde está.

```js
T.domStep(
  "Mapa mental",
  "<p>Quase toda pergunta cai em um destes blocos.</p>",
  T.panels([
    { title: "Layout", text: "objetos, protótipos, dispatch table" },
    { title: "Código", text: "resultado em $a0, temporários, pilha" },
  ], 2)
)
```

### Passo de invariante

Diga a regra que governa todos os próximos passos.

```js
T.domStep(
  "Invariante do gerador",
  "<p>Depois de gerar código para uma expressão, o resultado fica em <code>$a0</code>.</p>",
  T.note("tip", "Contrato", "<p><code>code(e)</code> preserva a pilha salvo efeitos controlados.</p>")
)
```

### Passo de frame/layout

Use SVG com offsets estáveis.

```js
{
  title: "Frame de f(a,b)",
  body: "<p>Os formais ficam em offsets fixos a partir de <code>$fp</code>.</p>",
  visual: { type: "svg", view: [760, 350], draw: function (svg) {
    T.stackFrame(svg, 235, 50, [
      { off: "+4", label: "a : formal 0", hot: true },
      { off: "+3", label: "b : formal 1", hot: true },
      { off: "$fp", label: "base do frame", fp: true, color: "var(--orange)" },
    ], { title: "f(a,b)" });
  }}
}
```

## Kit específico da sessão

Crie `kit.js` quando houver padrões repetidos. Bons helpers:

- `domStep(title, body, html)`;
- `svgStep(title, body, view, draw)`;
- `code(text, title)`;
- `table(headers, rows, active)`;
- `box`, `pill`, `stackFrame`, `memoryObject`, `pipeline`;
- `note(kind, title, body)`.

O kit deve manter os módulos pequenos. Não coloque conteúdo didático específico demais em helpers globais.

## Uso de ground truth

Quando existir material-fonte (`*-ground-truth/*.md`):

- extraia definições e invariantes, não copie blocos longos;
- crie visuais que tornem o texto operacional;
- preserve termos técnicos usados na disciplina;
- use exemplos menores antes de exemplos completos;
- inclua revisão e armadilhas no final.

## Revisão final da sessão

Inclua uma subsessão final `exam-qa`, `revisao`, ou equivalente com:

- perguntas conceituais;
- rastreios rápidos;
- spot-the-error;
- prompts de implementação/modificação;
- mapa de arquivos;
- checklist antes da entrega/prova.

## Checklist

- [ ] O `README.md` explica como abrir e navegar.
- [ ] A ordem em `manifest.js` carrega kit antes dos módulos.
- [ ] Cada subsessão aparece no hub na ordem pretendida.
- [ ] Cada módulo tem `statement`/objetivo claro.
- [ ] A sessão termina com revisão/checklist.
- [ ] Não há dependência externa.
