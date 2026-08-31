/*
 * gp-p2-22-01-q3.js — Fluxo máximo e corte mínimo, 2ª avaliação 2022/1 Q3.
 *
 * Cada caminho aumentante aparece isolado (focus), com a folga de cada arco no
 * tooltip, e o corte sai da BFS que falha — não de um chute sobre o desenho.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "s", x: 80, y: 200, role: "source" },
    { id: "1", x: 260, y: 90 },
    { id: "3", x: 260, y: 310 },
    { id: "2", x: 480, y: 90 },
    { id: "4", x: 480, y: 310 },
    { id: "t", x: 680, y: 200, role: "sink" },
  ];

  var ROLE = {
    s: "fonte s — todo o fluxo nasce aqui; nada entra",
    t: "sumidouro t — todo o fluxo morre aqui; nada sai",
    "1": "vértice interno 1 — conservação: o que entra por s→1 tem de sair por 1→2",
    "2": "vértice interno 2 — recebe de 1 e de 4; escoa por 2→t (e por 2→3)",
    "3": "vértice interno 3 — recebe de s e de 2; escoa por 3→1 e 3→4",
    "4": "vértice interno 4 — recebe de 3; escoa por 4→2 e 4→t",
  };

  /*
   * O passo da residual desenha OUTRO grafo (arcos de ida e de volta). Reusar
   * ROLE ali descreveria a rede original enquanto a tela mostra a residual —
   * o erro clássico de tooltip. Daí um mapa próprio.
   */
  var RES_ROLE = {
    s: "s na residual — ainda dá para empurrar 4 por s→1 e 2 por s→3",
    t: "t na residual — 2→t ainda tem folga 1, mas 2 é inalcançável a partir de s: não há caminho aumentante",
    "1": "1 na residual — 1→2 está saturada; de 1 só sai o arco de volta 1→s (12)",
    "2": "2 na residual — nenhum arco de S chega aqui: 1→2 e 4→2 estão saturadas; só t→2 aponta para 2",
    "3": "3 na residual — chega por s→3 (folga 2); ainda saem 3→1 (4) e 3→4 (3)",
    "4": "4 na residual — chega por 3→4 (folga 3); 4→2 e 4→t saturadas, sobra só a volta 4→3",
  };

  var RES_LEGEND = [
    { kind: "residual-fwd", label: "ida: folga c − f" },
    { kind: "residual-bwd", label: "volta: desfaz f" },
  ];

  var CAP = [
    { from: "s", to: "1", capacity: 16, id: "s1" },
    { from: "s", to: "3", capacity: 13, id: "s3" },
    { from: "1", to: "2", capacity: 12, id: "12" },
    { from: "2", to: "3", capacity: 9, id: "23" },
    { from: "2", to: "t", capacity: 20, id: "2t" },
    { from: "3", to: "1", capacity: 4, id: "31" },
    { from: "3", to: "4", capacity: 14, id: "34" },
    { from: "4", to: "2", capacity: 7, id: "42" },
    { from: "4", to: "t", capacity: 4, id: "4t" },
  ];

  var PATHS = [
    { nodes: ["s", "1", "2", "t"], d: 12, flow: 12 },
    { nodes: ["s", "3", "4", "t"], d: 4, flow: 16 },
    { nodes: ["s", "3", "4", "2", "t"], d: 7, flow: 23 },
  ];

  /* Fluxos acumulados após 0, 1, 2, 3 aumentantes (Edmonds-Karp). */
  var F = [
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [12, 0, 12, 0, 12, 0, 0, 0, 0],
    [12, 4, 12, 0, 12, 0, 4, 0, 4],
    [12, 11, 12, 0, 19, 0, 11, 7, 4],
  ];

  var SIDE = { s: "S", "1": "S", "3": "S", "4": "S", "2": "T", t: "T" };

  function withFlow(f) {
    var map = {
      s1: f[0] || 0, s3: f[1] || 0, "12": f[2] || 0, "23": f[3] || 0, "2t": f[4] || 0,
      "31": f[5] || 0, "34": f[6] || 0, "42": f[7] || 0, "4t": f[8] || 0,
    };
    return CAP.map(function (e) {
      var c = G.clone(e);
      c.flow = map[e.id] || 0;
      c.title = e.from + "→" + e.to + ": capacidade " + e.capacity +
        ", fluxo " + c.flow + ", folga " + (e.capacity - c.flow) +
        (e.capacity === c.flow ? " (saturada)" : "");
      return c;
    });
  }

  function nodesFor(notes) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = notes === "reach" ? RES_ROLE[n.id] : ROLE[n.id];
      if (notes === "side") c.note = SIDE[n.id];
      else if (notes === "reach") c.note = SIDE[n.id] === "S" ? "alcança" : "bloqueado";
      return c;
    });
  }

  /* Arcos da residual final, cada um com o que o número sozinho não diz. */
  function residualFor() {
    var src = withFlow(F[3]);
    var byBase = {};
    src.forEach(function (e) { byBase[e.id] = e; });
    return G.residualEdges(src).map(function (r) {
      var c = G.clone(r);
      var id = String(r.id);
      var bwd = id.indexOf("-bwd") >= 0;
      var e = byBase[id.replace("-fwd", "").replace("-bwd", "")];
      if (!e) return c;
      c.title = bwd
        ? r.from + "→" + r.to + " (volta): dá para devolver até " + e.flow +
          " das unidades já enviadas por " + e.from + "→" + e.to
        : r.from + "→" + r.to + " (ida): folga " + (e.capacity - e.flow) +
          " (fluxo " + e.flow + " de " + e.capacity + ")";
      return c;
    });
  }

  function ask(q, a, opts) {
    return typeof G.ask === "function" ? G.ask(q, a, opts) : "";
  }

  function choice(q, alts, opts) {
    return typeof G.choice === "function" ? G.choice(q, alts, opts) : "";
  }

  function legendOn(svg, items) {
    if (typeof G.svgLegend === "function") return G.svgLegend(svg, items, { corner: "bottom-left" });
    return null;
  }

  function pathEdges(p) {
    var out = [];
    var i;
    for (i = 0; i < p.nodes.length - 1; i++) out.push([p.nodes[i], p.nodes[i + 1]]);
    return out;
  }

  function net(svg, f, o) {
    o = o || {};
    G.drawFlow(svg, { nodes: nodesFor(o.notes), edges: withFlow(f) }, {
      view: VIEW,
      directed: true,
      active: o.active || [],
      highlight: o.highlight || [],
      activeEdges: o.edges || [],
      focus: !!o.focus,
      residual: !!o.residual,
      cut: o.cut,
    });
  }

  function build() {
    return [
      G.svgStep(
        "A rede antes de qualquer fluxo",
        "<p>Uma rede de fluxo tem duas restrições e nada mais: <strong>capacidade</strong> (0 ≤ f(u,v) ≤ c(u,v)) e <strong>conservação</strong> (em todo vértice que não é s nem t, o que entra sai). Cada rótulo mostra <code>fluxo/capacidade</code>, começando em 0.</p>" +
          "<p>Confira a orientação antes de calcular, porque é onde se perde a questão: 3→1 sobe com 4, 2→3 desce à esquerda com 9 e 4→2 sobe com 7. Não existem 1→3 nem 3→2.</p>",
        VIEW,
        function (svg) { net(svg, F[0], {}); }
      ),
      G.domStep(
        "Duas cotas superiores de graça",
        "<p>Todo corte s-t limita o fluxo por cima. Antes de procurar caminhos, olhe os dois cortes triviais: o que isola s e o que isola t.</p>" +
          "<p>Isolar s custa 16 + 13 = 29; isolar t custa 20 + 4 = 24. Logo o fluxo máximo é no máximo <strong>24</strong> — e, se algum corte de capacidade menor aparecer, ele passa a ser o teto.</p>" +
          ask(
            "Esse corte de 24 já prova que o fluxo máximo vale 24?",
            "<p>Não. Um corte só entrega uma <strong>desigualdade</strong>: valor(f) ≤ c(S, T) para <em>todo</em> corte s-t. O teorema max-flow/min-cut só fecha a questão quando existe um fluxo e um corte com o <strong>mesmo</strong> valor. Aqui o máximo vai dar 23, então o corte de 24 não era o mínimo — falta achar o que empata com o fluxo.</p>",
            {
              tag: "Antes de avançar",
              hint: "<p>Pergunte o que prova <em>otimalidade</em>: a desigualdade sozinha, ou a igualdade entre um fluxo e um corte?</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["corte", "S", "arestas S→T", "capacidade"],
            rows: [
              ["isola a fonte", "{s}", "(s,1) 16, (s,3) 13", "29"],
              ["isola o sumidouro", "{s,1,2,3,4}", "(2,t) 20, (4,t) 4", "24"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Para que serve a cota",
            html: "Se o seu Ford-Fulkerson parar num valor <em>maior</em> que 24, há erro de conta. Se parar bem abaixo, provavelmente sobrou caminho aumentante sem enxergar.",
          });
        }
      ),
      G.svgStep(
        "1º aumentante: a BFS entrega s→1→2→t",
        "<p>Edmonds-Karp é Ford-Fulkerson com a escolha fixada: BFS na rede residual, ou seja, sempre o caminho aumentante com <strong>menos arestas</strong>. Explorando s,1,2,3,4,t nessa ordem, a BFS fecha s→1→2→t.</p>" +
          "<p>O gargalo é o menor resíduo do caminho: min(16, 12, 20) = <strong>12</strong>, imposto por 1→2.</p>",
        VIEW,
        function (svg) {
          net(svg, F[0], {
            active: PATHS[0].nodes, edges: pathEdges(PATHS[0]), focus: true,
          });
        }
      ),
      G.svgStep(
        "Aumenta 12 e a aresta 1→2 satura",
        "<p>Somar δ = 12 em <em>todas</em> as arestas do caminho de uma vez é o que preserva a conservação: 1 recebe 12 e entrega 12, o mesmo em 2.</p>" +
          "<p>Agora 1→2 está 12/12: folga zero, some da rede residual de ida. Fluxo acumulado = 12.</p>",
        VIEW,
        function (svg) {
          net(svg, F[1], {
            active: PATHS[0].nodes, edges: pathEdges(PATHS[0]), focus: true,
          });
        }
      ),
      G.svgStep(
        "2º aumentante: s→3→4→t com δ = 4",
        "<p>Com 1→2 saturada, o ramo de cima morre em 1 e a BFS desce: s→3→4→t. Folgas 13, 14 e 4 ⇒ δ = min = <strong>4</strong>, imposto por 4→t.</p>" +
          "<p>4→t vira 4/4. Fluxo acumulado = 16 — ainda abaixo do teto 24, então continue procurando.</p>" +
          choice("Com 1→2 e 4→t saturadas, ainda existe caminho aumentante?", [
            { text: "Não: os dois arcos que entram em t estão fechados", why: "<p>Só 4→t fechou. 2→t levou 12 dos seus 20 e ainda tem 8 de folga — o problema é chegar em 2, não sair dele.</p>" },
            { text: "Sim: <code>s→1→2→t</code> outra vez, usando a folga de s→1", why: "<p>s→1 realmente tem folga 4, mas 1→2 está em 12/12 e o caminho morre em 1. O gargalo é o <em>mínimo</em> do caminho inteiro, não a folga da primeira aresta.</p>" },
            { text: "Sim: <code>s→3→4→2→t</code>", ok: true, why: "<p>4 continua escoando por 4→2 (folga 7) e 2 ainda tem 8 de folga para t. Quando os caminhos de 3 arestas morrem, a BFS aceita o de 4.</p>" },
            { text: "Sim: <code>s→1→2→3→4→t</code>", why: "<p>2→3 (folga 9) e 3→4 (folga 10) estão livres, mas o caminho começa por 1→2, que está saturada — e a última aresta, 4→t, também.</p>" },
          ], { tag: "Decida e só então avance" }),
        VIEW,
        function (svg) {
          net(svg, F[2], {
            active: PATHS[1].nodes, edges: pathEdges(PATHS[1]), focus: true,
          });
        }
      ),
      G.svgStep(
        "3º aumentante: s→3→4→2→t com δ = 7",
        "<p>4→t está saturada, mas 4 ainda escoa por 4→2, e 2 ainda tem 8 de folga para t. A BFS aceita um caminho de 4 arestas: s→3→4→2→t.</p>" +
          "<p>Folgas: s→3 = 13 − 4 = 9, 3→4 = 14 − 4 = 10, 4→2 = 7, 2→t = 20 − 12 = 8. δ = <strong>7</strong>, imposto por 4→2. Fluxo acumulado = <strong>23</strong>.</p>",
        VIEW,
        function (svg) {
          net(svg, F[3], {
            active: PATHS[2].nodes, edges: pathEdges(PATHS[2]), focus: true,
          });
        }
      ),
      G.svgStep(
        "A BFS na residual morre em {s, 1, 3, 4}",
        "<p>Critério de parada: não existir caminho de s a t na rede <strong>residual</strong> — onde cada aresta com fluxo f e capacidade c gera um arco de ida (c − f) e um de volta (f).</p>" +
          "<p>Saindo de s: sobra 4 para 1 e 2 para 3; de 3 sobram 3 para 4 (e 4 para 1, que já foi alcançado). E aí trava — 1→2, 4→2 e 4→t estão saturadas. Os alcançáveis são exatamente {s, 1, 3, 4}.</p>" +
          "<p>Este desenho não é mais a rede do enunciado: cada aresta virou até dois arcos, o de ida (folga) e o de volta (fluxo já enviado, que pode ser desfeito). Passe o mouse num arco para ler qual dos dois ele é.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodesFor("reach"), edges: residualFor() }, {
            view: VIEW,
            directed: true,
            highlight: ["s", "1", "3", "4"],
            focus: true,
          });
          legendOn(svg, RES_LEGEND);
        }
      ),
      G.domStep(
        "Por que a fronteira não abre",
        "<p>Só três arcos saem do conjunto alcançável, e os três estão saturados. É essa saturação simultânea que prova a otimalidade — não o cansaço de procurar caminhos.</p>" +
          "<p>Os arcos de volta da residual (2→1, 2→4, t→4, t→2) existem, mas só servem a quem já chegou do outro lado; eles não ajudam a sair de S.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["arco da fronteira", "fluxo/cap", "folga", "atravessa?"],
            rows: [
              ["1 → 2", "12/12", "0", "não (saturado)"],
              ["4 → 2", "7/7", "0", "não (saturado)"],
              ["4 → t", "4/4", "0", "não (saturado)"],
            ],
          });
          G.legend(host, [
            { color: "var(--green)", label: "lado da fonte (S)" },
            { color: "var(--red)", label: "lado do sumidouro (T)" },
            { kind: "cut", label: "aresta do corte" },
          ], { title: "Cores do diagrama" });
        }
      ),
      G.svgStep(
        "O corte mínimo é o próprio conjunto alcançável",
        "<p>Tome S = {s, 1, 3, 4} (os alcançáveis) e T = {2, t}. O desenho tracejou as <strong>quatro</strong> arestas que atravessam a partição, mas a capacidade do corte soma só as que vão de S <em>para</em> T: (1,2) com 12, (4,2) com 7 e (4,t) com 4 — total <strong>12 + 7 + 4 = 23</strong>. A quarta tracejada é (2,3), que atravessa no sentido contrário.</p>" +
          "<p>Capacidade do corte igual ao valor do fluxo ⇒ pelo teorema max-flow/min-cut, os dois são ótimos. Esse é o certificado que a prova cobra.</p>" +
          choice("A aresta (2,3), de capacidade 9, entra na capacidade do corte?", [
            { text: "Sim: ela atravessa a partição, então o corte vale 23 + 9 = 32", why: "<p>Atravessa, mas no sentido T→S. c(S, T) é a soma das capacidades dos arcos que <em>saem</em> de S. Somar 9 daria 32 e quebraria a igualdade com o fluxo 23 — justamente o certificado que a questão pede.</p>" },
            { text: "Não: (2,3) vai de T para S, e c(S,T) só conta arcos S→T", ok: true, why: "<p>Isso. Os arcos de volta aparecem no <em>valor</em> do fluxo através do corte (subtraídos: f(S,T) − f(T,S) = 23 − 0), nunca na capacidade.</p>" },
            { text: "Não: (2,3) está com fluxo 0, e aresta sem fluxo não pertence ao corte", why: "<p>A conclusão acerta por acidente. Fluxo zero não exclui uma aresta do corte — (1,2) entraria na soma mesmo se estivesse vazia, porque capacidade não depende de fluxo. O que exclui (2,3) é a orientação.</p>" },
          ], { tag: "Decida e só então confira" }),
        VIEW,
        function (svg) {
          net(svg, F[3], {
            cut: { nodes: ["s", "1", "3", "4"] },
            highlight: ["s", "1", "3", "4"],
            notes: "side",
          });
        }
      ),
      G.domStep(
        "Conferência aresta a aresta",
        "<p>Duas checagens rápidas: nenhum fluxo passa da capacidade, e cada vértice interno tem entrada igual a saída (1: 12 e 12; 3: 11 e 11; 4: 11 e 11; 2: 19 e 19).</p>" +
          "<p>Saindo de s: 12 + 11 = 23. Chegando em t: 19 + 4 = 23. Bate com o corte.</p>",
        function (host) {
          G.flowTable(host, withFlow(F[3]));
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha do corte",
            html: "A capacidade do corte soma <strong>só</strong> as arestas que vão de S para T. A aresta (2,3) atravessa no sentido T→S: sua capacidade 9 <em>não</em> entra na conta (quem soma 9 chega a 32 e quebra a igualdade com o fluxo). Arestas de volta contam como fluxo zero atravessando, não como capacidade.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Fluxo máximo 23, atingido por três caminhos aumentantes, e o corte de capacidade mínima é o conjunto alcançável na residual.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Fluxo máximo <strong>23</strong>. Corte S = {s, 1, 3, 4}, T = {2, t}. Arestas do corte (1,2), (4,2), (4,t) com capacidades 12, 7 e 4.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Pediu fluxo máximo <em>e</em> corte mínimo? Entregue os caminhos com o δ de cada um, a rede residual final, o conjunto alcançável a partir de s (que já é o S do corte) e a soma das capacidades S→T. Outra sequência de caminhos aumentantes é aceitável — o valor 23 não muda.",
          });
          G.checklist(host, [
            { text: "0 ≤ f(u,v) ≤ c(u,v) em todas as 9 arestas", cls: "ok" },
            { text: "conservação em 1, 2, 3 e 4 (12/12, 19/19, 11/11, 11/11)", cls: "ok" },
            { text: "sai de s 23 = chega em t 23", cls: "ok" },
            { text: "nenhum caminho de s a t na residual — s alcança só {s, 1, 3, 4}", cls: "ok" },
            { text: "c(S,T) = 23 = valor do fluxo: fluxo máximo e corte mínimo, os dois provados", cls: "ok" },
            { text: "a capacidade do corte somou apenas arcos S→T; (2,3) ficou de fora", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-22-01-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 2 · 2022/1",
    title: "Fluxo máximo e corte s-t",
    type: "computacional",
    tags: ["fluxo", "corte-minimo", "edmonds-karp", "residual"],
    hubDesc: "Três caminhos aumentantes até fluxo 23 e o corte residual-fonte.",
    statement:
      "<p>Considerando a rede de fluxo abaixo, determinar o valor do fluxo máximo e as arestas do corte s-t de capacidade mínima. É obrigatório demonstrar passo a passo o método utilizado para cálculo de fluxo máximo.</p>" +
      "<p>Vértices s, 1, 2, 3, 4, t. Capacidades:</p>" +
      "<ul>" +
      "<li>s→1: 16, s→3: 13</li>" +
      "<li>1→2: 12, 2→3: 9, 2→t: 20</li>" +
      "<li>3→1: 4, 3→4: 14</li>" +
      "<li>4→2: 7, 4→t: 4</li>" +
      "</ul>" +
      "<p>Layout: s à esquerda; 1 acima de 3; 2 acima de 4; t à direita.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-22-01-q3",
      label: "2ª avaliação 2022/1 · Q3",
      exam: "p2-22-01",
      item: "q3",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
