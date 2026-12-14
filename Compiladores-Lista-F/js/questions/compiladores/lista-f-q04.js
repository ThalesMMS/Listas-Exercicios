/*
 * Lista F, Q4 — FIRST, FOLLOW, FIRST+, LL(1), descida recursiva e panic-mode.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;

  function register(spec) {
    EX.registry.add({
      id: spec.id,
      num: spec.num,
      subject: "Compiladores - Lista F",
      section: spec.section,
      title: spec.title,
      type: spec.type || "computacional",
      tags: spec.tags || [],
      hubDesc: spec.hubDesc,
      statement: spec.statement,
      parts: spec.parts,
    });
  }

  var G =
    "Program    → Stmt Program | ε\n" +
    "Stmt       → Assign | Cond\n" +
    "Assign     → Lval := Rval ;\n" +
    "Lval       → * Rval | id\n" +
    "Rval       → Lval | num\n" +
    "Cond       → if Cmp then Stmt MaybeElse\n" +
    "MaybeElse  → end | else Stmt end\n" +
    "Cmp        → Rval Op Rval\n" +
    "Op         → < | <= | > | >= | =";

  function buildSets() {
    return [
      C.domStep(
        "Gramática e tokens",
        "<p>Terminais: <code>id num := * ; if then end else &lt; &lt;= &gt; &gt;= =</code>. " +
          "<code>:=</code> é um token só, distinto de <code>=</code>.</p>" +
          "<p><code>MaybeElse</code> usa <code>end</code> explícito: não há dangling else.</p>",
        C.codeHtml(G)
      ),
      C.tableStep({
        title: "(a) FIRST",
        body:
          "<p>Começamos pelos não-terminais que só produzem terminais e subimos. " +
          "<code>Program</code> é o único anulável.</p>",
        headers: ["não-terminal", "FIRST"],
        rows: [
          ["Op", "{ <, <=, >, >=, = }"],
          ["Lval", "{ *, id }"],
          ["Rval", "{ *, id, num }"],
          ["Assign", "{ *, id }"],
          ["Cmp", "{ *, id, num }"],
          ["MaybeElse", "{ end, else }"],
          ["Cond", "{ if }"],
          ["Stmt", "{ *, id, if }"],
          ["Program", "{ *, id, if, ε }"],
        ],
      }),
      C.tableStep({
        title: "(b) FOLLOW — dependências",
        body:
          "<p><code>Lval</code> e <code>Rval</code> alimentam um ao outro: <code>Rval → Lval</code> e <code>Lval → * Rval</code>.</p>" +
          "<p>Depois de <code>Rval</code> também podem vir <code>;</code>, um <code>Op</code> ou <code>then</code>.</p>",
        headers: ["não-terminal", "FOLLOW"],
        rows: [
          ["Program", "{ $ }"],
          ["Stmt", "{ *, id, if, end, else, $ }"],
          ["Assign", "{ *, id, if, end, else, $ }"],
          ["Cond", "{ *, id, if, end, else, $ }"],
          ["Lval", "{ :=, ;, <, <=, >, >=, =, then }"],
          ["Rval", "{ :=, ;, <, <=, >, >=, =, then }"],
          ["MaybeElse", "{ *, id, if, end, else, $ }"],
          ["Cmp", "{ then }"],
          ["Op", "{ *, id, num }"],
        ],
      }),
      C.tableStep({
        title: "(c) FIRST+ das produções",
        body:
          "<p>FIRST+(A → α) = FIRST(α) se ε ∉ FIRST(α); senão (FIRST(α)\\{ε}) ∪ FOLLOW(A).</p>" +
          "<p>Só <code>Program → ε</code> usa FOLLOW.</p>",
        headers: ["produção", "FIRST+"],
        rows: [
          ["Program → Stmt Program", "{ *, id, if }"],
          ["Program → ε", "{ $ }"],
          ["Stmt → Assign", "{ *, id }"],
          ["Stmt → Cond", "{ if }"],
          ["Assign → Lval := Rval ;", "{ *, id }"],
          ["Lval → * Rval", "{ * }"],
          ["Lval → id", "{ id }"],
          ["Rval → Lval", "{ *, id }"],
          ["Rval → num", "{ num }"],
          ["Cond → if Cmp then Stmt MaybeElse", "{ if }"],
          ["MaybeElse → end", "{ end }"],
          ["MaybeElse → else Stmt end", "{ else }"],
          ["Cmp → Rval Op Rval", "{ *, id, num }"],
          ["Op → < | <= | > | >= | =", "cada um singleton"],
        ],
      }),
      C.domStep(
        "(d) A gramática é LL(1)",
        "<p>Em cada não-terminal, as alternativas têm FIRST+ disjuntos. O <code>end</code> explícito evita o conflito do else pendurado.</p>",
        "<div class='ex-callout tip'><div class='ex-callout-title'>Resposta (d)</div>" +
          "<p><b>Sim, é LL(1).</b> Não é preciso transformar. Conferência rápida:</p>" +
          "<ul>" +
          "<li><code>Program</code>: {*, id, if} ∩ {$} = ∅</li>" +
          "<li><code>Stmt</code>: {*, id} ∩ {if} = ∅</li>" +
          "<li><code>Rval</code>: {*, id} ∩ {num} = ∅</li>" +
          "<li><code>MaybeElse</code>: {end} ∩ {else} = ∅</li>" +
          "</ul></div>"
      ),
    ];
  }

  var rdCode =
    "void Program() {\n" +
    "  if (la == ID || la == STAR || la == IF) { Stmt(); Program(); }\n" +
    "  else if (la == EOI) { /* ε */ }\n" +
    "  else error(Program);\n" +
    "}\n" +
    "void Stmt() {\n" +
    "  if (la == ID || la == STAR) Assign();\n" +
    "  else if (la == IF) Cond();\n" +
    "  else error(Stmt);\n" +
    "}\n" +
    "void Assign() {\n" +
    "  Lval(); match(ASSIGN); Rval(); match(SEMI);\n" +
    "}\n" +
    "void Lval() {\n" +
    "  if (la == STAR) { match(STAR); Rval(); }\n" +
    "  else if (la == ID) match(ID);\n" +
    "  else error(Lval);\n" +
    "}\n" +
    "void Rval() {\n" +
    "  if (la == ID || la == STAR) Lval();\n" +
    "  else if (la == NUM) match(NUM);\n" +
    "  else error(Rval);\n" +
    "}\n" +
    "void Cond() {\n" +
    "  match(IF); Cmp(); match(THEN); Stmt(); MaybeElse();\n" +
    "}\n" +
    "void MaybeElse() {\n" +
    "  if (la == END) match(END);\n" +
    "  else if (la == ELSE) { match(ELSE); Stmt(); match(END); }\n" +
    "  else error(MaybeElse);\n" +
    "}\n" +
    "void Cmp() { Rval(); Op(); Rval(); }\n" +
    "void Op() {\n" +
    "  if (la==LT||la==LE||la==GT||la==GE||la==EQ) match(la);\n" +
    "  else error(Op);\n" +
    "}";

  function buildParser() {
    return [
      C.domStep(
        "(e) Contrato da descida recursiva",
        "<p>Cada não-terminal vira uma função. O lookahead escolhe a alternativa pelo FIRST+. " +
          "<code>match(t)</code> consome <code>t</code> ou chama o erro.</p>",
        "<div class='ex-callout tip'><div class='ex-callout-title'>Esqueleto</div>" +
          "<pre class='formula'>void A() {\n  if (la ∈ FIRST+(A → α)) parse α;\n  else if (la ∈ FIRST+(A → β)) parse β;\n  else error(A);\n}</pre></div>"
      ),
      C.codeStep({
        title: "(e) Analisador descendente",
        body:
          "<p>As funções abaixo são o parser da gramática original (já LL(1)). " +
          "<code>error(X)</code> entra no panic-mode do item (f), sincronizando em FOLLOW(X).</p>",
        code: rdCode,
        lang: "c",
      }),
      C.domStep(
        "Sincronização pelo FOLLOW",
        "<p>No panic-mode pedido: ao detectar erro em <code>X</code>, descartamos tokens até achar um de FOLLOW(X) (ou <code>$</code>) e retornamos. " +
          "O caller continua como se <code>X</code> tivesse sido reconhecido.</p>",
        "<pre class='formula'>void error(X) {\n  report(\"erro em \" + X);\n  while (la ∉ FOLLOW(X) ∪ {$}) advance();\n}</pre>"
      ),
    ];
  }

  function buildErrors() {
    var entrada =
      "id := num if id < id then id := num ; if id < then * id := num ; end";
    return [
      C.codeStep({
        title: "(f) Entrada tokenizada",
        body:
          "<p>Não há <code>;</code> entre o primeiro <code>num</code> e o <code>if</code>. " +
          "No segundo <code>if</code>, falta o segundo <code>Rval</code> do <code>&lt;</code>. " +
          "O primeiro <code>if</code> também não vê <code>end</code>/<code>else</code> depois do <code>then</code>-stmt.</p>",
        code: entrada,
      }),
      C.tableStep({
        title: "Trace com panic-mode",
        body:
          "<p>A pilha de chamadas começa em <code>Program</code>. Cada erro descarta até FOLLOW do não-terminal corrente e retorna.</p>",
        headers: ["#", "foco", "lookahead", "o que acontece"],
        rows: [
          ["1", "Assign", "id := num  if …", "Lval, :=, Rval ok; match(';') vê if"],
          ["2", "erro 1", "if", { html: "<code>;</code> ausente. FOLLOW(Assign) contém <code>if</code> → sincroniza e volta" }],
          ["3", "Program", "if …", "segundo Stmt: Cond"],
          ["4", "Cond", "if id < id then id := num ; if …", "Cmp ok; then; Assign do then ok"],
          ["5", "MaybeElse", "if", { html: "esperava <code>end</code> ou <code>else</code>" }],
          ["6", "erro 2", "if", { html: "FOLLOW(MaybeElse) contém <code>if</code> → sincroniza (falta <code>end</code>)" }],
          ["7", "Program", "if id < then …", "terceiro Stmt: Cond"],
          ["8", "Cmp", "id < then", "Rval e Op ok; 2º Rval vê then"],
          ["9", "erro 3", "then", { html: "FOLLOW(Rval) contém <code>then</code> → falta o 2º operando" }],
          ["10", "Cond", "then * id := num ; end", "match then; Stmt = Assign ok; MaybeElse → end"],
        ],
      }),
      {
        title: "Onde a fita quebra",
        body:
          "<p>Três pontos vermelhos: ponto-e-vírgula omitido, <code>end</code> omitido, operando omitido. " +
          "O FOLLOW como conjunto de sincronização <em>não inventa</em> o token faltante — só evita que o parser desmorone.</p>",
        visual: {
          type: "svg",
          draw: function (svg) {
            C.tape(svg, [
              { lexeme: "id:=num", label: "Assign", w: 90 },
              { lexeme: "??", label: "falta ';'", w: 78, color: "var(--red)" },
              { lexeme: "if id<id then", label: "Cond", w: 130 },
              { lexeme: "id:=num;", label: "Stmt", w: 96 },
              { lexeme: "??", label: "falta end", w: 84, color: "var(--red)" },
              { lexeme: "if id<", label: "Cond", w: 80 },
              { lexeme: "??", label: "Rval", w: 64, color: "var(--red)" },
              { lexeme: "then *id:=num; end", label: "resto ok", w: 170 },
            ], { active: 1, viewH: 230 });
          },
        },
      },
      C.domStep(
        "Resposta (f)",
          "<p>Três erros, todos recuperados porque o lookahead já pertencia ao FOLLOW do não-terminal que falhou — nenhum token extra foi descartado além do buraco.</p>",
        "<div class='ex-callout tip'><div class='ex-callout-title'>Erros identificados</div>" +
          "<ol>" +
          "<li>Falta <code>;</code> após o primeiro <code>id := num</code> (em <code>Assign</code>).</li>" +
          "<li>Falta <code>end</code> (ou <code>else … end</code>) após o <code>then</code>-stmt do primeiro <code>if</code> (em <code>MaybeElse</code>).</li>" +
          "<li>Falta o segundo <code>Rval</code> em <code>if id &lt; then</code> (em <code>Rval</code> / <code>Cmp</code>).</li>" +
          "</ol>" +
          "<p>Depois do terceiro erro o parser consome <code>then * id := num ; end</code> e aceita o restante.</p></div>"
      ),
    ];
  }

  register({
    id: "f-q04-first-follow-rd",
    num: "4",
    section: "Análise sintática LL(1)",
    title: "FIRST, FOLLOW, descida recursiva e erros",
    tags: ["first", "follow", "ll1", "parsing", "panic-mode"],
    hubDesc: "Montar FIRST/FOLLOW/FIRST+, ver que a gramática já é LL(1) e simular panic-mode.",
    statement:
      "<p>Considere a gramática de atribuições e condicionais:</p>" +
      "<pre class='formula'>" + G + "</pre>" +
      "<ol type='a'>" +
      "<li>Construa o conjunto FIRST.</li>" +
      "<li>Construa o conjunto FOLLOW.</li>" +
      "<li>Construa o conjunto FIRST+ das regras de produção.</li>" +
      "<li>A gramática é LL(1)? Justifique com FIRST+. Se não for, transforme-a em LL(1).</li>" +
      "<li>Implemente um analisador descendente recursivo.</li>" +
      "<li>Entrada: <code>id := num if id &lt; id then id := num; if id &lt; then *id := num; end</code>. " +
      "Usando FOLLOW de cada não-terminal como conjunto de sincronização, quais erros são identificados?</li>" +
      "</ol>",
    parts: [
      { label: "FIRST / FOLLOW", build: buildSets },
      { label: "Parser", build: buildParser },
      { label: "Erros", build: buildErrors },
    ],
  });
})();
