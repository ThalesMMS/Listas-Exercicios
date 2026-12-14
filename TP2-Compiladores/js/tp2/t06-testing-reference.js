/* t06-testing-reference.js — diff contra o lexer oficial. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP2;

  EX.registry.add({
    id: "06-testing-reference",
    num: "06",
    subject: "TP2 Compiladores",
    section: "Testes",
    title: "Testar contra o lexer de referência",
    type: "pratico",
    tags: ["lexer", "diff", "test.cl", "cobertura"],
    hubDesc: "make lexer, diff exato e o checklist de cobertura do test.cl.",
    statement: "Usar o lexer oficial como oráculo e construir um test.cl que exercite cada família de regra.",
    parts: [
      {
        label: "Oráculo",
        build: function () {
          return [
            {
              title: "O diff é a especificação",
              body:
                "<p><code>./lexer</code> imprime, para cada token, a linha, o nome e o lexema. Se a sua dump não for idêntica à do binário do curso, a implementação está errada — mesmo que “pareça” tokenizar.</p>",
              visual: {
                type: "svg",
                view: [840, 280],
                draw: function (svg) {
                  T.pipeline(svg, [
                    { title: "test.cl", lines: ["qualquer", "texto"] },
                    { title: "./lexer", lines: ["o seu"] },
                    { title: "ref lexer", lines: ["oficial"] },
                    { title: "diff", lines: ["vazio", "= ok"] },
                    { title: "mycoolc", lines: ["fumaça", "integração"] },
                  ], 3);
                },
              },
            },
            T.domStep(
              "Comandos",
              "<p>O caminho do lexer oficial muda com a turma; o protocolo não. <code>mycoolc</code> junta o seu lexer às fases de referência — útil como fumaça, inútil como substituto do <code>diff</code>.</p>",
              T.code(
                "make lexer\n" +
                  "./lexer test.cl > mine.out\n" +
                  "lexer test.cl > ref.out          # binário da disciplina\n" +
                  "diff -u ref.out mine.out",
                "ciclo"
              )
            ),
            T.domStep(
              "test.cl não precisa ser um programa Cool",
              "<p>O handout diz que o <code>test.cl</code> do kit é fraco e que a cobertura do <em>seu</em> arquivo é parte da nota. Esqueceu um caso (NUL, <code>*)</code>, <code>True</code>…) e o teste oculto da correção pega.</p>",
              T.table(
                ["Família", "O que exercitar"],
                [
                  ["keywords", "todas, também em caixa mista (<code>ClAsS</code>)"],
                  ["bools", "<code>true</code>, <code>tRuE</code>, <code>True</code>, <code>false</code>, <code>False</code>"],
                  ["ids", "<code>TYPEID</code> vs <code>OBJECTID</code>, <code>self</code>, <code>SELF_TYPE</code>"],
                  ["ops", "<code>&lt;- =&gt; &lt;=</code> contra <code>&lt; - =</code> e cada ASCII"],
                  ["inteiros", "incluindo um literal muito longo"],
                  ["strings", "vazia, escapes, newline escapado, <code>\\0</code>, NUL, unterminated, EOF, &gt;1024"],
                  ["comentários", "<code>--</code>, <code>--</code> no EOF, ninho, <code>*)</code>, EOF em <code>(*</code>, <code>-- (*</code>"],
                  ["lixo", "caracteres inválidos e whitespace raro (CR, FF, VT)"],
                ],
                -1
              )
            ),
            T.domStep(
              "Higiene de submit",
              "<p>O lexer <em>como biblioteca</em> não imprime. <code>printf</code> de debug nas regras aparece no dump e falha o oráculo. O README pede <code>user: sunet</code> em linhas separadas se houver dupla.</p>" +
                T.note("tip", "Especificação total", "<p>Se algum input não casa regra nenhuma, o Flex ecoa lixo. A regra <code>.</code> + estados de string/comentário deixam o alfabeto fechado.</p>"),
              T.formula("sem printf nas regras\nuser: alice\nuser: bob          ← duas linhas, nunca \"alice, bob\"")
            ),
          ];
        },
      },
    ],
  });
})();
