/* t02-cool-io-main.js — esqueleto Main / IO / laço. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP1;

  EX.registry.add({
    id: "02-cool-io-main",
    num: "02",
    subject: "TP1 Compiladores",
    section: "Cool e I/O",
    title: "Esqueleto Cool: Main, IO e o prompt",
    type: "pratico",
    tags: ["Main", "IO", "in_string", "prompt"],
    hubDesc: "Como um programa Cool começa, lê linhas e imprime o >.",
    statement: "Montar o laço de leitura com IO, o prompt oficial e o critério de parada em x.",
    parts: [
      {
        label: "Esqueleto",
        build: function () {
          return [
            {
              title: "Como um programa Cool começa",
              body:
                "<p>O manual é direto: o programa é uma lista de classes e a execução é <code>(new Main).main()</code>. <code>Main</code> precisa <b>definir</b> <code>main</code> — herdar um <code>main</code> de outra classe não conta.</p>" +
                T.formula("(new Main).main()"),
              visual: {
                type: "svg",
                view: [760, 260],
                draw: function (svg) {
                  T.box(svg, 40, 70, 200, 100, "runtime Cool", ["new Main", "chama main"], {
                    fill: "var(--accent-soft)", stroke: "var(--accent)",
                  });
                  svg.arrow(250, 120, 310, 120, { color: "var(--ink-mute)" });
                  T.box(svg, 320, 70, 180, 100, "Main", ["herda IO", "método main"], {
                    fill: "var(--green-soft)", stroke: "var(--green)",
                  });
                  svg.arrow(510, 120, 570, 120, { color: "var(--ink-mute)" });
                  T.box(svg, 580, 70, 140, 100, "laço", ["prompt", "in_string"], {
                    fill: "var(--yellow-soft)", stroke: "var(--yellow)",
                  });
                },
              },
            },
            T.domStep(
              "A API de IO que importa",
              "<p><code>in_int</code> existe, mas é a API errada: <code>+</code> e <code>s</code> não são inteiros. Cada comando é uma <b>linha</b>.</p>",
              T.table(
                ["Método", "Uso no PA1"],
                [
                  ["<code>out_string(s) : SELF_TYPE</code>", "prompt <code>&gt;</code> e cada linha do <code>d</code>"],
                  ["<code>out_int(i) : SELF_TYPE</code>", "opcional, se o item já for <code>Int</code>"],
                  ["<code>in_string() : String</code>", "lê o comando; a quebra de linha não vem no retorno"],
                  ["<code>in_int() : Int</code>", "não use — quebra <code>+</code> / <code>s</code> / <code>x</code>"],
                ],
                2
              )
            ),
            T.domStep(
              "O laço com o prompt oficial",
              "<p>A transcrição mostra <code>&gt;1</code> porque o prompt é só <code>&gt;</code> e o usuário digitou <code>1</code> na mesma linha. Espaço extra (<code>&gt; </code>) já destoa do oráculo.</p>" +
                T.note("bad", "Parada", "<p>Em <code>x</code>, saia do laço. <code>abort()</code> faz o runtime imprimir erro em vez de <code>COOL program successfully executed</code>.</p>"),
              T.code(
                "class Main inherits IO {\n" +
                  "  main() : Object {\n" +
                  "    (let keep : Bool <- true, cmd : String <- \"\" in\n" +
                  "      while keep loop {\n" +
                  "        out_string(\">\");\n" +
                  "        cmd <- in_string();\n" +
                  "        if cmd = \"x\" then keep <- false\n" +
                  "        else (* despacha cmd *)\n" +
                  "        fi;\n" +
                  "      } pool\n" +
                  "    )\n" +
                  "  };\n" +
                  "};",
                "esqueleto"
              )
            ),
            T.domStep(
              "Sintaxe Cool que o esqueleto já força",
              "<p>O PA1 é também um treino da linguagem em que você vai escrever o compilador depois.</p>",
              T.table(
                ["Construção", "Forma Cool"],
                [
                  ["atribuição", "<code>&lt;-</code> — <code>=</code> é igualdade (vale para <code>String</code>)"],
                  ["condicional", "<code>if … then … else … fi</code> (o <code>else</code> é obrigatório)"],
                  ["laço", "<code>while … loop … pool</code>"],
                  ["bloco", "<code>{ e1; e2; }</code> vale o último <code>e</code>"],
                  ["comentário", "<code>--</code> até o fim da linha, ou <code>(* … *)</code> aninhável"],
                ],
                -1
              )
            ),
            {
              title: "Onde atoi entra no laço",
              body:
                "<p>A linha <code>\"12\"</code> é um <code>String</code>. Você pode guardá-la assim e só converter no <code>+</code>, ou converter no <code>push</code> com <code>(new A2I).a2i(cmd)</code>. O que não dá é pedir <code>in_int</code> e esperar que <code>+</code> sobreviva.</p>",
              visual: {
                type: "svg",
                view: [800, 260],
                draw: function (svg) {
                  T.box(svg, 30, 70, 160, 100, "in_string", ["\"12\"", "\"+\"", "\"s\""], {
                    fill: "var(--accent-soft)", stroke: "var(--accent)", mono: true,
                  });
                  svg.arrow(200, 120, 250, 120, { color: "var(--ink-mute)" });
                  T.box(svg, 260, 70, 200, 100, "classificador", ["= x / d / e / + / s", "senão: inteiro"], {
                    fill: "var(--yellow-soft)", stroke: "var(--yellow)",
                  });
                  svg.arrow(470, 120, 520, 120, { color: "var(--ink-mute)" });
                  T.box(svg, 530, 70, 230, 100, "A2I.a2i  (opcional)", ["só nas linhas de dígitos"], {
                    fill: "var(--green-soft)", stroke: "var(--green)", mono: true,
                  });
                },
              },
            },
          ];
        },
      },
      {
        label: "Armadilhas",
        build: function () {
          return [
            T.domStep(
              "Checklist do esqueleto",
              "<p>Antes de implementar <code>e</code>, o laço já precisa estar fiel ao enunciado.</p>",
              T.table(
                ["Item", "Sinal de correto"],
                [
                  ["<code>Main.main</code> definido", "não apenas herdado"],
                  ["<code>inherits IO</code>", "ou um atributo <code>IO</code> para imprimir"],
                  ["prompt", "exatamente <code>&gt;</code>, inclusive antes do <code>x</code>"],
                  ["leitura", "<code>in_string</code>, nunca <code>in_int</code>"],
                  ["saída", "retorno de <code>main</code>, sem <code>abort()</code>"],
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
