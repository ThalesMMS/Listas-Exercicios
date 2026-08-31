/*
 * gp-p1-23-01-q3 — DFS dada, classificação, conectividade, Kosaraju.
 * A matriz de adjacência reaparece em gp-p1-23-02-q2.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var TRACE = {
    times: { a: [7, 8], b: [6, 9], c: [1, 4], d: [5, 10], e: [11, 12], f: [2, 3] },
    parent: { a: "b", b: "d", c: null, d: null, e: null, f: "c" },
    edges: {
      tree: ["b→a", "d→b", "c→f"],
      back: ["a→d", "f→c"],
      forward: [],
      cross: ["b→c", "e→b", "e→c", "e→d"],
    },
    kosaraju: {
      ttDesc: ["e", "d", "b", "a", "c", "f"],
      scc: [["e"], ["a", "b", "d"], ["c", "f"]],
    },
  };

  // Coordenadas estáveis em todos os passos. O bloco {a,b,d} é desenhado como
  // triângulo para o arco de retorno a→d não passar por cima de b.
  var nodes = [
    { id: "e", x: 80, y: 210, component: 0, title: "e — nenhum arco entra nele" },
    { id: "d", x: 300, y: 90, component: 1, title: "d — raiz da árvore d—b—a" },
    { id: "b", x: 250, y: 230, component: 1, title: "b — filho de d" },
    { id: "a", x: 360, y: 340, component: 1, title: "a — filho de b" },
    { id: "c", x: 610, y: 110, component: 2, title: "c — raiz da árvore c—f" },
    { id: "f", x: 630, y: 300, component: 2, title: "f — filho de c" },
  ];
  var edges = [
    { from: "a", to: "d", id: "a-d", kind: "back", title: "Retorno: [5,10] contém [7,8]" },
    { from: "b", to: "a", id: "b-a", kind: "tree", title: "Árvore: pai(a) = b" },
    { from: "b", to: "c", id: "b-c", kind: "cross", title: "Cruzamento: TT(c)=4 < TD(b)=6" },
    { from: "c", to: "f", id: "c-f", kind: "tree", title: "Árvore: pai(f) = c" },
    { from: "d", to: "b", id: "d-b", kind: "tree", title: "Árvore: pai(b) = d" },
    { from: "e", to: "b", id: "e-b", kind: "cross", title: "Cruzamento: TT(b)=9 < TD(e)=11" },
    { from: "e", to: "c", id: "e-c", kind: "cross", title: "Cruzamento: TT(c)=4 < TD(e)=11" },
    { from: "e", to: "d", id: "e-d", kind: "cross", title: "Cruzamento: TT(d)=10 < TD(e)=11" },
    { from: "f", to: "c", id: "f-c", kind: "back", title: "Retorno: [1,4] contém [2,3]" },
  ];

  var TREE_IDS = ["b-a", "d-b", "c-f"];
  var BACK_IDS = ["a-d", "f-c"];
  var CROSS_IDS = ["b-c", "e-b", "e-c", "e-d"];

  // Grafo transposto usado no item (c). Mesmas coordenadas.
  var redges = [
    { from: "d", to: "a", id: "r1" }, { from: "a", to: "b", id: "r2" },
    { from: "c", to: "b", id: "r3" }, { from: "f", to: "c", id: "r4" },
    { from: "b", to: "d", id: "r5" }, { from: "b", to: "e", id: "r6" },
    { from: "c", to: "e", id: "r7" }, { from: "d", to: "e", id: "r8" },
    { from: "c", to: "f", id: "r9" },
  ];

  /*
   * colored = true pinta cada vértice com a cor da sua CFC — só depois que o
   * item (c) revela os blocos. Antes disso os vértices ficam neutros, para
   * `active` (amarelo) e `marked` (verde) continuarem legíveis.
   */
  function decorate(n, notes, colored) {
    var c = G.clone(n);
    if (!colored) delete c.component;
    if (notes && notes[n.id] != null) c.note = notes[n.id];
    return c;
  }

  function timed(notes, colored) {
    return nodes.map(function (n) {
      var c = decorate(n, notes, colored);
      c.disc = TRACE.times[n.id][0];
      c.fin = TRACE.times[n.id][1];
      if (TRACE.parent[n.id]) c.pred = TRACE.parent[n.id];
      return c;
    });
  }

  function plain(notes, colored) {
    return nodes.map(function (n) {
      return decorate(n, notes, colored);
    });
  }

  function buildA() {
    return [
      G.domStep(
        "Ordena os intervalos [TD, TT]",
        "<p>Cada vértice ocupa o intervalo [TD, TT]. O teorema dos parênteses garante que " +
        "dois intervalos ou são <strong>disjuntos</strong> (vértices em ramos distintos) ou " +
        "um <strong>contém</strong> o outro (ancestral e descendente). É esse par de casos " +
        "que decide a classe de cada arco — sem refazer a busca.</p>" +
        G.ask(
          "Primeira decisão: d ocupa [5, 10] e a ocupa [7, 8]. O arco <code>a → d</code> " +
          "é de retorno ou de avanço?",
          "<p><strong>Retorno.</strong> Quem contém quem é que manda: o intervalo do " +
          "<em>destino</em> (d) engole o da <em>origem</em> (a), então d é ancestral de a. " +
          "Avanço seria o oposto — a origem contendo o destino.</p>",
          { tag: "Preveja", reveal: "Conferir",
            hint: "<p>Desenhe os dois intervalos na mesma reta: [5,10] abre antes e fecha depois de [7,8].</p>" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "TD", "TT", "intervalo", "pai"],
            rows: [
              ["c", "1", "4", "[1,4]", "∅"],
              ["f", "2", "3", "[2,3]", "c"],
              ["d", "5", "10", "[5,10]", "∅"],
              ["b", "6", "9", "[6,9]", "d"],
              ["a", "7", "8", "[7,8]", "b"],
              ["e", "11", "12", "[11,12]", "∅"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Três raízes, três árvores",
            html: "<p>pai(c) = pai(d) = pai(e) = ∅, então a floresta tem três árvores: " +
              "c—f, d—b—a e o vértice isolado e. Os intervalos [1,4], [5,10] e [11,12] " +
              "são disjuntos: cada árvore abriu e fechou antes da seguinte começar.</p>",
          });
        }
      ),
      G.svgStep(
        "Arcos de árvore: os três do campo pai",
        "<p>Um arco u → v é de <strong>árvore</strong> quando foi ele que descobriu v, " +
        "ou seja, quando pai(v) = u. A tabela dá isso de graça: d → b, b → a e c → f. " +
        "Os outros seis arcos existem no grafo, mas não fizeram parte da descoberta.</p>",
        VIEW,
        function (svg) {
          G.drawSearch(svg, { nodes: timed(), edges: edges }, {
            view: VIEW, directed: true, shown: TREE_IDS, activeEdges: TREE_IDS,
          });
        }
      ),
      G.svgStep(
        "Retorno: o destino ainda estava aberto",
        "<p>Arco u → v é de <strong>retorno</strong> quando v é ancestral de u, isto é, quando " +
        "o intervalo de v contém o de u.</p>" +
        "<pre class='formula'>a → d : [5,10] ⊃ [7,8]   ✓ retorno\nf → c : [1,4]  ⊃ [2,3]   ✓ retorno</pre>" +
        "<p>Cada um fecha um circuito com os arcos de árvore — é por isso que {a, b, d} e " +
        "{c, f} vão acabar sendo componentes fortemente conexas.</p>",
        VIEW,
        function (svg) {
          G.drawSearch(svg, { nodes: timed(), edges: edges }, {
            view: VIEW, directed: true, activeEdges: BACK_IDS, focus: true,
          });
        }
      ),
      G.svgStep(
        "Cruzamento: o destino já tinha fechado",
        "<p>Sobram quatro arcos cujo destino terminou <em>antes</em> da origem começar: " +
        "TT(destino) &lt; TD(origem). Os intervalos são disjuntos e o destino fechou primeiro, " +
        "o que caracteriza <strong>cruzamento</strong>.</p>" +
        "<pre class='formula'>b → c : TT(c)=4  < TD(b)=6\ne → b : TT(b)=9  < TD(e)=11\ne → c : TT(c)=4  < TD(e)=11\ne → d : TT(d)=10 < TD(e)=11</pre>" +
        G.choice("Por que <code>b → c</code> não é de avanço?", [
          { text: "Porque c não é descendente de b.", ok: true,
            why: "<p>c fechou em TT = 4, antes de b sequer começar (TD = 6). Os intervalos " +
              "[1,4] e [6,9] são disjuntos, então não há relação ancestral/descendente — " +
              "só sobra cruzamento.</p>" },
          { text: "Porque b → c não está na matriz de adjacência.",
            why: "<p>Está: linha b, coluna c vale 1. O arco existe; o que se decide aqui é a " +
              "classe dele.</p>" },
          { text: "Porque b → c não é aresta de árvore, e só arestas de árvore podem ser de avanço.",
            why: "<p>É o contrário: <em>nenhuma</em> aresta de avanço é de árvore. Avanço, " +
              "retorno e cruzamento são exatamente as três classes das arestas que sobraram " +
              "fora da floresta. Não ser de árvore não decide nada.</p>" },
        ], { tag: "Escolha e só então confira" }),
        VIEW,
        function (svg) {
          G.drawSearch(svg, { nodes: timed(), edges: edges }, {
            view: VIEW, directed: true, activeEdges: CROSS_IDS, focus: true,
          });
        }
      ),
      G.domStep(
        "Por que nenhum arco é de avanço",
        "<p>Avanço exige o contrário do retorno: o intervalo da <em>origem</em> contendo o do " +
        "destino, sem que o arco seja o da árvore. Nenhum par aqui satisfaz isso — quando os " +
        "intervalos são disjuntos, só resta cruzamento.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Classe", "Teste com os intervalos", "Ocorrências"],
            rows: [
              ["Árvore", "pai(v) = u", "3"],
              ["Retorno", "[TD(v), TT(v)] ⊃ [TD(u), TT(u)]", "2"],
              ["Avanço", "[TD(u), TT(u)] ⊃ [TD(v), TT(v)], sem ser da árvore", "0"],
              ["Cruzamento", "TT(v) < TD(u) (disjuntos)", "4"],
            ],
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha clássica",
            html: "<p>Trocar avanço por cruzamento em b → c. Como TD(b)=6 &gt; TD(c)=1, " +
              "c foi descoberto <em>antes</em> de b — não pode ser descendente de b. " +
              "Compare sempre os intervalos inteiros, nunca só o sentido do desenho.</p>",
          });
        }
      ),
      G.domStep(
        "(a) Classificação completa dos 9 arcos",
        "<p>Conferência final: 3 + 2 + 0 + 4 = 9 arcos, exatamente os da matriz de adjacência.</p>",
        function (host) {
          G.classifiedEdges(host, [
            { from: "b", to: "a", kind: "tree" },
            { from: "d", to: "b", kind: "tree" },
            { from: "c", to: "f", kind: "tree" },
            { from: "a", to: "d", kind: "back" },
            { from: "f", to: "c", kind: "back" },
            { from: "b", to: "c", kind: "cross" },
            { from: "e", to: "b", kind: "cross" },
            { from: "e", to: "c", kind: "cross" },
            { from: "e", to: "d", kind: "cross" },
          ]);
          G.legend(host, [
            { kind: "tree", label: "árvore" },
            { kind: "back", label: "retorno" },
            { kind: "cross", label: "cruzamento" },
          ], { title: "Cores usadas no diagrama" });
        }
      ),
    ];
  }

  function buildB() {
    return [
      G.svgStep(
        "S-conexo: apague os sentidos",
        "<p>O grafo <strong>subjacente</strong> troca cada arco por uma aresta. Assim, dá para " +
        "ir de e a qualquer vértice (por e—b) e de b a c, então o subjacente é conexo. " +
        "Portanto G é pelo menos <strong>S-conexo</strong> (simplesmente conexo).</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: plain(), edges: edges }, {
            view: VIEW, directed: false, kindColors: {},
          });
        }
      ),
      G.svgStep(
        "F-conexo falha: ninguém chega em e",
        "<p>Fortemente conexo exige caminho dirigido nos dois sentidos para todo par. " +
        "Olhe a coluna de e na matriz: só zeros. Com grau de entrada 0, nenhum vértice " +
        "alcança e — em particular b não volta para e.</p>" +
        "<p>Logo G <strong>não</strong> é F-conexo, e basta esse contraexemplo para provar.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: plain({ e: "d⁻ = 0" }), edges: edges }, {
            view: VIEW, directed: true, active: ["e"],
          });
        }
      ),
      G.svgStep(
        "SF-conexo: um sentido sempre existe",
        "<p>Semifortemente conexo pede menos: para cada par, <em>ao menos um</em> dos dois " +
        "sentidos precisa existir. De e saem arcos para b, c e d, então e alcança todo mundo. " +
        "Dentro de {a, b, d} há o circuito d → b → a → d; dentro de {c, f}, o circuito " +
        "c → f → c; e b → c liga um bloco ao outro.</p>" +
        "<p>Nenhum par fica sem ligação: G é <strong>SF-conexo</strong>.</p>" +
        G.choice("Qual das três alternativas do enunciado é a resposta do item (b)?", [
          { text: "(i) simplesmente conexo, mas não semifortemente conexo",
            why: "<p>Seria preciso exibir um par sem caminho em nenhum dos dois sentidos. " +
              "Não há: e alcança todos, e os demais pares estão cobertos pelos dois " +
              "circuitos mais o arco b → c.</p>" },
          { text: "(ii) semifortemente conexo, mas não fortemente conexo", ok: true,
            why: "<p>Todo par tem pelo menos um sentido, e o par (b, e) não tem o sentido " +
              "de volta — nada alcança e.</p>" },
          { text: "(iii) fortemente conexo",
            why: "<p>Exigiria caminho nos dois sentidos para todo par. e tem grau de entrada 0: " +
              "nenhum caminho termina nele.</p>" },
        ], { tag: "Escolha e só então confira" }),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: plain(), edges: edges }, {
            view: VIEW, directed: true,
            marked: ["a", "b", "d", "c", "f"],
            activeEdges: ["e-b", "e-c", "e-d", "b-c"],
          });
        }
      ),
      G.domStep(
        "Conferência sistemática: a matriz de alcance",
        "<p>O argumento anterior foi por inspeção, e inspeção não escala. A conferência " +
        "mecânica é o <strong>fecho transitivo</strong>: a linha de v marca quem v alcança por " +
        "algum caminho dirigido. SF-conexo pede que, para cada um dos 15 pares, ao menos uma " +
        "das duas células esteja marcada; F-conexo pede as duas.</p>" +
        "<p>Repare no formato: as linhas de a, b, d e e são idênticas, e a coluna de e está " +
        "vazia. Essa coluna vazia é o item (b) inteiro em uma imagem — ela não derruba nenhum " +
        "par (a linha de e cobre todos), mas impede que qualquer par com e tenha os dois " +
        "sentidos.</p>" +
        G.ask(
          "Dos 15 pares de vértices, quantos têm os <em>dois</em> sentidos?",
          "<p><strong>Quatro</strong>: os três pares dentro de {a, b, d} e o par {c, f} — " +
          "exatamente os pares que moram na mesma componente fortemente conexa. Os outros " +
          "onze têm um sentido só, e nenhum par fica com zero: é isso que significa " +
          "SF-conexo e não F-conexo.</p>",
          {
            tag: "Conte antes de abrir",
            hint: "<p>Os dois sentidos entre u e v significam u → … → v e v → … → u, ou seja, " +
              "u e v num mesmo circuito. Procure os circuitos do desenho.</p>",
          }
        ),
        function (host) {
          var alcanca = {
            a: ["a", "b", "c", "d", "f"],
            b: ["a", "b", "c", "d", "f"],
            c: ["c", "f"],
            d: ["a", "b", "c", "d", "f"],
            e: ["a", "b", "c", "d", "f"],
            f: ["c", "f"],
          };
          var cols = ["a", "b", "c", "d", "e", "f"];
          EX.Content.table(host, {
            headers: ["de \\ para"].concat(cols),
            rows: cols.map(function (v) {
              return [v].concat(cols.map(function (w) {
                return alcanca[v].indexOf(w) >= 0
                  ? { html: "<span class='ok'>1</span>" }
                  : "·";
              }));
            }),
            activeRow: 4,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como ler a diagonal",
            html: "<p>1 na diagonal quer dizer que o vértice volta para si mesmo por um " +
              "circuito — daí a diagonal ter 1 em a, b, c, d e f, e não em e. A diagonal " +
              "sozinha já separa quem está em CFC não trivial de quem está sozinho.</p>",
          });
        }
      ),
      G.domStep(
        "(b) Os três níveis, em ordem",
        "<p>A escada de conexidade em dígrafos vai de fraca a forte; responda sempre do " +
        "topo para baixo e pare no primeiro nível que falhar.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Nível", "Exige", "G satisfaz?"],
            rows: [
              ["S-conexo", "subjacente conexo", { html: "<span class='ok'>sim</span>" }],
              ["SF-conexo", "um sentido para cada par", { html: "<span class='ok'>sim</span>" }],
              ["F-conexo", "os dois sentidos para cada par", "não — e não é alcançável"],
            ],
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha do desenho",
            html: "<p>Ver o diagrama “todo ligado” e responder F-conexo. Conexidade forte " +
              "se verifica pelos <strong>sentidos</strong>: um único vértice com grau de " +
              "entrada 0 (ou de saída 0) já derruba o F-conexo.</p>",
          });
        }
      ),
    ];
  }

  function buildC() {
    return [
      G.domStep(
        "Kosaraju passo 1: ordenar por TT decrescente",
        "<p>A primeira DFS já foi feita — os TT estão no enunciado. Kosaraju só precisa " +
        "da ordem decrescente de término, que é a ordem em que os blocos serão atacados " +
        "no grafo transposto.</p>" +
        G.choice(
          "A fila ao lado é <code>e, d, b, a, c, f</code>. Que atributo, e em que ordem, " +
          "produz exatamente essa fila?",
          [
            { text: "TT decrescente", ok: true,
              why: "<p>12 &gt; 10 &gt; 9 &gt; 8 &gt; 4 &gt; 3. É o término que ordena, " +
                "porque é ele que identifica a componente que ninguém alcança.</p>" },
            { text: "TD decrescente",
              why: "<p>Daria <code>e, a, b, d, f, c</code>. Repare na armadilha: e é o máximo " +
                "nos <em>dois</em> atributos, então a primeira raiz sai igual e o erro só " +
                "aparece a partir da segunda. Quem troca TT por TD costuma não perceber.</p>" },
            { text: "TD crescente",
              why: "<p>Daria <code>c, f, d, b, a, e</code> — a ordem de <em>descoberta</em> " +
                "da primeira DFS, praticamente o inverso da que Kosaraju pede.</p>" },
          ],
          { tag: "Escolha e só então confira", kind: "warn" }
        ),
        function (host) {
          EX.Content.chips(host, [
            { text: "e (12)", cls: "yellow" }, { text: "d (10)" }, { text: "b (9)" },
            { text: "a (8)" }, { text: "c (4)" }, { text: "f (3)" },
          ]);
          EX.Content.callout(host, {
            kind: "note",
            title: "Por que TT decrescente",
            html: "<p>O vértice que fecha por último está numa componente que nenhuma outra " +
              "alcança. Começar por ele garante que, no transposto, a busca não vaza para " +
              "fora da componente.</p>",
          });
        }
      ),
      G.svgStep(
        "Kosaraju passo 2: inverter todos os arcos",
        "<p>G<sup>R</sup> tem os mesmos vértices e cada arco virado: d → a, a → b, c → b, " +
        "f → c, b → d, b → e, c → e, d → e e c → f. Circuitos sobrevivem à inversão " +
        "(um circuito invertido continua circuito), então as componentes fortemente " +
        "conexas de G<sup>R</sup> são as mesmas de G — mas as ligações entre blocos " +
        "trocam de sentido, e é isso que confina a busca.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: plain(), edges: redges }, { view: VIEW, directed: true });
        }
      ),
      G.svgStep(
        "Busca 1 em G^R a partir de e: só e",
        "<p>Em G<sup>R</sup>, e perdeu todas as saídas (em G ele só tinha saídas). " +
        "A busca morre no próprio vértice, então a primeira componente é " +
        "<strong>{e}</strong>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: plain({ e: "CFC 1" }), edges: redges }, {
            view: VIEW, directed: true, active: ["e"], focus: true,
          });
        }
      ),
      G.svgStep(
        "Busca 2 a partir de d: o circuito d → a → b",
        "<p>Próximo da lista ainda não visitado: d (TT = 10). Em G<sup>R</sup> temos " +
        "d → a → b → d, um circuito fechado. As duas saídas para fora do circuito — " +
        "d → e e b → e — caem em e, que já foi marcado, então a busca para. " +
        "Segunda componente: <strong>{a, b, d}</strong>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: plain({ d: "CFC 2" }), edges: redges }, {
            view: VIEW, directed: true,
            marked: ["a", "b", "d"], activeEdges: ["r1", "r2", "r5"], focus: true,
          });
        }
      ),
      G.svgStep(
        "Busca 3 a partir de c: o par c ⇄ f",
        "<p>Sobram c (TT = 4) e f (TT = 3). Em G<sup>R</sup> há c → f e f → c: os dois se " +
        "alcançam. As saídas c → b e c → e caem em vértices já marcados. Terceira " +
        "componente: <strong>{c, f}</strong>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: plain({ c: "CFC 3" }), edges: redges }, {
            view: VIEW, directed: true,
            marked: ["c", "f"], activeEdges: ["r4", "r9"], focus: true,
          });
        }
      ),
      G.svgStep(
        "Condensação: como os três blocos se ligam",
        "<p>De volta a G, cada cor é uma componente. Entre blocos os arcos só andam num " +
        "sentido: {e} → {a,b,d} (por e → b e e → d), {a,b,d} → {c,f} (por b → c) e o " +
        "atalho {e} → {c,f} (por e → c). Sem retorno entre blocos — como tem de ser numa " +
        "condensação, que é sempre acíclica.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: plain(null, true), edges: edges }, {
            view: VIEW, directed: true,
            activeEdges: ["e-b", "e-d", "b-c", "e-c"],
          });
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>A floresta veio pronta no enunciado: nada de refazer a DFS — a questão é ler " +
        "intervalos e aplicar Kosaraju sobre os TT dados.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html:
              "<p>(a) Árvore: b→a, d→b, c→f. Retorno: a→d, f→c. " +
              "Cruzamento: b→c, e→b, e→c, e→d. Avanço: nenhum.<br>" +
              "(b) S-conexo e SF-conexo; <strong>não</strong> F-conexo (nada alcança e) — " +
              "é a alternativa <strong>(ii)</strong> do enunciado.<br>" +
              "(c) CFCs: <strong>{e}, {a, b, d}, {c, f}</strong>.</p>",
          });
          G.checklist(host, [
            { text: "classifiquei os 9 arcos da matriz: 3 + 2 + 0 + 4", cls: "ok" },
            { text: "usei o intervalo INTEIRO, não só TD, para separar avanço de cruzamento", cls: "ok" },
            { text: "a ordem de Kosaraju saiu de TT decrescente, não de TD", cls: "ok" },
            { text: "as 3 CFCs cobrem os 6 vértices sem repetir nenhum", cls: "ok" },
            { text: "respondi (b) escolhendo uma das alternativas i/ii/iii, com justificativa", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Quando o enunciado entrega TD/TT/pai, ele está pedindo " +
              "<em>leitura de intervalos</em>, não uma nova busca. Monte a tabela de " +
              "intervalos, classifique com os dois testes (contém ⇒ retorno/avanço; " +
              "disjuntos ⇒ cruzamento) e reaproveite os mesmos TT para Kosaraju.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-01-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 1 · 2023/1",
    title: "DFS dada: classificação, conexidade, Kosaraju",
    type: "computacional",
    tags: ["gr-adjacency-matrix", "gr-dfs-edge-class", "gr-s-conexo", "gr-sf-conexo", "gr-f-conexo", "gr-kosaraju", "gr-scc"],
    hubDesc: "Usar TD/TT/pai dados para classificar arestas e obter CFCs.",
    statement:
      "<p>Foi realizada uma DFS em um dígrafo G. Atributos ao final:</p>" +
      "<pre class='formula'>        a    b    c    d    e    f\nTD      7    6    1    5   11    2\nTT      8    9    4   10   12    3\npai     b    d    ∅    ∅    ∅    c</pre>" +
      "<ol type='a'>" +
      "<li>Classifique cada aresta, sabendo que G tem a matriz de adjacência:</li>" +
      "</ol>" +
      "<pre class='formula'>    a b c d e f\na   0 0 0 1 0 0\nb   1 0 1 0 0 0\nc   0 0 0 0 0 1\nd   0 1 0 0 0 0\ne   0 1 1 1 0 0\nf   0 0 1 0 0 0</pre>" +
      "<ol type='a' start='2'>" +
      "<li>Conexo? Se sim: só S-conexo / SF mas não F / F-conexo.</li>" +
      "<li>CFCs por Kosaraju, passo a passo.</li>" +
      "</ol>" +
      "<p>Arestas: a→d, b→a, b→c, c→f, d→b, e→b, e→c, e→d, f→c. Floresta: c—f; d—b—a; e isolado.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-01-q3",
      label: "1ª avaliação 2023/1 · Q3",
      exam: "p1-23-01",
      item: "q3",
    },
    trace: TRACE,
    parts: [
      { label: "(a) Classificação", build: buildA },
      { label: "(b) Conexidade", build: buildB },
      { label: "(c) Kosaraju", build: buildC },
    ],
  });
})();
