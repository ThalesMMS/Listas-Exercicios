/*
 * gp-p2-22-02-q2.js — Bellman-Ford em G2 (pesos negativos).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [780, 430];

  var NODES0 = [
    { id: "s", x: 90, y: 205, dist: 0, pred: "—" },
    { id: "a", x: 300, y: 80, dist: "∞", pred: "—" },
    { id: "b", x: 350, y: 330, dist: "∞", pred: "—" },
    { id: "c", x: 590, y: 80, dist: "∞", pred: "—" },
    { id: "d", x: 590, y: 330, dist: "∞", pred: "—" },
  ];

  var IDS = ["s", "a", "b", "c", "d"];

  var EDGES = [
    { from: "s", to: "a", weight: 6 },
    { from: "s", to: "b", weight: 7 },
    { from: "a", to: "b", weight: 8 },
    { from: "a", to: "c", weight: 5 },
    { from: "a", to: "d", weight: -4 },
    { from: "b", to: "c", weight: -3 },
    { from: "b", to: "d", weight: 9 },
    { from: "c", to: "a", weight: -2 },
    { from: "d", to: "s", weight: 2 },
    { from: "d", to: "c", weight: 7 },
  ];

  /* Relaxação síncrona na ordem das arestas do fixture, |V|−1 = 4. */
  var ITER = [
    { s: 0, a: "∞", b: "∞", c: "∞", d: "∞", pred: { s: "—", a: "—", b: "—", c: "—", d: "—" } },
    { s: 0, a: 6, b: 7, c: "∞", d: "∞", pred: { s: "—", a: "s", b: "s", c: "—", d: "—" } },
    { s: 0, a: 6, b: 7, c: 4, d: 2, pred: { s: "—", a: "s", b: "s", c: "b", d: "a" } },
    { s: 0, a: 2, b: 7, c: 4, d: 2, pred: { s: "—", a: "c", b: "s", c: "b", d: "a" } },
    { s: 0, a: 2, b: 7, c: 4, d: -2, pred: { s: "—", a: "c", b: "s", c: "b", d: "a" } },
  ];

  /* O tooltip do arco explica o sinal do peso, que o número sozinho não conta. */
  function edges() {
    return EDGES.map(function (e) {
      var c = G.clone(e);
      c.title = e.from + " → " + e.to + " · peso " + e.weight +
        (e.weight < 0
          ? " (negativo: é ele que quebra a hipótese de Dijkstra)"
          : " (não negativo)");
      return c;
    });
  }

  function nodesAt(k) {
    var it = ITER[k];
    return IDS.map(function (id, i) {
      var n = G.clone(NODES0[i]);
      n.dist = it[id];
      n.pred = it.pred[id];
      n.title = "vértice " + id + " · d = " + it[id] +
        " (melhor custo de s até " + id + " conhecido após " +
        (k === 0 ? "a inicialização" : "a passagem " + k) + ")" +
        " · π = " + it.pred[id] + " (de quem se chega até aqui)";
      return n;
    });
  }

  function distRows(k) {
    var it = ITER[k];
    return IDS.map(function (v) {
      var prev = k > 0 ? ITER[k - 1][v] : null;
      var state = k === 0 ? "inicialização" : prev === it[v] ? "sem mudança" : "melhorou nesta passagem";
      return { v: v, d: it[v], pred: it.pred[v], state: state };
    });
  }

  /* Sinal tipográfico: o traço do teclado não é o mesmo do resto da página. */
  function sig(n) {
    return n < 0 ? "−" + -n : String(n);
  }

  /* A 5ª passagem só vale como certificado se TODOS os arcos forem testados. */
  function checkRows() {
    var fin = ITER[4];
    return EDGES.map(function (e) {
      var soma = fin[e.from] + e.weight;
      var conta = sig(fin[e.from]) + (e.weight < 0 ? " − " + -e.weight : " + " + e.weight) +
        " = " + sig(soma);
      return [
        e.from + " → " + e.to,
        conta,
        sig(fin[e.to]),
        soma < fin[e.to] ? "sim" : "não",
      ];
    });
  }

  function tableStep(k, title, body, extra) {
    return G.domStep(title, body, function (host) {
      G.distances(host, distRows(k), { title: "d e π ao fim da passagem " + k });
      if (extra) extra(host);
    });
  }

  function build() {
    return [
      G.svgStep(
        "Por que Bellman-Ford e não Dijkstra",
        "<p>Três arcos têm peso negativo: a→d = −4, b→c = −3, c→a = −2 (em destaque). Dijkstra supõe " +
          "que fechar o vértice de menor rótulo é definitivo — com peso negativo essa suposição cai, " +
          "porque um desvio mais longo pode ficar mais barato depois.</p>" +
          "<p>Antes de rodar, verifique que não há ciclo negativo alcançável: a→c→a soma 5 − 2 = 3 e " +
          "s→a→d→s soma 6 − 4 + 2 = 4, ambos positivos. Então Bellman-Ford a partir de s, com " +
          "|V| − 1 = 4 passagens e relaxação síncrona na ordem dos arcos do enunciado.</p>" +
          G.choice(
            "Por que Dijkstra está descartado aqui?",
            [
              {
                text: "Porque existe arco de peso negativo, e Dijkstra fecha rótulo em definitivo.",
                ok: true,
                why: "<p>Dijkstra só é correto quando nenhum arco pode <em>baixar</em> um rótulo já " +
                  "extraído. Vamos ver isso acontecer: d[a] cai de 6 para 2 na 3ª passagem.</p>",
              },
              {
                text: "Porque o grafo tem ciclos (a→c→a, s→a→d→s).",
                why: "<p>Ciclo não atrapalha Dijkstra: com pesos não negativos, nenhum caminho mínimo " +
                  "repete vértice. O que quebra a garantia é o <em>sinal</em> do peso, não o ciclo.</p>",
              },
              {
                text: "Não está: some 4 a todo peso, rode Dijkstra e desconte no fim.",
                why: "<p>Erro clássico. Somar a mesma constante a cada arco penaliza os caminhos " +
                  "<em>com mais arcos</em>. Aqui s→b→c→a (3 arcos, custo 2) viraria 2 + 12 = 14, " +
                  "enquanto s→a (1 arco, custo 6) viraria 10 — a ordem se inverte e a resposta muda. " +
                  "Reponderar só funciona com potenciais por vértice (Johnson), não com constante.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodesAt(0), edges: edges() }, {
            view: VIEW, directed: true, active: ["s"],
            activeEdges: [["a", "d"], ["b", "c"], ["c", "a"]],
          });
        }
      ),
      G.svgStep(
        "Passagem 1: só os arcos que saem de s podem relaxar",
        "<p>A regra é uma só: se d[u] + w(u,v) &lt; d[v], então d[v] ← d[u] + w(u,v) e π[v] ← u.</p>" +
          "<p>No começo apenas d[s] = 0 é finito, e u com d[u] = ∞ nunca melhora ninguém. Sobram s→a " +
          "(0 + 6 = 6) e s→b (0 + 7 = 7). Note que a→b já está no grafo, mas parte de a, que ainda vale ∞ " +
          "no início desta passagem.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodesAt(1), edges: edges() }, {
            view: VIEW, directed: true, focus: true,
            marked: ["s"], active: ["a", "b"],
            activeEdges: [["s", "a"], ["s", "b"]],
          });
        }
      ),
      tableStep(
        1,
        "Estado após a passagem 1",
        "<p>Duas melhorias, dois predecessores. c e d continuam inalcançados: nenhum arco finito chegou " +
          "até eles ainda. A tabela é o que se entrega na prova — o desenho só a ilustra.</p>"
      ),
      G.svgStep(
        "Passagem 2: os arcos negativos entram em cena",
        "<p>Agora a e b têm rótulo finito e propagam. Dois candidatos disputam c: a→c dá 6 + 5 = 11 e " +
          "b→c dá 7 − 3 = 4. Fica o menor, 4, com π[c] = b. Em paralelo a→d dá 6 − 4 = 2, e b→d " +
          "(7 + 9 = 16) perde.</p>" +
          "<p>Repare que o caminho vencedor até c é o que passa pelo vértice <em>mais caro</em> " +
          "(b vale 7, a vale 6). É o peso negativo virando o jogo.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodesAt(2), edges: edges() }, {
            view: VIEW, directed: true, focus: true,
            marked: ["s", "a", "b"], active: ["c", "d"],
            activeEdges: [["b", "c"], ["a", "d"]],
          });
        }
      ),
      tableStep(
        2,
        "Estado após a passagem 2",
        "<p>Todos os cinco vértices já têm rótulo finito. Isso <strong>não</strong> significa que o " +
          "algoritmo acabou: rótulo finito é só um limite superior; ainda faltam passagens para ele " +
          "assentar.</p>" +
          G.ask(
            "d[a] = 6 pelo arco direto s→a. Esse valor ainda pode cair?",
            "<p>Pode, e vai: c já vale 4 e o arco c→a pesa −2, logo 4 − 2 = 2 &lt; 6. Na próxima " +
              "passagem d[a] cai para 2 e π[a] passa de s para c. O rótulo de um vértice em " +
              "Bellman-Ford só é definitivo depois da última passagem — nunca no instante em que " +
              "ficou finito.</p>",
            {
              tag: "Preveja",
              hint: "<p>Procure um arco que <em>chega</em> em a e olhe o rótulo atual da origem dele.</p>",
              reveal: "Conferir",
            }
          )
      ),
      G.svgStep(
        "Passagem 3: c→a corrige quem já parecia pronto",
        "<p>c vale 4 e o arco c→a pesa −2, então 4 − 2 = 2 &lt; 6. O rótulo de a cai de 6 para 2 e o " +
          "predecessor muda de s para c: o caminho ótimo até a é s → b → c → a, com três arcos, e não " +
          "o arco direto s→a.</p>" +
          "<p>É por isso que Bellman-Ford repete |V| − 1 vezes: a k-ésima passagem garante todos os " +
          "caminhos mínimos com até k arcos.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodesAt(3), edges: edges() }, {
            view: VIEW, directed: true, focus: true,
            marked: ["b", "c"], active: ["a"],
            activeEdges: [["c", "a"]],
          });
        }
      ),
      tableStep(
        3,
        "Estado após a passagem 3",
        "<p>Só a mudou. d ainda carrega 2, que foi calculado com o valor <em>antigo</em> de a.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha: rodar Dijkstra por hábito",
            html: "Dijkstra extrairia a com chave 6 logo na segunda iteração e fecharia esse rótulo " +
              "para sempre — entregaria d(a) = 6 e d(d) = 2, ambos errados. Sempre que o enunciado " +
              "trouxer um peso negativo, o algoritmo é Bellman-Ford (ou Floyd-Warshall, se o pedido " +
              "for todos-para-todos).",
          });
        }
      ),
      G.svgStep(
        "Passagem 4: a melhoria de a desce para d",
        "<p>Com d[a] = 2, o arco a→d dá 2 − 4 = −2, melhor que os 2 atuais. d fecha em −2 e π[d] " +
          "continua a — mudou a distância, não o predecessor.</p>" +
          "<p>Foi a última passagem necessária: o caminho mais longo aqui, s → b → c → a → d, tem 4 " +
          "arcos = |V| − 1.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodesAt(4), edges: edges() }, {
            view: VIEW, directed: true, focus: true,
            marked: ["s", "b", "c", "a"], active: ["d"],
            activeEdges: [["a", "d"]],
          });
        }
      ),
      G.domStep(
        "Reconstruir os caminhos por π",
        "<p>Cada caminho sai do vetor de predecessores, lido de trás para frente até chegar em s: " +
          "d ← a ← c ← b ← s.</p>",
        function (host) {
          G.distances(host, distRows(4), { title: "d e π finais" });
          EX.Content.table(host, {
            headers: ["vértice", "distância", "caminho mínimo", "nº de arcos"],
            rows: [
              ["s", "0", "—", "0"],
              ["a", "2", "s → b → c → a", "3"],
              ["b", "7", "s → b", "1"],
              ["c", "4", "s → b → c", "2"],
              ["d", "−2", "s → b → c → a → d", "4"],
            ],
          });
        }
      ),
      G.domStep(
        "5ª passagem: o certificado de que a resposta vale",
        "<p>Bellman-Ford só termina com uma passagem extra de verificação, e ela testa os " +
          "<strong>dez</strong> arcos, não só os suspeitos. Se algum ainda relaxasse, haveria ciclo " +
          "negativo alcançável a partir de s e o problema não teria solução.</p>" +
          G.ask(
            "Troque o peso de c→a de −2 para <strong>−7</strong>. O que esta passagem passaria a acusar?",
            "<p>O ciclo a→c→a passaria a somar 5 − 7 = −2 &lt; 0. Dando voltas nele o custo cai sem " +
              "limite, e do ciclo se alcança b (a→b), d (a→d) e até s (a→d→s): <em>nenhum</em> " +
              "vértice teria caminho mínimo. A 5ª passagem denuncia isso por ainda conseguir " +
              "relaxar. Repare no que a verificação detecta: não é um peso negativo, é um " +
              "<strong>ciclo</strong> de soma negativa.</p>",
            {
              tag: "Preveja",
              hint: "<p>Some os pesos ao longo de a→c→a e compare com zero.</p>",
              reveal: "Conferir",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["arco testado", "d[u] + w", "d[v]", "relaxa?"],
            rows: checkRows(),
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Cuidado com a ordem das arestas",
            html: "Com relaxação assíncrona (CLRS), a mesma varredura pode propagar mais numa única " +
              "passagem e o vetor converge antes. O número de passagens muda; as distâncias finais, não. " +
              "Se a prova pede o passo a passo, declare qual ordem você usou.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Distâncias e predecessores estáveis após 4 passagens, confirmados pela 5ª.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "d(s)=0, d(a)=2, d(b)=7, d(c)=4, d(d)=−2. Predecessores: a←c, b←s, c←b, d←a. " +
              "Caminhos: a via s-b-c-a; b via s-b; c via s-b-c; d via s-b-c-a-d.",
          });
          G.checklist(host, [
            { text: "d(s) = 0 e nenhum rótulo ficou em ∞ (todos alcançáveis a partir de s)", cls: "ok" },
            { text: "cada d(v) bate com a soma dos pesos do caminho listado: 7−3−2 = 2 em a, 7−3 = 4 em c, 7−3−2−4 = −2 em d", cls: "ok" },
            { text: "π forma uma árvore enraizada em s, sem ciclo: d←a←c←b←s", cls: "ok" },
            { text: "a 5ª passagem não relaxou nenhum dos 10 arcos: sem ciclo negativo", cls: "ok" },
            { text: "nenhum caminho usa mais de |V| − 1 = 4 arcos", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Peso negativo no enunciado = Bellman-Ford. Faça |V| − 1 passagens, uma linha da " +
              "tabela por passagem, e feche com a passagem de verificação. A resposta é o par " +
              "(d, π): sem π não dá para exibir os caminhos.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-22-02-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 2 · 2022/2",
    title: "Caminhos mínimos em G2",
    type: "computacional",
    tags: ["bellman-ford", "pesos-negativos", "caminho-minimo"],
    hubDesc: "Bellman-Ford síncrono a partir de s, com tabela de distâncias por passagem.",
    statement:
      "<p>Determine (passo a passo) os caminhos mínimos em G2 do vértice s para todos os demais.</p>" +
      "<p>Arcos e pesos: s→a 6, s→b 7, a→b 8, a→c 5, a→d −4, b→c −3, b→d 9, c→a −2, d→s 2, d→c 7.</p>" +
      "<p>Layout: s à esquerda; a acima de b; c acima de d.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-22-02-q2",
      label: "2ª avaliação 2022/2 · Q2",
      exam: "p2-22-02",
      item: "q2",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
