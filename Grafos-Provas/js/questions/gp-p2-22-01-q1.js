/*
 * gp-p2-22-01-q1.js — Kruskal / AGM, 2ª avaliação 2022/1 Q1.
 *
 * A resolução acompanha a FLORESTA de Union-Find aresta a aresta: cada passo
 * testa uma aresta, mostra em qual componente cada extremo está (node.note /
 * node.title) e usa focus para deixar visível só o que decide aquele teste.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 470];

  var NODES = [
    { id: "A", x: 140, y: 70 },
    { id: "B", x: 380, y: 70 },
    { id: "C", x: 620, y: 70 },
    { id: "D", x: 180, y: 220 },
    { id: "E", x: 500, y: 220 },
    { id: "F", x: 240, y: 380 },
    { id: "G", x: 560, y: 380 },
  ];

  var EDGES = [
    { from: "A", to: "B", weight: 7, id: "AB" },
    { from: "A", to: "D", weight: 5, id: "AD" },
    { from: "B", to: "C", weight: 8, id: "BC" },
    { from: "B", to: "D", weight: 9, id: "BD" },
    { from: "B", to: "E", weight: 7, id: "BE" },
    { from: "C", to: "E", weight: 5, id: "CE" },
    { from: "D", to: "E", weight: 15, id: "DE" },
    { from: "D", to: "F", weight: 6, id: "DF" },
    { from: "E", to: "F", weight: 8, id: "EF" },
    { from: "E", to: "G", weight: 9, id: "EG" },
    { from: "F", to: "G", weight: 11, id: "FG" },
  ];

  /* Ordem de teste = peso crescente. act = decisão do Union-Find. */
  var TRACE = [
    { id: "AD", w: 5, act: "inclui" },
    { id: "CE", w: 5, act: "inclui" },
    { id: "DF", w: 6, act: "inclui" },
    { id: "AB", w: 7, act: "inclui" },
    { id: "BE", w: 7, act: "inclui" },
    { id: "BC", w: 8, act: "recusa" },
    { id: "EF", w: 8, act: "recusa" },
    { id: "BD", w: 9, act: "recusa" },
    { id: "EG", w: 9, act: "inclui" },
    { id: "FG", w: 11, act: "recusa" },
    { id: "DE", w: 15, act: "recusa" },
  ];

  var MST = ["AD", "CE", "DF", "AB", "BE", "EG"];

  var LEGEND = [
    { kind: "tree", label: "entrou em T" },
    { color: "var(--yellow)", label: "aresta em teste" },
    { kind: "back", label: "recusada (ciclo)" },
  ];

  function ask(q, a, opts) {
    return typeof G.ask === "function" ? G.ask(q, a, opts) : "";
  }

  function choice(q, alts, opts) {
    return typeof G.choice === "function" ? G.choice(q, alts, opts) : "";
  }

  function changed(items) {
    return typeof G.changed === "function" ? G.changed(items) : "";
  }

  function legendOn(svg, items) {
    if (typeof G.legendSvg === "function") return G.legendSvg(svg, items, { corner: "bottom-left" });
    if (typeof G.svgLegend === "function") return G.svgLegend(svg, items, { y: 16 });
    return null;
  }

  /* Union-Find ingênuo (representante = menor rótulo do componente). */
  function rootsAfter(upto) {
    var parent = {};
    NODES.forEach(function (n) { parent[n.id] = n.id; });
    function find(x) {
      while (parent[x] !== x) x = parent[x];
      return x;
    }
    var i, a, b;
    for (i = 0; i <= upto && i < TRACE.length; i++) {
      if (TRACE[i].act !== "inclui") continue;
      a = find(TRACE[i].id.charAt(0));
      b = find(TRACE[i].id.charAt(1));
      if (a === b) continue;
      if (a < b) parent[b] = a;
      else parent[a] = b;
    }
    var out = {};
    NODES.forEach(function (n) { out[n.id] = find(n.id); });
    return out;
  }

  function membersAfter(upto) {
    var root = rootsAfter(upto);
    var g = {};
    NODES.forEach(function (n) {
      var r = root[n.id];
      if (!g[r]) g[r] = [];
      g[r].push(n.id);
    });
    return { root: root, group: g };
  }

  function nodesAt(upto, notes) {
    var m = membersAfter(upto);
    return NODES.map(function (n) {
      var c = G.clone(n);
      var mem = m.group[m.root[n.id]];
      c.title = "Vértice " + n.id + " — componente {" + mem.join(", ") + "}" +
        (mem.length === 1 ? " (ainda sozinho)" : "");
      if (notes) c.note = "comp " + m.root[n.id];
      return c;
    });
  }

  function edgesAt(upto) {
    var seen = {};
    var i;
    for (i = 0; i <= upto && i < TRACE.length; i++) seen[TRACE[i].id] = TRACE[i].act;
    return EDGES.map(function (e) {
      var c = G.clone(e);
      var pair = "{" + e.from + "," + e.to + "} peso " + e.weight;
      if (seen[e.id] === "inclui") {
        c.kind = "tree";
        c.title = pair + " — aceita: unia dois componentes diferentes";
      } else if (seen[e.id] === "recusa") {
        c.kind = "back";
        c.dashed = true;
        c.title = pair + " — recusada: os extremos já estavam no mesmo componente";
      } else {
        c.title = pair + " — ainda não testada";
      }
      return c;
    });
  }

  function scene(svg, o) {
    o = o || {};
    G.drawTree(svg, { nodes: nodesAt(o.upto, o.notes), edges: edgesAt(o.upto) }, {
      view: VIEW,
      activeEdges: o.edge ? [o.edge] : [],
      active: o.active || [],
      marked: o.marked || [],
      highlight: o.highlight || [],
      focus: !!o.focus,
    });
    if (o.legend) legendOn(svg, LEGEND);
  }

  function sortedRows() {
    return TRACE.map(function (r, i) {
      return [String(i + 1), r.id.charAt(0) + "–" + r.id.charAt(1), String(r.w)];
    });
  }

  function traceTable(host, active) {
    G.classifiedEdges(host, TRACE.map(function (r) {
      return { from: r.id.charAt(0), to: r.id.charAt(1), kind: r.act + " (peso " + r.w + ")" };
    }), { title: "Kruskal — ordem de teste e decisão", activeRow: active });
  }

  function build() {
    return [
      G.svgStep(
        "A regra de Kruskal antes do primeiro teste",
        "<p>Kruskal é guloso <strong>nas arestas</strong>: percorre-as em ordem crescente de peso e aceita cada uma somente quando os dois extremos estão em <strong>componentes diferentes</strong> da floresta parcial. A pergunta “mesmo componente?” é respondida por Union-Find (<code>find</code>/<code>union</code>).</p>" +
          "<p>Com |V| = 7, a AGM terá exatamente |V| − 1 = <strong>6</strong> arestas; das 11 arestas do grafo, 5 serão recusadas. Passe o mouse (ou o Tab) sobre um vértice para ler sua vizinhança e seus pesos.</p>",
        VIEW,
        function (svg) { scene(svg, { upto: -1 }); }
      ),
      G.domStep(
        "Fila de arestas em ordem crescente",
        "<p>Antes de decidir qualquer coisa, ordene. Esta fila é a única ordem em que as arestas serão testadas — e é o que torna a resolução conferível na prova.</p>" +
          "<p>Há dois empates: AD = CE = 5 e AB = BE = 7.</p>" +
          ask(
            "Empate de pesos muda a AGM?",
            "<p>Muda a <em>ordem</em> do trace, não o resultado aqui: neste grafo a AGM é única, então qualquer desempate leva ao mesmo conjunto T e ao mesmo custo. Em geral, empates podem gerar AGMs distintas — sempre de mesmo custo.</p>"
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["ordem", "aresta", "peso"],
            rows: sortedRows(),
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Empates",
            html: "AD e CE valem 5; AB e BE valem 7. Escolha uma ordem e mantenha-a até o fim — trocar de critério no meio do trace é o que costuma produzir uma árvore errada.",
          });
        }
      ),
      G.svgStep(
        "Peso 5: AD abre a floresta",
        "<p>Primeira da fila. A e D são componentes de um vértice só, logo são diferentes: <code>find(A) ≠ find(D)</code> e AD entra em T.</p>" +
          "<p>O <code>union</code> funde os dois: a etiqueta <code>comp</code> sob cada vértice mostra o representante do seu componente.</p>",
        VIEW,
        function (svg) {
          scene(svg, { upto: 0, edge: "AD", active: ["A", "D"], focus: true, notes: true });
        }
      ),
      G.svgStep(
        "Peso 5: CE forma uma segunda árvore",
        "<p>Empate resolvido a favor de CE. C e E também estavam isolados, então a aresta entra — e agora a floresta tem <strong>duas</strong> árvores, {A,D} e {C,E}, ainda sem ligação entre elas.</p>" +
          "<p>Kruskal não exige que T seja conexa durante a execução; conexão só é garantida no fim.</p>",
        VIEW,
        function (svg) {
          scene(svg, { upto: 1, edge: "CE", active: ["C", "E"], marked: ["A", "D"], focus: true, notes: true });
        }
      ),
      G.svgStep(
        "Peso 6: DF absorve F",
        "<p>DF liga o componente {A,D} ao vértice isolado F. Sempre que uma ponta é um vértice ainda sozinho, não há ciclo possível — a aresta entra sem contas.</p>",
        VIEW,
        function (svg) {
          scene(svg, { upto: 2, edge: "DF", active: ["D", "F"], marked: ["A", "C", "E"], focus: true, notes: true });
        }
      ),
      G.svgStep(
        "Peso 7: AB absorve B",
        "<p>Mesma situação: B ainda é um componente unitário. T = {AD, CE, DF, AB} e o bloco da esquerda vira {A, B, D, F}.</p>",
        VIEW,
        function (svg) {
          scene(svg, { upto: 3, edge: "AB", active: ["A", "B"], marked: ["C", "D", "E", "F"], focus: true, notes: true });
        }
      ),
      G.svgStep(
        "Peso 7: BE costura os dois blocos",
        "<p>Este é o teste interessante: B está em {A,B,D,F} e E está em {C,E}. Componentes diferentes ⇒ BE entra e os dois blocos viram um só.</p>" +
          "<p>Um corte é uma partição de <em>todo</em> V, então o corte aqui é ({A,B,D,F}, {C,E,G}) — G, em destaque no desenho, é o único vértice que ainda não tocou nenhuma aresta de T, e mesmo assim conta: ele está do lado de fora. Quem cruza o corte: BE (7), BC (8), EF (8), FG (11) e DE (15). BE é a mínima, e a <strong>propriedade do corte</strong> garante que uma aresta mínima de um corte pertence a <em>alguma</em> AGM (a “alguma” importa: com empate podem existir várias). É a mesma justificativa que Prim usa a cada iteração.</p>" +
          choice(
            "Depois de BE, qual é a próxima aresta a <strong>entrar</strong> em T?",
            [
              { text: "<code>BC</code>, peso 8", why: "<p>É a próxima da fila, mas não a próxima a entrar: quando BE entrou, B e C caíram no mesmo componente. BC fecharia o ciclo B–E–C–B.</p>" },
              { text: "<code>EF</code>, peso 8", why: "<p>Mesmo motivo. Depois de BE o bloco {A, B, C, D, E, F} está fechado; EF fecharia E–B–A–D–F–E.</p>" },
              { text: "<code>EG</code>, peso 9", ok: true, why: "<p>G é o único vértice ainda fora da floresta, então qualquer aresta que o toque une componentes diferentes. Das duas que o alcançam, EG (9) vem antes de FG (11).</p>" },
              { text: "<code>FG</code>, peso 11", why: "<p>Também alcança G, mas a fila testa EG (9) primeiro; depois de EG entrar, F e G já estão no mesmo componente e FG é recusada.</p>" },
            ],
            { tag: "Aposte antes de avançar" }
          ),
        VIEW,
        function (svg) {
          /*
           * SEM focus neste passo. O corte descrito é ({A,B,D,F}, {C,E,G}) e
           * uma partição cobre TODO V: a derivação automática de focus sairia
           * de active ∪ marked = {A,B,C,D,E,F} e escureceria G, EG e FG —
           * justamente o vértice e uma das cinco arestas que o texto nomeia
           * (o caso documentado em AUTHORING.md §9). highlight acende G, que
           * é o único vértice ainda fora de qualquer árvore da floresta.
           */
          scene(svg, {
            upto: 4, edge: "BE", active: ["B", "E"], marked: ["A", "C", "D", "F"],
            highlight: ["G"], notes: true,
          });
        }
      ),
      G.svgStep(
        "Peso 8: BC é recusada porque fecharia B–E–C",
        "<p>Agora B e C estão no <strong>mesmo</strong> componente: <code>find(B) = find(C) = A</code>. Aceitar BC criaria o ciclo B–E–C–B, e árvore não tem ciclo.</p>" +
          "<p>O desenho isola exatamente esse ciclo: as duas arestas verdes já em T mais a candidata tracejada.</p>" +
          ask(
            "BC pesa 8 e é recusada; EG pesa 9 e é aceita. Isso não contraria “menor peso primeiro”?",
            "<p>Não contraria, porque “menor peso primeiro” descreve a <strong>ordem do teste</strong>, não o critério de aceitação. Quem aceita ou recusa é o Union-Find: BC é testada antes de EG e cai porque <code>find(B) = find(C)</code>; EG é testada depois e passa porque G ainda estava isolado. Kruskal é guloso na ordem, não na aceitação.</p>",
            {
              tag: "Antes de avançar",
              hint: "<p>Separe as duas perguntas que cada linha do trace responde: <em>quando</em> a aresta é olhada e <em>se</em> ela é aceita.</p>",
            }
          ),
        VIEW,
        function (svg) {
          scene(svg, {
            upto: 5, edge: "BC", active: ["B", "C"], highlight: ["E"],
            focus: true, notes: true, legend: true,
          });
        }
      ),
      G.domStep(
        "Peso 8 e 9: EF e BD caem pelo mesmo teste",
        "<p>Depois de BE, {A, B, C, D, E, F} é um único componente. Toda aresta com as duas pontas dentro dele fecha ciclo, por mais leve que seja.</p>" +
          "<p>EF (8) fecharia E–B–A–D–F–E; BD (9) fecharia B–A–D–B. Nenhuma das duas é testada por peso: são testadas por <em>componente</em>.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["aresta", "peso", "find(u) = find(v)?", "ciclo que fecharia"],
            rows: [
              ["B–C", "8", "sim", "B–E–C–B"],
              ["E–F", "8", "sim", "E–B–A–D–F–E"],
              ["B–D", "9", "sim", "B–A–D–B"],
            ],
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha clássica",
            html: "“Peso menor entra primeiro” não é o critério de aceitação, é só o critério de <em>ordem</em>. BC pesa 8 e fica de fora; EG pesa 9 e entra. Quem ignora o teste de ciclo e simplesmente pega as seis arestas mais baratas devolve {AD, CE, DF, AB, BE, BC}: seis arestas, mas com o ciclo B–E–C–B e com G desligado do resto — nem árvore, nem geradora.",
          });
          G.legend(host, LEGEND, { title: "Cores do diagrama" });
        }
      ),
      G.svgStep(
        "Peso 9: EG traz o último vértice",
        "<p>G ainda estava fora de T. As únicas arestas que o alcançam são EG (9) e FG (11); a fila entrega EG primeiro, e ela une {A,…,F} a {G}.</p>" +
          "<p>Com esta, T tem 6 = |V| − 1 arestas: o algoritmo pode parar.</p>" +
          changed([
            "G deixou de ser componente isolado: a floresta virou uma única árvore",
            "T passou de 5 para 6 = |V| − 1 arestas — critério de parada atingido",
            "toda aresta restante da fila tem as duas pontas no mesmo componente",
          ]),
        VIEW,
        function (svg) {
          scene(svg, { upto: 8, edge: "EG", active: ["E", "G"], marked: ["A", "B", "C", "D", "E", "F"], notes: true });
        }
      ),
      G.svgStep(
        "T fechada: FG e DE nem chegam a decidir nada",
        "<p>As duas últimas da fila, FG (11) e DE (15), são recusadas por ciclo — mas o algoritmo já poderia ter parado na sexta inclusão.</p>" +
          "<p>Leitura final do desenho: retirar qualquer aresta verde parte <strong>T</strong> em duas componentes (G continua conexo — quem se desconecta é a árvore); devolver qualquer aresta tracejada cria um ciclo em T. Árvore é exatamente isso: minimal para conexão e maximal para acíclico.</p>",
        VIEW,
        function (svg) {
          scene(svg, { upto: TRACE.length - 1, marked: ["A", "B", "C", "D", "E", "F", "G"], legend: true });
        }
      ),
      G.domStep(
        "Custo e conferência do trace",
        "<p>Some na ordem em que as arestas entraram: 5 + 5 + 6 + 7 + 7 + 9 = <strong>39</strong>.</p>" +
          "<p>Confira dois invariantes antes de entregar: 6 arestas para 7 vértices e nenhuma linha “inclui” com os dois extremos no mesmo componente.</p>",
        function (host) {
          EX.Content.chips(host, MST.map(function (id) {
            return { text: id, cls: "green" };
          }));
          traceTable(host, 8);
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>AGM = {AD, CE, DF, AB, BE, EG}, custo 39.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Arestas <code>{A,D}</code>, <code>{C,E}</code>, <code>{D,F}</code>, <code>{A,B}</code>, <code>{B,E}</code>, <code>{E,G}</code>. Custo <strong>39</strong>.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Pediu “passo a passo por Kruskal”? Entregue a tabela ordenada por peso com uma coluna de decisão (inclui/recusa) e o ciclo que justifica cada recusa. Pare na aresta |V| − 1. Se sobrarem componentes ao fim da fila, o grafo era desconexo: o que Kruskal devolve é uma <em>floresta</em> geradora mínima, uma árvore por componente.",
          });
          G.checklist(host, [
            { text: "6 arestas para 7 vértices (|V| − 1) — confere", cls: "ok" },
            { text: "toda linha “recusa” tem um ciclo escrito ao lado — confere", cls: "ok" },
            { text: "soma 5 + 5 + 6 + 7 + 7 + 9 = 39 — confere", cls: "ok" },
            { text: "nenhum vértice ficou de fora: A, B, C, D, E, F, G aparecem em T", cls: "ok" },
            { text: "empates (AD/CE e AB/BE) resolvidos por um critério só, do começo ao fim", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-22-01-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 2 · 2022/1",
    title: "Kruskal no grafo A–G",
    type: "computacional",
    tags: ["agm", "kruskal", "union-find"],
    hubDesc: "Construir a AGM por Kruskal, com empates de peso e o conjunto T crescente.",
    statement:
      "<p>Considerando o grafo abaixo, determine (passo a passo) a AGM usando o método de Kruskal.</p>" +
      "<p>Grafo não direcionado, vértices A–G. Arestas e pesos:</p>" +
      "<table class='ex-table'><thead><tr><th>aresta</th><th>peso</th><th>aresta</th><th>peso</th></tr></thead><tbody>" +
      "<tr><td>A–B</td><td>7</td><td>C–E</td><td>5</td></tr>" +
      "<tr><td>A–D</td><td>5</td><td>D–E</td><td>15</td></tr>" +
      "<tr><td>B–C</td><td>8</td><td>D–F</td><td>6</td></tr>" +
      "<tr><td>B–D</td><td>9</td><td>E–F</td><td>8</td></tr>" +
      "<tr><td>B–E</td><td>7</td><td>E–G</td><td>9</td></tr>" +
      "<tr><td></td><td></td><td>F–G</td><td>11</td></tr>" +
      "</tbody></table>" +
      "<p>Layout: A, B, C no topo; D, E no meio; F, G embaixo.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-22-01-q1",
      label: "2ª avaliação 2022/1 · Q1",
      exam: "p2-22-01",
      item: "q1",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
