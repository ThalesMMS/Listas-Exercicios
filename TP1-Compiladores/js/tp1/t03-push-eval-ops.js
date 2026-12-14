/* t03-push-eval-ops.js — + s d e x em detalhe. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP1;

  function vis(items, caption) {
    return {
      type: "svg",
      view: [760, 330],
      draw: function (svg) {
        T.stack(svg, items);
        if (caption) svg.text(380, 310, caption, { size: 14, weight: 800, color: "var(--yellow)" });
      },
    };
  }

  EX.registry.add({
    id: "03-push-eval-ops",
    num: "03",
    subject: "TP1 Compiladores",
    section: "Operações",
    title: "push, display, evaluate e exit",
    type: "computacional",
    tags: ["+", "s", "e", "d", "x"],
    hubDesc: "Rastreio oficial: 1 + 2 s d e e d x.",
    statement: "Executar o exemplo oficial item a item e fixar a semântica de cada comando.",
    parts: [
      {
        label: "Rastreio oficial",
        build: function () {
          return [
            {
              title: "Push de 1, + e 2",
              body:
                "<p>Três linhas, três pushes. A soma ainda não aconteceu. Se neste ponto o seu programa já imprimiu <code>3</code>, você executou <code>+</code> cedo demais.</p>",
              visual: vis([{ label: "2" }, { label: "+" }, { label: "1" }], "comandos consumidos: 1  +  2"),
            },
            {
              title: "Push de s",
              body:
                "<p><code>s</code> entra no topo. A pilha agora mistura um comando de swap, um inteiro, um comando de soma e outro inteiro. Isso é o estado que o <code>d</code> oficial precisa fotografar.</p>",
              visual: vis([{ label: "s" }, { label: "2" }, { label: "+" }, { label: "1" }], "s é dado, não um swap imediato"),
            },
            T.domStep(
              "d imprime topo → fundo",
              "<p>A ordem da impressão é a ordem de leitura humana do desenho: primeira linha = topo. Não há cabeçalho <code>stack:</code> e <code>d</code> não desempilha.</p>",
              T.code("s\n2\n+\n1", "stdout deste d")
            ),
            {
              title: "Primeiro e: o topo é s",
              body:
                "<p>Decodifica só o <code>s</code>: ele sai, e os dois itens seguintes trocam de lugar. <code>2</code> e <code>+</code> não precisam ser do mesmo “tipo de máquina” — swap opera sobre itens.</p>" +
                T.formula("pop s; a ← pop; b ← pop; push a; push b\n[s, 2, +, 1]  →  [+, 2, 1]"),
              visual: vis([{ label: "+" }, { label: "2" }, { label: "1" }], "o + subiu; ainda ninguém somou"),
            },
            {
              title: "Segundo e: o topo é +",
              body:
                "<p>Sai o <code>+</code>, saem os dois inteiros de baixo, entra a soma. No exemplo, o primeiro pop após o operador é <code>2</code> e o segundo é <code>1</code>, então o resultado é <code>3</code>.</p>" +
                T.formula("pop +; x ← pop; y ← pop; push (x + y)\n[+, 2, 1]  →  [3]"),
              visual: vis([{ label: "3" }], "um e extra aqui seria no-op"),
            },
            T.domStep(
              "Segundo d e o x",
              "<p>O segundo <code>d</code> imprime só <code>3</code>. O <code>x</code> encerra o laço. O runtime Cool, não o seu código, imprime <code>COOL program successfully executed</code>.</p>" +
                T.note("tip", "No-op obrigatório", "<p>Se o topo é um inteiro ou a pilha está vazia, <code>e</code> não altera nada. Implementações que dão <code>pop</code> cego falham nesse caso e também no <code>e</code> inicial sobre pilha vazia.</p>"),
              T.table(
                ["Comando", "Pilha depois", "Saída extra"],
                [
                  ["<code>d</code>", "<code>[3]</code>", "<code>3</code>"],
                  ["<code>x</code>", "(fim)", "nenhuma — só o runtime"],
                  ["<code>e</code> sobre <code>[3]</code>", "<code>[3]</code>", "nada"],
                ],
                -1
              )
            ),
          ];
        },
      },
      {
        label: "Regras",
        build: function () {
          return [
            T.domStep(
              "Contrato compacto de e",
              "<p>Use esta tabela como especificação. O enunciado garante aridade; mesmo assim, um <code>isNil</code> no topo vazio evita <code>abort</code> em testes seus.</p>",
              T.table(
                ["Topo", "Pops", "Push"],
                [
                  ["<code>+</code>", "<code>+</code>, depois dois inteiros", "a soma"],
                  ["<code>s</code>", "<code>s</code>, depois dois itens", "os dois itens em ordem invertida"],
                  ["inteiro", "nenhum", "nenhum"],
                  ["vazio", "nenhum", "nenhum"],
                ],
                -1
              )
            ),
            T.domStep(
              "x não é um comando de pilha",
              "<p><code>x</code> nem olha a pilha. Ele só encerra. Tratar <code>x</code> como item empilhável é um erro de classificador.</p>",
              T.formula("if cmd = \"x\" then keep <- false\n(* x nunca entra na pilha *)")
            ),
          ];
        },
      },
    ],
  });
})();
