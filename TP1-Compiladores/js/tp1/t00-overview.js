/* t00-overview.js — TP1: visão geral da máquina de pilha em Cool. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP1;

  function pipeline(active) {
    return {
      type: "svg",
      view: [840, 300],
      draw: function (svg) {
        svg.text(420, 34, "PA1 não é um compilador: é um programa Cool que interpreta uma linguagem de pilha", {
          size: 15, weight: 800, color: "var(--ink)",
        });
        T.pipeline(svg, [
          { title: "stdin", lines: ["um comando", "por linha"] },
          { title: "stack.cl", lines: ["Main + IO", "máquina"] },
          { title: "coolc", lines: ["+ atoi.cl", "→ stack.s"] },
          { title: "SPIM", lines: ["trap.handler", "runtime Cool"] },
          { title: "stdout", lines: ["prompt >", "dumps do d"] },
        ], active);
      },
    };
  }

  EX.registry.add({
    id: "00-overview",
    num: "00",
    subject: "TP1 Compiladores",
    section: "Visão geral",
    title: "Visão geral do PA1: interpretador de pilha",
    type: "conceitual",
    tags: ["PA1", "Cool", "stack.cl", "SPIM"],
    hubDesc: "O que o TP1 entrega: um programa Cool, não uma fase de compilador.",
    statement: "Entender o escopo do PA1, os arquivos oficiais e o exemplo que a correção usa como oráculo.",
    parts: [
      {
        label: "Roteiro",
        build: function () {
          return [
            {
              title: "O que o TP1 implementa",
              body:
                "<p>O PA1 é o primeiro contato com Cool e com o SPIM. Você escreve <code>stack.cl</code>: um <b>interpretador</b> de uma linguagem minúscula de pilha. O compilador Cool da disciplina (<code>coolc</code>) já existe — você ainda não está construindo lexer, parser, semântica nem <code>cgen</code>.</p>" +
                T.chips([
                  { text: "entrada: comandos por linha", cls: "ok" },
                  { text: "saída: prompt e dumps", cls: "ok" },
                  { text: "não é fase de compilador", cls: "warn" },
                ]),
              visual: pipeline(1),
            },
            T.domStep(
              "Arquivos do kit oficial",
              "<p>Na distribuição estilo CS143, só <code>stack.cl</code> e o <code>README</code> são realmente seus. <code>atoi.cl</code> e <code>stack.test</code> vêm prontos.</p>",
              T.table(
                ["Arquivo", "Papel"],
                [
                  ["<code>stack.cl</code>", "o programa: laço, pilha e operações"],
                  ["<code>atoi.cl</code>", "classe <code>A2I</code> — conversão String ↔ Int"],
                  ["<code>stack.test</code>", "comandos do exemplo oficial, para <code>make test</code>"],
                  ["<code>Makefile</code>", "<code>coolc stack.cl atoi.cl</code> e <code>spim -file stack.s</code>"],
                  ["<code>README</code>", "parágrafo de desenho + perguntas da disciplina"],
                ],
                0
              )
            ),
            T.domStep(
              "A linguagem em uma tabela",
              "<p>Comandos chegam um por linha. O enunciado dispensa checagem de erro: a entrada é válida e a pilha tem argumentos suficientes.</p>" +
                T.note("warn", "Invariante", "<p><code>+</code> e <code>s</code> <b>não executam</b> quando são lidos. Eles são <b>empilhados</b>. Só <code>e</code> avalia o topo.</p>"),
              T.table(
                ["Comando", "Efeito imediato"],
                [
                  ["inteiro sem sinal", "empilha esse inteiro"],
                  ["<code>+</code>", "empilha o comando <code>+</code>"],
                  ["<code>s</code>", "empilha o comando <code>s</code>"],
                  ["<code>d</code>", "imprime a pilha, topo → fundo, um item por linha"],
                  ["<code>e</code>", "avalia o topo: soma, swap, ou no-op"],
                  ["<code>x</code>", "termina sem <code>abort()</code>"],
                ],
                -1
              )
            ),
            {
              title: "O exemplo oficial é o oráculo",
              body:
                "<p>Quase toda nota de implementação se decide neste diálogo. Se o seu <code>d</code> não imprimir exatamente <code>s / 2 / + / 1</code> e depois <code>3</code>, a semântica está errada — mesmo que a soma “funcione” em outro teste.</p>" +
                T.code("coolc stack.cl atoi.cl\nspim -file stack.s\n>1\n>+\n>2\n>s\n>d\ns\n2\n+\n1\n>e\n>e\n>d\n3\n>x\nCOOL program successfully executed", "transcrição oficial"),
              visual: {
                type: "svg",
                view: [760, 320],
                draw: function (svg) {
                  T.stack(svg, [
                    { label: "s" },
                    { label: "2" },
                    { label: "+" },
                    { label: "1" },
                  ], { title: "depois de 1 + 2 s — o que d deve imprimir, de cima para baixo" });
                },
              },
            },
            {
              title: "Por que o exemplo empurra s por cima do +",
              body:
                "<p>Se <code>+</code> somasse na hora, a pilha nunca conteria o item <code>+</code> sob o <code>2</code>. O enunciado constrói de propósito uma pilha mista (comandos + inteiros) para forçar o modelo “empilha agora, avalia depois”.</p>" +
                T.note("tip", "Ligação com o resto do curso", "<p>Mais tarde, no TP5, <em>outra</em> máquina de pilha aparece: a convenção MIPS em que <code>code()</code> deixa o resultado em <code>$a0</code>. São máquinas diferentes. Aqui a pilha é um objeto Cool.</p>"),
              visual: pipeline(0),
            },
            T.domStep(
              "Desenho recomendado pelo enunciado",
              "<p>Cool não tem array. Duas soluções boas:</p>" +
                T.panels([
                  { title: "Lista Cons/Empty", text: "Pilha funcional de Strings. Mais curta; d e e percorrem head/tail." },
                  { title: "StackCommand", text: "Uma subclasse por comando, com eval e display. É o desenho que o handout pede se você quiser OO de verdade." },
                ]) +
                "<p>As duas passam no teste oficial. A segunda escala melhor se a prova pedir “adicione um comando”.</p>",
              T.formula("entrada  →  classifica o String  →  push | display | eval | exit\ncompile:  coolc stack.cl atoi.cl\nrun:      spim -file stack.s < stack.test")
            ),
          ];
        },
      },
    ],
  });
})();
