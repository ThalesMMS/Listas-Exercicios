/* t04-atoi-stack-cl.js — A2I e padrões de stack.cl. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP1;

  EX.registry.add({
    id: "04-atoi-stack-cl",
    num: "04",
    subject: "TP1 Compiladores",
    section: "Implementação",
    title: "atoi.cl e padrões de stack.cl",
    type: "pratico",
    tags: ["A2I", "atoi", "Cons", "StackCommand"],
    hubDesc: "A2I.a2i/i2a e as duas representações clássicas da pilha.",
    statement: "Ligar a classe oficial A2I a uma pilha em lista encadeada ou a objetos-comando.",
    parts: [
      {
        label: "A2I",
        build: function () {
          return [
            T.domStep(
              "A classe que o kit já te dá",
              "<p><code>atoi.cl</code> é o exemplo oficial de conversão. Você pode instanciar, herdar ou guardar um atributo <code>A2I</code>. No PA1 os inteiros de entrada são sem sinal, então <code>a2i</code> / <code>a2i_aux</code> bastam na entrada.</p>",
              T.table(
                ["Método", "Contrato"],
                [
                  ["<code>c2i(char) : Int</code>", "um caractere <code>\"0\"</code>…<code>\"9\"</code>; senão <code>abort()</code>"],
                  ["<code>i2c(i) : String</code>", "dígito → string de um caractere"],
                  ["<code>a2i(s) : Int</code>", "<code>\"\"</code>→0; aceita <code>+</code>/<code>-</code> inicial; senão <code>a2i_aux</code>"],
                  ["<code>a2i_aux(s) : Int</code>", "acumula <code>int <- int * 10 + c2i(s.substr(i,1))</code>"],
                  ["<code>i2a(i) : String</code>", "Int → String, com sinal"],
                  ["<code>i2a_aux(i) : String</code>", "conversão recursiva sem sinal"],
                ],
                2
              )
            ),
            T.domStep(
              "Como chamar sem herdar A2I",
              "<p>Herdar <code>IO</code> costuma ser mais útil do que herdar <code>A2I</code>. O cabeçalho do próprio arquivo sugere a forma com <code>new</code>.</p>" +
                T.note("warn", "Abort em lixo", "<p><code>a2i</code> aborta se a string não for inteiro. O enunciado assume comandos válidos, então um teste <code>cmd = \"+\"</code> etc. antes de converter é suficiente.</p>"),
              T.code(
                "let conv : A2I <- new A2I in {\n" +
                  "  if cmd = \"+\" then stack <- stack.push(\"+\")\n" +
                  "  else if cmd = \"s\" then stack <- stack.push(\"s\")\n" +
                  "  else stack <- stack.push(conv.i2a(conv.a2i(cmd)))\n" +
                  "  fi fi;\n" +
                  "}",
                "converter só linhas de dígitos"
              )
            ),
          ];
        },
      },
      {
        label: "Pilha",
        build: function () {
          return [
            {
              title: "Cool não tem array",
              body:
                "<p>A representação canônica é uma lista encadeada. <code>push</code> devolve um <code>Cons</code> novo com o item na cabeça — o topo fica no <code>car</code>. Por isso um <code>d</code> recursivo que imprime <code>head</code> e depois o <code>tail</code> já sai na ordem oficial.</p>",
              visual: {
                type: "svg",
                view: [800, 280],
                draw: function (svg) {
                  T.listNodes(svg, ["s", "2", "+", "1"], { y: 90 });
                  svg.text(400, 50, "topo = primeira célula  →  d imprime nesta ordem", {
                    size: 14, weight: 800, color: "var(--yellow)",
                  });
                },
              },
            },
            T.domStep(
              "Esqueleto Cons / Empty",
              "<p>Métodos que não fazem sentido na lista vazia chamam <code>abort</code> só para o type checker — o <code>e</code> e o <code>d</code> devem testar <code>isNil</code> antes.</p>",
              T.code(
                "class Stack {\n" +
                  "  isNil() : Bool { true };\n" +
                  "  head() : String { { abort(); \"\"; } };\n" +
                  "  tail() : Stack { { abort(); self; } };\n" +
                  "  push(s : String) : Stack { (new Cons).init(s, self) };\n" +
                  "};\n" +
                  "class Cons inherits Stack {\n" +
                  "  car : String;  cdr : Stack;\n" +
                  "  isNil() : Bool { false };\n" +
                  "  head() : String { car };\n" +
                  "  tail() : Stack { cdr };\n" +
                  "  init(s : String, rest : Stack) : Stack {{\n" +
                  "    car <- s; cdr <- rest; self;\n" +
                  "  }};\n" +
                  "};",
                "lista funcional"
              )
            ),
            T.domStep(
              "A alternativa OO do handout",
              "<p>Uma classe por comando transforma <code>e</code> em polimorfismo: o topo sabe se avaliar. Isso é o que o enunciado descreve com <code>StackCommand</code>.</p>",
              T.table(
                ["Classe", "eval"],
                [
                  ["<code>IntCmd</code>", "devolve a pilha intacta (no-op)"],
                  ["<code>Plus</code>", "desempilha dois inteiros e empilha a soma"],
                  ["<code>Swap</code>", "troca os dois itens seguintes"],
                  ["<code>Main</code>", "não empilha <code>d</code>/<code>e</code>/<code>x</code> — eles são controle"],
                ],
                -1
              )
            ),
            T.domStep(
              "Classificador em Main",
              "<p>Independente da representação, o despacho da linha lida é o mesmo. <code>x</code>, <code>d</code> e <code>e</code> nunca viram células da lista.</p>",
              T.code(
                "if cmd = \"x\" then keep <- false else\n" +
                  "if cmd = \"d\" then stack.display(self) else\n" +
                  "if cmd = \"e\" then stack <- stack.eval() else\n" +
                  "if cmd = \"+\" then stack <- stack.push(\"+\") else\n" +
                  "if cmd = \"s\" then stack <- stack.push(\"s\") else\n" +
                  "                 stack <- stack.push(cmd)\n" +
                  "fi fi fi fi fi",
                "uma linha, um efeito"
              )
            ),
            {
              title: "compile os dois fontes",
              body:
                "<p><code>A2I</code> não é classe básica. Se <code>coolc</code> receber só <code>stack.cl</code>, a classe simplesmente não existe. O Makefile oficial já passa os dois arquivos.</p>",
              visual: {
                type: "svg",
                view: [760, 240],
                draw: function (svg) {
                  T.box(svg, 50, 70, 160, 90, "stack.cl", ["Main", "Stack"], {
                    fill: "var(--accent-soft)", stroke: "var(--accent)",
                  });
                  T.box(svg, 300, 70, 160, 90, "atoi.cl", ["A2I"], {
                    fill: "var(--green-soft)", stroke: "var(--green)",
                  });
                  svg.arrow(220, 115, 290, 115, { color: "var(--ink-mute)" });
                  svg.arrow(470, 115, 540, 115, { color: "var(--ink-mute)" });
                  T.box(svg, 550, 70, 160, 90, "coolc", ["stack.s"], {
                    fill: "var(--yellow-soft)", stroke: "var(--yellow)", mono: true,
                  });
                },
              },
            },
          ];
        },
      },
    ],
  });
})();
