/*
 * gr-emparelhamento.js — Matching: livres/saturados, alternante/aumentante, Berge.
 * Maximal ≠ máximo. Fonte: slide 19; árvore da Prova 3 (Berge).
 *
 * R16: foco por passo (focus/dim) nas tentativas de aumentante, tooltips por
 * vértice/aresta (title) e legenda nos passos com mais de duas cores.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var P4_NODES = [
    { id: "1", x: 120, y: 220 },
    { id: "2", x: 290, y: 220 },
    { id: "3", x: 470, y: 220 },
    { id: "4", x: 640, y: 220 },
  ];
  var P4_EDGES = [
    { from: "1", to: "2" },
    { from: "2", to: "3" },
    { from: "3", to: "4" },
  ];
  var TREE_NODES = [
    { id: "1", x: 400, y: 80 },
    { id: "2", x: 120, y: 195 },
    { id: "3", x: 285, y: 195 },
    { id: "4", x: 560, y: 195 },
    { id: "5", x: 90, y: 330 },
    { id: "6", x: 205, y: 330 },
    { id: "7", x: 320, y: 330 },
    { id: "8", x: 560, y: 330 },
  ];
  var TREE_EDGES = [
    { from: "1", to: "3" },
    { from: "1", to: "4" },
    { from: "2", to: "3" },
    { from: "3", to: "7" },
    { from: "4", to: "8" },
    { from: "5", to: "6" },
    { from: "6", to: "7" },
  ];
  var TREE_V = ["1", "2", "3", "4", "5", "6", "7", "8"];

  function key(a, b) {
    a = String(a);
    b = String(b);
    return a < b ? a + "|" + b : b + "|" + a;
  }

  function matchSet(M) {
    var s = {};
    (M || []).forEach(function (e) {
      s[key(e[0], e[1])] = true;
    });
    return s;
  }

  function saturatedOf(M) {
    var s = {};
    (M || []).forEach(function (e) {
      s[String(e[0])] = true;
      s[String(e[1])] = true;
    });
    return s;
  }

  function partnerOf(M) {
    var p = {};
    (M || []).forEach(function (e) {
      p[String(e[0])] = String(e[1]);
      p[String(e[1])] = String(e[0]);
    });
    return p;
  }

  function freeOf(M, V) {
    var sat = saturatedOf(M);
    return (V || []).filter(function (v) {
      return !sat[String(v)];
    });
  }

  /* Cada aresta ganha kind (verde quando está em M) e um tooltip que diz
     o papel dela na alternância — o traço sozinho não conta essa história. */
  function decorate(edges, M) {
    var ms = matchSet(M);
    return (edges || []).map(function (e) {
      var c = G.clone(e);
      var inM = !!ms[key(e.from, e.to)];
      if (inM) c.kind = "tree";
      c.title = "{" + e.from + "," + e.to + "} " + (inM
        ? "∈ M — num caminho alternante ela é o trecho 'dentro'"
        : "∉ M — num caminho alternante ela é o trecho 'fora'");
      return c;
    });
  }

  /* Tooltip por vértice: livre (pode ser extremo de aumentante) ou saturado
     (e por quem). É a distinção que o aluno precisa reler o tempo todo. */
  function label(nodes, M) {
    var sat = saturatedOf(M);
    var par = partnerOf(M);
    return (nodes || []).map(function (n) {
      var c = G.clone(n);
      c.title = sat[n.id]
        ? "Vértice " + n.id + " — saturado por M (par: " + par[n.id] + ")"
        : "Vértice " + n.id + " — livre (exposto): pode ser extremo de um caminho aumentante";
      return c;
    });
  }

  function drawG(svg, spec, opts) {
    opts = opts || {};
    var M = opts.M || [];
    var V = (spec.nodes || []).map(function (n) {
      return n.id;
    });
    var sat = saturatedOf(M);
    var free = freeOf(M, V);
    G.draw(svg, {
      nodes: label(spec.nodes, M),
      edges: decorate(spec.edges, M),
    }, {
      view: VIEW,
      active: opts.active || free,
      marked: opts.marked || Object.keys(sat),
      highlight: opts.highlight,
      activeEdges: opts.activeEdges,
      focus: opts.focus,
      dim: opts.dim,
      kindColors: { tree: "var(--green)", path: "var(--accent)" },
    });
    svg.label(VIEW[0] / 2, 22, opts.caption || "G", {
      size: 13, weight: 700, color: "var(--ink-dim)",
    });
  }

  function chipsEstado(host, M, V) {
    var free = freeOf(M, V);
    var sat = Object.keys(saturatedOf(M));
    G.legend(host, [
      { kind: "tree", label: "aresta em M" },
      { color: "var(--yellow)", label: "livre (exposto)" },
      { color: "var(--green)", label: "saturado" },
    ], { title: "Emparelhamento" });
    EX.Content.chips(host, [
      { text: "livres: " + (free.length ? free.join(", ") : "∅"), cls: "yellow" },
      { text: "saturados: " + (sat.length ? sat.join(", ") : "∅"), cls: "green" },
      { text: "|M| = " + M.length, cls: "accent" },
    ]);
  }

  function build() {
    var Msmall = [["2", "3"]];
    var MmaxP4 = [["1", "2"], ["3", "4"]];
    var Mtree = [["2", "3"], ["5", "6"], ["4", "8"]];

    return [
      G.svgStep(
        "Parear sem repetir vértice",
        "<p>Um <span class='accent'>emparelhamento</span> M é um conjunto de arestas sem pontas em comum. " +
          "Neste P<sub>4</sub> ainda não há nenhuma aresta escolhida: todos os vértices estão <span class='yellow'>livres</span> (expostos).</p>" +
          "<p>Passe o mouse (ou navegue com Tab) por um vértice: o kit acende a vizinhança e o tooltip diz se ele está livre ou saturado.</p>",
        VIEW,
        function (svg) {
          drawG(svg, { nodes: P4_NODES, edges: P4_EDGES }, { M: [], caption: "P4 · M = ∅" });
        }
      ),
      G.svgStep(
        "Livres e saturados",
        "<p>A aresta {2,3} entra em M. Os extremos 2 e 3 ficam <span class='ok'>saturados</span>; " +
          "1 e 4 continuam <span class='yellow'>livres</span>. Nenhum vértice pode aparecer em duas arestas de M — é essa restrição, e só ela, que define o problema.</p>",
        VIEW,
        function (svg) {
          drawG(svg, { nodes: P4_NODES, edges: P4_EDGES }, {
            M: Msmall, caption: "P4 · M = {{2,3}}",
          });
        }
      ),
      G.svgStep(
        "Caminho M-alternante",
        "<p>Um caminho é <span class='accent'>M-alternante</span> se as arestas entram e saem de M. " +
          "1–2–3–4 alterna: fora, dentro, fora. A intuição: o caminho ‘costura’ M com o complemento.</p>" +
          "<p>Alternar, sozinho, ainda não diz nada sobre |M| — falta olhar as <em>pontas</em>.</p>" +
          G.ask(
            "O caminho 1–2–3–4 alterna. Isso já prova que M = {{2,3}} não é máximo?",
            "<p>Ainda não. Quem faz |M| crescer não é a alternância, é a <b>paridade das pontas</b>. " +
              "O trecho 2–3–4 também alterna e tem uma aresta dentro de M ({2,3}) e uma fora ({3,4}): " +
              "trocar as duas deixaria |M| igual a 1. O que falta conferir é o estado de 1 e de 4.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir",
              hint: "<p>Conte, no caminho, quantas arestas estão <em>fora</em> de M e quantas estão <em>dentro</em>. Só sobra ganho quando as de fora são uma a mais.</p>",
            }
          ),
        VIEW,
        function (svg) {
          drawG(svg, { nodes: P4_NODES, edges: P4_EDGES }, {
            M: Msmall,
            activeEdges: ["1|2", "2|3", "3|4"],
            caption: "alternante 1–2–3–4",
          });
        }
      ),
      G.svgStep(
        "Caminho M-aumentante",
        "<p>Se os dois extremos do alternante estão <span class='yellow'>livres</span>, o caminho é " +
          "<span class='accent'>M-aumentante</span>. Aqui 1 e 4 estão livres: dá para crescer M.</p>" +
          "<p>Por que a condição é nas <em>pontas</em>? Se um extremo v estivesse saturado por uma aresta de M que <em>não</em> está no caminho, " +
          "depois da troca v ficaria com dois pares: o antigo, que o caminho não tocou, e o novo. " +
          "M △ P deixaria de ser emparelhamento. Extremos livres é exatamente a hipótese que impede isso.</p>",
        VIEW,
        function (svg) {
          drawG(svg, { nodes: P4_NODES, edges: P4_EDGES }, {
            M: Msmall,
            active: ["1", "4"],
            marked: ["2", "3"],
            activeEdges: ["1|2", "2|3", "3|4"],
            caption: "aumentante: extremos livres",
          });
        }
      ),
      G.svgStep(
        "A diferença simétrica aumenta |M|",
        "<p>M′ = M △ P troca o status de cada aresta de P. Sai {2,3} e entram {1,2} e {3,4}. " +
          "Como P tem uma aresta a mais fora de M do que dentro, |M′| = |M| + 1.</p>" +
          "<p>M′ continua legítimo: cada vértice do caminho troca de par, mas nenhum passa a ter dois.</p>" +
          G.changed([
            "{2,3} saiu de M — era a única aresta de P que estava dentro",
            "{1,2} e {3,4} entraram — eram as duas que estavam fora",
            "|M|: 1 → 2 · livres: {1, 4} → ∅",
          ]),
        VIEW,
        function (svg) {
          drawG(svg, { nodes: P4_NODES, edges: P4_EDGES }, {
            M: MmaxP4,
            activeEdges: ["1|2", "3|4"],
            caption: "depois: M′ = {{1,2},{3,4}}",
          });
        }
      ),
      G.domStep(
        "Maximal não é máximo",
        "<p>M = {{2,3}} no P<sub>4</sub> é <span class='accent'>maximal</span>: não se pode acrescentar aresta sem repetir vértice " +
          "(1 e 4 não são adjacentes). Mas não é <span class='accent'>máximo</span>: existe M′ com |M′| = 2. " +
          "Maximal = não extensível; máximo = maior cardinalidade.</p>" +
          G.choice(
            "Um guloso parou em M = {{2,3}} porque nenhuma aresta cabia mais. O que dá para concluir?",
            [
              {
                text: "que M é <b>maximal</b> — e nada além disso",
                ok: true,
                why: "<p>Parar por falta de espaço <em>é</em> a definição de maximal. Para falar de máximo é preciso procurar caminho aumentante, e aqui existe um: 1–2–3–4.</p>",
              },
              {
                text: "que M é <b>máximo</b>: se coubesse mais aresta, o guloso teria pego",
                why: "<p>Erro de quantificador. Máximo compara |M| com <em>todos</em> os emparelhamentos, não só com os que estendem este M por uma aresta. Aqui M′ = {{1,2},{3,4}} tem 2 &gt; 1.</p>",
              },
              {
                text: "que M nem é maximal, já que sobraram os livres 1 e 4",
                why: "<p>Sobrar vértice livre não derruba a maximalidade: 1 e 4 não são adjacentes, então não há aresta nenhuma para acrescentar a M.</p>",
              },
            ]
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["M", "|M|", "extensível?", "máximo?"],
            rows: [
              ["{{2,3}}", "1", { html: "<span class='no'>não (maximal)</span>" }, { html: "<span class='no'>não</span>" }],
              ["{{1,2},{3,4}}", "2", { html: "<span class='no'>não</span>" }, { html: "<span class='ok'>sim</span>" }],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha de prova",
            html: "Guloso que para quando não cabe mais aresta devolve um <b>maximal</b>. Berge é o teste de <b>máximo</b>: quem responde 'não dá para acrescentar, logo é máximo' errou o quantificador.",
          });
        }
      ),
      G.svgStep(
        "Teorema de Berge",
        "<p><span class='accent'>Berge:</span> M é máximo se e só se não existe caminho M-aumentante. " +
          "No P<sub>4</sub>, {{2,3}} falha o teste (vimos 1–2–3–4). Na árvore abaixo, M de tamanho 3 deixa só 1 e 7 livres.</p>" +
          "<p>Aplicar Berge é uma <em>busca</em>: partir de cada livre e tentar alternar até outro livre. Os dois passos seguintes fazem essa busca.</p>",
        VIEW,
        function (svg) {
          drawG(svg, { nodes: TREE_NODES, edges: TREE_EDGES }, {
            M: Mtree,
            caption: "árvore · M = {{2,3},{5,6},{4,8}}",
          });
        }
      ),
      G.svgStep(
        "Busca a partir do livre 1",
        "<p>Saindo de 1, a primeira aresta tem de estar <em>fora</em> de M e a seguinte <em>dentro</em>. " +
          "Só há duas continuações: 1–3–2 e 1–4–8. Ambas terminam num vértice <span class='ok'>saturado</span> " +
          "e sem aresta fora de M para seguir — a alternância morre ali.</p>" +
          "<p>O resto da árvore está escurecido porque não é alcançável por alternância a partir de 1.</p>" +
          G.ask(
            "Antes de conferir o desenho: saindo do livre 1, quantos alternantes distintos existem e onde eles morrem?",
            "<p>Dois, um por vizinho de 1: <code>1–3–2</code> e <code>1–4–8</code>. " +
              "Depois da primeira aresta (fora de M) a próxima é <em>obrigatória</em> — a aresta de M que satura o vértice alcançado. " +
              "Como 2 e 8 têm grau 1, a alternância acaba ali, e em vértice <b>saturado</b>: nenhum dos dois é aumentante.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir",
              hint: "<p>De 1 só saem {1,3} e {1,4}. Em cada ramo, quem escolhe a aresta seguinte é M, não você.</p>",
            }
          ),
        VIEW,
        function (svg) {
          drawG(svg, { nodes: TREE_NODES, edges: TREE_EDGES }, {
            M: Mtree,
            active: ["1"],
            marked: ["2", "3", "4", "8"],
            activeEdges: ["1|3", "2|3", "1|4", "4|8"],
            focus: true,
            caption: "de 1: 1–3–2 e 1–4–8 (sem extremo livre)",
          });
        }
      ),
      G.svgStep(
        "Busca a partir do livre 7",
        "<p>Mesma regra do outro exposto: 7–3–2 e 7–6–5. De novo os fins são saturados. " +
          "Como 1 e 7 são os <span class='yellow'>únicos</span> livres, nenhum alternante liga dois expostos.</p>" +
          "<p>Repare que 3 aparece nas duas buscas, mas sempre chegando por aresta fora de M e saindo pela mesma {2,3}: não há como emendar as duas metades num caminho.</p>",
        VIEW,
        function (svg) {
          drawG(svg, { nodes: TREE_NODES, edges: TREE_EDGES }, {
            M: Mtree,
            active: ["7"],
            marked: ["2", "3", "5", "6"],
            activeEdges: ["3|7", "2|3", "6|7", "5|6"],
            focus: true,
            caption: "de 7: 7–3–2 e 7–6–5 (sem extremo livre)",
          });
        }
      ),
      G.domStep(
        "Berge conclui: |M| = 3 é máximo",
        "<p>Expostos finais: <span class='yellow'>1 e 7</span>. As quatro tentativas fecham a busca: todo alternante " +
          "iniciado num livre termina num saturado. Sem aumentante, Berge conclui |M| = 3 = ν(G).</p>",
        function (host) {
          chipsEstado(host, Mtree, TREE_V);
          EX.Content.table(host, {
            headers: ["início livre", "alternante", "termina em", "aumentante?"],
            rows: [
              ["1", "1–3–2", "2 saturado", { html: "<span class='no'>não</span>" }],
              ["1", "1–4–8", "8 saturado", { html: "<span class='no'>não</span>" }],
              ["7", "7–3–2", "2 saturado", { html: "<span class='no'>não</span>" }],
              ["7", "7–6–5", "5 saturado", { html: "<span class='no'>não</span>" }],
            ],
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro comum",
            html: "Parar a busca no primeiro alternante que falha. Berge exige esgotar <b>todos</b> os alternantes a partir de <b>todos</b> os vértices livres — um único aumentante esquecido derruba a conclusão.",
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Livre = fora de M; saturado = coberto por M. Alternante costura M; aumentante tem extremos livres e cresce |M| via △.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Berge: <b>máximo ⇔ sem caminho aumentante</b>. Maximal só diz que o guloso parou — pode faltar um aumentante escondido.",
          });
          EX.Content.table(host, {
            headers: ["passo do checklist", "o que conferir"],
            rows: [
              ["1. listar livres", "vértices que nenhuma aresta de M cobre"],
              ["2. alternar", "sai fora de M, entra em M, repete"],
              ["3. testar a ponta", "acabou em livre? então é aumentante"],
              ["4. aplicar △", "M ← M △ P cresce |M| em 1"],
              ["5. repetir", "sem aumentante em nenhum livre ⇒ máximo"],
            ],
          });
          G.legend(host, [
            { kind: "tree", label: "M" },
            { color: "var(--yellow)", label: "livre" },
            { color: "var(--green)", label: "saturado" },
          ]);
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-emparelhamento",
    num: "01",
    subject: "Grafos",
    section: "Emparelhamento e atribuição",
    title: "Emparelhamento e Teorema de Berge",
    type: "conceitual",
    tags: ["emparelhamento", "berge", "aumentante", "alternante", "maximal", "máximo"],
    hubDesc: "Livres e saturados, caminhos alternantes e o teste de Berge para matching máximo.",
    statement:
      "Entenda emparelhamento, vértices livres/saturados, caminhos M-alternantes e M-aumentantes, " +
      "e por que maximal não implica máximo — o Teorema de Berge é o critério.",
    provenance: {
      kind: "conceito",
      sourceId: "emparelhamento-berge",
      label: "Slide 19 — emparelhamento e Teorema de Berge",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
