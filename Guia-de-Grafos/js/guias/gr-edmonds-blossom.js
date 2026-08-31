/*
 * gr-edmonds-blossom.js — Flor, contração, caminho aumentante e lifting.
 * Antes/depois sincronizados (mesmas coordenadas dos vértices sobreviventes).
 * Exemplo canônico: Prova 3 2022/1 Q2.
 *
 * R16: focus por passo (a flor, o caminho, a troca), tooltips por vértice e
 * aresta, e um passo explícito para a diferença simétrica M △ P.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "1", x: 90, y: 215 },
    { id: "2", x: 235, y: 215 },
    { id: "3", x: 380, y: 130 },
    { id: "6", x: 380, y: 300 },
    { id: "4", x: 525, y: 215 },
    { id: "5", x: 670, y: 215 },
  ];
  var EDGES = [
    { from: "1", to: "2" },
    { from: "2", to: "3" },
    { from: "3", to: "4" },
    { from: "3", to: "6" },
    { from: "4", to: "6" },
    { from: "4", to: "5" },
  ];

  var B_NODE = {
    id: "b", label: "b", x: 430, y: 215, r: 34, color: "orange",
    title: "Supervértice b — a flor B = {3,4,6} inteira virou um vértice só",
  };
  var CONTRACTED_NODES = [
    { id: "1", x: 90, y: 215 },
    { id: "2", x: 235, y: 215 },
    B_NODE,
    { id: "5", x: 670, y: 215 },
  ];
  var CONTRACTED_EDGES = [
    { from: "1", to: "2" },
    { from: "2", to: "b" },
    { from: "b", to: "5" },
  ];

  var M0 = [["2", "3"], ["4", "6"]];
  var MB = [["2", "b"]];
  var M1 = [["1", "2"], ["3", "6"], ["4", "5"]];

  /* Diferença simétrica: quem sai de M (estava em M e está no caminho) e
     quem entra (estava fora e está no caminho). */
  var SAI = [["2", "3"], ["4", "6"]];
  var ENTRA = [["1", "2"], ["3", "6"], ["4", "5"]];

  function key(a, b) {
    a = String(a);
    b = String(b);
    return a < b ? a + "|" + b : b + "|" + a;
  }

  function setOf(pairs) {
    var s = {};
    (pairs || []).forEach(function (e) {
      s[key(e[0], e[1])] = true;
    });
    return s;
  }

  function decorate(edges, M, blossom, swap) {
    var ms = setOf(M);
    var bs = setOf(blossom);
    var sai = swap ? setOf(SAI) : {};
    var entra = swap ? setOf(ENTRA) : {};
    return (edges || []).map(function (e) {
      var c = G.clone(e);
      var k = key(e.from, e.to);
      var nome = "{" + e.from + "," + e.to + "}";
      if (sai[k]) {
        c.kind = "cut";
        c.dashed = true;
        c.title = nome + " sai de M: estava em M e o caminho a devolve para fora";
      } else if (entra[k]) {
        c.kind = "tree";
        c.title = nome + " entra em M: estava fora e o caminho a traz para dentro";
      } else if (ms[k]) {
        c.kind = "tree";
        c.title = nome + " ∈ M";
      } else if (bs[k]) {
        c.kind = "back";
        c.title = nome + " — lado do ciclo ímpar B = {3,4,6}";
      } else {
        c.title = nome + " ∉ M";
      }
      return c;
    });
  }

  function sat(M) {
    var s = {};
    (M || []).forEach(function (e) {
      s[String(e[0])] = true;
      s[String(e[1])] = true;
    });
    return Object.keys(s);
  }

  function free(M, ids) {
    var s = {};
    sat(M).forEach(function (v) {
      s[v] = true;
    });
    return ids.filter(function (v) {
      return !s[String(v)];
    });
  }

  /* Tooltip por vértice: livre, saturado (com o par) e o papel na flor. */
  function label(nodes, M, papel) {
    papel = papel || {};
    var s = {};
    var par = {};
    (M || []).forEach(function (e) {
      s[String(e[0])] = true;
      s[String(e[1])] = true;
      par[String(e[0])] = String(e[1]);
      par[String(e[1])] = String(e[0]);
    });
    return (nodes || []).map(function (n) {
      var c = G.clone(n);
      if (c.title != null && papel[n.id] == null) return c;
      var base = s[n.id]
        ? "saturado por M (par: " + par[n.id] + ")"
        : "livre (exposto)";
      c.title = "Vértice " + n.id + " — " + base + (papel[n.id] ? " · " + papel[n.id] : "");
      return c;
    });
  }

  function draw(svg, spec, opts) {
    opts = opts || {};
    var M = opts.M || [];
    var ids = (spec.nodes || []).map(function (n) {
      return n.id;
    });
    G.draw(svg, {
      nodes: label(spec.nodes, M, opts.papel),
      edges: decorate(spec.edges, M, opts.blossom, opts.swap),
    }, {
      view: VIEW,
      active: opts.active || free(M, ids),
      marked: opts.marked || sat(M),
      highlight: opts.highlight,
      activeEdges: opts.activeEdges,
      focus: opts.focus,
      focusNodes: opts.focusNodes,
      focusEdges: opts.focusEdges,
      dim: opts.dim,
      kindColors: {
        tree: "var(--green)",
        back: "var(--orange)",
        cut: "var(--red)",
        path: "var(--accent)",
      },
    });
    svg.label(VIEW[0] / 2, 22, opts.caption || "G", {
      size: 13, weight: 700, color: "var(--ink-dim)",
    });
  }

  var PAPEL_FLOR = {
    "3": "base: o único do ciclo sem par dentro dele, daí emparelhada para FORA (com 2)",
    "4": "vértice do ciclo ímpar B: seu par de M está dentro do ciclo",
    "6": "vértice do ciclo ímpar B: seu par de M está dentro do ciclo",
  };

  function build() {
    return [
      G.svgStep(
        "Berge precisa de um aumentante",
        "<p>M = {{2,3},{4,6}}. Livres: <span class='yellow'>1 e 5</span>. " +
          "Berge manda procurar um caminho M-aumentante entre dois livres; o candidato mais curto é 1–2–3–4–5.</p>" +
          G.ask(
            "1 e 5 são livres e este caminho os liga. Ele é M-aumentante?",
            "<p><b>Não.</b> Extremos livres não bastam — as arestas ainda precisam alternar. " +
              "Aqui 1–2 está fora de M, 2–3 está dentro, mas 3–4 e 4–5 estão <em>ambas</em> fora: duas seguidas fora quebram a costura. " +
              "É um caminho qualquer, não um alternante.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir",
              hint: "<p>Marque cada aresta do caminho com dentro/fora de M e procure duas iguais em sequência.</p>",
            }
          ) +
          "<p>O outro caminho de 1 a 5 existe e é o certo, mas passa pelo ciclo ímpar 3–6–4 — e é justamente aí que a busca ingênua se perde.</p>",
        VIEW,
        function (svg) {
          draw(svg, { nodes: NODES, edges: EDGES }, {
            M: M0,
            activeEdges: ["1|2", "2|3", "3|4", "4|5"],
            caption: "antes · caminho ingênuo 1–2–3–4–5",
          });
        }
      ),
      G.svgStep(
        "A flor (blossom)",
        "<p>Um ciclo de comprimento 2k+1 é uma <span class='accent'>flor</span> (M-botão) quando cumpre <em>uma</em> hipótese: " +
          "contém exatamente k arestas de M — o máximo que cabe num ciclo ímpar.</p>" +
          "<p>O resto sai de graça, e vale a pena ver por quê. As k arestas de M são duas a duas disjuntas, logo cobrem 2k vértices <em>distintos</em> do ciclo; " +
          "como o ciclo tem 2k+1 vértices, sobra exatamente um sem par dentro dele — a <b>base</b>. " +
          "E o par da base, se existir, está obrigatoriamente <em>fora</em> do ciclo: qualquer outro vértice do ciclo já é coberto por uma das k arestas e ficaria com dois pares. " +
          "Ou seja, “base livre ou emparelhada para fora” é <b>corolário</b>, não segunda hipótese — nenhum ciclo cumpre a primeira e falha essa.</p>" +
          "<p>Aqui k = 1: o triângulo 3–6–4 tem a aresta {4,6} ∈ M, então 4 e 6 já têm par dentro do ciclo e a base só pode ser 3 — que aparece emparelhada com 2, fora do ciclo, exatamente como o corolário obriga.</p>" +
          "<p>Por que isso trava a busca: chega-se a 4 por dentro de M (6–4) e por fora (3–4), e a busca ingênua guarda uma paridade só por vértice. Edmonds contrai a flor em vez de desistir.</p>" +
          G.choice(
            "Então o que ainda precisa ser <em>verificado</em> num ciclo ímpar com exatamente k arestas de M — o que pode falhar?",
            [
              {
                text: "a base ser alcançável de um vértice livre por alternante de comprimento <b>par</b>",
                ok: true,
                why: "<p>Esta é a hipótese de verdade independente, e é ela que o algoritmo confere: é o alternante par que emenda a flor numa busca aumentante e autoriza a contração. " +
                  "Aqui vale — 1–2–3 sai do livre 1, tem duas arestas e chega na base 3. Um ciclo ímpar solto em outro canto do grafo cumpre a definição e mesmo assim não serve para Edmonds.</p>",
              },
              {
                text: "a base estar livre ou emparelhada para <b>fora</b> do ciclo",
                why: "<p>Não pode falhar: as k arestas de M cobrem 2k dos 2k+1 vértices, sobra um só sem par interno, e dar-lhe um par <em>dentro</em> do ciclo deixaria esse par com duas arestas de M.</p>",
              },
              {
                text: "o ciclo ter comprimento <b>ímpar</b>",
                why: "<p>Isso é parte da definição, não algo a conferir depois. Num ciclo par com metade das arestas em M todo vértice já tem par dentro: não há base, não há o que contrair.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          draw(svg, { nodes: NODES, edges: EDGES }, {
            M: M0,
            highlight: ["3", "4", "6"],
            marked: [],
            active: [],
            blossom: [["3", "6"], ["6", "4"], ["3", "4"]],
            papel: PAPEL_FLOR,
            // o foco derivado seria só {3,4,6} — e apagaria 2 e 1, que são o
            // desenho dos dois argumentos do passo: 2 mostra o corolário (a
            // base 3 emparelhada FORA do ciclo) e 1–2–3 é o alternante par
            // que sai de um livre. Só 5 fica de fora e escurece.
            focusNodes: ["1", "2", "3", "4", "6"],
            caption: "B = {3,4,6}, base 3",
          });
        }
      ),
      G.svgStep(
        "Contração: G/B",
        "<p>B vira o supervertice <span class='accent'>b</span>. 1, 2 e 5 <span class='ok'>não se movem</span> — só o triângulo some. " +
          "Arestas internas de B desaparecem; 2–3 e 4–5 viram 2–b e b–5. M/B = {{2,b}} ({4,6} era interna).</p>" +
          "<p>Por que M/B perde uma aresta: o par {4,6} vivia dentro de B, e dentro de b não há mais o que emparelhar.</p>",
        VIEW,
        function (svg) {
          draw(svg, { nodes: CONTRACTED_NODES, edges: CONTRACTED_EDGES }, {
            M: MB,
            highlight: ["b"],
            caption: "depois da contração · G/B",
          });
        }
      ),
      G.svgStep(
        "Aumentante no contraído",
        "<p>Em G/B o caminho <span class='accent'>1 – 2 – b – 5</span> é M/B-aumentante: 1 e 5 livres, " +
          "1–2 fora, 2–b em M, b–5 fora. Sem ciclo ímpar sobrando, a busca comum de Berge funciona — falta <em>levantar</em> o caminho.</p>",
        VIEW,
        function (svg) {
          draw(svg, { nodes: CONTRACTED_NODES, edges: CONTRACTED_EDGES }, {
            M: MB,
            // G/B só tem 1, 2, b e 5, e os quatro estão no caminho aumentante:
            // não sobra nada para escurecer.
            activeEdges: ["1|2", "2|b", "b|5"],
            caption: "G/B · aumentante 1–2–b–5",
          });
        }
      ),
      G.svgStep(
        "Lifting: entra pela base",
        "<p>Volta-se a G nas mesmas coordenadas. Entra-se em B pela base 3 (aresta 2–3, <em>dentro</em> de M) e sai-se por 4 (aresta 4–5, <em>fora</em>). " +
          "Quem decide o lado é a aresta de saída: para 4–5 alternar, é preciso <b>chegar</b> a 4 por uma aresta de M.</p>" +
          "<p>Por isso o atalho 3–4 <span class='no'>falha</span>: chegaria a 4 por fora de M e emendaria 3–4 com 4–5, duas seguidas fora. " +
          "O lado 3–6–4 funciona porque 3–6 está fora e 6–4 ∈ M — a chegada em 4 é por dentro, e aí 4–5 alterna.</p>" +
          "<p>Regra do lifting: dos dois arcos do ciclo entre a <b>base</b> e o vértice de saída, exatamente um tem comprimento <b>par</b> — o ciclo é ímpar, então os dois arcos têm paridades diferentes. " +
          "Como a base não tem par dentro do ciclo, cada arco começa nela por aresta <em>fora</em> de M e alterna dali em diante; logo é o arco par o que chega à saída por aresta de M. " +
          "O vértice 1 está apagado porque a escolha do lado não depende dele: quem decide é o trecho 2–3 … 4–5.</p>" +
          G.choice(
            "Por qual lado do triângulo o caminho atravessa a flor?",
            [
              {
                text: "<code>3–6–4</code>",
                ok: true,
                why: "<p>Chega a 4 por 6–4 ∈ M, então a saída 4–5 (fora de M) alterna. É o lado de comprimento par a partir da base.</p>",
              },
              {
                text: "<code>3–4</code>, que é o lado mais curto",
                why: "<p>Lifting não procura o caminho mais curto, procura o que alterna. Por 3–4 chega-se a 4 <em>fora</em> de M, e a saída 4–5, também fora, quebra a alternância.</p>",
              },
              {
                text: "tanto faz — o triângulo é simétrico, as duas metades servem",
                why: "<p>O triângulo é simétrico como grafo, não como estrutura alternante: M distingue os lados. Num ciclo ímpar uma metade tem comprimento par e a outra ímpar, e só a par serve aqui.</p>",
              },
            ]
          ),
        VIEW,
        function (svg) {
          draw(svg, { nodes: NODES, edges: EDGES }, {
            M: M0,
            highlight: ["3", "4", "6"],
            blossom: [["3", "6"], ["6", "4"]],
            activeEdges: ["2|3", "3|6", "6|4", "4|5"],
            papel: PAPEL_FLOR,
            // o passo trata só da travessia da flor: entra por 2–3, atravessa
            // 3–6–4 e sai por 4–5. O vértice 1 fica de fora do argumento e é o
            // único escurecido.
            focusNodes: ["2", "3", "6", "4", "5"],
            caption: "lifting · 3–6–4 substitui b",
          });
        }
      ),
      G.svgStep(
        "Caminho aumentante em G",
        "<p>O caminho levantado é <span class='accent'>1 – 2 – 3 – 6 – 4 – 5</span>: extremos livres, " +
          "alterna fora/dentro de M. Compare com o passo 1: o layout é o mesmo; só o caminho mudou.</p>" +
          "<p>Confira aresta por aresta: 1–2 fora, 2–3 em M, 3–6 fora, 6–4 em M, 4–5 fora. Cinco arestas, três delas fora de M.</p>",
        VIEW,
        function (svg) {
          draw(svg, { nodes: NODES, edges: EDGES }, {
            M: M0,
            // o caminho levantado passa pelos seis vértices; escurecer seria
            // apagar parte do próprio caminho.
            activeEdges: ["1|2", "2|3", "3|6", "6|4", "4|5"],
            caption: "antes do △ · P = 1–2–3–6–4–5",
          });
        }
      ),
      G.svgStep(
        "A troca M △ P, aresta por aresta",
        "<p>A diferença simétrica inverte o status das cinco arestas de P: saem de M as " +
          "<span class='no'>duas tracejadas em vermelho</span> ({2,3} e {4,6}) e entram as " +
          "<span class='ok'>três verdes</span> ({1,2}, {3,6}, {4,5}).</p>" +
          "<p>Três entram e duas saem: |M| passa de 2 para 3. É sempre assim — num aumentante há exatamente uma aresta fora de M a mais do que dentro.</p>" +
          G.ask(
            "Um aumentante bem mais longo — digamos 11 arestas — faria |M| crescer mais?",
            "<p>Não: cresce sempre <b>1</b>. Um aumentante tem número ímpar de arestas, começa e termina fora de M e alterna, " +
              "logo tem k+1 fora e k dentro. A troca inverte todas as 2k+1, e o saldo é (k+1) − k = 1, seja k = 2 ou k = 5.</p>",
            { tag: "Preveja", reveal: "Conferir" }
          ),
        VIEW,
        function (svg) {
          draw(svg, { nodes: NODES, edges: EDGES }, {
            M: M0,
            swap: true,
            active: ["1", "5"],
            marked: ["2", "3", "4", "6"],
            caption: "M △ P · vermelho sai, verde entra",
          });
          if (typeof G.svgLegend === "function") {
            G.svgLegend(svg, [
              { label: "entra em M", kind: "tree" },
              { label: "sai de M", kind: "cut" },
              { label: "vértice livre", color: "var(--yellow)" },
            ], { corner: "bottom-left" });
          }
        }
      ),
      G.svgStep(
        "Depois do aumento",
        "<p>M′ = M △ P = <span class='ok'>{{1,2},{3,6},{4,5}}</span>. |M′| = 3, emparelhamento perfeito, portanto máximo. " +
          "1, 2 e 5 permaneceram onde estavam em todos os desenhos — 4 e 6 sumiram dentro de b enquanto a flor estava contraída.</p>" +
          "<p>Todo vértice tem exatamente um par: nenhum livre sobrou, então nem faz sentido procurar outro aumentante.</p>",
        VIEW,
        function (svg) {
          draw(svg, { nodes: NODES, edges: EDGES }, {
            M: M1,
            caption: "depois · M′ perfeito",
          });
        }
      ),
      G.domStep(
        "Antes e depois, lado a lado",
        "<p>A contração preserva o matching nas arestas que cruzam o corte de B. O lifting escolhe, das duas metades do ciclo, a de comprimento <b>par</b> a partir da base — aqui 3–6–4 — que é a única que restaura a alternância.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["fase", "vértices", "M", "caminho"],
            rows: [
              ["antes (G)", "1,2,3,4,5,6", "{{2,3},{4,6}}", "ingênuo 1–2–3–4–5 falha"],
              ["contraído (G/B)", "1,2,b,5", "{{2,b}}", "1–2–b–5"],
              ["lifting", "B reabre na base 3", "ainda M", "3–6–4 dentro de B"],
              ["depois (G)", "1,2,3,4,5,6", "{{1,2},{3,6},{4,5}}", "P levantado"],
            ],
            activeRow: 3,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha de prova",
            html: "Três erros que a correção pega: (1) contrair sem atualizar M — esquecer que {4,6} some; (2) liftar pelo lado <b>ímpar</b> da flor (aqui o atalho 3–4), gerando duas arestas fora de M seguidas; (3) dar o caminho em G/B como resposta final, sem devolvê-lo a G.",
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Edmonds reduz o caso ímpar a um grafo onde Berge volta a funcionar, e o lifting devolve um aumentante real em G.</p>",
        function (host) {
          G.legend(host, [
            { kind: "tree", label: "aresta em M" },
            { kind: "back", label: "lado da flor" },
            { kind: "cut", label: "sai de M no △" },
            { color: "var(--yellow)", label: "livre / caminho ativo" },
            { color: "var(--orange)", label: "supervertice b" },
          ], { title: "Cores do trace" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Flor ímpar → contrai → aumentante em G/B → levanta pelo lado de comprimento par a partir da base → M △ P.",
          });
          EX.Content.table(host, {
            headers: ["passo do checklist", "o que conferir"],
            rows: [
              ["achou a flor?", "ciclo de 2k+1 arestas com exatamente k delas em M"],
              ["a flor serve?", "base ligada a um livre por alternante de comprimento par"],
              ["contraiu", "arestas internas somem; M perde o par interno"],
              ["buscou em G/B", "aumentante comum, sem ciclo ímpar"],
              ["levantou", "lado de comprimento par a partir da base"],
              ["aplicou △", "|M′| = |M| + 1 e nenhum vértice com dois pares"],
            ],
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-edmonds-blossom",
    num: "02",
    subject: "Grafos",
    section: "Emparelhamento e atribuição",
    title: "Algoritmo de Edmonds (blossom)",
    type: "conceitual",
    tags: ["edmonds", "blossom", "flor", "contração", "lifting", "aumentante"],
    hubDesc: "Flor, contração ao supervertice, aumentante no contraído e lifting de volta a G.",
    statement:
      "Acompanhe o trace de Edmonds: identificar a flor, contrair, achar o aumentante em G/B e levantar o caminho, " +
      "com o emparelhamento antes e depois sincronizado no mesmo layout.",
    provenance: {
      kind: "conceito",
      sourceId: "edmonds-blossom",
      label: "Slide 19 — algoritmo de Edmonds (blossom)",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
