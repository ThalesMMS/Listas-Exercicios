/*
 * gp-p3-22-01-q2.js — Blossom: contração, lifting e atualização de M.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "1", x: 80, y: 160 },
    { id: "2", x: 220, y: 160 },
    { id: "3", x: 360, y: 160 },
    { id: "4", x: 500, y: 160 },
    { id: "5", x: 640, y: 160 },
    { id: "6", x: 430, y: 310 },
  ];
  var EDGES = [
    { from: "1", to: "2" },
    { from: "2", to: "3" },
    { from: "3", to: "4" },
    { from: "3", to: "6" },
    { from: "4", to: "6" },
    { from: "4", to: "5" },
  ];
  var M0 = [["2", "3"], ["4", "6"]];
  var M1 = [["1", "2"], ["3", "6"], ["4", "5"]];

  // Grafo contraído G/B: objeto DIFERENTE do original, com layout próprio,
  // estável entre os dois passos que o usam.
  var CNODES = [
    { id: "1", x: 110, y: 210 },
    { id: "2", x: 300, y: 210 },
    { id: "b", x: 490, y: 210, label: "b" },
    { id: "5", x: 660, y: 210 },
  ];
  var CEDGES = [
    { from: "1", to: "2" },
    { from: "2", to: "b" },
    { from: "b", to: "5" },
  ];
  var CM = [["2", "b"]];

  function inPairs(pairs, a, b) {
    var i;
    for (i = 0; i < pairs.length; i++) {
      if ((pairs[i][0] === a && pairs[i][1] === b) || (pairs[i][0] === b && pairs[i][1] === a)) return true;
    }
    return false;
  }

  /*
   * Pinta as arestas de M com a cor de "caminho" e explica no tooltip o que o
   * traço sozinho não diz: se a aresta pertence ou não ao emparelhamento —
   * que é a única informação que decide a alternância.
   */
  function withM(edges, M) {
    return edges.map(function (e) {
      var c = G.clone(e);
      var on = inPairs(M, e.from, e.to);
      if (on) c.kind = "path";
      c.title = "{" + e.from + "," + e.to + "} " +
        (on ? "∈ M · aresta do emparelhamento (satura as duas pontas)"
            : "∉ M · aresta livre, candidata a entrar no emparelhamento");
      return c;
    });
  }

  function withNotes(nodes, notes) {
    return nodes.map(function (n) {
      var c = G.clone(n);
      if (notes && notes[n.id]) {
        c.note = notes[n.id].note;
        c.title = notes[n.id].title;
      }
      return c;
    });
  }

  function drawG(svg, opts) {
    opts = opts || {};
    G.draw(svg, {
      nodes: withNotes(NODES, opts.notes),
      edges: withM(EDGES, opts.M || M0),
    }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { x: 12, y: 16 });
  }

  function drawContracted(svg, opts) {
    opts = opts || {};
    G.draw(svg, {
      nodes: withNotes(CNODES, opts.notes),
      edges: withM(CEDGES, CM),
    }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { x: 12, y: 16 });
  }

  var LEG_M = [
    { label: "aresta de M", kind: "path" },
    { label: "aresta fora de M", color: "var(--ink-dim)" },
    { label: "vértice exposto", color: "var(--accent)" },
  ];

  var LEG_CONTRACT = [
    { label: "aresta de M/B", kind: "path" },
    { label: "aresta fora de M/B", color: "var(--ink-dim)" },
    { label: "vértice exposto", color: "var(--accent)" },
    { label: "supervértice b", color: "var(--yellow)" },
    { label: "vértice saturado", color: "var(--green)" },
  ];

  // No passo final não há mais vértice exposto: repetir a legenda de expostos
  // prometeria uma cor que não está no desenho.
  var LEG_FINAL = [
    { label: "aresta de M′", kind: "path" },
    { label: "aresta fora de M′", color: "var(--ink-dim)" },
    { label: "vértice saturado", color: "var(--green)" },
  ];

  function build() {
    return [
      G.svgStep(
        "Quem M satura e quem ficou exposto",
        "<p>M = {2,3} e {4,6} cobre quatro vértices. Sobram <span class='accent'>1 e 5</span>, " +
          "os <strong>expostos</strong> (não saturados).</p>" +
          "<p>Todo caminho M-aumentante precisa começar num exposto, terminar noutro exposto e " +
          "<strong>alternar</strong> fora-de-M / em-M / fora-de-M… Como as duas pontas são livres, " +
          "a primeira e a última aresta ficam obrigatoriamente fora de M — logo o caminho tem " +
          "comprimento ímpar e ganha uma aresta ao ser trocado.</p>",
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M0,
            highlight: ["1", "5"],
            activeEdges: [["2", "3"], ["4", "6"]],
            legend: LEG_M,
            notes: {
              "1": { note: "exposto", title: "1 · exposto: nenhuma aresta de M o cobre" },
              "5": { note: "exposto", title: "5 · exposto: nenhuma aresta de M o cobre" },
            },
          });
        }
      ),
      G.svgStep(
        "A tentativa ingênua: 1 – 2 – 3 – 4 – 5",
        "<p>É o caminho que salta aos olhos: liga os dois expostos e usa quatro arestas. " +
          "Só que ligar expostos não basta — a alternância precisa valer em <em>cada</em> vértice interno.</p>" +
          "<p>Repare no que o foco deixou de fora: o vértice <code>6</code>. " +
          "Ignorá-lo é exatamente o erro que este caminho comete.</p>" +
          G.ask(
            "Percorra 1–2, 2–3, 3–4, 4–5 marcando “em M / fora de M”. Onde a sequência quebra?",
            "<p>fora, <strong>em</strong>, fora, <strong>fora</strong>. Em 4 chegamos por uma aresta " +
              "livre e precisaríamos sair pela aresta de M de 4 — que é {4,6}, não {4,5}.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M0,
            highlight: ["1", "5"],
            activeEdges: [["1", "2"], ["2", "3"], ["3", "4"], ["4", "5"]],
            focus: true,
          });
        }
      ),
      G.domStep(
        "Onde a alternância quebra",
        "<p>A regra é local: ao entrar num vértice interno por uma aresta <em>fora</em> de M, é " +
          "obrigatório sair pela aresta <em>de</em> M daquele vértice — e cada vértice saturado tem " +
          "exatamente uma. A tabela aplica a regra aresta por aresta.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Aresta", "Pertence a M?", "Esperado", "Situação"],
            rows: [
              ["{1,2}", "não", "fora (sai do exposto 1)", "ok"],
              ["{2,3}", "sim", "em M", "ok"],
              ["{3,4}", "não", "fora", "ok"],
              ["{4,5}", "não", "em M (4 está casado com 6)", "quebra"],
            ],
            activeRow: 3,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha clássica",
            html: "<p>Um caminho entre dois vértices expostos <strong>não</strong> é automaticamente " +
              "aumentante. Sem checar a alternância vértice a vértice, a resolução “aumenta” um " +
              "emparelhamento que continua com a mesma cardinalidade.</p>" +
              "<p>Em grafo bipartido esse tropeço não existe. É o <strong>ciclo ímpar</strong> " +
              "de grafo geral que cria o impasse — e é para ele que Edmonds inventou o botão.</p>",
          });
        }
      ),
      G.svgStep(
        "(a) O M-botão B = {3, 4, 6}",
        "<p>Cresça a árvore alternante a partir do exposto 1: 1 →(livre) 2 →(M) 3. " +
          "De 3 saem duas arestas livres, 3–4 e 3–6; de 4 a aresta de M leva a 6. " +
          "A aresta livre <code>{3,6}</code> fecha o ciclo <strong>3 – 4 – 6 – 3</strong>.</p>" +
          "<p>Antes de dar nome ao que apareceu, uma decisão. M não mudou: continua " +
          "{2,3} e {4,6}.</p>" +
          G.choice(
            "Este ciclo tem 3 vértices e, dentro dele, uma única aresta de M (num botão " +
              "de comprimento 2k+1 são k). Sobra então exatamente um vértice sem par " +
              "<em>lá dentro</em>, e é ele a <strong>base</strong>. Qual dos três?",
            [
              {
                text: "<code>3</code>",
                ok: true,
                why: "<p>3 é o único cujo par de M ({2,3}) está fora do ciclo. " +
                  "É por ele que a árvore alternante chega no botão, e é por ele que " +
                  "o caminho vai entrar depois do lifting.</p>",
              },
              {
                text: "<code>4</code>",
                why: "<p>4 está casado <em>dentro</em> do ciclo, com 6. A base é justamente " +
                  "quem sobra do emparelhamento interno — 4 já está servido.</p>",
              },
              {
                text: "<code>6</code>",
                why: "<p>Mesmo caso de 4: {4,6} é interna ao ciclo, então 6 também já está " +
                  "casado dentro dele.</p>",
              },
            ],
            { tag: "Decida antes de conferir" }
          ) +
          "<p>Fechando a definição: ciclo de comprimento ímpar (3 = 2k+1 com k = 1) contendo " +
          "k = 1 aresta de M ({4,6}) e cuja base 3 está casada para <em>fora</em> do ciclo " +
          "(com 2) — isso é um M-botão. Guarde a base: é por ela que o caminho aumentante " +
          "entra no botão quando ele for reaberto.</p>",
        VIEW,
        function (svg) {
          // A pergunta acima só é uma decisão real enquanto o desenho não imprimir a
          // resposta: por isso o vértice 3 não leva nota "base" aqui. A cor dele só é
          // nomeada na legenda do passo seguinte, depois da revelação.
          drawG(svg, {
            M: M0,
            active: ["3"],
            marked: ["4", "6"],
            highlight: ["2"],
            activeEdges: [["3", "4"], ["3", "6"], ["4", "6"]],
            focus: true,
          });
        }
      ),
      G.domStep(
        "Conferindo a definição termo a termo",
        "<p>Antes de contrair, vale checar os quatro itens da definição — é o que a banca cobra " +
          "quando pede “identifique um M-botão”. Falhando qualquer um, não é botão e a contração " +
          "não preserva o tamanho do emparelhamento máximo.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Exigência", "Neste grafo", "Vale?"],
            rows: [
              ["ciclo de comprimento ímpar 2k+1", "3 – 4 – 6 – 3, comprimento 3 (k = 1)", "sim"],
              ["exatamente k arestas de M dentro", "{4,6}", "sim"],
              ["base não casada dentro do ciclo", "3 casa com 2, fora do ciclo", "sim"],
              ["base alcançável do exposto por caminho alternante par", "1 – 2 – 3 (2 arestas)", "sim"],
            ],
          });
          G.legend(host, [
            { color: "var(--yellow)", label: "base do botão" },
            { color: "var(--green)", label: "demais vértices do ciclo" },
            { color: "var(--accent)", label: "parceiro externo da base" },
          ], { title: "Cores do passo anterior" });
        }
      ),
      G.svgStep(
        "(b) Contração: G/B e M/B",
        "<p>Contrair o botão significa colapsar {3,4,6} num único supervértice " +
          "<span class='accent'>b</span> e reescrever as arestas: quem tocava 3, 4 ou 6 passa a " +
          "tocar b. A aresta interna {4,6} desaparece; {3,4} e {3,6} também, por serem internas.</p>" +
          "<p>Sobram V(G/B) = {1, 2, b, 5} e E(G/B) = {1,2}, {2,b}, {b,5}. " +
          "Como {2,3} ∈ M virou {2,b} e a aresta {4,6} sumiu, o emparelhamento contraído é " +
          "<strong>M/B = { {2,b} }</strong>: perdeu-se exatamente a aresta interna do botão, " +
          "e é por isso que |M/B| = |M| − k.</p>",
        VIEW,
        function (svg) {
          drawContracted(svg, {
            active: ["b"],
            marked: ["2"],
            highlight: ["1", "5"],
            legend: LEG_CONTRACT,
            notes: {
              b: { note: "= {3,4,6}", title: "b · supervértice do botão contraído" },
              "1": { note: "exposto", title: "1 · continua exposto em G/B" },
              "5": { note: "exposto", title: "5 · continua exposto em G/B" },
            },
          });
        }
      ),
      G.svgStep(
        "(c) Caminho M/B-aumentante em G/B",
        "<p>Em G/B o grafo virou um caminho de quatro vértices e os expostos continuam sendo 1 e 5 " +
          "— a contração não cria nem destrói vértice exposto fora do botão.</p>" +
          "<p>Percorrendo <span class='accent'>1 – 2 – b – 5</span>: {1,2} fora de M, {2,b} em M, " +
          "{b,5} fora de M. Três arestas, alternância perfeita, pontas expostas: " +
          "é um caminho M/B-aumentante.</p>",
        VIEW,
        function (svg) {
          drawContracted(svg, {
            active: ["b"],
            highlight: ["1", "5"],
            activeEdges: [["1", "2"], ["2", "b"], ["b", "5"]],
          });
        }
      ),
      G.svgStep(
        "(d) Lifting: reabrir o botão pelo lado certo",
        "<p>Expandir b devolve o triângulo. O caminho entra no botão pela <strong>base</strong> " +
          "(a aresta {2,3} é a que virou {2,b}) e sai pelo vértice que enxerga 5 — o 4, " +
          "porque {b,5} era {4,5}.</p>" +
          "<p>Da base até a saída há dois trajetos no ciclo ímpar, e por construção " +
          "<strong>exatamente um</strong> tem paridade par e alterna: 3 –(livre) 6 –(M) 4. " +
          "O caminho aumentante em G é <span class='accent'>1 – 2 – 3 – 6 – 4 – 5</span>.</p>" +
          G.ask(
            "Por que o atalho 3 – 4 não serve, já que também sai da base e chega em 4?",
            "<p>Chegamos a 3 por {2,3}, que está <em>em</em> M. A próxima precisa estar fora: " +
              "{3,4} está fora, ok — mas então {4,5} teria de estar em M, e não está. " +
              "O trajeto 3–6–4 tem uma aresta a mais e corrige a paridade.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M0,
            active: ["3", "6", "4"],
            highlight: ["1", "5"],
            activeEdges: [["1", "2"], ["2", "3"], ["3", "6"], ["6", "4"], ["4", "5"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "(e) Diferença simétrica M′ = M △ P",
        "<p>Aumentar é trocar o papel de cada aresta ao longo de P: o que estava em M sai, " +
          "o que estava fora entra. Como P tem 5 arestas — 3 livres e 2 de M —, " +
          "o saldo é sempre <strong>+1</strong>.</p>" +
          G.changed([
            "saem de M: <code>{2,3}</code> e <code>{4,6}</code>",
            "entram em M: <code>{1,2}</code>, <code>{3,6}</code> e <code>{4,5}</code>",
            "|M|: 2 → <strong>3</strong>; expostos: {1,5} → <strong>∅</strong>",
          ]),
        VIEW,
        function (svg) {
          drawG(svg, {
            M: M1,
            marked: ["1", "2", "3", "4", "5", "6"],
            activeEdges: [["1", "2"], ["3", "6"], ["4", "5"]],
            legend: LEG_FINAL,
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Todos os 6 vértices ficaram saturados, logo M′ é um emparelhamento <strong>perfeito</strong> " +
          "— e emparelhamento perfeito é sempre máximo, o que dispensa procurar outro caminho aumentante.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Item", "Resultado"],
            rows: [
              ["a) M-botão B", "{3, 4, 6}, base 3"],
              ["b) G/B e M/B", "V = {1, 2, b, 5}; E = {1,2},{2,b},{b,5}; M/B = { {2,b} }"],
              ["c) P em G/B", "1 – 2 – b – 5"],
              ["d) lifting em G", "1 – 2 – 3 – 6 – 4 – 5"],
              ["e) M′ = M △ P", "{ {1,2}, {3,6}, {4,5} } — |M′| = 3"],
            ],
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Emparelhamento máximo de cardinalidade <strong>3</strong>: " +
              "{ {1,2}, {3,6}, {4,5} } — perfeito, pois n = 6.",
          });
          G.checklist(host, [
            { text: "P alterna fora/em/fora em cada vértice interno", cls: "ok" },
            { text: "as duas pontas de P (1 e 5) estavam expostas", cls: "ok" },
            { text: "P tem comprimento ímpar: 5 arestas, 3 fora de M e 2 em M", cls: "ok" },
            { text: "|M′| = |M| + 1 = 3 e nenhum vértice aparece em duas arestas de M′", cls: "ok" },
            { text: "n = 6 saturados: M′ é perfeito, logo máximo (sem procurar outro P)", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Liste os expostos: sem dois deles não há caminho aumentante.</li>" +
              "<li>Cresça a árvore alternante e pare quando uma aresta livre unir dois vértices " +
              "de nível par — ali está o ciclo ímpar, o botão.</li>" +
              "<li>Contraia, resolva no grafo menor, e só então faça o lifting escolhendo o lado " +
              "do ciclo que mantém a alternância.</li>" +
              "<li>Aumente por diferença simétrica e confira: |M′| = |M| + 1.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-22-01-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 3 · 2022/1",
    title: "Blossom: contração e lifting",
    type: "computacional",
    tags: ["emparelhamento", "blossom", "edmonds", "caminho aumentante"],
    hubDesc: "Contrair o M-botão, achar o aumentante em G/B e reabrir o caminho em G.",
    statement:
      "<p>Considere o grafo G = (V, E) e um emparelhamento M = {{2, 3}, {4, 6}}.</p>" +
      "<p><strong>Grafo:</strong> V = {1,2,3,4,5,6}. Arestas: {1,2}, {2,3}, {3,4}, {3,6}, {4,6}, {4,5}.</p>" +
      "<p>Pede-se:</p>" +
      "<ol>" +
      "<li>Identifique um M-botão B (ou M-blossom) em G;</li>" +
      "<li>Apresente o grafo e o emparelhamento resultantes da contração do blossom B, isto é, G/B e M/B;</li>" +
      "<li>Determine um caminho M/B-aumentante em G/B;</li>" +
      "<li>Realize a expansão (lifting) do caminho M/B-aumentante em G/B para determinar um caminho M-aumentante em G;</li>" +
      "<li>Atualize o emparelhamento utilizando o caminho M-aumentante.</li>" +
      "</ol>",
    provenance: {
      kind: "prova",
      sourceId: "p3-22-01-q2",
      label: "3ª avaliação 2022/1 · Q2",
      exam: "p3-22-01",
      item: "q2",
    },
    answers: { matchingSize: 3, matching: "{{1,2},{3,6},{4,5}}" },
    parts: [{ label: "Resolução", build: build }],
  });
})();
