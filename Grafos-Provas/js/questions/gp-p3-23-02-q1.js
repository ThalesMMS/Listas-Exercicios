/*
 * gp-p3-23-02-q1.js — Berge, mesma figura que 23-01 Q1 (prova distinta).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "2", x: 70, y: 200 },
    { id: "3", x: 210, y: 200 },
    { id: "1", x: 210, y: 70 },
    { id: "7", x: 370, y: 200 },
    { id: "4", x: 210, y: 340 },
    { id: "8", x: 370, y: 340 },
    { id: "6", x: 530, y: 200 },
    { id: "5", x: 670, y: 200 },
  ];
  var EDGES = [
    { from: "1", to: "3" },
    { from: "1", to: "4" },
    { from: "2", to: "3" },
    { from: "3", to: "7" },
    { from: "4", to: "8" },
    { from: "5", to: "6" },
    { from: "6", to: "7" },
  ];

  function inPairs(pairs, a, b) {
    var i;
    for (i = 0; i < pairs.length; i++) {
      if ((pairs[i][0] === a && pairs[i][1] === b) || (pairs[i][0] === b && pairs[i][1] === a)) return true;
    }
    return false;
  }

  /* Vértices cobertos por M (extremos de alguma aresta de M). */
  function coveredBy(M) {
    var set = {};
    M.forEach(function (p) {
      set[p[0]] = true;
      set[p[1]] = true;
    });
    return set;
  }

  function exposedBy(M) {
    var cov = coveredBy(M);
    var out = [];
    NODES.forEach(function (n) {
      if (!cov[n.id]) out.push(n.id);
    });
    return out;
  }

  function withM(M) {
    return EDGES.map(function (e) {
      var c = G.clone(e);
      if (inPairs(M, e.from, e.to)) {
        c.kind = "path";
        c.title = "Aresta de M (" + e.from + "–" + e.to + "): os dois extremos ficam cobertos.";
      } else {
        c.title = "Aresta fora de M (" + e.from + "–" + e.to + "): só entra em M por um caminho aumentante.";
      }
      return c;
    });
  }

  /*
   * Anotação e tooltip por vértice mudam de passo para passo; as COORDENADAS
   * não. É o que o kit pede para manter o layout estável.
   */
  function nodesFor(M, notes) {
    notes = notes || {};
    var cov = coveredBy(M);
    return NODES.map(function (n) {
      var c = G.clone(n);
      if (notes[n.id]) c.note = notes[n.id];
      c.title = "Vértice " + n.id + " · " + (cov[n.id] ? "coberto por M" : "exposto (livre)");
      return c;
    });
  }

  function draw(svg, M, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: nodesFor(M, opts.notes), edges: withM(M) }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    if (opts.legend) {
      G.svgLegend(svg, [
        { label: "aresta de M", kind: "path" },
        { label: "coberto por M", color: "var(--green)" },
        { label: "exposto (livre)", color: "var(--accent)" },
        { label: "em exame agora", color: "var(--yellow)" },
      ], { corner: "top-left" });
    }
  }

  var M1 = [["2", "3"]];
  var M2 = [["2", "3"], ["5", "6"]];
  var M3 = [["2", "3"], ["5", "6"], ["4", "8"]];

  function build() {
    return [
      G.svgStep(
        "A figura é uma árvore, e M começa vazio",
        "<p>8 vértices e 7 arestas sem ciclo: é uma árvore. Berge parte de <code>M = ∅</code>, " +
          "logo <strong>todo vértice está exposto</strong> — nenhum é extremo de aresta de M.</p>" +
          "<p>O método repete uma única regra: enquanto existir um caminho <em>M-aumentante</em> " +
          "(alterna fora/dentro de M e termina nos dois extremos em vértices expostos), troca-se " +
          "<code>M ← M Δ P</code> e <code>|M|</code> cresce exatamente 1.</p>" +
          G.ask(
            "Com 8 vértices, qual é o teto de |M|?",
            "<p><code>|M| ≤ ⌊8/2⌋ = 4</code>, mas teto não é garantia: aqui o máximo para em 3.</p>" +
              "<p>Dá para ver isso já: os vértices <code>{3, 4, 6}</code> tocam <strong>todas</strong> " +
              "as 7 arestas (são uma cobertura de vértices). Toda aresta de M precisa tocar essa " +
              "cobertura, e um vértice não serve a duas arestas de M ao mesmo tempo — logo " +
              "<code>|M| ≤ 3</code>.</p>",
            {
              tag: "Preveja",
              hint: "<p>Cada aresta de M cobre 2 vértices, e nenhum vértice pode ser coberto duas vezes.</p>",
            }
          ),
        VIEW,
        function (svg) {
          draw(svg, [], { highlight: exposedBy([]) });
        }
      ),
      G.svgStep(
        "1º aumentante: a aresta 2–3",
        "<p>Com <code>M = ∅</code> qualquer aresta isolada já é um caminho aumentante de " +
          "comprimento 1: os dois extremos estão expostos. <code>∅ Δ {2,3} = {{2,3}}</code>.</p>" +
          "<p>O desenho escurece o resto do grafo: neste passo só o caminho <code>2–3</code> importa.</p>",
        VIEW,
        function (svg) {
          draw(svg, M1, {
            active: ["2", "3"],
            activeEdges: [["2", "3"]],
            focus: true,
            notes: { 2: "coberto", 3: "coberto" },
          });
        }
      ),
      G.svgStep(
        "2º aumentante: a aresta 5–6",
        "<p><code>5</code> e <code>6</code> continuam expostos e são vizinhos, então <code>5–6</code> " +
          "é aumentante pelo mesmo argumento — do outro lado da árvore, longe do que já foi emparelhado. <code>|M| = 2</code>.</p>" +
          "<p>Repare que a ordem é livre: Berge não exige escolher a aresta “certa”, só que exista " +
          "algum aumentante enquanto M não for máximo.</p>",
        VIEW,
        function (svg) {
          draw(svg, M2, {
            marked: ["2", "3"],
            active: ["5", "6"],
            activeEdges: [["5", "6"]],
            highlight: exposedBy(M2),
            legend: true,
          });
        }
      ),
      G.svgStep(
        "3º aumentante: 4–8, e |M| = 3",
        "<p><code>4</code> e <code>8</code> ainda estavam expostos: terceiro aumento trivial. " +
          "Sobram expostos apenas <code>1</code> e <code>7</code>.</p>" +
          "<p>Para crescer de novo, o próximo caminho teria de <strong>começar em 1 e terminar em 7</strong> " +
          "— são os únicos dois expostos que restaram.</p>" +
          G.changed([
            "|M|: 2 → <strong>3</strong>",
            "expostos: 1, 4, 7, 8 → <strong>1 e 7</strong>",
            "sobrou uma folha exposta? não: 2, 5 e 8 já estão cobertos",
          ]),
        VIEW,
        function (svg) {
          draw(svg, M3, {
            marked: ["2", "3", "5", "6"],
            active: ["4", "8"],
            activeEdges: [["4", "8"]],
            highlight: ["1", "7"],
            notes: { 1: "exposto", 7: "exposto" },
          });
        }
      ),
      G.svgStep(
        "Busca a partir do exposto 1: dois becos",
        "<p>Sai-se de <code>1</code> por aresta fora de M e continua-se pela aresta de M do vértice alcançado.</p>" +
          "<ul><li><code>1–3</code> (fora de M) → <code>3–2</code> (de M) → <code>2</code> não tem outra aresta: para.</li>" +
          "<li><code>1–4</code> (fora de M) → <code>4–8</code> (de M) → <code>8</code> é folha: para.</li></ul>" +
          "<p>Os dois ramos morrem em vértice <strong>coberto</strong>, não em exposto. Nenhum é aumentante.</p>",
        VIEW,
        function (svg) {
          draw(svg, M3, {
            highlight: ["1"],
            marked: ["2", "8"],
            activeEdges: [["1", "3"], ["3", "2"], ["1", "4"], ["4", "8"]],
            focus: true,
            notes: { 1: "exposto", 2: "fim: coberto", 8: "fim: coberto" },
          });
        }
      ),
      G.svgStep(
        "Busca a partir do exposto 7: mesmos becos",
        "<p><code>7–3</code> → <code>3–2</code> termina em <code>2</code>, coberto. " +
          "<code>7–6</code> → <code>6–5</code> termina em <code>5</code>, coberto.</p>" +
          "<p>Como <code>1</code> e <code>7</code> são os únicos expostos e nenhuma das quatro cadeias " +
          "liga um ao outro, <strong>não existe caminho M-aumentante</strong>.</p>" +
          "<p>Os dois expostos ficam acesos no desenho, e com eles a aresta <code>1–3</code>: " +
          "é nela que a alternativa abaixo tropeça.</p>" +
          G.choice(
            "Existe o caminho <code>1 – 3 – 7</code> ligando os dois expostos. Ele é M-aumentante?",
            [
              {
                text: "Sim: <code>1</code> e <code>7</code> estão expostos, que é o que a definição pede.",
                why: "<p>Extremos expostos é <em>metade</em> da definição. Falta a alternância: " +
                  "<code>1–3</code> e <code>3–7</code> estão <strong>as duas fora de M</strong>, " +
                  "então o caminho não alterna.</p>",
              },
              {
                text: "Não: <code>1–3</code> e <code>3–7</code> estão as duas fora de M.",
                ok: true,
                why: "<p>Exato. Um caminho aumentante alterna fora, dentro, fora… " +
                  "Duas arestas seguidas fora de M quebram a alternância, e a diferença simétrica " +
                  "<code>M Δ P</code> nem seria emparelhamento (o vértice <code>3</code> ficaria " +
                  "com duas arestas).</p>",
              },
              {
                text: "Não: <code>3</code> já está emparelhado, e caminho aumentante só passa por vértice livre.",
                why: "<p>Isso é falso e é o engano oposto: <strong>todo</strong> vértice interno de um " +
                  "caminho aumentante é emparelhado. Só os dois <em>extremos</em> é que precisam " +
                  "estar expostos.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          draw(svg, M3, {
            highlight: ["1", "7"],
            marked: ["2", "5"],
            activeEdges: [["3", "7"], ["3", "2"], ["6", "7"], ["5", "6"]],
            focus: true,
            notes: { 1: "exposto", 7: "exposto", 2: "fim: coberto", 5: "fim: coberto" },
          });
        }
      ),
      G.domStep(
        "Berge certifica o máximo",
        "<p>Teorema de Berge: <em>M é máximo se e somente se não existe caminho M-aumentante</em>. " +
          "As buscas dos dois passos anteriores esgotaram as cadeias possíveis, então a cardinalidade " +
          "<strong>3</strong> é ótima — e não apenas “a que eu consegui”.</p>",
        function (host) {
          G.checklist(host, [
            { text: "M = {{2,3},{5,6},{4,8}} é emparelhamento: nenhuma aresta compartilha vértice", cls: "ok" },
            { text: "expostos restantes: só 1 e 7", cls: "ok" },
            { text: "nenhuma cadeia alternante liga 1 a 7 (1–3–7 existe, mas não alterna)", cls: "ok" },
            { text: "logo |M| = 3 é máximo (ν(G) = 3)", cls: "ok" },
          ], { title: "Certificado de Berge" });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha típica",
            html: "8 vértices <strong>não</strong> implicam emparelhamento perfeito. O teto ⌊n/2⌋ = 4 " +
              "não é atingido aqui: 1 e 7 ficam permanentemente expostos. Responder “4” é o erro mais " +
              "comum desta questão.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "A sequência não é única",
            html: "Outras cadeias de aumentos chegam ao mesmo tamanho, por exemplo " +
              "{{5,6},{3,7},{1,4}}. O invariante é a <strong>cardinalidade 3</strong>, não a ordem " +
              "em que os aumentantes foram achados.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Mesma conclusão da 2023/1 Q1; registro separado porque é outra avaliação (4 pts aqui, 5 pts lá).</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Emparelhamento máximo com <strong>|M| = 3</strong>, por exemplo {{2,3},{5,6},{4,8}}. " +
              "Vértices 1 e 7 permanecem expostos.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Pediu “pelo teorema de Berge, passo a passo”? Então a resposta precisa de " +
              "<strong>duas partes</strong>:</p><ol>" +
              "<li>a cadeia de aumentos (cada caminho aumentante e o M resultante);</li>" +
              "<li>o argumento de parada: listar os expostos restantes e mostrar que nenhuma cadeia " +
              "alternante liga dois deles.</li></ol>" +
              "<p>Sem a parte 2 a questão fica sem certificado de máximo, e é lá que se perde ponto.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-23-02-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 3 · 2023/2",
    title: "Berge: matching máximo (mesma figura)",
    type: "computacional",
    tags: ["berge", "emparelhamento máximo", "caminho aumentante"],
    hubDesc: "Mesma árvore da 2023/1 Q1: Berge a partir de M vazio, |M| = 3.",
    statement:
      "<p>Com base no teorema de Berge, determine um emparelhamento máximo para o seguinte grafo.</p>" +
      "<p><strong>Grafo G (árvore):</strong> V = {1,…,8}. Arestas: {1,3}, {1,4}, {2,3}, {3,7}, {4,8}, {5,6}, {6,7}.</p>" +
      "<p>Você deve iniciar com um emparelhamento M = ∅ e demonstrar cada iteração do método de cálculo " +
      "(OBS: é obrigatório demonstrar o método passo a passo).</p>" +
      "<p>A figura é a mesma da 3ª avaliação 2023/1, questão 1.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-23-02-q1",
      label: "3ª avaliação 2023/2 · Q1",
      exam: "p3-23-02",
      item: "q1",
    },
    answers: { matchingSize: 3, nu: 3 },
    parts: [{ label: "Resolução", build: build }],
  });
})();
