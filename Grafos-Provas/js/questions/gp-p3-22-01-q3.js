/*
 * gp-p3-22-01-q3.js — Planaridade: Euler e graus das três faces.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [780, 470];

  /*
   * Desenho PLANO de verdade: os três caminhos a–g–b, a–h–b e a–i–b saem
   * paralelos entre a e b (é assim que K2,3 se desenha sem cruzamento), e a
   * árvore pendurada em b fica inteira na face externa, à direita.
   */
  var NODES = [
    { id: "a", x: 140, y: 240, title: "a · grau 3 · uma das duas pontas do K2,3" },
    { id: "g", x: 285, y: 95, title: "g · grau 2 · caminho superior entre a e b" },
    { id: "h", x: 285, y: 240, title: "h · grau 2 · caminho do meio entre a e b" },
    { id: "i", x: 285, y: 385, title: "i · grau 2 · caminho inferior entre a e b" },
    { id: "b", x: 430, y: 240, title: "b · grau 4 · vértice de corte: liga o K2,3 à árvore" },
    { id: "c", x: 560, y: 315, title: "c · grau 3 · vértice de corte dentro da árvore" },
    { id: "d", x: 690, y: 290, title: "d · grau 1 · folha" },
    { id: "f", x: 610, y: 420, title: "f · grau 3 · vértice de corte dentro da árvore" },
    { id: "e", x: 480, y: 420, title: "e · grau 1 · folha" },
    { id: "j", x: 720, y: 420, title: "j · grau 1 · folha" },
  ];

  var CYCLE_TITLE = " · lado de ciclo: aparece em duas faces diferentes, uma vez em cada";
  var BRIDGE_TITLE = " · ponte (aresta de corte): não está em ciclo nenhum, " +
    "então o bordo da face externa passa por ela DUAS vezes";

  var EDGES = [
    { id: "ag", from: "a", to: "g", title: "{a,g}" + CYCLE_TITLE },
    { id: "ah", from: "a", to: "h", title: "{a,h}" + CYCLE_TITLE },
    { id: "ai", from: "a", to: "i", title: "{a,i}" + CYCLE_TITLE },
    { id: "bg", from: "b", to: "g", title: "{b,g}" + CYCLE_TITLE },
    { id: "bh", from: "b", to: "h", title: "{b,h}" + CYCLE_TITLE },
    { id: "bi", from: "b", to: "i", title: "{b,i}" + CYCLE_TITLE },
    { id: "bc", from: "b", to: "c", title: "{b,c}" + BRIDGE_TITLE },
    { id: "cd", from: "c", to: "d", title: "{c,d}" + BRIDGE_TITLE },
    { id: "cf", from: "c", to: "f", title: "{c,f}" + BRIDGE_TITLE },
    { id: "fe", from: "f", to: "e", title: "{f,e}" + BRIDGE_TITLE },
    { id: "fj", from: "f", to: "j", title: "{f,j}" + BRIDGE_TITLE },
  ];

  var K23 = ["ag", "ah", "ai", "bg", "bh", "bi"];
  var TREE = ["bc", "cd", "cf", "fe", "fj"];
  var DEGREE = { a: 3, b: 4, c: 3, d: 1, e: 1, f: 3, g: 2, h: 2, i: 2, j: 1 };

  function draw(svg, opts) {
    opts = opts || {};
    var nodes = NODES;
    if (opts.degrees) {
      nodes = NODES.map(function (n) {
        var c = G.clone(n);
        c.note = "gr " + DEGREE[n.id];
        return c;
      });
    }
    var edges = EDGES;
    if (opts.edgeColors) {
      edges = EDGES.map(function (e) {
        var c = G.clone(e);
        if (opts.edgeColors[e.id]) c.color = opts.edgeColors[e.id];
        return c;
      });
    }
    G.draw(svg, { nodes: nodes, edges: edges }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      shown: opts.shown,
      dim: opts.dim,
      focus: !!opts.focus,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { x: 12, y: 16 });
  }

  function build() {
    return [
      G.svgStep(
        "Separa o grafo em duas peças conhecidas",
        "<p>Planaridade se prova <strong>exibindo</strong> um desenho sem cruzamento; " +
          "não-planaridade é que exige Kuratowski. Então o caminho é reconhecer a estrutura " +
          "e desenhá-la bem.</p>" +
          "<p>Aqui há duas peças coladas no vértice <code>b</code>: as seis arestas entre {a,b} e " +
          "{g,h,i} formam o completo bipartido <strong>K<sub>2,3</sub></strong>, e as cinco restantes " +
          "(b–c, c–d, c–f, f–e, f–j) formam uma <strong>árvore</strong> pendurada em b.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            marked: ["a", "b", "g", "h", "i"],
            focus: true,
            legend: [
              { label: "K2,3", color: "var(--green)" },
              { label: "árvore pendurada", color: "var(--ink-dim)" },
            ],
          });
        }
      ),
      G.svgStep(
        "K2,3 desenhado sem cruzamento",
        "<p>K<sub>2,3</sub> é planar, e o desenho canônico é este: de <code>a</code> a <code>b</code> " +
          "saem <strong>três caminhos internamente disjuntos</strong> — a–g–b, a–h–b e a–i–b — " +
          "empilhados um sob o outro. Caminhos paralelos assim nunca se cruzam.</p>" +
          "<p>As cinco arestas da árvore ainda não entraram — os vértices dela seguem no desenho, " +
          "apagados, para o enquadramento não mudar quando elas chegarem no próximo passo.</p>" +
          G.ask(
            "Quantas faces esses três caminhos já delimitam sozinhos?",
            "<p>Três: a região entre o caminho de cima e o do meio, a região entre o do meio e o de " +
              "baixo, e a face externa. Confere com Euler: 5 − 6 + f = 2 ⇒ f = 3.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            shown: K23,
            marked: ["a", "b", "g", "h", "i"],
            dim: ["c", "d", "e", "f", "j"],
          });
        }
      ),
      G.svgStep(
        "A árvore entra dentro da face externa",
        "<p>Uma árvore pode ser desenhada dentro de <em>qualquer</em> face sem cruzar nada: ela não " +
          "tem ciclo, então basta abrir os ramos em leque. Aqui ela é colada em b e desenhada à direita, " +
          "toda na face externa.</p>" +
          "<p>Como as duas peças só se tocam no vértice de corte <code>b</code>, o desenho completo " +
          "continua plano. <span class='accent'>O grafo é planar</span> — e o desenho é a justificativa.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            highlight: ["b"],
            active: ["c", "d", "e", "f", "j"],
            activeEdges: TREE,
            focus: true,
          });
        }
      ),
      G.domStep(
        "Armadilha: K2,3 não é K3,3",
        "<p>O bipartido completo que <em>não</em> é planar tem três vértices de cada lado. " +
          "Com dois de um lado, sobra sempre um desenho plano. Trocar um pelo outro é o erro " +
          "mais caro desta questão.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Dois raciocínios inválidos",
            html: "<ul>" +
              "<li><strong>“Desenhei e cruzou, logo não é planar.”</strong> Um desenho ruim não prova " +
              "nada. Só a existência de subdivisão de K<sub>5</sub> ou K<sub>3,3</sub> prova " +
              "não-planaridade.</li>" +
              "<li><strong>“Tem bipartido completo, logo é K<sub>3,3</sub>.”</strong> " +
              "K<sub>2,3</sub> tem 5 vértices e 6 arestas e é planar; K<sub>3,3</sub> tem 6 e 9 " +
              "e não é. Aqui um dos lados tem só {a, b}.</li>" +
              "</ul>",
          });
          EX.Content.table(host, {
            headers: ["Grafo", "n", "m", "Planar?"],
            rows: [
              ["K2,3 (este grafo)", "5", "6", "sim"],
              ["K3,3", "6", "9", "não"],
              ["K5", "5", "10", "não"],
            ],
            activeRow: 0,
          });
        }
      ),
      G.svgStep(
        "Contagem: n, m e a soma dos graus",
        "<p>Euler precisa de dois números apenas, e vale a pena obtê-los por caminhos independentes " +
          "para não errar: contando vértices dá <strong>n = 10</strong>; somando os graus anotados " +
          "sob cada vértice dá 3+4+3+1+1+3+2+2+2+1 = 22, e pelo lema do aperto de mãos " +
          "2m = 22, logo <strong>m = 11</strong>.</p>" +
          G.choice(
            "Com n = 10 e m = 11 num desenho plano conexo, quantas faces o grafo tem?",
            [
              {
                text: "<strong>3</strong>",
                ok: true,
                why: "<p>f = 2 − n + m = 2 − 10 + 11 = 3. As duas regiões internas do " +
                  "K<sub>2,3</sub> mais a região ilimitada.</p>",
              },
              {
                text: "<strong>2</strong>",
                why: "<p>É o erro registrado no gabarito desta prova: contar só as regiões " +
                  "“de dentro”. A face externa é uma face como as outras — sem ela a própria " +
                  "fórmula de Euler não fecha.</p>",
              },
              {
                text: "<strong>4</strong>",
                why: "<p>Vem de supor que os ramos pendurados em b fecham mais uma região. " +
                  "Árvore não tem ciclo: acrescentar uma folha soma 1 a n e 1 a m, e " +
                  "n − m fica igual — nenhuma face nova.</p>",
              },
            ],
            { tag: "Preveja e só então confira" }
          ),
        VIEW,
        function (svg) { draw(svg, { degrees: true }); }
      ),
      G.domStep(
        "Euler dá o número de faces",
        "<p>A fórmula vale para grafo <strong>conexo</strong> e <strong>plano</strong> — as duas " +
          "hipóteses já foram verificadas: o grafo é conexo (tudo alcança b) e acabamos de exibir " +
          "um desenho sem cruzamento.</p>" +
          "<p>Note que f não depende do desenho escolhido: qualquer imersão plana deste grafo tem " +
          "as mesmas 3 faces.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Fórmula de Euler",
            html: "<pre class='formula'>n − m + f = 2\n10 − 11 + f = 2\nf = 11 − 10 + 2 = 3</pre>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "A face externa conta",
            html: "Quem soma só as regiões “de dentro” responde 2 e contradiz a própria fórmula. " +
              "A região ilimitada é uma face como as outras.",
          });
        }
      ),
      G.svgStep(
        "Face interna 1: o ciclo a – g – b – h",
        "<p>O grau de uma face é o número de arestas percorridas ao dar uma volta no seu bordo. " +
          "A região entre o caminho de cima e o do meio é limitada pelo ciclo " +
          "<code>a – g – b – h – a</code>: quatro arestas, <strong>grau 4</strong>.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            active: ["a", "g", "b", "h"],
            activeEdges: ["ag", "bg", "bh", "ah"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Face interna 2: o ciclo a – h – b – i",
        "<p>Mesma conta na região de baixo, delimitada por <code>a – h – b – i – a</code>: " +
          "outro C<sub>4</sub>, <strong>grau 4</strong>.</p>" +
          "<p>Repare que <code>{a,h}</code> e <code>{b,h}</code> aparecem nas duas faces internas — " +
          "uma vez em cada. É a regra geral: aresta que está em ciclo é contada uma vez por cada " +
          "lado dela.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            active: ["a", "h", "b", "i"],
            activeEdges: ["ah", "bh", "bi", "ai"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Face externa: a ponte é contada duas vezes",
        "<p>O bordo da face externa começa no ciclo mais de fora, <code>a – g – b – i – a</code> " +
          "(4 arestas), e depois entra na árvore: ao caminhar pelo bordo, cada <strong>ponte</strong> " +
          "é percorrida na ida e na volta, porque ela não tem “outro lado” — é a mesma face dos dois " +
          "lados dela.</p>" +
          "<p>São 5 pontes: b–c, c–d, c–f, f–e, f–j. Logo o grau da face externa é " +
          "4 + 2×5 = <span class='accent'>14</span>.</p>" +
          "<p><code>h</code> e suas duas arestas ficam apagados de propósito: o caminho do meio " +
          "está <em>encerrado</em> entre as duas faces internas, então nenhuma parte dele toca " +
          "a região ilimitada.</p>" +
          G.ask(
            "Por que a ponte conta 2 e o lado de um ciclo conta 1?",
            "<p>Porque cada aresta contribui sempre com 2 no total: ou 1 para cada uma de duas faces " +
              "distintas (aresta de ciclo), ou 2 para a mesma face (ponte).</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            highlight: ["a", "g", "b", "i"],
            active: ["c", "d", "e", "f", "j"],
            activeEdges: ["bc", "cd", "cf", "fe", "fj"],
            edgeColors: {
              ag: "var(--accent)", bg: "var(--accent)",
              bi: "var(--accent)", ai: "var(--accent)",
            },
            focus: true,
            legend: [
              { label: "ciclo externo (1×)", color: "var(--accent)" },
              { label: "pontes (2×)", color: "var(--yellow)" },
              { label: "fora do bordo externo", color: "var(--ink-dim)" },
            ],
          });
        }
      ),
      G.domStep(
        "Checagem pelo aperto de mãos das faces",
        "<p>Toda aresta contribui exatamente 2 para a soma dos graus das faces. Se a soma não der " +
          "2m, alguma face foi contada errado — quase sempre uma ponte contada uma vez só.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Face", "Bordo", "Grau"],
            rows: [
              ["interna 1", "a – g – b – h – a", "4"],
              ["interna 2", "a – h – b – i – a", "4"],
              ["externa", "a – g – b – i – a + as 5 pontes, ida e volta", "4 + 2×5 = 14"],
              ["soma", "—", "22 = 2m"],
            ],
            activeRow: 2,
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>O grafo é planar, e o próprio desenho plano é a justificativa exigida pelo enunciado.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Grafo <strong>planar</strong> (K<sub>2,3</sub> com uma árvore colada em b), " +
              "<strong>3 faces</strong>, de graus <strong>4, 4 e 14</strong>.",
          });
          G.checklist(host, [
            { text: "existe um desenho sem cruzamento: a planaridade está exibida, não suposta", cls: "ok" },
            { text: "n = 10 e 2m = Σ grau = 22, logo m = 11", cls: "ok" },
            { text: "Euler fecha: 10 − 11 + 3 = 2", cls: "ok" },
            { text: "a face externa foi contada (são 3 faces, não 2)", cls: "ok" },
            { text: "Σ grau(face) = 4 + 4 + 14 = 22 = 2m", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Tente desenhar plano antes de tentar Kuratowski: exibir o desenho já é a prova.</li>" +
              "<li>Conte n e m, e obtenha f por Euler — não conte faces “no olho”.</li>" +
              "<li>Para o grau de cada face, ande pelo bordo; ponte conta duas vezes.</li>" +
              "<li>Feche com a checagem Σ grau(face) = 2m.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-22-01-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 3 · 2022/1",
    title: "Planaridade e três faces",
    type: "computacional",
    tags: ["planaridade", "euler", "faces"],
    hubDesc: "Decidir planaridade no desenho plano e obter faces e graus por Euler.",
    statement:
      "<p>Determinar se o grafo abaixo é planar (justificando sua resposta). " +
      "Em caso positivo, indicar seu número de faces e o grau de cada uma delas.</p>" +
      "<p><strong>Grafo:</strong> V = {a,b,c,d,e,f,g,h,i,j}. " +
      "Arestas: {a,g}, {a,h}, {a,i}, {b,g}, {b,h}, {b,i}, {b,c}, {c,d}, {c,f}, {f,e}, {f,j}.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-22-01-q3",
      label: "3ª avaliação 2022/1 · Q3",
      exam: "p3-22-01",
      item: "q3",
    },
    answers: { planar: true, faces: 3, faceDegrees: [4, 4, 14] },
    parts: [{ label: "Resolução", build: build }],
  });
})();
