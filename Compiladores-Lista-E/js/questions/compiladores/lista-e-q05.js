/* Lista E, Q5 — Scanner do trecho, maximal munch e comentários. */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;
  var src = "/* Esta função atualiza o score de acordo com as regras de negócio */\n" +
    "int updateScore(score) {\n  if (score < 100) {\n    while (score % n < 8) {\n" +
    "      score++;\n      updateUppperBound(score + 3.5);\n    }\n\n    return 1;\n  }\n\n  return 0;\n}";
  // Esta especificação cobre o trecho da questão, não toda a sintaxe léxica de C.
  var rules = [
    { name: "WS", pattern: "[ \\t\\n\\r]+" },
    { name: "COMMENT", pattern: "/\\*([^*]|\\*+[^*/])*\\*+/" },
    { name: "KW", pattern: "int|if|while|return" },
    { name: "ID", pattern: "[A-Za-z_][A-Za-z0-9_]*" },
    { name: "FLOAT", pattern: "[0-9]+\\.[0-9]+" },
    { name: "INT", pattern: "[0-9]+" },
    { name: "OP", pattern: "\\+\\+|<=|>=|==|!=|<|>|%|\\+|-|\\*|/|=" },
    { name: "LPAREN", pattern: "\\(" }, { name: "RPAREN", pattern: "\\)" },
    { name: "LBRACE", pattern: "\\{" }, { name: "RBRACE", pattern: "\\}" },
    { name: "SEMI", pattern: ";" }
  ];
  // Considera cada alternativa separadamente: RegExp do JS usa alternação
  // prioritária, não maximal munch. Nenhum padrão desta lista contém | literal.
  var matchers = rules.map(function (rule) {
    var alternatives = rule.name === "COMMENT" ? [rule.pattern] : rule.pattern.split("|");
    return alternatives.map(function (pattern) { return new RegExp("^(?:" + pattern + ")"); });
  });
  function scan(source, keepComments) {
    var out = [], offset = 0;
    while (offset < source.length) {
      var best = null, selected = null;
      rules.forEach(function (rule, i) {
        matchers[i].forEach(function (matcher) {
          var candidate = matcher.exec(source.slice(offset));
          // Não substituir em empate: a primeira regra permanece vencedora.
          if (candidate && (!best || candidate[0].length > best.length)) {
            best = candidate[0]; selected = rule;
          }
        });
      });
      if (source.slice(offset, offset + 2) === "/*" && (!selected || selected.name !== "COMMENT")) {
        throw new Error("Comentário não terminado na posição " + offset);
      }
      if (!best) throw new Error("Erro léxico na posição " + offset);
      if (selected.name !== "WS" && (keepComments || selected.name !== "COMMENT")) {
        out.push({ lexeme: best, label: selected.name, offset: offset });
      }
      offset += best.length;
    }
    return out;
  }
  C.cScannerExample = { source: src, rules: rules, scan: scan };
  EX.registry.add({
    id: "e-q05-tokens-c", num: "5", subject: "Compiladores - Lista E",
    section: "Scanner em C", title: "Categorias, comentários e tokens",
    type: "computacional", tags: ["lexico", "tokens", "flex", "comentarios"],
    hubDesc: "Definir padrões, distinguir maximal munch de desempate e conferir os tokens do código.",
    statement: "<p>O analisador léxico lê o programa e produz tokens com categoria e lexema, podendo acrescentar linha e coluna. Considere:</p>" +
      C.codeHtml(src) + "<ol type='a'><li>Defina as categorias sintáticas e os padrões (expressões regulares) de cada uma.</li><li>Defina a regex de comentários /* … */ em C (não aninhados). Seria possível redefinir a regex para permitir aninhamento?</li><li>Qual o resultado do analisador léxico para o trecho?</li></ol>",
    parts: [{ label: "Resolução", build: function () {
      var tokens = scan(src, true);
      return [
        C.codeStep({ title: "O scanner reconhece grafias", body: "<p>Espaços não viram tokens para o parser. O nome updateUppperBound mantém os três p do enunciado: o scanner o reconhece como ID, sem corrigir a grafia. Declarações ausentes ou inválidas pertencem às etapas posteriores.</p>", code: src, lang: "c" }),
        C.tableStep({ title: "(a) Categorias e padrões", body: "<p>Especificação suficiente para este trecho. Não é a lista completa de literais e operadores de C: por exemplo, não cobre expoentes ou sufixos numéricos. FLOAT é o nome da categoria; o literal 3.5 tem tipo double em C.</p>",
          headers: ["categoria", "regex"], rows: rules.map(function (rule) { return [rule.name, rule.pattern]; }) }),
        C.tableStep({ title: "Maior lexema primeiro; ordem só em empate", body: "<p>No contrato Flex-like, vence a regra que reconhece mais caracteres. Só quando o comprimento empata a ordem das regras decide. Não é preciso colocar FLOAT antes de INT nem ++ antes de + para ganhar por comprimento nesse modelo.</p>",
          headers: ["entrada", "candidatos", "decisão"], rows: [
            ["3.5", "FLOAT: 3.5 / INT: 3", "FLOAT: 3 caracteres vencem 1"],
            ["++", "++ / +", "++: 2 caracteres vencem 1"],
            ["if", "KW: if / ID: if", "KW: empate de 2, regra anterior"],
            ["iffy", "KW: if / ID: iffy", "ID: 4 caracteres vencem 2"]
          ] }),
        C.domStep("Não confundir Flex com a alternação de uma biblioteca", "<p>A alternação de uma regex em JavaScript pode escolher a primeira alternativa, mesmo que outra reconheça mais caracteres. Isso não é o contrato de escolha entre regras do Flex.</p>",
          "<p>O scanner didático desta página compara os comprimentos explicitamente e preserva a primeira regra somente em empate.</p><p>Referência: <a href='https://westes.github.io/flex/manual/Matching.html' target='_blank' rel='noopener noreferrer'>manual do Flex — Matching</a>.</p>"),
        C.domStep("(b) Comentário não aninhado", "<p>O corpo repete um caractere diferente de estrela ou uma sequência de estrelas seguida de um caractere que não é estrela nem barra. Assim, o corpo nunca engole o primeiro fechamento */.</p>",
          C.codeHtml(rules[1].pattern) + "<p>Reconhece /**/, /***/ e comentários com quebras de linha. Em /* a */ int x; /* b */, o primeiro comentário termina antes de int: não se usa um .* guloso que atravesse os dois comentários.</p>"),
        C.domStep("(b) Aninhamento arbitrário não é regular", "<p>Ao admitir /* internos, cada abertura exige um fechamento correspondente. Uma regex formal não mantém uma profundidade ilimitada; é necessário um contador ou uma pilha no reconhecedor.</p>",
          C.codeHtml("/* /* */ */\nprofundidade: 1 → 2 → 1 → 0") +
          "<p>Em tokens ABRE/FECHA, restringir a linguagem a ABRE* FECHA* resulta em ABREⁿ FECHAⁿ, que não é regular. Aninhamento com limite fixo poderia ser enumerado; aninhamento arbitrário, não. C não admite comentários de bloco aninhados.</p>"),
        { title: "(c) Fita de tokens: início", body: "<p>Para mostrar o reconhecimento léxico, incluímos COMMENT nesta visualização. Na saída usual para o parser, esse item é descartado.</p>", visual: {
          type: "svg", view: [760, 220], draw: function (svg) {
            var first = tokens.slice(0, 7).map(function (token) {
              return { lexeme: token.label === "COMMENT" ? "/* … */" : token.lexeme, label: token.label, w: token.lexeme === "updateScore" ? 130 : 76 };
            });
            C.tape(svg, first, { active: 0, viewH: 220 });
          }
        } },
        C.tableStep({ title: "(c) Sequência completa", body: "<p>São 42 itens incluindo COMMENT, ou 41 tokens sem comentários e espaços. A tabela é calculada a partir das mesmas regras mostradas acima; cada linha corresponde a um token.</p>",
          headers: ["#", "categoria", "lexema"], rows: tokens.map(function (t, i) { return [String(i + 1), t.label, t.lexeme]; }) }),
        C.domStep("Resposta", "<p>O scanner separa categorias e lexemas; não valida tipos, declaração dos identificadores nem a sintaxe da função.</p>",
          C.codeHtml(tokens.filter(function (t) { return t.label !== "COMMENT"; }).map(function (t) { return "⟨" + t.label + ", " + t.lexeme + "⟩"; }).join("\n")) +
          "<p>Esta é a saída sem COMMENT e sem WS. A tabela anterior inclui o comentário somente para demonstrar seu reconhecimento.</p>")
      ];
    } }]
  });
})();
