/* t00-overview.js — TP2: visão geral do lexer Cool / Flex. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP2;

  function pipeline(active) {
    return {
      type: "svg",
      view: [840, 300],
      draw: function (svg) {
        svg.text(420, 34, "PA2 é a primeira fase de verdade: caracteres → tokens para o parser", {
          size: 16, weight: 800, color: "var(--ink)",
        });
        T.pipeline(svg, [
          { title: ".cl", lines: ["fonte Cool"] },
          { title: "cool.flex", lines: ["regras", "estados"] },
          { title: "cool_yylex", lines: ["código +", "cool_yylval"] },
          { title: "parser", lines: ["PA3", "AST"] },
          { title: "diff", lines: ["lexer", "referência"] },
        ], active);
      },
    };
  }

  EX.registry.add({
    id: "00-overview",
    num: "00",
    subject: "TP2 Compiladores",
    section: "Visão geral",
    title: "Visão geral do PA2: analisador léxico",
    type: "conceitual",
    tags: ["PA2", "Flex", "cool.flex", "lexer"],
    hubDesc: "Contrato de cool_yylex, arquivos do kit e o oráculo do lexer de referência.",
    statement: "Entender o que o TP2 entrega, quais arquivos se editam e como o lexer conversa com o parser.",
    parts: [
      {
        label: "Roteiro",
        build: function () {
          return [
            {
              title: "O que o TP2 implementa",
              body:
                "<p>Você descreve os tokens de Cool em Flex (<code>cool.flex</code>). O gerador produz um autômato; cada chamada a <code>cool_yylex()</code> devolve <b>um</b> token. A saída tem de casar <b>exatamente</b> com o lexer de referência da disciplina.</p>" +
                T.chips([
                  { text: "entrada: arquivo .cl", cls: "ok" },
                  { text: "saída: stream de tokens", cls: "ok" },
                  { text: "diff vazio vs referência", cls: "warn" },
                ]),
              visual: pipeline(1),
            },
            T.domStep(
              "Arquivos que você realmente edita",
              "<p>O resto do kit ( <code>cool-parse.h</code>, tabelas de string, driver ) chega como symlink. Copiar versões privadas costuma tornar a entrega impossível de corrigir.</p>",
              T.table(
                ["Arquivo", "Papel"],
                [
                  ["<code>cool.flex</code>", "regras, start conditions, helpers em C"],
                  ["<code>test.cl</code>", "sua bateria — a cobertura também é nota"],
                  ["<code>README</code>", "SUNet IDs no formato pedido; tire o bloco de instruções do esqueleto"],
                ],
                0
              )
            ),
            T.domStep(
              "O contrato com o parser",
              "<p>O inteiro de retorno é o código em <code>cool-parse.h</code>. O lexema extra, quando existe, mora em <code>cool_yylval</code>. O lexer <b>não imprime</b> — quem dumpa tokens é o driver <code>./lexer</code>.</p>",
              T.table(
                ["Família", "Campo de cool_yylval"],
                [
                  ["<code>TYPEID</code>, <code>OBJECTID</code>, <code>INT_CONST</code>, <code>STR_CONST</code>", "<code>.symbol</code> (string table)"],
                  ["<code>BOOL_CONST</code>", "<code>.boolean</code> (1 = true, 0 = false)"],
                  ["<code>ERROR</code>", "<code>.error_msg</code> (C string, não Symbol)"],
                  ["keywords, <code>ASSIGN</code>, <code>DARROW</code>, <code>LE</code>, ASCII", "sem lexema interessante"],
                ],
                -1
              )
            ),
            {
              title: "Tokens de um caractere são ASCII",
              body:
                "<p><code>+</code>, <code>-</code>, <code>*</code>, <code>/</code>, <code>~</code>, <code>&lt;</code>, <code>=</code>, parênteses, chaves, <code>; : , . @</code> voltam o código ASCII do caractere. Os únicos operadores multi-caractere são <code>&lt;-</code>, <code>=&gt;</code> e <code>&lt;=</code>.</p>",
              visual: {
                type: "svg",
                view: [760, 240],
                draw: function (svg) {
                  T.tokenStream(svg, [
                    { name: "ASSIGN", lex: "<-" },
                    { name: "DARROW", lex: "=>" },
                    { name: "LE", lex: "<=" },
                    { name: "+", lex: "43" },
                    { name: "{", lex: "123" },
                  ], 0);
                },
              },
            },
            T.domStep(
              "Fontes de verdade — e um conflito resolvido",
              "<p>Siga o Manual §10 para a linguagem e o handout do PA para o protocolo de erro. Onde os dois discordam sobre inteiro “grande demais”, o <b>handout ganha</b>: não rejeite o literal; interne o texto inteiro.</p>" +
                T.note("warn", "Ignore estes tokens", "<p><code>error</code> (minúsculo) e <code>LET_STMT</code> são do parser. Não os emita.</p>"),
              T.formula("fonte .cl  →  flex(cool.flex)  →  cool_yylex  →  parser\nmake lexer && ./lexer test.cl | diff - ref")
            ),
            {
              title: "Como construir e comparar",
              body:
                "<p><code>make lexer</code> gera o binário. <code>./lexer test.cl</code> imprime linha, nome do token e lexema. O binário oficial do curso é o oráculo: se <code>diff</code> não for vazio, a nota cai — inclusive por um ponto final a mais numa mensagem de erro.</p>",
              visual: pipeline(4),
            },
          ];
        },
      },
    ],
  });
})();
