/* t02-tokens-keywords.js — tokens, keywords, bools, ids. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP2;

  EX.registry.add({
    id: "02-tokens-keywords",
    num: "02",
    subject: "TP2 Compiladores",
    section: "Tokens",
    title: "Tokens Cool: keywords, bools e identificadores",
    type: "referência",
    tags: ["CLASS", "BOOL_CONST", "TYPEID", "OBJECTID", "INT_CONST"],
    hubDesc: "Tabela fiel ao Manual §10 e ao cool-parse.h: o que é keyword e o que não é.",
    statement: "Classificar cada lexema no token certo, com ênfase em true/false e self/SELF_TYPE.",
    parts: [
      {
        label: "Catálogo",
        build: function () {
          return [
            T.domStep(
              "Keywords do Manual §10.4",
              "<p>Todas são case-insensitive — <b>exceto</b> <code>true</code> e <code>false</code>. Não existe token <code>TRUE</code>: o sintático é <code>BOOL_CONST</code>.</p>",
              T.formula("class else fi if in inherits isvoid let loop pool then while\ncase esac new of not true false")
            ),
            {
              title: "true / false começam em minúscula",
              body:
                "<p>O resto das letras pode misturar caixa: <code>tRuE</code> é booleano. <code>True</code> começa com maiúscula, então é <code>TYPEID</code> — não keyword, não bool.</p>",
              visual: {
                type: "svg",
                view: [760, 240],
                draw: function (svg) {
                  T.tokenStream(svg, [
                    { name: "BOOL_CONST", lex: "tRuE" },
                    { name: "BOOL_CONST", lex: "false" },
                    { name: "TYPEID", lex: "True" },
                    { name: "TYPEID", lex: "False" },
                  ], 2);
                },
              },
            },
            T.domStep(
              "Padrões Flex que respeitam a caixa",
              "<p>Keywords genéricas usam uma classe por letra. Bools travam só a primeira em minúscula. Isso tem de aparecer <b>antes</b> das regras de identificador.</p>",
              T.code(
                "[Cc][Ll][Aa][Ss][Ss]   { return CLASS; }\n" +
                  "[Ii][Ff]               { return IF; }\n" +
                  "t[Rr][Uu][Ee]          { cool_yylval.boolean = 1; return BOOL_CONST; }\n" +
                  "f[Aa][Ll][Ss][Ee]      { cool_yylval.boolean = 0; return BOOL_CONST; }",
                "recorte"
              )
            ),
            T.domStep(
              "Identificadores são case-sensitive",
              "<p>Letras, dígitos e <code>_</code>. A primeira letra decide a família. <code>self</code> e <code>SELF_TYPE</code> <b>não</b> são keywords: o lexer os trata como qualquer outro id. O significado especial só aparece na análise semântica.</p>",
              T.table(
                ["Lexema", "Token", "Por quê"],
                [
                  ["<code>Object</code>", "<code>TYPEID</code>", "começa maiúscula"],
                  ["<code>main</code>", "<code>OBJECTID</code>", "começa minúscula"],
                  ["<code>self</code>", "<code>OBJECTID</code>", "não é keyword"],
                  ["<code>SELF_TYPE</code>", "<code>TYPEID</code>", "não é keyword"],
                  ["<code>if</code>", "<code>IF</code>", "keyword, regra vem antes"],
                  ["<code>If</code>", "<code>IF</code>", "keyword case-insensitive"],
                ],
                2
              )
            ),
            T.domStep(
              "Inteiros",
              "<p><code>[0-9]+</code> → <code>INT_CONST</code>. Literais Cool não incluem sinal: em <code>-2</code> o <code>-</code> é um token ASCII de menos, separado do <code>INT_CONST</code>. <code>~</code> é outro token — o complemento de inteiro. O handout manda <b>não</b> checar overflow de 32 bits; interne o texto todo com <code>inttable.add_string(yytext)</code>.</p>",
              T.formula("0, 42, 0007, 999999999999  →  todos INT_CONST")
            ),
            {
              title: "Os três operadores de dois caracteres",
              body:
                "<p>Declare-os <em>antes</em> de <code>&lt;</code>, <code>-</code> e <code>=</code>. Maximal munch já ajuda, mas a ordem no arquivo documenta a intenção e evita que um <code>&lt;</code> solto seja escolhido por regra mais específica escrita errada.</p>",
              visual: {
                type: "svg",
                view: [760, 240],
                draw: function (svg) {
                  T.box(svg, 40, 70, 200, 100, "ASSIGN", ["<-"], {
                    fill: "var(--accent-soft)", stroke: "var(--accent)", mono: true,
                  });
                  T.box(svg, 280, 70, 200, 100, "DARROW", ["=>"], {
                    fill: "var(--purple-soft)", stroke: "var(--purple)", mono: true,
                  });
                  T.box(svg, 520, 70, 200, 100, "LE", ["<="], {
                    fill: "var(--green-soft)", stroke: "var(--green)", mono: true,
                  });
                },
              },
            },
            T.domStep(
              "Whitespace do Manual §10.5",
              "<p>Espaço (32), <code>\\n</code> (10), <code>\\f</code> (12), <code>\\r</code> (13), <code>\\t</code> (9), <code>\\v</code> (11). Consome e não emite token. Newline ainda incrementa <code>curr_lineno</code>.</p>" +
                T.note("tip", "self não é especial aqui", "<p>Se a prova perguntar “o lexer trata <code>self</code> como keyword?”, a resposta é não.</p>"),
              T.code("{WHITESPACE}+   /* come */\n\\n              { curr_lineno++; }", "INITIAL")
            ),
          ];
        },
      },
      {
        label: "Drills",
        build: function () {
          return [
            T.domStep(
              "Classifique",
              "<p>Resposta rápida: token + campo de <code>cool_yylval</code>, se houver.</p>",
              T.table(
                ["Lexema", "Token", "Payload"],
                [
                  ["<code>ClAsS</code>", "<code>CLASS</code>", "—"],
                  ["<code>tRuE</code>", "<code>BOOL_CONST</code>", "<code>boolean = 1</code>"],
                  ["<code>True</code>", "<code>TYPEID</code>", "symbol <code>True</code>"],
                  ["<code>self</code>", "<code>OBJECTID</code>", "symbol <code>self</code>"],
                  ["<code>&lt;-</code>", "<code>ASSIGN</code>", "—"],
                  ["<code>&lt;</code>", "ASCII 60", "—"],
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
