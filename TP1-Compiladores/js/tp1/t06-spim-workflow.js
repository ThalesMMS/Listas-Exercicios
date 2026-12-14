/* t06-spim-workflow.js — coolc + SPIM. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP1;

  EX.registry.add({
    id: "06-spim-workflow",
    num: "06",
    subject: "TP1 Compiladores",
    section: "Fluxo de execução",
    title: "coolc, SPIM e stack.test",
    type: "pratico",
    tags: ["coolc", "SPIM", "stack.test", "Makefile"],
    hubDesc: "Como compilar os dois fontes e comparar com o teste oficial.",
    statement: "Reproduzir o fluxo oficial de compile/test e saber o que é ruído do SPIM.",
    parts: [
      {
        label: "Fluxo",
        build: function () {
          return [
            {
              title: "Dois alvos do Makefile",
              body:
                "<p>O PA1 usa o <b>compilador de referência</b> da disciplina, não o <code>mycoolc</code> que você vai construir depois. <code>coolc</code> emite MIPS; o SPIM carrega o <code>trap.handler</code> do curso.</p>",
              visual: {
                type: "svg",
                view: [840, 280],
                draw: function (svg) {
                  T.pipeline(svg, [
                    { title: "fontes", lines: ["stack.cl", "atoi.cl"] },
                    { title: "coolc", lines: ["compilador", "oficial"] },
                    { title: "stack.s", lines: ["MIPS", "gerado"] },
                    { title: "SPIM", lines: ["-file", "+ trap.handler"] },
                    { title: "teste", lines: ["stdin", "stack.test"] },
                  ], 1);
                },
              },
            },
            T.domStep(
              "Comandos equivalentes",
              "<p>Se o Makefile da sua turma apontar para outro caminho do <code>coolc</code>, a semântica é a mesma.</p>",
              T.code(
                "coolc stack.cl atoi.cl          # gera stack.s\n" +
                  "spim -file stack.s              # interativo\n" +
                  "spim -file stack.s < stack.test # lote, como make test",
                "manual"
              )
            ),
            T.domStep(
              "O que o SPIM imprime além do seu programa",
              "<p>Antes do primeiro <code>&gt;</code> aparecem o banner do SPIM e <code>Loaded: …/trap.handler</code>. Isso não é o seu código. Depois de um <code>x</code> limpo, o runtime Cool imprime a linha de sucesso.</p>" +
                T.note("warn", "Não compete com o runtime", "<p>Não imprima “fim” nem chame <code>abort</code>. A linha <code>COOL program successfully executed</code> já é o protocolo oficial.</p>"),
              T.code(
                "SPIM Version …\nLoaded: /…/trap.handler\n>1\n>+\n…\n>x\nCOOL program successfully executed",
                "camadas de saída"
              )
            ),
            T.domStep(
              "stack.test é o sample oficial",
              "<p>O arquivo de teste do kit é, em geral, exatamente a sequência do handout. O seu programa ainda precisa imprimir <code>&gt;</code> <b>antes</b> de cada <code>in_string</code>, inclusive o que lê o <code>x</code>.</p>",
              T.code("1\n+\n2\ns\nd\ne\ne\nd\nx", "stack.test típico")
            ),
            {
              title: "Ordem de depuração",
              body:
                "<p>Interativo primeiro: você vê cada dump. Só depois redirecione o arquivo. Se o interativo já diverge no primeiro <code>d</code>, o lote só vai repetir o erro.</p>" +
                T.chips([
                  { text: "1. sample na mão", cls: "ok" },
                  { text: "2. conferir os dois d", cls: "ok" },
                  { text: "3. make test", cls: "ok" },
                  { text: "4. tirar debug", cls: "warn" },
                ]),
              visual: {
                type: "svg",
                view: [760, 240],
                draw: function (svg) {
                  T.box(svg, 40, 70, 200, 100, "interativo", ["digite o sample"], {
                    fill: "var(--accent-soft)", stroke: "var(--accent)",
                  });
                  svg.arrow(250, 120, 300, 120, { color: "var(--ink-mute)" });
                  T.box(svg, 310, 70, 200, 100, "oráculo", ["d → s 2 + 1", "d → 3"], {
                    fill: "var(--yellow-soft)", stroke: "var(--yellow)",
                  });
                  svg.arrow(520, 120, 570, 120, { color: "var(--ink-mute)" });
                  T.box(svg, 580, 70, 140, 100, "make test", ["diff vazio"], {
                    fill: "var(--green-soft)", stroke: "var(--green)",
                  });
                },
              },
            },
            T.domStep(
              "O que este fluxo ainda não é",
              "<p>No TP5 você mesmo emite o <code>.s</code>. Aqui o <code>.s</code> é um artefato do <code>coolc</code> oficial. O hábito que permanece: Cool → assembly → SPIM + <code>trap.handler</code>.</p>",
              T.note("tip", "README", "<p>A entrega pede um parágrafo de implementação e, em várias turmas, três coisas que você gosta e três que não gosta em Cool. Isso também é nota.</p>")
            ),
          ];
        },
      },
    ],
  });
})();
