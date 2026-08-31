/*
 * gp-p2-23-01-q2.js — Caminhos mínimos em G2; hipótese s = 1.
 *
 * Roteiro: fixa a hipótese s = 1, descarta Dijkstra (pesos negativos), obtém a
 * ordem topológica e relaxa UM vértice por passo com focus na vizinhança.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var POS = [
    { id: "1", x: 70, y: 210, title: "1 — indegree 0: única fonte do dígrafo, por isso s = 1" },
    { id: "2", x: 260, y: 70, title: "2 — recebe de 1 (6) e de 3 (−2); alcança 5" },
    { id: "3", x: 260, y: 210, title: "3 — recebe de 1 (5) e de 4 (−2); alcança 2 e 5" },
    { id: "4", x: 260, y: 350, title: "4 — recebe só de 1 (5); alcança 3 e 6" },
    { id: "5", x: 500, y: 120, title: "5 — recebe de 2 (−1) e de 3 (1); alcança 7" },
    { id: "6", x: 500, y: 300, title: "6 — recebe só de 4 (−1); alcança 7" },
    { id: "7", x: 690, y: 210, title: "7 — indegree 2, outdegree 0: único sumidouro" },
  ];

  var EDGES = [
    { from: "1", to: "2", weight: 6, title: "1→2 custo 6 — o acesso direto a 2; vai perder para o desvio por 4 e 3" },
    { from: "1", to: "3", weight: 5, title: "1→3 custo 5 — acesso direto a 3; perde para 1→4→3 (custo 3)" },
    { from: "1", to: "4", weight: 5, title: "1→4 custo 5 — único arco que entra em 4, logo d(4) = 5 é definitivo" },
    { from: "2", to: "5", weight: -1, title: "2→5 custo −1 — arco negativo: entrar em 5 por 2 BARATEIA o caminho" },
    { from: "3", to: "2", weight: -2, title: "3→2 custo −2 — arco negativo; é ele que derruba d(2) de 6 para 1" },
    { from: "3", to: "5", weight: 1, title: "3→5 custo 1 — alternativa a 2→5; dá 4, pior que 0" },
    { from: "4", to: "3", weight: -2, title: "4→3 custo −2 — arco negativo; derruba d(3) de 5 para 3" },
    { from: "4", to: "6", weight: -1, title: "4→6 custo −1 — único arco que entra em 6" },
    { from: "5", to: "7", weight: 3, title: "5→7 custo 3 — fecha o caminho vencedor até 7" },
    { from: "6", to: "7", weight: 3, title: "6→7 custo 3 — alternativa a 5→7; dá 7, pior que 3" },
  ];

  var INDEG = { "1": "in=0", "2": "in=2", "3": "in=2", "4": "in=1", "5": "in=2", "6": "in=1", "7": "in=2" };
  var ORDER = ["1", "4", "3", "2", "6", "5", "7"];
  var TOPO = {};
  ORDER.forEach(function (v, i) { TOPO[v] = "topo " + (i + 1); });

  /* Estado (d, π) depois de relaxar os arcos de saída de cada vértice. */
  var D0 = { "1": 0 };
  var P0 = {};
  var D1 = { "1": 0, "2": 6, "3": 5, "4": 5 };
  var P1 = { "2": "1", "3": "1", "4": "1" };
  var D2 = { "1": 0, "2": 6, "3": 3, "4": 5, "6": 4 };
  var P2 = { "2": "1", "3": "4", "4": "1", "6": "4" };
  var D3 = { "1": 0, "2": 1, "3": 3, "4": 5, "5": 4, "6": 4 };
  var P3 = { "2": "3", "3": "4", "4": "1", "5": "3", "6": "4" };
  var D4 = { "1": 0, "2": 1, "3": 3, "4": 5, "5": 0, "6": 4 };
  var P4 = { "2": "3", "3": "4", "4": "1", "5": "2", "6": "4" };
  var D5 = { "1": 0, "2": 1, "3": 3, "4": 5, "5": 0, "6": 4, "7": 7 };
  var P5 = { "2": "3", "3": "4", "4": "1", "5": "2", "6": "4", "7": "6" };

  var FINAL = { "1": 0, "2": 1, "3": 3, "4": 5, "5": 0, "6": 4, "7": 3 };
  var PRED = { "1": "—", "2": "3", "3": "4", "4": "1", "5": "2", "6": "4", "7": "5" };
  var TREE = [["1", "4"], ["4", "3"], ["3", "2"], ["2", "5"], ["4", "6"], ["5", "7"]];
  var PATH = {
    "1": "—",
    "2": "1→4→3→2",
    "3": "1→4→3",
    "4": "1→4",
    "5": "1→4→3→2→5",
    "6": "1→4→6",
    "7": "1→4→3→2→5→7",
  };

  /* didatica.js (infra) é opcional: degrada para string vazia se ausente. */
  function ask(q, a, opts) {
    return typeof G.ask === "function" ? G.ask(q, a, opts) : "";
  }
  function choice(q, alts, opts) {
    return typeof G.choice === "function" ? G.choice(q, alts, opts) : "";
  }
  function changed(items) {
    return typeof G.changed === "function" ? G.changed(items) : "";
  }
  function checklist(host, items, opts) {
    if (typeof G.checklist === "function") G.checklist(host, items, opts);
  }
  function legend(svg, items, corner) {
    if (typeof G.svgLegend === "function") G.svgLegend(svg, items, { corner: corner || "top-left" });
  }

  function nodes(dist, pred, note) {
    return POS.map(function (p) {
      var n = G.clone(p);
      if (dist) n.dist = dist[p.id] != null ? dist[p.id] : "∞";
      if (pred) n.pred = pred[p.id] != null ? pred[p.id] : "—";
      if (note && note[p.id] != null) n.note = note[p.id];
      return n;
    });
  }

  /*
   * `keep` entra no foco junto com u e os alvos dos arcos relaxados: sem ele o
   * `focus` derivado escurece justamente o vértice que o texto do passo cita
   * (o 6 quando falamos do 5, o 3 quando comparamos com o 3→5, e assim por diante).
   */
  function relaxStep(title, body, dist, pred, u, out, delta, keep) {
    return G.svgStep(title, body + changed(delta), VIEW, function (svg) {
      var set = { };
      set[u] = true;
      (out || []).forEach(function (p) { set[p[0]] = true; set[p[1]] = true; });
      (keep || []).forEach(function (id) { set[id] = true; });
      G.drawShortest(svg, { nodes: nodes(dist, pred), edges: EDGES }, {
        view: VIEW,
        directed: true,
        active: [u],
        activeEdges: out,
        focusNodes: Object.keys(set),
        /* Δ nos vértices que este passo alterou: todo arco relaxado aqui melhora
           o alvo, então a marca visual sai da MESMA lista da faixa textual. */
        delta: { nodes: (out || []).map(function (e) { return e[1]; }) },
      });
    });
  }

  function build() {
    return [
      G.svgStep(
        "Quem é s: o único vértice sem entrada",
        "<p>O enunciado fala em “vértice s”, mas o desenho só traz 1…7. A hipótese que fecha a lacuna é " +
          "<span class='accent'>s = 1</span>: contando as entradas, 1 é o único com indegree 0 — nenhum " +
          "outro vértice poderia alcançá-lo, então nenhum outro serve de origem para “todos os demais”.</p>" +
          "<p>Cada pílula mostra o indegree do vértice. Declare essa hipótese na folha: a prova aceita a " +
          "resposta com a suposição explicitada, e não aceita sem ela.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodes(null, null, INDEG), edges: EDGES }, {
            view: VIEW, directed: true, active: ["1"],
          });
        }
      ),
      G.domStep(
        "Antes de escolher o algoritmo: olhe os pesos",
        "<p>Quatro dos dez arcos têm peso negativo. Isso já decide qual algoritmo serve — mas a " +
          "<em>razão</em> é o que se erra ao justificar na folha, e é ela que vale ponto.</p>" +
          choice("Por que a presença de peso negativo, sozinha, já derruba Dijkstra aqui?",
            [
              { text: "Porque Dijkstra <strong>congela</strong> um vértice ao retirá-lo da fila, e um arco " +
                  "negativo pode baixar a distância de alguém já congelado", ok: true,
                why: "<p>é exatamente o que acontece com o 3: fechado com 5, ele nunca se beneficia de " +
                  "4→3 = −2. A prova de corretude de Dijkstra usa <em>w ≥ 0</em> nesse ponto.</p>" },
              { text: "Porque com peso negativo o caminho mínimo pode não existir", 
                why: "<p>isso vale quando há <em>ciclo</em> de peso negativo — aí a distância cai " +
                  "indefinidamente. G2 é um DAG: os caminhos mínimos existem e são finitos. " +
                  "Peso negativo e ciclo negativo são coisas diferentes.</p>" },
              { text: "Porque Dijkstra só funciona em grafos não dirigidos",
                why: "<p>não: Dijkstra funciona bem em dígrafos. O que ele exige é peso não negativo.</p>" },
            ], { tag: "Escolha antes de continuar" }) +
          "<p><strong>Conferência.</strong> Dijkstra fecha um vértice assim que o retira da fila e nunca " +
          "mais o revisita; um arco negativo pode baixar a distância de alguém já fechado, e aí não há " +
          "mais como corrigir. Sobram <strong>Bellman-Ford</strong> (O(nm)) e, porque G2 é acíclico, a " +
          "relaxação em <strong>ordem topológica</strong> (O(n + m)) — a mais barata e a que vamos usar. " +
          "Repare no que <em>não</em> é problema aqui: peso negativo não impede que o caminho mínimo " +
          "exista; quem impediria seria um ciclo negativo, e num DAG não há ciclo.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["arco", "peso", "efeito"],
            rows: [
              ["2→5", -1, "d(5) cai de 4 para 0"],
              ["3→2", -2, "d(2) cai de 6 para 1"],
              ["4→3", -2, "d(3) cai de 5 para 3"],
              ["4→6", -1, "d(6) fica 4 em vez de 5"],
            ],
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha nº 1: rodar Dijkstra assim mesmo",
            html: "Depois de relaxar 1, a fila tem 2 com 6 e <strong>3 e 4 empatados em 5</strong>. Se o " +
              "desempate tirar o <strong>3</strong> primeiro, ele é fechado com d = 5, o arco 4→3 = −2 " +
              "nunca é aproveitado e a saída fica d(3) = 5, d(2) = 3, d(5) = 2, d(7) = 5 — quatro valores " +
              "errados. Se o desempate tirar o 4 primeiro, Dijkstra acerta <em>por acaso</em>. " +
              "É esse o ponto: um algoritmo cuja resposta depende do desempate não está correto, " +
              "está com sorte. <strong>Peso negativo ⇒ Bellman-Ford ou ordem topológica.</strong> " +
              "Ciclo negativo não há: o grafo é um DAG, e sem ciclo não há como um circuito negativo " +
              "tornar as distâncias indefinidas.",
          });
        }
      ),
      G.svgStep(
        "Ordem topológica: 1, 4, 3, 2, 6, 5, 7",
        "<p>Num DAG, se relaxarmos os arcos de saída dos vértices em ordem topológica, quando chegamos a um " +
          "vértice <em>todos</em> os arcos que entram nele já foram relaxados — logo d já é definitivo. " +
          "Uma única passagem basta; não há segunda rodada como em Bellman-Ford.</p>" +
          "<p>Esta é <em>uma</em> ordem topológica, não “a” ordem: 1, 4, 6, 3, 2, 5, 7 também serve. " +
          "O resultado final não depende da escolha — só o traço intermediário depende.</p>" +
          ask("Por que Bellman-Ford genérico precisa de n − 1 passagens e aqui uma só resolve?",
              "<p>Bellman-Ford não sabe em que ordem relaxar, então garante apenas que a cada passagem " +
              "os caminhos mínimos com mais uma aresta ficam corretos. A ordem topológica entrega a " +
              "ordem certa de graça: quando processamos v, nenhum arco que entra em v ainda pode " +
              "melhorar. Isso só existe porque não há ciclo.</p>") +
          "<p>A pílula mostra a <strong>posição</strong> de cada vértice na ordem. Confira que toda seta " +
          "vai de uma posição menor para uma maior — é a definição de ordem topológica. Cuidado: " +
          "isso vale para a <em>posição</em>, não para o rótulo. O arco 3→2 desce de rótulo, mas sobe " +
          "de posição (topo 3 → topo 4), e está perfeitamente em ordem.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodes(null, null, TOPO), edges: EDGES }, {
            view: VIEW, directed: true, marked: ORDER,
          });
        }
      ),
      relaxStep(
        "Relaxa 1 — os três arcos de saída da fonte",
        "<p>Inicialização: d(1) = 0 e d(v) = ∞ para o resto. A regra de relaxação é sempre a mesma: " +
          "<code>se d(u) + w(u,v) &lt; d(v) então d(v) ← d(u) + w(u,v) e π(v) ← u</code>.</p>" +
          "<p>Saindo de 1: d(2) = 0 + 6 = 6, d(3) = 0 + 5 = 5, d(4) = 0 + 5 = 5. Nenhum desses três é " +
          "definitivo ainda — só d(4) será, porque 1→4 é o único arco que entra em 4.</p>" +
          ask("d(3) acabou de virar 5 pelo arco 1→3. Esse valor sobrevive até o fim?",
              "<p>Não. O próximo vértice da ordem é o 4, e o arco 4→3 = −2 dá 5 − 2 = 3. O atalho direto " +
              "1→3 perde para o desvio 1→4→3 — comportamento típico de peso negativo.</p>"),
        D1, P1, "1", [["1", "2"], ["1", "3"], ["1", "4"]],
        ["d(2): ∞ → <strong>6</strong>, π(2) = 1",
         "d(3): ∞ → <strong>5</strong>, π(3) = 1",
         "d(4): ∞ → <strong>5</strong>, π(4) = 1"]
      ),
      relaxStep(
        "Relaxa 4 — o primeiro arco negativo",
        "<p>d(4) = 5 já está fechado. Saindo de 4: d(3) = 5 − 2 = <strong>3</strong>, que bate o 5 vindo " +
          "direto de 1 — o desvio 1→4→3 é mais barato que o atalho 1→3. E d(6) = 5 − 1 = 4.</p>" +
          "<p>π(3) muda de 1 para 4. Trocar o predecessor é o que registra que o caminho mudou de forma, " +
          "não só de valor.</p>",
        D2, P2, "4", [["4", "3"], ["4", "6"]],
        ["d(3): 5 → <strong>3</strong>, π(3): 1 → <strong>4</strong>",
         "d(6): ∞ → <strong>4</strong>, π(6) = 4",
         "d(4) = 5 congelado: nenhum outro arco entra em 4"]
      ),
      relaxStep(
        "Relaxa 3 — d(2) despenca de 6 para 1",
        "<p>Com d(3) = 3 fechado, o arco 3→2 = −2 dá d(2) = 3 − 2 = <strong>1</strong>, contra os 6 do arco " +
          "direto 1→2. E 3→5 = 1 dá d(5) = 3 + 1 = 4, primeira estimativa finita para 5.</p>" +
          "<p>É aqui que Dijkstra teria errado: ele já teria fechado o 2 com 6 antes de olhar para este arco.</p>",
        D3, P3, "3", [["3", "2"], ["3", "5"]],
        ["d(2): 6 → <strong>1</strong>, π(2): 1 → <strong>3</strong>",
         "d(5): ∞ → <strong>4</strong>, π(5) = 3"],
        ["1"]
      ),
      relaxStep(
        "Relaxa 2 — d(5) cai para zero",
        "<p>d(2) = 1 é definitivo (todos os arcos que entram em 2 já foram relaxados). O arco 2→5 = −1 dá " +
          "d(5) = 1 − 1 = <strong>0</strong>, melhor que os 4 obtidos por 3→5.</p>" +
          "<p>Distância 0 num vértice diferente de s é perfeitamente legal com pesos negativos — não é sinal " +
          "de erro nem de que 5 “é” a origem.</p>",
        D4, P4, "2", [["2", "5"]],
        ["d(5): 4 → <strong>0</strong>, π(5): 3 → <strong>2</strong>"],
        ["3"]
      ),
      relaxStep(
        "Relaxa 6 — primeira estimativa para o sumidouro",
        "<p>d(6) = 4. O arco 6→7 dá d(7) = 4 + 3 = 7. É a primeira vez que 7 recebe valor finito, mas o " +
          "vértice 5 ainda não foi processado, então 7 continua em aberto.</p>" +
          "<p>Por isso a ordem topológica importa: 6 vem antes de 5, e 5 antes de 7.</p>" +
          ask("d(7) acabou de virar 7. Dá para escrever “d(7) = 7” na folha e ir para a próxima questão?",
              "<p>Não. O vértice 5 ainda não foi processado, e ele tem o arco 5→7. Como d(5) = 0, esse " +
              "arco vai dar 0 + 3 = 3 e derrubar o 7. Um valor só é definitivo quando <em>todos</em> os " +
              "arcos que entram no vértice já foram relaxados.</p>",
              { hint: "<p>Quem mais tem arco entrando em 7? Esse vértice já saiu da ordem?</p>",
                tag: "Preveja antes de avançar" }),
        D5, P5, "6", [["6", "7"]],
        ["d(7): ∞ → <strong>7</strong>, π(7) = 6 (provisório)"],
        ["5"]
      ),
      relaxStep(
        "Relaxa 5 — d(7) fecha em 3",
        "<p>d(5) = 0, logo 5→7 dá d(7) = 0 + 3 = <strong>3</strong>, batendo os 7 vindos por 6. π(7) passa " +
          "de 6 para 5.</p>" +
          "<p>7 não tem arcos de saída: a passagem termina e, como o grafo é acíclico e cada vértice foi " +
          "visitado depois de todos os seus antecessores, o vetor está fechado.</p>",
        FINAL, PRED, "5", [["5", "7"]],
        ["d(7): 7 → <strong>3</strong>, π(7): 6 → <strong>5</strong>",
         "nada mais muda: a ordem topológica acabou"],
        ["6"]
      ),
      G.svgStep(
        "A árvore de caminhos mínimos que os π desenham",
        "<p>Seguindo π de trás para frente a partir de qualquer vértice, obtém-se o caminho mínimo. Os seis " +
          "arcos π formam uma árvore enraizada em 1 — em destaque. Repare que 1→2 e 1→3, os atalhos óbvios, " +
          "ficaram de fora: nenhum dos dois é ótimo.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: nodes(FINAL, PRED), edges: EDGES }, {
            view: VIEW, directed: true, marked: ORDER, activeEdges: TREE,
          });
        }
      ),
      G.domStep(
        "Conferência: os desvios que perdem",
        "<p>Uma resposta de caminho mínimo só está checada quando você compara o caminho escolhido com as " +
          "alternativas plausíveis. Todas as rotas alternativas até 7 são mais caras que 3.</p>",
        function (host) {
          G.distances(host, ["1", "2", "3", "4", "5", "6", "7"].map(function (v) {
            return { v: v, d: FINAL[v], pred: PRED[v], state: "final" };
          }), { title: "Vetor final (d, π)" });
          EX.Content.table(host, {
            headers: ["rota até 7", "conta", "custo"],
            rows: [
              [{ html: "<b>1→4→3→2→5→7</b>" }, "5 − 2 − 2 − 1 + 3", { html: "<b>3</b> (ótimo)" }],
              ["1→4→6→7", "5 − 1 + 3", "7"],
              ["1→2→5→7", "6 − 1 + 3", "8"],
              ["1→3→5→7", "5 + 1 + 3", "9"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha nº 2: parar cedo",
            html: "Com pesos negativos a estimativa d(v) pode <strong>piorar de aparência</strong> ao longo " +
              "da execução (d(2) foi 6 antes de virar 1) e um vértice “já resolvido” pode mudar. Só pare " +
              "quando todos os vértices da ordem topológica tiverem sido processados — ou, em " +
              "Bellman-Ford, depois de n − 1 passagens sem alteração.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Distâncias e caminhos a partir de s = 1.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["vértice", "distância", "caminho mínimo"],
            rows: ["1", "2", "3", "4", "5", "6", "7"].map(function (v) {
              return [v, FINAL[v], PATH[v]];
            }),
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "Sob a hipótese <strong>s = 1</strong>: d = (0, 1, 3, 5, 0, 4, 3) para os vértices 1…7. " +
              "Caminho até 7: <strong>1→4→3→2→5→7</strong>, custo 3.",
          });
          checklist(host, [
            { text: "hipótese s = 1 declarada e justificada (indegree 0)", cls: "ok" },
            { text: "algoritmo escolhido depois de olhar os pesos, não antes", cls: "ok" },
            { text: "d(v) = d(π(v)) + w(π(v), v) em todo vértice alcançado", cls: "ok" },
            { text: "todo arco u→v satisfaz d(v) ≤ d(u) + w: nenhum relaxamento sobrou", cls: "ok" },
            { text: "os 6 arcos de π formam árvore enraizada em 1, sem ciclo", cls: "ok" },
            { text: "resposta entregue com d e com o caminho, não só o número", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Enunciado cita um vértice que não aparece no desenho? Declare a hipótese e justifique " +
              "(indegree 0, posição no diagrama).</li>" +
              "<li>Varra os pesos <em>antes</em> de escolher o algoritmo: algum negativo ⇒ nada de Dijkstra.</li>" +
              "<li>Sem ciclos ⇒ ordem topológica, uma passagem, O(n + m). Com ciclos ⇒ Bellman-Ford.</li>" +
              "<li>Entregue sempre d <em>e</em> π: o caminho é a resposta, o número é só o custo.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-23-01-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 2 · 2023/1",
    title: "Caminhos mínimos em G2 (s = 1)",
    type: "computacional",
    tags: ["bellman-ford", "pesos-negativos", "hipotese"],
    hubDesc: "Declarar s=1 e calcular distâncias no DAG com negativos.",
    statement:
      "<p>Determine (passo a passo) os caminhos mínimos em G2 do vértice s para todos os demais.</p>" +
      "<p>O desenho rotula vértices <strong>1…7</strong> (não há letra s no diagrama).</p>" +
      "<p>Hipótese explícita: <strong>s = 1</strong>, única fonte (indegree 0), extremo esquerdo.</p>" +
      "<p>Arcos: 1→2: 6, 1→3: 5, 1→4: 5, 2→5: −1, 3→2: −2, 3→5: 1, 4→3: −2, 4→6: −1, 5→7: 3, 6→7: 3.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-23-01-q2",
      label: "2ª avaliação 2023/1 · Q2",
      exam: "p2-23-01",
      item: "q2",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
