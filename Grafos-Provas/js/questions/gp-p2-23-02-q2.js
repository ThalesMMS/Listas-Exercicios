/*
 * gp-p2-23-02-q2.js — Caminhos mínimos a partir de 1 na matriz 7×7.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var INF = "∞";
  var LABS = ["1", "2", "3", "4", "5", "6", "7"];

  var D0 = [
    [0, 6, 5, 5, null, null, null],
    [null, 0, null, null, -1, null, null],
    [null, -2, 0, null, 1, null, null],
    [null, null, -2, 0, null, -1, null],
    [null, null, null, null, 0, null, 3],
    [null, null, null, null, null, 0, 3],
    [null, null, null, null, null, null, 0],
  ];

  var POS = [
    { id: "1", x: 70, y: 210 },
    { id: "2", x: 260, y: 70 },
    { id: "3", x: 260, y: 210 },
    { id: "4", x: 260, y: 350 },
    { id: "5", x: 500, y: 120 },
    { id: "6", x: 500, y: 300 },
    { id: "7", x: 690, y: 210 },
  ];

  var EDGES = [
    { from: "1", to: "2", weight: 6, title: "arco 1→2, peso 6: a rota direta, que depois será batida por 1→4→3→2." },
    { from: "1", to: "3", weight: 5, title: "arco 1→3, peso 5: rota direta, batida por 1→4→3 (5−2=3)." },
    { from: "1", to: "4", weight: 5, title: "arco 1→4, peso 5: único jeito de chegar a 4, então d(4)=5 é definitivo." },
    { from: "2", to: "5", weight: -1, title: "arco 2→5, peso −1 (negativo): reduz o custo ao avançar." },
    { from: "3", to: "2", weight: -2, title: "arco 3→2, peso −2 (negativo): é ele que derruba d(2) de 6 para 1." },
    { from: "3", to: "5", weight: 1, title: "arco 3→5, peso 1: dá d(5)=4, depois superado pela rota via 2." },
    { from: "4", to: "3", weight: -2, title: "arco 4→3, peso −2 (negativo): melhora d(3) de 5 para 3." },
    { from: "4", to: "6", weight: -1, title: "arco 4→6, peso −1 (negativo): única entrada em 6, d(6)=4." },
    { from: "5", to: "7", weight: 3, title: "arco 5→7, peso 3: fecha d(7)=0+3=3, o vencedor." },
    { from: "6", to: "7", weight: 3, title: "arco 6→7, peso 3: daria d(7)=4+3=7, perde para a rota via 5." },
  ];

  /* Ordem topológica usada na relaxação de passo único (o grafo é um DAG). */
  var TOPO = { "1": 1, "4": 2, "3": 3, "2": 4, "6": 5, "5": 6, "7": 7 };

  var FINAL = { "1": 0, "2": 1, "3": 3, "4": 5, "5": 0, "6": 4, "7": 3 };
  var PRED = { "1": "—", "2": "3", "3": "4", "4": "1", "5": "2", "6": "4", "7": "5" };
  var PATH = {
    "2": "1→4, 4→3, 3→2",
    "3": "1→4, 4→3",
    "4": "1→4",
    "5": "1→4, 4→3, 3→2, 2→5",
    "6": "1→4, 4→6",
    "7": "1→4, 4→3, 3→2, 2→5, 5→7",
  };

  var PAPEL = {
    "1": "fonte: d(1)=0 por definição",
    "2": "saídas: 2→5 (−1)",
    "3": "saídas: 3→2 (−2), 3→5 (1)",
    "4": "saídas: 4→3 (−2), 4→6 (−1)",
    "5": "saídas: 5→7 (3)",
    "6": "saídas: 6→7 (3)",
    "7": "sumidouro: nenhuma saída",
  };

  var LEGENDA = [
    { color: "var(--yellow)", label: "relaxando agora" },
    { color: "var(--green)", label: "já processado" },
    { color: "var(--ink-dim)", label: "fora do foco deste passo" },
  ];

  function cell(v) { return v == null ? INF : String(v); }

  /* Vértices anotados com d e π DO PASSO (não com o resultado final). */
  function nodesAt(d, pred) {
    return POS.map(function (p) {
      var n = G.clone(p);
      var dv = d && d[p.id] != null ? d[p.id] : null;
      n.dist = dv == null ? INF : dv;
      if (pred && pred[p.id] != null) n.pred = pred[p.id];
      n.title = "Vértice " + p.id + " — " + PAPEL[p.id] +
        "; d atual = " + (dv == null ? INF : dv);
      return n;
    });
  }

  /* Vértices anotados com a posição na ordem topológica (passo de estrutura). */
  function nodesTopo() {
    return POS.map(function (p) {
      var n = G.clone(p);
      n.note = "topo " + TOPO[p.id];
      n.title = "Vértice " + p.id + " — " + PAPEL[p.id] +
        "; posição " + TOPO[p.id] + " na ordem topológica";
      return n;
    });
  }

  function legenda(svg) {
    if (typeof G.legendSvg === "function") G.legendSvg(svg, LEGENDA, { corner: "top-left" });
  }

  function mudou(items) {
    return typeof G.changed === "function" ? G.changed(items) : "";
  }

  function pergunta(q, a, o) {
    return typeof G.ask === "function" ? G.ask(q, a, o) : "";
  }

  function escolha(q, alts, o) {
    return typeof G.choice === "function" ? G.choice(q, alts, o) : "";
  }

  function build() {
    return [
      G.domStep(
        "Lê a matriz: arcos, direção e pesos negativos",
        "<p>D[i,j] ≠ 0 (e ≠ ∞) é o comprimento do arco <em>direcionado</em> (i, j). A matriz não é simétrica — D[3,2]=−2 existe, mas D[2,3]=∞ — logo o grafo é um dígrafo, e só as 10 posições preenchidas viram arcos.</p>" +
        "<p>Quatro pesos são negativos: D[2,5]=−1, D[3,2]=−2, D[4,3]=−2, D[4,6]=−1. Isso já decide o algoritmo.</p>" +
        escolha(
          "Com esta matriz na mão, qual algoritmo você usa?",
          [
            { text: "Dijkstra, porque o grafo é pequeno e esparso",
              why: "<p>Dijkstra pressupõe peso não negativo: ele fecha um vértice ao extraí-lo da fila e nunca mais o revisa. Aqui há quatro pesos negativos, e no fim deste roteiro você vai ver o erro concreto que ele comete (d(3) = 5 em vez de 3).</p>" },
            { text: "Bellman-Ford — ou, como o grafo é acíclico, relaxação na ordem topológica", ok: true,
              why: "<p>Bellman-Ford aceita peso negativo (só proíbe <em>ciclo</em> negativo). E este dígrafo é um DAG, então dá para trocar as n−1 passadas de Bellman-Ford por uma única passada em ordem topológica, O(n+m).</p>" },
            { text: "BFS a partir do vértice 1, contando níveis",
              why: "<p>BFS só devolve caminho mínimo quando todas as arestas têm o mesmo peso. Aqui os pesos vão de −2 a 6, e o caminho ótimo até 7 tem 5 arestas enquanto o caminho de 3 arestas custa mais.</p>" },
          ],
          { tag: "Decida antes de conferir" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["i\\j"].concat(LABS),
            rows: D0.map(function (row, i) { return [LABS[i]].concat(row.map(cell)); }),
            cellClass: function (r, c) {
              return c > 0 && D0[r][c - 1] != null && D0[r][c - 1] < 0 ? "hl" : "";
            },
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Peso negativo mata a hipótese de Dijkstra",
            html: "Dijkstra fecha um vértice quando ele sai da fila e nunca mais o revisa. Isso só é válido se todo prolongamento de caminho <em>aumentar</em> o custo — falso aqui.",
          });
        }
      ),
      G.svgStep(
        "O dígrafo é um DAG, então uma passada basta",
        "<p>Não há ciclo: o teste é exibir uma ordem em que <em>todo</em> arco anda para a frente. A pílula sob cada vértice traz a ordem escolhida — <strong>1, 4, 3, 2, 6, 5, 7</strong> — e vale conferir arco por arco, inclusive os dois que no desenho sobem na vertical (4→3 e 3→2): eles vão da posição 2 para a 3 e da 3 para a 4, portanto para a frente.</p>" +
        "<p>Por que isso resolve a questão: relaxando os vértices nessa ordem, quando chega a vez de u nenhum arco ainda por processar pode melhorar d(u) — logo d(u) já é definitivo, e uma passada O(n+m) basta, mesmo com peso negativo.</p>" +
        pergunta(
          "Por que a ordem óbvia <code>1, 2, 3, 4, 5, 6, 7</code> <strong>não</strong> serve como ordem topológica?",
          "<p>Porque o arco <code>4→3</code> iria da posição 4 para a 3, e o arco <code>3→2</code> da 3 para a 2: dois arcos “para trás”. O estrago é concreto: quando chega a vez de 3, d(3) ainda vale 5; quando chega a vez de 2, d(2) ainda vale 6 — as melhorias que viriam de 4 e de 3 só aparecem <em>depois</em> que os arcos de saída desses vértices já foram relaxados, tarde demais para se propagar.</p>" +
          "<p>Refazendo a conta, a passada nessa ordem termina com d(2) = 3, d(5) = 5 e d(7) = 7 no lugar de 1, 0 e 3. Só d(3) acerta — e por acaso: ele cai de 5 para 3 quando 4 é processado, mas aí 3 já relaxou os arcos dele e a correção não alcança mais ninguém.</p>",
          { tag: "Preveja", reveal: "Conferir", hint: "<p>Procure um arco cujo destino tem número <em>menor</em> que a origem.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodesTopo(), edges: EDGES }, {
            view: VIEW, directed: true, active: ["1"],
          });
        }
      ),
      G.svgStep(
        "Relaxa 1: abre d(2)=6, d(3)=5, d(4)=5",
        "<p>Regra de relaxação, uma só: se d(u) + p(u,v) &lt; d(v), então d(v) ← d(u) + p(u,v) e π(v) ← u.</p>" +
        "<p>Com d(1)=0, os três arcos de saída dão 0+6, 0+5 e 0+5. Nenhum outro vértice foi tocado, por isso 5, 6 e 7 estão escurecidos: ainda valem ∞.</p>" +
        mudou([
          "d(2): ∞ → <strong>6</strong>",
          "d(3): ∞ → <strong>5</strong>",
          "d(4): ∞ → <strong>5</strong>",
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({ "1": 0, "2": 6, "3": 5, "4": 5 }, { "2": "1", "3": "1", "4": "1" }),
            edges: EDGES,
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["1"], activeEdges: [["1", "2"], ["1", "3"], ["1", "4"]],
            delta: { nodes: ["2", "3", "4"] },
          });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Relaxa 4: o arco −2 derruba d(3) de 5 para 3",
        "<p>4 é o segundo da ordem topológica e d(4)=5 já é definitivo (só há um arco entrando em 4). Seus dois arcos são negativos: 5+(−2)=3 &lt; 5 melhora d(3), e 5+(−1)=4 estreia d(6).</p>" +
        "<p>Este é o passo que Dijkstra erraria: ele teria fechado 3 com 5 e recusado a melhoria.</p>" +
        pergunta(
          "d(3) já vale 5, pela rota direta 1→3. Relaxar o arco 4→3 muda alguma coisa?",
          "<p>Muda: d(4) + p(4,3) = 5 + (−2) = <strong>3</strong> &lt; 5, então d(3) cai para 3 e π(3) passa de 1 para 4. " +
          "É a única forma de chegar a 3 por menos, e é ela que desencadeia todas as melhorias seguintes (d(2) e depois d(5) e d(7)).</p>",
          { tag: "Preveja", reveal: "Conferir", hint: "<p>A regra é comparar d(4) + p(4,3) com o d(3) de agora — não com o peso do arco 1→3 sozinho.</p>" }
        ) +
        mudou([
          "d(3): 5 → <strong>3</strong>, π(3) = 4",
          "d(6): ∞ → <strong>4</strong>, π(6) = 4",
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt(
              { "1": 0, "2": 6, "3": 3, "4": 5, "6": 4 },
              { "2": "1", "3": "4", "4": "1", "6": "4" }
            ),
            edges: EDGES,
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["4"], marked: ["1"],
            activeEdges: [["4", "3"], ["4", "6"]],
            delta: { nodes: ["3", "6"] },
          });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Relaxa 3: outro arco −2 derruba d(2) de 6 para 1",
        "<p>Com d(3)=3 já corrigido, o arco 3→2 dá 3+(−2)=1, muito melhor que os 6 vindos direto de 1. E 3→5 estreia d(5) = 3+1 = 4.</p>" +
        "<p>Repare que só agora d(2) fica correto: relaxar 3 <em>antes</em> de 2 é o que a ordem topológica garante.</p>" +
        mudou([
          "d(2): 6 → <strong>1</strong>, π(2) = 3",
          "d(5): ∞ → <strong>4</strong>, π(5) = 3 (provisório)",
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt(
              { "1": 0, "2": 1, "3": 3, "4": 5, "5": 4, "6": 4 },
              { "2": "3", "3": "4", "4": "1", "5": "3", "6": "4" }
            ),
            edges: EDGES,
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["3"], marked: ["1", "4"],
            activeEdges: [["3", "2"], ["3", "5"]],
            delta: { nodes: ["2", "5"] },
          });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Relaxa 2: d(5) cai de 4 para 0",
        "<p>Único arco de saída: 2→5 com peso −1. Como d(2)=1, temos 1+(−1)=0 &lt; 4, então d(5)=0 e π(5) passa de 3 para 2.</p>" +
        "<p>Distância zero com custos negativos é normal: a soma do caminho 1→4→3→2→5 é 5−2−2−1 = 0.</p>" +
        mudou(["d(5): 4 → <strong>0</strong>, π(5): 3 → 2"]),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt(
              { "1": 0, "2": 1, "3": 3, "4": 5, "5": 0, "6": 4 },
              { "2": "3", "3": "4", "4": "1", "5": "2", "6": "4" }
            ),
            edges: EDGES,
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["2"], marked: ["1", "4", "3"],
            activeEdges: [["2", "5"]],
            delta: { nodes: ["5"] },
          });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Relaxa 6 e 5: quem chega a 7 por menos",
        "<p>Duas entradas disputam o vértice 7, e só elas importam agora — o resto do grafo está escurecido. Por 6: d(6)+3 = 4+3 = 7. Por 5: d(5)+3 = 0+3 = 3.</p>" +
        "<p>A ordem topológica coloca 6 antes de 5, então d(7) vira 7 e logo em seguida cai para 3, com π(7)=5. Vence a rota que passou pelos arcos negativos.</p>" +
        mudou(["d(7): ∞ → 7 (via 6) → <strong>3</strong> (via 5), π(7) = 5"]),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodesAt(FINAL, PRED), edges: EDGES }, {
            view: VIEW, directed: true, focus: true,
            active: ["5", "6"],
            activeEdges: [["6", "7"], ["5", "7"]],
            delta: { nodes: ["7"] },
          });
          legenda(svg);
        }
      ),
      G.domStep(
        "Tabela final de d e π",
        "<p>Fim da passada: todo vértice foi relaxado uma vez e nenhum d pode mais cair, porque não há arco de uma posição maior para uma menor na ordem topológica.</p>" +
        "<p>O vetor π é a árvore de caminhos mínimos: seguindo π de trás para frente reconstrói-se qualquer caminho.</p>",
        function (host) {
          G.distances(host, LABS.map(function (v) {
            return { v: v, d: FINAL[v], pred: PRED[v], state: v === "1" ? "fonte" : "final" };
          }));
          if (typeof G.selfCheck === "function") {
            G.selfCheck(host, {
              pergunta: "Por que d(5) = 0 e não 4, se o arco 3→5 tem peso 1 e d(3) = 3?",
              dica: "Compare com o caminho que passa por 2.",
              resposta: "<p>Porque 1→4→3→2→5 custa 5 − 2 − 2 − 1 = 0, menos que 1→4→3→5 = 5 − 2 + 1 = 4. O arco 2→5 é negativo.</p>",
            });
          }
        }
      ),
      G.domStep(
        "Caminhos: tamanho e arestas, um a um",
        "<p>O enunciado pede as duas coisas. Cada linha sai de π: para chegar a 7, π(7)=5, π(5)=2, π(2)=3, π(3)=4, π(4)=1 — e a lista é lida do fim para o começo.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["destino", "tamanho", "arestas do caminho a partir de 1"],
            rows: ["2", "3", "4", "5", "6", "7"].map(function (v) {
              return [v, FINAL[v], PATH[v]];
            }),
          });
        }
      ),
      G.domStep(
        "Armadilha: os atalhos “óbvios” e o Dijkstra",
        "<p>As rotas que parecem naturais são todas piores: 1→2→5→7 custa 6−1+3 = 8; 1→3→5→7 custa 5+1+3 = 9; 1→4→6→7 custa 5−1+3 = 7. A vencedora, 1→4→3→2→5→7, custa 3 e passa por três arcos negativos.</p>" +
        "<p>E rodar Dijkstra aqui é o erro clássico: com o empate d(3)=d(4)=5, se ele fechar 3 primeiro nunca aplica a melhoria −2 do arco 4→3, terminando com d(3)=5 e d(2)=3 em vez de 3 e 1.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["caminho até 7", "custo", "ótimo?"],
            rows: [
              ["1→2, 2→5, 5→7", "6 − 1 + 3 = 8", "não"],
              ["1→3, 3→5, 5→7", "5 + 1 + 3 = 9", "não"],
              ["1→4, 4→6, 6→7", "5 − 1 + 3 = 7", "não"],
              ["1→4, 4→3, 3→2, 2→5, 5→7", "5 − 2 − 2 − 1 + 3 = 3", "sim"],
            ],
            activeRow: 3,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Sem ciclo negativo, sem susto",
            html: "Bellman-Ford só falha quando existe ciclo de peso negativo. Como o grafo é um DAG, não há ciclo nenhum: a resposta é finita e a passada única já é ótima.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Mesma cadeia da questão 2 de 2023/1 com s = 1.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Tamanhos a partir de 1: 2 ↦ 1, 3 ↦ 3, 4 ↦ 5, 5 ↦ 0, 6 ↦ 4, 7 ↦ 3. " +
              "Caminho até 7: 1→4, 4→3, 3→2, 2→5, 5→7.",
          });
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              "peso negativo na matriz ⇒ Bellman-Ford, não Dijkstra",
              "matriz assimétrica ⇒ dígrafo; só as posições preenchidas viram arco",
              "sem ciclo (DAG) ⇒ uma passada na ordem topológica, O(n+m)",
              "a relaxação é sempre a mesma: d(v) ← min(d(v), d(u) + p(u,v))",
              "o enunciado pede tamanho E arestas: reconstrua o caminho por π",
            ], { title: "Como reconhecer na prova" });
          }
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-23-02-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 2 · 2023/2",
    title: "Caminhos mínimos na matriz D",
    type: "computacional",
    tags: ["bellman-ford", "matriz", "pesos-negativos"],
    hubDesc: "Ler a matriz 7×7 e devolver tamanho e arestas a partir de 1.",
    statement:
      "<p>Considere a matriz D abaixo, em que um valor na posição D[i, j] ≠ 0 representa o comprimento da aresta direcionada (i, j). Determine os caminhos mínimos (tamanho e suas as arestas) a partir do vértice 1 para os todos os demais.</p>" +
      "<table class='ex-table'><thead><tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr></thead><tbody>" +
      "<tr><td>1</td><td>0</td><td>6</td><td>5</td><td>5</td><td>∞</td><td>∞</td><td>∞</td></tr>" +
      "<tr><td>2</td><td>∞</td><td>0</td><td>∞</td><td>∞</td><td>−1</td><td>∞</td><td>∞</td></tr>" +
      "<tr><td>3</td><td>∞</td><td>−2</td><td>0</td><td>∞</td><td>1</td><td>∞</td><td>∞</td></tr>" +
      "<tr><td>4</td><td>∞</td><td>∞</td><td>−2</td><td>0</td><td>∞</td><td>−1</td><td>∞</td></tr>" +
      "<tr><td>5</td><td>∞</td><td>∞</td><td>∞</td><td>∞</td><td>0</td><td>∞</td><td>3</td></tr>" +
      "<tr><td>6</td><td>∞</td><td>∞</td><td>∞</td><td>∞</td><td>∞</td><td>0</td><td>3</td></tr>" +
      "<tr><td>7</td><td>∞</td><td>∞</td><td>∞</td><td>∞</td><td>∞</td><td>∞</td><td>0</td></tr>" +
      "</tbody></table>",
    provenance: {
      kind: "prova",
      sourceId: "p2-23-02-q2",
      label: "2ª avaliação 2023/2 · Q2",
      exam: "p2-23-02",
      item: "q2",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
