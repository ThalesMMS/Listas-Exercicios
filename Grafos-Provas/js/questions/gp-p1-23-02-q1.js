/*
 * gp-p1-23-02-q1 — Limites com 15 vértices e 7 componentes.
 * Variante de 23-01-q1: n/k diferentes e (c) é Sim.
 *
 * Layout único para toda a sequência: 9 vértices em círculo (o componente
 * "grande") + 6 vértices soltos. As coordenadas nunca mudam; muda só quantas
 * arestas do K9 estão reveladas (shown: 8 → 21 → 36), o que faz o mínimo, o
 * exemplo do item (c) e o máximo serem literalmente o MESMO desenho em três
 * estágios de densidade.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 380];
  var R = 18;

  var BIG_IDS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
  var BIG_POS = [
    [215, 45], [305, 78], [353, 161], [336, 255], [263, 317],
    [167, 317], [94, 255], [77, 161], [125, 78],
  ];
  var FREE_POS = [
    [500, 120], [600, 120], [700, 120],
    [500, 260], [600, 260], [700, 260],
  ];

  var BIG = BIG_IDS.map(function (id, i) {
    return {
      id: id,
      x: BIG_POS[i][0],
      y: BIG_POS[i][1],
      title: "vértice do componente grande — é aqui que todas as arestas cabem",
    };
  });
  var FREE = FREE_POS.map(function (p, i) {
    return {
      id: String(10 + i),
      x: p[0],
      y: p[1],
      title: "componente trivial: 1 vértice, 0 arestas",
    };
  });

  /* K9 com as 8 arestas do caminho 1—2—…—9 PRIMEIRO: assim shown:8 já é uma
   * árvore geradora do componente, e qualquer shown maior continua conexo. */
  function k9Edges() {
    var out = [];
    var i, a, b;
    for (i = 0; i < 8; i++) out.push({ from: BIG_IDS[i], to: BIG_IDS[i + 1] });
    for (a = 0; a < 9; a++) {
      for (b = a + 2; b < 9; b++) out.push({ from: BIG_IDS[a], to: BIG_IDS[b] });
    }
    return out;
  }
  var EDGES = k9Edges();

  function nodes(freeNote) {
    return BIG.concat(FREE.map(function (n) {
      var c = G.clone(n);
      if (freeNote) c.note = freeNote;
      return c;
    }));
  }

  function build() {
    return [
      G.domStep(
        "Traduzir 15 vértices e 7 componentes numa faixa para |E|",
        "<p>Os três itens perguntam coisas diferentes, mas todos caem na mesma grandeza: " +
        "<strong>quantas arestas cabem</strong>. O aperto de mão faz a conversão — " +
        "∑<sub>v</sub> deg(v) = 2|E| —, então soma de graus e número de arestas são a mesma pergunta " +
        "com escalas diferentes.</p>" +
        "<p>Resolvida a faixa <code>|E|<sub>mín</sub> ≤ |E| ≤ |E|<sub>máx</sub></code>, os três itens viram " +
        "consulta de tabela.</p>" +
        G.choice(
          "Antes de qualquer conta: qual é o <strong>menor</strong> número de arestas que um grafo simples " +
          "com n = 15 e k = 7 componentes pode ter?",
          [
            { text: "<code>8</code>", ok: true,
              why: "<p>Um componente com c<sub>i</sub> vértices custa pelo menos c<sub>i</sub> − 1 arestas. " +
                "Somando os sete: |E| ≥ ∑(c<sub>i</sub> − 1) = n − k = 15 − 7 = <strong>8</strong>. " +
                "Os dois passos seguintes montam essa soma devagar.</p>" },
            { text: "<code>7</code>",
              why: "<p>Contar uma aresta por componente. k = 7 é quantidade de <em>componentes</em>, e " +
                "componente de um vértice só não gasta aresta nenhuma — o custo vem do <em>tamanho</em> de " +
                "cada componente. Não por acaso, 7 é justamente o número que o item (a) oferece.</p>" },
            { text: "<code>14</code>",
              why: "<p>14 = n − 1 é o piso de um grafo <strong>conexo</strong> (k = 1). Cada componente a " +
                "mais desconta uma aresta desse piso: 14 − 6 = 8.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Dado do enunciado", "O que ele obriga"],
            rows: [
              ["n = 15", "quinze vértices, todos usados"],
              ["k = 7 componentes", "cada componente é conexo e tem ≥ 1 vértice"],
              ["simples", "sem laço e sem aresta paralela"],
              [{ html: "(a) |E| = 7" }, "cai abaixo ou dentro da faixa?"],
              [{ html: "(b) ∑ deg = 16" }, { html: "⇒ |E| = 8" }],
              [{ html: "(c) ∑ deg &gt; 40" }, { html: "⇒ |E| ≥ 21" }],
            ],
          });
        }
      ),
      G.svgStep(
        "Regra do mínimo: um componente com c vértices custa c − 1 arestas",
        "<p>Um componente conexo com c vértices precisa de pelo menos c − 1 arestas — menos que isso " +
        "e ele se parte em dois. O piso é atingido exatamente quando o componente é uma <strong>árvore</strong>.</p>" +
        "<p>No destaque, um componente de 9 vértices desenhado com 8 arestas. Tirar qualquer uma delas " +
        "aumenta o número de componentes, o que quebraria o k = 7 pedido.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: EDGES }, {
            view: VIEW,
            nodeRadius: R,
            shown: 8,
            marked: BIG_IDS,
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Somando os 7 componentes: |E| ≥ n − k = 8",
        "<p>Somando a regra sobre os k componentes: |E| ≥ ∑(c<sub>i</sub> − 1) = n − k = 15 − 7 = <strong>8</strong>. " +
        "A conta não depende de como os 15 vértices se dividem: só do total e da quantidade de componentes.</p>" +
        "<p>Aqui os 6 componentes triviais contribuem 0 arestas cada e o sétimo carrega as 8. " +
        "É uma <em>floresta</em> com 7 árvores — o piso é atingível, não é só um limite teórico.</p>" +
        G.ask(
          "Agora o teto. Você tem 15 vértices para repartir em 7 componentes: qual repartição deixa caber " +
          "o <em>maior</em> número de arestas?",
          "<p>Seis componentes de 1 vértice e um de 9 — e esse de 9 completo. Como C(c,2) cresce como c², " +
          "todo vértice devolvido ao componente grande rende mais do que rendia no pequeno; concentrar " +
          "sempre ganha de repartir. Logo |E|<sub>máx</sub> = C(9,2) = <strong>36</strong>, conferido no " +
          "próximo passo.</p>",
          { tag: "Preveja", reveal: "Conferir",
            hint: "<p>Teste duas repartições dos 15 vértices em 7 partes e some C(c,2) em cada uma: " +
              "9+1+1+1+1+1+1 dá C(9,2) = 36; 3+2+2+2+2+2+2 dá 3 + 6×1 = 9. Qual das duas ganha, e por quê?</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes("0 aresta"), edges: EDGES }, {
            view: VIEW,
            nodeRadius: R,
            shown: 8,
            marked: BIG_IDS,
          });
        }
      ),
      G.svgStep(
        "Regra do máximo: encolha 6 componentes e engorde um só",
        "<p>Para maximizar arestas, gaste o mínimo de vértices nos componentes obrigatórios: 6 deles com " +
        "1 vértice. Sobram 15 − 6 = 9 vértices para um único componente, e o mais denso possível num grafo " +
        "simples é o completo K<sub>9</sub>.</p>" +
        "<p>Logo |E| ≤ C(9,2) = <strong>36</strong>, e ∑ deg ≤ 72. O desenho é o mesmo dos passos anteriores " +
        "com todas as 36 arestas acesas.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes("0 aresta"), edges: EDGES }, {
            view: VIEW,
            nodeRadius: R,
            highlight: BIG_IDS,
          });
        }
      ),
      G.domStep(
        "Armadilha: nem 7 no piso, nem C(15,2) no teto",
        "<p>Os dois erros clássicos são ler o piso como “um por componente” e o teto como “o completo dos 15”. " +
        "Ambos ignoram que os componentes precisam ficar <strong>separados</strong>: cada vértice retirado do " +
        "componente grande custa arestas quadraticamente.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Confira antes de responder",
            html:
              "<p>C(15,2) = 105 é o teto de um grafo <em>conexo</em> (k = 1). Com k = 7 o teto cai para 36, " +
              "quase um terço. E k = 7 componentes não significam 7 arestas: significam n − k = 8.</p>",
          });
          EX.Content.table(host, {
            headers: ["Leitura", "Errada", "Certa"],
            rows: [
              ["mínimo de |E|", "7 (= k)", "8 (= n − k)"],
              ["máximo de |E|", "105 (= C(15,2))", "36 (= C(n−k+1,2))"],
              ["faixa de ∑ deg", "0 … 210", "16 … 72"],
            ],
          });
        }
      ),
      G.domStep(
        "(a) Sete arestas ficam abaixo do piso",
        "<p>7 &lt; 8, então nenhum grafo com 15 vértices e 7 componentes tem 7 arestas.</p>" +
        "<p>Vale ver pela contrapositiva, que é o argumento mais curto de escrever na prova: cada aresta " +
        "acrescentada a um grafo sem arestas junta no máximo dois componentes, então 7 arestas deixam " +
        "pelo menos 15 − 7 = 8 componentes — um a mais do que o enunciado permite.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "(a) Não é possível",
            html: "<p>Uma floresta com 7 árvores e 15 vértices já gasta 8 arestas. Com 7, sobra um componente extra.</p>",
          });
        }
      ),
      G.domStep(
        "(b) Soma 16 é exatamente o piso",
        "<p>∑ deg = 16 ⇒ |E| = 8, que é o mínimo calculado. O caso extremo é sempre o mais fácil de " +
        "justificar: basta exibir a floresta do passo anterior.</p>" +
        "<p>Repare que a soma é par, como o aperto de mão exige. Uma soma ímpar seria descartada de " +
        "imediato, sem nem olhar para n e k.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "(b) É possível",
            html: "<p>2 × 8 = 16. Exemplo: uma árvore com 9 vértices (8 arestas) e 6 vértices isolados.</p>",
          });
        }
      ),
      G.svgStep(
        "(c) Soma &gt; 40 pede |E| ≥ 21, e 21 cabe na faixa",
        "<p>∑ deg &gt; 40 ⇒ |E| &gt; 20 ⇒ |E| ≥ 21. Como 8 ≤ 21 ≤ 36, a faixa aceita — e sobra folga até 36.</p>" +
        "<p>O desenho exibe um exemplo concreto: os mesmos 9 vértices do componente grande com 21 das " +
        "36 arestas do K<sub>9</sub> (as 8 do caminho garantem que ele continua conexo) e os 6 isolados. " +
        "São 15 vértices, 7 componentes, 21 arestas e ∑ deg = 42 &gt; 40. Aqui o veredito difere da " +
        "edição 2023/1, cujo teto era menor que o valor pedido.</p>" +
        G.ask(
          "E se o enunciado pedisse ∑ deg = 74? A resposta continua sendo sim?",
          "<p>Não. 74 = 2 × 37 exigiria |E| = 37, e o teto é 36. É o mesmo raciocínio do item (c), só que " +
          "batendo na outra ponta da faixa — repare que “é possível?” pode falhar por baixo (item a) ou " +
          "por cima, e a faixa 8 ≤ |E| ≤ 36 responde aos dois casos de uma vez.</p>",
          { tag: "Teste a faixa", reveal: "Conferir" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes("0 aresta"), edges: EDGES }, {
            view: VIEW,
            nodeRadius: R,
            shown: 21,
            marked: BIG_IDS,
          });
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>Os três itens saíram da mesma faixa 8 ≤ |E| ≤ 36, ou seja 16 ≤ ∑ deg ≤ 72.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html:
              "<p>(a) <strong>Não</strong> — 7 &lt; 8 = n − k.<br>" +
              "(b) <strong>Sim</strong> — 16 = 2 × 8, o piso, atingido por uma floresta de 7 árvores.<br>" +
              "(c) <strong>Sim</strong> — 42 = 2 × 21 e 21 está entre 8 e 36.</p>",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como reconhecer na prova",
            html:
              "<p>Enunciado que dá n e k e pergunta sobre número de arestas ou soma de graus: escreva " +
              "de saída as duas fórmulas <code>n − k</code> e <code>C(n − k + 1, 2)</code>, converta " +
              "soma de graus em arestas dividindo por 2 e responda cada item por comparação.</p>",
          });
          G.checklist(host, [
            { text: "mín |E| = n − k = 8 (e não 7 = k)", cls: "ok" },
            { text: "máx |E| = C(n − k + 1, 2) = 36 (e não 105 = C(15,2))", cls: "ok" },
            { text: "soma de graus convertida em arestas: ∑ deg = 2|E|", cls: "ok" },
            { text: "cada item respondido comparando com a faixa 8 ≤ |E| ≤ 36", cls: "ok" },
            { text: "(c) exibe um exemplo concreto, não só o limite: K6 + K4 + 5 isolados também serve", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-02-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 1 · 2023/2",
    title: "Limites com 15 vértices e 7 componentes",
    type: "computacional",
    tags: ["gr-simple-graph", "gr-components", "gr-edge-bounds", "gr-handshaking"],
    hubDesc: "Variante 15/7: o item (c) cabe no máximo, ao contrário de 2023/1.",
    statement:
      "<p>Considerando um grafo não direcionado simples <code>G = (V, E)</code> com 15 vértices e 7 componentes, responda e justifique:</p>" +
      "<ol type='a'>" +
      "<li>É possível que esse grafo possua 07 arestas?</li>" +
      "<li>É possível que a soma de graus de todos os vértices seja igual a 16?</li>" +
      "<li>É possível que a soma de graus de todos os vértices seja maior que 40?</li>" +
      "</ol>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-02-q1",
      label: "1ª avaliação 2023/2 · Q1",
      exam: "p1-23-02",
      item: "q1",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
