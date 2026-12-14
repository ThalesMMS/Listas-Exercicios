/* t01-flex-states.js — Flex: munch, prioridade, start conditions. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP2;

  EX.registry.add({
    id: "01-flex-states",
    num: "01",
    subject: "TP2 Compiladores",
    section: "Flex",
    title: "Flex: maximal munch, prioridade e estados",
    type: "conceitual",
    tags: ["Flex", "maximal munch", "start condition", "BEGIN"],
    hubDesc: "Como o Flex escolhe a regra e por que COMMENT/STRING são estados exclusivos.",
    statement: "Fixar as duas regras de desambiguação do Flex e o papel das start conditions no cool.flex.",
    parts: [
      {
        label: "Mecanismo",
        build: function () {
          return [
            T.domStep(
              "Anatomia do cool.flex",
              "<p>O esqueleto já define <code>yylex → cool_yylex</code>, <code>yylval → cool_yylval</code>, <code>MAX_STR_CONST 1025</code> e um <code>YY_INPUT</code> que lê de <code>fin</code>. Não “corrija” isso — é o gancho do driver Cool.</p>",
              T.code(
                "%{\n  /* headers do curso; NÃO remover */\n  #define MAX_STR_CONST 1025\n  char string_buf[MAX_STR_CONST];\n  extern int curr_lineno;\n  extern YYSTYPE cool_yylval;\n%}\nDARROW  =>\nASSIGN  <-\n%%\n  /* regras */\n%%\n  /* helpers em C */",
                "três seções"
              )
            ),
            {
              title: "Regra 1 — maior casamento",
              body:
                "<p>Se duas regras pegam prefixos a partir da mesma posição, vence a que consome mais caracteres. É por isso que <code>class</code> não vira <code>c</code> + <code>lass</code>, e é por isso que <code>&lt;=</code> precisa de uma regra própria de dois caracteres.</p>",
              visual: {
                type: "svg",
                view: [760, 240],
                draw: function (svg) {
                  T.tape(svg, ["<", "=", "x"], { cursor: 0, marked: [0, 1], caption: "<= casa 2 chars; < casa 1 → vence LE" });
                },
              },
            },
            {
              title: "Regra 2 — empate vai para a primeira regra",
              body:
                "<p>Quando o tamanho empata, a regra que aparece <b>antes</b> no arquivo ganha. Keywords têm de vir <em>acima</em> de <code>OBJECTID</code>/<code>TYPEID</code>; senão <code>if</code> vira identificador.</p>" +
                T.note("tip", "Ordem útil", "<p>operadores 2 chars → keywords → bools → inteiros → identificadores → <code>.</code> (ERROR).</p>"),
              visual: {
                type: "svg",
                view: [760, 240],
                draw: function (svg) {
                  T.box(svg, 50, 70, 280, 110, "primeiro no arquivo", ["[Ii][Ff]  →  IF"], {
                    fill: "var(--green-soft)", stroke: "var(--green)", mono: true,
                  });
                  T.box(svg, 430, 70, 280, 110, "depois", ["[a-z][A-Za-z0-9_]*  →  OBJECTID"], {
                    fill: "var(--bg-soft)", stroke: "var(--border)", mono: true,
                  });
                  svg.text(380, 210, "mesmo lexema \"if\", mesmo tamanho → vence IF", {
                    size: 14, weight: 800, color: "var(--yellow)",
                  });
                },
              },
            },
            {
              title: "Estados exclusivos isolam o mundo",
              body:
                "<p>Dentro de um comentário, <code>if</code> não é keyword. Dentro de uma string, <code>(*)</code> não abre comentário. <code>%x COMMENT</code> / <code>%x STRING</code> tornam as regras daquele estado as únicas visíveis.</p>",
              visual: {
                type: "svg",
                view: [800, 280],
                draw: function (svg) {
                  T.states(svg, {
                    I: { x: 120, y: 90, label: "INITIAL", lines: ["tokens"] },
                    C: { x: 400, y: 90, label: "COMMENT", lines: ["depth"] },
                    S: { x: 680, y: 90, label: "STRING", lines: ["buf"] },
                  }, [["I", "C", "(*"], ["I", "S", "\""]], "I");
                },
              },
            },
            T.domStep(
              "BEGIN(INITIAL) em todo erro / EOF",
              "<p>Se uma regra <code>&lt;&lt;EOF&gt;&gt;</code> devolve <code>ERROR</code> e esquece de sair do estado, o Flex reentra no EOF para sempre. O esqueleto e as soluções corretas fazem <code>BEGIN(INITIAL)</code> <b>antes</b> do <code>return</code>.</p>",
              T.code(
                "<COMMENT><<EOF>> {\n" +
                  "  cool_yylval.error_msg = \"EOF in comment\";\n" +
                  "  BEGIN(INITIAL);\n" +
                  "  return ERROR;\n" +
                  "}",
                "anti-loop"
              )
            ),
            T.domStep(
              "curr_lineno",
              "<p>Incremente em <b>todo</b> newline consumido: whitespace, comentário, newline escapado em string, newline que aborta string. O handout pede o número da linha onde o token <b>termina</b> — o último linha do literal, não a da aspa de abertura.</p>",
              T.formula("token.line = linha do último caractere consumido\nstring multi-linha  →  linha da aspa de fecho (ou do erro)")
            ),
            T.domStep(
              "A especificação tem de ser total",
              "<p>Se nenhum padrão casa, o Flex faz coisas indesejáveis (em geral ecoa o caractere). Uma regra final <code>.</code> que devolve <code>ERROR</code> fecha o alfabeto.</p>" +
                T.note("warn", "Não é maximal munch “do compilador inteiro”", "<p>O Flex só vê as regras do estado atual. É por isso que estados mal desenhados comem tokens de verdade.</p>"),
              T.code(".  { cool_yylval.error_msg = yytext; return ERROR; }", "sink")
            ),
          ];
        },
      },
    ],
  });
})();
