/*
 * gp-p2-23-02-q3.js — Rango Bom: oferta limitada / fluxo ou emparelhamento.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [800, 420];

  var PREF = { a1: "A1={1,2}", a2: "A2={2}", a3: "A3={2,3}" };
  var ESTOQUE = { b1: "q1=2", b2: "q2=1", b3: "q3=1" };

  var NODES = [
    { id: "s", x: 70, y: 200, role: "source" },
    { id: "a1", x: 240, y: 80 },
    { id: "a2", x: 240, y: 200 },
    { id: "a3", x: 240, y: 320 },
    { id: "b1", x: 480, y: 80 },
    { id: "b2", x: 480, y: 200 },
    { id: "b3", x: 480, y: 320 },
    { id: "t", x: 700, y: 200, role: "sink" },
  ];

  var PAPEL = {
    s: "Fonte s: cada unidade que sai daqui é um cliente que será servido.",
    a1: "Cliente a1 — aceita os pratos b1 e b2 (A1 = {1, 2}).",
    a2: "Cliente a2 — só aceita o prato b2 (A2 = {2}). É o mais frágil.",
    a3: "Cliente a3 — aceita b2 e b3 (A3 = {2, 3}).",
    b1: "Prato b1 — estoque q1 = 2 porções.",
    b2: "Prato b2 — estoque q2 = 1 porção, disputado por a1, a2 e a3.",
    b3: "Prato b3 — estoque q3 = 1 porção.",
    t: "Sumidouro t: o fluxo que chega aqui é F, o número de clientes servidos.",
  };

  /* Esquema (não há instância numérica no enunciado): 3 clientes, 3 pratos. */
  var EDGES = [
    { id: "s-a1", from: "s", to: "a1", capacity: 1 },
    { id: "s-a2", from: "s", to: "a2", capacity: 1 },
    { id: "s-a3", from: "s", to: "a3", capacity: 1 },
    { id: "a1-b1", from: "a1", to: "b1", capacity: 1 },
    { id: "a1-b2", from: "a1", to: "b2", capacity: 1 },
    { id: "a2-b2", from: "a2", to: "b2", capacity: 1 },
    { id: "a3-b2", from: "a3", to: "b2", capacity: 1 },
    { id: "a3-b3", from: "a3", to: "b3", capacity: 1 },
    { id: "b1-t", from: "b1", to: "t", capacity: 2, q: "q1" },
    { id: "b2-t", from: "b2", to: "t", capacity: 1, q: "q2" },
    { id: "b3-t", from: "b3", to: "t", capacity: 1, q: "q3" },
  ];

  var ARCO = {
    "s-a1": "s→a1, capacidade 1: a1 recebe no máximo um almoço.",
    "s-a2": "s→a2, capacidade 1: a2 recebe no máximo um almoço.",
    "s-a3": "s→a3, capacidade 1: a3 recebe no máximo um almoço.",
    "a1-b1": "a1→b1, capacidade 1: existe porque 1 ∈ A1 (b1 é aceitável para a1).",
    "a1-b2": "a1→b2, capacidade 1: existe porque 2 ∈ A1.",
    "a2-b2": "a2→b2, capacidade 1: única opção de a2.",
    "a3-b2": "a3→b2, capacidade 1: existe porque 2 ∈ A3.",
    "a3-b3": "a3→b3, capacidade 1: existe porque 3 ∈ A3.",
    "b1-t": "b1→t, capacidade q1 = 2: o estoque do prato b1, não 1.",
    "b2-t": "b2→t, capacidade q2 = 1: o gargalo entre a1, a2 e a3.",
    "b3-t": "b3→t, capacidade q3 = 1: o estoque do prato b3.",
  };

  var LEGENDA = [
    { color: "var(--green)", label: "fonte s" },
    { color: "var(--red)", label: "sumidouro t" },
    { color: "var(--yellow)", label: "arco em foco agora" },
    { color: "var(--ink-dim)", label: "fora do foco" },
  ];

  function net() {
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = PAPEL[n.id];
      if (PREF[n.id]) c.note = PREF[n.id];
      if (ESTOQUE[n.id]) c.note = ESTOQUE[n.id];
      return c;
    });
  }

  /* Arestas com o fluxo do passo; o rótulo mostra fluxo/capacidade e o q_j. */
  function arcs(flows) {
    return EDGES.map(function (e) {
      var c = G.clone(e);
      c.flow = flows && flows[e.id] != null ? flows[e.id] : 0;
      c.label = c.flow + "/" + c.capacity + (e.q ? " (" + e.q + ")" : "");
      c.title = ARCO[e.id] + " Fluxo atual " + c.flow + " de " + c.capacity + ".";
      return c;
    });
  }

  function legenda(svg) {
    if (typeof G.legendSvg === "function") G.legendSvg(svg, LEGENDA, { corner: "top-left" });
  }

  var UM = { "s-a1": 1, "a1-b1": 1, "b1-t": 1 };

  function pergunta(q, a, o) {
    return typeof G.ask === "function" ? G.ask(q, a, o) : "";
  }

  function escolha(q, alts, o) {
    return typeof G.choice === "function" ? G.choice(q, alts, o) : "";
  }

  function build() {
    return [
      G.domStep(
        "Traduz o texto em V, E e objetivo",
        "<p>Vértices: a fonte s, um vértice por cliente a1…an, um vértice por prato b1…bm e o sumidouro t. Arestas (arcos direcionados): s→a<sub>i</sub> com capacidade 1, a<sub>i</sub>→b<sub>j</sub> com capacidade 1 se e só se j ∈ A<sub>i</sub>, e b<sub>j</sub>→t com capacidade q<sub>j</sub>.</p>" +
        "<p>Objetivo: fluxo máximo de s a t. Complexidade: Edmonds-Karp O(VE²), Dinic O(V²E) ou Ford-Fulkerson O(E·F) ⊆ O(E·n), já que o valor do fluxo nunca passa de n.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["peça do enunciado", "no modelo de fluxo"],
            rows: [
              ["n clientes", "vértices a1…an"],
              ["m pratos", "vértices b1…bm"],
              ["“um almoço por cliente”", "capacidade 1 no arco s→ai"],
              ["conjunto de preferências Ai", "existe o arco ai→bj ⇔ j ∈ Ai"],
              ["quantidade produzida qj", "capacidade qj no arco bj→t"],
              ["minimizar vouchers", "maximizar o fluxo s–t"],
            ],
          });
        }
      ),
      G.domStep(
        "Por que minimizar vouchers é maximizar fluxo",
        "<p>Todo cliente termina em um de dois estados: recebe um dos pratos de A<sub>i</sub>, ou recebe voucher. Como são n clientes e não há terceira opção, o número de vouchers é exatamente <strong>n − F</strong>, onde F é a quantidade de clientes atendidos.</p>" +
        "<p>n é fixo pelo enunciado, então minimizar n − F é a mesma coisa que maximizar F. E como o custo do voucher é o mesmo (R$ 10,00) para todo cliente, basta maximizar a <em>quantidade</em> de atendimentos — não há custo diferenciado a otimizar.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "A redução em uma linha",
            html: "vouchers = n − F, com F = valor do fluxo máximo s–t. Minimizar o lado esquerdo ⇔ maximizar F.",
          });
        }
      ),
      G.svgStep(
        "A rede s → clientes → pratos → t",
        "<p>Esquema ilustrativo com n = 3 e m = 3 (o enunciado não dá instância numérica; o que vale é a construção). As pílulas mostram A<sub>i</sub> de cada cliente e q<sub>j</sub> de cada prato; cada rótulo de arco traz fluxo/capacidade.</p>" +
        "<p>Como todas as capacidades são inteiras, o teorema da integralidade garante que existe fluxo máximo inteiro: cada arco a<sub>i</sub>→b<sub>j</sub> vai carregar 0 ou 1, ou seja, uma decisão de atribuição.</p>" +
        escolha(
          "A modelagem inteira se decide num número só: qual capacidade vai no arco <code>b<sub>j</sub> → t</code>?",
          [
            { text: "1, como em todos os outros arcos",
              why: "<p>Isso serviria <em>uma</em> porção por prato e jogaria fora q<sub>j</sub> − 1 almoços já produzidos. Basta imaginar dois clientes que só aceitam b1, com q1 = 2: a capacidade certa serve os dois, a capacidade 1 gera um voucher com uma porção sobrando na chapa.</p>" },
            { text: "q<sub>j</sub>, a quantidade produzida do prato", ok: true,
              why: "<p>É o único lugar do modelo onde a oferta entra. O arco b<sub>j</sub>→t é o gargalo do prato: passa por ele exatamente o número de porções servidas de b<sub>j</sub>, que não pode exceder q<sub>j</sub>.</p>" },
            { text: "o número de clientes que pediram b<sub>j</sub>",
              why: "<p>Essa contagem é a <em>demanda</em>, não a oferta — e ela já está representada pelos arcos a<sub>i</sub>→b<sub>j</sub> que chegam em b<sub>j</sub>. Usá-la como capacidade removeria o limite de estoque, que é o coração do problema.</p>" },
          ],
          { tag: "Decida antes de conferir" }
        ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: net(), edges: arcs(null) }, { view: VIEW, directed: true });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Uma unidade de fluxo = um almoço atribuído",
        "<p>Siga o caminho aceso: s → a1 → b1 → t com 1 unidade. Ler o resultado é ler os arcos do meio — fluxo 1 em a<sub>i</sub>→b<sub>j</sub> significa “o cliente a<sub>i</sub> recebe o prato b<sub>j</sub>”.</p>" +
        "<p>A conservação de fluxo faz o trabalho sozinha: a1 recebeu 1 de s, então precisa mandar exatamente 1 adiante — nunca dois pratos para o mesmo cliente.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: net(), edges: arcs(UM) }, {
            view: VIEW, directed: true, focus: true,
            activeEdges: [["s", "a1"], ["a1", "b1"], ["b1", "t"]],
          });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Onde o gargalo aparece: q2 = 1 para três candidatos",
        "<p>Foco nos arcos que terminam em b2. Os três clientes têm 2 ∈ A<sub>i</sub>, mas o arco b2→t tem capacidade q2 = 1: no máximo um deles come b2.</p>" +
        "<p>É exatamente isso que a capacidade q<sub>j</sub> modela — e é o motivo de a<sub>2</sub>, que só aceita b2, ser o cliente com maior risco de voucher. O fluxo máximo não cai nessa armadilha porque pode <em>desfazer</em> uma escolha pelo arco reverso da rede residual; o guloso, não.</p>" +
        escolha(
          "Suponha um guloso que atenda a1 primeiro e lhe entregue justamente <code>b2</code> — a única porção do prato mais disputado. Quantos vouchers ele acaba distribuindo?",
          [
            { text: "Nenhum",
              why: "<p>Zero é a resposta <em>ótima</em> (a1←b1, a2←b2, a3←b3) e um guloso de sorte cairia nela — mas não este: depois de gastar a única porção de b2 com a1, ele não tem como voltar atrás.</p>" },
            { text: "Um", ok: true,
              why: "<p>a1 fica com b2, a3 ainda encontra b3, e a2 — cujo A2 = {2} — não tem alternativa: F = 2 e vouchers = n − F = 3 − 2 = <strong>1</strong>. Ford-Fulkerson escaparia disso mesmo partindo desse fluxo ruim: como a1→b2 estaria cheio, a residual traria o arco reverso b2→a1, e o caminho aumentante <code>s→a2→b2→a1→b1→t</code> devolveria b2 para a2, empurraria a1 para b1 e levaria F a 3.</p>" },
            { text: "Dois",
              why: "<p>Só a2 fica descoberto. a3 ainda tem b3 livre (q3 = 1) e é atendido normalmente, então a perda do guloso é de um cliente, não de dois.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: net(), edges: arcs(null) }, {
            view: VIEW, directed: true, focus: true,
            activeEdges: [["a1", "b2"], ["a2", "b2"], ["a3", "b2"], ["b2", "t"]],
          });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Rede residual: o que ainda dá para mudar",
        "<p>Com o fluxo do passo anterior, a rede residual troca cada arco cheio pelo seu reverso. s→a1 sumiu (capacidade 1, fluxo 1: folga zero) e no lugar apareceu a1→s com 1 — é a permissão para devolver aquela unidade.</p>" +
        "<p>Ford-Fulkerson repete: procurar um caminho de s a t nesta rede residual e empurrar o gargalo do caminho. Quando não existe mais caminho, F é máximo — e o corte mínimo vale exatamente F (teorema fluxo máximo/corte mínimo).</p>" +
        "<p>Traduzindo o corte para o Rango Bom: o número de vouchers é o maior valor de |S| − Σ<sub>j ∈ A(S)</sub> q<sub>j</sub> sobre os subconjuntos S de clientes (zero quando essa diferença é negativa), com A(S) = união dos A<sub>i</sub> com i em S. É a versão com estoque do teorema de Hall: o corte mínimo exibe o grupo de clientes cujas preferências, somadas, não têm porção suficiente.</p>" +
        pergunta(
          "Nenhum arco está escurecido de propósito: olhe a rede residual inteira. Ainda existe caminho de s a t? Onde ele termina?",
          "<p>Existe: <code>s→a2→b2→t</code>, os três com folga 1 — empurra 1 unidade. Depois dele ainda cabe <code>s→a3→b3→t</code>, também com 1. Aí os três arcos que saem de s ficam saturados, não há mais caminho e o algoritmo para com <strong>F = 3</strong>: todo cliente servido, <strong>zero vouchers</strong>.</p>" +
          "<p>Repare que neste esquema nem foi preciso usar arco reverso — ele só entra em cena quando uma escolha anterior precisa ser desfeita, como no guloso do passo anterior.</p>",
          { tag: "Preveja", reveal: "Conferir", hint: "<p>Comece por a2: ele é o cliente com uma opção só, e o arco s→a2 ainda está vazio.</p>" }
        ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: net(), edges: arcs(UM) }, {
            view: VIEW, directed: true, residual: true,
            activeEdges: [["s", "a1"], ["a1", "b1"], ["b1", "t"]],
          });
          legenda(svg);
        }
      ),
      G.domStep(
        "O algoritmo, linha a linha",
        "<p>Quatro passos, todos polinomiais. O tamanho da rede é V = n + m + 2 e E = n + m + Σ|A<sub>i</sub>|, então a construção é linear no tamanho da entrada.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["#", "passo", "custo"],
            rows: [
              ["1", "montar a rede (s, clientes, pratos, t) com as capacidades 1, 1 e qj", "O(n + m + Σ|Ai|)"],
              ["2", "calcular o fluxo máximo s–t com Edmonds-Karp", "O(VE²)"],
              ["3", "ler os arcos ai→bj com fluxo 1: essa é a atribuição", "O(E)"],
              ["4", "dar voucher aos n − F clientes sem fluxo saindo", "O(n)"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Ford-Fulkerson também serve aqui",
            html: "Cada aumento acrescenta pelo menos 1 ao fluxo e F ≤ n, então há no máximo n aumentos: O(E·n), polinomial. Com capacidades inteiras e pequenas não há o patológico do FF.",
          });
        }
      ),
      G.domStep(
        "Modelo equivalente: emparelhamento bipartido",
        "<p>Quem preferir matching: replique cada prato b<sub>j</sub> em q<sub>j</sub> vértices-cópia e ligue a<sub>i</sub> a toda cópia de b<sub>j</sub> com j ∈ A<sub>i</sub>. Um emparelhamento máximo nesse grafo bipartido tem o mesmo tamanho F.</p>" +
        "<p>Hopcroft–Karp resolve em O(E√V). A tradução é exata porque cada cópia só pode ser emparelhada uma vez, que é o mesmo efeito da capacidade q<sub>j</sub>.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["lado", "vértices", "papel"],
            rows: [
              ["clientes", "a1…an (n vértices)", "cada um emparelha no máximo uma vez"],
              ["oferta", "qj cópias de cada prato bj", "Σqj vértices; cada cópia = uma porção"],
              ["arestas", "ai — cópia de bj ⇔ j ∈ Ai", "Σi Σj∈Ai qj arestas (≤ Σ|Ai| · max qj)"],
            ],
          });
        }
      ),
      G.domStep(
        "Armadilhas: a capacidade errada e o húngaro n×n",
        "<p>Duas trocas custam a questão inteira. A primeira é pôr capacidade 1 no arco b<sub>j</sub>→t: isso serviria uma porção por prato e jogaria fora q<sub>j</sub> − 1 almoços. A capacidade do arco que chega em t é q<sub>j</sub>; a capacidade 1 mora nos arcos s→a<sub>i</sub> e a<sub>i</sub>→b<sub>j</sub>.</p>" +
        "<p>A segunda é responder “algoritmo húngaro / problema de atribuição n×n”. Ali existe uma matriz completa de custos c<sub>ij</sub> e todo par é permitido. Aqui não há custo diferenciado — o voucher vale R$ 10,00 para qualquer cliente — e os pares permitidos são só os de A<sub>i</sub>. É cardinalidade com estoque, não custo mínimo.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Capacidade qj, não 1",
            html: "b<sub>j</sub>→t com capacidade 1 transforma o problema em “um cliente por prato” e desperdiça estoque. O gargalo do prato é q<sub>j</sub>.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Húngaro n×n não é o modelo",
            html: "Sem matriz de custos e com listas de preferência, o que se maximiza é a quantidade de atribuições, respeitando o estoque.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>O enunciado pede as três coisas: modelagem, algoritmo e complexidade.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Rede com s, clientes a<sub>i</sub>, pratos b<sub>j</sub> e t; capacidades 1 em s→a<sub>i</sub>, 1 em a<sub>i</sub>→b<sub>j</sub> (só para j ∈ A<sub>i</sub>) e q<sub>j</sub> em b<sub>j</sub>→t. " +
              "Calcule o fluxo máximo F: os arcos a<sub>i</sub>→b<sub>j</sub> com fluxo 1 dão a atribuição e os <strong>n − F</strong> clientes restantes recebem voucher. " +
              "Edmonds-Karp O(VE²) — ou Ford-Fulkerson O(E·n), pois F ≤ n. Equivalente: emparelhamento bipartido máximo com q<sub>j</sub> cópias de cada prato, O(E√V).",
          });
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              "“atribuir X a Y com limite de oferta” ⇒ fluxo máximo, não guloso",
              "capacidade 1 em s→ai (um almoço por cliente)",
              "arco ai→bj existe só se j ∈ Ai",
              "capacidade qj em bj→t (o estoque é o gargalo do prato)",
              "resposta pedida: vouchers = n − F, e a complexidade junto",
            ], { title: "Como reconhecer na prova" });
          }
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-23-02-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 2 · 2023/2",
    title: "Rango Bom: vouchers e estoque",
    type: "conceitual",
    tags: ["modelagem", "fluxo", "emparelhamento", "transporte"],
    hubDesc: "Maximizar alocações com oferta qj via fluxo ou matching; vouchers = n−F.",
    statement:
      "<p>O food truck Rango Bom produz uma grande variedade de diferentes itens do cardápio de almoço. Infelizmente, eles só podem produzir seus alimentos em quantidades limitadas, por isso muitas vezes ficam sem itens populares, deixando os clientes tristes.</p>" +
      "<p>Para minimizar a tristeza de seus clientes, o Rango Bom está implementando um sofisticado sistema de pedidos de almoço. Os clientes enviam mensagens de texto com suas escolhas aceitáveis antes da hora do almoço. Em seguida, utiliza-se um algoritmo para atribuir previamente os almoços aos clientes. Os clientes que não obtiverem uma de suas opções deverão receber um voucher de R$ 10,00. Por razões óbvias, o Rango Bom gostaria de minimizar o número de vouchers distribuídos.</p>" +
      "<p>Forneça um algoritmo eficiente para o Rango Bom atribuir almoços aos clientes. Em geral, suponha que, num determinado dia, o Rango Bom tenha produzido m tipos de alimentos b1, …, bm e a quantidade de cada tipo de alimento b<sub>j</sub> é exatamente q<sub>j</sub>. Suponha que n clientes a1, …, an enviam suas preferências, de modo que cada cliente a<sub>i</sub> envia um conjunto A<sub>i</sub> com uma ou mais opções de almoço aceitáveis, isto é A<sub>i</sub> = { j | b<sub>j</sub> é uma das preferências do cliente a<sub>i</sub> }. O algoritmo deve atribuir a cada cliente uma de suas escolhas ou um voucher de R$ 10,00, minimizando o número total de vouchers.</p>" +
      "<p>Descreva como modelar esse problema por meio de grafos e forneça uma descrição detalhada sobre o seu algoritmo para cálculo da solução (incluindo uma discussão sobre a complexidade da abordagem proposta).</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-23-02-q3",
      label: "2ª avaliação 2023/2 · Q3",
      exam: "p2-23-02",
      item: "q3",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
