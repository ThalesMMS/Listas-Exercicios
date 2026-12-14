/* t04-strings.js — strings, escapes, NUL, length, unterminated. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP2;

  EX.registry.add({
    id: "04-strings",
    num: "04",
    subject: "TP2 Compiladores",
    section: "Strings",
    title: "Strings, escapes, NUL e comprimento",
    type: "computacional",
    tags: ["STR_CONST", "escape", "NUL", "MAX_STR_CONST"],
    hubDesc: "Como montar o lexema interpretado e quando emitir o primeiro ERROR.",
    statement: "Converter escapes, respeitar o limite de 1024 e reportar só o primeiro erro da string.",
    parts: [
      {
        label: "Contrato",
        build: function () {
          return [
            T.domStep(
              "O token é o valor já interpretado",
              "<p>A aspa abre o estado <code>STRING</code>. O conteúdo vai para <code>string_buf</code> com escapes resolvidos. No fecha-aspas, <code>stringtable.add_string(string_buf)</code> e <code>return STR_CONST</code>.</p>" +
                T.note("tip", "Tamanho", "<p><code>MAX_STR_CONST</code> no esqueleto é 1025: 1024 caracteres de payload + NUL. Passou disso → <code>String constant too long</code>.</p>"),
              T.formula("fonte:   \" a b \\ n c d \"     (8 caracteres de código)\nlexema:  a b <NL> c d         (5 caracteres)")
            ),
            T.domStep(
              "Tabela de escapes do Manual §10.2",
              "<p><code>\\c</code> é o caractere <code>c</code>, salvo as quatro exceções clássicas. Newline escapado continua a string e entra no valor como newline.</p>",
              T.table(
                ["Fonte", "Valor"],
                [
                  ["<code>\\b</code>", "backspace"],
                  ["<code>\\t</code>", "tab"],
                  ["<code>\\n</code>", "newline (um caractere)"],
                  ["<code>\\f</code>", "form feed"],
                  ["<code>\\\\</code>", "uma barra"],
                  ["<code>\\\"</code>", "aspa — não fecha a string"],
                  ["<code>\\</code> + newline", "a string continua; valor ganha newline; <code>curr_lineno++</code>"],
                  ["<code>\\0</code>", "o dígito <code>0</code> (ASCII 48), <b>não</b> NUL"],
                  ["<code>\\x</code> qualquer outro", "o próprio <code>x</code>"],
                ],
                7
              )
            ),
            {
              title: "NUL de verdade ≠ escape \\0",
              body:
                "<p>O Manual proíbe o byte nulo dentro da string. A sequência de dois caracteres barra + zero é legal e vira o dígito zero. O handout do PA usa a mensagem <code>String contains null character</code> (sem ponto final).</p>",
              visual: {
                type: "svg",
                view: [760, 240],
                draw: function (svg) {
                  T.box(svg, 40, 60, 300, 130, "\"a\\0b\"", ["STR_CONST", "a  0  b"], {
                    fill: "var(--green-soft)", stroke: "var(--green)", mono: true,
                  });
                  T.box(svg, 420, 60, 300, 130, "\"a\" + byte 0 + \"b\"", ["ERROR", "String contains null character"], {
                    fill: "var(--red-soft)", stroke: "var(--red)", mono: true,
                  });
                },
              },
            },
            T.domStep(
              "Os quatro erros de string",
              "<p>Emita <b>só o primeiro</b>. Depois entre num estado de recuperação que come até a aspa de fecho ou até um newline não escapado.</p>",
              T.table(
                ["Situação", "error_msg", "Retoma em"],
                [
                  ["byte NUL", "<code>String contains null character</code>", "depois de <code>\"</code>, ou na próxima linha se vier newline cru"],
                  ["newline sem escape", "<code>Unterminated string constant</code>", "início da próxima linha"],
                  ["EOF antes de <code>\"</code>", "<code>EOF in string constant</code>", "fim do arquivo"],
                  ["mais de 1024 chars", "<code>String constant too long</code>", "igual ao caso NUL: fim da string"],
                ],
                -1
              )
            ),
            {
              title: "Recuperação: um ERROR por literal",
              body:
                "<p>O handout define “fim da string” de dois jeitos. Um estado <code>STRING_ERR</code> que só come evita o segundo <code>ERROR</code> (por exemplo string longa <em>e</em> com NUL).</p>",
              visual: {
                type: "svg",
                view: [800, 260],
                draw: function (svg) {
                  T.states(svg, {
                    I: { x: 120, y: 80, label: "INITIAL" },
                    S: { x: 400, y: 80, label: "STRING" },
                    E: { x: 680, y: 80, label: "STRING_ERR", lines: ["come"] },
                  }, [["I", "S", "\""], ["S", "E", "1º erro"]], "S");
                },
              },
            },
            T.domStep(
              "Linha do token",
              "<p>String que atravessa linhas via <code>\\</code>+newline reporta a linha da aspa de <b>fecho</b> (ou a linha do erro). É a regra geral: número da linha = onde o token acaba.</p>" +
                T.note("tip", "Vazio é legal", "<p><code>\"\"</code> é <code>STR_CONST</code> com lexema vazio. <code>\"(*\"</code> é string, não comentário.</p>"),
              T.formula("\"ok\\\nainda\"     →  um STR_CONST, line = linha do \" final")
            ),
          ];
        },
      },
      {
        label: "Drills",
        build: function () {
          return [
            T.domStep(
              "Quanto mede o lexema?",
              "<p>Conte caracteres do <b>valor</b>, não do fonte.</p>",
              T.table(
                ["Fonte", "Comprimento do STR_CONST"],
                [
                  ["<code>\"ab\\ncd\"</code>", "5 (o <code>\\n</code> vira 1 newline)"],
                  ["<code>\"a\\0b\"</code>", "3 (<code>\\0</code> vira o dígito <code>0</code>)"],
                  ["<code>\"\"</code>", "0"],
                  ["<code>\"\\\"\"</code>", "1 (uma aspa)"],
                ],
                0
              )
            ),
            T.domStep(
              "Qual mensagem?",
              "<p>Use a string oficial, sem ponto extra e sem artigo extra.</p>",
              T.qa([
                { q: "\"hi + newline cru", a: "<code>Unterminated string constant</code> — retoma na próxima linha." },
                { q: "\"hi + EOF", a: "<code>EOF in string constant</code>." },
                { q: "1025 caracteres de payload", a: "<code>String constant too long</code> (o teto é 1024)." },
                { q: "barra + zero dentro das aspas", a: "Nenhum erro — lexema contém o caractere <code>0</code>." },
              ])
            ),
          ];
        },
      },
    ],
  });
})();
