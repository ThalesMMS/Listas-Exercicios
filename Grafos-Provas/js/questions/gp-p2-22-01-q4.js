/*
 * gp-p2-22-01-q4.js — Atualização O(m) da AGM após remover aresta.
 *
 * O algoritmo é a propriedade do corte aplicada uma única vez: T − e produz o
 * corte (X, Y), e a aresta mínima que o cruza reconstrói a AGM. Os passos
 * mostram o corte com anotação X/Y em cada vértice e a varredura completa.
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

  var ALL = [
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

  var T = ["AD", "CE", "DF", "AB", "BE", "EG"];

  /*
   * Grau e vizinhança DESTE passo — no grafo desenhado (G ou G − e) e na
   * árvore desenhada. Congelar os números do grafo original faria o tooltip
   * contradizer o desenho no passo em que a aresta e é removida.
   */
  function degIn(ids) {
    var d = {};
    NODES.forEach(function (n) { d[n.id] = 0; });
    ALL.forEach(function (e) {
      if (ids.indexOf(e.id) < 0) return;
      d[e.from]++;
      d[e.to]++;
    });
    return d;
  }

  function neighborsIn(drop) {
    var nb = {};
    NODES.forEach(function (n) { nb[n.id] = []; });
    ALL.forEach(function (e) {
      if (e.id === drop) return;
      nb[e.from].push(e.to);
      nb[e.to].push(e.from);
    });
    return nb;
  }

  /* Lados do corte depois de tirar cada aresta de T. */
  var SPLIT = {
    BE: { X: ["A", "B", "D", "F"], Y: ["C", "E", "G"] },
    AD: { X: ["A", "B", "C", "E", "G"], Y: ["D", "F"] },
  };

  var LEGEND = [
    { kind: "tree", label: "aresta de T" },
    { kind: "cut", label: "aresta removida" },
    { color: "var(--yellow)", label: "candidata do corte" },
    { kind: "path", label: "aresta que religa X a Y" },
  ];

  function legendOn(svg) {
    if (typeof G.legendSvg === "function") return G.legendSvg(svg, LEGEND, { corner: "bottom-left" });
    if (typeof G.svgLegend === "function") return G.svgLegend(svg, LEGEND, { y: 16 });
    return null;
  }

  function ask(q, a, opts) {
    return typeof G.ask === "function" ? G.ask(q, a, opts) : "";
  }

  function choice(q, alts, opts) {
    return typeof G.choice === "function" ? G.choice(q, alts, opts) : "";
  }

  function changed(items) {
    return typeof G.changed === "function" ? G.changed(items) : "";
  }

  function sideOf(split, id) {
    if (!split) return null;
    return split.X.indexOf(id) >= 0 ? "X" : "Y";
  }

  function nodesFor(split, ids, drop) {
    var dT = degIn(ids || T);
    var nb = neighborsIn(drop);
    return NODES.map(function (n) {
      var c = G.clone(n);
      var s = sideOf(split, n.id);
      var viz = nb[n.id].slice().sort();
      var grau = "grau " + viz.length + " no grafo deste passo (" + viz.join(", ") +
        "); grau " + dT[n.id] + " na árvore deste passo";
      c.title = s
        ? "Vértice " + n.id + " — componente " + s + " de T − e; " + grau
        : "Vértice " + n.id + " — " + grau;
      if (s) c.note = s;
      return c;
    });
  }

  function mark(ids, extra) {
    extra = extra || {};
    return ALL.map(function (e) {
      var c = G.clone(e);
      var base = "{" + e.from + "," + e.to + "} custo " + e.weight;
      c.title = base + (ids.indexOf(e.id) >= 0 ? " — está em T" : " — fora de T");
      if (ids.indexOf(e.id) >= 0) c.kind = "tree";
      if (extra.drop === e.id) {
        c.kind = "cut";
        c.dashed = true;
        c.title = base + " — removida do grafo (é o e do enunciado)";
      }
      if (extra.add === e.id) {
        c.kind = "path";
        c.title = base + " — entrou no lugar de e: mínima do corte";
      }
      if (extra.cross && extra.cross.indexOf(e.id) >= 0) {
        c.title = base + " — cruza o corte (X, Y): candidata";
      }
      return c;
    });
  }

  function tree(svg, o) {
    o = o || {};
    var drop = o.extra && o.extra.drop;
    G.drawTree(svg, { nodes: nodesFor(o.split, o.ids, drop), edges: mark(o.ids || T, o.extra) }, {
      view: VIEW,
      activeEdges: o.edges || [],
      highlight: o.split ? o.split.X : [],
      marked: o.split ? o.split.Y : [],
      focus: !!o.focus,
    });
    if (o.legend) legendOn(svg);
  }

  /* Varredura da questão: todas as arestas de G − BE, na ordem de E. */
  function sweepRows() {
    var split = SPLIT.BE;
    return ALL.filter(function (e) { return e.id !== "BE"; }).map(function (e) {
      var a = sideOf(split, e.from), b = sideOf(split, e.to);
      var cross = a !== b;
      return [
        e.from + "–" + e.to,
        String(e.weight),
        a,
        b,
        cross ? "sim" : "não",
      ];
    });
  }

  function build() {
    return [
      G.svgStep(
        "O que entra, o que sai e o teto de tempo",
        "<p>Entrada: G = (V, E) não-direcionado, conexo, com custos positivos; uma AGM T de G, com V(T) = V e |E<sub>T</sub>| = |V| − 1; e uma aresta e = {v, w} ∈ E. Objetivo: devolver uma AGM de G − e <em>reaproveitando</em> T.</p>" +
          "<p>Restrição de complexidade: O(m), com m = |E| (e n = |V|). Recalcular Prim ou Kruskal do zero custa O(m log n) e é explicitamente desconsiderado — a ordenação das arestas é justamente o que não podemos pagar de novo.</p>" +
          "<p>Exemplo de trabalho: o grafo da Q1, com T = {AD, CE, DF, AB, BE, EG} em verde, custo 39.</p>",
        VIEW,
        function (svg) { tree(svg, { legend: true }); }
      ),
      G.domStep(
        "Uma pergunta decide tudo: e ∈ T?",
        "<p>Só existem dois casos, e eles não se misturam. Se a aresta removida nunca fez parte da árvore, a árvore sobrevive intacta; se fazia parte, a árvore se parte em exatamente duas componentes — nunca três, porque tirar uma aresta de uma árvore com n−1 arestas deixa n−2, e isso é uma floresta de dois pedaços.</p>" +
          "<p>Guardar um bit “está em T” por aresta faz o teste custar O(1); mesmo varrendo E para descobrir, o custo continua O(m).</p>" +
          ask(
            "No caso e ∉ T é fácil ver que T continua <em>geradora</em> de G − e. Por que ela continua <em>mínima</em>?",
            "<p>Porque o conjunto de concorrentes só encolheu. Toda árvore geradora de G − e também é árvore geradora de G, e T já era a mais barata entre todas as de G — logo nenhuma árvore de G − e custa menos que T. Junte com o fato de que T sobrevive em G − e (nenhuma de suas arestas foi removida) e T é AGM de G − e.</p>",
            {
              tag: "Antes de avançar",
              hint: "<p>Compare os dois conjuntos de árvores geradoras, o de G e o de G − e: um está contido no outro. Em qual sentido?</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["caso", "o que acontece com T", "ação", "tempo"],
            rows: [
              ["e ∉ T", "T ⊆ G − e e continua geradora", "devolver T sem tocar em nada", "O(1) com marcação; O(m) para testar"],
              ["e ∈ T", "T − e vira duas componentes X ∋ v e Y ∋ w", "religar X e Y pela aresta mínima do corte", "O(n) + O(m) = O(m)"],
            ],
          });
        }
      ),
      G.svgStep(
        "Caso 1: remover BC, que está fora de T",
        "<p>BC ∉ T. Como T ⊆ G − BC e T já liga todos os 7 vértices, T continua sendo árvore geradora de G − BC — e continua mínima, porque o conjunto de árvores candidatas só diminuiu.</p>" +
          "<p>Nova AGM = T, custo 39. Nenhuma varredura, nenhuma busca: só a resposta do teste de pertinência.</p>",
        VIEW,
        function (svg) {
          tree(svg, { extra: { drop: "BC" }, edges: [["B", "C"]] });
        }
      ),
      G.svgStep(
        "Caso 2: remover BE parte T em X e Y",
        "<p>BE ∈ T. Rode BFS (ou DFS) em <strong>T − BE</strong>, não em G, a partir de B: X = {A, B, D, F}. O resto é Y = {C, E, G}. Isso custa O(n), porque T − e tem só n − 2 arestas.</p>" +
          "<p>A etiqueta sob cada vértice mostra o lado. Qualquer árvore geradora de G − BE precisa voltar a ligar X a Y com <em>exatamente uma</em> aresta — duas criariam ciclo, nenhuma deixaria o grafo desconexo.</p>" +
          ask(
            "Antes da próxima tela: quantas das 10 arestas de G − BE cruzam o corte (X, Y)?",
            "<p><strong>Quatro</strong>: BC (8), EF (8), FG (11) e DE (15). O teste é ponta a ponta, <code>lado[u] ≠ lado[v]</code>. AB, AD, BD e DF têm as duas pontas em X = {A, B, D, F}; CE e EG têm as duas em Y = {C, E, G}.</p>",
            {
              tag: "Preveja",
              hint: "<p>Percorra Y = {C, E, G} e, para cada um, liste os vizinhos que caíram em X.</p>",
            }
          ),
        VIEW,
        function (svg) {
          tree(svg, {
            ids: T.filter(function (id) { return id !== "BE"; }),
            extra: { drop: "BE" },
            split: SPLIT.BE,
          });
        }
      ),
      G.domStep(
        "A regra: propriedade do corte",
        "<p>Dado o corte (X, Y), a aresta de menor custo que o cruza pertence a alguma AGM de G − e. Este é o único fato que o algoritmo usa.</p>" +
          "<p>Justificativa por troca: seja g a aresta de menor custo do corte e T′ uma AGM de G − e que <em>não</em> contenha g. Inserir g em T′ cria um ciclo; como g cruza o corte, o ciclo precisa atravessá-lo de volta, ou seja, contém alguma outra aresta f ∈ T′ do corte. Pela minimalidade de g, custo(f) ≥ custo(g), então T′ − f + g continua árvore geradora e não custa mais. Logo <em>alguma</em> AGM usa g — e todas usam quando g é a única mínima do corte.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Invariante que sustenta o passo",
            html: "T − e já é uma floresta mínima dentro de cada componente (é subconjunto de uma AGM). Falta apenas a aresta que religa as duas: a mínima do corte.",
          });
          G.legend(host, LEGEND, { title: "Cores do diagrama" });
        }
      ),
      G.svgStep(
        "Quem cruza o corte (X, Y)",
        "<p>Em amarelo, as quatro arestas de G − BE com uma ponta em X e outra em Y: BC (8), EF (8), FG (11) e DE (15). Todas as demais têm as duas pontas do mesmo lado e são inúteis aqui, por mais leves que sejam — AD custa 5 e não serve.</p>" +
          "<p>Perceba que o teste é local: para cada aresta, comparar o lado das duas pontas. É por isso que uma passada por E resolve.</p>",
        VIEW,
        function (svg) {
          tree(svg, {
            ids: T.filter(function (id) { return id !== "BE"; }),
            extra: { drop: "BE", cross: ["BC", "EF", "FG", "DE"] },
            split: SPLIT.BE,
            edges: ["BC", "EF", "FG", "DE"],
            legend: true,
          });
        }
      ),
      G.domStep(
        "A varredura O(m), aresta por aresta",
        "<p>Marque o lado de cada vértice num vetor <code>lado[]</code> durante a BFS. Depois percorra E uma vez, mantendo apenas o menor custo entre as arestas com <code>lado[a] ≠ lado[b]</code>. São 10 comparações aqui; em geral, m − 1.</p>" +
          "<p>Mínimo do corte: 8, com empate entre BC e EF. Qualquer uma das duas reconstrói uma AGM — de mesmo custo.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["aresta", "custo", "lado de u", "lado de v", "cruza (X,Y)?"],
            rows: sweepRows(),
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha típica",
            html: "Duas confusões custam a questão: (1) escolher pelo peso em vez de escolher pelo corte — as mais baratas que sobraram são AD (5), CE (5) e DF (6), e as três têm as duas pontas do mesmo lado (AD e DF dentro de X, CE dentro de Y), logo não religam nada; estar <em>fora</em> de T também não basta: no próximo exemplo (remover AD) a aresta BC (8) está fora de T e mesmo assim não cruza o corte; (2) achar que o custo novo é “o próximo peso da fila de Kruskal”. O custo novo é sempre custo(T) − custo(e) + custo(g) — aqui 39 − 7 + 8 — e nunca diminui, porque toda aresta de T é mínima no corte que ela mesma fecha: custo(g) ≥ custo(e).",
          });
        }
      ),
      G.svgStep(
        "Religar por BC: custo 39 − 7 + 8 = 40",
        "<p>(T − BE) ∪ {BC} volta a ter 6 arestas para 7 vértices e a conectar tudo, então é árvore geradora; pela propriedade do corte, é mínima em G − BE.</p>" +
          "<p>Custo <span class='accent'>40</span>. Escolher EF em vez de BC daria outra árvore, também de custo 40 — a AGM deixa de ser única exatamente por causa do empate.</p>" +
          changed([
            "BE saiu do grafo (tracejada em vermelho) e saiu de T",
            "BC entrou em T: X e Y voltaram a ser uma componente só",
            "custo: 39 − 7 + 8 = 40 (nunca diminui ao remover aresta)",
          ]),
        VIEW,
        function (svg) {
          tree(svg, {
            ids: T.filter(function (id) { return id !== "BE"; }).concat(["BC"]),
            extra: { drop: "BE", add: "BC" },
            edges: [["B", "C"]],
            legend: true,
          });
        }
      ),
      G.svgStep(
        "Segundo exemplo: remover AD",
        "<p>AD ∈ T. BFS em T − AD: X = {A, B, C, E, G} e Y = {D, F}. Cruzam o corte BD (9), DE (15), EF (8) e FG (11).</p>" +
          "<p>Mínima: EF (8). Nova AGM = (T − AD) ∪ {EF}, custo 39 − 5 + 8 = <span class='accent'>42</span>. Mesmo algoritmo, corte diferente, resposta diferente.</p>" +
          choice("Qual aresta entra no lugar de AD?", [
            { text: "<code>BC</code>, custo 8", why: "<p>Empata em custo com EF e está fora de T, mas B e C estão os <strong>dois</strong> em X = {A, B, C, E, G}: BC não religa nada, só fecharia um ciclo. É a armadilha de pegar “a mais barata fora de T” sem testar o corte.</p>" },
            { text: "<code>EF</code>, custo 8", ok: true, why: "<p>E ∈ X, F ∈ Y: cruza o corte e é a mais barata das que cruzam (as outras são BD 9, FG 11 e DE 15).</p>" },
            { text: "<code>DF</code>, custo 6", why: "<p>É a mais barata que toca D, mas D e F ficaram juntos em Y — e DF continua em T. Aresta interna a um lado nunca reconecta o corte.</p>" },
            { text: "<code>BD</code>, custo 9", why: "<p>Cruza mesmo o corte (B ∈ X, D ∈ Y), mas a varredura guarda o <em>mínimo</em>, e 8 &lt; 9.</p>" },
          ], { tag: "Escolha e só então confira" }),
        VIEW,
        function (svg) {
          tree(svg, {
            ids: T.filter(function (id) { return id !== "AD"; }).concat(["EF"]),
            extra: { drop: "AD", add: "EF" },
            split: SPLIT.AD,
            edges: [["E", "F"]],
          });
        }
      ),
      G.domStep(
        "Algoritmo e conta do tempo",
        "<p>Escrito de uma vez, com o custo de cada linha ao lado. O total é O(n + m) = O(m), porque o grafo é conexo e portanto m ≥ n − 1.</p>",
        function (host) {
          EX.Content.code(host, {
            lang: "py",
            code:
              "AtualizaAGM(G, T, e = {v, w}):\n" +
              "    if e not in T:                 # teste de pertinencia: O(1) com marca\n" +
              "        return T                   # T ja e AGM de G - e\n" +
              "    X = componentes_de(v, T - e)   # BFS/DFS na arvore: O(n)\n" +
              "    lado[u] = X ou Y para todo u   # vetor de lados: O(n)\n" +
              "    g = None\n" +
              "    for f = {a, b} in E - {e}:     # varredura unica: O(m)\n" +
              "        if lado[a] != lado[b]:     # f cruza o corte (X, Y)\n" +
              "            if g is None or custo(f) < custo(g):\n" +
              "                g = f\n" +
              "    if g is None:\n" +
              "        return 'G - e e desconexo: nao existe arvore geradora'\n" +
              "    return (T - e) + g             # custo: custo(T) - custo(e) + custo(g)",
            active: [7, 8],
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Caso de borda",
            html: "Se nenhuma aresta cruza o corte, e era uma <strong>ponte</strong> de G: G − e é desconexo e não existe árvore geradora, apenas uma floresta geradora mínima (uma AGM por componente). Diga isso na prova — é o único caso em que o algoritmo não devolve árvore.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Um teste de pertinência, uma busca na árvore e uma varredura das arestas: O(n + m) = O(m), sem reordenar nada.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Se e ∉ T, devolva T. Se e ∈ T, obtenha X e Y por BFS em T − e (O(n)), varra E − {e} uma vez (O(m)) guardando a aresta g de menor custo com <code>lado[a] ≠ lado[b]</code> e devolva (T − e) ∪ {g}, de custo custo(T) − custo(e) + custo(g). Exemplos: tirar BE → custo 40 (BC ou EF); tirar AD → custo 42 (EF); tirar BC → T inalterada, custo 39.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Enunciado que dá uma AGM pronta e proíbe recalcular está pedindo <em>propriedade do corte</em>. O par de perguntas é sempre o mesmo: qual corte a operação cria, e qual é a aresta mínima que o cruza? Na remoção de aresta, o corte vem de T − e; na inserção de uma aresta nova, o ciclo fundamental é que manda (troque pela maior aresta do ciclo, se ela for mais cara).",
          });
          G.checklist(host, [
            { text: "os dois casos (e ∈ T e e ∉ T) estão tratados, e nenhum recalcula AGM", cls: "ok" },
            { text: "a busca por X roda em T − e, não em G — é o que garante O(n)", cls: "ok" },
            { text: "uma única varredura de E; nada é reordenado", cls: "ok" },
            { text: "a nova árvore tem |V| − 1 = 6 arestas e é conexa", cls: "ok" },
            { text: "caso de borda declarado: e ponte ⇒ G − e desconexo, sem árvore geradora", cls: "ok" },
            { text: "exemplo de uso presente, como o enunciado exige", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-22-01-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 2 · 2022/1",
    title: "Atualizar a AGM em O(m)",
    type: "computacional",
    tags: ["agm", "corte", "atualizacao"],
    hubDesc: "Reconectar as duas componentes de T−e pela aresta mínima do corte, sem Kruskal do zero.",
    statement:
      "<p>Seja T = (V<sub>T</sub>, E<sub>T</sub>) uma AGM de um grafo não-direcionado conexo G = (V, E) com custos positivos nas arestas, em que V<sub>T</sub> = V(G), E<sub>T</sub> ⊆ E(G) e |E<sub>T</sub>| = |V<sub>T</sub>| − 1. Forneça um algoritmo (passo a passo) para encontrar uma nova AGM do grafo após a remoção de uma de suas arestas, isto é, obter AGM de G − e, em que e representa uma aresta qualquer de G, isto é, e = {v, w} ∈ E(G). Além disso, forneça um exemplo de uso de seu método.</p>" +
      "<p>Seu algoritmo deve obrigatoriamente obter a nova AGM a partir da anterior em um tempo O(m), em que m representa o número de arestas de G (soluções que calculem novamente a AGM desde o início serão desconsideradas).</p>" +
      "<p>Exemplo amarrado ao grafo da Q1: T = {AD, CE, DF, AB, BE, EG}, custo 39.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-22-01-q4",
      label: "2ª avaliação 2022/1 · Q4",
      exam: "p2-22-01",
      item: "q4",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
