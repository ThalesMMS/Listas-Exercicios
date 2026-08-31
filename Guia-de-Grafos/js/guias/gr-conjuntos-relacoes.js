/*
 * gr-conjuntos-relacoes.js — Preliminares: conjuntos, relações, funções,
 * cardinalidade e a lógica para ler G = (V, E).
 *
 * Fonte lógica: slides 01 (conjuntos, relações, funções, cardinalidade) e a
 * notação usada nas provas. Proveniência sem caminho de disco.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * As duas últimas arestas são os pares de V que NÃO estão em E. Elas ficam
   * escondidas na maioria dos passos (shown: REAL) e só aparecem no passo que
   * conta C(n,2) — assim o layout não muda e o "o que falta" fica visível
   * exatamente onde é a ideia do passo.
   */
  var TRIANGLE_PENDANT = {
    nodes: [
      { id: "a", x: 200, y: 120, title: "a — vizinhança {b, c}, deg(a) = 2" },
      { id: "b", x: 440, y: 120, title: "b — vizinhança {a, c}, deg(b) = 2" },
      { id: "c", x: 320, y: 260, title: "c — vizinhança {a, b, d}, deg(c) = 3" },
      { id: "d", x: 560, y: 260, title: "d — vizinhança {c}, deg(d) = 1: não é isolado" },
    ],
    edges: [
      { from: "a", to: "b", id: "ab", title: "{a,b} ∈ E — par não ordenado: {a,b} = {b,a}" },
      { from: "b", to: "c", id: "bc", title: "{b,c} ∈ E" },
      { from: "c", to: "a", id: "ca", title: "{c,a} ∈ E" },
      { from: "c", to: "d", id: "cd", title: "{c,d} ∈ E — a única aresta de d" },
      { from: "a", to: "d", id: "ad", dashed: true, title: "{a,d}: par possível que NÃO está em E" },
      { from: "b", to: "d", id: "bd", dashed: true, title: "{b,d}: par possível que NÃO está em E" },
    ],
  };

  var REAL = ["ab", "bc", "ca", "cd"];

  /* Mesmo grafo com uma nota curta em vértices escolhidos (layout intacto). */
  function withNotes(notes) {
    return {
      nodes: TRIANGLE_PENDANT.nodes.map(function (n) {
        var c = G.clone(n);
        if (notes[n.id] != null) c.note = notes[n.id];
        return c;
      }),
      edges: TRIANGLE_PENDANT.edges,
    };
  }

  function drawGraph(svg, opts) {
    var o = G.clone(opts || {});
    if (o.shown == null) o.shown = REAL;
    G.draw(svg, TRIANGLE_PENDANT, o);
  }

  function setCaption(svg, lines) {
    var y0 = 30;
    (lines || []).forEach(function (line, i) {
      svg.label(380, y0 + i * 24, line, {
        size: 14,
        weight: i === 0 ? 700 : null,
        color: i === 0 ? "var(--ink)" : "var(--ink-dim)",
        mono: i > 0,
      });
    });
  }

  function ask(host, spec) {
    if (typeof G.selfCheck === "function") return G.selfCheck(host, spec);
    return EX.Content.callout(host, {
      kind: "note",
      title: spec.title || "Antes de avançar",
      html: "<p>" + EX.util.escapeHtml(spec.pergunta) + "</p>" + (spec.resposta || ""),
    });
  }

  function logicBoxes(svg, left, arrow, right, opts) {
    opts = opts || {};
    var leftFill = opts.leftFill || "var(--accent-soft)";
    var leftStroke = opts.leftStroke || "var(--accent)";
    var rightFill = opts.rightFill || "var(--green-soft)";
    var rightStroke = opts.rightStroke || "var(--green)";
    svg.rect(70, 140, 240, 120, {
      fill: leftFill,
      stroke: leftStroke,
      strokeWidth: 2,
      rx: 12,
    });
    svg.text(190, 178, left.title, { size: 14, weight: 700, color: "var(--ink)" });
    svg.text(190, 214, left.body, { size: 13, color: "var(--ink-dim)", mono: true });
    svg.arrow(330, 200, 430, 200, {
      color: opts.arrowColor || "var(--yellow)",
      strokeWidth: 3,
      head: 12,
    });
    svg.text(380, 176, arrow, { size: 13, weight: 700, color: "var(--yellow)" });
    svg.rect(450, 140, 240, 120, {
      fill: rightFill,
      stroke: rightStroke,
      strokeWidth: 2,
      rx: 12,
    });
    svg.text(570, 178, right.title, { size: 14, weight: 700, color: "var(--ink)" });
    svg.text(570, 214, right.body, { size: 13, color: "var(--ink-dim)", mono: true });
    if (opts.foot) {
      svg.label(380, 310, opts.foot, { size: 13, mono: false, color: "var(--ink-dim)" });
    }
  }

  function build() {
    return [
      G.svgStep(
        "G é um par de conjuntos",
        "<p>Um grafo não dirigido simples escreve-se <span class='accent'>G = (V, E)</span>. " +
          "V é o conjunto de vértices; E é um conjunto de pares não ordenados de V. " +
          "Ler o desenho é ler esses dois conjuntos — não o contrário: o mesmo par (V, E) aceita infinitos desenhos.</p>",
        VIEW,
        function (svg) {
          setCaption(svg, ["G = (V, E)", "V = {a, b, c, d}    E = {{a,b}, {b,c}, {c,a}, {c,d}}"]);
          drawGraph(svg, { view: VIEW });
        }
      ),
      G.svgStep(
        "Cardinalidade: n e m",
        "<p><span class='accent'>n = |V|</span> e <span class='accent'>m = |E|</span>. " +
          "Aqui n = 4 e m = 4. Cada aresta é um subconjunto de 2 elementos, então " +
          "<code>{c, d}</code> e <code>{d, c}</code> são o mesmo elemento de E e contam <em>uma</em> vez. " +
          "Só o par {c,d} está em foco; o resto do grafo escureceu.</p>",
        VIEW,
        function (svg) {
          setCaption(svg, ["|V| = 4    |E| = 4", "{c,d} e {d,c} são o mesmo elemento de E"]);
          drawGraph(svg, {
            view: VIEW,
            focus: true,
            active: ["c", "d"],
            activeEdges: ["cd"],
          });
        }
      ),
      G.svgStep(
        "Adjacência é uma relação",
        "<p>A relação <span class='accent'>x R y</span> lê-se “x é adjacente a y”. " +
          "No não dirigido, R ⊆ V × V é <em>simétrica</em> (aRb implica bRa) e em geral não é reflexiva, " +
          "porque reflexividade exigiria um laço em cada vértice. " +
          "No dirigido cai a simetria: o par <code>(a, b)</code> não é o par <code>(b, a)</code>.</p>" +
          G.choice(
            "A relação de adjacência <em>deste</em> G é reflexiva?",
            [
              {
                text: "Não — nenhum vértice é adjacente a si mesmo",
                ok: true,
                why:
                  "<p>Reflexiva pede <code>vRv</code> para <em>todo</em> v, ou seja, um laço em cada vértice. " +
                  "Grafo simples não tem laço, então R é irreflexiva.</p>",
              },
              {
                text: "Sim — todo vértice é adjacente a si mesmo por definição",
                why:
                  "<p>Adjacência é lida em E, não postulada. <code>aRa</code> só vale se <code>{a,a}</code> ∈ E, " +
                  "e <code>{a,a}</code> nem é um par de dois elementos distintos.</p>",
              },
              {
                text: "Só em d, que tem um único vizinho",
                why:
                  "<p>Grau não decide reflexividade. d é adjacente a c; d não é adjacente a d.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          setCaption(svg, ["relação de adjacência em V", "simétrica: a R b  ⇔  b R a"]);
          drawGraph(svg, {
            view: VIEW,
            focus: true,
            highlight: ["a", "b"],
            activeEdges: ["ab"],
          });
        }
      ),
      G.svgStep(
        "Grau é uma função",
        "<p><span class='accent'>deg : V → ℕ</span> leva cada vértice ao número de arestas incidentes. " +
          "É uma função <em>total</em>: todo vértice tem exatamente um grau, inclusive 0. " +
          "Um isomorfismo, mais adiante, será uma <em>bijeção</em> V → V′ que preserva arestas — e por isso preserva deg.</p>" +
          G.choice(
            "Neste G, <code>deg</code> é <em>injetora</em>?",
            [
              {
                text: "Não — <code>deg(a) = deg(b) = 2</code>",
                ok: true,
                why:
                  "<p>Injetora exigiria vértices distintos com graus distintos. " +
                  "Ser <em>total</em> (todo v recebe um, e só um, valor) é outra propriedade — e essa vale sempre.</p>",
              },
              {
                text: "É — cada vértice tem o seu próprio grau",
                why:
                  "<p>“Ter um valor por vértice” é ser função, não ser injetora. " +
                  "a e b recebem o mesmo valor, 2, então a injetividade cai.</p>",
              },
              {
                text: "A pergunta não faz sentido: grau não é função",
                why:
                  "<p>É função sim, e total: nenhum vértice fica sem grau, e nenhum recebe dois. " +
                  "Vértice isolado receberia 0, que é um valor legítimo de ℕ.</p>",
              },
            ],
            { tag: "Função, injetora, bijetora — não são sinônimos" }
          ),
        VIEW,
        function (svg) {
          setCaption(svg, ["deg : V → ℕ  é total e bem definida"]);
          // a anotação de grau entra por vértice; as coordenadas não mudam
          G.draw(svg, withNotes({ a: "deg=2", b: "deg=2", c: "deg=3", d: "deg=1" }), {
            view: VIEW,
            shown: REAL,
            active: ["c"],
            highlight: ["d"],
          });
        }
      ),
      G.svgStep(
        "Quantos pares cabem: C(n, 2)",
        "<p>E é um subconjunto do conjunto de <em>todos</em> os pares de V. Com n = 4 existem " +
          "<span class='accent'>C(4, 2) = 6</span> pares, e este G usa 4 deles. " +
          "As duas linhas tracejadas são os C(n, 2) − m = 6 − 4 = 2 pares que faltam: são as arestas do " +
          "complemento <code>Ḡ</code>, e juntas com E elas formam K<sub>4</sub>. " +
          "É esse teto que dá m ≤ n(n − 1)/2 em grafo simples.</p>",
        VIEW,
        function (svg) {
          setCaption(svg, ["C(4,2) = 6 pares possíveis", "4 em E (cheias)  +  2 fora de E (tracejadas)"]);
          drawGraph(svg, {
            view: VIEW,
            shown: ["ab", "bc", "ca", "cd", "ad", "bd"],
            marked: ["a", "b", "c", "d"],
          });
        }
      ),
      {
        title: "Armadilha: E não é P(V)",
        body:
          "<p>Como E ⊆ { pares de V }, o máximo em grafo simples é " +
          "<span class='accent'>C(n, 2) = n(n − 1)/2</span>. " +
          "O conjunto potência P(V) tem 2<sup>n</sup> subconjuntos de <em>qualquer</em> tamanho — " +
          "não é o conjunto de arestas. Confundir |E| com |P(V)| é erro clássico de leitura.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            ask(host, {
              pergunta: "Com n = 4, quantas arestas no máximo pode ter um grafo simples: 6 ou 16?",
              dica: "Aresta tem exatamente dois extremos distintos.",
              resposta:
                "<p><b>6</b> = C(4,2). O 16 = 2⁴ é |P(V)|, que conta também ∅, os quatro singletons " +
                "e subconjuntos de 3 e 4 elementos — nenhum deles é aresta.</p>",
            });
            EX.Content.table(host, {
              headers: ["objeto", "é um conjunto de", "cardinalidade neste G"],
              rows: [
                [{ html: "<code>V</code>" }, "vértices", "n = 4"],
                [{ html: "<code>E</code>" }, "pares não ordenados", "m = 4"],
                [{ html: "pares possíveis" }, { html: "2-subconjuntos de V" }, { html: "C(4,2) = 6" }],
                [{ html: "<code>P(V)</code>" }, "subconjuntos de V", "2⁴ = 16"],
              ],
              activeRow: 2,
            });
            EX.Content.callout(host, {
              kind: "warn",
              title: "Armadilha",
              html: "E não é P(V). Aresta é par de tamanho 2; P(V) inclui ∅, singletons e V inteiro.",
            });
          },
        },
      },
      G.svgStep(
        "Quantificadores em V e E",
        "<p><span class='accent'>∀v ∈ V</span> fala de <em>todos</em> os vértices; " +
          "<span class='accent'>∃v ∈ V</span> afirma que <em>existe pelo menos um</em>. " +
          "“G não tem isolado” escreve-se ∀v deg(v) ≥ 1, e sua negação é ∃v deg(v) = 0. " +
          "Neste G o candidato natural a isolado é d — mas deg(d) = 1, então a negação é falsa.</p>",
        VIEW,
        function (svg) {
          setCaption(svg, ["∀v deg(v) ≥ 1  (verdadeiro neste G)", "∃v deg(v) = 0  (falso: deg(d) = 1)"]);
          G.draw(svg, withNotes({ d: "deg=1 ≥ 1 ✓" }), {
            view: VIEW,
            shown: REAL,
            marked: ["d"],
          });
        }
      ),
      {
        title: "Implicação P → Q",
        body:
          "<p>Uma afirmação típica de prova: se G é euleriano, então todo grau é par. " +
          "Isso é <span class='accent'>P → Q</span>: da hipótese P segue a propriedade Q. " +
          "A seta só corre num sentido — um grafo euleriano ilustra, mas não substitui o “para todo G”.</p>",
        visual: {
          type: "svg",
          view: VIEW,
          draw: function (svg) {
            svg.label(380, 56, "P → Q  não é o mesmo que  Q → P", {
              size: 15,
              mono: false,
              weight: 700,
              color: "var(--ink)",
            });
            logicBoxes(
              svg,
              { title: "P  hipótese", body: "G é euleriano" },
              "→",
              { title: "Q  propriedade", body: "todo grau é par" },
              { foot: "a recíproca precisa de G conexo — não vem de graça" }
            );
          },
        },
      },
      {
        title: "Contrapositiva ¬Q → ¬P",
        body:
          "<p>P → Q é logicamente a <em>mesma</em> afirmação que <span class='accent'>¬Q → ¬P</span>. " +
          "Se algum grau é ímpar, G não é euleriano. Provar a contrapositiva é provar a implicação — " +
          "e às vezes é bem mais fácil. Não confunda com a recíproca Q → P nem com a negação ¬(P → Q).</p>" +
          G.choice(
            "Com P = “G é euleriano” e Q = “todo grau é par”, qual das frases é a <em>contrapositiva</em>?",
            [
              {
                text: "Se algum grau é ímpar, então G não é euleriano",
                ok: true,
                why:
                  "<p>É ¬Q → ¬P. Tem exatamente a mesma força de P → Q: provar uma é provar a outra.</p>",
              },
              {
                text: "Se todo grau é par, então G é euleriano",
                why:
                  "<p>Essa é a <em>recíproca</em> Q → P, e sozinha ela é falsa: dois triângulos disjuntos " +
                  "têm todos os graus pares e nenhum circuito passa pelos dois. Falta conexidade.</p>",
              },
              {
                text: "G é euleriano e algum grau é ímpar",
                why:
                  "<p>Essa é a <em>negação</em> da implicação: ¬(P → Q) equivale a P ∧ ¬Q. " +
                  "Exibir um G assim seria <em>refutar</em> P → Q, não demonstrá-la — e ele não existe.</p>",
              },
            ],
            { tag: "Três frases parecidas, três papéis diferentes" }
          ),
        visual: {
          type: "svg",
          view: VIEW,
          draw: function (svg) {
            svg.label(380, 56, "contrapositiva: equivalente a P → Q", {
              size: 15,
              mono: false,
              weight: 700,
              color: "var(--ink)",
            });
            logicBoxes(
              svg,
              { title: "¬Q", body: "existe grau ímpar" },
              "→",
              { title: "¬P", body: "G não é euleriano" },
              {
                leftFill: "var(--yellow-soft)",
                leftStroke: "var(--yellow)",
                rightFill: "var(--red-soft)",
                rightStroke: "var(--red)",
                arrowColor: "var(--orange)",
                foot: "neste G, c e d têm grau ímpar → não há circuito euleriano",
              }
            );
          },
        },
      },
      {
        title: "Equivalência e o que ela não é",
        body:
          "<p><span class='accent'>P ↔ Q</span> é P → Q e Q → P juntas: duas provas, não uma. " +
          "“Graus pares ⇒ euleriano” não vale sozinha; com a hipótese de conexidade, sim — e aí a ida " +
          "e a volta fecham num <em>se e somente se</em>: <span class='formula'>G conexo é euleriano ⇔ todo grau é par</span>. " +
          "Repare que a equivalência mora na hipótese: tire “conexo” e sobra só a ida.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.table(host, {
              headers: ["forma", "lê-se", "neste curso"],
              rows: [
                [
                  { html: "<code>P → Q</code>" },
                  "se P, então Q",
                  { html: "euleriano <span class='muted'>⇒</span> graus pares" },
                ],
                [
                  { html: "<code>¬Q → ¬P</code>" },
                  "contrapositiva",
                  "grau ímpar ⇒ não euleriano",
                ],
                [
                  { html: "<code>Q → P</code>" },
                  { html: "recíproca <span class='no'>≠</span> P → Q" },
                  "graus pares não bastam",
                ],
                [
                  { html: "<code>P ↔ Q</code>" },
                  "se e somente se",
                  { html: "G conexo: euleriano ⇔ todo grau é par" },
                ],
              ],
              activeRow: 3,
            });
            EX.Content.callout(host, {
              kind: "danger",
              title: "Erro comum",
              html:
                "Tratar <code>{a,b}</code> (não dirigido) como <code>(a,b)</code> (arco), " +
                "provar a recíproca achando que provou a implicação, " +
                "ou achar que um desenho com n = 4 prova um “para todo G”.",
            });
          },
        },
      },
      G.domStep(
        "Síntese",
        "<p>Para ler G = (V, E) em prova: identifique os conjuntos, as cardinalidades, " +
          "a relação de adjacência e o que o quantificador realmente afirma. " +
          "Implicação, contrapositiva e equivalência mudam o que você precisa demonstrar.</p>",
        function (host) {
          G.checklist(host, [
            { text: "escrevi V e E como conjuntos, não como desenho", cls: "ok" },
            { text: "n = |V| e m = |E| conferidos; m ≤ C(n, 2) em grafo simples", cls: "ok" },
            { text: "a adjacência que usei é simétrica (não dirigido) ou ordenada (dígrafo)", cls: "ok" },
            { text: "o quantificador da frase é o que eu preciso mesmo provar (∀ pede argumento, ∃ pede exemplo)", cls: "ok" },
            { text: "provei P → Q ou ¬Q → ¬P — e não a recíproca Q → P", cls: "ok" },
            { text: "se o enunciado é ↔, fiz as DUAS direções", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html:
              "G = (V, E) é notação de conjuntos; o desenho é só uma apresentação. " +
              "∀, ∃, →, ¬Q → ¬P e ↔ dizem exatamente o alcance da afirmação.",
          });
          EX.Content.table(host, {
            headers: ["símbolo", "papel em Grafos"],
            rows: [
              ["V, E", "vértices e arestas (conjuntos)"],
              ["n, m", "|V| e |E|"],
              ["C(n,2)", "pares possíveis; teto de m em grafo simples"],
              ["P(V)", "todos os subconjuntos — não é E"],
              ["deg", "função V → ℕ"],
              ["∀ / ∃", "todo vértice / existe vértice"],
              ["P → Q", "da hipótese segue a propriedade"],
              ["¬Q → ¬P", "contrapositiva, mesma força"],
              ["P ↔ Q", "ida e volta; cheque as duas"],
            ],
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-conjuntos-relacoes",
    num: "01",
    subject: "Grafos",
    section: "Preliminares",
    title: "Conjuntos, relações e G = (V, E)",
    type: "conceitual",
    tags: [
      "conjuntos",
      "relações",
      "funções",
      "cardinalidade",
      "quantificadores",
      "implicação",
      "contrapositiva",
      "equivalência",
      "notação",
    ],
    hubDesc: "Como ler V, E, grau e quantificadores sem tratar o desenho como definição.",
    statement:
      "Entenda G = (V, E) como par de conjuntos, a adjacência como relação, o grau como função, " +
      "e o que muda quando a afirmação é ∀, ∃, implicação, contrapositiva ou equivalência.",
    provenance: {
      kind: "conceito",
      sourceId: "slides-01-conjuntos",
      label: "Preliminares — conjuntos, relações e notação de G",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
