---
name: explainer-exercise-list
description: Use esta skill para criar uma nova lista de exercícios interativa ou adicionar questões a listas existentes no estilo Compiladores-Lista-A/B/C/D.
---

# Exercise List Skill

Use esta skill para listas de exercícios comentadas, com enunciados completos, resolução passo a passo e visuais didáticos.

## Objetivo

Criar uma lista interativa autônoma, baseada no template, que funcione via `file://` e mantenha consistência com as listas existentes.

## Estrutura de uma lista

```text
Compiladores-Lista-X/
  index.html
  question.html
  README.md
  AUTHORING.md
  questao_1.md          # opcional: enunciado-fonte preservado
  css/
  js/
    config.js
    manifest.js
    loader.js
    core/
    surfaces/
    components/
    templates/
    questions/
      compiladores/
        kit.js
        lista-x.js
```

A lista deve ser uma cópia independente: não deve depender de uma pasta de template como dependência de produção.

## Arquivos que normalmente mudam

- `js/config.js`: título, descrição e chips do hub.
- `js/manifest.js`: adicionar o novo arquivo da lista ou questão.
- `js/questions/compiladores/lista-x.js`: registrar questões.
- `README.md`: descrever temas, navegação e fonte dos enunciados.
- `questao_*.md`: preservar enunciados originais quando houver.

## Registro de questões

Cada questão usa `EX.registry.add`:

```js
register({
  id: "d-q01-self-type-dispatch",
  num: "1",
  section: "Despacho dinâmico",
  title: "SELF_TYPE e tipo dinâmico do receptor",
  tags: ["SELF_TYPE", "dispatch", "herança"],
  hubDesc: "Rastrear tipos estático/dinâmico e escolher o método executado.",
  statement:
    "<p>Considere as classes ...</p>" +
    "<ol><li>Determine ...</li><li>Justifique ...</li></ol>",
  parts: [{ label: "Resolução", build: buildQ1 }],
});
```

Use um helper `register` local se o arquivo já o define. Preserve o padrão da lista.

## Regra crítica de enunciado

O `statement` da questão deve conter o enunciado completo e ficar visível no topo da página. Não coloque dados essenciais apenas em passos. A resolução pode ser longa, mas o aluno nunca deve precisar voltar no stepper para reler premissas.

O `statement` é **extra**: ele não substitui o canvas, tabela, SVG ou DOM didático do passo.

### Como lidar com enunciado longo

Faça:

```js
statement:
  "<p>Considere a especificação léxica abaixo:</p>" +
  "<pre class='formula'>c*b  { print \"X\" }\nac   { print \"Y\" }</pre>" +
  "<p>Determine a saída para <code>cbacc...</code>.</p>"
```

Evite:

- primeiro passo chamado “Enunciado” como único local dos dados;
- visual contendo a única cópia das alternativas;
- enunciado resumido no topo e premissas escondidas no passo 3.

## Sequência didática de uma questão

1. **Organizar dados**: regras, entrada, tabela inicial, grafo, código ou layout.
2. **Nomear critério**: maior prefixo, LUB, conformidade, USE/DEF, slots etc.
3. **Aplicar passo a passo**: uma iteração, ramo, linha ou célula por passo.
4. **Resolver conflito/armadilha**: empate, override, ciclo, no-branch, spill etc.
5. **Resposta compacta**: callout com resultado final.
6. **Padrão transferível**: como reconhecer em outra questão.

## Tipos de questão e visual recomendado

### Questão de trace

Use tabela com linha ativa e, se necessário, SVG de fita/fluxo.

```js
C.tableStep({
  title: "Consumo da entrada",
  body: "<p>A saída é a concatenação das ações disparadas.</p>",
  headers: ["#", "lexema", "regra", "saída", "por quê"],
  rows: rows,
  activeRow: 2,
})
```

### Questão de gramática/regra formal

Use `pre.formula`, tabela antes/depois e callouts para observações.

### Questão de tipo/semântica

Use proof tree, ambiente, tabela de tipos, árvore de herança ou boxes.

### Questão de geração de código

Use frames, pilha, `$a0`, offsets, snippet de assembly e tabela de sequência.

### Questão de grafos/registradores

Use CFG, tabela USE/DEF/IN/OUT, RIG e etapas de coloração/simplify.

## Estilo de resposta final

A última etapa deve ser inequívoca:

```js
C.domStep(
  "Resposta final",
  "<p>Juntando os resultados do trace:</p>",
  "<div class='ex-callout tip'><div class='ex-callout-title'>Resposta</div>" +
  "<pre class='formula'>XZYZXXXZY</pre></div>"
)
```

## Manifesto

Adicionar o arquivo da lista na seção correta:

```js
// --- helpers e questões de Compiladores ---
"js/questions/compiladores/kit.js",
"js/questions/compiladores/lista-x.js",
```

Se dividir uma lista em múltiplos arquivos, preserve a ordem de registro para o hub.

## README da lista

Inclua:

- nome da lista;
- como abrir;
- rotas (`index.html`, `question.html?q=<id>`);
- temas por questão;
- observação sobre enunciados-fonte (`questao_*.md`);
- status de independência (`file://`, sem build, sem dependências externas).

## Checklist

- [ ] Cada questão tem `statement` completo.
- [ ] Cada questão tem `hubDesc` específico.
- [ ] A resposta final aparece explicitamente.
- [ ] Todas as questões foram registradas.
- [ ] `manifest.js` foi atualizado.
- [ ] A lista abre por `file://`.
- [ ] Não há back-and-forth necessário para reler enunciado.
