/* t03-comments.js — -- e (* *) aninhados. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP2;

  EX.registry.add({
    id: "03-comments",
    num: "03",
    subject: "TP2 Compiladores",
    section: "Comentários",
    title: "Comentários: -- e (* *) aninhados",
    type: "computacional",
    tags: ["comentário", "aninhado", "Unmatched *)", "EOF in comment"],
    hubDesc: "Dois tipos de comentário, profundidade, *) solto e EOF.",
    statement: "Implementar as duas formas do Manual §10.3 sem tokenizar o corpo do comentário.",
    parts: [
      {
        label: "Regras",
        build: function () {
          return [
            T.domStep(
              "Duas formas, fronteira de arquivo",
              "<p>O Manual é curto e rígido: <code>--</code> vai até o próximo newline (ou EOF); <code>(* … *)</code> aninha; nenhum dos dois atravessa arquivo.</p>",
              T.panels([
                { title: "-- linha", text: "EOF no fim da linha-comentário não é erro." },
                { title: "(* nestável *)", text: "EOF com depth > 0 é ERROR \"EOF in comment\"." },
              ])
            ),
            {
              title: "A profundidade é o estado",
              body:
                "<p>Um inteiro <code>comment_depth</code> é mais claro do que empilhar estados. <code>(*(*x*))</code> sobe a 2 e só volta a <code>INITIAL</code> no segundo <code>*)</code>.</p>",
              visual: {
                type: "svg",
                view: [760, 260],
                draw: function (svg) {
                  T.nestMeter(svg, 2, { title: "depois de (*  (*   — ainda dentro" });
                },
              },
            },
            {
              title: "Fechou o último nível",
              body:
                "<p>Quando <code>depth</code> cai a zero, o comentário inteiro desapareceu da stream: nenhum token do miolo vazou. É o teste de que você não “reprocessou” o corpo.</p>",
              visual: {
                type: "svg",
                view: [760, 260],
                draw: function (svg) {
                  T.nestMeter(svg, 0, { title: "depois do *) que casa o (* externo" });
                },
              },
            },
            T.domStep(
              "*) fora de comentário não é * e )",
              "<p>O handout é explícito: em <code>INITIAL</code>, a sequência <code>*)</code> é um único <code>ERROR</code> com a string <code>Unmatched *)</code>. Tokenizar <code>*</code> e depois <code>)</code> falha o lexer de referência.</p>" +
                T.note("warn", "Maximal munch ajuda", "<p>Uma regra <code>\"*)\"</code> em <code>INITIAL</code>, listada antes da regra <code>*</code>, garante o casamento de dois caracteres.</p>"),
              T.code(
                "\"*)\"  { cool_yylval.error_msg = \"Unmatched *)\"; return ERROR; }\n" +
                  "\"(*\"  { comment_depth = 1; BEGIN(COMMENT); }",
                "INITIAL"
              )
            ),
            T.domStep(
              "Esboço do estado COMMENT",
              "<p>Coma tudo que não é exatamente <code>(*</code> ou <code>*)</code>. Newlines só atualizam linha. No EOF, a mensagem oficial <b>não</b> tem artigo: é <code>EOF in comment</code>, não <code>EOF in a comment</code>.</p>",
              T.code(
                "<COMMENT>\"(*\"      { comment_depth++; }\n" +
                  "<COMMENT>\"*)\"      { if (--comment_depth < 1) BEGIN(INITIAL); }\n" +
                  "<COMMENT>\\n        { curr_lineno++; }\n" +
                  "<COMMENT>.         { /* come */ }\n" +
                  "<COMMENT><<EOF>>   {\n" +
                  "  cool_yylval.error_msg = \"EOF in comment\";\n" +
                  "  BEGIN(INITIAL);\n" +
                  "  return ERROR;\n" +
                  "}",
                "COMMENT"
              )
            ),
            {
              title: "-- não abre (*",
              body:
                "<p>Na linha <code>-- (* isto não é nestável</code>, o <code>--</code> já entrou em comentário de linha. O <code>(*</code> é texto. EOF no fim dessa linha <b>não</b> é <code>EOF in comment</code>.</p>",
              visual: {
                type: "svg",
                view: [760, 220],
                draw: function (svg) {
                  T.tape(svg, ["-", "-", " ", "(", "*", "x"], {
                    marked: [0, 1, 2, 3, 4, 5],
                    caption: "tudo após -- até o newline é lixo de comentário de linha",
                  });
                },
              },
            },
            T.domStep(
              "O que o léxico não julga",
              "<p>Comentário “no lugar errado”, keyword dentro de comentário, <code>--</code> sem espaço — nada disso é erro léxico. Também não feche <code>(*)</code> com um <code>*/</code> estilo C: Cool usa asterisco-parêntese.</p>",
              T.table(
                ["Entrada", "Tokens"],
                [
                  ["<code>(* (* x *) y *)</code>", "nenhum"],
                  ["<code>*)</code> no topo", "<code>ERROR</code> \"Unmatched *)\""],
                  ["<code>(* x</code> + EOF", "<code>ERROR</code> \"EOF in comment\""],
                  ["<code>-- hi</code> + EOF", "nenhum (ok)"],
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
