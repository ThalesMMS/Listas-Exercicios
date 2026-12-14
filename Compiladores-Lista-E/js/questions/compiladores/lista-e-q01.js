/* Lista E, Q1 — Linguagens dos autômatos do enunciado. */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;
  var faA = {
    start: "s0",
    states: [
      { id: "s0", x: 160, y: 170, accepting: true },
      { id: "s1", x: 400, y: 70 },
      { id: "s2", x: 400, y: 270, accepting: true }
    ],
    transitions: [
      { from: "s0", to: "s1", label: "a" },
      { from: "s1", to: "s1", label: "a, b" },
      { from: "s0", to: "s2", label: "a" },
      { from: "s2", to: "s2", label: "a" },
      { from: "s2", to: "s0", label: "b" }
    ]
  };
  var faB = {
    start: "s0",
    states: [
      { id: "s0", x: 140, y: 170 },
      { id: "s1", x: 320, y: 70 },
      { id: "s2", x: 320, y: 270 },
      { id: "s3", x: 520, y: 170, accepting: true }
    ],
    transitions: [
      { from: "s0", to: "s1", label: "0" },
      { from: "s1", to: "s0", label: "1" },
      { from: "s1", to: "s3", label: "0" },
      { from: "s0", to: "s2", label: "1" },
      { from: "s2", to: "s0", label: "0" },
      { from: "s2", to: "s3", label: "1" },
      { from: "s3", to: "s3", label: "0, 1" }
    ]
  };
  var faC = {
    start: "s0",
    states: [
      { id: "s0", x: 60, y: 180 }, { id: "s1", x: 160, y: 180 },
      { id: "s2", x: 260, y: 180 }, { id: "s3", x: 360, y: 180 },
      { id: "s4", x: 460, y: 180 }, { id: "s5", x: 560, y: 180 },
      { id: "s6", x: 670, y: 180, accepting: true }
    ],
    transitions: [
      { from: "s0", to: "s0", label: "b" },
      { from: "s0", to: "s1", label: "a" },
      { from: "s1", to: "s0", label: "b" },
      { from: "s1", to: "s2", label: "a" },
      { from: "s2", to: "s2", label: "a" },
      { from: "s2", to: "s3", label: "b" },
      { from: "s3", to: "s3", label: "a" },
      { from: "s3", to: "s4", label: "b" },
      { from: "s4", to: "s4", label: "b" },
      { from: "s4", to: "s5", label: "a" },
      { from: "s5", to: "s4", label: "b" },
      { from: "s5", to: "s6", label: "a" },
      { from: "s6", to: "s6", label: "a, b" }
    ]
  };
  // Os testes exercitam os mesmos modelos que os diagramas, não cópias das tabelas.
  C.lexicalAutomata = { a: faA, b: faB, c: faC };
  function diagram(title, body, model, view) {
    return { title: title, body: body, visual: {
      type: "svg", view: view,
      draw: function (svg) { EX.Diagram.automaton(svg, model, { view: view }); }
    } };
  }
  EX.registry.add({
    id: "e-q01-linguagens-automatos", num: "1", subject: "Compiladores - Lista E",
    section: "Autômatos finitos", title: "Linguagem informal de três autômatos",
    type: "computacional", tags: ["lexico", "afn", "afd", "linguagem"],
    hubDesc: "Ler transições, pares alinhados e estados de aceitação nas três figuras.",
    statement:
      "<p>(Cooper and Torczon 2ed, cap. 2, ex. 1) Descreva informalmente a linguagem aceita por cada autômato. As transições abaixo reproduzem as figuras do PDF.</p>" +
      "<p><b>(a)</b> Σ={a,b}. Inicial s0; finais s0 e s2. s0 -a→ s1; s1 -a,b→ s1; s0 -a→ s2; s2 -a→ s2; s2 -b→ s0.</p>" +
      "<p><b>(b)</b> Σ={0,1}. Inicial s0; final s3. s0 -0→ s1; s1 -1→ s0; s1 -0→ s3; s0 -1→ s2; s2 -0→ s0; s2 -1→ s3; s3 -0,1→ s3.</p>" +
      "<p><b>(c)</b> Σ={a,b}. Inicial s0; final s6. Caminho s0 -a→ s1 -a→ s2 -b→ s3 -b→ s4 -a→ s5 -a→ s6. Laços: s0/b, s2/a, s3/a, s4/b, s6/a,b. Retornos: s1 -b→ s0; s5 -b→ s4.</p>",
    parts: [{ label: "Resolução", build: function () { return [
      diagram("(a) Aceitação existencial", "<p>Um AFN aceita quando existe um caminho que consome a cadeia inteira e termina em estado final. O ramo por s1 nunca aceita; ele não invalida o caminho por s2.</p>", faA, [720, 340]),
      C.domStep("(a) O ciclo que aceita", "<p>Cada retorno s2→s0 consome b, precedido por um ou mais a. Podemos parar em s0 ou s2; ε também é aceita.</p>",
        C.codeHtml("(aa*b)*a*  =  (a⁺b)*a*") + "<p>Cadeias sem b inicial e sem bb. Aceita ε, a, ab, aba e abab; rejeita b, ba e abb.</p>"),
      diagram("(b) Pares alinhados desde o início", "<p>s0 é a fronteira entre pares. s1 guarda o primeiro 0 do par atual; s2 guarda o primeiro 1. Os pares 01 e 10 voltam a s0 e apagam essa memória.</p><p>Logo, não se verifica toda janela de dois bits: só as posições (1,2), (3,4), (5,6), …</p>", faB, [680, 340]),
      C.tableStep({ title: "(b) Contraexemplo: conter 11 não basta", body: "<p>Um par igual atravessando a fronteira entre pares pode passar despercebido. Depois de s3, qualquer sufixo é permitido.</p>",
        headers: ["cadeia", "percurso", "resultado"], rows: [
          ["011", "s0 → s1 → s0 → s2", "rejeita, apesar do 11 nas posições 2–3"],
          ["100", "s0 → s2 → s0 → s1", "rejeita, apesar do 00 nas posições 2–3"],
          ["0111", "s0 → s1 → s0 → s2 → s3", "aceita: 01 | 11"],
          ["001", "s0 → s1 → s3 → s3", "aceita: 00 | sufixo 1"]
        ] }),
      C.domStep("(b) Linguagem correta", "<p>Zero ou mais pares diferentes, depois um par igual, seguido de qualquer sufixo. O par 00 ou 11 deve começar numa posição ímpar, contando a partir de 1.</p>",
        C.codeHtml("(01|10)*(00|11)(0|1)*") + "<p>Rejeita ε, 0, 1 e qualquer cadeia que só tenha pares alinhados 01/10, possivelmente seguida de um bit isolado.</p>"),
      diagram("(c) Etapas, não uma substring rígida", "<p>Os laços e retornos admitem mais que a substring literal aabbaa. s2 alonga a; s3 permite a entre os dois b; s4 alonga b; s5 -b→ s4 permite tentar novamente o aa final.</p>", faC, [760, 280]),
      C.tableStep({ title: "(c) Caminho completo até aceitar", body: "<p>Decompomos o percurso em trechos. Esta expressão descreve a cadeia inteira, sem ignorar a restrição do prefixo antes do primeiro aa.</p>",
        headers: ["trecho", "expressão", "efeito"], rows: [
          ["s0 → s0", "(b|ab)*", "prefixo sem alcançar s2"],
          ["s0 → s4", "aaa*ba*b", "primeiro aa, mais a, b, mais a, b"],
          ["s4 → s6", "(b|ab)*aa", "ciclos por b ou ab; depois aa"],
          ["s6 → s6", "(a|b)*", "sufixo livre"]
        ] }),
      C.domStep("(c) Linguagem", "<p>Em termos informais, há um aa, depois dois b (permitindo a entre eles), e posteriormente outro aa. Entre o segundo b e o aa final, podemos percorrer ciclos b ou ab.</p>",
        C.codeHtml("(b|ab)*aaa*ba*b(b|ab)*aa(a|b)*") +
        "<p>Equivalentemente: cadeias que contêm um fator <code>aaa*ba*b(b*ab)*b*aa</code>. Aceita aabbaa, aaabbaa, aababaa e aabbabaa; não se deve reduzir a resposta a ‘contém aabbaa’.</p>"),
      C.tableStep({ title: "Respostas compactas", body: "<p>As fórmulas abaixo descrevem as cadeias completas.</p>", headers: ["item", "expressão regular"], rows: [
        ["(a)", "(aa*b)*a*"], ["(b)", "(01|10)*(00|11)(0|1)*"],
        ["(c)", "(b|ab)*aaa*ba*b(b|ab)*aa(a|b)*"]
      ] })
    ]; } }]
  });
})();
