/* t05-common-bugs.js — erros clássicos do PA1. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP1;

  EX.registry.add({
    id: "05-common-bugs",
    num: "05",
    subject: "TP1 Compiladores",
    section: "Erros comuns",
    title: "Bugs que mais custam ponto",
    type: "revisao",
    tags: ["bugs", "abort", "display", "in_int"],
    hubDesc: "Os erros de semântica, de Cool e de build que quebram o sample oficial.",
    statement: "Reconhecer as implementações que passam em um teste caseiro e falham no oráculo.",
    parts: [
      {
        label: "Semântica",
        build: function () {
          return [
            {
              title: "Executar + na leitura",
              body:
                "<p>É o bug mais comum. A soma “funciona” em <code>1 + 2 e d</code>, mas o sample oficial nunca chega a imprimir o item <code>+</code>. O <code>d</code> depois de <code>s</code> é a prova.</p>" +
                T.note("bad", "Sintoma", "<p>Saída do primeiro <code>d</code> diferente de <code>s / 2 / + / 1</code>.</p>"),
              visual: {
                type: "svg",
                view: [760, 280],
                draw: function (svg) {
                  T.box(svg, 40, 60, 300, 150, "errado", ["lê +  →  já soma", "pilha nunca tem o item +"], {
                    fill: "var(--red-soft)", stroke: "var(--red)",
                  });
                  T.box(svg, 420, 60, 300, 150, "certo", ["lê +  →  push \"+\"", "e é quem soma"], {
                    fill: "var(--green-soft)", stroke: "var(--green)",
                  });
                },
              },
            },
            T.domStep(
              "d invertido",
              "<p><code>push</code> na cabeça da lista deixa o topo no <code>head</code>. Quem percorre “na ordem em que empilhei 1, +, 2, s” imprime o fundo primeiro e falha o <code>diff</code> mesmo com <code>e</code> correto.</p>",
              T.table(
                ["Ordem", "Impressão de [s, 2, +, 1]"],
                [
                  ["topo → fundo (certa)", "<code>s</code> depois <code>2</code> depois <code>+</code> depois <code>1</code>"],
                  ["fundo → topo (errada)", "<code>1</code> depois <code>+</code> depois <code>2</code> depois <code>s</code>"],
                ],
                0
              )
            ),
            T.domStep(
              "e agressivo demais",
              "<p>Dois casos que o enunciado fixa e muita gente “otimiza” embora.",
              T.table(
                ["Situação", "Obrigatório"],
                [
                  ["topo é inteiro", "não desempilhar"],
                  ["pilha vazia", "não <code>abort</code> — no-op"],
                  ["<code>d</code>", "não consumir nós"],
                  ["<code>x</code>", "não chamar <code>abort()</code>"],
                ],
                -1
              )
            ),
            T.domStep(
              "API e prompt",
              "<p>Esses bugs nem tocam a pilha e já destoam do oráculo.</p>",
              T.table(
                ["Erro", "Por que quebra"],
                [
                  ["<code>in_int()</code>", "<code>+</code> não é inteiro; o programa aborta ou perde o comando"],
                  ["prompt <code>&gt; </code> com espaço", "cada linha do teste oficial fica diferente"],
                  ["banner / debug <code>out_string</code>", "o <code>diff</code> do <code>make test</code> falha"],
                  ["esquecer o <code>&gt;</code> antes do <code>x</code>", "falta um prompt no transcript"],
                ],
                -1
              )
            ),
          ];
        },
      },
      {
        label: "Cool e build",
        build: function () {
          return [
            T.domStep(
              "A linguagem também derruba a entrega",
              "<p>Cool é pequeno e rígido. Os erros abaixo são de linguagem, não de máquina de pilha.</p>",
              T.table(
                ["Armadilha", "Correção"],
                [
                  ["<code>=</code> para atribuir", "use <code>&lt;-</code>"],
                  ["<code>if</code> sem <code>else</code>", "Cool exige <code>else</code> e <code>fi</code>"],
                  ["dispatch em <code>void</code>", "teste <code>isNil</code> / <code>isvoid</code> antes de <code>head</code>"],
                  ["mutar um <code>Cons</code> compartilhado", "prefira <code>push</code>/<code>eval</code> que devolvem pilha nova"],
                  ["<code>d</code> sem <code>\\n</code>", "itens grudam na mesma linha"],
                ],
                -1
              )
            ),
            T.domStep(
              "Build",
              "<p>O Makefile oficial já faz a coisa certa. Os erros são de quem compila “na mão” pela metade.</p>" +
                T.note("tip", "Lembrete", "<p><code>coolc stack.cl atoi.cl</code> — os dois. Depois <code>spim -file stack.s</code>.</p>"),
              T.table(
                ["Erro", "Efeito"],
                [
                  ["omitir <code>atoi.cl</code>", "classe <code>A2I</code> indefinida"],
                  ["rodar o <code>.s</code> antigo", "você testa uma versão que não é a do arquivo"],
                  ["debug deixado no submit", "quebra comparação exata"],
                ],
                -1
              )
            ),
          ];
        },
      },
    ],
  });
})();
