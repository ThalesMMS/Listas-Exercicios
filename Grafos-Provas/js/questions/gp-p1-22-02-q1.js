/*
 * gp-p1-22-02-q1 — Paridade de graus (V/F).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [780, 330];

  /*
   * Um único palco com os dois contraexemplos mínimos (K2 à esquerda, C4 à
   * direita). As coordenadas NÃO mudam entre passos: cada item liga/desliga
   * o foco sobre a peça que sustenta a justificativa.
   */
  var BASE = [
    { id: "u", x: 150, y: 150 },
    { id: "v", x: 330, y: 150 },
    { id: "a", x: 520, y: 90 },
    { id: "b", x: 700, y: 90 },
    { id: "d", x: 520, y: 250 },
    { id: "c", x: 700, y: 250 },
  ];
  var K2 = ["u", "v"];
  var C4 = ["a", "b", "c", "d"];
  var TITLES = {
    u: "u ∈ K₂ — grau 1 (ímpar): só a aresta uv incide nele",
    v: "v ∈ K₂ — grau 1 (ímpar): só a aresta uv incide nele",
    a: "a ∈ C₄ — grau 2 (par): arestas ab e ad",
    b: "b ∈ C₄ — grau 2 (par): arestas ab e bc",
    c: "c ∈ C₄ — grau 2 (par): arestas bc e cd",
    d: "d ∈ C₄ — grau 2 (par): arestas cd e ad",
  };
  var EDGES = [
    { from: "u", to: "v", title: "K₂: única aresta. Soma 1 em deg(u) e 1 em deg(v) — cada aresta é contada duas vezes." },
    { from: "a", to: "b", title: "C₄: soma 1 em deg(a) e 1 em deg(b)." },
    { from: "b", to: "c", title: "C₄: soma 1 em deg(b) e 1 em deg(c)." },
    { from: "c", to: "d", title: "C₄: soma 1 em deg(c) e 1 em deg(d)." },
    { from: "d", to: "a", title: "C₄: soma 1 em deg(d) e 1 em deg(a)." },
  ];

  // Cena estável: só as anotações de grau mudam de um passo para outro.
  function scene(notes) {
    notes = notes || {};
    return {
      nodes: BASE.map(function (n) {
        var c = G.clone(n);
        c.title = TITLES[n.id];
        if (notes[n.id] != null) c.note = notes[n.id];
        return c;
      }),
      edges: EDGES,
    };
  }

  function degNotes(ids, text) {
    var out = {};
    ids.forEach(function (id) { out[id] = text; });
    return out;
  }

  function build() {
    return [
      G.domStep(
        "O que cada item exige como prova",
        "<p>Três dos cinco itens são afirmações <strong>universais</strong> («sempre»): para derrubá-las basta " +
        "<span class='accent'>um</span> contraexemplo. Só (a) precisa de demonstração, porque é a única que " +
        "decorre de um teorema. Organizar isso antes evita procurar prova onde bastava exemplo.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Item", "Afirma que…", "Obrigação"],
            rows: [
              ["a", "nº de ímpares é sempre par", { html: "provar (vem do lema)" }],
              ["b", "nº de pares é sempre ímpar", { html: "1 contraexemplo" }],
              ["c", "sempre existe grau par", { html: "1 contraexemplo" }],
              ["d", "sempre existe grau ímpar", { html: "1 contraexemplo" }],
              ["e", "nº de ímpares = nº de pares", { html: "1 contraexemplo" }],
            ],
            activeRow: 0,
          });
        }
      ),
      G.domStep(
        "Lema do aperto de mãos",
        "<p>Cada aresta tem duas pontas e é contada uma vez em cada extremidade. Logo a soma dos graus conta " +
        "cada aresta exatamente duas vezes: <code>∑ deg(v) = 2|E|</code>. Esse é o único fato do enunciado " +
        "que não depende de desenho.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "Lema do aperto de mãos",
            html: "Em todo grafo não dirigido, <code>∑<sub>v∈V</sub> deg(v) = 2|E|</code>. " +
              "Em particular a soma dos graus é <strong>par</strong>. Nada é afirmado, a priori, sobre os graus pares.",
          });
        }
      ),
      G.domStep(
        "Da soma par para a contagem de ímpares",
        "<p>Aqui está a regra que a prova cobra: separe a soma em duas parcelas e use que <em>par − par = par</em>. " +
        "Uma soma de <code>k</code> números ímpares tem a mesma paridade de <code>k</code>; se essa soma é par, " +
        "então <code>k</code> é par.</p>" +
        G.ask(
          "Um colega diz ter desenhado um grafo simples com 5 vértices, todos de grau 3. Isso é possível?",
          "<p>Não. Seriam <strong>5</strong> vértices de grau ímpar, e 5 é ímpar — o passo acima proíbe. " +
          "Pela conta direta, <code>∑ deg = 15</code>, que não é <code>2|E|</code> para nenhum <code>|E|</code> inteiro.</p>",
          { tag: "Preveja", reveal: "Conferir", hint: "<p>Some os graus antes de tentar desenhar: 3+3+3+3+3.</p>" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["#", "Passo algébrico", "Por quê"],
            rows: [
              ["1", { html: "<code>∑<sub>v</sub> deg(v) = 2|E|</code>" }, "lema — é par"],
              ["2", { html: "<code>∑<sub>pares</sub> + ∑<sub>ímpares</sub> = 2|E|</code>" }, "parte V em pares e ímpares"],
              ["3", { html: "<code>∑<sub>pares</sub></code> é par" }, "soma de pares é par"],
              ["4", { html: "<code>∑<sub>ímpares</sub> = 2|E| − ∑<sub>pares</sub></code> é par" }, "par − par = par"],
              ["5", { html: "soma de <code>k</code> ímpares é par ⇔ <code>k</code> par" }, "paridade da soma segue k"],
            ],
            activeRow: 4,
          });
        }
      ),
      G.svgStep(
        "(a) Verdadeira — e os dois testemunhos",
        "<p>O passo 3 já fecha o item: o número de vértices de grau ímpar é <span class='accent'>par</span> " +
        "(0, 2, 4, …). Confira nos dois grafos do palco: <code>K₂</code> tem 2 ímpares, <code>C₄</code> tem 0 — " +
        "as duas contagens são pares, como o lema obriga.</p>" +
        "<p>Amarelo = grau ímpar; verde = grau par. Passe o mouse num vértice para ver a vizinhança que produz o grau.</p>" +
        G.choice("Em <code>C₄</code>, quantos vértices têm grau ímpar — e isso ameaça o item (a)?", [
          { text: "<strong>0</strong>, e (a) continua valendo", ok: true,
            why: "<p><strong>0 é par</strong>. O item fala da <em>quantidade</em> de vértices ímpares, e a quantidade " +
              "pode ser zero. <code>C₄</code> é um caso extremo de (a), não um contraexemplo.</p>" },
          { text: "<strong>4</strong>, todos são ímpares",
            why: "<p>Confusão entre o grau e a sua paridade: em <code>C₄</code> todo grau vale <code>2</code>, que é " +
              "<em>par</em>. Nenhum vértice é de grau ímpar.</p>" },
          { text: "<strong>0</strong>, e por isso (a) é falsa",
            why: "<p>Esse é o erro que mais custa ponto aqui: ler «é sempre par» como «existe pelo menos um ímpar». " +
              "(a) só exige que a contagem seja par, e 0 = 2·0 é par.</p>" },
        ], { tag: "Escolha e só então confira" }),
        VIEW,
        function (svg) {
          G.draw(svg, scene({
            u: "grau 1 · ímpar", v: "grau 1 · ímpar",
            a: "grau 2 · par", b: "grau 2 · par",
            c: "grau 2 · par", d: "grau 2 · par",
          }), { view: VIEW, active: K2, marked: C4 });
        }
      ),
      G.svgStep(
        "(b) Falsa — C₄ tem 4 vértices de grau par",
        "<p>«Sempre ímpar» cai com um único caso. Em <code>C₄</code> todo vértice tem grau 2, então o número de " +
        "vértices de grau par é <strong>4</strong> — par. O lema controla os ímpares; sobre a contagem dos pares " +
        "ele não diz nada, e é exatamente aí que o item erra.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, scene(degNotes(C4, "grau 2 · par")), {
            view: VIEW, marked: C4, focus: true,
          });
        }
      ),
      G.svgStep(
        "(c) Falsa — pode não haver nenhum grau par",
        "<p><code>K₂</code> tem graus 1 e 1: nenhum vértice de grau par. O mesmo vale para qualquer grafo " +
        "<em>r</em>-regular com <em>r</em> ímpar (por exemplo <code>K₄</code>, todos de grau 3). " +
        "Um contraexemplo com dois vértices já basta.</p>" +
        G.choice("Qual dos dois itens, (c) ou (d), o grafo <code>K₂</code> derruba?", [
          { text: "Só (c)", ok: true,
            why: "<p><code>K₂</code> não tem vértice de grau par ⇒ derruba «sempre existe grau par». " +
              "Ele <em>tem</em> vértices de grau ímpar, então é justamente um caso que <strong>confirma</strong> (d) — " +
              "e quem confirma não derruba.</p>" },
          { text: "Só (d)",
            why: "<p>Inversão clássica. Para derrubar (d) («sempre existe grau ímpar») é preciso um grafo " +
              "<em>sem nenhum</em> vértice de grau ímpar, como <code>C₄</code>. <code>K₂</code> é o oposto disso.</p>" },
          { text: "Os dois ao mesmo tempo",
            why: "<p>Impossível: (c) e (d) pedem contraexemplos opostos. Um grafo sem grau par e sem grau ímpar " +
              "teria de não ter vértice nenhum.</p>" },
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, scene(degNotes(K2, "grau 1 · ímpar")), {
            view: VIEW, active: K2, focus: true,
          });
        }
      ),
      G.svgStep(
        "(d) Falsa — pode não haver nenhum grau ímpar",
        "<p>Espelho do item anterior: em <code>C₄</code> todos os graus são 2, logo não existe vértice de grau " +
        "ímpar. Um vértice isolado (grau 0) serve igualmente. Note que <strong>zero é uma quantidade par</strong> — " +
        "por isso (a) continua válida aqui.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, scene(degNotes(C4, "grau 2 · par")), {
            view: VIEW, highlight: C4, focus: true,
          });
        }
      ),
      G.domStep(
        "(e) Falsa — as duas contagens são independentes",
        "<p>Os mesmos dois grafos já usados derrubam o item, e em direções opostas: em <code>C₄</code> sobram " +
        "pares, em <code>K₂</code> sobram ímpares. Não há nenhuma identidade ligando as duas contagens.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Grafo", "nº de ímpares", "nº de pares", "iguais?"],
            rows: [
              ["C₄", "0", "4", { html: "<span class='no'>não</span>" }],
              ["K₂", "2", "0", { html: "<span class='no'>não</span>" }],
            ],
            activeRow: 0,
          });
        }
      ),
      G.domStep(
        "Armadilha: o que o lema NÃO diz",
        "<p>Quase todo ponto perdido nesta questão vem de estender o lema além do que ele garante. " +
        "Ele fala da <em>quantidade</em> de vértices ímpares — não dos valores dos graus, nem da quantidade de pares.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Três erros previsíveis",
            html:
              "<ol>" +
              "<li>Ler «nº de vértices de grau ímpar é par» como «os graus são pares». São coisas diferentes.</li>" +
              "<li>Esquecer que <strong>0 é par</strong>: um grafo sem nenhum vértice de grau ímpar satisfaz (a).</li>" +
              "<li>Concluir algo sobre a contagem dos <em>pares</em>. O lema não a restringe — ela pode ser 0, 4, qualquer valor.</li>" +
              "</ol>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Sem justificativa, não pontua",
            html: "O enunciado desconsidera resposta sem justificativa adequada. Para os itens falsos, escreva o " +
              "contraexemplo <em>com os graus</em>; para (a), cite o lema e o argumento de paridade.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Só (a) sobrevive: é consequência do lema. As outras quatro são universais e caem com " +
        "<code>K₂</code> ou <code>C₄</code>.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<p>(a) <strong>V</strong>. (b) <strong>F</strong>. (c) <strong>F</strong>. (d) <strong>F</strong>. (e) <strong>F</strong>.</p>",
          });
          EX.Content.table(host, {
            headers: ["Item", "Justificativa que vale ponto"],
            rows: [
              ["a", { html: "<code>∑ deg = 2|E|</code> é par ⇒ soma dos ímpares é par ⇒ nº de ímpares é par" }],
              ["b", "C₄: 4 vértices de grau par (4 é par)"],
              ["c", "K₂ (ou K₄): nenhum vértice de grau par"],
              ["d", "C₄ (ou vértice isolado): nenhum vértice de grau ímpar"],
              ["e", "C₄ dá 0 × 4; K₂ dá 2 × 0"],
            ],
          });
          G.checklist(host, [
            { text: "(a) justificada pelo lema ∑ deg = 2|E|, não por exemplos", cls: "ok" },
            { text: "cada item falso veio com um contraexemplo nomeado e com os graus escritos", cls: "ok" },
            { text: "zero contado como quantidade par (C₄ tem 0 ímpares e ainda satisfaz (a))", cls: "ok" },
            { text: "nenhuma conclusão tirada sobre a contagem de vértices de grau par", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html:
              "<ul>" +
              "<li>Enunciado com «sempre» ⇒ procure contraexemplo antes de tentar provar.</li>" +
              "<li>Tenha dois grafos mínimos no bolso: <code>K₂</code> (tudo ímpar) e <code>C₄</code> (tudo par). " +
              "Eles cobrem as quatro afirmações falsas desta questão.</li>" +
              "<li>Toda afirmação sobre <em>contagem de graus</em> começa em <code>∑ deg = 2|E|</code>.</li>" +
              "</ul>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-02-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 1 · 2022/2",
    title: "Paridade de graus",
    type: "conceitual",
    tags: ["gr-handshaking", "gr-degree-parity"],
    hubDesc: "Verdadeiro ou falso sobre quantidade de graus pares e ímpares.",
    statement:
      "<p>Considerando um grafo não direcionado simples <code>G = (V, E)</code>, indique para cada afirmativa se é verdadeira ou falsa, justificando (sem justificativa adequada a resposta é desconsiderada):</p>" +
      "<ol type='a'>" +
      "<li>O número de vértices com grau ímpar é sempre par.</li>" +
      "<li>O número de vértices com grau par é sempre ímpar.</li>" +
      "<li>Sempre existe algum vértice com grau par.</li>" +
      "<li>Sempre existe algum vértice com grau ímpar.</li>" +
      "<li>O número de vértices de grau ímpar é sempre igual ao número de vértices de grau par.</li>" +
      "</ol>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-02-q1",
      label: "1ª avaliação 2022/2 · Q1",
      exam: "p1-22-02",
      item: "q1",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
