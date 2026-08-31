/*
 * gp-p1-22-02-q2 — DFS lex, conectividade e Kosaraju.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [800, 420];
  var TRACE = {
    times: { a: [1, 8], b: [2, 7], d: [3, 6], c: [4, 5], e: [9, 10], f: [11, 12] },
    parent: { a: null, b: "a", d: "b", c: "d", e: null, f: null },
    edges: {
      tree: ["a→b", "b→d", "d→c"],
      back: ["c→b"],
      forward: ["a→d"],
      cross: ["e→b", "e→d", "f→a", "f→e"],
    },
    kosaraju: {
      ttDesc: ["f", "e", "a", "b", "d", "c"],
      scc: [["f"], ["e"], ["a"], ["b", "c", "d"]],
    },
  };

  // Coordenadas FIXAS nas três abas: só mudam cor, anotação e quais arcos aparecem.
  var NODES = [
    { id: "f", x: 80, y: 210 },
    { id: "e", x: 260, y: 90 },
    { id: "a", x: 260, y: 330 },
    { id: "d", x: 480, y: 90 },
    { id: "b", x: 480, y: 330 },
    { id: "c", x: 720, y: 210 },
  ];
  var TITLES = {
    f: "f — grau de entrada 0: nenhum arco chega em f",
    e: "e — sai para b e d; nenhum arco de {a,b,c,d} chega em e",
    a: "a — 1ª raiz da DFS lex (menor rótulo entre os brancos)",
    b: "b — pertence ao ciclo b → d → c → b",
    d: "d — pertence ao ciclo b → d → c → b",
    c: "c — pertence ao ciclo b → d → c → b",
  };

  var EDGES_RAW = [
    { from: "f", to: "e", id: "f-e", title: "f → e — cruzamento: e já preto, TD(e)=9 < TD(f)=11" },
    { from: "f", to: "a", id: "f-a", title: "f → a — cruzamento: a já preto, TD(a)=1 < TD(f)=11" },
    { from: "e", to: "d", id: "e-d", title: "e → d — cruzamento: d já preto e fora da subárvore de e" },
    { from: "e", to: "b", id: "e-b", title: "e → b — cruzamento: b já preto e fora da subárvore de e" },
    { from: "a", to: "d", id: "a-d", title: "a → d — avanço: d preto, mas descendente de a (TD 1 < 3)" },
    { from: "a", to: "b", id: "a-b", title: "a → b — árvore: b estava branco quando a o alcançou" },
    { from: "b", to: "d", id: "b-d", title: "b → d — árvore: d estava branco" },
    { from: "d", to: "c", id: "d-c", title: "d → c — árvore: c estava branco" },
    { from: "c", to: "b", id: "c-b", title: "c → b — retorno: b estava cinza (ainda aberto na pilha)" },
  ];
  var KINDS = {
    "a-b": "tree", "b-d": "tree", "d-c": "tree",
    "c-b": "back", "a-d": "forward",
    "e-b": "cross", "e-d": "cross", "f-a": "cross", "f-e": "cross",
  };

  // Arcos de G_R (Kosaraju, 2ª passada). Mesmas posições, sentido invertido.
  var GR_EDGES = EDGES_RAW.map(function (e) {
    return {
      from: e.to, to: e.from, id: "r-" + e.id,
      title: e.to + " → " + e.from + " em G_R (o arco original era " + e.from + " → " + e.to + ")",
    };
  });

  function nodesAt(state) {
    state = state || {};
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = TITLES[n.id];
      var s = state[n.id];
      if (!s) return c;
      if (s.d != null) c.disc = s.d;
      if (s.f != null) c.fin = s.f;
      if (s.pred) c.pred = s.pred;
      if (s.note) c.note = s.note;
      return c;
    });
  }

  // Arcos classificados (aba a). O rótulo só aparece na aresta em discussão.
  function classified(labels) {
    labels = labels || {};
    return EDGES_RAW.map(function (e) {
      var c = G.clone(e);
      c.kind = KINDS[e.id];
      if (labels[e.id] != null) c.label = labels[e.id];
      return c;
    });
  }

  // Arcos sem classe (abas b e c): a cor não deve sugerir a DFS da aba a.
  function plain(list, labels) {
    labels = labels || {};
    return list.map(function (e) {
      var c = G.clone(e);
      if (labels[e.id] != null) c.label = labels[e.id];
      return c;
    });
  }

  var TREE3 = ["a-b", "b-d", "d-c"];

  function buildA() {
    return [
      G.domStep(
        "A ordem lex é o que torna a resposta única",
        "<p>Sem a regra de desempate, a DFS teria várias saídas válidas. O enunciado fixa duas escolhas: a " +
        "<strong>raiz</strong> é sempre o menor rótulo ainda branco, e os <strong>sucessores</strong> são " +
        "visitados em ordem alfabética. Escrever as listas ordenadas antes de começar evita quase todo erro " +
        "de trajeto.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "sucessores em ordem lex", "1º a ser tentado"],
            rows: [
              ["a", "b, d", "b"],
              ["b", "d", "d"],
              ["c", "b", "b"],
              ["d", "c", "c"],
              ["e", "b, d", "b"],
              ["f", "a, e", "a"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Ordem das raízes",
            html: "Brancos em ordem lex: <code>a</code>, depois <code>b…f</code> conforme sobrarem. " +
              "A 1ª raiz é <code>a</code>.",
          });
        }
      ),
      G.domStep(
        "A regra de classificação, antes de andar",
        "<p>Toda aresta <code>u → v</code> é classificada pela <span class='accent'>cor de v</span> no instante " +
        "em que <code>u</code> a examina. Só o caso «v preto» exige comparar tempos: se <code>TD(u) &lt; TD(v)</code>, " +
        "<code>v</code> é descendente de <code>u</code> (avanço); se <code>TD(u) &gt; TD(v)</code>, <code>v</code> " +
        "está numa subárvore já fechada (cruzamento).</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["cor de v", "condição extra", "classe"],
            rows: [
              ["branco", "—", { html: "<strong>árvore</strong>" }],
              ["cinza (aberto)", "v é ancestral de u", { html: "<strong>retorno</strong>" }],
              ["preto", { html: "<code>TD(u) &lt; TD(v)</code>" }, { html: "<strong>avanço</strong>" }],
              ["preto", { html: "<code>TD(u) &gt; TD(v)</code>" }, { html: "<strong>cruzamento</strong>" }],
            ],
          });
          G.legend(host, [
            { kind: "tree", label: "árvore" },
            { kind: "back", label: "retorno" },
            { kind: "forward", label: "avanço" },
            { kind: "cross", label: "cruzamento" },
          ], { title: "Cores das classes" });
        }
      ),
      G.svgStep(
        "Descida a → b → d → c",
        "<p>Da raiz <code>a</code>, o primeiro sucessor lex é <code>b</code> (branco) → aresta de árvore. " +
        "De <code>b</code> só sai <code>d</code>; de <code>d</code> só sai <code>c</code>. Cada vértice recebe " +
        "seu <code>TD</code> ao ficar cinza, então a descida numera 1, 2, 3, 4 sem nenhuma decisão pendente.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({
              a: { d: 1, note: "cinza" },
              b: { d: 2, pred: "a", note: "cinza" },
              d: { d: 3, pred: "b", note: "cinza" },
              c: { d: 4, pred: "d", note: "cinza" },
            }),
            edges: classified({ "a-b": "árvore", "b-d": "árvore", "d-c": "árvore" }),
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["c"], highlight: ["a", "b", "d"],
            shown: TREE3, activeEdges: TREE3,
          });
        }
      ),
      G.svgStep(
        "c → b encontra cinza: aresta de retorno",
        "<p><code>c</code> examina seu único sucessor, <code>b</code>. Ele não está branco nem preto: está " +
        "<strong>cinza</strong>, ou seja, aberto na pilha e ancestral de <code>c</code>. Isso é a definição de " +
        "aresta de <span class='accent'>retorno</span> — e é a prova visual de que <code>b → d → c → b</code> " +
        "é um ciclo dirigido, fato que a aba (c) vai reaproveitar.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({
              a: { d: 1, note: "cinza" },
              b: { d: 2, pred: "a", note: "cinza · ancestral" },
              d: { d: 3, pred: "b", note: "cinza" },
              c: { d: 4, pred: "d", note: "cinza" },
            }),
            edges: classified({ "c-b": "retorno" }),
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["c"], highlight: ["a", "b", "d"],
            shown: TREE3.concat(["c-b"]), activeEdges: ["c-b"],
          });
        }
      ),
      G.svgStep(
        "Fechamento em cadeia: TT de c, d e b",
        "<p>Uma aresta de retorno não abre nada novo, então <code>c</code> esgota a lista e fecha com " +
        "<code>TT=5</code>. O fechamento sobe pela pilha: <code>d</code> (6) e <code>b</code> (7) também já " +
        "tinham um único sucessor. <code>a</code> continua cinza porque ainda lhe resta o sucessor <code>d</code>.</p>" +
        G.choice(
          "<code>a</code> vai agora examinar <code>d</code>, que já está <strong>preto</strong>. Que classe recebe <code>a → d</code>?",
          [
            { text: "Avanço", ok: true,
              why: "<p><code>TD(a)=1 &lt; TD(d)=3</code>: <code>d</code> foi descoberto <em>depois</em> de " +
                "<code>a</code> abrir e fechou antes de <code>a</code> fechar, logo está na subárvore de " +
                "<code>a</code>. Descendente ⇒ avanço.</p>" },
            { text: "Cruzamento",
              why: "<p>É a troca mais cara desta questão. «Preto» não decide nada: avanço e cruzamento chegam " +
                "os dois a vértice preto. Só o <code>TD</code> separa — e aqui <code>TD(a) &lt; TD(d)</code>. " +
                "Compare com <code>e → d</code>, que virá com <code>TD(e)=9 &gt; TD(d)=3</code>: essa sim é cruzamento.</p>" },
            { text: "Retorno",
              why: "<p>Retorno exige <code>d</code> <strong>cinza</strong> (aberto na pilha, ancestral de " +
                "<code>a</code>). <code>d</code> já fechou em <code>TT=6</code>.</p>" },
            { text: "Árvore",
              why: "<p>Árvore exige <code>d</code> branco. Ele foi descoberto lá atrás, por <code>b</code>.</p>" },
          ],
          { tag: "Preveja a classe" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({
              a: { d: 1, note: "cinza" },
              b: { d: 2, f: 7, pred: "a", note: "preto" },
              d: { d: 3, f: 6, pred: "b", note: "preto" },
              c: { d: 4, f: 5, pred: "d", note: "preto" },
            }),
            edges: classified(),
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["a"], marked: ["b", "c", "d"],
            shown: TREE3.concat(["c-b"]),
          });
        }
      ),
      G.svgStep(
        "a → d é avanço, não cruzamento",
        "<p>De volta a <code>a</code>, o segundo sucessor lex é <code>d</code>, agora <strong>preto</strong>. " +
        "Aplique a regra: <code>TD(a)=1 &lt; TD(d)=3</code>, logo <code>d</code> foi descoberto <em>dentro</em> da " +
        "subárvore de <code>a</code> — é descendente, e a aresta é de <span class='accent'>avanço</span>. " +
        "Sem sucessores restantes, <code>a</code> fecha com <code>TT=8</code>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({
              a: { d: 1, f: 8, note: "preto" },
              b: { d: 2, f: 7, pred: "a", note: "preto" },
              d: { d: 3, f: 6, pred: "b", note: "preto" },
              c: { d: 4, f: 5, pred: "d", note: "preto" },
            }),
            edges: classified({ "a-d": "avanço" }),
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["a"], marked: ["b", "c", "d"],
            shown: TREE3.concat(["c-b", "a-d"]), activeEdges: ["a-d"],
          });
        }
      ),
      G.svgStep(
        "Nova raiz e: dois cruzamentos",
        "<p>Restam <code>e</code> e <code>f</code> brancos; a ordem lex escolhe <code>e</code>, que abre em " +
        "<code>TD=9</code>. Seus dois sucessores, <code>b</code> e <code>d</code>, já são pretos com " +
        "<code>TD</code> menor — e não são descendentes de <code>e</code>, pois foram fechados antes de ele " +
        "existir. Logo <span class='accent'>cruzamento</span> nos dois casos, e <code>e</code> fecha em 10.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({
              a: { d: 1, f: 8, note: "preto" },
              b: { d: 2, f: 7, pred: "a", note: "preto" },
              d: { d: 3, f: 6, pred: "b", note: "preto" },
              c: { d: 4, f: 5, pred: "d", note: "preto" },
              e: { d: 9, f: 10, note: "preto" },
            }),
            edges: classified({ "e-b": "cruzamento", "e-d": "cruzamento" }),
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["e"], marked: ["a", "b", "c", "d"],
            shown: TREE3.concat(["c-b", "a-d", "e-b", "e-d"]),
            activeEdges: ["e-b", "e-d"],
          });
        }
      ),
      G.svgStep(
        "Última raiz f: fecha em 12 e alcança todo mundo",
        "<p><code>f</code> é o único branco restante: abre em 11 e encontra <code>a</code> e <code>e</code> " +
        "pretos, ambos com <code>TD</code> menor — mais dois cruzamentos. Guarde o resultado colateral: " +
        "<code>f</code> tem o maior <code>TT</code> da floresta (12) e nenhum arco chega nele. As duas coisas " +
        "voltam nas abas (b) e (c).</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({
              a: { d: 1, f: 8, note: "preto" },
              b: { d: 2, f: 7, pred: "a", note: "preto" },
              d: { d: 3, f: 6, pred: "b", note: "preto" },
              c: { d: 4, f: 5, pred: "d", note: "preto" },
              e: { d: 9, f: 10, note: "preto" },
              f: { d: 11, f: 12, note: "preto" },
            }),
            edges: classified({ "f-a": "cruzamento", "f-e": "cruzamento" }),
          }, {
            view: VIEW, directed: true,
            active: ["f"], marked: ["a", "b", "c", "d", "e"],
            activeEdges: ["f-a", "f-e"],
          });
        }
      ),
      G.domStep(
        "Resposta de (a): os seis intervalos",
        "<p>Cada intervalo <code>[TD, TT]</code> é o tempo de vida do vértice. Confira a consistência: os " +
        "intervalos ou são disjuntos ou estão encaixados — nunca se cruzam pela metade.</p>" +
        G.ask(
          "Existe uma conferência de 5 segundos que pega quase todo erro de numeração. Qual?",
          "<p>O relógio tem de gastar <strong>todos</strong> os inteiros de 1 a <code>2|V| = 12</code>, cada um " +
          "uma única vez: cada vértice consome exatamente dois tiques (um ao ficar cinza, um ao ficar preto). " +
          "Se sobrar, faltar ou repetir número, a DFS está errada — e o maior <code>TT</code> tem de ser " +
          "<code>2|V|</code>, aqui <code>TT(f)=12</code>.</p>",
          { tag: "Autoverificação", reveal: "Ver a conferência",
            hint: "<p>Quantos tiques cada vértice consome, e quantos vértices há?</p>" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "[TD, TT]", "π(v)", "papel"],
            rows: [
              ["a", "[1, 8]", "—", "raiz da 1ª árvore"],
              ["b", "[2, 7]", "a", "filho de a"],
              ["d", "[3, 6]", "b", "filho de b"],
              ["c", "[4, 5]", "d", "folha"],
              ["e", "[9, 10]", "—", "raiz da 2ª árvore"],
              ["f", "[11, 12]", "—", "raiz da 3ª árvore"],
            ],
          });
          G.classifiedEdges(host, [
            { from: "a", to: "b", kind: "árvore" },
            { from: "b", to: "d", kind: "árvore" },
            { from: "d", to: "c", kind: "árvore" },
            { from: "c", to: "b", kind: "retorno" },
            { from: "a", to: "d", kind: "avanço" },
            { from: "e", to: "b", kind: "cruzamento" },
            { from: "e", to: "d", kind: "cruzamento" },
            { from: "f", to: "a", kind: "cruzamento" },
            { from: "f", to: "e", kind: "cruzamento" },
          ]);
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha: avanço × cruzamento",
            html: "As duas classes chegam a vértice <strong>preto</strong> e são trocadas o tempo todo. " +
              "O desempate é só o <code>TD</code>: <code>a → d</code> tem <code>TD(a)=1 &lt; TD(d)=3</code> ⇒ " +
              "avanço; <code>e → d</code> tem <code>TD(e)=9 &gt; TD(d)=3</code> ⇒ cruzamento. Mesma ponta " +
              "<code>d</code>, classes diferentes.",
          });
        }
      ),
    ];
  }

  function buildB() {
    return [
      G.domStep(
        "Três perguntas distintas, não três graus da mesma",
        "<p>O item (b) mistura três definições que só coincidem em grafos simétricos. Fixe o critério de cada " +
        "uma antes de olhar o desenho: elas se testam com objetos diferentes (grafo subjacente, pares " +
        "ordenados, pares não ordenados).</p>" +
        G.choice("Num dígrafo, a pergunta «<code>G</code> é conexo?» se decide olhando o quê?", [
          { text: "O grafo <strong>subjacente</strong>, apagando as setas", ok: true,
            why: "<p>Conexo, sem qualificação, é propriedade do grafo não dirigido por baixo. Por isso o " +
              "enunciado ainda pergunta <em>qual tipo</em> de conexidade depois: as setas entram só aí.</p>" },
          { text: "Se todo par ordenado tem caminho nos dois sentidos",
            why: "<p>Isso é <strong>F-conexo</strong>, o nível mais forte. Respondê-lo aqui («não é conexo, " +
              "porque ninguém chega em <code>f</code>») derruba o item inteiro — e ainda contradiz a própria " +
              "estrutura da questão, que só pede o tipo <em>caso</em> G seja conexo.</p>" },
          { text: "Se todo par tem caminho em pelo menos um sentido",
            why: "<p>Isso é <strong>SF-conexo</strong> (semifortemente conexo), o nível intermediário — o que " +
              "o subitem (ii) pergunta, não o que «conexo» significa.</p>" },
        ]),
        function (host) {
          EX.Content.table(host, {
            headers: ["Tipo", "Critério", "O que testar"],
            rows: [
              ["S-conexo", "grafo subjacente é conexo", "esquecer as setas"],
              ["SF-conexo", { html: "para todo par <code>{u,v}</code>: <code>u→v</code> <em>ou</em> <code>v→u</code>" }, "achar um par incomparável"],
              ["F-conexo", { html: "para todo par ordenado: <code>u→v</code> <em>e</em> <code>v→u</code>" }, "achar um vértice inalcançável"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Hierarquia",
            html: "F-conexo ⇒ SF-conexo ⇒ S-conexo. Basta derrubar o nível mais forte e subir testando.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Cuidado com a recíproca",
            html: "A cadeia vale só nesse sentido. S-conexo <strong>não</strong> implica SF-conexo, e " +
              "SF-conexo <strong>não</strong> implica F-conexo — este grafo é justamente um caso em que os " +
              "dois passos de volta falham.",
          });
        }
      ),
      G.svgStep(
        "S-conexo: uma árvore geradora do subjacente",
        "<p>Apague mentalmente as setas. Os cinco arcos em destaque — <code>f–e, e–d, d–c, c–b, a–b</code> — " +
        "formam uma árvore geradora: 6 vértices ligados por 5 arestas, sem ciclo. Existir uma árvore geradora " +
        "é exatamente a definição de conexo, então <code>G</code> é <strong>S-conexo</strong>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodesAt({}), edges: plain(EDGES_RAW) }, {
            view: VIEW,
            marked: ["a", "b", "c", "d", "e", "f"],
            activeEdges: ["f-e", "e-d", "d-c", "c-b", "a-b"],
          });
        }
      ),
      G.svgStep(
        "F-conexo cai em f: grau de entrada 0",
        "<p>Nenhum arco chega em <code>f</code> — os dois arcos que o tocam <em>saem</em> dele. Então nenhum " +
        "vértice alcança <code>f</code>, e o par ordenado <code>(a, f)</code> já viola a exigência de ida " +
        "<em>e</em> volta. <code>G</code> <strong>não é F-conexo</strong>, e um só contraexemplo basta.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({ f: { note: "entrada 0" } }),
            edges: plain(EDGES_RAW),
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["f"], activeEdges: ["f-a", "f-e"],
          });
        }
      ),
      G.svgStep(
        "SF-conexo cai no par {a, e}",
        "<p>Agora o teste é mais fraco: bastaria uma das direções. Siga o que <code>a</code> alcança " +
        "(<code>b, d, c</code>) e o que <code>e</code> alcança (<code>b, d, c</code>). Os dois caem no mesmo " +
        "bloco e nenhum deles entra no outro: <code>a ↛ e</code> e <code>e ↛ a</code>. O par " +
        "<code>{a, e}</code> é <span class='accent'>incomparável</span> ⇒ não é SF-conexo.</p>" +
        G.ask(
          "Negar SF-conexo exige <em>exibir</em> um par incomparável. Quantos pares assim existem neste grafo?",
          "<p>Exatamente <strong>um</strong>: <code>{a, e}</code>. Todo outro par tem pelo menos um sentido — " +
          "<code>f</code> alcança os cinco demais, e <code>a</code>, <code>e</code>, <code>b</code>, " +
          "<code>c</code>, <code>d</code> todos alcançam o bloco <code>{b,c,d}</code>. Por isso não adianta " +
          "procurar «o par mais óbvio»: só esse serve como justificativa.</p>",
          { tag: "Preveja", reveal: "Conferir",
            hint: "<p>Quem <strong>não</strong> é alcançado por <code>a</code> nem alcança <code>a</code>? " +
              "Comece pelos vértices fora do bloco <code>{b,c,d}</code>.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({
              a: { note: "alcança b,c,d" },
              e: { note: "alcança b,c,d" },
            }),
            edges: plain(EDGES_RAW),
          }, {
            view: VIEW, directed: true, focus: true,
            highlight: ["a", "e"], marked: ["b", "c", "d"],
          });
        }
      ),
      G.domStep(
        "Resposta de (b) e o erro de leitura",
        "<p>Com os três testes feitos, sobra exatamente o nível mais fraco.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "alcança (caminho ≥ 1 arco)", "é alcançado por"],
            rows: [
              ["a", "b, c, d", "f"],
              ["b", "b, c, d", "a, b, c, d, e, f"],
              ["c", "b, c, d", "a, b, c, d, e, f"],
              ["d", "b, c, d", "a, b, c, d, e, f"],
              ["e", "b, c, d", "f"],
              ["f", "a, b, c, d, e", "ninguém"],
            ],
            activeRow: 5,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Por que b, c e d aparecem na própria linha",
            html: "Aqui «alcança» é por caminho de <strong>pelo menos um arco</strong>. Um vértice só aparece " +
              "na própria linha quando está num ciclo — e é exatamente isso que <code>b</code>, <code>c</code> " +
              "e <code>d</code> mostram. <code>a</code>, <code>e</code> e <code>f</code> não voltam para si " +
              "mesmos, então cada um forma uma CFC unitária no item (c).",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<p><code>G</code> é <strong>S-conexo</strong>; <strong>não</strong> é SF-conexo (par " +
              "<code>{a,e}</code>); <strong>não</strong> é F-conexo (<code>f</code> não é alcançável).</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha",
            html: "«G é conexo?» num dirigido pergunta pelo <strong>subjacente</strong>. Responder «não, porque " +
              "f não recebe arestas» confunde S-conexo com F-conexo e perde o item inteiro. E para negar " +
              "SF-conexo é preciso exibir <em>o par</em>, não só dizer que faltam arcos.",
          });
        }
      ),
    ];
  }

  function buildC() {
    return [
      G.domStep(
        "Passo 1 de Kosaraju: ordenar por TT decrescente",
        "<p>A ordem vem pronta da aba (a) — Kosaraju não pede uma DFS nova em <code>G</code>. O maior " +
        "<code>TT</code> pertence a um vértice cuja componente é <span class='accent'>fonte</span> na " +
        "condensação; começar por ele em <code>G<sub>R</sub></code> garante que a busca não escape da " +
        "componente.</p>" +
        G.choice("Qual vértice é a primeira raiz da busca em <code>G<sub>R</sub></code>?", [
          { text: "<code>f</code>", ok: true,
            why: "<p>Maior <strong>TT</strong> da floresta: <code>TT(f)=12</code>. É o critério do método.</p>" },
          { text: "<code>a</code>",
            why: "<p>Confusão entre <code>TD</code> e <code>TT</code>: <code>a</code> foi a <em>primeira</em> " +
              "raiz em <code>G</code> (<code>TD=1</code>), e é tentador repetir essa ordem. Mas Kosaraju " +
              "ordena por término, e <code>TT(a)=8</code> perde para <code>TT(e)=10</code> e " +
              "<code>TT(f)=12</code>.</p>" },
          { text: "<code>c</code>",
            why: "<p><code>TT(c)=5</code> é o <strong>menor</strong>: <code>c</code> é o último da fila. " +
              "Usar TT crescente inverte o método e funde componentes que deveriam ficar separadas.</p>" },
        ]),
        function (host) {
          EX.Content.table(host, {
            headers: ["ordem em GR", "v", "TT"],
            rows: [
              ["1", "f", "12"], ["2", "e", "10"], ["3", "a", "8"],
              ["4", "b", "7"], ["5", "d", "6"], ["6", "c", "5"],
            ],
            activeRow: 0,
          });
        }
      ),
      G.svgStep(
        "Passo 2: inverter todos os arcos",
        "<p>Mesmos vértices, mesmas posições, todo arco com o sentido trocado. A inversão preserva as " +
        "componentes fortemente conexas — um ciclo continua ciclo ao contrário — mas troca fontes por " +
        "sumidouros, e é isso que impede a segunda DFS de vazar para fora da CFC.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodesAt({}), edges: plain(GR_EDGES) }, {
            view: VIEW, directed: true,
            highlight: ["a", "b", "c", "d", "e", "f"],
          });
        }
      ),
      G.svgStep(
        "1ª árvore em GR: f fica sozinho",
        "<p>Em <code>G<sub>R</sub></code>, <code>f</code> não tem nenhuma saída (em <code>G</code> ele não " +
        "tinha nenhuma entrada). A árvore da DFS termina no próprio vértice, e a primeira componente é " +
        "<code>{f}</code> — um vértice isolado <em>na condensação</em>, não no grafo.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({ f: { note: "saída 0 em GR" } }),
            edges: plain(GR_EDGES),
          }, {
            view: VIEW, directed: true, focus: true, active: ["f"],
          });
        }
      ),
      G.svgStep(
        "e e a: saída única para um vértice já visitado",
        "<p>Próximo na ordem: <code>e</code>. Em <code>G<sub>R</sub></code> sua única saída é " +
        "<code>e → f</code>, e <code>f</code> já está visitado — a árvore fecha com um vértice só. " +
        "<code>a</code> repete o argumento: sua única saída é <code>a → f</code>. Duas CFCs unitárias, " +
        "<code>{e}</code> e <code>{a}</code>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({
              e: { note: "só e→f" },
              a: { note: "só a→f" },
            }),
            edges: plain(GR_EDGES),
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["e", "a"], marked: ["f"],
            activeEdges: ["r-f-e", "r-f-a"],
          });
        }
      ),
      G.svgStep(
        "4ª árvore: o ciclo sobrevive à inversão",
        "<p>Sobrou <code>b</code>. Em <code>G<sub>R</sub></code> ele alcança <code>c</code>, que alcança " +
        "<code>d</code>, que volta a <code>b</code>: o ciclo <code>b → d → c → b</code> de <code>G</code> " +
        "virou <code>b → c → d → b</code>. As saídas para <code>e</code> e <code>a</code> não abrem nada " +
        "porque já estão visitados — por isso a componente não incha. CFC: <code>{b, c, d}</code>.</p>" +
        G.ask(
          "Se a ordem tivesse começado por <code>b</code> (e não por <code>f</code>), o resultado mudaria?",
          "<p>Mudaria, e para pior. Partindo de <code>b</code> em <code>G<sub>R</sub></code> a busca alcança " +
          "<code>c</code>, <code>d</code>, mas também <code>a</code> e <code>e</code> (e daí <code>f</code>): " +
          "sairia <strong>uma</strong> componente com os seis vértices. É a ordem por <code>TT</code> " +
          "decrescente que garante começar sempre por uma componente <em>fonte</em> da condensação, de onde " +
          "a busca em <code>G<sub>R</sub></code> não consegue vazar.</p>",
          { tag: "Por que a ordem importa", reveal: "Conferir" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesAt({
              b: { note: "raiz da 4ª árvore" },
              c: {}, d: {},
            }),
            edges: plain(GR_EDGES),
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["b", "c", "d"], marked: ["a", "e", "f"],
            activeEdges: ["r-c-b", "r-d-c", "r-b-d"],
          });
        }
      ),
      G.svgStep(
        "De volta a G: a condensação é um DAG",
        "<p>Cada cor é uma CFC. Os arcos em destaque são os que <strong>saem</strong> de uma componente e " +
        "entram em outra; os cinzas ficam dentro de <code>{b,c,d}</code>. Contraindo cada cor a um ponto: " +
        "<code>{f} → {e} → {b,c,d}</code> e <code>{f} → {a} → {b,c,d}</code>. Sem ciclos — como tem de ser, " +
        "senão as componentes se fundiriam.</p>",
        VIEW,
        function (svg) {
          var map = { f: 0, e: 1, a: 2, b: 3, c: 3, d: 3 };
          var notes = { f: "CFC {f}", e: "CFC {e}", a: "CFC {a}", b: "CFC {b,c,d}", c: "CFC {b,c,d}", d: "CFC {b,c,d}" };
          var colored = NODES.map(function (n) {
            var c = G.clone(n);
            c.component = map[n.id];
            c.note = notes[n.id];
            c.title = TITLES[n.id];
            return c;
          });
          G.draw(svg, { nodes: colored, edges: plain(EDGES_RAW) }, {
            view: VIEW, directed: true,
            activeEdges: ["f-e", "f-a", "e-b", "e-d", "a-b", "a-d"],
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Uma única DFS em <code>G</code> (aba a) alimentou os três itens: os intervalos, o argumento de " +
        "conexidade e a ordem de Kosaraju.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html:
              "<p>(a) [TD,TT]: a[1,8], b[2,7], d[3,6], c[4,5], e[9,10], f[11,12].<br>" +
              "(b) S-conexo; não SF-conexo (par {a,e}); não F-conexo (f inalcançável).<br>" +
              "(c) CFCs: {f}, {e}, {a}, {b,c,d}.</p>",
          });
          G.checklist(host, [
            { text: "ordem lex declarada nas raízes e nos sucessores", cls: "ok" },
            { text: "relógio usou 1..12 sem repetir: 2 tiques por vértice", cls: "ok" },
            { text: "avanço a→d e cruzamento e→d separados pelo TD, não pela cor", cls: "ok" },
            { text: "par {a,e} exibido por extenso para negar SF-conexo", cls: "ok" },
            { text: "Kosaraju rodado em TT decrescente sobre GR, sem refazer a DFS", cls: "ok" },
            { text: "4 CFCs, e a soma dos tamanhos (1+1+1+3) devolve os 6 vértices", cls: "ok" },
            { text: "condensação sem ciclo, como todo grafo de componentes tem de ser", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html:
              "<ul>" +
              "<li>Aresta de <strong>retorno</strong> na DFS ⇔ existe ciclo dirigido: as pontas dela sempre " +
              "acabam na mesma CFC. Aqui <code>c → b</code> já anunciava <code>{b,c,d}</code>.</li>" +
              "<li>Vértice de grau de entrada 0 mata F-conexo na hora, e o maior <code>TT</code> costuma ser dele.</li>" +
              "<li>Não refaça a DFS para Kosaraju: os <code>TT</code> do item (a) são exatamente a ordem pedida.</li>" +
              "</ul>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-02-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 1 · 2022/2",
    title: "DFS lex, conectividade e Kosaraju",
    type: "computacional",
    tags: ["gr-dfs", "gr-dfs-intervals", "gr-s-conexo", "gr-sf-conexo", "gr-f-conexo", "gr-kosaraju", "gr-scc"],
    hubDesc: "Intervalos lex, tipo de conexidade e CFCs pelo método de Kosaraju.",
    statement:
      "<p>Considere o seguinte grafo <code>G = (V, E)</code>.</p>" +
      "<pre class='formula'>V = {a, b, c, d, e, f}\nf → e, a\ne → d, b\na → d, b\nb → d\nd → c\nc → b</pre>" +
      "<p>Layout: f à esquerda; coluna e (cima) / a (baixo); coluna d (cima) / b (baixo); c à direita. Ciclo b → d → c → b.</p>" +
      "<p>Pede-se:</p>" +
      "<ol type='a'>" +
      "<li>Intervalo de vida de cada vértice numa DFS em que raízes e sucessores são escolhidos em <strong>ordem lexicográfica</strong>.</li>" +
      "<li>Se G é conexo; se for, se é só S-conexo, SF-conexo mas não F-conexo, ou F-conexo (justificar).</li>" +
      "<li>CFCs pelo método de Kosaraju, passo a passo.</li>" +
      "</ol>" +
      "<p>Sucessores em ordem lex: a:{b,d}, b:{d}, c:{b}, d:{c}, e:{b,d}, f:{a,e}.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-02-q2",
      label: "1ª avaliação 2022/2 · Q2",
      exam: "p1-22-02",
      item: "q2",
    },
    trace: TRACE,
    parts: [
      { label: "(a) DFS lex", build: buildA },
      { label: "(b) Conexidade", build: buildB },
      { label: "(c) Kosaraju", build: buildC },
    ],
  });
})();
