/*
 * gr-bfs.js — BFS: fila, nível, predecessor, descoberta, árvore e classificação.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 360];
  var NBR = {
    A: "B, C",
    B: "A, C, D",
    C: "A, B, D, E",
    D: "B, C, E",
    E: "C, D",
  };
  var NODES = [
    { id: "A", x: 80, y: 170, title: "A — raiz: nível 0 e sem predecessor. Vizinhança na ordem B, C." },
    { id: "B", x: 260, y: 70, title: "B — vizinhança na ordem A, C, D. A anotação mostra π (quem descobriu) e ℓ (nível)." },
    { id: "C", x: 260, y: 270, title: "C — vizinhança na ordem A, B, D, E. A anotação mostra π e ℓ." },
    { id: "D", x: 500, y: 70, title: "D — vizinhança na ordem B, C, E. Alcançável só por vértices do nível 1." },
    { id: "E", x: 500, y: 270, title: "E — vizinhança na ordem C, D. Último a ser descoberto nesta ordem." },
  ];
  var EDGES = [
    { from: "A", to: "B", id: "AB" },
    { from: "A", to: "C", id: "AC" },
    { from: "B", to: "C", id: "BC" },
    { from: "B", to: "D", id: "BD" },
    { from: "C", to: "D", id: "CD" },
    { from: "C", to: "E", id: "CE" },
    { from: "D", to: "E", id: "DE" },
  ];
  var SVG_KIND = { tree: "tree", irmao: "cross", tio: "forward", primo: "back" };
  var E_TITLE = {
    tree: "Árvore: o outro extremo tinha L=0 (nunca visto). Ganha π, nível = nível do pai + 1, e entra no fim da fila.",
    irmao: "Irmão: mesmo nível e MESMO predecessor. Nenhum vértice é descoberto por ela; com o pai comum fecha um triângulo.",
    tio: "Tio: liga um nível ao seguinte, mas quem descobriu o destino foi outro vértice (π ≠ origem). O ciclo que ela fecha com a árvore é par.",
    primo: "Primo: mesmo nível, predecessores DIFERENTES. Como toda aresta entre vértices do mesmo nível, fecha ciclo de comprimento ímpar.",
  };
  var LEGEND = [
    { kind: "tree", label: "árvore (primeira chegada)" },
    { kind: "cross", label: "irmão — mesmo nível, mesmo pai" },
    { kind: "forward", label: "tio — nível + 1, pai diferente" },
    { kind: "back", label: "primo — mesmo nível, pais diferentes" },
  ];

  function annot(map) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      var a = map[n.id] || {};
      if (a.level != null) c.level = a.level;
      if (a.pred != null) c.pred = a.pred;
      if (a.dist != null) c.dist = a.dist;
      return c;
    });
  }

  function edgesOf(kinds) {
    return EDGES.map(function (e) {
      var c = G.clone(e);
      var k = kinds && kinds[e.id];
      if (k) {
        c.kind = SVG_KIND[k] || k;
        if (E_TITLE[k]) c.title = E_TITLE[k];
      }
      return c;
    });
  }

  function frame(host, opts, panels) {
    opts = opts || {};
    panels = panels || {};
    var svgNode = EX.util.svgEl("svg", { class: "ex-svg" });
    host.appendChild(svgNode);
    var svg = new EX.SvgSurface(svgNode);
    G.drawSearch(svg, { nodes: annot(opts.ann || {}), edges: edgesOf(opts.kinds) }, {
      view: VIEW,
      active: opts.active,
      marked: opts.marked,
      highlight: opts.highlight,
      activeEdges: opts.activeEdges,
      shown: opts.shown,
      focus: opts.focus,
      dim: opts.dim,
    });
    G.queue(host, panels.queue || [], panels.queueOpts);
    if (panels.visited) G.visited(host, panels.visited);
    if (panels.dist) {
      G.distances(host, panels.dist, {
        title: "Nível, predecessor e descoberta",
        headers: ["v", "nível", "π", "L"],
        activeRow: panels.distActive,
      });
    }
    if (panels.edges) G.classifiedEdges(host, panels.edges, panels.edgeOpts);
    if (panels.legend) G.legend(host, panels.legend);
  }

  var L0 = [
    { v: "A", d: "0", pred: "—", state: "1" },
    { v: "B", d: "∞", pred: "—", state: "0" },
    { v: "C", d: "∞", pred: "—", state: "0" },
    { v: "D", d: "∞", pred: "—", state: "0" },
    { v: "E", d: "∞", pred: "—", state: "0" },
  ];
  var LABC = [
    { v: "A", d: "0", pred: "—", state: "1" },
    { v: "B", d: "1", pred: "A", state: "2" },
    { v: "C", d: "1", pred: "A", state: "3" },
    { v: "D", d: "∞", pred: "—", state: "0" },
    { v: "E", d: "∞", pred: "—", state: "0" },
  ];
  var LABCD = [
    { v: "A", d: "0", pred: "—", state: "1" },
    { v: "B", d: "1", pred: "A", state: "2" },
    { v: "C", d: "1", pred: "A", state: "3" },
    { v: "D", d: "2", pred: "B", state: "4" },
    { v: "E", d: "∞", pred: "—", state: "0" },
  ];
  var ALL = [
    { v: "A", d: "0", pred: "—", state: "1" },
    { v: "B", d: "1", pred: "A", state: "2" },
    { v: "C", d: "1", pred: "A", state: "3" },
    { v: "D", d: "2", pred: "B", state: "4" },
    { v: "E", d: "2", pred: "C", state: "5" },
  ];
  var ANN_ABC = { A: { level: 0, pred: "—" }, B: { level: 1, pred: "A" }, C: { level: 1, pred: "A" } };
  var ANN_ABCD = { A: { level: 0, pred: "—" }, B: { level: 1, pred: "A" }, C: { level: 1, pred: "A" }, D: { level: 2, pred: "B" } };
  var ANN_ALL = { A: { level: 0, pred: "—" }, B: { level: 1, pred: "A" }, C: { level: 1, pred: "A" }, D: { level: 2, pred: "B" }, E: { level: 2, pred: "C" } };

  var CL_TREE2 = [
    { from: "A", to: "B", kind: "árvore" },
    { from: "A", to: "C", kind: "árvore" },
  ];
  var CL_BC = CL_TREE2.concat([{ from: "B", to: "C", kind: "irmão" }]);
  var CL_BD = CL_BC.concat([{ from: "B", to: "D", kind: "árvore" }]);
  var CL_CD = CL_BD.concat([{ from: "C", to: "D", kind: "tio" }]);
  var CL_CE = CL_CD.concat([{ from: "C", to: "E", kind: "árvore" }]);
  var CL_ALL = CL_CE.concat([{ from: "D", to: "E", kind: "primo" }]);

  function build() {
    return [
      {
        title: "O mais antigo da fronteira",
        body:
          "<p>Busca genérica deixa em aberto qual marcado explorar. BFS fecha essa escolha do jeito mais simples possível: " +
          "sempre o <span class='accent'>menos recentemente alcançado</span>.</p>" +
          "<p>Isso é exatamente uma <span class='ok'>fila</span> — quem entra primeiro sai primeiro. A consequência é que " +
          "a busca esgota uma camada inteira antes de tocar na seguinte, e é daí que sai tudo o mais: níveis, caminhos mínimos " +
          "e a classificação das arestas.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            G.queue(host, ["A", "B", "C"], { title: "Fila (frente → fundo)", active: 0 });
            EX.Content.callout(host, {
              kind: "note",
              title: "A política ainda não basta",
              html: "Falta fixar a raiz e a ordem da vizinhança. Sem as três, dois alunos produzem traços diferentes e os dois estão certos.",
            });
          },
        },
      },
      {
        title: "Raiz e ordem da vizinhança",
        body:
          "<p>Raiz <code>A</code> e vizinhança em ordem <span class='accent'>alfabética</span>. " +
          "Três colunas vão ser preenchidas: <code>ℓ</code> (nível), <code>π</code> (quem descobriu) e <code>L</code> (a ordem de descoberta).</p>" +
          "<p>Não confunda <code>ℓ</code> com <code>L</code>: o nível da raiz é 0 e o de um filho é o do pai mais 1; " +
          "<code>L</code> é só um contador que cresce a cada descoberta e serve para saber quem já foi visto.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, { highlight: ["A"] }, {
              queue: [],
              visited: [],
              dist: [
                { v: "A", d: "∞", pred: "—", state: "0" },
                { v: "B", d: "∞", pred: "—", state: "0" },
                { v: "C", d: "∞", pred: "—", state: "0" },
                { v: "D", d: "∞", pred: "—", state: "0" },
                { v: "E", d: "∞", pred: "—", state: "0" },
              ],
            });
            EX.Content.table(host, {
              headers: ["v", "vizinhança"],
              rows: [["A", NBR.A], ["B", NBR.B], ["C", NBR.C], ["D", NBR.D], ["E", NBR.E]],
              activeRow: 0,
            });
          },
        },
      },
      {
        title: "Enfileira a raiz A",
        body:
          "<p><code>L[A]=1</code>, nível 0, π vazio — a raiz é marcada sem aresta de chegada. A entra na fila.</p>" +
          "<p>O laço agora é sempre o mesmo: enquanto a fila não esvaziar, tire o da frente e percorra a " +
          "<em>vizinhança inteira</em> dele antes de tirar o próximo. Tudo o que está escuro ainda tem L=0.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["A"], marked: ["A"], ann: { A: { level: 0, pred: "—" } }, focus: true,
            }, {
              queue: ["A"],
              visited: ["A"],
              dist: L0,
              distActive: 0,
            });
          },
        },
      },
      {
        title: "Desenfileira A: nasce o nível 1",
        body:
          "<p>Vizinhos de A na ordem B, C. Os dois tinham <code>L=0</code>, então os dois são primeira chegada: " +
          "arestas de <span class='ok'>árvore</span>, π=A, nível 1, <code>L=2</code> e <code>L=3</code>.</p>" +
          "<p>Ambos entram no <em>fundo</em> da fila, na ordem em que foram descobertos. É esse detalhe que mantém a fila sempre " +
          "com no máximo dois níveis consecutivos — a invariante que sustenta o resto do guia.</p>" +
          G.choice(
            "B e C ficaram os dois no nível 1, e a aresta B–C existe. Quando B sair da fila, que classe ela vai receber?",
            [
              {
                text: "<b>irmão</b>",
                ok: true,
                why: "<p>Os dois testes batem: nível(B) = nível(C) = 1 <em>e</em> π(B) = π(C) = A.</p>",
              },
              {
                text: "<b>árvore</b>",
                why: "<p>Árvore exige que o destino ainda tenha <code>L=0</code>. C já foi descoberto por A (<code>L=3</code>), " +
                  "então B–C não descobre ninguém.</p>",
              },
              {
                text: "<b>tio</b>",
                why: "<p>Tio exige níveis <em>diferentes</em> (destino um nível abaixo). B e C estão os dois no nível 1.</p>",
              },
              {
                text: "<b>primo</b>",
                why: "<p>Primo é o mesmo nível com pais <em>diferentes</em>. Aqui os dois foram descobertos por A: " +
                  "mesmo pai. Guarde a diferença — D–E, no fim do guia, vai ser o caso primo de verdade.</p>",
              },
            ],
            { tag: "Aposte antes do próximo passo" }
          ),
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["A"], marked: ["A", "B", "C"],
              activeEdges: [["A", "B"], ["A", "C"]],
              shown: ["AB", "AC"],
              kinds: { AB: "tree", AC: "tree" },
              ann: ANN_ABC,
              focus: true,
            }, {
              queue: ["B", "C"],
              visited: ["A", "B", "C"],
              dist: LABC,
              distActive: 2,
              edges: CL_TREE2,
              edgeOpts: { activeRow: 1 },
            });
          },
        },
      },
      {
        title: "Desenfileira B: B–C é aresta de irmão",
        body:
          "<p>B sai da frente. Seu primeiro vizinho é A, com <code>L</code> menor — já processado, ignora. Depois vem C, " +
          "que já tem <code>L=3</code>: <span class='accent'>nada é descoberto</span>, então a aresta não é de árvore.</p>" +
          "<p>Qual é ela, então? Compare os dois campos que a BFS guarda: nível(C)=nível(B)=1 e π(C)=π(B)=A. " +
          "Mesmo nível e mesmo pai é a definição de <span class='accent'>irmão</span>.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["B"], marked: ["A", "B", "C"],
              activeEdges: [["B", "C"]],
              shown: ["AB", "AC", "BC"],
              kinds: { AB: "tree", AC: "tree", BC: "irmao" },
              ann: ANN_ABC,
              focus: true,
            }, {
              queue: ["C"],
              queueOpts: { title: "Fila (B já saiu da frente)" },
              visited: ["A", "B", "C"],
              dist: LABC,
              distActive: 1,
              edges: CL_BC,
              edgeOpts: { activeRow: 2 },
              legend: LEGEND,
            });
          },
        },
      },
      {
        title: "Desenfileira B: B–D abre o nível 2",
        body:
          "<p>Último vizinho de B é D, ainda com <code>L=0</code>: árvore, π(D)=B, nível 2, <code>L=4</code>. " +
          "D entra no fundo da fila, que fica [C, D].</p>" +
          "<p>Repare na fila: um vértice do nível 1 e um do nível 2, nessa ordem. A camada 1 termina de ser processada " +
          "antes de qualquer vértice da camada 2 ser desenfileirado.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["B"], marked: ["A", "B", "C", "D"],
              activeEdges: [["B", "D"]],
              shown: ["AB", "AC", "BC", "BD"],
              kinds: { AB: "tree", AC: "tree", BC: "irmao", BD: "tree" },
              ann: ANN_ABCD,
              focus: true,
            }, {
              queue: ["C", "D"],
              visited: ["A", "B", "C", "D"],
              dist: LABCD,
              distActive: 3,
              edges: CL_BD,
              edgeOpts: { activeRow: 3 },
              legend: LEGEND,
            });
            if (typeof G.selfCheck === "function") {
              G.selfCheck(host, {
                pergunta: "O próximo da fila é C, e um dos vizinhos dele é D — que já foi descoberto. Antes de avançar: que classe será C–D?",
                dica: "Compare nível(D) com nível(C) e depois olhe quem é π(D).",
                resposta:
                  "<p>nível(D)=2 = nível(C)+1, então não é irmão nem primo. Mas π(D)=B, e B não é C — " +
                  "logo também não é árvore. É <b>tio</b>.</p>",
              });
            }
          },
        },
      },
      {
        title: "Desenfileira C: C–D é aresta de tio",
        body:
          "<p>C ignora A e B (ambos com <code>L</code> menor). Chega em D, que já foi descoberto — de novo, não é árvore.</p>" +
          "<p>Agora os campos batem diferente: nível(D)=2 é nível(C)+1, mas π(D)=B, e <span class='accent'>B não é C</span>. " +
          "Aresta que pula para a camada seguinte sem ter sido a descobridora é <span class='accent'>tio</span>. " +
          "A raiz está escurecida porque nenhum dos dois testes olha para ela.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["C"], marked: ["A", "B", "C", "D"],
              activeEdges: [["C", "D"]],
              shown: ["AB", "AC", "BC", "BD", "CD"],
              kinds: { AB: "tree", AC: "tree", BC: "irmao", BD: "tree", CD: "tio" },
              ann: ANN_ABCD,
              focus: true,
              dim: ["A"],
            }, {
              queue: ["D"],
              queueOpts: { title: "Fila (C já saiu da frente)" },
              visited: ["A", "B", "C", "D"],
              dist: LABCD,
              distActive: 2,
              edges: CL_CD,
              edgeOpts: { activeRow: 4 },
              legend: LEGEND,
            });
          },
        },
      },
      {
        title: "Desenfileira C: C–E completa o nível 2",
        body:
          "<p>Último vizinho de C é E, ainda não descoberto: árvore, π(E)=C, nível 2, <code>L=5</code>. " +
          "A fila vira [D, E] — os dois vértices do nível 2, e nenhum do nível 1.</p>" +
          "<p>Todos os cinco vértices já têm nível e predecessor. O que falta é só <em>classificar</em> a última aresta.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["C"], marked: ["A", "B", "C", "D", "E"],
              activeEdges: [["C", "E"]],
              shown: ["AB", "AC", "BC", "BD", "CD", "CE"],
              kinds: { AB: "tree", AC: "tree", BC: "irmao", BD: "tree", CD: "tio", CE: "tree" },
              ann: ANN_ALL,
              dim: ["A", "B"],
            }, {
              queue: ["D", "E"],
              visited: ["A", "B", "C", "D", "E"],
              dist: ALL,
              distActive: 4,
              edges: CL_CE,
              edgeOpts: { activeRow: 5 },
              legend: LEGEND,
            });
          },
        },
      },
      {
        title: "Desenfileira D: D–E é aresta de primo",
        body:
          "<p>D e E estão no <span class='accent'>mesmo nível</span> 2 — logo não pode ser tio. Mas π(D)=B e π(E)=C são " +
          "<span class='accent'>diferentes</span> — logo não é irmão. Sobra <span class='accent'>primo</span>.</p>" +
          "<p>Quando E sair da fila, todos os seus vizinhos já terão L&gt;0, nada será descoberto e a fila esvazia. " +
          "Como não sobra vértice não marcado, a busca acaba com uma única árvore.</p>" +
          G.ask(
            "Fechada a classificação, a BFS já responde de graça uma pergunta que não é sobre distância: este grafo é bipartido?",
            "<p><b>Não.</b> Bipartido é o grafo <em>sem ciclo ímpar</em>, e vale o teorema: partindo de uma raiz, o grafo é " +
              "bipartido <span class='accent'>se e somente se</span> nenhuma aresta liga dois vértices do <b>mesmo nível</b>. " +
              "Aqui há duas: B–C (irmão, nível 1) e D–E (primo, nível 2) — a primeira fecha o triângulo A–B–C–A. " +
              "As arestas de tio, que sempre pulam exatamente um nível, nunca atrapalham.</p>",
            {
              tag: "Responda antes de avançar",
              reveal: "Conferir",
              hint: "<p>Pinte cada nível de uma cor alternada. Que tipo de aresta estraga a pintura?</p>",
            }
          ),
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["D"], marked: ["A", "B", "C", "D", "E"],
              activeEdges: [["D", "E"]],
              shown: ["AB", "AC", "BC", "BD", "CD", "CE", "DE"],
              kinds: { AB: "tree", AC: "tree", BC: "irmao", BD: "tree", CD: "tio", CE: "tree", DE: "primo" },
              ann: ANN_ALL,
              dim: ["A"],
            }, {
              queue: ["E"],
              visited: ["A", "B", "C", "D", "E"],
              dist: ALL,
              distActive: 3,
              edges: CL_ALL,
              edgeOpts: { activeRow: 6 },
              legend: LEGEND,
            });
          },
        },
      },
      {
        title: "Árvore pelos predecessores",
        body:
          "<p>Apague tudo que não é árvore e sobra {A–B, A–C, B–D, C–E}: a árvore BFS. Para achar o caminho até um vértice, " +
          "suba por π até a raiz e inverta — de E, por exemplo, sai E ← C ← A.</p>" +
          "<p>O comprimento desse caminho é exatamente o <span class='ok'>nível</span>: BFS entrega caminho mínimo em " +
          "<em>número de arestas</em>, e a prova é a invariante da fila (a camada k inteira sai antes da camada k+1).</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              marked: ["A", "B", "C", "D", "E"],
              shown: ["AB", "AC", "BD", "CE"],
              kinds: { AB: "tree", AC: "tree", BD: "tree", CE: "tree" },
              ann: ANN_ALL,
            }, {
              queue: [],
              visited: ["A", "B", "C", "D", "E"],
              dist: ALL,
              edges: CL_TREE2.concat([
                { from: "B", to: "D", kind: "árvore" },
                { from: "C", to: "E", kind: "árvore" },
              ]),
            });
            EX.Content.callout(host, {
              kind: "warn",
              title: "Armadilha: mínimo em arestas, não em peso",
              html:
                "O nível é a distância quando <b>toda aresta vale 1</b>. Com peso uniforme <code>w</code> a BFS ainda acha o " +
                "caminho mínimo, mas a distância passa a ser <code>w × nível</code>: com <code>w=5</code> os níveis deste desenho " +
                "não mudam e mesmo assim <code>d(A,D) = 2 × 5 = 10</code>, não 2. Com pesos <b>diferentes</b> a BFS erra até o " +
                "caminho: aí o algoritmo é Dijkstra, e só quando os pesos são <b>não negativos</b> — havendo peso negativo, " +
                "nem Dijkstra serve, e a resposta é Bellman-Ford (que exige, por sua vez, não haver ciclo de peso negativo). " +
                "Outra troca frequente: <code>ℓ</code> (nível) com <code>L</code> (ordem de descoberta) — aqui D tem ℓ=2 e L=4.",
            });
          },
        },
      },
      {
        title: "Síntese: reconstrua caminho e classes",
        body:
          "<p>π: A —, B A, C A, D B, E C. Níveis 0, 1, 1, 2, 2. Descoberta L na ordem A, B, C, D, E.</p>" +
          "<p>Toda a classificação sai de dois campos, sem reler o traço: compare o <b>nível</b> e depois o <b>pai</b>. " +
          "E é uma invariante, não um acaso deste desenho: em grafo não dirigido, para toda aresta cujos dois extremos " +
          "foram alcançados pela mesma busca, <code>|ℓ(u) − ℓ(v)| ≤ 1</code>. Diferença 0 só pode dar irmão ou primo; " +
          "diferença 1 só pode dar árvore ou tio. Fora dessas quatro não sobra nada para classificar.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              marked: ["A", "B", "C", "D", "E"],
              shown: ["AB", "AC", "BC", "BD", "CD", "CE", "DE"],
              kinds: { AB: "tree", AC: "tree", BC: "irmao", BD: "tree", CD: "tio", CE: "tree", DE: "primo" },
              ann: ANN_ALL,
            }, {
              queue: [],
              visited: ["A", "B", "C", "D", "E"],
              dist: ALL,
              edges: CL_ALL,
              legend: LEGEND,
            });
            EX.Content.table(host, {
              headers: ["classe", "teste do nível", "teste do pai"],
              rows: [
                ["árvore", "destino tinha L=0", "define π"],
                ["irmão", "níveis iguais", "mesmo π"],
                ["tio", "nível do destino = nível da origem + 1", "π ≠ origem"],
                ["primo", "níveis iguais", "π diferentes"],
              ],
            });
            if (typeof G.checklist === "function") {
              G.checklist(host, [
                { text: "4 arestas de árvore = 5 vértices − 1 componente", cls: "ok" },
                { text: "3 não-árvore: B–C irmão, C–D tio, D–E primo — total 7 = |E|", cls: "ok" },
                { text: "toda aresta tem extremos no mesmo nível ou em níveis vizinhos", cls: "ok" },
                { text: "ℓ(D)=2 mas L(D)=4: nível não é ordem de descoberta", cls: "ok" },
                { text: "B–C e D–E ligam o mesmo nível ⇒ há ciclo ímpar ⇒ não é bipartido", cls: "ok" },
              ], { title: "Confira os números deste traço" });
            }
            EX.Content.callout(host, {
              kind: "tip",
              title: "Em uma frase",
              html: "A fila força camadas; π reconstrói o caminho mínimo em arestas; o resto da classificação é comparar nível e depois pai.",
            });
          },
        },
      },
    ];
  }

  EX.registry.add({
    id: "gr-bfs",
    num: "02",
    subject: "Grafos",
    section: "Busca",
    title: "Busca em largura",
    type: "conceitual",
    tags: ["bfs", "fila", "nível", "predecessor"],
    hubDesc: "Fila, níveis e classificação árvore / irmão / tio / primo a partir da raiz.",
    statement: "Entenda a BFS: fila, nível, predecessor, ordem de descoberta e a classificação das arestas em grafo não dirigido.",
    provenance: {
      kind: "conceito",
      sourceId: "busca-largura",
      label: "Busca em largura",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
