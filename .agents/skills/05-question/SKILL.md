---
name: explainer-question
description: Use esta skill para criar, reescrever ou revisar uma questão interativa com enunciado sempre visível, resolução passo a passo, visual didático e resposta final.
---

# Question Skill

Use esta skill para qualquer questão individual dentro de uma lista ou sessão.

## Objetivo

Transformar uma questão em uma experiência guiada: o aluno vê o enunciado completo, acompanha uma resolução passo a passo e termina com resposta final justificada.

## Regra não negociável: enunciado sempre visível

O enunciado deve ficar **completamente visível sempre** no `statement` da questão. Isso evita que o usuário precise voltar/avançar no stepper para reler dados.

O enunciado deve ser um elemento extra, separado e fixo no topo da página. Ele **não substitui** o canvas, SVG, tabela ou DOM didático do passo.

### Correto

```js
statement:
  "<p>Considere a entrada <code>cbacc...</code> e as regras:</p>" +
  "<pre class='formula'>c*b -> X\nac -> Y\nc*ac* -> Z</pre>" +
  "<p>Determine a saída produzida pelo analisador.</p>",
parts: [{ label: "Resolução", build: build }]
```

O primeiro passo pode então começar com “Critério do scanner”, “Tabela de consumo”, “Primeiro lexema”, etc.

### Incorreto

```js
statement: "Determine a saída."
// Dados aparecem apenas no passo 1 ou no SVG.
```

Isso força back-and-forth e quebra o padrão de usabilidade.

## Estrutura da questão

```js
register({
  id: "lista-q03-topico",
  num: "3",
  section: "Tema",
  title: "Título específico",
  tags: ["tag1", "tag2"],
  hubDesc: "O que a questão treina.",
  statement: "Enunciado completo em HTML.",
  parts: [{ label: "Resolução", build: buildQ3 }],
});
```

Campos importantes:

- `id`: estável e único.
- `num`: número visível.
- `title`: nome do problema, não “Questão 3”.
- `hubDesc`: descreve o raciocínio treinado.
- `statement`: enunciado completo.
- `parts`: use mais de uma parte quando houver subitens independentes ou revisão.

## Como montar a resolução

### Passo 1 — interpretar o enunciado

Não repita o enunciado integral. Extraia a estrutura que será usada.

```js
{
  title: "Critério de escolha",
  body: "<p>O analisador escolhe primeiro o maior prefixo. Em empate, vence a regra escrita antes.</p>",
  visual: { type: "dom", draw: function (host) { EX.Content.code(host, { code: spec }); } },
}
```

### Passos intermediários — aplicar uma operação por vez

Use tabela, fita, grafo, proof tree ou layout. Destaque apenas o foco atual.

### Passo de armadilha

Mostre o erro comum:

- empate por ordem vs. maior prefixo;
- tipo estático vs. tipo dinâmico;
- slot de método preservado em override;
- `E1` salvo porque `E2` sobrescreve `$a0`;
- `case` escolhe branch mais específica;
- LUB não é união textual, é ancestral comum mais próximo.

### Passo final — resposta compacta

Sempre inclua resposta final clara:

```js
C.domStep(
  "Resposta final",
  "<p>Concatenando as ações do trace:</p>",
  "<div class='ex-callout tip'><div class='ex-callout-title'>Resposta</div>" +
  "<pre class='formula'>XZYZXXXZY</pre></div>"
)
```

## Escolha de visual por tipo de questão

### Léxico / parser

- fita de lexemas;
- tabela de consumo;
- autômato;
- tabela FIRST/FOLLOW;
- parsing stack.

### Gramáticas

- `pre.formula` para produções;
- tabela antes/depois;
- árvore de derivação quando necessário;
- callout para observações de correção.

### Semântica/tipos

- árvore de herança;
- proof tree;
- ambiente `O,M,C`;
- tabela de tipos por expressão;
- diagrama de escopo.

### Geração de código

- acumulador e pilha;
- frame com offsets;
- trecho assembly com linhas ativas;
- object layout e dispatch table.

### Otimização/registradores

- CFG;
- tabela USE/DEF/IN/OUT;
- grafo de interferência;
- passos de simplify/select/spill;
- tabela de constantes/dataflow.

### Memória/GC

- heap linear;
- raízes;
- objetos marcados;
- contadores de referência;
- objetos liberados.

## Múltiplas partes

Use `parts` quando:

- a questão tem subitens independentes;
- há uma parte de “Resolução” e outra de “Checagem”;
- há “Resposta curta” e “Explicação detalhada”;
- uma questão grande tem “Trace”, “Visual” e “Resumo”.

Não use partes para fragmentar uma explicação linear pequena.

## Skeleton completo

```js
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;
  var register = EX.registry.add.bind(EX.registry);

  function build() {
    var rows = [
      ["1", "cb", "c*b", "X", "maior prefixo"],
      ["2", "acc", "c*ac*", "Z", "vence por tamanho"],
    ];

    return [
      C.codeStep({
        title: "Regras e critério",
        body: "<p>Primeiro aplicamos maior prefixo; só depois ordem de regra.</p>",
        code: "c*b -> X\nac -> Y\nc*ac* -> Z",
      }),
      C.tableStep({
        title: "Trace de consumo",
        body: "<p>Cada linha consome o próximo lexema aceito.</p>",
        headers: ["#", "lexema", "regra", "saída", "justificativa"],
        rows: rows,
        activeRow: 0,
      }),
      C.domStep(
        "Resposta final",
        "<p>A saída é a concatenação da coluna saída.</p>",
        "<div class='ex-callout tip'><div class='ex-callout-title'>Resposta</div>" +
        "<pre class='formula'>XZ</pre></div>"
      ),
    ];
  }

  register({
    id: "x-q01-trace-lexico",
    num: "1",
    subject: "Compiladores",
    section: "Análise Léxica",
    title: "Trace de analisador léxico",
    type: "computacional",
    tags: ["lexico", "trace"],
    hubDesc: "Aplicar maior prefixo e desempate por ordem de regra.",
    statement:
      "<p>Para as regras <code>c*b -> X</code>, <code>ac -> Y</code>, " +
      "<code>c*ac* -> Z</code>, determine a saída para <code>cbacc</code>.</p>",
    parts: [{ label: "Resolução", build: build }],
  });
})();
```

## Checklist de revisão

- [ ] `statement` completo, com todos os dados.
- [ ] O primeiro passo começa a resolver, não só repetir o enunciado.
- [ ] Há pelo menos um visual didático quando o raciocínio é estrutural.
- [ ] Cada passo tem um foco claro.
- [ ] Há passo final com resposta explícita.
- [ ] Erros comuns são tratados quando relevantes.
- [ ] IDs e números estão corretos.
- [ ] A questão está registrada no manifesto.
