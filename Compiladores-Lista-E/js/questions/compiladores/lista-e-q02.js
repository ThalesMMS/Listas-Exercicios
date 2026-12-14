/*
 * Lista E, Q2 — Construir AFDs para três linguagens.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;

  function register(spec) {
    EX.registry.add({
      id: spec.id,
      num: spec.num,
      subject: "Compiladores - Lista E",
      section: spec.section,
      title: spec.title,
      type: spec.type || "computacional",
      tags: spec.tags || [],
      hubDesc: spec.hubDesc,
      statement: spec.statement,
      parts: [{ label: "Resolução", build: spec.build }],
    });
  }

  function faStep(title, body, spec, opts) {
    opts = opts || {};
    return {
      title: title,
      body: body,
      visual: {
        type: "svg",
        view: opts.view || [760, 360],
        draw: function (svg) {
          EX.Diagram.automaton(svg, spec, {
            view: opts.view || [760, 360],
            activeState: opts.activeState,
            activeTransition: opts.activeTransition,
          });
        },
      },
    };
  }

  var dfaA = {
    start: "q0",
    states: [
      { id: "q0", label: "ε", x: 70, y: 180 },
      { id: "qA", label: "a", x: 200, y: 80 },
      { id: "qB", label: "b", x: 200, y: 260 },
      { id: "qBA", label: "ba", x: 360, y: 260 },
      { id: "qBAB", label: "bab", x: 520, y: 260 },
      { id: "qF", label: "ok", x: 520, y: 80, accepting: true },
      { id: "⊥", x: 70, y: 300 },
    ],
    transitions: [
      { from: "q0", to: "qA", label: "a" },
      { from: "q0", to: "⊥", label: "b" },
      { from: "⊥", to: "⊥", label: "a, b" },
      { from: "qA", to: "qA", label: "a" },
      { from: "qA", to: "qB", label: "b" },
      { from: "qB", to: "qBA", label: "a" },
      { from: "qB", to: "qB", label: "b" },
      { from: "qBA", to: "qA", label: "a" },
      { from: "qBA", to: "qBAB", label: "b" },
      { from: "qBAB", to: "qF", label: "a" },
      { from: "qBAB", to: "qB", label: "b" },
      { from: "qF", to: "qF", label: "a, b" },
    ],
  };

  var dfaB = {
    start: "z",
    states: [
      { id: "z", label: "ε", x: 80, y: 200 },
      { id: "d0", label: "…0", x: 80, y: 80 },
      { id: "d1", label: "…1", x: 240, y: 200 },
      { id: "d11", label: "…11", x: 400, y: 200 },
      { id: "ok1", label: "111", x: 560, y: 200, accepting: true },
      { id: "ok0", label: "111·0", x: 560, y: 80, accepting: true },
      { id: "⊥", x: 240, y: 80 },
    ],
    transitions: [
      { from: "z", to: "d0", label: "0" },
      { from: "z", to: "d1", label: "1" },
      { from: "d0", to: "⊥", label: "0" },
      { from: "d0", to: "d1", label: "1" },
      { from: "d1", to: "d0", label: "0" },
      { from: "d1", to: "d11", label: "1" },
      { from: "d11", to: "d0", label: "0" },
      { from: "d11", to: "ok1", label: "1" },
      { from: "ok1", to: "ok0", label: "0" },
      { from: "ok1", to: "ok1", label: "1" },
      { from: "ok0", to: "⊥", label: "0" },
      { from: "ok0", to: "ok1", label: "1" },
      { from: "⊥", to: "⊥", label: "0, 1" },
    ],
  };

  var dfaC = {
    start: "00",
    states: [
      { id: "00", label: "(0,0)", x: 120, y: 70, accepting: true },
      { id: "01", label: "(0,1)", x: 320, y: 70 },
      { id: "02", label: "(0,2)", x: 520, y: 70 },
      { id: "10", label: "(1,0)", x: 120, y: 240 },
      { id: "11", label: "(1,1)", x: 320, y: 240, accepting: true },
      { id: "12", label: "(1,2)", x: 520, y: 240 },
    ],
    transitions: [
      { from: "00", to: "10", label: "a" },
      { from: "00", to: "01", label: "b" },
      { from: "01", to: "11", label: "a" },
      { from: "01", to: "02", label: "b" },
      { from: "02", to: "12", label: "a" },
      { from: "02", to: "00", label: "b" },
      { from: "10", to: "00", label: "a" },
      { from: "10", to: "11", label: "b" },
      { from: "11", to: "01", label: "a" },
      { from: "11", to: "12", label: "b" },
      { from: "12", to: "02", label: "a" },
      { from: "12", to: "10", label: "b" },
    ],
  };

  register({
    id: "e-q02-construir-afd",
    num: "2",
    section: "Autômatos finitos",
    title: "Construir AFDs para três linguagens",
    tags: ["lexico", "afd", "substring", "modulo"],
    hubDesc: "Projetar estados que memorizam prefixo, fator proibido e paridade conjunta.",
    statement:
      "<p>(Cooper and Torczon 2ed, cap. 2, ex. 2) Construa um AFD que reconheça cada linguagem:</p>" +
      "<ol>" +
      "<li><code>{ w ∈ {a,b}* | w começa com a e contém baba como substring }</code></li>" +
      "<li><code>{ w ∈ {0,1}* | w contém 111 como substring e não contém 00 }</code></li>" +
      "<li><code>{ w ∈ {a,b,c}* | (#a mod 2) = (#b mod 3) }</code></li>" +
      "</ol>",
    build: function () {
      return [
        C.domStep(
          "Estados como memória finita",
          "<p>Um AFD só lembra o que cabe em um número finito de estados. Para cada item, escolhemos a memória mínima.</p>",
          "<table class='ex-table'><thead><tr><th>item</th><th>o que lembrar</th></tr></thead><tbody>" +
            "<tr><td>(a)</td><td>já começou com <code>a</code>? progresso em <code>baba</code>?</td></tr>" +
            "<tr><td>(b)</td><td>progresso em <code>111</code>; o último bit foi <code>0</code>?</td></tr>" +
            "<tr><td>(c)</td><td>par <code>(#a mod 2, #b mod 3)</code> — 6 estados</td></tr>" +
            "</tbody></table>"
        ),
        faStep(
          "(a) Começar com a é obrigatório",
          "<p>O primeiro símbolo decide tudo: <code>b</code> cai no poço <code>⊥</code>. Com <code>a</code> entramos no rastreador de <code>baba</code>.</p>" +
            "<p>Os rótulos dos estados são o sufixo relevante, não a cadeia inteira.</p>",
          dfaA,
          { view: [640, 360], activeState: "q0" }
        ),
        faStep(
          "(a) Progresso em baba",
          "<p>De <code>a</code>, um <code>b</code> inicia o padrão. Falhas usam o maior sufixo que ainda é prefixo de <code>baba</code>: " +
            "<code>bab</code>+<code>b</code> termina em <code>b</code>, então volta ao estado <code>b</code>.</p>" +
            "<p>Ao completar <code>baba</code> vamos a <code>ok</code> e o laço <code>a,b</code> aceita o sufixo.</p>",
          dfaA,
          { view: [640, 360], activeState: "qF", activeTransition: ["qBAB", "qF"] }
        ),
        C.domStep(
          "(a) Resposta",
          "<p>Qualquer AFD equivalente serve. Este tem 7 estados e é total sobre <code>{a,b}</code>.</p>",
          "<div class='ex-callout tip'><div class='ex-callout-title'>AFD (a)</div>" +
            "<p>Poço se o primeiro símbolo é <code>b</code>. Caso contrário, estados de progresso " +
            "<code>ε/a/b/ba/bab/ok</code> para o fator <code>baba</code>.</p>" +
            "<p>Aceita: <code>ababa</code>, <code>aababa</code>. Rejeita: <code>baba</code> (começa com b), <code>aabb</code>.</p></div>"
        ),
        faStep(
          "(b) Dois invariantes ao mesmo tempo",
          "<p>Precisamos <span class='accent'>já ter visto 111</span> e <span class='no'>nunca 00</span>.</p>" +
            "<p>Enquanto não vimos <code>111</code>, os estados <code>ε / …1 / …11</code> medem o bloco de <code>1</code>s. " +
            "Qualquer <code>0</code> isolado é permitido; o segundo <code>0</code> vai ao poço.</p>",
          dfaB,
          { view: [680, 320], activeState: "d11" }
        ),
        faStep(
          "(b) Depois de 111, ainda sem 00",
          "<p>Os estados verdes <code>111</code> e <code>111·0</code> aceitam. Um <code>0</code> após aceite exige <code>1</code> em seguida; <code>00</code> ainda mata a cadeia.</p>",
          dfaB,
          { view: [680, 320], activeState: "ok1" }
        ),
        C.domStep(
          "(b) Resposta",
          "<p>A linguagem é a interseção de “contém 111” com “não contém 00”, ambas regulares.</p>",
          "<div class='ex-callout tip'><div class='ex-callout-title'>AFD (b)</div>" +
            "<p>7 estados: progresso <code>0/1/11</code> sem aceite, dois estados de aceite (último bit 0 ou 1) e um poço para <code>00</code>.</p>" +
            "<p>Aceita: <code>111</code>, <code>10111</code>, <code>11101</code>. Rejeita: <code>11</code>, <code>11011</code> (não contém 111), <code>11100</code> (contém 00).</p></div>"
        ),
        {
          title: "(c) Produto de dois módulos",
          body:
            "<p><code>#a mod 2</code> tem 2 valores; <code>#b mod 3</code> tem 3. O AFD é o produto: 6 pares <code>(i,j)</code>.</p>" +
            "<p>A igualdade pedida só é possível quando ambos valem 0 ou ambos valem 1. Nunca quando <code>#b ≡ 2 (mod 3)</code>.</p>",
          visual: {
            type: "svg",
            view: [640, 300],
            draw: function (svg) {
              svg.view(640, 300);
              C.box(svg, 40, 90, 160, 70, ["#a mod 2", "0 ou 1"], { fill: "var(--accent-soft)", stroke: "var(--accent)", mono: false });
              svg.text(250, 125, "×", { size: 28, weight: 700, color: "var(--ink-dim)" });
              C.box(svg, 290, 90, 160, 70, ["#b mod 3", "0, 1 ou 2"], { fill: "var(--purple-soft)", stroke: "var(--purple)", mono: false });
              svg.arrow(470, 125, 530, 125, { color: "var(--green)", strokeWidth: 3 });
              C.box(svg, 540, 90, 80, 70, ["6", "estados"], { fill: "var(--green-soft)", stroke: "var(--green)", mono: false });
            },
          },
        },
        faStep(
          "(c) Transições do produto",
          "<p><code>a</code> troca a linha (bit de <code>#a</code>). <code>b</code> avança a coluna (mod 3). " +
            "<code>c</code> é um laço em todo estado — não muda contagens; omitimos os laços no desenho para caber.</p>" +
            "<p>Aceitam <code>(0,0)</code> — inclusive <code>ε</code> — e <code>(1,1)</code>.</p>",
          dfaC,
          { view: [640, 320], activeState: "00" }
        ),
        C.domStep(
          "Respostas compactas",
          "<p>Os três AFDs usam o mesmo truque: o estado <em>é</em> o resumo que a linguagem exige.</p>",
          "<div class='ex-callout tip'><div class='ex-callout-title'>Resposta</div>" +
            "<ol>" +
            "<li>AFD com poço para prefixo <code>b</code> e progresso em <code>baba</code>.</li>" +
            "<li>AFD produto “progresso em 111” × “último foi 0?”, com poço para <code>00</code>.</li>" +
            "<li>AFD de 6 estados <code>(#a mod 2, #b mod 3)</code>; aceita <code>(0,0)</code> e <code>(1,1)</code>; <code>c</code> é laço.</li>" +
            "</ol></div>"
        ),
      ];
    },
  });
})();
