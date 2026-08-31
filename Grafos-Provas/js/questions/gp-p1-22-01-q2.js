/*
 * gp-p1-22-01-q2 — Classificação de arestas na DFS a partir de a.
 * A lista de adjacência manda; o desenho só dá o layout.
 *
 * A resolução revela a classificação de forma PROGRESSIVA: cada passo só
 * pinta as arestas já examinadas e só mostra os tempos já atribuídos, para
 * que o aluno aplique o critério de cor em vez de ler o gabarito colorido.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 480];
  var TRACE = {
    times: { a: [1, 16], b: [2, 15], c: [3, 12], d: [4, 9], e: [5, 8], f: [6, 7], g: [10, 11], h: [13, 14] },
    parent: { a: null, b: "a", c: "b", d: "c", e: "d", f: "e", g: "c", h: "b" },
    edges: {
      tree: ["a→b", "b→c", "c→d", "d→e", "e→f", "c→g", "b→h"],
      back: ["e→c", "h→a"],
      forward: [],
      cross: ["g→d", "g→f", "h→g"],
    },
  };

  var nodes = [
    { id: "h", x: 380, y: 70 },
    { id: "f", x: 180, y: 140 },
    { id: "e", x: 580, y: 140 },
    { id: "d", x: 120, y: 250 },
    { id: "c", x: 640, y: 250 },
    { id: "b", x: 200, y: 370 },
    { id: "a", x: 560, y: 370 },
    { id: "g", x: 380, y: 430 },
  ];

  /* Ordem da lista de adjacência — é ela, e não o desenho, que desempata. */
  var edges = [
    { from: "a", to: "b", id: "a-b", title: "a → b: único sucessor de a na lista" },
    { from: "b", to: "c", id: "b-c", title: "b → c: 1º sucessor de b (a lista diz «c, h»)" },
    { from: "b", to: "h", id: "b-h", title: "b → h: 2º sucessor de b, só examinado quando c fechar" },
    { from: "c", to: "d", id: "c-d", title: "c → d: 1º sucessor de c (a lista diz «d, g»)" },
    { from: "c", to: "g", id: "c-g", title: "c → g: 2º sucessor de c, só examinado quando d fechar" },
    { from: "d", to: "e", id: "d-e", title: "d → e: único sucessor de d" },
    { from: "e", to: "c", id: "e-c", title: "e → c: 1º sucessor de e (a lista diz «c, f»)" },
    { from: "e", to: "f", id: "e-f", title: "e → f: 2º sucessor de e" },
    { from: "g", to: "d", id: "g-d", title: "g → d: 1º sucessor de g (a lista diz «d, f»)" },
    { from: "g", to: "f", id: "g-f", title: "g → f: 2º sucessor de g" },
    { from: "h", to: "a", id: "h-a", title: "h → a: 1º sucessor de h (a lista diz «a, g»)" },
    { from: "h", to: "g", id: "h-g", title: "h → g: 2º sucessor de h" },
  ];

  var CLASS_OF = {
    "a-b": "tree", "b-c": "tree", "b-h": "tree", "c-d": "tree", "c-g": "tree",
    "d-e": "tree", "e-f": "tree",
    "e-c": "back", "h-a": "back",
    "g-d": "cross", "g-f": "cross", "h-g": "cross",
  };
  var CLASS_PT = { tree: "árvore", back: "retorno", forward: "avanço", cross: "cruzamento" };

  /*
   * Arestas com a classe revelada só para os ids já examinados. Sem isto, o
   * kindColors pintaria a resposta inteira já no primeiro desenho.
   */
  function edgesKnown(ids) {
    var set = G.toSet(ids);
    return edges.map(function (e) {
      var c = G.clone(e);
      if (set[e.id]) {
        c.kind = CLASS_OF[e.id];
        c.title = e.title + " — classificada como " + CLASS_PT[CLASS_OF[e.id]];
      }
      return c;
    });
  }

  /*
   * Vértices com os tempos já atribuídos. disc = descobertos (cinza),
   * fin = fechados (pretos). Quem não aparece continua branco.
   */
  function nodesAt(disc, fin) {
    var d = G.toSet(disc);
    var f = G.toSet(fin);
    return nodes.map(function (n) {
      var t = TRACE.times[n.id];
      var c = G.clone(n);
      if (d[n.id]) {
        c.disc = t[0];
        if (TRACE.parent[n.id]) c.pred = TRACE.parent[n.id];
      }
      if (f[n.id]) c.fin = t[1];
      c.title = f[n.id]
        ? "Vértice " + n.id + ": PRETO (fechado), TD=" + t[0] + " TT=" + t[1]
        : d[n.id]
          ? "Vértice " + n.id + ": CINZA (aberto, ainda na pilha) desde TD=" + t[0]
          : "Vértice " + n.id + ": BRANCO (ainda não descoberto)";
      return c;
    });
  }

  function classRows() {
    var rows = [];
    ["tree", "back", "forward", "cross"].forEach(function (k) {
      TRACE.edges[k].forEach(function (e) {
        var parts = e.split("→");
        rows.push({ from: parts[0], to: parts[1], kind: k });
      });
    });
    return rows;
  }

  var ALL_IDS = edges.map(function (e) { return e.id; });
  var ALL_V = ["a", "b", "c", "d", "e", "f", "g", "h"];

  /*
   * Cortes da revelação progressiva. A aresta EM JULGAMENTO nunca entra na
   * lista do próprio passo: ela fica visível (por activeEdges) mas ainda sem
   * `kind`, senão a cor e o tooltip («classificada como cruzamento») entregam
   * a resposta ao lado da caixa que manda prevê-la. A classe entra no desenho
   * do passo seguinte.
   */
  var IDS_ATE_CG = ["a-b", "b-c", "c-d", "d-e", "e-c", "e-f", "c-g"];
  var IDS_ATE_BH = IDS_ATE_CG.concat(["g-d", "g-f", "b-h"]);

  function build() {
    return [
      G.domStep(
        "O critério: é a COR do destino que decide a classe",
        "<p>A DFS pinta cada vértice de <strong>branco</strong> (não descoberto) para " +
        "<strong>cinza</strong> (aberto, ainda na pilha de recursão) e depois <strong>preto</strong> " +
        "(fechado). Ao examinar o arco <code>u → v</code>, a classe depende do estado de " +
        "<code>v</code> <em>naquele instante</em> — não da posição da seta no desenho.</p>" +
        "<p>Antes de percorrer, vale uma conferência de sanidade: são 8 vértices e a raiz é " +
        "única (<code>a</code> alcança todos). Se sair uma única árvore, ela terá exatamente " +
        "<code>8 − 1 = 7</code> arestas de árvore, e as outras 5 dos 12 arcos serão retorno, " +
        "avanço ou cruzamento.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["cor de v ao examinar u → v", "classe", "por quê"],
            rows: [
              [{ html: "<strong>branco</strong>" }, "árvore",
                "v está sendo descoberto por esta aresta; ela entra na floresta DFS"],
              [{ html: "<strong>cinza</strong>" }, "retorno",
                "v está aberto, logo é ancestral de u na pilha — a aresta fecha um ciclo"],
              [{ html: "<strong>preto</strong>, TD(u) &lt; TD(v)" }, "avanço",
                "v é descendente de u já fechado; u foi descoberto antes"],
              [{ html: "<strong>preto</strong>, TD(u) &gt; TD(v)" }, "cruzamento",
                "v está numa subárvore concluída antes de u começar"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Desempate",
            html: "<p>Os sucessores são visitados na ordem em que aparecem na lista: " +
              "<code>b → c, h</code> significa <em>c antes de h</em>. O desenho abaixo é só " +
              "uma reconstrução vetorial do mesmo dígrafo.</p>",
          });
        }
      ),
      G.svgStep(
        "O dígrafo, ainda sem nenhuma classe atribuída",
        "<p>As 12 setas são exatamente os 12 pares da lista. Nada está classificado ainda: " +
        "todas as arestas estão neutras e todos os vértices, brancos.</p>" +
        "<p>Passe o mouse (ou o teclado) por um vértice para acender só a sua vizinhança — " +
        "é assim que se confere se o desenho bate com a lista antes de começar a percorrer.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodesAt([], []), edges: edgesKnown([]) }, {
            view: VIEW, directed: true,
          });
        }
      ),
      G.svgStep(
        "Descida a → b → c → d → e: quatro arestas de árvore",
        "<p>Cada vez que o destino está <strong>branco</strong>, a regra dá <em>árvore</em> e o " +
        "relógio avança. Raiz <code>a</code> em TD 1; único sucessor <code>b</code> em 2; de " +
        "<code>b</code> vai para <code>c</code> (3) porque a lista diz «c, h»; de <code>c</code> " +
        "para <code>d</code> (4) porque a lista diz «d, g»; de <code>d</code> para <code>e</code> (5).</p>" +
        "<p>Os cinco estão <strong>cinzas</strong> e empilhados: <code>a</code> é ancestral de " +
        "todos eles. Guarde isso — é o que vai decidir as duas próximas arestas.</p>",
        VIEW,
        function (svg) {
          G.drawSearch(svg, {
            nodes: nodesAt(["a", "b", "c", "d", "e"], []),
            edges: edgesKnown(["a-b", "b-c", "c-d", "d-e"]),
          }, {
            view: VIEW, directed: true,
            marked: ["a", "b", "c", "d"], active: ["e"],
            activeEdges: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "e → c: o primeiro sucessor de e já tinha sido descoberto",
        "<p>Primeiro sucessor de <code>e</code> é <code>c</code>. E <code>c</code> foi descoberto " +
        "em TD 3 e <strong>ainda não fechou</strong>: está cinza, na pilha <code>a b c d e</code>, " +
        "portanto é ancestral de <code>e</code>.</p>" +
        G.ask(
          "Destino cinza. Que classe a regra dá — e por que aqui não se compara TD?",
          "<p><span class='accent'>Retorno</span>. Cinza quer dizer «aberto na pilha», e todo " +
          "vértice aberto é ancestral de quem está examinando: a aresta fecha o ciclo " +
          "<code>c → d → e → c</code>. A comparação de TD só entra quando o destino está " +
          "<strong>preto</strong>, para separar avanço de cruzamento.</p>",
          { tag: "Preveja a classe", reveal: "Conferir",
            hint: "<p>Percorra a pilha de recursão neste instante: <code>a, b, c, d, e</code>. " +
              "Onde está <code>c</code>?</p>" }
        ),
        VIEW,
        function (svg) {
          G.drawSearch(svg, {
            nodes: nodesAt(["a", "b", "c", "d", "e"], []),
            edges: edgesKnown(["a-b", "b-c", "c-d", "d-e", "e-c"]),
          }, {
            view: VIEW, directed: true,
            active: ["e"], highlight: ["c"],
            activeEdges: [["e", "c"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "e → f é árvore, e a pilha desempilha três vezes",
        "<p>Segundo sucessor de <code>e</code>: <code>f</code>, branco → <em>árvore</em>, TD 6. " +
        "A lista de <code>f</code> é vazia, então <code>f</code> fecha imediatamente em TT 7.</p>" +
        "<p>Volta para <code>e</code>: a lista dele acabou → fecha em 8. Volta para <code>d</code>: " +
        "também acabou → fecha em 9. Agora <code>d</code>, <code>e</code> e <code>f</code> estão " +
        "<strong>pretos</strong>, e é isso que muda a classe das próximas arestas.</p>",
        VIEW,
        function (svg) {
          G.drawSearch(svg, {
            nodes: nodesAt(["a", "b", "c", "d", "e", "f"], ["d", "e", "f"]),
            edges: edgesKnown(["a-b", "b-c", "c-d", "d-e", "e-c", "e-f"]),
          }, {
            view: VIEW, directed: true,
            marked: ["d", "e", "f"], active: ["f"],
            activeEdges: [["e", "f"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Em c sobra g: mais uma aresta de árvore (TD 10)",
        "<p>Com <code>d</code> fechado, a recursão volta a <code>c</code>, que ainda tem o segundo " +
        "sucessor da lista: <code>g</code>. Ele está branco → <em>árvore</em>, descoberto em 10.</p>" +
        "<p>Repare que <code>g</code> nasce numa subárvore <strong>irmã</strong> da de " +
        "<code>d</code>: <code>d</code> já fechou antes de <code>g</code> começar.</p>",
        VIEW,
        function (svg) {
          G.drawSearch(svg, {
            nodes: nodesAt(["a", "b", "c", "d", "e", "f", "g"], ["d", "e", "f"]),
            edges: edgesKnown(["a-b", "b-c", "c-d", "d-e", "e-c", "e-f", "c-g"]),
          }, {
            view: VIEW, directed: true,
            marked: ["c"], active: ["g"],
            activeEdges: [["c", "g"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Em g, os dois sucessores já estão pretos",
        "<p>Os dois sucessores de <code>g</code> já fecharam — <code>d</code> em TT 9 e " +
        "<code>f</code> em TT 7 — então estão <strong>pretos</strong>, e a regra manda comparar " +
        "tempos de descoberta: <code>TD(g) = 10</code>, <code>TD(d) = 4</code>, " +
        "<code>TD(f) = 6</code>.</p>" +
        G.choice(
          "Destino preto e <code>TD(g) = 10 &gt; TD(d) = 4</code>. Que classe recebe " +
          "<code>g → d</code>?",
          [
            { text: "cruzamento", ok: true,
              why: "<p>A origem foi descoberta <em>depois</em> do destino: <code>d</code> já " +
                "havia fechado quando <code>g</code> nasceu, logo <code>d</code> não pode ser " +
                "descendente de <code>g</code>. Vale o mesmo para <code>g → f</code>, com " +
                "<code>TD(f) = 6 &lt; 10</code>.</p>" },
            { text: "avanço",
              why: "<p>Avanço exigiria <code>TD(origem) &lt; TD(destino)</code> — o destino " +
                "sendo descendente já fechado. Aqui é o contrário. É o erro mais comum da " +
                "questão: avanço e cruzamento têm o mesmo destino preto, e só a ordem dos TD " +
                "os separa.</p>" },
            { text: "retorno",
              why: "<p>Retorno é destino <strong>cinza</strong>. <code>d</code> está preto: " +
                "fechou em TT 9, antes de <code>g</code> ser descoberto em TD 10.</p>" },
            { text: "árvore",
              why: "<p>Árvore só quando o destino está <strong>branco</strong>. " +
                "<code>d</code> já tinha sido descoberto lá atrás, em TD 4.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ) +
        "<p>Decididas as duas, a lista de <code>g</code> se esgota e ele fecha em TT 11; " +
        "<code>c</code> também se esgota e fecha em 12 — é o desenho do próximo passo.</p>",
        VIEW,
        function (svg) {
          /*
           * g e c ainda estão CINZAS neste instante: g está examinando a
           * própria lista, e c espera por ele. Só d, e e f já fecharam — e é
           * essa cor, e não a posição no desenho, que a pergunta usa.
           * g-d e g-f entram sem `kind`: visíveis, ainda não classificadas.
           */
          G.drawSearch(svg, {
            nodes: nodesAt(["a", "b", "c", "d", "e", "f", "g"], ["d", "e", "f"]),
            edges: edgesKnown(IDS_ATE_CG),
          }, {
            view: VIEW, directed: true,
            active: ["g"], marked: ["d", "f"],
            activeEdges: [["g", "d"], ["g", "f"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Em b sobra h: a última aresta de árvore (TD 13)",
        "<p>Fechado <code>c</code>, a recursão volta a <code>b</code>, cujo segundo sucessor é " +
        "<code>h</code> — branco → <em>árvore</em>, TD 13.</p>" +
        "<p>Esta é a sétima aresta de árvore. Como previsto no primeiro passo, " +
        "<code>7 = n − 1</code>: a floresta DFS é uma única árvore enraizada em <code>a</code>.</p>" +
        G.changed([
          "<code>g → d</code> e <code>g → f</code> aparecem coloridas: são as duas de " +
          "cruzamento decididas no passo anterior",
          "<code>c</code> e <code>g</code> ficaram pretos (TT 12 e 11)",
        ]),
        VIEW,
        function (svg) {
          G.drawSearch(svg, {
            nodes: nodesAt(ALL_V, ["c", "d", "e", "f", "g"]),
            edges: edgesKnown(IDS_ATE_BH),
          }, {
            view: VIEW, directed: true,
            marked: ["b"], active: ["h"],
            activeEdges: [["b", "h"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "As duas últimas arestas saem de h",
        "<p><code>h → a</code> e <code>h → g</code> separam justamente os casos que mais se " +
        "confundem. Antes de decidir, olhe só a <strong>cor</strong> de cada destino neste " +
        "instante: <code>a</code> é a raiz e a busca ainda não terminou; <code>g</code> já " +
        "fechou, em TT 11.</p>" +
        G.ask(
          "Classifique as duas antes de abrir.",
          "<p><code>h → a</code>: a raiz só fecha em 16, então no instante da checagem ela está " +
          "<strong>cinza</strong> ⇒ <span class='accent'>retorno</span>, por mais «longe» que " +
          "<code>a</code> pareça estar no desenho.<br>" +
          "<code>h → g</code>: <code>g</code> está <strong>preto</strong> e " +
          "<code>TD(h) = 13 &gt; TD(g) = 10</code> ⇒ <span class='accent'>cruzamento</span>.</p>",
          { tag: "Preveja as duas", reveal: "Conferir",
            hint: "<p>Pergunte primeiro a <em>cor</em> do destino; só se ela for preta é que " +
              "vale comparar os TD.</p>" }
        ),
        VIEW,
        function (svg) {
          /*
           * h-a e h-g ficam FORA de edgesKnown: são as duas em julgamento.
           * activeEdges as mantém acesas, mas sem cor de classe e sem o
           * tooltip «classificada como…» — que é literalmente a resposta da
           * caixa acima. Elas ganham cor no passo de fechamento.
           */
          G.drawSearch(svg, {
            nodes: nodesAt(ALL_V, ["c", "d", "e", "f", "g"]),
            edges: edgesKnown(IDS_ATE_BH),
          }, {
            view: VIEW, directed: true,
            active: ["h"], highlight: ["a"], marked: ["g"],
            activeEdges: [["h", "a"], ["h", "g"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Fechamento: h em 14, b em 15, a em 16",
        "<p>Esgotadas as listas, a pilha se esvazia: <code>h</code> fecha em 14, <code>b</code> " +
        "em 15 e a raiz <code>a</code> em 16. O relógio foi de 1 a 16 sem furos — " +
        "<code>2n = 16</code> eventos para <code>n = 8</code> vértices.</p>" +
        "<p>Agora todo o grafo aparece colorido pela classe, com a legenda dentro do desenho — " +
        "inclusive <code>h → a</code> (retorno) e <code>h → g</code> (cruzamento), as duas que " +
        "o passo anterior deixou em julgamento. " +
        "Nenhuma aresta ficou de avanço — o que é esperado: avanço exige um atalho para um " +
        "descendente já fechado, e nenhum arco desta lista faz isso.</p>",
        VIEW,
        function (svg) {
          G.drawSearch(svg, {
            nodes: nodesAt(ALL_V, ALL_V),
            edges: edgesKnown(ALL_IDS),
          }, {
            view: VIEW, directed: true,
            marked: ALL_V,
          });
          G.svgLegend(svg, [
            { kind: "tree", label: "árvore (7)" },
            { kind: "back", label: "retorno (2)" },
            { kind: "cross", label: "cruzamento (3)" },
          ], { corner: "top-left" });
        }
      ),
      G.domStep(
        "Tabela de classificação e intervalos",
        "<p>Confira dois invariantes antes de entregar: os 12 arcos aparecem exatamente uma vez, " +
        "e os intervalos <code>[TD, TT]</code> estão <strong>aninhados ou disjuntos</strong> — " +
        "nunca parcialmente sobrepostos.</p>",
        function (host) {
          G.legend(host, [
            { kind: "tree", label: "árvore (destino branco)" },
            { kind: "back", label: "retorno (destino cinza)" },
            { kind: "forward", label: "avanço (preto, TD origem menor)" },
            { kind: "cross", label: "cruzamento (preto, TD origem maior)" },
          ], { title: "Cores por classe" });
          G.classifiedEdges(host, classRows());
          EX.Content.table(host, {
            headers: ["v", "[TD, TT]", "pai", "fecha porque"],
            rows: [
              ["a", "[1, 16]", "—", "raiz; lista esgotada depois de b"],
              ["b", "[2, 15]", "a", "lista «c, h» esgotada"],
              ["c", "[3, 12]", "b", "lista «d, g» esgotada"],
              ["d", "[4, 9]", "c", "único sucessor e já fechou"],
              ["e", "[5, 8]", "d", "lista «c, f» esgotada"],
              ["f", "[6, 7]", "e", "sem sucessores"],
              ["g", "[10, 11]", "c", "d e f já eram pretos"],
              ["h", "[13, 14]", "b", "a era cinza e g era preto"],
            ],
          });
        }
      ),
      G.domStep(
        "Armadilhas que trocam a classe da aresta",
        "<p>Os quatro erros abaixo respondem por quase todas as classificações erradas nesta " +
        "questão. Todos vêm de olhar o desenho em vez de olhar a cor e o tempo.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 1 — chamar h → a de cruzamento",
            html: "<p>Visualmente <code>h</code> e <code>a</code> parecem estar «em lados " +
              "diferentes». Mas <code>a</code> é a raiz: fica <strong>cinza do TD 1 até o TT 16</strong>, " +
              "ou seja, durante a busca inteira. Toda aresta que aponta para a raiz nessa DFS é " +
              "<strong>de retorno</strong>.</p>",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 2 — chamar g → d de avanço",
            html: "<p>Avanço e cruzamento têm o mesmo destino preto; o que os separa é a ordem " +
              "dos TD. Aqui <code>TD(g) = 10</code> e <code>TD(d) = 4</code>: a origem foi " +
              "descoberta <em>depois</em>, então <code>d</code> não pode ser descendente de " +
              "<code>g</code>. É <strong>cruzamento</strong>. Avanço exigiria " +
              "<code>TD(origem) &lt; TD(destino)</code>.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro 3 — seguir a ordem do desenho",
            html: "<p>Se em <code>b</code> você visitar <code>h</code> antes de <code>c</code>, " +
              "todos os tempos mudam e a classificação inteira muda junto. A ordem canônica é " +
              "a da <strong>lista de adjacência</strong>: «c, h», «d, g», «c, f», «d, f», «a, g».</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro 4 — usar as quatro classes em grafo não dirigido",
            html: "<p>Avanço e cruzamento <strong>só existem em dígrafos</strong>. Numa DFS sobre " +
              "grafo não dirigido, toda aresta é de árvore ou de retorno. Confira sempre se o " +
              "enunciado dá setas antes de escrever «cruzamento».</p>",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Doze arcos, sete de árvore (uma única árvore com raiz <code>a</code>), dois de " +
        "retorno, três de cruzamento e nenhum de avanço.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html:
              "<p><strong>Árvore (7):</strong> a→b, b→c, c→d, d→e, e→f, c→g, b→h.<br>" +
              "<strong>Retorno (2):</strong> e→c, h→a.<br>" +
              "<strong>Avanço (0):</strong> nenhuma.<br>" +
              "<strong>Cruzamento (3):</strong> g→d, g→f, h→g.</p>",
          });
          G.checklist(host, [
            { text: "raiz fixa em a, sucessores na ordem da LISTA e não do desenho", cls: "ok" },
            { text: "12 arcos classificados: 7 + 2 + 0 + 3 = 12", cls: "ok" },
            { text: "arestas de árvore = n − 1 = 7, logo uma única árvore", cls: "ok" },
            { text: "relógio de 1 a 16 sem furo, intervalos aninhados ou disjuntos", cls: "ok" },
            { text: "classe decidida pela COR do destino; TD só no caso preto", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html:
              "<p>Monte a mesma folha de rascunho sempre:</p>" +
              "<pre class='formula'>v : [TD, TT] , pai</pre>" +
              "<p>Percorra com o dedo na <strong>lista</strong>, escreva o TD ao empilhar e o TT " +
              "ao desempilhar, e classifique cada arco no instante em que ele é examinado — " +
              "branco/cinza/preto primeiro, comparação de TD só no caso preto. No fim, valide " +
              "com <code>#árvore = n − (número de raízes)</code> e com o relógio indo de 1 a " +
              "<code>2n</code> sem furos.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-01-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 1 · 2022/1",
    title: "DFS a partir de a: classificação de arestas",
    type: "computacional",
    tags: ["gr-dfs", "gr-dfs-edge-class", "gr-adjacency-list"],
    hubDesc: "Classificar árvore, retorno, avanço e cruzamento com a ordem da lista.",
    statement:
      "<p>Determine a classificação de cada aresta do seguinte grafo considerando uma busca em profundidade iniciada a partir do vértice <strong>a</strong> e observando a estrutura de adjacência representada ao lado.</p>" +
      "<p><code>V = {a, b, c, d, e, f, g, h}</code></p>" +
      "<pre class='formula'>a → b\nb → c, h\nc → d, g\nd → e\ne → c, f\nf → —\ng → d, f\nh → a, g</pre>" +
      "<p>A lista é a ordem canônica dos sucessores. O desenho circular ilustra o mesmo dígrafo; a DFS segue a lista, não a ordem visual das setas.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-01-q2",
      label: "1ª avaliação 2022/1 · Q2",
      exam: "p1-22-01",
      item: "q2",
    },
    trace: TRACE,
    parts: [{ label: "Resolução", build: build }],
  });
})();
