/* t07-exam-qa.js — revisão PA2. */
(function () {
  "use strict";
  var EX = window.EX;
  var T = EX.TP2;

  EX.registry.add({
    id: "07-exam-qa",
    num: "07",
    subject: "TP2 Compiladores",
    section: "Revisão",
    title: "Perguntas prováveis e checklist",
    type: "revisao",
    tags: ["exame", "checklist", "ERROR"],
    hubDesc: "Respostas curtas, mensagens exatas e drills de classificação.",
    statement: "Memorizar o contrato do lexer e as strings de ERROR que o oráculo exige.",
    parts: [
      {
        label: "Perguntas conceituais",
        build: function () {
          return [
            T.domStep(
              "Contrato",
              "<p>Respostas de uma frase para defesa e prova.</p>",
              T.qa([
                { q: "O que cool_yylex devolve?", a: "Um código inteiro de token. Payload extra vai em <code>cool_yylval</code>. Erros são o token <code>ERROR</code>, não prints." },
                { q: "Como o Flex desambigua?", a: "Maior casamento; empate vai para a primeira regra do arquivo." },
                { q: "Por que keywords vêm antes dos ids?", a: "Porque <code>if</code> casa as duas regras com o mesmo tamanho; a ordem decide <code>IF</code> vs <code>OBJECTID</code>." },
                { q: "O lexer imprime mensagens?", a: "Não. O driver <code>./lexer</code> formata o dump; as regras só retornam tokens." },
              ])
            ),
            T.domStep(
              "true, self, inteiros",
              "<p>Três pegadinhas clássicas de prova.</p>",
              T.qa([
                { q: "True vs tRuE?", a: "<code>True</code> é <code>TYPEID</code>. <code>tRuE</code> é <code>BOOL_CONST</code> verdadeiro — a primeira letra tem de ser minúscula." },
                { q: "self e SELF_TYPE?", a: "Identificadores comuns: <code>OBJECTID</code> e <code>TYPEID</code>. Não são keywords." },
                { q: "Inteiro grande demais?", a: "Ainda <code>INT_CONST</code>. O handout manda internar o lexema inteiro, sem checar 32 bits." },
                { q: "Onde mora o lexema de uma string?", a: "Em <code>cool_yylval.symbol</code>, já com escapes interpretados." },
              ])
            ),
            T.domStep(
              "Mensagens — decore exatamente",
              "<p>Qualquer variação (<code>EOF in a comment</code>, ponto final, maiúscula diferente) falha o <code>diff</code>.</p>",
              T.table(
                ["Situação", "error_msg"],
                [
                  ["<code>*)</code> no topo", "<code>Unmatched *)</code>"],
                  ["EOF em comentário nestável", "<code>EOF in comment</code>"],
                  ["EOF em string", "<code>EOF in string constant</code>"],
                  ["newline cru em string", "<code>Unterminated string constant</code>"],
                  ["byte NUL em string", "<code>String contains null character</code>"],
                  ["&gt; 1024 chars", "<code>String constant too long</code>"],
                  ["caractere inválido", "o próprio caractere"],
                ],
                -1
              )
            ),
          ];
        },
      },
      {
        label: "Drills",
        build: function () {
          return [
            T.domStep(
              "Comentário ou string?",
              "<p>O estado ativo decide. Não “olhe com os olhos de quem já sabe Cool”.",
              T.qa([
                { q: "\"(*\" ", a: "<code>STR_CONST</code> com lexema <code>(*</code> — aspas vencem." },
                { q: "(* \"if\" *)", a: "Nenhum token. O <code>if</code> está morto dentro do comentário." },
                { q: "-- (* + EOF", a: "Nenhum erro: <code>--</code> comeu o resto da linha até o EOF." },
                { q: "(* + EOF", a: "<code>ERROR</code> \"EOF in comment\"." },
              ])
            ),
            T.domStep(
              "Escapes",
              "<p>Conte o valor, não o fonte.</p>",
              T.qa([
                { q: "\"ab\\ncd\" mede quanto?", a: "5 caracteres; o do meio é newline." },
                { q: "\"a\\0b\" é erro?", a: "Não. Lexema <code>a</code>, <code>0</code>, <code>b</code>." },
                { q: "\"hi + newline", a: "<code>ERROR</code> \"Unterminated string constant\"; retoma na próxima linha." },
                { q: "linha de um token multi-linha", a: "A linha onde o token <b>termina</b>." },
              ])
            ),
            {
              title: "Classifique o stream",
              body:
                "<p>Fonte: <code>If tRuE then x &lt;- 2 else True fi</code>. Percorra da esquerda para a direita.</p>",
              visual: {
                type: "svg",
                view: [860, 220],
                draw: function (svg) {
                  T.tokenStream(svg, [
                    { name: "IF", lex: "If" },
                    { name: "BOOL_CONST", lex: "tRuE" },
                    { name: "THEN", lex: "then" },
                    { name: "OBJECTID", lex: "x" },
                    { name: "ASSIGN", lex: "<-" },
                    { name: "INT_CONST", lex: "2" },
                    { name: "ELSE", lex: "else" },
                    { name: "TYPEID", lex: "True" },
                    { name: "FI", lex: "fi" },
                  ], 7);
                },
              },
            },
          ];
        },
      },
      {
        label: "Checklist",
        build: function () {
          return [
            T.domStep(
              "Antes de entregar",
              "<p>Revisão rápida do TP2.</p>",
              T.table(
                ["Item", "Sinal de correto"],
                [
                  ["keywords antes dos ids", "<code>if</code> é <code>IF</code>, não <code>OBJECTID</code>"],
                  ["bools", "só com a primeira letra minúscula; payload 0/1"],
                  ["<code>ASSIGN</code> / <code>DARROW</code> / <code>LE</code>", "regras de 2 chars"],
                  ["comentários", "depth + <code>Unmatched *)</code> + <code>EOF in comment</code>"],
                  ["strings", "escapes + um ERROR + skip"],
                  ["<code>curr_lineno</code>", "todo newline; token = última linha"],
                  ["EOF", "<code>BEGIN(INITIAL)</code> em todo braço"],
                  ["<code>.</code> final", "especificação total"],
                  ["<code>diff</code>", "vazio contra a referência"],
                  ["<code>test.cl</code>", "cobre o checklist da subsessão 06"],
                  ["README", "<code>user:</code> por parceiro, sem debug"],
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
                  ["<code>cool.flex</code>", "regras, estados, <code>comment_depth</code>, buffer de string"],
                  ["<code>cool-parse.h</code>", "códigos de token e <code>YYSTYPE</code> (não editar)"],
                  ["<code>test.cl</code>", "cobertura"],
                  ["<code>README</code>", "identidade + notas"],
                ],
                -1
              )
            ),
            T.domStep(
              "Prompts de modificação",
              "<p>Se pedirem uma extensão, reutilize o padrão existente.</p>",
              T.qa([
                { q: "Adicionar o operador <=> ", a: "Nova regra de 3 chars <b>antes</b> de <code>LE</code> e <code>=</code>; maximal munch já a favorece." },
                { q: "Comentários não aninhados", a: "Tire o incremento de depth; o primeiro <code>*)</code> volta a <code>INITIAL</code>. O resto (EOF, unmatched) permanece." },
                { q: "Por que STRING_ERR existe?", a: "Para cumprir “um erro por literal”: depois do primeiro ERROR, só come até o fim da string." },
              ])
            ),
          ];
        },
      },
    ],
  });
})();
