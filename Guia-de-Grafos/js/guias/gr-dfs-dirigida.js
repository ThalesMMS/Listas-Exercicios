/*
 * gr-dfs-dirigida.js — DFS dirigida: árvore, retorno, avanço e cruzamento pelos intervalos.
 *
 * Posições: o antigo alinhamento em linha fazia E→B passar por cima de F e
 * D→F por cima de B. Os vértices foram redistribuídos para que nenhum arco
 * atravesse um vértice que não seja extremidade dele.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 360];
  var NBR = { E: "F, B", F: "B", B: "D", D: "F", C: "A, E", A: "B" };
  var NODES = [
    { id: "E", x: 100, y: 100, title: "E — primeira raiz. Arcos de saída: E→F e E→B, nessa ordem." },
    { id: "F", x: 290, y: 175, title: "F — arco de saída F→B. É também o destino do único retorno, D→F." },
    { id: "B", x: 490, y: 105, title: "B — arco de saída B→D. Destino de três arcos (F→B, E→B, A→B) de três classes diferentes." },
    { id: "D", x: 675, y: 190, title: "D — arco de saída D→F. É o vértice mais fundo da primeira árvore." },
    { id: "C", x: 100, y: 275, title: "C — segunda raiz: nenhum caminho parte de E e chega até ela." },
    { id: "A", x: 315, y: 290, title: "A — arco de saída A→B, que sai da segunda árvore e cai na primeira." },
  ];
  var EDGES = [
    { from: "E", to: "F", id: "EF" },
    { from: "F", to: "B", id: "FB" },
    { from: "B", to: "D", id: "BD" },
    { from: "D", to: "F", id: "DF" },
    { from: "E", to: "B", id: "EB" },
    { from: "C", to: "A", id: "CA" },
    { from: "C", to: "E", id: "CE" },
    { from: "A", to: "B", id: "AB" },
  ];
  var E_TITLE = {
    tree: "Árvore: destino branco. Ganha π e a busca desce por ele.",
    back: "Retorno: destino CINZA, ainda na pilha, logo ancestral. Intervalo da origem contido no do destino.",
    forward: "Avanço: destino PRETO e contido no intervalo da origem, mas π(destino) ≠ origem — atalho para um descendente.",
    cross: "Cruzamento: destino PRETO e fechado antes de a origem nascer. Intervalos disjuntos, destino à esquerda.",
  };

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
      directed: true,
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

  var T_TREE = [["E", "1", "—", "—"], ["F", "2", "—", "E"], ["B", "3", "—", "F"], ["D", "4", "—", "B"], ["C", "—", "—", "—"], ["A", "—", "—", "—"]];
  var T_BACK = [["E", "1", "—", "—"], ["F", "2", "—", "E"], ["B", "3", "—", "F"], ["D", "4", "5", "B"], ["C", "—", "—", "—"], ["A", "—", "—", "—"]];
  var T_E = [["E", "1", "8", "—"], ["F", "2", "7", "E"], ["B", "3", "6", "F"], ["D", "4", "5", "B"], ["C", "—", "—", "—"], ["A", "—", "—", "—"]];
  var T_CA = [["E", "1", "8", "—"], ["F", "2", "7", "E"], ["B", "3", "6", "F"], ["D", "4", "5", "B"], ["C", "9", "—", "—"], ["A", "10", "—", "C"]];
  var T_AB = [["E", "1", "8", "—"], ["F", "2", "7", "E"], ["B", "3", "6", "F"], ["D", "4", "5", "B"], ["C", "9", "—", "—"], ["A", "10", "11", "C"]];
  var T_ALL = [["E", "1", "8", "—"], ["F", "2", "7", "E"], ["B", "3", "6", "F"], ["D", "4", "5", "B"], ["C", "9", "12", "—"], ["A", "10", "11", "C"]];

  var ANN_TREE = { E: { disc: 1 }, F: { disc: 2, pred: "E" }, B: { disc: 3, pred: "F" }, D: { disc: 4, pred: "B" } };
  var ANN_BACK = { E: { disc: 1 }, F: { disc: 2, pred: "E" }, B: { disc: 3, pred: "F" }, D: { disc: 4, fin: 5, pred: "B" } };
  var ANN_E = { E: { disc: 1, fin: 8 }, F: { disc: 2, fin: 7, pred: "E" }, B: { disc: 3, fin: 6, pred: "F" }, D: { disc: 4, fin: 5, pred: "B" } };
  var ANN_CA = {
    E: { disc: 1, fin: 8 }, F: { disc: 2, fin: 7, pred: "E" }, B: { disc: 3, fin: 6, pred: "F" },
    D: { disc: 4, fin: 5, pred: "B" }, C: { disc: 9 }, A: { disc: 10, pred: "C" },
  };
  var ANN_AB = {
    E: { disc: 1, fin: 8 }, F: { disc: 2, fin: 7, pred: "E" }, B: { disc: 3, fin: 6, pred: "F" },
    D: { disc: 4, fin: 5, pred: "B" }, C: { disc: 9 }, A: { disc: 10, fin: 11, pred: "C" },
  };
  var ANN_ALL = {
    E: { disc: 1, fin: 8 }, F: { disc: 2, fin: 7, pred: "E" }, B: { disc: 3, fin: 6, pred: "F" },
    D: { disc: 4, fin: 5, pred: "B" }, C: { disc: 9, fin: 12 }, A: { disc: 10, fin: 11, pred: "C" },
  };

  var LEGEND = [
    { kind: "tree", label: "árvore — destino branco" },
    { kind: "back", label: "retorno — destino cinza (na pilha)" },
    { kind: "forward", label: "avanço — destino preto, dentro do intervalo" },
    { kind: "cross", label: "cruzamento — destino preto, intervalo disjunto" },
  ];

  var CL_TREE = [
    { from: "E", to: "F", kind: "árvore" },
    { from: "F", to: "B", kind: "árvore" },
    { from: "B", to: "D", kind: "árvore" },
  ];
  var CL_BACK = CL_TREE.concat([{ from: "D", to: "F", kind: "retorno" }]);
  var CL_FWD = CL_BACK.concat([{ from: "E", to: "B", kind: "avanço" }]);
  var CL_CA = CL_FWD.concat([{ from: "C", to: "A", kind: "árvore" }]);
  var CL_AB = CL_CA.concat([{ from: "A", to: "B", kind: "cruzamento" }]);
  var CL_ALL = CL_AB.concat([{ from: "C", to: "E", kind: "cruzamento" }]);

  /*
   * Linha do tempo dos intervalos [d, f]. É o mesmo desenho em dois momentos:
   * primeiro só a árvore de E, depois a floresta inteira — para o aluno ver
   * que os dois blocos ficam disjuntos.
   */
  function timeline(rows, maxT, caption, legend) {
    return function (svg) {
      svg.view(VIEW[0], VIEW[1]);
      var labelX = 52, x0 = 100, right = 700, axisY = 320;
      var unit = (right - x0) / (maxT - 1);
      var top = 34;
      var slot = (axisY - 24 - top) / rows.length;
      var barH = Math.min(40, slot - 10);
      var t, xt;
      svg.line(x0, axisY, right, axisY, { stroke: "var(--border)", strokeWidth: 2 });
      for (t = 1; t <= maxT; t++) {
        xt = x0 + (t - 1) * unit;
        svg.line(xt, axisY - 6, xt, axisY + 6, { stroke: "var(--border)", strokeWidth: 2 });
        svg.text(xt, axisY + 20, String(t), { size: 13, color: "var(--ink-dim)", mono: true });
      }
      svg.text(labelX, axisY + 20, "tempo", { size: 13, color: "var(--ink-dim)" });
      rows.forEach(function (r, i) {
        var y = top + i * slot;
        var x = x0 + (r.d - 1) * unit;
        var w = (r.f - r.d) * unit;
        var color = r.tone === "second" ? "var(--purple)" : "var(--accent)";
        var bar = svg.rect(x, y, w, barH, {
          fill: r.tone === "second" ? "var(--purple-soft)" : "var(--accent-soft)",
          stroke: color, strokeWidth: 2, rx: 6,
        });
        if (svg.describe) svg.describe(bar, r.id + ": [" + r.d + ", " + r.f + "] — " + r.note);
        svg.text(labelX, y + barH / 2, r.id, { weight: 700, size: 18 });
        svg.text(x + w / 2, y + barH / 2, r.d + "–" + r.f, {
          size: 14, color: "var(--ink)", mono: true, weight: 700,
        });
      });
      if (caption && svg.label) {
        svg.label(380, 12, caption, { size: 13, mono: false, color: "var(--ink-dim)" });
      }
      // Duas cores no mesmo desenho sem legenda não ensinam nada.
      if (legend && legend.length && typeof G.svgLegend === "function") {
        G.svgLegend(svg, legend, { corner: "top-right", size: 12, width: 150 });
      }
    };
  }

  var FIRST_TREE = [
    { id: "E", d: 1, f: 8, note: "raiz da primeira árvore" },
    { id: "F", d: 2, f: 7, note: "filho de E" },
    { id: "B", d: 3, f: 6, note: "filho de F, neto de E" },
    { id: "D", d: 4, f: 5, note: "mais fundo: nada dentro dele" },
  ];
  var FOREST = FIRST_TREE.concat([
    { id: "C", d: 9, f: 12, note: "raiz da segunda árvore; começa depois de E fechar", tone: "second" },
    { id: "A", d: 10, f: 11, note: "filho de C", tone: "second" },
  ]);

  function build() {
    return [
      {
        title: "Quatro classes no dirigido",
        body:
          "<p>Sem direção só existem árvore e retorno. Com direção o mesmo arco pode chegar a um vértice já visitado de " +
          "três maneiras distintas, e aparecem <span class='ok'>árvore</span>, <span class='accent'>retorno</span>, " +
          "<span class='accent'>avanço</span> e <span class='accent'>cruzamento</span>.</p>" +
          "<p>Não é preciso decorar: as quatro se leem na relação entre os intervalos [d, f] da origem e do destino, " +
          "mais uma checagem de quem é π. Ao longo do guia cada classe vai aparecer uma vez, e no fim voltamos a esta tabela.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            G.legend(host, LEGEND);
            EX.Content.table(host, {
              headers: ["classe de v → w", "cor de w quando testado", "intervalos"],
              rows: [
                ["árvore", "branco", "v contém w e π(w) = v"],
                ["avanço", "preto", "v contém w e π(w) ≠ v"],
                ["retorno", "cinza", "w contém v (w é ancestral)"],
                ["cruzamento", "preto", "disjuntos, com w à esquerda"],
              ],
            });
            EX.Content.callout(host, {
              kind: "note",
              title: "Por que só isso basta",
              html:
                "A pilha impede intervalos parcialmente sobrepostos: dois intervalos ou são disjuntos ou um contém o outro. " +
                "Com apenas esses dois casos, mais o teste de π, as quatro classes ficam determinadas.",
            });
          },
        },
      },
      {
        title: "Raiz e ordem da vizinhança",
        body:
          "<p>Primeira raiz <code>E</code>; quando ela fechar, a próxima não marcada será <code>C</code>. " +
          "Arcos de saída nesta ordem: <code>E: F, B</code>; <code>F: B</code>; <code>B: D</code>; <code>D: F</code>; " +
          "<code>C: A, E</code>; <code>A: B</code>.</p>" +
          "<p>Aqui a ordem importa mais do que no não dirigido: trocar <code>E: F, B</code> por <code>E: B, F</code> muda os " +
          "intervalos e, com eles, a classe de vários arcos. Fixe a ordem antes de começar o traço.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, { highlight: ["E", "C"] }, {
              stack: [],
              visited: [],
              times: [
                ["E", "0", "0", "—"], ["F", "0", "0", "—"], ["B", "0", "0", "—"],
                ["D", "0", "0", "—"], ["C", "0", "0", "—"], ["A", "0", "0", "—"],
              ],
            });
            EX.Content.table(host, {
              headers: ["v", "vizinhança (ordem fixa)"],
              rows: [["E", NBR.E], ["F", NBR.F], ["B", NBR.B], ["D", NBR.D], ["C", NBR.C], ["A", NBR.A]],
              activeRow: 0,
            });
          },
        },
      },
      {
        title: "Árvore E–F–B–D",
        body:
          "<p><code>d[E]=1</code>; o primeiro arco leva a F (d=2), de F a B (d=3), de B a D (d=4). " +
          "Cada arco encontrou um vértice branco, então são quatro descobertas seguidas e três arestas de " +
          "<span class='ok'>árvore</span>.</p>" +
          "<p>Ninguém terminou: a pilha é [E, F, B, D] e os quatro estão cinzas. π: F←E, B←F, D←B. " +
          "C e A seguem escuros porque nenhum caminho dirigido a partir de E chega até eles.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["D"], marked: ["E", "F", "B", "D"],
              activeEdges: [["B", "D"]],
              shown: ["EF", "FB", "BD"],
              kinds: { EF: "tree", FB: "tree", BD: "tree" },
              ann: ANN_TREE,
              focus: true,
            }, {
              stack: ["E", "F", "B", "D"],
              visited: ["E", "F", "B", "D"],
              times: T_TREE,
              timesActive: 3,
              edges: CL_TREE,
              edgeOpts: { activeRow: 2 },
            });
            if (typeof G.selfCheck === "function") {
              G.selfCheck(host, {
                pergunta: "O único arco de saída de D é D→F, e F já foi descoberto. Antes de avançar: que classe é D→F?",
                dica: "Pergunte a cor de F neste instante — ele já terminou ou ainda está na pilha?",
                resposta:
                  "<p>F está <b>cinza</b>: descoberto em d=2 e ainda sem f, porque a busca desceu por ele. " +
                  "Destino cinza é sempre ancestral, logo D→F é <b>retorno</b> — e portanto existe um ciclo dirigido F→B→D→F.</p>",
              });
            }
          },
        },
      },
      {
        title: "D→F é retorno",
        body:
          "<p>F está cinza: já tem <code>d=2</code>, ainda não tem <code>f</code>, ou seja, continua aberto na pilha. " +
          "Todo cinza é ancestral do vértice atual, então D→F é <span class='accent'>retorno</span>.</p>" +
          "<p>Quando tudo fechar, isso vai aparecer nos intervalos como <code>[4,5] ⊂ [2,7]</code>: o intervalo da " +
          "<em>origem</em> dentro do intervalo do <em>destino</em>. É a única classe que fecha ciclo dirigido — " +
          "um dígrafo é acíclico <span class='accent'>se e somente se</span> a DFS não produz nenhum retorno, " +
          "e isso vale para qualquer escolha de raiz e de ordem.</p>" +
          G.choice(
            "O próximo arco a ser examinado será E→B, quando E retomar. Que classe ele vai receber?",
            [
              {
                text: "<b>avanço</b>",
                ok: true,
                why: "<p>Quando E voltar a rodar, B já terá fechado (<code>f=6</code>) <em>dentro</em> da vida de E: " +
                  "<code>[3,6] ⊂ [1,8]</code>. Contido é ancestral/descendente; como π(B)=F e não E, sobra avanço.</p>",
              },
              {
                text: "<b>árvore</b>",
                why: "<p>Árvore exige destino <b>branco</b>. B foi descoberto em <code>d=3</code> pelo caminho E→F→B, " +
                  "e um vértice só é descoberto uma vez.</p>",
              },
              {
                text: "<b>retorno</b>",
                why: "<p>Retorno exige destino <b>cinza</b>, ou seja, ainda aberto na pilha. B vai fechar antes de E retomar — " +
                  "aqui o desempilhamento acontece de dentro para fora.</p>",
              },
              {
                text: "<b>cruzamento</b>",
                why: "<p>Cruzamento exige intervalos <b>disjuntos</b>, com o destino já fechado antes de a origem nascer. " +
                  "Mas B nasceu <em>depois</em> de E: <code>[3,6]</code> está dentro de <code>[1,8]</code>.</p>",
              },
            ],
            { tag: "Aposte antes do próximo passo" }
          ),
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["D"], marked: ["E", "F", "B", "D"],
              activeEdges: [["D", "F"]],
              shown: ["EF", "FB", "BD", "DF"],
              kinds: { EF: "tree", FB: "tree", BD: "tree", DF: "back" },
              ann: ANN_BACK,
              focus: true,
            }, {
              stack: ["E", "F", "B"],
              stackOpts: { title: "Pilha (D fechou com f=5 e saiu)" },
              visited: ["E", "F", "B", "D"],
              times: T_BACK,
              timesActive: 3,
              edges: CL_BACK,
              edgeOpts: { activeRow: 3 },
              legend: LEGEND,
            });
          },
        },
      },
      {
        title: "E→B é avanço",
        body:
          "<p>Com D fora, B não tem mais arcos e fecha (<code>f=6</code>); F também (<code>f=7</code>). " +
          "E volta a rodar e enfim examina o segundo arco dela, E→B.</p>" +
          "<p>B agora está <span class='muted'>preto</span> e seu intervalo [3,6] está <em>dentro</em> de [1,8]: seria árvore, " +
          "não fosse π(B)=F, e não E. Contido mas não descoberto por mim é <span class='accent'>avanço</span> — " +
          "um atalho para um descendente que já tinha sido alcançado por outro caminho. Depois disso <code>f[E]=8</code>.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["E"], marked: ["E", "F", "B", "D"],
              activeEdges: [["E", "B"]],
              shown: ["EF", "FB", "BD", "DF", "EB"],
              kinds: { EF: "tree", FB: "tree", BD: "tree", DF: "back", EB: "forward" },
              ann: ANN_E,
              focus: true,
            }, {
              stack: [],
              stackOpts: { title: "Pilha (a primeira árvore fechou)" },
              visited: ["E", "F", "B", "D"],
              times: T_E,
              timesActive: 0,
              edges: CL_FWD,
              edgeOpts: { activeRow: 4 },
              legend: LEGEND,
            });
          },
        },
      },
      {
        title: "Intervalos da primeira árvore",
        body:
          "<p>Deitando os pares [d, f] no tempo, a primeira árvore vira quatro caixas encaixadas: " +
          "<code>E 1–8 ⊃ F 2–7 ⊃ B 3–6 ⊃ D 4–5</code>.</p>" +
          "<p>Confira as duas classes já vistas sem olhar o traço: D→F tem a caixa da origem <em>dentro</em> da do destino → retorno. " +
          "E→B tem a do destino dentro da da origem, mas π(B)=F → avanço. A busca ainda não tocou em C e A.</p>",
        visual: {
          type: "svg",
          view: VIEW,
          draw: timeline(FIRST_TREE, 8, "primeira árvore: raiz E"),
        },
      },
      {
        title: "Nova raiz C e árvore C–A",
        body:
          "<p>Sobram vértices com <code>d=0</code>, então a busca reinicia em <code>C</code>: <code>d[C]=9</code>. " +
          "Primeiro arco de saída é C→A, com A branco — árvore, <code>d[A]=10</code>, π(A)=C.</p>" +
          "<p>C e A formam uma árvore separada não porque estejam desligados do resto, mas porque <em>nenhum arco</em> " +
          "entrava neles a partir de E. No dirigido, alcançabilidade tem mão única.</p>" +
          G.ask(
            "A só tem o arco A→B, e B fechou lá atrás com <code>[3, 6]</code>. Que classe é A→B?",
            "<p><b>Cruzamento.</b> A nasce em <code>d=10</code>, depois de <code>f[B]=6</code>: os intervalos " +
              "<code>[3,6]</code> e <code>[10,11]</code> são <span class='accent'>disjuntos</span>, com B à esquerda. " +
              "Não é retorno (isso exigiria B cinza) nem avanço (isso exigiria B <em>dentro</em> do intervalo de A).</p>",
            {
              tag: "Preveja",
              reveal: "Conferir a previsão",
              hint: "<p>Compare <code>f(B)</code> com <code>d(A)</code>, não <code>d(B)</code> com <code>d(A)</code>.</p>",
            }
          ),
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["A"], marked: ["E", "F", "B", "D", "C", "A"],
              activeEdges: [["C", "A"]],
              shown: ["EF", "FB", "BD", "DF", "EB", "CA"],
              kinds: { EF: "tree", FB: "tree", BD: "tree", DF: "back", EB: "forward", CA: "tree" },
              ann: ANN_CA,
              dim: ["E", "F", "B", "D"],
            }, {
              stack: ["C", "A"],
              visited: ["E", "F", "B", "D", "C", "A"],
              times: T_CA,
              timesActive: 5,
              edges: CL_CA,
              edgeOpts: { activeRow: 5 },
            });
          },
        },
      },
      {
        title: "A→B é cruzamento",
        body:
          "<p>A só tem o arco A→B. B está preto e seu intervalo [3,6] terminou <em>antes</em> de A nascer em d=10: " +
          "os dois intervalos são <span class='accent'>disjuntos</span>, com B à esquerda. Isso é " +
          "<span class='accent'>cruzamento</span>. Em seguida <code>f[A]=11</code>.</p>" +
          "<p>Cruzamento é o único arco que liga árvores diferentes da floresta — ou ramos já fechados da mesma árvore. " +
          "Nunca aponta para a direita: seria impossível chegar a um vértice ainda não descoberto sem descobri-lo.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["A"], marked: ["E", "F", "B", "D", "C", "A"],
              activeEdges: [["A", "B"]],
              shown: ["EF", "FB", "BD", "DF", "EB", "CA", "AB"],
              kinds: { EF: "tree", FB: "tree", BD: "tree", DF: "back", EB: "forward", CA: "tree", AB: "cross" },
              ann: ANN_AB,
              dim: ["F", "D"],
            }, {
              stack: ["C"],
              visited: ["E", "F", "B", "D", "C", "A"],
              times: T_AB,
              timesActive: 2,
              edges: CL_AB,
              edgeOpts: { activeRow: 6 },
              legend: LEGEND,
            });
            EX.Content.callout(host, {
              kind: "danger",
              title: "Armadilha: “d(w) &lt; d(v), logo é cruzamento”",
              html:
                "Esse atalho erra. D→F também tem d(F)=2 &lt; d(D)=4 e é <b>retorno</b>. O que separa os dois é se o destino já " +
                "<b>terminou</b>: cruzamento exige <code>f(w) &lt; d(v)</code> (destino preto e fechado); se o destino ainda está " +
                "cinza, é retorno. Compare os pares inteiros, nunca só os <code>d</code>.",
            });
          },
        },
      },
      {
        title: "C→E é cruzamento e fecha a floresta",
        body:
          "<p>Volta a vez de C, cujo segundo arco é C→E. E fechou em <code>f=8</code>, antes de C nascer em <code>d=9</code>: " +
          "intervalos disjuntos de novo, outro <span class='accent'>cruzamento</span>. Aí <code>f[C]=12</code>.</p>" +
          "<p>Note a assimetria: existe arco de C para E, mas nenhum de E para C. É por isso que a busca iniciada em E " +
          "nunca alcança C, e C precisou virar uma segunda raiz.</p>" +
          "<p>Cuidado com a conclusão fácil: a floresta <em>não</em> é propriedade do dígrafo. Tivesse a primeira raiz sido C, " +
          "ela alcançaria A, E, F, B e D — uma <span class='accent'>única</span> árvore, com 5 arcos de árvore em vez de 4, " +
          "e a classificação inteira sairia diferente: o único retorno passaria a ser F→B, não haveria avanço nenhum e " +
          "C→E viraria arco de árvore. Trocar a raiz troca o resultado. Aqui não sobra vértice branco: a busca terminou.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              active: ["C"], marked: ["E", "F", "B", "D", "C", "A"],
              activeEdges: [["C", "E"]],
              shown: ["EF", "FB", "BD", "DF", "EB", "CA", "AB", "CE"],
              kinds: { EF: "tree", FB: "tree", BD: "tree", DF: "back", EB: "forward", CA: "tree", AB: "cross", CE: "cross" },
              ann: ANN_ALL,
              dim: ["F", "B", "D"],
            }, {
              stack: [],
              visited: ["E", "F", "B", "D", "C", "A"],
              times: T_ALL,
              timesActive: 4,
              edges: CL_ALL,
              edgeOpts: { activeRow: 7 },
              legend: LEGEND,
            });
          },
        },
      },
      {
        title: "Todos os intervalos: dois blocos disjuntos",
        body:
          "<p>A floresta inteira na mesma linha do tempo. As duas árvores ocupam blocos que não se tocam, " +
          "<code>[1, 8]</code> e <code>[9, 12]</code>, porque o relógio nunca reinicia.</p>" +
          "<p>Com este desenho, classificar vira leitura direta: uma caixa dentro da outra é ancestral/descendente " +
          "(árvore ou avanço, decidido por π; retorno se a origem é a de dentro); caixas separadas são cruzamento, " +
          "sempre da direita para a esquerda.</p>" +
          "<p>E o que decide quem cai dentro de quem não é sorte: pelo <span class='accent'>teorema do caminho branco</span>, " +
          "w é descendente de v <em>se e somente se</em>, no instante <code>d(v)</code>, existe um caminho dirigido de v até w " +
          "só por vértices ainda brancos. Em <code>d[E]=1</code> o caminho E→F→B estava todo branco, e por isso a caixa de B " +
          "ficou dentro da de E; de E não sai caminho nenhum até C, e por isso C teve de abrir bloco próprio.</p>",
        visual: {
          type: "svg",
          view: VIEW,
          draw: timeline(FOREST, 12, "floresta: raízes E e C", [
            { color: "var(--accent)", label: "árvore de E" },
            { color: "var(--purple)", label: "árvore de C" },
          ]),
        },
      },
      {
        title: "Síntese: classifique pelos intervalos",
        body:
          "<p>d/f: E 1/8, F 2/7, B 3/6, D 4/5, C 9/12, A 10/11. π: F←E, B←F, D←B, A←C; E e C são raízes. " +
          "D→F retorno, E→B avanço, A→B e C→E cruzamento.</p>" +
          "<p>Repare no vértice B: os três arcos que chegam nele são de três classes diferentes. " +
          "A classe não é propriedade do par de vértices — é propriedade do <em>momento</em> em que o arco foi examinado.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            frame(host, {
              marked: ["E", "F", "B", "D", "C", "A"],
              shown: ["EF", "FB", "BD", "DF", "EB", "CA", "AB", "CE"],
              kinds: { EF: "tree", FB: "tree", BD: "tree", DF: "back", EB: "forward", CA: "tree", AB: "cross", CE: "cross" },
              ann: ANN_ALL,
            }, {
              stack: [],
              visited: ["E", "F", "B", "D", "C", "A"],
              times: T_ALL,
              edges: CL_ALL,
              legend: LEGEND,
            });
            if (typeof G.checklist === "function") {
              G.checklist(host, [
                { text: "relógio de 1 a 12 = 2 × 6 vértices", cls: "ok" },
                { text: "4 arcos de árvore = 6 vértices − 2 raízes", cls: "ok" },
                { text: "8 arcos = 4 árvore + 1 retorno + 1 avanço + 2 cruzamento", cls: "ok" },
                { text: "1 retorno ⇒ o dígrafo tem ciclo: F→B→D→F", cls: "ok" },
                { text: "todo cruzamento vai da direita para a esquerda no tempo", cls: "ok" },
              ], { title: "Confira os números deste traço" });
            }
            EX.Content.callout(host, {
              kind: "tip",
              title: "Checklist para classificar um arco v → w",
              html:
                "<ol>" +
                "<li>w branco quando testado → <b>árvore</b>.</li>" +
                "<li>w cinza (aberto na pilha) → <b>retorno</b>; existe ciclo dirigido.</li>" +
                "<li>w preto e <code>[d(w), f(w)] ⊂ [d(v), f(v)]</code> → <b>avanço</b> (π(w) ≠ v).</li>" +
                "<li>w preto e intervalos disjuntos, w à esquerda → <b>cruzamento</b>.</li>" +
                "<li>Confira no fim: nº de arcos de árvore = nº de vértices − nº de raízes.</li>" +
                "</ol>",
            });
          },
        },
      },
    ];
  }

  EX.registry.add({
    id: "gr-dfs-dirigida",
    num: "04",
    subject: "Grafos",
    section: "Busca",
    title: "DFS em grafos dirigidos",
    type: "conceitual",
    tags: ["dfs", "dirigido", "avanço", "cruzamento", "intervalos"],
    hubDesc: "Árvore, retorno, avanço e cruzamento lidos nos intervalos [d, f].",
    statement: "Entenda a DFS em grafo dirigido: classificar arco em árvore, retorno, avanço ou cruzamento só com os intervalos de descoberta e término.",
    provenance: {
      kind: "conceito",
      sourceId: "dfs-dirigida",
      label: "DFS em grafos dirigidos",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
