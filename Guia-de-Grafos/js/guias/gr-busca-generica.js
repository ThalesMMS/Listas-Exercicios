/*
 * gr-busca-generica.js — Busca genérica: raiz, estados, arestas exploradas, floresta.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 340];
  var NBR = { A: "B, C", B: "A, C", C: "A, B", D: "E", E: "D" };
  var TITLE = {
    A: "A — raiz da primeira busca. Vizinhança fixa: B, C.",
    B: "B — vizinhança fixa: A, C. Alcançado por A–B.",
    C: "C — vizinhança fixa: A, B. Alcançado por A–C; B–C chega nele uma segunda vez.",
    D: "D — raiz da segunda busca: primeiro vértice não marcado depois que a fronteira esvazia.",
    E: "E — vizinhança fixa: D. Só é alcançável dentro da segunda componente.",
  };
  var NODES = [
    { id: "A", x: 90, y: 120, title: TITLE.A },
    { id: "B", x: 270, y: 70, title: TITLE.B },
    { id: "C", x: 270, y: 220, title: TITLE.C },
    { id: "D", x: 520, y: 90, title: TITLE.D },
    { id: "E", x: 680, y: 200, title: TITLE.E },
  ];
  var EDGES = [
    { from: "A", to: "B", id: "AB" },
    { from: "A", to: "C", id: "AC" },
    { from: "B", to: "C", id: "BC" },
    { from: "D", to: "E", id: "DE" },
  ];
  var ETITLE = {
    tree: "Primeira chegada ao outro extremo: entra na árvore de busca.",
    seen: "Os dois extremos já estavam marcados: a aresta é explorada, mas fica fora da árvore.",
  };
  /*
   * Cores realmente desenhadas por G.KIND: "tree" sai verde e "seen" sai rosa.
   * A classe da aresta vence o amarelo de foco (graph.js), então NÃO existe
   * aresta amarela neste guia — quem está sendo examinada agora aparece pelo
   * traço mais grosso. Cada passo abaixo lista só as cores que ele desenha.
   */
  var K_TREE = { kind: "tree", label: "aresta de árvore — primeira chegada ao outro extremo" };
  var K_SEEN = { kind: "seen", label: "aresta explorada fora da árvore — os dois extremos já estavam marcados" };
  var K_OPEN = { color: "var(--ink-dim)", label: "ainda não explorada" };
  var LEGEND = [K_TREE, K_SEEN, K_OPEN];
  var LEGEND_TREE = [K_TREE];
  var LEGEND_TREE_SEEN = [K_TREE, K_SEEN];

  /*
   * kinds : { idDaAresta: "tree" }        — classe já decidida
   * notes : { idDoVertice: "texto curto" } — anotação na pílula do vértice
   */
  function spec(kinds, notes) {
    return {
      nodes: NODES.map(function (n) {
        var c = G.clone(n);
        if (notes && notes[n.id] != null) c.note = notes[n.id];
        return c;
      }),
      edges: EDGES.map(function (e) {
        var c = G.clone(e);
        if (kinds && kinds[e.id]) {
          c.kind = kinds[e.id];
          c.title = c.kind === "tree" ? ETITLE.tree : ETITLE.seen;
        }
        return c;
      }),
    };
  }

  function frame(host, opts, panels) {
    opts = opts || {};
    panels = panels || {};
    var svgNode = EX.util.svgEl("svg", { class: "ex-svg" });
    host.appendChild(svgNode);
    var svg = new EX.SvgSurface(svgNode);
    G.drawSearch(svg, spec(opts.kinds, opts.notes), {
      view: VIEW,
      active: opts.active,
      marked: opts.marked,
      highlight: opts.highlight,
      activeEdges: opts.activeEdges,
      shown: opts.shown,
      focus: opts.focus,
      dim: opts.dim,
    });
    if (panels.queue) G.queue(host, panels.queue, panels.queueOpts || { title: "Fronteira (marcados com aresta pendente)" });
    if (panels.visited) G.visited(host, panels.visited, panels.visitedOpts);
    if (panels.edges) G.classifiedEdges(host, panels.edges, panels.edgeOpts);
    if (panels.legend) G.legend(host, panels.legend, panels.legendOpts);
  }

  var TREE_AB = [{ from: "A", to: "B", kind: "árvore" }];
  var TREE_ABC = [
    { from: "A", to: "B", kind: "árvore" },
    { from: "A", to: "C", kind: "árvore" },
  ];
  var COMP_A = [
    { from: "A", to: "B", kind: "árvore" },
    { from: "A", to: "C", kind: "árvore" },
    { from: "B", to: "C", kind: "explorada" },
  ];
  var ALL_EDGES = COMP_A.concat([{ from: "D", to: "E", kind: "árvore" }]);

  function build() {
    return [
      {
        title: "Percorrer sem omitir nada",
        body:
          "<p>Busca é um processo <span class='accent'>sistemático</span>: ao terminar, todo vértice foi marcado e toda aresta foi " +
          "examinada pelo menos uma vez. É essa garantia que permite responder “existe caminho?” ou “quantas componentes há?” " +
          "sem tentativa e erro.</p>" +
          "<p>Passe o mouse (ou tabule) por um vértice para ver só a vizinhança dele. No início nada está marcado.</p>",
        visual: {
          type: "svg",
          view: VIEW,
          draw: function (svg) {
            G.drawSearch(svg, spec(), { view: VIEW });
          },
        },
      },
      {
        title: "Raiz e ordem da vizinhança",
        body:
          "<p>Três escolhas — e só elas — definem o resultado: a <span class='accent'>raiz</span>, qual marcado explorar em seguida e " +
          "qual aresta tirar da vizinhança dele. Fixe as três e o traço vira determinístico.</p>" +
          "<p>Neste guia: raiz <code>A</code>; vizinhança em ordem alfabética; entre marcados com aresta pendente, o de menor rótulo. " +
          "Repare que o grafo tem <span class='accent'>duas componentes</span> — a escolha da raiz volta a aparecer no fim.</p>" +
          G.ask(
            "Antes de traçar qualquer coisa: das 4 arestas, quantas vão sobrar na floresta de busca?",
            "<p><b>3.</b> Uma componente com <code>k</code> vértices contribui com exatamente <code>k − 1</code> arestas de árvore, " +
              "logo o total é <code>|V| − nº de componentes = 5 − 2 = 3</code>. Uma das quatro vai ser examinada e descartada; " +
              "descobrir <em>qual</em> é o resto do guia.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir a previsão",
              hint: "<p>Árvore não tem ciclo: numa componente de <code>k</code> vértices ela nunca passa de <code>k − 1</code> arestas.</p>",
            }
          ),
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, { highlight: ["A"], notes: { A: "raiz" } }, {
              queue: [],
              visited: [],
              legend: LEGEND,
              legendOpts: { title: "Cores que as arestas vão receber (nenhuma foi explorada ainda)" },
            });
            EX.Content.table(host, {
              headers: ["vértice", "vizinhança (ordem fixa)"],
              rows: [["A", NBR.A], ["B", NBR.B], ["C", NBR.C], ["D", NBR.D], ["E", NBR.E]],
              activeRow: 0,
            });
          },
        },
      },
      {
        title: "Três estados",
        body:
          "<p>Um vértice começa <span class='muted'>não marcado</span>. Ao ser alcançado pela primeira vez fica " +
          "<span class='accent'>marcado</span> e entra na fronteira. Só sai da fronteira, <span class='ok'>totalmente explorado</span>, " +
          "quando todas as arestas incidentes já foram usadas.</p>" +
          "<p>Guarde a distinção que o resto do guia vai cobrar: <em>alcançar ≠ terminar</em>. O mesmo vértice pode ser alcançado " +
          "de novo por outra aresta — isso não o desmarca nem o marca duas vezes.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.table(host, {
              headers: ["estado", "significa", "sai da fronteira?"],
              rows: [
                ["não marcado", "ainda não alcançado", "não está nela"],
                ["marcado", "alcançado; ainda há aresta pendente", "não"],
                ["explorado", "todas as arestas incidentes já saíram", "sim"],
              ],
            });
            G.visited(host, [], { title: "Marcados" });
          },
        },
      },
      {
        title: "Marca a raiz A",
        body:
          "<p>A raiz é a única exceção da busca: marca-se <code>A</code> sem ter chegado nele por nenhuma aresta. " +
          "É por isso que a raiz não tem predecessor.</p>" +
          "<p>A fronteira passa a ser {A}, com A–B e A–C pendentes. Tudo que está escuro ainda é território desconhecido: " +
          "a busca não sabe sequer que D e E existem.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["A"], marked: ["A"], focus: true, notes: { A: "raiz" },
            }, {
              queue: ["A"],
              visited: ["A"],
              edges: [],
            });
          },
        },
      },
      {
        title: "Explora A–B e marca B",
        body:
          "<p>Da fronteira sai A (é o único) e dela a primeira aresta da vizinhança, A–B. Como B ainda não estava marcado, " +
          "esta é a <span class='ok'>primeira chegada</span> a B: a aresta entra na árvore e B passa a marcado.</p>" +
          "<p>A <em>continua</em> na fronteira, porque A–C ainda não foi usada. Explorar uma aresta não encerra o vértice.</p>" +
          "<p>A aresta examinada agora sai com o <span class='accent'>traço mais grosso</span>; a cor diz outra coisa — " +
          "verde é a classe dela, aresta de árvore.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["B"], marked: ["A", "B"],
              activeEdges: [["A", "B"]],
              shown: ["AB"],
              kinds: { AB: "tree" },
              focus: true,
            }, {
              queue: ["A", "B"],
              visited: ["A", "B"],
              edges: TREE_AB,
              edgeOpts: { activeRow: 0 },
              legend: LEGEND_TREE,
            });
          },
        },
      },
      {
        title: "Explora A–C e marca C",
        body:
          "<p>A ainda é o marcado de menor rótulo com aresta pendente. A–C descobre C: segunda aresta de árvore, π(C)=A.</p>" +
          "<p>Agora A não tem mais aresta nenhuma — sai da fronteira, <span class='ok'>explorado</span>. Sobram B e C, " +
          "que compartilham a aresta B–C ainda não usada.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["C"], marked: ["A", "B", "C"],
              activeEdges: [["A", "C"]],
              shown: ["AB", "AC"],
              kinds: { AB: "tree", AC: "tree" },
              focus: true,
            }, {
              queue: ["B", "C"],
              visited: ["A", "B", "C"],
              edges: TREE_ABC,
              edgeOpts: { activeRow: 1 },
            });
            if (typeof G.selfCheck === "function") {
              G.selfCheck(host, {
                pergunta: "Só resta a aresta B–C. Antes de avançar: ela vai entrar na árvore de busca?",
                dica: "Uma aresta entra na árvore quando o vértice do outro extremo ainda não estava marcado.",
                resposta:
                  "<p>Não. B e C já foram marcados por A. B–C vai ser <b>explorada</b> — e descartada. " +
                  "Se entrasse, a “árvore” teria 3 arestas para 3 vértices, ou seja, um ciclo.</p>",
              });
            }
          },
        },
      },
      {
        title: "Explora B–C: os dois já estão marcados",
        body:
          "<p>B é o menor rótulo com aresta pendente. B–C alcança C pela segunda vez — e C <span class='accent'>já estava marcado</span>. " +
          "A aresta é examinada e descartada da fronteira, mas <em>não</em> entra na árvore.</p>" +
          "<p>Com B–C usada, B e C também esvaziam suas listas. A fronteira fica vazia e a componente de A está fechada.</p>" +
          "<p>Por isso B–C sai <span class='accent'>rosa</span>, e não verde: rosa é a aresta já examinada que ficou " +
          "<em>fora</em> da árvore. A busca genérica para por aí: ela não dá <em>nome</em> à aresta. Quem dá é o algoritmo " +
          "específico. Numa DFS deste grafo B–C só poderia ser <span class='accent'>retorno</span> — em grafo " +
          "<span class='accent'>não dirigido</span> a DFS produz apenas árvore e retorno, e avanço e cruzamento são " +
          "exclusivos do dirigido. Numa BFS ela seria <span class='accent'>irmão</span>: mesmo nível e mesmo pai. " +
          "Os tempos d/f e os níveis que sustentam esses nomes vêm nos próximos guias.</p>" +
          G.choice(
            "A fronteira acabou de esvaziar. Qual é a próxima ação da busca?",
            [
              {
                text: "Escolher <code>D</code> como nova raiz e recomeçar.",
                ok: true,
                why: "<p>A condição de parada é <em>não sobrar vértice não marcado</em>, e D e E ainda estão intocados. " +
                  "Cada esvaziamento da fronteira fecha uma componente, não a busca.</p>",
              },
              {
                text: "Parar: a fronteira vazia é a condição de parada.",
                why: "<p>Esse é o erro clássico. Fronteira vazia encerra só a <em>componente</em> de A. " +
                  "Quem para aqui responde “3 vértices” a uma pergunta sobre um grafo de 5.</p>",
              },
              {
                text: "Desmarcar <code>A</code>, <code>B</code> e <code>C</code> e reexaminar as arestas de outra ordem.",
                why: "<p>Nada é desfeito: marca é definitiva, e cada aresta é examinada uma vez só. " +
                  "É justamente por isso que o resultado final é uma floresta, e não uma árvore por tentativa.</p>",
              },
            ],
            { tag: "Escolha e só então avance" }
          ),
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["B", "C"], marked: ["A", "B", "C"],
              activeEdges: [["B", "C"]],
              shown: ["AB", "AC", "BC"],
              kinds: { AB: "tree", AC: "tree", BC: "seen" },
              focus: true,
            }, {
              queue: [],
              visited: ["A", "B", "C"],
              edges: COMP_A,
              edgeOpts: { activeRow: 2 },
              legend: LEGEND_TREE_SEEN,
            });
            EX.Content.callout(host, {
              kind: "warn",
              title: "Armadilha: explorada ≠ de árvore",
              html:
                "Toda aresta é explorada exatamente uma vez, mas só as de <b>primeira chegada</b> entram na árvore. " +
                "Numa componente com <code>k</code> vértices a árvore tem sempre <code>k − 1</code> arestas — aqui 2, não 3. " +
                "Contar B–C como aresta de árvore é o erro que fabrica ciclo dentro de uma árvore.",
            });
          },
        },
      },
      {
        title: "Fronteira vazia não é fim de busca",
        body:
          "<p>A fronteira esvaziou, mas a condição de parada da busca genérica não é “fronteira vazia” — é " +
          "<span class='accent'>não sobrar vértice não marcado</span>. D e E continuam intocados.</p>" +
          "<p>Fronteira vazia encerra apenas a <em>componente</em> atual. Cada esvaziamento marca o fim de uma componente: " +
          "contá-los é a forma padrão de contar componentes conexas.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              marked: ["A", "B", "C"],
              highlight: ["D", "E"],
              shown: ["AB", "AC", "BC"],
              kinds: { AB: "tree", AC: "tree", BC: "seen" },
              dim: ["A", "B", "C"],
            }, {
              queue: [],
              visited: ["A", "B", "C"],
              edges: COMP_A,
            });
            EX.Content.callout(host, {
              kind: "danger",
              title: "Erro clássico de prova",
              html:
                "Parar quando a fila/pilha esvazia e responder “o grafo tem 3 vértices alcançáveis, logo a busca acabou”. " +
                "A busca a partir de <b>uma</b> raiz acabou; a busca do <b>grafo</b> não.",
            });
          },
        },
      },
      {
        title: "Marca a nova raiz D",
        body:
          "<p>Escolhemos o próximo vértice não marcado, <code>D</code>, e o marcamos como raiz — de novo sem aresta de chegada, " +
          "de novo sem predecessor.</p>" +
          "<p>Nada da componente anterior é desfeito: as marcas e as arestas de árvore de A permanecem. Por isso o resultado final " +
          "é uma coleção de árvores, não uma só.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["D"], marked: ["A", "B", "C", "D"],
              shown: ["AB", "AC", "BC"],
              kinds: { AB: "tree", AC: "tree", BC: "seen" },
              dim: ["A", "B", "C"],
              notes: { D: "raiz 2" },
            }, {
              queue: ["D"],
              visited: ["A", "B", "C", "D"],
              edges: COMP_A,
            });
          },
        },
      },
      {
        title: "Explora D–E: nasce a segunda árvore",
        body:
          "<p>D tem uma única aresta pendente. D–E é primeira chegada a E: entra na árvore, π(E)=D. Depois disso E também esvazia " +
          "sua lista e a fronteira fecha pela segunda vez.</p>" +
          "<p>Não sobra vértice não marcado: agora sim a busca terminou. O resultado é uma <span class='ok'>floresta</span> " +
          "com uma árvore por componente.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["E"], marked: ["A", "B", "C", "D", "E"],
              activeEdges: [["D", "E"]],
              shown: ["AB", "AC", "BC", "DE"],
              kinds: { AB: "tree", AC: "tree", BC: "seen", DE: "tree" },
              dim: ["A", "B", "C"],
              notes: { D: "raiz 2" },
            }, {
              queue: [],
              visited: ["A", "B", "C", "D", "E"],
              edges: ALL_EDGES,
              edgeOpts: { activeRow: 3 },
              legend: LEGEND_TREE_SEEN,
            });
          },
        },
      },
      {
        title: "Síntese: duas árvores, uma floresta",
        body:
          "<p>Reconstrua a floresta só pelas arestas de árvore: {A–B, A–C} com raiz A e {D–E} com raiz D. " +
          "Cinco vértices, duas componentes, quatro arestas exploradas e <code>5 − 2 = 3</code> arestas de árvore — bate.</p>" +
          "<p>BFS e DFS não mudam nada disso: só especializam <em>qual</em> marcado sai da fronteira primeiro. " +
          "Os três estados, a regra da primeira chegada e a floresta continuam valendo.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              marked: ["A", "B", "C", "D", "E"],
              shown: ["AB", "AC", "DE"],
              kinds: { AB: "tree", AC: "tree", DE: "tree" },
              notes: { A: "raiz", D: "raiz 2" },
            }, {
              visited: ["A", "B", "C", "D", "E"],
              edges: [
                { from: "A", to: "B", kind: "árvore" },
                { from: "A", to: "C", kind: "árvore" },
                { from: "D", to: "E", kind: "árvore" },
              ],
            });
            if (typeof G.checklist === "function") {
              G.checklist(host, [
                { text: "5 vértices, 4 arestas, 2 componentes", cls: "ok" },
                { text: "3 arestas de árvore = 5 − 2 (|V| − componentes)", cls: "ok" },
                { text: "1 aresta examinada fora da árvore: B–C", cls: "ok" },
                { text: "2 raízes sem predecessor: A e D", cls: "ok" },
              ], { title: "Confira os números deste traço" });
            }
            EX.Content.callout(host, {
              kind: "tip",
              title: "Checklist da busca genérica",
              html:
                "<ol>" +
                "<li>Declare raiz, ordem da vizinhança e política da fronteira <b>antes</b> de traçar.</li>" +
                "<li>Marque na primeira chegada; só aí a aresta é de árvore.</li>" +
                "<li>Aresta cujos dois extremos já estão marcados é explorada e descartada.</li>" +
                "<li>Fronteira vazia fecha a componente; sobrando vértice não marcado, comece nova raiz.</li>" +
                "<li>Confira no fim: arestas de árvore = nº de vértices − nº de componentes.</li>" +
                "</ol>",
            });
          },
        },
      },
    ];
  }

  EX.registry.add({
    id: "gr-busca-generica",
    num: "01",
    subject: "Grafos",
    section: "Busca",
    title: "Busca genérica",
    type: "conceitual",
    tags: ["busca", "raiz", "floresta", "desconexo"],
    hubDesc: "Estados, arestas exploradas e floresta quando o grafo tem mais de uma componente.",
    statement: "Entenda a busca genérica: raiz, estados (não marcado / marcado / explorado) e como um grafo desconexo vira floresta.",
    provenance: {
      kind: "conceito",
      sourceId: "busca-generica",
      label: "Busca genérica em grafos",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
