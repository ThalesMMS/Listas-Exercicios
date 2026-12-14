/*
 * Lista F, Q2 — Diagnosticar LL(1) e reescrever duas gramáticas.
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
      parts: [{ label: "Resolução", build: spec.build }],
    });
  }

  register({
    id: "f-q02-ll1-reescrever",
    num: "2",
    section: "Transformações LL(1)",
    title: "Duas gramáticas: LL(1) ou reescrever",
    tags: ["ll1", "fatoracao", "recursao-a-esquerda"],
    hubDesc: "Detectar recursão à esquerda e prefixo comum; obter gramáticas LL(1) equivalentes.",
    statement:
      "<p>(Cooper and Torczon 2ed, cap. 3, ex. 4 e 5) Para cada gramática, verifique se é LL(1). " +
      "Se não for, reescreva-a como LL(1) para a mesma linguagem.</p>" +
      "<p><strong>(a)</strong></p>" +
      "<pre class='formula'>L → R a | Q b a\n" +
      "R → a b a | c a b a | R b c\n" +
      "Q → b b c | b c</pre>" +
      "<p><strong>(b)</strong></p>" +
      "<pre class='formula'>A → B a\n" +
      "B → d a b | C b\n" +
      "C → c B | A c</pre>",
    build: function () {
      return [
        C.domStep(
          "Critério LL(1) em uma frase",
          "<p>Para cada não-terminal, os conjuntos de previsão (FIRST+ das alternativas) têm de ser disjuntos. " +
            "Recursão à esquerda e prefixo comum quebram isso de imediato.</p>",
          "<table class='ex-table'><thead><tr><th>sintoma</th><th>por que não é LL(1)</th></tr></thead><tbody>" +
            "<tr><td>A → A α | β</td><td>FIRST(Aα) contém FIRST(β); o parser não escolhe com 1 token</td></tr>" +
            "<tr><td>A → α β | α γ</td><td>ambas as alternativas começam por FIRST(α)</td></tr>" +
            "<tr><td>ciclo A → … → A</td><td>recursão indireta: o mesmo problema, escondido</td></tr>" +
            "</tbody></table>"
        ),
        C.domStep(
          "(a) Recursão à esquerda em R",
          "<p><code>R → R bc | aba | caba</code>. Enquanto o lookahead for <code>a</code> ou <code>c</code> ainda podemos estar no meio de um <code>R</code> maior. " +
            "Um parser preditivo não sabe quantas vezes aplicar <code>R → R bc</code>.</p>",
          C.codeHtml(
            "FIRST(R a) = FIRST(R) = {a, c}\n" +
              "FIRST(Q b a) = FIRST(Q) = {b}\n" +
              "L está ok — o problema é R (recursão) e Q (prefixo b)."
          )
        ),
        {
          title: "(a) Remover recursão e fatorar Q",
          body:
            "<p>R vira “base + cauda”: as bases <code>aba</code> e <code>caba</code> e o sufixo <code>(bc)*</code>.</p>" +
            "<p>Q tem prefixo comum <code>b</code>: adiamos a escolha entre <code>bc</code> e <code>c</code> para <code>Q'</code>.</p>",
          visual: {
            type: "svg",
            view: [700, 260],
            draw: function (svg) {
              svg.view(700, 260);
              C.box(svg, 40, 70, 240, 70, ["R → R bc | aba | caba"], { fill: "var(--red-soft)", stroke: "var(--red)" });
              svg.arrow(300, 105, 380, 105, { color: "var(--accent)", strokeWidth: 3 });
              C.box(svg, 390, 40, 280, 56, ["R  → aba R' | caba R'"], { fill: "var(--green-soft)", stroke: "var(--green)" });
              C.box(svg, 390, 120, 280, 56, ["R' → bc R' | ε"], { fill: "var(--green-soft)", stroke: "var(--green)" });
            },
          },
        },
        C.tableStep({
          title: "(a) FIRST+ da gramática reescrita",
          body:
            "<p>Agora cada escolha tem lookahead distinto. <code>FOLLOW(R') = {a}</code> porque <code>L → R a</code>.</p>",
          headers: ["produção", "FIRST+", "ok?"],
          rows: [
            ["L → R a", "{a, c}", { html: "<span class='ok'>disjunto de {b}</span>" }],
            ["L → Q b a", "{b}", { html: "<span class='ok'>ok</span>" }],
            ["R → aba R'", "{a}", { html: "<span class='ok'>ok</span>" }],
            ["R → caba R'", "{c}", { html: "<span class='ok'>ok</span>" }],
            ["R' → bc R'", "{b}", { html: "<span class='ok'>ok</span>" }],
            ["R' → ε", "{a}", { html: "<span class='ok'>{b} ∩ {a} = ∅</span>" }],
            ["Q' → bc | c", "{b} vs {c}", { html: "<span class='ok'>ok</span>" }],
          ],
        }),
        C.domStep(
          "(a) Gramática LL(1)",
          "<p>Equivalente e preditiva:</p>",
          C.codeHtml(
            "L  → R a | Q b a\n" +
              "R  → a b a R' | c a b a R'\n" +
              "R' → b c R' | ε\n" +
              "Q  → b Q'\n" +
              "Q' → b c | c"
          )
        ),
        {
          title: "(b) Ciclo indireto A → B → C → A",
          body:
            "<p>Não há <code>A → A …</code> na superfície, mas <code>A ⇒ B a ⇒ C b a ⇒ A c b a</code>.</p>" +
            "<p>Substituímos até aparecer recursão direta em <code>B</code>/<code>C</code> e depois mudamos o ponto de vista: " +
            "toda sentença de <code>A</code> é uma base (<code>daba</code> ou um bloco <code>c B ba</code>) seguida de <code>(cba)*</code>.</p>",
          visual: {
            type: "svg",
            view: [680, 240],
            draw: function (svg) {
              svg.view(680, 240);
              C.box(svg, 60, 80, 140, 60, ["A → B a"], {});
              C.box(svg, 270, 80, 160, 60, ["B → dab | C b"], {});
              C.box(svg, 500, 80, 140, 60, ["C → cB | Ac"], {});
              svg.arrow(200, 110, 270, 110, { color: "var(--orange)", strokeWidth: 3 });
              svg.arrow(430, 110, 500, 110, { color: "var(--orange)", strokeWidth: 3 });
              svg.path("M 570 140 C 400 220 180 220 130 140", { stroke: "var(--red)", strokeWidth: 2.5, fill: "none" });
              svg.text(340, 210, "ciclo A → … → A", { size: 14, color: "var(--red)" });
            },
          },
        },
        C.domStep(
          "(b) Forma LL(1) equivalente",
          "<p>Fatoramos o <code>a</code> final de <code>A → B a</code> junto com os sufixos <code>acb</code>, " +
            "para o parser não precisar distinguir “<code>a</code> de <code>A</code>” de “<code>a</code> de <code>acb</code>” com um token só.</p>",
          C.codeHtml(
            "A → d a b a U | c B b a U\n" +
              "U → c b a U | ε\n" +
              "B → d a b V | c B b V\n" +
              "V → a c b V | ε"
          ) +
            "<p><code>U</code> é <code>(cba)*</code> no fim de <code>A</code>. <code>V</code> é <code>(acb)*</code> no fim de <code>B</code>.</p>" +
            "<div class='ex-callout warn'><div class='ex-callout-title'>Por que não parar em B'?</div>" +
            "<code>B → dab B' | c B b B'</code> com <code>B' → acb B' | ε</code> gera a mesma linguagem, mas <code>FOLLOW(B')</code> contém <code>a</code> (de <code>A → B a</code>). " +
            "Aí <code>FIRST+(B' → ε)</code> e <code>FIRST+(B' → acb B')</code> compartilham <code>a</code> — não é LL(1). Por isso absorvemos o <code>a</code> final em <code>U</code>.</div>"
        ),
        C.tableStep({
          title: "(b) FIRST+ — agora disjuntos",
          body:
            "<p><code>FOLLOW(U) = {$}</code> (A é inicial). <code>FOLLOW(V) = {b}</code>, porque <code>B</code> só aparece em <code>c B ba U</code>.</p>",
          headers: ["produção", "FIRST+", "conflito?"],
          rows: [
            ["A → daba U", "{d}", { html: "<span class='ok'>não</span>" }],
            ["A → c B ba U", "{c}", { html: "<span class='ok'>não</span>" }],
            ["U → cba U", "{c}", { html: "<span class='ok'>não</span>" }],
            ["U → ε", "{$}", { html: "<span class='ok'>{c} ∩ {$} = ∅</span>" }],
            ["B → dab V", "{d}", { html: "<span class='ok'>não</span>" }],
            ["B → c B b V", "{c}", { html: "<span class='ok'>não</span>" }],
            ["V → acb V", "{a}", { html: "<span class='ok'>não</span>" }],
            ["V → ε", "{b}", { html: "<span class='ok'>{a} ∩ {b} = ∅</span>" }],
          ],
        }),
        C.domStep(
          "Resposta",
          "<p>Nenhuma das duas gramáticas originais é LL(1). As reescritas acima são.</p>",
          "<div class='ex-callout tip'><div class='ex-callout-title'>Resposta</div>" +
            "<p><b>(a)</b> Não. Recursão à esquerda em <code>R</code> e prefixo comum em <code>Q</code>. " +
            "LL(1): <code>R → aba R' | caba R'</code>, <code>R' → bc R' | ε</code>, <code>Q → b Q'</code>, <code>Q' → bc | c</code>.</p>" +
            "<p><b>(b)</b> Não. Recursão indireta <code>A–B–C</code>. LL(1): bases <code>daba</code> / <code>c B ba</code> com caudas <code>(cba)*</code> e <code>(acb)*</code>.</p></div>"
        ),
      ];
    },
  });
})();
