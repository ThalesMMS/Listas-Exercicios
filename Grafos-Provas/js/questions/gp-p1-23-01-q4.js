/*
 * gp-p1-23-01-q4 — Qual grafo não é isomorfo (multiarestas literais).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 360];

  // G1: casa (triângulo a,b,c sobre o quadrado b,d,e,c). Único simples.
  var g1 = {
    nodes: [
      { id: "a", x: 380, y: 60, note: "grau 2", title: "a — telhado" },
      { id: "b", x: 280, y: 175, note: "grau 3", title: "b — vértice de grau 3" },
      { id: "c", x: 480, y: 175, note: "grau 3", title: "c — vértice de grau 3" },
      { id: "d", x: 280, y: 300, note: "grau 2", title: "d — base" },
      { id: "e", x: 480, y: 300, note: "grau 2", title: "e — base" },
    ],
    edges: [
      { from: "a", to: "b", title: "{a,b} — simples" },
      { from: "a", to: "c", title: "{a,c} — simples" },
      { from: "b", to: "c", title: "{b,c} — ligação entre os dois vértices de grau 3" },
      { from: "b", to: "d", title: "{b,d} — simples" },
      { from: "c", to: "e", title: "{c,e} — simples" },
      { from: "d", to: "e", title: "{d,e} — simples" },
    ],
  };

  var XS = [90, 240, 390, 540, 690];

  /*
   * Monta uma cadeia de 5 vértices numa linha, com os elos indicados dobrados.
   * order  : rótulos na ordem em que aparecem no caminho
   * doubles: índices (1..4) dos elos com multiplicidade 2
   */
  function chain(prefix, order, doubles, y, tone, degrees) {
    var nodes = order.map(function (label, i) {
      return {
        id: prefix + label,
        label: label,
        x: XS[i],
        y: y,
        component: tone,
        note: "grau " + degrees[label],
        title: label + " — grau " + degrees[label],
      };
    });
    var edges = [];
    for (var i = 0; i < 4; i++) {
      var from = prefix + order[i], to = prefix + order[i + 1];
      var dbl = doubles.indexOf(i + 1) >= 0;
      edges.push({
        from: from, to: to, id: prefix + "e" + i + "a",
        title: "{" + order[i] + "," + order[i + 1] + "}" + (dbl ? " — aresta DUPLA" : " — simples"),
      });
      if (dbl) {
        edges.push({
          from: from, to: to, id: prefix + "e" + i + "b",
          title: "{" + order[i] + "," + order[i + 1] + "} — segunda cópia",
        });
      }
    }
    return { nodes: nodes, edges: edges };
  }

  var G2 = chain("g2", ["a", "b", "c", "d", "e"], [1, 3], 95, 1,
    { a: 2, b: 3, c: 3, d: 3, e: 1 });
  var G4 = chain("g4", ["a", "b", "c", "d", "e"], [2, 4], 265, 3,
    { a: 1, b: 3, c: 3, d: 3, e: 2 });
  var G3 = chain("g3", ["a", "c", "b", "d", "e"], [1, 4], 95, 4,
    { a: 2, c: 3, b: 2, d: 3, e: 2 });
  var G5 = chain("g5", ["a", "c", "b", "e", "d"], [1, 4], 265, 5,
    { a: 2, c: 3, b: 2, e: 3, d: 2 });

  function pair(x, y) {
    return {
      nodes: x.nodes.concat(y.nodes),
      edges: x.edges.concat(y.edges),
    };
  }

  function build() {
    return [
      G.domStep(
        "Conta as multiplicidades antes de comparar",
        "<p>Os cinco conjuntos têm 5 vértices e 6 arestas cada. A diferença está nos pares " +
        "<strong>repetidos</strong>: lidos literalmente, eles são multiarestas, e " +
        "multiplicidade é invariante por isomorfismo — dois grafos isomorfos precisam ter o " +
        "mesmo número de arestas duplas.</p>" +
        G.choice("Qual invariante, sozinho, já separa G1 dos outros quatro?", [
          { text: "O número de vértices e de arestas.",
            why: "<p>Todos têm 5 e 6. Esse invariante é o primeiro a checar justamente por " +
              "ser o mais barato — e aqui ele não separa ninguém.</p>" },
          { text: "A sequência de graus.",
            why: "<p>Separa G1 de G2 e G4 (3,3,3,2,1), mas <strong>não</strong> de G3 e G5, " +
              "que também têm 3,3,2,2,2. Grau igual nunca prova isomorfismo.</p>" },
          { text: "O número de arestas múltiplas.", ok: true,
            why: "<p>G1 tem 0; os outros quatro têm 2 cada. Multiplicidade é preservada por " +
              "isomorfismo, então esse único número já isola G1.</p>" },
        ], { tag: "Escolha e só então confira" }),
        function (host) {
          EX.Content.table(host, {
            headers: ["Grafo", "Pares repetidos", "Multiarestas", "Sequência de graus"],
            rows: [
              [{ html: "<strong>G1</strong>" }, "nenhum", { html: "<strong>0</strong>" }, "3,3,2,2,2"],
              ["G2", "{a,b} e {c,d}", "2", "3,3,3,2,1"],
              ["G3", "{a,c} e {d,e}", "2", "3,3,2,2,2"],
              ["G4", "{b,c} e {d,e}", "2", "3,3,3,2,1"],
              ["G5", "{a,c} e {d,e}", "2", "3,3,2,2,2"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha da leitura",
            html: "<p>Se você descartar as repetições, G2, G3, G4 e G5 viram todos o mesmo " +
              "caminho simples de 5 vértices e 4 arestas. A <strong>resposta final não muda</strong> " +
              "— G1, com 6 arestas distintas, continua sendo o isolado —, mas a " +
              "<em>justificativa</em> muda por completo: some a diferença entre {G2, G4} e " +
              "{G3, G5}, e some o argumento das multiarestas. Como a questão vale pela " +
              "justificativa, leia literalmente, como <strong>multigrafo</strong>.</p>",
          });
        }
      ),
      G.svgStep(
        "G1 é o único sem aresta repetida: a casa",
        "<p>Os seis pares de G1 são distintos. Desenhando: o triângulo a–b–c apoiado no " +
        "quadrado b–d–e–c, o clássico grafo “casa”. Os dois vértices de grau 3 (b e c) são " +
        "adjacentes entre si.</p>" +
        "<p>Como G1 tem 0 multiarestas e todos os outros têm 2, ele <strong>já está " +
        "separado</strong> dos demais. Falta confirmar que os outros quatro se emparelham.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, g1, { view: VIEW, highlight: ["b", "c"] });
        }
      ),
      G.svgStep(
        "G2 e G4: caminho de 5 com dois elos dobrados",
        "<p>Estique cada um como um caminho. G2 = a=b—c=d—e: os elos dobrados são o 1º e o 3º. " +
        "G4 = a—b=c—d=e: os dobrados são o 2º e o 4º. Percorrendo G4 <em>de trás para a " +
        "frente</em> (e, d, c, b, a), os dobrados voltam a ser o 1º e o 3º.</p>" +
        "<p>Os vértices em destaque são os de grau 1 — a ponta que ancora a correspondência.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, pair(G2, G4), {
            view: VIEW, nodeRadius: 22, active: ["g2e", "g4a"],
          });
          G.svgLegend(svg, [
            { label: "G2 — em cima", tone: 1 },
            { label: "G4 — embaixo", tone: 3 },
          ], { corner: "top-left" });
        }
      ),
      G.domStep(
        "A bijeção G2 → G4, aresta por aresta",
        "<p>Isomorfismo não é “parecer parecido”: é exibir uma bijeção que leve cada aresta " +
        "em aresta, preservando a multiplicidade. Basta ler o caminho de G4 invertido.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Aresta de G2", "Imagem pela bijeção", "Existe em G4?"],
            rows: [
              ["{a,b} ×2", "{e,d} ×2", { html: "<span class='ok'>sim</span>" }],
              ["{b,c}", "{d,c}", { html: "<span class='ok'>sim</span>" }],
              ["{c,d} ×2", "{c,b} ×2", { html: "<span class='ok'>sim</span>" }],
              ["{d,e}", "{b,a}", { html: "<span class='ok'>sim</span>" }],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "A bijeção",
            html: "<p>a ↦ e, b ↦ d, c ↦ c, d ↦ b, e ↦ a. As 6 arestas de G2 caem sobre as " +
              "6 de G4, com as duplas indo em duplas: <strong>G2 ≅ G4</strong>.</p>",
          });
        }
      ),
      G.svgStep(
        "G3 e G5: as duplas ficam nas duas pontas",
        "<p>Mesmo tratamento. G3 = a=c—b—d=e e G5 = a=c—b—e=d: em ambos as arestas dobradas " +
        "são os elos das <em>extremidades</em>, e o miolo é um caminho simples de comprimento 2. " +
        "Trocar os nomes d e e leva um no outro.</p>" +
        "<p>Em destaque, os dois vértices de grau 3 — sempre um vizinho do miolo em cada " +
        "ponta.</p>" +
        G.ask(
          "Escreva a bijeção de G3 em G5 e confira as 6 arestas.",
          "<p><code>a ↦ a, b ↦ b, c ↦ c, d ↦ e, e ↦ d</code>. As duplas {a,c}×2 vão em " +
          "{a,c}×2 e {d,e}×2 vão em {e,d}×2; sobram {b,c} ↦ {b,c} e {b,d} ↦ {b,e}. " +
          "Como {b,d} é aresta de G3 e {b,e} é aresta de G5, a bijeção fecha: " +
          "<strong>G3 ≅ G5</strong>.</p>",
          { tag: "Tente antes de abrir", reveal: "Conferir a bijeção",
            hint: "<p>Em G5 os vizinhos do miolo são c e e; em G3 são c e d. Fixe c e troque só d com e.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, pair(G3, G5), {
            view: VIEW, nodeRadius: 22, active: ["g3c", "g3d", "g5c", "g5e"],
          });
          G.svgLegend(svg, [
            { label: "G3 — em cima", tone: 4 },
            { label: "G5 — embaixo", tone: 5 },
          ], { corner: "top-left" });
        }
      ),
      G.domStep(
        "Sequência de graus não decide sozinha",
        "<p>Aqui está o ponto fino da questão: G1, G3 e G5 têm <strong>a mesma</strong> " +
        "sequência 3,3,2,2,2. Se você parar no grau, conclui errado que os três são " +
        "isomorfos entre si.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Grafo", "Sequência de graus", "Multiarestas", "Forma"],
            rows: [
              ["G1", "3,3,2,2,2", "0", "casa (triângulo + quadrado)"],
              ["G3", "3,3,2,2,2", "2", "caminho com as pontas dobradas"],
              ["G5", "3,3,2,2,2", "2", "caminho com as pontas dobradas"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro previsível",
            html: "<p>Sequência de graus igual é condição <em>necessária</em>, nunca " +
              "suficiente. G1 tem um triângulo e nenhuma aresta repetida; G3 e G5 não têm " +
              "circuito de comprimento 3 e têm duas arestas repetidas. " +
              "<strong>G3 ≅ G5</strong> (troque d por e) e nenhum deles é isomorfo a G1.</p>",
          });
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>Três classes: {G1}, {G2, G4} e {G3, G5}. A única classe unitária é a de G1.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "<p><strong>(a) G1</strong> não é isomorfo a nenhum dos demais: é o único " +
              "grafo simples do lote (0 multiarestas) e o único com triângulo.</p>",
          });
          EX.Content.table(host, {
            headers: ["Classe", "Membros", "Marca registrada"],
            rows: [
              ["Casa simples", "G1", "0 multiarestas, tem triângulo"],
              ["Cadeia com elos 1 e 3 dobrados", "G2, G4", "graus 3,3,3,2,1"],
              ["Cadeia com as pontas dobradas", "G3, G5", "graus 3,3,2,2,2 com 2 duplas"],
            ],
          });
          G.checklist(host, [
            { text: "li os pares repetidos como multiarestas, não como conjunto", cls: "ok" },
            { text: "conferi |V| e |E|: 5 e 6 em todos, logo não separam", cls: "ok" },
            { text: "não parei na sequência de graus (G1, G3 e G5 empatam em 3,3,2,2,2)", cls: "ok" },
            { text: "exibi bijeção explícita para G2 ≅ G4 e para G3 ≅ G5", cls: "ok" },
            { text: "justifiquei G1 por invariante (0 multiarestas, tem triângulo)", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Ordem dos invariantes, do mais barato ao mais caro: " +
              "(1) |V| e |E|; (2) número de multiarestas e laços; (3) sequência de graus; " +
              "(4) circuitos curtos (há triângulo?); (5) só então tente a bijeção. " +
              "Assim que um invariante separa um grafo dos outros, ele é a resposta.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-01-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 1 · 2023/1",
    title: "Qual grafo não é isomorfo aos demais",
    type: "computacional",
    tags: ["gr-isomorphism", "gr-multigraph"],
    hubDesc: "Ler multiarestas literais e isolar o único grafo simples (casa).",
    statement:
      "<p>Indique (justificando) qual dos seguintes grafos <strong>não é isomorfo</strong> a nenhum dos demais:</p>" +
      "<ol type='a'>" +
      "<li>G1 = ({a,b,c,d,e}, {{a,c},{b,d},{a,b},{b,c},{c,e},{d,e}})</li>" +
      "<li>G2 = ({a,b,c,d,e}, {{a,b},{a,b},{b,c},{c,d},{c,d},{d,e}})</li>" +
      "<li>G3 = ({a,b,c,d,e}, {{d,e},{a,c},{a,c},{b,c},{b,d},{d,e}})</li>" +
      "<li>G4 = ({a,b,c,d,e}, {{a,b},{b,c},{b,c},{c,d},{d,e},{d,e}})</li>" +
      "<li>G5 = ({a,b,c,d,e}, {{d,e},{a,c},{a,c},{b,c},{b,e},{d,e}})</li>" +
      "</ol>" +
      "<p>Pares repetidos são multiarestas (leitura literal).</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-01-q4",
      label: "1ª avaliação 2023/1 · Q4",
      exam: "p1-23-01",
      item: "q4",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
