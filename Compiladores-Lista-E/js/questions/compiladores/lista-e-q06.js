/* Lista E, Q6 — typedef exige contexto; lexer hack é uma estratégia. */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;
  EX.registry.add({
    id: "e-q06-typedef-scanner", num: "6", subject: "Compiladores - Lista E",
    section: "Scanner em C", title: "typedef influencia o analisador léxico?",
    type: "conceitual", tags: ["lexico", "typedef", "c"],
    hubDesc: "Separar o padrão dos identificadores da resolução contextual de nomes de tipos.",
    statement: "<p>Em C, typedef permite introduzir novos nomes de tipos:</p>" +
      C.codeHtml("typedef int inteiro;\ninteiro x;\nint inteiro;") +
      "<p>A presença da palavra-chave typedef e seu valor semântico influenciam na construção do analisador léxico?</p>",
    parts: [{ label: "Resolução", build: function () { return [
      C.codeStep({ title: "Mesma grafia, papéis distintos", body: "<p>typedef é uma palavra-chave fixa. inteiro é um identificador cuja grafia continua casando com a mesma regex. O papel de nome de tipo depende da declaração anterior e do escopo visível.</p>",
        code: "typedef int inteiro;  // introduz o nome\ninteiro x;            // usa inteiro como tipo\nint inteiro;          // tenta declarar um objeto com o mesmo nome", lang: "c" }),
      C.tableStep({ title: "O que muda após a declaração?", body: "<p>O nome que está sendo introduzido não era um typedef antes da declaração. Depois, usos desse nome podem ser reconhecidos como referências ao tipo, respeitando o escopo.</p>",
        headers: ["ocorrência", "papel", "informação necessária"], rows: [
          ["typedef int inteiro;", "declarador: define o alias", "registrar a declaração"],
          ["inteiro x;", "especificador de tipo", "buscar inteiro no escopo"],
          ["int inteiro;", "declarador de objeto", "verificar colisão com a declaração anterior"]
        ] }),
      { title: "Estratégia 1: lexer hack", body: "<p>Numa implementação tradicional, o scanner consulta a tabela de símbolos e pode retornar TYPE_NAME em vez de ID para usos de um typedef visível. O parser alimenta essa tabela ao reconhecer as declarações.</p><p>A consulta precisa respeitar escopo e contexto de declaração; não é uma troca global e permanente de toda ocorrência da grafia.</p>", visual: {
        type: "svg", view: [700, 260], draw: function (svg) {
          svg.view(700, 260);
          C.box(svg, 25, 85, 160, 80, ["scanner", "identificador"], {});
          svg.arrow(190, 125, 235, 125, { color: "var(--accent)" });
          C.box(svg, 240, 75, 210, 100, ["símbolos / escopo", "tipo ou outro nome?"], {});
          svg.arrow(455, 125, 500, 125, { color: "var(--accent)" });
          C.box(svg, 505, 85, 170, 80, ["TYPE_NAME ou ID", "para o parser"], {});
        }
      } },
      C.domStep("Estratégia 2: resolver no parser", "<p>Também é possível devolver ID no lexer e deixar o parser consultar a informação semântica de escopo. O Clang documenta essa separação: o lexer não distingue nomes de tipos de nomes de variáveis.</p>",
        C.codeHtml("lexer: inteiro → ID\nparser + símbolos: ID refere-se a um tipo neste contexto?") +
        "<p>O parser também pode produzir tokens de anotação com informação já resolvida. Portanto, tokens diferentes produzidos pelo scanner não são uma exigência universal de C.</p><p>Referência: <a href='https://clang.llvm.org/docs/InternalsManual.html#the-token-class' target='_blank' rel='noopener noreferrer'>Clang Internals Manual — Token e Annotation Tokens</a>.</p>"),
      C.codeStep({ title: "Mesmo escopo não é o mesmo que escopo interno", body: "<p>No trecho do enunciado, interpretado num mesmo escopo, int inteiro; conflita com o typedef. Em um bloco interno, um objeto pode ocultar o nome do tipo. A tabela precisa restaurar a visibilidade ao sair do bloco.</p>",
        code: "typedef int inteiro;\nvoid f(void) {\n  int inteiro;  // objeto em outro escopo: oculta o typedef\n  inteiro = 1;\n}\ninteiro x;      // aqui o typedef continua visível", lang: "c" }),
      C.domStep("Resposta", "<p>typedef influencia a organização da análise, pois reconhecer usos de nomes de tipos exige informação contextual. Isso não altera a regex estática dos identificadores.</p>",
        "<div class='ex-callout tip'><div class='ex-callout-title'>Conclusão</div><p><b>Com lexer hack:</b> a classificação feita pelo scanner depende da tabela de símbolos. <b>Com resolução no parser:</b> o scanner pode continuar retornando ID. A necessidade de contexto é real; localizar essa decisão no lexer é uma escolha de implementação, não uma obrigação da linguagem.</p></div>")
    ]; } }]
  });
})();
