/*
 * gr-dfs.js — DFS não dirigida: pilha/recursão, tempos d/f, intervalos, árvore/retorno.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 360];
  var NBR = { A: "B, C", B: "A, C", C: "A, B, D", D: "C", F: "G", G: "F" };
  var NODES = [
    { id: "A", x: 80, y: 150, title: "A — primeira raiz. Vizinhança na ordem B, C; a anotação traz π e o par [d/f]." },
    { id: "B", x: 240, y: 70, title: "B — vizinhança na ordem A, C. Ao explorar, o pai A é pulado." },
    { id: "C", x: 240, y: 250, title: "C — vizinhança na ordem A, B, D. É por C que a busca alcança D." },
    { id: "D", x: 420, y: 150, title: "D — só tem o pai C como vizinho: descobre e termina no passo seguinte." },
    { id: "F", x: 580, y: 90, title: "F — segunda raiz: primeiro vértice ainda branco depois que A fecha." },
    { id: "G", x: 700, y: 210, title: "G — vizinhança na ordem F. Folha da segunda árvore." },
  ];
  var EDGES = [
    { from: "A", to: "B", id: "AB" },
    { from: "A", to: "C", id: "AC" },
    { from: "B", to: "C", id: "BC" },
    { from: "C", to: "D", id: "CD" },
    { from: "F", to: "G", id: "FG" },
  ];
  var E_TITLE = {
    tree: "Árvore: o outro extremo estava branco (d=0). Recebe π e a busca desce por ela.",
    back: "Retorno: o outro extremo está cinza — já descoberto e ainda na pilha, logo é ancestral. Denuncia um ciclo.",
  };
  /*
   * Só existem duas classes no não dirigido, e toda aresta desenhada aqui já
   * tem classe. A cor da classe vence o amarelo de foco (graph.js), então NÃO
   * há aresta amarela neste guia: quem está sendo examinada agora aparece pelo
   * traço mais grosso. Anunciar amarelo na legenda era prometer uma cor que o
   * desenho nunca produz.
   */
  var LEGEND = [
    { kind: "tree", label: "árvore — o outro extremo estava branco" },
    { kind: "back", label: "retorno — o outro extremo está cinza (na pilha)" },
  ];

  function annot(map) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      var a = map[n.id] || {};
      if (a.disc != null) c.disc = a.disc;
      if (a.fin != null) c.fin = a.fin;
      if (a.pred != null) c.pred = a.pred;
      return c;
    });
  }

  function edgesOf(kinds) {
    return EDGES.map(function (e) {
      var c = G.clone(e);
      var k = kinds && kinds[e.id];
      if (k) {
        c.kind = k;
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
    G.stack(host, panels.stack || [], panels.stackOpts);
    if (panels.visited) G.visited(host, panels.visited);
    if (panels.times) {
      EX.Content.table(host, {
        headers: ["v", "d", "f", "π"],
        rows: panels.times,
        activeRow: panels.timesActive,
      });
    }
    if (panels.edges) G.classifiedEdges(host, panels.edges, panels.edgeOpts);
    if (panels.legend) G.legend(host, panels.legend);
  }

  var T_A = [["A", "1", "—", "—"], ["B", "—", "—", "—"], ["C", "—", "—", "—"], ["D", "—", "—", "—"], ["F", "—", "—", "—"], ["G", "—", "—", "—"]];
  var T_AB = [["A", "1", "—", "—"], ["B", "2", "—", "A"], ["C", "—", "—", "—"], ["D", "—", "—", "—"], ["F", "—", "—", "—"], ["G", "—", "—", "—"]];
  var T_C = [["A", "1", "—", "—"], ["B", "2", "—", "A"], ["C", "3", "—", "B"], ["D", "—", "—", "—"], ["F", "—", "—", "—"], ["G", "—", "—", "—"]];
  var T_D = [["A", "1", "—", "—"], ["B", "2", "—", "A"], ["C", "3", "—", "B"], ["D", "4", "5", "C"], ["F", "—", "—", "—"], ["G", "—", "—", "—"]];
  var T_A_DONE = [["A", "1", "8", "—"], ["B", "2", "7", "A"], ["C", "3", "6", "B"], ["D", "4", "5", "C"], ["F", "—", "—", "—"], ["G", "—", "—", "—"]];
  var T_ALL = [["A", "1", "8", "—"], ["B", "2", "7", "A"], ["C", "3", "6", "B"], ["D", "4", "5", "C"], ["F", "9", "12", "—"], ["G", "10", "11", "F"]];

  var ANN_A = { A: { disc: 1 } };
  var ANN_AB = { A: { disc: 1 }, B: { disc: 2, pred: "A" } };
  var ANN_C = { A: { disc: 1 }, B: { disc: 2, pred: "A" }, C: { disc: 3, pred: "B" } };
  var ANN_D = { A: { disc: 1 }, B: { disc: 2, pred: "A" }, C: { disc: 3, pred: "B" }, D: { disc: 4, fin: 5, pred: "C" } };
  var ANN_A_DONE = { A: { disc: 1, fin: 8 }, B: { disc: 2, fin: 7, pred: "A" }, C: { disc: 3, fin: 6, pred: "B" }, D: { disc: 4, fin: 5, pred: "C" } };
  var ANN_ALL = {
    A: { disc: 1, fin: 8 }, B: { disc: 2, fin: 7, pred: "A" }, C: { disc: 3, fin: 6, pred: "B" },
    D: { disc: 4, fin: 5, pred: "C" }, F: { disc: 9, fin: 12 }, G: { disc: 10, fin: 11, pred: "F" },
  };

  var CL_AB = [{ from: "A", to: "B", kind: "árvore" }];
  var CL_BC = CL_AB.concat([{ from: "B", to: "C", kind: "árvore" }]);
  var CL_CA = CL_BC.concat([{ from: "C", to: "A", kind: "retorno" }]);
  var CL_CD = CL_CA.concat([{ from: "C", to: "D", kind: "árvore" }]);
  var CL_ALL = CL_CD.concat([{ from: "F", to: "G", kind: "árvore" }]);

  /*
   * Linha do tempo dos intervalos [d, f] da primeira árvore. O aninhamento
   * é o conteúdo do passo: quem está dentro de quem é descendente de quem.
   */
  function drawIntervals(svg) {
    var rows = [
      { id: "A", d: 1, f: 8, y: 55, note: "raiz: contém todos os outros" },
      { id: "B", d: 2, f: 7, y: 115, note: "descendente de A" },
      { id: "C", d: 3, f: 6, y: 175, note: "descendente de A e de B" },
      { id: "D", d: 4, f: 5, y: 235, note: "folha: nada dentro dele" },
    ];
    svg.view(VIEW[0], VIEW[1]);
    var x0 = 110, unit = 70, h = 42, axisY = 300;
    var t;
    svg.line(x0, axisY, x0 + 7 * unit, axisY, { stroke: "var(--border)", strokeWidth: 2 });
    for (t = 1; t <= 8; t++) {
      var xt = x0 + (t - 1) * unit;
      svg.line(xt, axisY - 6, xt, axisY + 6, { stroke: "var(--border)", strokeWidth: 2 });
      svg.text(xt, axisY + 22, String(t), { size: 13, color: "var(--ink-dim)", mono: true });
    }
    svg.text(60, axisY + 22, "tempo", { size: 13, color: "var(--ink-dim)" });
    rows.forEach(function (r) {
      var x = x0 + (r.d - 1) * unit;
      var w = (r.f - r.d) * unit;
      var bar = svg.rect(x, r.y, w, h, {
        fill: "var(--accent-soft)", stroke: "var(--accent)", strokeWidth: 2, rx: 6,
      });
      if (svg.describe) svg.describe(bar, r.id + ": [" + r.d + ", " + r.f + "] — " + r.note);
      svg.text(60, r.y + h / 2, r.id, { weight: 700, size: 18 });
      svg.text(x + w / 2, r.y + h / 2, "[" + r.d + ", " + r.f + "]", {
        size: 15, color: "var(--ink)", mono: true, weight: 700,
      });
    });
  }

  function build() {
    return [
      {
        title: "O mais recente da fronteira",
        body:
          "<p>BFS pega o mais antigo da fronteira; DFS faz o oposto: sempre o marcado " +
          "<span class='accent'>mais recentemente alcançado</span> que ainda tem aresta pendente.</p>" +
          "<p>Isso é uma <span class='ok'>pilha</span> — e é também a recursão, que é a mesma pilha disfarçada. " +
          "A consequência é que o vértice atual fica pendurado, sem terminar, enquanto a busca desce; " +
          "os tempos de término vão nascer dessa espera.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            G.stack(host, ["A", "B", "C"], { title: "Pilha (topo em cima)" });
            EX.Content.callout(host, {
              kind: "note",
              title: "Recursão é a mesma coisa",
              html: "Descobrir W a partir de V empilha W e <b>suspende</b> V. Terminar W desempilha e retoma V exatamente onde parou.",
            });
          },
        },
      },
      {
        title: "Raiz e ordem da vizinhança",
        body:
          "<p>Primeira raiz <code>A</code>, vizinhança alfabética. O grafo é <span class='accent'>desconexo</span>: " +
          "quando A fechar, a próxima raiz será <code>F</code>.</p>" +
          "<p>Um único relógio governa tudo. Ele avança em <em>dois</em> eventos distintos: ao descobrir (grava <code>d</code>) " +
          "e ao terminar (grava <code>f</code>). Com n vértices, o relógio vai de 1 a 2n — aqui, de 1 a 12.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, { highlight: ["A", "F"] }, {
              stack: [],
              visited: [],
              times: [
                ["A", "0", "0", "—"], ["B", "0", "0", "—"], ["C", "0", "0", "—"],
                ["D", "0", "0", "—"], ["F", "0", "0", "—"], ["G", "0", "0", "—"],
              ],
            });
            EX.Content.table(host, {
              headers: ["v", "vizinhança"],
              rows: [["A", NBR.A], ["B", NBR.B], ["C", NBR.C], ["D", NBR.D], ["F", NBR.F], ["G", NBR.G]],
              activeRow: 0,
            });
          },
        },
      },
      {
        title: "Descobre A e empilha",
        body:
          "<p><code>d[A]=1</code>. A fica <span class='accent'>cinza</span>: descoberto, mas ainda não terminado — e é justamente " +
          "esse estado intermediário que a BFS não precisa distinguir.</p>" +
          "<p>A pilha é [A]. O relógio agora só volta a andar em dois casos: descobrir um novo vértice ou fechar A. " +
          "A segunda componente segue escura: a busca ainda não sabe que existe.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["A"], marked: ["A"], ann: ANN_A, focus: true, dim: ["F", "G"],
            }, {
              stack: ["A"],
              visited: ["A"],
              times: T_A,
              timesActive: 0,
            });
          },
        },
      },
      {
        title: "A–B é árvore: desce para B",
        body:
          "<p>Primeiro vizinho de A é B, ainda branco: aresta de <span class='ok'>árvore</span>, π[B]=A, <code>d[B]=2</code>.</p>" +
          "<p>O ponto que separa DFS de BFS está aqui: A <em>não</em> continua examinando a vizinhança dele. " +
          "A exploração de A é suspensa no meio, a pilha vira [A, B], e só volta quando B terminar. Isso é a profundidade.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["B"], marked: ["A", "B"],
              activeEdges: [["A", "B"]],
              shown: ["AB"],
              kinds: { AB: "tree" },
              ann: ANN_AB,
              focus: true, dim: ["F", "G"],
            }, {
              stack: ["A", "B"],
              visited: ["A", "B"],
              times: T_AB,
              timesActive: 1,
              edges: CL_AB,
              edgeOpts: { activeRow: 0 },
            });
          },
        },
      },
      {
        title: "B–C é árvore: a descida continua",
        body:
          "<p>A vizinhança de B começa por A — que é o <span class='accent'>pai</span> de B. Em grafo não dirigido a aresta pela " +
          "qual se chegou é simplesmente pulada; se não fosse, toda aresta de árvore viraria também um falso retorno.</p>" +
          "<p>Sobra C, branco: árvore, <code>d[C]=3</code>, π[C]=B. Pilha [A, B, C]. Nenhum vértice terminou ainda.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["C"], marked: ["A", "B", "C"],
              activeEdges: [["B", "C"]],
              shown: ["AB", "BC"],
              kinds: { AB: "tree", BC: "tree" },
              ann: ANN_C,
              focus: true, dim: ["F", "G"],
            }, {
              stack: ["A", "B", "C"],
              visited: ["A", "B", "C"],
              times: T_C,
              timesActive: 2,
              edges: CL_BC,
              edgeOpts: { activeRow: 1 },
            });
            if (typeof G.selfCheck === "function") {
              G.selfCheck(host, {
                pergunta: "C vai examinar A agora. A já está marcado — que classe é C–A?",
                dica: "A cor de A no momento do teste decide: branco, cinza ou preto?",
                resposta:
                  "<p>A está <b>cinza</b>: foi descoberto e ainda não terminou, ou seja, continua na pilha. " +
                  "Todo vértice cinza é ancestral do vértice atual, então C–A é aresta de <b>retorno</b>.</p>",
              });
            }
          },
        },
      },
      {
        title: "C–A é retorno: apareceu um ciclo",
        body:
          "<p>C examina A. A não é o pai de C (o pai é B) e está cinza — descoberto, na pilha, ainda sem <code>f</code>. " +
          "Isso é uma aresta de <span class='accent'>retorno</span>.</p>" +
          "<p>Retorno sempre aponta para um <em>ancestral</em>, e ancestral mais aresta significa ciclo: aqui A–B–C–A. " +
          "Daí o critério prático: um grafo não dirigido é acíclico exatamente quando a DFS não acha nenhum retorno.</p>" +
          "<p>A aresta em exame sai com o <span class='accent'>traço mais grosso</span>; a cor não marca foco, marca " +
          "<em>classe</em> — laranja é retorno, verde é árvore.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["C"], marked: ["A", "B", "C"],
              activeEdges: [["A", "C"]],
              shown: ["AB", "BC", "AC"],
              kinds: { AB: "tree", BC: "tree", AC: "back" },
              ann: ANN_C,
              focus: true, dim: ["F", "G"],
            }, {
              stack: ["A", "B", "C"],
              visited: ["A", "B", "C"],
              times: T_C,
              timesActive: 2,
              edges: CL_CA,
              edgeOpts: { activeRow: 2 },
              legend: LEGEND,
            });
            EX.Content.callout(host, {
              kind: "warn",
              title: "Armadilha: a aresta para o pai não é retorno",
              html:
                "B–A e C–B são percorridas de volta e parecem apontar para ancestral, mas são as próprias arestas de árvore " +
                "vistas do outro lado. Contá-las como retorno faz aparecer “ciclo” em qualquer árvore. " +
                "O enunciado exato é: pule a <b>aresta pela qual você chegou</b>, não todas as arestas que levam ao pai — " +
                "em multigrafo, duas paralelas entre v e o pai já são um ciclo, e a segunda delas é retorno de verdade. " +
                "No não dirigido só existem duas classes: <b>árvore</b> e <b>retorno</b> — avanço e cruzamento são exclusivos do dirigido.",
            });
          },
        },
      },
      {
        title: "C–D é árvore; D termina primeiro",
        body:
          "<p>C ainda tem D branco: árvore, <code>d[D]=4</code>. D só tem o pai C na vizinhança, então não há para onde descer " +
          "e ele termina imediatamente: <code>f[D]=5</code>.</p>" +
          "<p>Guarde o par: o intervalo [4, 5] de D nasce e morre <em>dentro</em> da vida de C, que continua na pilha. " +
          "Nenhum vértice termina antes de seus descendentes.</p>" +
          G.choice(
            "D fechou com <code>f=5</code>. Quem recebe <code>f=6</code>?",
            [
              {
                text: "<code>C</code>",
                ok: true,
                why: "<p>C é o topo da pilha e já viu A (retorno) e D (árvore): não sobrou vizinho, então fecha em seguida.</p>",
              },
              {
                text: "<code>B</code>",
                why: "<p>B só pode fechar <em>depois</em> de C, que é filho dele. Um vértice nunca termina antes de um descendente — " +
                  "B fica com <code>f=7</code>.</p>",
              },
              {
                text: "<code>A</code>",
                why: "<p>A é o fundo da pilha, a raiz: é sempre o <em>último</em> da sua árvore a fechar. " +
                  "Aqui <code>f[A]=8</code>, o maior da componente.</p>",
              },
            ],
            { tag: "Preveja o desmonte da pilha" }
          ),
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["D"], marked: ["A", "B", "C", "D"],
              activeEdges: [["C", "D"]],
              shown: ["AB", "BC", "AC", "CD"],
              kinds: { AB: "tree", BC: "tree", AC: "back", CD: "tree" },
              ann: ANN_D,
              focus: true, dim: ["F", "G"],
            }, {
              stack: ["A", "B", "C"],
              visited: ["A", "B", "C", "D"],
              times: T_D,
              timesActive: 3,
              edges: CL_CD,
              edgeOpts: { activeRow: 3 },
            });
          },
        },
      },
      {
        title: "A pilha desmonta: f = 6, 7, 8",
        body:
          "<p>Com D fechado, C não tem mais vizinho: <code>f[C]=6</code>. B também já viu tudo: <code>f[B]=7</code>. " +
          "A retoma de onde parou e examina C — agora <span class='muted'>preto</span>, já terminado, então ignora — e fecha com <code>f[A]=8</code>.</p>" +
          "<p>Os términos saem na ordem inversa das descobertas dentro de um mesmo ramo. Vértice preto nunca gera classe nova " +
          "no grafo não dirigido: a aresta que leva a ele já foi classificada quando percorrida no outro sentido.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              marked: ["A", "B", "C", "D"],
              shown: ["AB", "BC", "AC", "CD"],
              kinds: { AB: "tree", BC: "tree", AC: "back", CD: "tree" },
              ann: ANN_A_DONE,
              focus: true, dim: ["F", "G"],
            }, {
              stack: [],
              stackOpts: { title: "Pilha (vazia: a componente de A fechou)" },
              visited: ["A", "B", "C", "D"],
              times: T_A_DONE,
              edges: CL_CD,
            });
          },
        },
      },
      {
        title: "Intervalos aninhados, não cruzados",
        body:
          "<p>Deite os pares [d, f] numa linha do tempo e o desenho vira o resumo da recursão: " +
          "<code>A 1–8 ⊃ B 2–7 ⊃ C 3–6 ⊃ D 4–5</code>.</p>" +
          "<p>Vale sempre e é o teorema que se cobra em prova: dois intervalos ou são <span class='ok'>disjuntos</span> " +
          "(nenhum é ancestral do outro) ou um <span class='accent'>contém</span> o outro (o de fora é ancestral). " +
          "Nunca se sobrepõem parcialmente — a pilha proíbe. Por isso “w é descendente de v” é só " +
          "<code>[d(w), f(w)] ⊂ [d(v), f(v)]</code>, sem reler o traço.</p>" +
          G.ask(
            "Use o teorema, não o desenho: <code>[2, 7]</code> e <code>[4, 5]</code> — B é ancestral de D?",
            "<p><b>Sim.</b> <code>[4, 5] ⊂ [2, 7]</code>, e quem está por fora é o ancestral: D é descendente de B. " +
              "Repare que a resposta não exige saber por onde a busca passou. E o teste é seguro justamente porque " +
              "a terceira possibilidade — intervalos que se cruzam pela metade, como <code>[2, 7]</code> e <code>[4, 9]</code> — " +
              "<em>não pode acontecer</em>: sair de B antes de D fechar significaria desempilhar do meio.</p>",
            {
              tag: "Responda antes de avançar",
              reveal: "Conferir",
              hint: "<p>Só há dois arranjos possíveis para dois intervalos: disjuntos ou um dentro do outro.</p>",
            }
          ),
        visual: {
          type: "svg",
          view: VIEW,
          draw: drawIntervals,
        },
      },
      {
        title: "Nova raiz F: a floresta",
        body:
          "<p>Ainda há vértices com <code>d=0</code>, então a busca recomeça: raiz <code>F</code>, <code>d[F]=9</code>, " +
          "árvore F–G, <code>d[G]=10</code>, <code>f[G]=11</code>, <code>f[F]=12</code>.</p>" +
          "<p>O relógio <em>não</em> reinicia — é o mesmo contador, e é por isso que os intervalos das duas árvores ficam " +
          "disjuntos: [1, 8] e [9, 12]. Intervalos disjuntos são a assinatura de componentes diferentes.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["F", "G"], marked: ["A", "B", "C", "D", "F", "G"],
              activeEdges: [["F", "G"]],
              shown: ["AB", "BC", "AC", "CD", "FG"],
              kinds: { AB: "tree", BC: "tree", AC: "back", CD: "tree", FG: "tree" },
              ann: ANN_ALL,
              dim: ["A", "B", "C", "D"],
            }, {
              stack: [],
              visited: ["A", "B", "C", "D", "F", "G"],
              times: T_ALL,
              timesActive: 4,
              edges: CL_ALL,
              edgeOpts: { activeRow: 4 },
              legend: LEGEND,
            });
          },
        },
      },
      {
        title: "Síntese: tempos, π e floresta",
        body:
          "<p>d/f: A 1/8, B 2/7, C 3/6, D 4/5, F 9/12, G 10/11. π: B←A, C←B, D←C, G←F; A e F são raízes. " +
          "C–A é o único retorno, logo o único ciclo detectado.</p>" +
          "<p>Para reconstruir qualquer caminho na floresta, suba por π até a raiz da componente. " +
          "Cuidado: esse caminho é o da <em>árvore DFS</em>, e em geral não é o mais curto — quem dá caminho mínimo é a BFS.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              marked: ["A", "B", "C", "D", "F", "G"],
              shown: ["AB", "BC", "CD", "FG"],
              kinds: { AB: "tree", BC: "tree", CD: "tree", FG: "tree" },
              ann: ANN_ALL,
            }, {
              stack: [],
              visited: ["A", "B", "C", "D", "F", "G"],
              times: T_ALL,
              edges: [
                { from: "A", to: "B", kind: "árvore" },
                { from: "B", to: "C", kind: "árvore" },
                { from: "C", to: "D", kind: "árvore" },
                { from: "F", to: "G", kind: "árvore" },
              ],
            });
            if (typeof G.checklist === "function") {
              G.checklist(host, [
                { text: "relógio de 1 a 12 = 2 × 6 vértices, sem buraco e sem repetição", cls: "ok" },
                { text: "4 arestas de árvore = 6 vértices − 2 componentes", cls: "ok" },
                { text: "1 retorno (C–A) = |E| − arestas de árvore = 5 − 4", cls: "ok" },
                { text: "raízes A e F são as únicas sem π", cls: "ok" },
                { text: "[1,8] e [9,12] disjuntos: componentes diferentes", cls: "ok" },
              ], { title: "Confira os números deste traço" });
            }
            EX.Content.callout(host, {
              kind: "tip",
              title: "Checklist da DFS não dirigida",
              html:
                "<ol>" +
                "<li>Relógio único: <code>d</code> ao descobrir, <code>f</code> ao terminar, de 1 a 2n.</li>" +
                "<li>Pule a aresta que leva ao pai; ela não é retorno.</li>" +
                "<li>Destino branco → árvore; destino cinza → retorno. Não há outra classe.</li>" +
                "<li>Retorno existe ⇔ há ciclo.</li>" +
                "<li>Intervalos: contidos = ancestral/descendente; disjuntos = ramos ou componentes distintas.</li>" +
                "</ol>",
            });
          },
        },
      },
    ];
  }

  EX.registry.add({
    id: "gr-dfs",
    num: "03",
    subject: "Grafos",
    section: "Busca",
    title: "Busca em profundidade",
    type: "conceitual",
    tags: ["dfs", "pilha", "tempos", "retorno"],
    hubDesc: "Pilha, tempos d/f, intervalos aninhados e arestas de árvore ou retorno.",
    statement: "Entenda a DFS em grafo não dirigido: pilha/recursão, tempos de descoberta e término, intervalos e a classificação árvore/retorno.",
    provenance: {
      kind: "conceito",
      sourceId: "busca-profundidade",
      label: "Busca em profundidade",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
