/*
 * gp-p1-23-01-q1 — Limites com 13 vértices e 6 componentes.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 380];

  // Testemunha do PISO: floresta com 13 vértices, 6 componentes e 7 arestas.
  // Uma cor por componente (paletteColor via `component`).
  var NODES = [
    { id: "a", x: 70, y: 90, component: 0, title: "Componente 1 = {a, b}" },
    { id: "b", x: 175, y: 90, component: 0, title: "Componente 1 = {a, b}" },
    { id: "c", x: 300, y: 90, component: 1, title: "Componente 2 = {c, d}" },
    { id: "d", x: 405, y: 90, component: 1, title: "Componente 2 = {c, d}" },
    { id: "e", x: 520, y: 90, component: 2, title: "Componente 3 = {e, f, g}" },
    { id: "f", x: 615, y: 90, component: 2, title: "Componente 3 = {e, f, g}" },
    { id: "g", x: 710, y: 90, component: 2, title: "Componente 3 = {e, f, g}" },
    { id: "h", x: 70, y: 250, component: 3, title: "Componente 4 = {h, i}" },
    { id: "i", x: 175, y: 250, component: 3, title: "Componente 4 = {h, i}" },
    { id: "j", x: 300, y: 250, component: 4, title: "Componente 5 = {j, k}" },
    { id: "k", x: 405, y: 250, component: 4, title: "Componente 5 = {j, k}" },
    { id: "l", x: 545, y: 250, component: 5, title: "Componente 6 = {l, m}" },
    { id: "m", x: 650, y: 250, component: 5, title: "Componente 6 = {l, m}" },
  ];

  // 7 = 13 − 6 arestas: exatamente uma árvore geradora por componente.
  var FOREST = [
    { from: "a", to: "b", title: "Árvore do componente 1" },
    { from: "c", to: "d", title: "Árvore do componente 2" },
    { from: "e", to: "f", title: "Árvore do componente 3" },
    { from: "f", to: "g", title: "Árvore do componente 3" },
    { from: "h", to: "i", title: "Árvore do componente 4" },
    { from: "j", to: "k", title: "Árvore do componente 5" },
    { from: "l", to: "m", title: "Árvore do componente 6" },
  ];

  // Item (d): k − 1 = 5 arestas que costuram os 6 blocos numa árvore.
  var BRIDGES = [
    { from: "b", to: "c", kind: "path", title: "Ponte 1: componente 1 → componente 2" },
    { from: "d", to: "e", kind: "path", title: "Ponte 2: componente 2 → componente 3" },
    { from: "g", to: "m", kind: "path", title: "Ponte 3: componente 3 → componente 6" },
    { from: "a", to: "h", kind: "path", title: "Ponte 4: componente 1 → componente 4" },
    { from: "i", to: "j", kind: "path", title: "Ponte 5: componente 4 → componente 5" },
  ];

  var DEGREE = {
    a: 1, b: 1, c: 1, d: 1, e: 1, f: 2, g: 1,
    h: 1, i: 1, j: 1, k: 1, l: 1, m: 1,
  };

  // Item (a): a mesma floresta SEM j–k. Seis arestas — e sete componentes.
  var FOREST_MINUS_JK = FOREST.filter(function (e) {
    return !(e.from === "j" && e.to === "k");
  });

  /*
   * Sem a aresta j–k o antigo componente 5 vira DOIS componentes de um
   * vértice cada. Os títulos precisam mudar junto: reaproveitar os do grafo
   * original diria "componente 5 = {j, k}" num desenho onde j e k já estão
   * separados.
   */
  function nodesSplitJK() {
    return NODES.map(function (n) {
      var c = G.clone(n);
      if (n.id === "j") {
        c.note = "isolado";
        c.title = "j — sozinho: um componente inteiro";
      } else if (n.id === "k") {
        c.component = 6;
        c.note = "isolado";
        c.title = "k — sozinho: este é o 7º componente";
      }
      return c;
    });
  }

  function nodes(extra) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      if (extra && extra.notes) {
        c.note = "d=" + DEGREE[n.id];
        c.title = n.title + " · grau " + DEGREE[n.id];
      }
      return c;
    });
  }

  // Condensação: cada componente vira um super-vértice (item d).
  var BLOCKS = {
    nodes: [
      { id: "C1", label: "C1", x: 130, y: 110, component: 0, title: "{a, b}" },
      { id: "C2", label: "C2", x: 330, y: 90, component: 1, title: "{c, d}" },
      { id: "C3", label: "C3", x: 545, y: 110, component: 2, title: "{e, f, g}" },
      { id: "C6", label: "C6", x: 660, y: 265, component: 5, title: "{l, m}" },
      { id: "C4", label: "C4", x: 130, y: 275, component: 3, title: "{h, i}" },
      { id: "C5", label: "C5", x: 340, y: 285, component: 4, title: "{j, k}" },
    ],
    edges: [
      { from: "C1", to: "C2", kind: "path", label: "1" },
      { from: "C2", to: "C3", kind: "path", label: "2" },
      { from: "C3", to: "C6", kind: "path", label: "3" },
      { from: "C1", to: "C4", kind: "path", label: "4" },
      { from: "C4", to: "C5", kind: "path", label: "5" },
    ],
  };

  function build() {
    return [
      G.svgStep(
        "Separa os 13 vértices nos 6 componentes",
        "<p>Nada nos diz o tamanho de cada componente: só que os tamanhos " +
        "n<sub>1</sub>, …, n<sub>6</sub> somam 13. Todo limite desta questão sai de escolher " +
        "essa <strong>partição</strong> — espalhada ao máximo dá o piso de arestas, " +
        "concentrada ao máximo dá o teto.</p>" +
        G.ask(
          "Duas partições bem diferentes: <code>8+1+1+1+1+1</code> e <code>3+2+2+2+2+2</code>. " +
          "Qual das duas precisa de <em>menos</em> arestas para deixar cada bloco conexo?",
          "<p>Nenhuma: as duas gastam <strong>7</strong>. A soma ∑(nᵢ − 1) = 13 − 6 não depende " +
          "de <em>como</em> os 13 vértices foram repartidos, só de quantos blocos existem. " +
          "É por isso que o piso é um número fixo — enquanto o teto muda muito com a partição.</p>",
          { tag: "Preveja antes de somar", reveal: "Conferir",
            hint: "<p>Escreva ∑(nᵢ − 1) = (∑ nᵢ) − 6 e veja o que sobra.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: FOREST }, {
            view: VIEW, nodeRadius: 20, shown: 0,
          });
        }
      ),
      G.svgStep(
        "Piso: cada componente gasta n_i − 1 arestas",
        "<p>Um componente é conexo, e um grafo conexo com n<sub>i</sub> vértices tem no mínimo " +
        "n<sub>i</sub> − 1 arestas (a árvore geradora). Somando os seis:</p>" +
        "<pre class='formula'>|E| ≥ ∑ (nᵢ − 1) = 13 − 6 = 7</pre>" +
        "<p>A igualdade vale exatamente quando cada componente é uma árvore — " +
        "isto é, quando G é uma <strong>floresta</strong>, como a desenhada.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: FOREST }, { view: VIEW, nodeRadius: 20 });
        }
      ),
      G.domStep(
        "Teto: concentre os vértices num K₈",
        "<p>No outro extremo, cinco componentes ficam com um vértice só (0 arestas) e todo o " +
        "resto vai para um único bloco completo. Sobram 13 − 5 = 8 vértices, logo " +
        "C(8,2) = 28. Qualquer partição menos concentrada perde arestas:</p>" +
        G.choice("Qual é o maior |E| possível com n = 13 e k = 6?", [
          { text: "<code>C(13,2) = 78</code>",
            why: "<p>Esse é o teto de um grafo <em>conexo</em> com 13 vértices (o K₁₃). " +
              "Ele ignora a exigência de 6 componentes.</p>" },
          { text: "<code>C(8,2) = 28</code>", ok: true,
            why: "<p>Cinco componentes gastam um vértice cada; os 8 restantes formam um K₈. " +
              "Em geral, C(n − k + 1, 2).</p>" },
          { text: "<code>C(3,2) + 5·C(2,2) = 8</code>",
            why: "<p>É o máximo da partição mais equilibrada, <code>3+2+2+2+2+2</code>. " +
              "O teto pede o contrário: a partição mais <em>desequilibrada</em> possível, " +
              "que empilha 8 vértices num bloco só.</p>" },
          { text: "<code>13 − 6 = 7</code>",
            why: "<p>7 é o <strong>piso</strong>, não o teto. Quem troca os dois de lugar e usa " +
              "28 onde cabia o piso responde “sim” ao item (a), porque 6 ≤ 28. " +
              "O item (c), esse, não inverte por aí: encolher o teto só reforça o “não”. " +
              "Ele só viraria “sim” para quem estica o teto até C(13,2) = 78, " +
              "porque aí ∑ deg chegaria a 2·78 = 156 &gt; 56.</p>" },
        ], { tag: "Escolha e só então confira" }),
        function (host) {
          EX.Content.table(host, {
            headers: ["Partição dos 13 vértices", "Arestas máximas", "Total"],
            rows: [
              [{ html: "<strong>8 + 1+1+1+1+1</strong>" }, "C(8,2)", { html: "<strong>28</strong>" }],
              ["7 + 2 + 1+1+1+1", "C(7,2) + C(2,2)", "21 + 1 = 22"],
              ["6 + 3 + 1+1+1+1", "C(6,2) + C(3,2)", "15 + 3 = 18"],
              ["3 + 2+2+2+2+2", "C(3,2) + 5·C(2,2)", "3 + 5 = 8"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha do teto",
            html: "<p>O máximo <strong>não</strong> é C(13,2) = 78: isso exigiria um grafo conexo. " +
              "Com k componentes obrigatórios, o teto é C(n − k + 1, 2) = C(8,2) = <strong>28</strong>.</p>",
          });
        }
      ),
      G.svgStep(
        "(a) 6 arestas ficam abaixo do piso",
        "<p>O desenho agora tem exatamente <strong>6</strong> arestas: apaguei j–k. " +
        "Apagar não junta ninguém — j e k se soltaram e cada um virou um componente. " +
        "Conte as cores: são <strong>7</strong>, não 6.</p>" +
        "<p>Isso não é azar da escolha: com |E| = 6 sobram 13 − 6 = 7 blocos no mínimo, " +
        "seja qual for a aresta retirada. Como o enunciado fixa k = 6, " +
        "6 arestas são impossíveis. <strong>Resposta: não.</strong></p>" +
        G.changed(["a aresta j–k saiu do desenho", "k passou a ser o 7º componente"]),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodesSplitJK(), edges: FOREST_MINUS_JK }, {
            view: VIEW, nodeRadius: 20, active: ["j", "k"],
          });
        }
      ),
      G.svgStep(
        "(b) Soma 14 é justamente o piso",
        "<p>Lema do aperto de mãos: ∑ deg(v) = 2·|E|. Então ∑ deg = 14 ⇒ |E| = 7, que é " +
        "exatamente o mínimo calculado. Basta exibir uma testemunha, e ela já está na tela: " +
        "doze vértices de grau 1 e o vértice f de grau 2 somam 12 + 2 = 14.</p>" +
        "<p><strong>Resposta: sim.</strong></p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes({ notes: true }), edges: FOREST }, {
            view: VIEW, nodeRadius: 20, active: ["f"],
          });
        }
      ),
      G.domStep(
        "(c) Soma maior que 56 estoura o teto",
        "<p>De novo pelo aperto de mãos: ∑ deg = 2·|E| ≤ 2 · 28 = 56. Uma soma " +
        "<em>maior</em> que 56 exigiria |E| ≥ 29 &gt; 28.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Grandeza", "Mínimo", "Máximo"],
            rows: [
              ["|E|", "7", "28"],
              ["∑ deg = 2|E|", "14", "56"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro previsível",
            html: "<p>56 <strong>é</strong> atingível (K₈ + 5 isolados). O que a questão pede é " +
              "<em>estritamente maior</em> que 56 — e isso não existe. Responder “sim, com 56” " +
              "troca a pergunta. <strong>Resposta: não.</strong></p>",
          });
        }
      ),
      G.svgStep(
        "(d) Condensa: 6 blocos precisam de 5 elos",
        "<p>Para responder se 5 arestas bastam, esqueça os vértices por um instante e trate " +
        "cada componente como um único super-vértice. Conectar 6 super-vértices exige, no " +
        "mínimo, uma árvore com 6 − 1 = <strong>5</strong> arestas — nem uma a menos.</p>" +
        G.ask(
          "E se uma das cinco arestas novas fosse <code>e–g</code>?",
          "<p>Aí sobrariam só 4 arestas para 6 blocos, e o grafo <strong>não</strong> ficaria " +
          "conexo. e e g já estão no mesmo componente: uma aresta interna não muda k. " +
          "Só aresta <em>entre</em> blocos diferentes conta para o k − 1.</p>",
          { tag: "Antes de avançar", kind: "warn",
            hint: "<p>Pergunte de quanto cada aresta nova consegue baixar o número de componentes.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, BLOCKS, { view: VIEW, nodeRadius: 30 });
        }
      ),
      G.svgStep(
        "(d) Cada elo vira uma aresta real",
        "<p>Cada aresta da árvore de blocos é realizada escolhendo um vértice em cada ponta: " +
        "b–c, d–e, g–m, a–h e i–j. Nenhuma delas cria laço ou paralela, então o grafo continua " +
        "simples, fica conexo e passa a ter 7 + 5 = 12 arestas.</p>" +
        "<p><strong>Resposta: sim.</strong></p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: FOREST.concat(BRIDGES) }, {
            view: VIEW, nodeRadius: 20,
            activeEdges: BRIDGES.map(function (e) { return [e.from, e.to]; }),
          });
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>Os quatro itens saem de dois limites (7 e 28), do lema do aperto de mãos e da " +
        "árvore de componentes.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "<p>(a) <strong>Não</strong> — 6 &lt; 7 = n − k.<br>" +
              "(b) <strong>Sim</strong> — 14 = 2·7, atingido pela floresta.<br>" +
              "(c) <strong>Não</strong> — 2|E| ≤ 56, e a pergunta pede &gt; 56.<br>" +
              "(d) <strong>Sim</strong> — k − 1 = 5 arestas conectam os 6 blocos.</p>",
          });
          EX.Content.table(host, {
            headers: ["Fórmula", "Aqui", "Serve para"],
            rows: [
              ["|E| ≥ n − k", "7", "piso (floresta)"],
              ["|E| ≤ C(n − k + 1, 2)", "28", "teto (K₈ + isolados)"],
              ["∑ deg = 2|E|", "14 a 56", "traduzir soma de graus em arestas"],
              ["arestas p/ conectar = k − 1", "5", "juntar componentes"],
            ],
          });
          G.checklist(host, [
            { text: "escrevi o intervalo |E| ∈ [7, 28] antes de olhar os itens", cls: "ok" },
            { text: "converti toda soma de graus em arestas por ∑ deg = 2|E|", cls: "ok" },
            { text: "li “maior que 56” como estrito: 56 é atingível, acima disso não", cls: "ok" },
            { text: "contei k − 1 arestas ENTRE blocos, não arestas quaisquer", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Enunciado que dá <em>n</em> e <em>k</em> e pergunta “é possível…?” quase sempre " +
              "quer o intervalo [n − k, C(n − k + 1, 2)]. Escreva o intervalo primeiro; depois " +
              "cada item vira uma comparação. Para itens sobre soma de graus, converta com " +
              "∑ deg = 2|E| antes de comparar.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-01-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 1 · 2023/1",
    title: "Limites com 13 vértices e 6 componentes",
    type: "computacional",
    tags: ["gr-simple-graph", "gr-components", "gr-edge-bounds", "gr-handshaking"],
    hubDesc: "Mínimo, máximo, soma de graus e conexão com k−1 arestas.",
    statement:
      "<p>Considerando um grafo não direcionado simples <code>G = (V, E)</code> com 13 vértices e 6 componentes, responda e justifique (sem justificativa adequada a resposta é desconsiderada):</p>" +
      "<ol type='a'>" +
      "<li>É possível que esse grafo possua 06 arestas?</li>" +
      "<li>É possível que a soma de graus de todos os vértices seja igual a 14?</li>" +
      "<li>É possível que a soma de graus de todos os vértices seja maior que 56?</li>" +
      "<li>É possível transformar este grafo em um grafo conexo com a inclusão de 5 arestas?</li>" +
      "</ol>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-01-q1",
      label: "1ª avaliação 2023/1 · Q1",
      exam: "p1-23-01",
      item: "q1",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
