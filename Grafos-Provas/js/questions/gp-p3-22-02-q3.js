/*
 * gp-p3-22-02-q3.js — Faces de um planar com n=4, m=6.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "A", x: 380, y: 80, title: "A — grau 3: ligado a B, C e D (em K₄ todos têm grau 3)" },
    { id: "B", x: 200, y: 320, title: "B — grau 3: ligado a A, C e D" },
    { id: "C", x: 560, y: 320, title: "C — grau 3: ligado a A, B e D" },
    {
      id: "D", x: 380, y: 220,
      title: "D — desenhado DENTRO do triângulo ABC. No grafo, D é igual aos outros; " +
        "quem escolhe o interior é o desenho, não o grafo",
    },
  ];
  var EDGES = [
    { from: "A", to: "B", title: "{A,B} — lado do triângulo externo neste desenho" },
    { from: "B", to: "D", title: "{B,D} — raio até o vértice interno" },
    { from: "D", to: "C", title: "{D,C} — raio até o vértice interno" },
    { from: "C", to: "A", title: "{C,A} — lado do triângulo externo neste desenho" },
    { from: "A", to: "D", title: "{A,D} — raio até o vértice interno" },
    { from: "B", to: "C", title: "{B,C} — lado do triângulo externo neste desenho" },
  ];

  /* Fronteira de cada face do desenho plano acima. */
  var F_ABD = [["A", "B"], ["B", "D"], ["A", "D"]];
  var F_BCD = [["B", "C"], ["D", "C"], ["B", "D"]];
  var F_ACD = [["C", "A"], ["A", "D"], ["D", "C"]];
  var F_OUT = [["A", "B"], ["B", "C"], ["C", "A"]];

  /* Caixa de destaque em passo svg: mesmas classes de EX.Content.callout. */
  function box(kind, title, html) {
    return (
      '<div class="ex-callout ' + kind + '">' +
      '<div class="ex-callout-title">' + title + "</div>" +
      '<div class="ex-callout-body">' + html + "</div></div>"
    );
  }

  function nodesWith(notes) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      if (notes && notes[n.id] != null) c.note = notes[n.id];
      return c;
    });
  }

  function drawK4(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: nodesWith(opts.notes), edges: EDGES }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { corner: "top-left" });
  }

  var FACE_LEGEND = [
    { label: "fronteira da face atual", color: "var(--yellow)" },
    { label: "fora da face", color: "var(--ink-dim)" },
  ];

  function build() {
    return [
      G.domStep(
        "As duas hipóteses que Euler cobra",
        "<p>A fórmula n − m + f = 2 não vale para “um grafo planar” qualquer: ela vale para um " +
          "grafo <strong>conexo</strong> já <strong>desenhado no plano sem cruzamentos</strong>. " +
          "As duas condições fazem trabalho diferente:</p>" +
          "<ul><li><em>plano</em> é o que faz “face” existir como região;</li>" +
          "<li><em>conexo</em> é o que fixa a constante em 2.</li></ul>" +
          "<p>O enunciado diz “um grafo planar”, no singular e sem ressalvas. Declare as duas " +
          "por escrito — e note o atalho: sob a convenção usual de grafo <strong>simples</strong>, " +
          "n = 4 e m = 6 já forçam a conexidade, como o próximo passo mostra.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Hipótese explícita",
            html: "Conexo. Com c componentes a fórmula vira n − m + f = 1 + c, e com duas " +
              "componentes daria f = 5. Só que esse contraexemplo exige <em>arestas " +
              "paralelas</em> (dois pares de vértices com três arestas cada). Num grafo " +
              "<strong>simples</strong>, n = 4 e m = 6 forçam K<sub>4</sub>, que é conexo: " +
              "aí a hipótese sai de graça, e vale dizer isso na prova.",
          });
          EX.Content.table(host, {
            headers: ["Dado", "Valor"],
            rows: [["n (vértices)", "4"], ["m (arestas)", "6"], ["f (faces)", "?"]],
            activeRow: 2,
          });
        }
      ),
      G.svgStep(
        "Com n = 4 e m = 6, o grafo simples só pode ser K₄",
        "<p>Um grafo simples com 4 vértices tem no máximo C(4,2) = 6 arestas. Como m = 6 " +
          "atinge esse máximo, <strong>todos</strong> os pares estão ligados: o grafo é " +
          "K<sub>4</sub>, e não há outra possibilidade a considerar.</p>" +
          G.ask(
            "Isso ainda vale se o enunciado permitisse arestas paralelas?",
            "<p>Não: com multiarestas existem vários grafos com n = 4 e m = 6. Mas veja o passo " +
              "final — para <em>contar faces</em> isso não muda nada, porque Euler só olha n, m " +
              "e a conexidade.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawK4(svg, { marked: ["A", "B", "C", "D"] });
        }
      ),
      G.svgStep(
        "K₄ é planar: basta um desenho sem cruzamento",
        "<p>Planaridade é propriedade do <em>grafo</em>, não de um desenho. O traçado óbvio de " +
          "K<sub>4</sub> — quadrado A, B, C, D com as duas diagonais — cruza no meio. Basta " +
          "puxar um vértice para dentro do triângulo formado pelos outros três, como acima, e " +
          "o cruzamento some.</p>" +
          box(
            "warn",
            "Armadilha de prova",
            "“Meu desenho cruzou, logo não é planar” é conclusão inválida. Só a inexistência de " +
              "<strong>qualquer</strong> desenho sem cruzamento (via K<sub>5</sub> / K<sub>3,3</sub>) " +
              "prova não-planaridade."
          ),
        VIEW,
        function (svg) {
          drawK4(svg, {
            active: ["D"],
            marked: ["A", "B", "C"],
            activeEdges: [["A", "D"], ["B", "D"], ["D", "C"]],
            notes: { D: "por dentro" },
          });
        }
      ),
      G.domStep(
        "Aplicar Euler",
        "<p>Com as hipóteses declaradas, é só substituir. Note que a conta não precisa do " +
          "desenho: qualquer desenho plano de um mesmo grafo conexo tem o mesmo número de faces.</p>" +
          G.choice(
            "Em n − m + f = 2 com n = 4 e m = 6, quanto vale f?",
            [
              {
                text: "<code>f = 4</code>",
                ok: true,
                why: "<p>Isolando: f = 2 − n + m = 2 − 4 + 6 = 4. As quatro regiões aparecem " +
                  "uma a uma nos próximos passos.</p>",
              },
              {
                text: "<code>f = 3</code>",
                why: "<p>Três é o número de regiões <em>internas</em> do desenho. Euler conta " +
                  "a face ilimitada junto — parar em 3 é o erro mais comum desta questão.</p>",
              },
              {
                text: "<code>f = 0</code>",
                why: "<p>Sinal trocado ao isolar: 2 − m + n = 2 − 6 + 4 = 0 inverte os papéis " +
                  "de n e m. O correto é f = 2 − n + m.</p>",
              },
            ],
            { tag: "Resolva antes de abrir" }
          ),
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Conta",
            html: "<pre class='formula'>n − m + f = 2\n4 − 6 + f = 2\n      f = 2 − 4 + 6\n      f = 4</pre>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Ainda falta a parte que vale nota",
            html: "O enunciado exige justificativa. Os próximos passos exibem as quatro regiões " +
              "uma a uma — é a checagem que mostra que o 4 não saiu só da fórmula.",
          });
        }
      ),
      G.svgStep(
        "Face 1 de 4: o triângulo A–B–D",
        "<p>Uma face é uma região do plano cercada por um circuito de arestas, sem nenhuma " +
          "aresta atravessando o seu interior. A primeira delas é o triângulo à esquerda: " +
          "fronteira <code>A–B</code>, <code>B–D</code>, <code>D–A</code>.</p>",
        VIEW,
        function (svg) {
          drawK4(svg, {
            focus: true,
            active: ["A", "B", "D"],
            activeEdges: F_ABD,
            legend: FACE_LEGEND,
            notes: { A: "face 1", B: "face 1", D: "face 1" },
          });
        }
      ),
      G.svgStep(
        "Face 2 de 4: o triângulo B–C–D",
        "<p>A região de baixo, cercada por <code>B–C</code>, <code>C–D</code> e <code>D–B</code>. " +
          "Ela compartilha a aresta <code>B–D</code> com a face 1 — cada aresta separa " +
          "exatamente duas faces, e é esse fato que a conferência do fim usa.</p>",
        VIEW,
        function (svg) {
          drawK4(svg, {
            focus: true,
            active: ["B", "C", "D"],
            activeEdges: F_BCD,
            legend: FACE_LEGEND,
            notes: { B: "face 2", C: "face 2", D: "face 2" },
          });
        }
      ),
      G.svgStep(
        "Face 3 de 4: o triângulo A–C–D",
        "<p>A região da direita, cercada por <code>A–C</code>, <code>C–D</code> e " +
          "<code>D–A</code>. Com ela as três regiões <em>internas</em> ao triângulo externo " +
          "estão esgotadas: D dividiu o interior em exatamente três.</p>" +
          G.ask(
            "Já contamos tudo? Pare aqui e responda antes de avançar.",
            "<p>Não. Faltou a região <strong>ilimitada</strong>, do lado de fora do triângulo " +
              "A–B–C. Ela também é uma face.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawK4(svg, {
            focus: true,
            active: ["A", "C", "D"],
            activeEdges: F_ACD,
            legend: FACE_LEGEND,
            notes: { A: "face 3", C: "face 3", D: "face 3" },
          });
        }
      ),
      G.svgStep(
        "Face 4 de 4: a face externa",
        "<p>Fora do triângulo <code>A–B–C</code> há uma região ilimitada, e ela conta como face. " +
          "Sua fronteira é o próprio triângulo externo.</p>" +
          box(
            "danger",
            "O erro mais comum desta questão",
            "Contar só as regiões <em>internas</em> e responder <strong>3</strong>. A face " +
              "ilimitada é uma face como qualquer outra — e é justamente ela que faz a fórmula " +
              "de Euler fechar em 2."
          ),
        VIEW,
        function (svg) {
          drawK4(svg, {
            focus: true,
            active: ["A", "B", "C"],
            activeEdges: F_OUT,
            legend: FACE_LEGEND,
            notes: { A: "face 4", B: "face 4", C: "face 4" },
          });
        }
      ),
      G.domStep(
        "Conferência: soma dos graus das faces = 2m",
        "<p>Cada aresta faz fronteira com exatamente duas faces, então a soma dos graus das " +
          "faces vale 2m = 12. As quatro faces achadas são triângulos (grau 3): " +
          "4 × 3 = 12. Fecha.</p>" +
          "<p>Se tivéssemos parado em três faces, a soma daria 9 ≠ 12 — a conferência " +
          "acusa o erro sozinha.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Face", "Fronteira", "Grau"],
            rows: [
              ["1", "A–B–D", "3"],
              ["2", "B–C–D", "3"],
              ["3", "A–C–D", "3"],
              ["4 (externa)", "A–B–C", "3"],
              ["soma", "2m = 2 × 6", "12"],
            ],
            activeRow: 4,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "O que a simplicidade faz e o que não faz",
            html: "Ser simples é o que identifica o grafo como K<sub>4</sub> e permite falar " +
              "em graus de face. Para o <em>número</em> f, porém, Euler só usa n, m e conexidade: " +
              "mesmo com multiarestas, f continuaria 4.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Quatro faces, contando a externa — e a justificativa é Euler mais a exibição das " +
          "quatro regiões.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<strong>4 faces</strong> (Euler em grafo conexo plano com n = 4 e m = 6: " +
              "f = 2 − n + m = 2 − 4 + 6).",
          });
          G.checklist(host, [
            { text: "declarar a hipótese: conexo e desenhado sem cruzamentos", cls: "ok" },
            { text: "n = 4, m = 6 ⇒ f = 2 − n + m = 4", cls: "ok" },
            { text: "contar a face externa junto", cls: "ok" },
            { text: "conferir com Σ grau das faces = 2m = 12", cls: "ok" },
          ], { title: "Como reconhecer na prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Enunciado que dá <em>só</em> n e m e pede faces = Euler direto. Não perca " +
              "tempo desenhando: o desenho serve para a justificativa, não para a conta. " +
              "E a face ilimitada sempre conta.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-22-02-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 3 · 2022/2",
    title: "Faces de K₄ (n=4, m=6)",
    type: "conceitual",
    tags: ["planaridade", "euler", "faces"],
    hubDesc: "Usar Euler com a hipótese de conexidade para obter 4 faces.",
    statement:
      "<p>Quantas faces possui um grafo planar com 04 vértices e 06 arestas? " +
      "Justifique sua resposta (OBS: resposta sem justificativa será desconsiderada).</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-22-02-q3",
      label: "3ª avaliação 2022/2 · Q3",
      exam: "p3-22-02",
      item: "q3",
    },
    answers: { faces: 4 },
    parts: [{ label: "Resolução", build: build }],
  });
})();
