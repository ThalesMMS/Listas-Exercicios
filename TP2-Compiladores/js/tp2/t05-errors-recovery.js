/* t05-errors-recovery.js — ERROR tokens. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP2;

  EX.registry.add({
    id: "05-errors-recovery",
    num: "05",
    subject: "TP2 Compiladores",
    section: "Erros",
    title: "Tokens ERROR e recuperação",
    type: "computacional",
    tags: ["ERROR", "error_msg", "recuperação"],
    hubDesc: "Mensagens exatas, um erro por string e o sink de caractere inválido.",
    statement: "Emitir ERROR com as strings do handout e retomar a varredura sem segundo erro no mesmo literal.",
    parts: [
      {
        label: "Catálogo",
        build: function () {
          return [
            T.domStep(
              "O lexer não imprime",
              "<p>Toda falha vira o token <code>ERROR</code> com uma C string em <code>cool_yylval.error_msg</code>. O driver <code>./lexer</code> é quem formata a linha. Um ponto a mais na mensagem já quebra o <code>diff</code>.</p>",
              T.table(
                ["Gatilho", "error_msg", "Retoma"],
                [
                  ["caractere que não inicia token", "esse caractere (tamanho 1)", "próximo caractere"],
                  ["<code>*)</code> em INITIAL", "<code>Unmatched *)</code>", "depois dos dois chars"],
                  ["EOF em <code>(* *)</code>", "<code>EOF in comment</code>", "<code>BEGIN(INITIAL)</code>"],
                  ["EOF em string", "<code>EOF in string constant</code>", "<code>BEGIN(INITIAL)</code>"],
                  ["newline cru em string", "<code>Unterminated string constant</code>", "próxima linha"],
                  ["byte NUL em string", "<code>String contains null character</code>", "fim da string"],
                  ["string &gt; 1024", "<code>String constant too long</code>", "fim da string"],
                ],
                -1
              )
            ),
            {
              title: "O sink de um caractere",
              body:
                "<p>`` ` ``, <code>!</code>, <code>#</code>, <code>$</code>, <code>%</code>, <code>^</code>, <code>&amp;</code>, <code>[</code>, <code>]</code>, <code>|</code>, <code>?</code> e afins não começam token. A regra final <code>.</code> devolve o próprio <code>yytext</code>.</p>" +
                T.note("warn", "* sozinho é token", "<p><code>*</code> é ASCII 42. Só a sequência <code>*)</code> fora de comentário é especial.</p>"),
              visual: {
                type: "svg",
                view: [760, 220],
                draw: function (svg) {
                  T.tokenStream(svg, [
                    { name: "OBJECTID", lex: "x" },
                    { name: "ERROR", lex: "!", err: true },
                    { name: "INT_CONST", lex: "2" },
                  ], 1);
                },
              },
            },
            T.domStep(
              "Um ERROR por string quebrada",
              "<p>Se a string é longa e ainda tem NUL, vale o <b>primeiro</b> que você detectar. O estado de skip não devolve outro <code>ERROR</code> ao encontrar o segundo problema — ele só come até o fim do literal.</p>",
              T.formula("STRING  --1º problema-->  ERROR + BEGIN(STRING_ERR)\nSTRING_ERR  -- \" ou newline cru -->  INITIAL   (sem 2º ERROR)")
            ),
            T.domStep(
              "EOF sem loop",
              "<p>Todo braço <code>&lt;&lt;EOF&gt;&gt;</code> precisa voltar a <code>INITIAL</code> antes do <code>return</code>. Senão o Flex reentrega EOF no mesmo estado e o programa trava — o handout pede terminação graciosa, sem core dump.</p>",
              T.code(
                "<STRING><<EOF>> {\n" +
                  "  cool_yylval.error_msg = \"EOF in string constant\";\n" +
                  "  BEGIN(INITIAL);\n" +
                  "  return ERROR;\n" +
                  "}",
                "padrão"
              )
            ),
            T.domStep(
              "O que esta fase recusa julgar",
              "<p>Identificador não declarado, tipo errado, <code>{</code> sem fecha, inteiro que não cabe em 32 bits, uso de <code>self</code> como tipo — nada disso é léxico. Emitir <code>ERROR</code> nesses casos destoa da referência e ainda esconde o erro verdadeiro na fase seguinte.</p>",
              T.table(
                ["Aparência de “erro”", "Fase certa"],
                [
                  ["<code>x</code> sem declaração", "semântica (TP4)"],
                  ["<code>(</code> sem <code>)</code>", "parser (PA3)"],
                  ["literal com 20 dígitos", "ainda <code>INT_CONST</code>"],
                  ["<code>self</code> como nome de classe", "semântica; aqui é <code>OBJECTID</code>"],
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
