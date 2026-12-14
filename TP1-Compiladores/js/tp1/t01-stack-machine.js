/* t01-stack-machine.js — modelo da máquina: empilhar vs avaliar. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP1;

  function stackStep(title, body, items, caption) {
    return {
      title: title,
      body: body,
      visual: {
        type: "svg",
        view: [760, 320],
        draw: function (svg) {
          T.stack(svg, items);
          if (caption) {
            svg.text(380, 300, caption, { size: 14, weight: 800, color: "var(--yellow)" });
          }
        },
      },
    };
  }

  EX.registry.add({
    id: "01-stack-machine",
    num: "01",
    subject: "TP1 Compiladores",
    section: "Modelo da máquina",
    title: "Máquina de pilha: dados vs controle",
    type: "conceitual",
    tags: ["pilha", "push", "evaluate", "display"],
    hubDesc: "Por que + e s são itens da pilha, e só e os executa.",
    statement: "Separar comandos que apenas empilham daqueles que observam ou reescrevem a pilha.",
    parts: [
      {
        label: "Modelo",
        build: function () {
          return [
            T.domStep(
              "Duas famílias de comandos",
              "<p>A linguagem parece uma calculadora, mas é uma máquina <b>atrasada</b>: primeiro você monta uma fita de itens; depois <code>e</code> decodifica o topo.</p>",
              T.panels([
                { title: "Dados (só empilham)", html: "<p>inteiro sem sinal, <code>+</code>, <code>s</code>.</p>" },
                { title: "Controle (agem agora)", html: "<p><code>d</code> observa, <code>e</code> reescreve, <code>x</code> encerra.</p>" },
              ])
            ),
            stackStep(
              "Empilhar não calcula",
              "<p>Depois de ler <code>1</code>, <code>+</code> e <code>2</code>, a pilha tem três itens. Ninguém somou. O <code>+</code> é um valor, do mesmo jeito que <code>1</code>.</p>",
              [{ label: "2" }, { label: "+" }, { label: "1" }],
              "topo = 2; o + espera o e"
            ),
            stackStep(
              "s também é dado",
              "<p>O comando <code>s</code> não troca nada na hora. Ele vira o novo topo. É por isso que o <code>d</code> oficial imprime <code>s</code> na primeira linha.</p>",
              [{ label: "s", warn: true }, { label: "2" }, { label: "+" }, { label: "1" }],
              "quatro itens heterogêneos — a pilha não é só de Int"
            ),
            {
              title: "d é uma vista, não um pop",
              body:
                "<p><code>d</code> percorre do topo ao fundo e imprime um item por linha. A pilha continua idêntica. Se o seu <code>d</code> consome nós, o segundo <code>d</code> do teste oficial (que deveria imprimir <code>3</code>) encontra a pilha vazia.</p>" +
                T.formula("d([s, 2, +, 1])  →  imprime s\\n2\\n+\\n1\\n  e devolve a mesma pilha"),
              visual: {
                type: "svg",
                view: [760, 280],
                draw: function (svg) {
                  T.box(svg, 60, 70, 200, 120, "d", ["não altera", "só observa"], {
                    fill: "var(--purple-soft)", stroke: "var(--purple)",
                  });
                  svg.arrow(270, 130, 330, 130, { color: "var(--ink-mute)" });
                  T.box(svg, 340, 70, 360, 120, "stdout", ["s", "2", "+", "1"], {
                    fill: "var(--bg-soft)", stroke: "var(--border)", mono: true, lineSize: 14,
                  });
                },
              },
            },
            T.domStep(
              "e decodifica só o topo",
              "<p>Um único <code>e</code> não “resolve a pilha inteira”. Ele olha o item do topo e aplica <em>uma</em> regra.</p>" +
                T.note("tip", "Por que dois e no exemplo", "<p>O primeiro <code>e</code> encontra <code>s</code> e só faz o swap. O segundo encontra o <code>+</code> que subiu e só então soma.</p>"),
              T.table(
                ["Topo", "Regra de e"],
                [
                  ["<code>+</code>", "desempilha <code>+</code> e dois inteiros; empilha a soma"],
                  ["<code>s</code>", "desempilha <code>s</code> e troca os dois itens seguintes"],
                  ["inteiro", "não faz nada"],
                  ["pilha vazia", "não faz nada"],
                ],
                -1
              )
            ),
            stackStep(
              "Depois do primeiro e",
              "<p>O swap não exige que os dois itens sejam inteiros. No exemplo oficial ele troca <code>2</code> com <code>+</code>. Isso é legal — e necessário para o segundo <code>e</code> ver o <code>+</code> no topo.</p>",
              [{ label: "+", warn: true }, { label: "2" }, { label: "1" }],
              "s saiu; 2 e + trocaram de lugar"
            ),
            stackStep(
              "Depois do segundo e",
              "<p>Agora o topo é <code>+</code>: sai o operador, saem <code>2</code> e <code>1</code>, entra <code>3</code>. Um <code>e</code> extra sobre <code>3</code> seria no-op — a pilha continuaria <code>[3]</code>.</p>",
              [{ label: "3" }],
              "a máquina atrasada finalmente calculou"
            ),
          ];
        },
      },
      {
        label: "Drills",
        build: function () {
          return [
            T.domStep(
              "Qual é o topo?",
              "<p>Depois dos comandos <code>4</code>, <code>s</code>, <code>5</code>, o que <code>d</code> imprime primeiro?</p>" +
                T.note("tip", "Resposta", "<p><code>5</code>. Os três comandos só empilham, então a pilha é <code>[5, s, 4]</code>.</p>"),
              T.table(
                ["Comando", "Pilha (topo … fundo)"],
                [
                  ["4", "<code>[4]</code>"],
                  ["s", "<code>[s, 4]</code>"],
                  ["5", "<code>[5, s, 4]</code>"],
                ],
                2
              )
            ),
            T.domStep(
              "Um e resolve tudo?",
              "<p>Na pilha <code>[s, 5, s, 4]</code>, um único <code>e</code> faz o quê?</p>" +
                T.note("tip", "Resposta", "<p>Só o topo. Sai o primeiro <code>s</code> e trocam <code>5</code> com o segundo <code>s</code>: <code>[s, 5, 4]</code>. O <code>s</code> de baixo não é tocado.</p>"),
              T.formula("e decodifica 1 item.\nNão é um “eval até ficar só números”.")
            ),
          ];
        },
      },
    ],
  });
})();
