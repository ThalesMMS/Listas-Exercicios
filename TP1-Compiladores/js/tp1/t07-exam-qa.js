/* t07-exam-qa.js — revisão PA1. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP1;

  EX.registry.add({
    id: "07-exam-qa",
    num: "07",
    subject: "TP1 Compiladores",
    section: "Revisão",
    title: "Perguntas prováveis e checklist",
    type: "revisao",
    tags: ["exame", "checklist", "drills"],
    hubDesc: "Respostas curtas, rastreio oficial e lista de entrega.",
    statement: "Transformar o handout em respostas de prova e em um checklist de submit.",
    parts: [
      {
        label: "Perguntas conceituais",
        build: function () {
          return [
            T.domStep(
              "O que é o PA1",
              "<p>Separe com clareza: isto é um programa, não uma fase.</p>",
              T.qa([
                { q: "O que o TP1 implementa?", a: "Um interpretador, escrito em Cool, de uma linguagem de pilha. Não é lexer, parser, semântica nem gerador." },
                { q: "Como o programa começa e termina?", a: "Começa em <code>(new Main).main()</code>. Termina retornando de <code>main</code> ao ler <code>x</code>. Não chame <code>abort()</code>." },
                { q: "Quais comandos só empilham?", a: "Inteiro sem sinal, <code>+</code> e <code>s</code>." },
                { q: "Quais comandos agem na hora?", a: "<code>d</code> (imprime), <code>e</code> (avalia o topo), <code>x</code> (sai)." },
              ])
            ),
            T.domStep(
              "Semântica de e",
              "<p>Se a prova pedir “o que <code>e</code> faz?”, responda por casos — não “avalia a pilha”.",
              T.qa([
                { q: "Topo é +", a: "Desempilha o <code>+</code> e os dois inteiros seguintes; empilha a soma." },
                { q: "Topo é s", a: "Desempilha o <code>s</code> e troca os dois itens seguintes (não precisam ser Int)." },
                { q: "Topo é um inteiro", a: "Nada. A pilha permanece igual." },
                { q: "Pilha vazia", a: "Nada. Não aborta." },
              ])
            ),
            T.domStep(
              "I/O e atoi",
              "<p>Perguntas de implementação de alto rendimento.</p>",
              T.qa([
                { q: "Por que in_string e não in_int?", a: "Porque <code>+</code>, <code>s</code>, <code>d</code>, <code>e</code> e <code>x</code> não são inteiros. Cada comando é uma linha." },
                { q: "Para que serve atoi.cl?", a: "A classe <code>A2I</code> converte String↔Int (<code>a2i</code>, <code>a2i_aux</code>, <code>i2a</code>…)." },
                { q: "Qual é o prompt?", a: "O caractere <code>&gt;</code>, impresso antes de cada leitura — inclusive a do <code>x</code>." },
                { q: "Como representar a pilha?", a: "Lista Cons/Empty de itens, ou subclasses de <code>StackCommand</code> (sugestão do handout)." },
              ])
            ),
          ];
        },
      },
      {
        label: "Drills de rastreio",
        build: function () {
          return [
            {
              title: "Rastreio que tem de sair automático",
              body:
                "<p>Entrada <code>1 + 2 s d e e d x</code> (um por linha). Se você hesitar em qualquer linha, volte à subsessão 03.</p>",
              visual: {
                type: "svg",
                view: [760, 320],
                draw: function (svg) {
                  T.stack(svg, [{ label: "s" }, { label: "2" }, { label: "+" }, { label: "1" }], {
                    title: "depois de 1 + 2 s — fotografe este estado",
                  });
                },
              },
            },
            T.domStep(
              "Tabela do sample",
              "<p>Decore a coluna do meio. Ela é a resposta de qualquer “mostre a pilha após …” deste exemplo.</p>",
              T.table(
                ["Comando", "Pilha (topo … fundo)", "Saída"],
                [
                  ["1", "<code>[1]</code>", "—"],
                  ["+", "<code>[+, 1]</code>", "—"],
                  ["2", "<code>[2, +, 1]</code>", "—"],
                  ["s", "<code>[s, 2, +, 1]</code>", "—"],
                  ["d", "igual", "<code>s 2 + 1</code> (4 linhas)"],
                  ["e", "<code>[+, 2, 1]</code>", "—"],
                  ["e", "<code>[3]</code>", "—"],
                  ["d", "igual", "<code>3</code>"],
                  ["x", "fim", "runtime: successfully executed"],
                ],
                5
              )
            ),
            T.domStep(
              "Spot-the-error",
              "<p>Qual implementação está errada, e por quê?</p>",
              T.qa([
                { q: "Ao ler +, somo os dois topos", a: "Errado: <code>+</code> é um item. O sample exige que ele ainda esteja na pilha no primeiro <code>d</code>." },
                { q: "e sobre [7] desempilha 7", a: "Errado: inteiro no topo é no-op." },
                { q: "x chama abort()", a: "Errado: o runtime deve imprimir sucesso, não erro." },
                { q: "d percorre do fundo", a: "Errado: a primeira linha impressa é o topo." },
              ])
            ),
          ];
        },
      },
      {
        label: "Checklist",
        build: function () {
          return [
            T.domStep(
              "Antes de entregar",
              "<p>Use como revisão rápida do TP1.</p>",
              T.table(
                ["Item", "Sinal de que está correto"],
                [
                  ["prompt", "<code>&gt;</code> em toda leitura, inclusive <code>x</code>"],
                  ["<code>+</code> / <code>s</code>", "só empilham"],
                  ["<code>d</code>", "topo primeiro; não consome; um item por linha"],
                  ["<code>e</code>", "casos <code>+</code>, <code>s</code>, inteiro, vazio"],
                  ["<code>x</code>", "retorno de <code>main</code>, sem <code>abort</code>"],
                  ["<code>atoi.cl</code>", "compilado junto; <code>in_string</code> + <code>A2I</code>"],
                  ["debug", "nenhum <code>out_string</code> extra"],
                  ["<code>make test</code>", "transcrição alinhada ao handout"],
                  ["README", "desenho + perguntas da turma"],
                ],
                -1
              )
            ),
            T.domStep(
              "Mapa de arquivos",
              "<p>Resposta objetiva para “onde está cada coisa?”.</p>",
              T.table(
                ["Arquivo", "Responsabilidade"],
                [
                  ["<code>stack.cl</code>", "Main, pilha, classificador, <code>eval</code>/<code>display</code>"],
                  ["<code>atoi.cl</code>", "<code>A2I</code> — não editar se for symlink do kit"],
                  ["<code>stack.test</code>", "oráculo de entrada"],
                  ["<code>Makefile</code>", "<code>compile</code> / <code>test</code>"],
                  ["<code>README</code>", "justificativa de desenho"],
                ],
                -1
              )
            ),
            T.domStep(
              "Prompts de modificação",
              "<p>Se pedirem “adicione um comando”, responda no padrão já existente.</p>",
              T.qa([
                { q: "Adicionar * (multiplicação atrasada)", a: "Como <code>+</code>: empilhar o item <code>*</code>; em <code>e</code>, pop de dois inteiros e push do produto. Uma subclasse <code>Mul</code> se você usou <code>StackCommand</code>." },
                { q: "Adicionar c (clear)", a: "Controle, como <code>d</code>: não empilha; substitui a pilha por vazia." },
                { q: "Por que Cons e não array?", a: "Cool não tem array. <code>push</code> na cabeça dá topo em <code>O(1)</code> e <code>d</code> recursivo na ordem certa." },
              ])
            ),
          ];
        },
      },
    ],
  });
})();
