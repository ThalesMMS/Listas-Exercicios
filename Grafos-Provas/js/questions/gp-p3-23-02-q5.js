/*
 * gp-p3-23-02-q5.js — Independente, dominante, cobertura, clique: maximal/minimal.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 480];

  var NODES = [
    { id: "a", x: 380, y: 70 },
    { id: "b", x: 180, y: 170 },
    { id: "d", x: 380, y: 190 },
    { id: "c", x: 560, y: 170 },
    { id: "e", x: 200, y: 310 },
    { id: "g", x: 380, y: 320 },
    { id: "f", x: 560, y: 310 },
    { id: "i", x: 380, y: 420 },
  ];
  var EDGES = [
    { from: "a", to: "b" },
    { from: "a", to: "c" },
    { from: "a", to: "d" },
    { from: "b", to: "d" },
    { from: "b", to: "e" },
    { from: "b", to: "i" },
    { from: "c", to: "d" },
    { from: "c", to: "f" },
    { from: "c", to: "g" },
    { from: "d", to: "e" },
    { from: "d", to: "g" },
    { from: "e", to: "g" },
    { from: "e", to: "i" },
    { from: "f", to: "g" },
    { from: "f", to: "i" },
    { from: "g", to: "i" },
  ];
  var DEG = { a: 3, b: 4, c: 4, d: 5, e: 4, f: 3, g: 5, i: 4 };

  function nodesWith(notes, roleTitle) {
    notes = notes || {};
    return NODES.map(function (n) {
      var c = G.clone(n);
      if (notes[n.id]) c.note = notes[n.id];
      c.title = "Vértice " + n.id + " · grau " + DEG[n.id] +
        (roleTitle && roleTitle[n.id] ? " · " + roleTitle[n.id] : "");
      return c;
    });
  }

  function draw(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: nodesWith(opts.notes, opts.roles), edges: EDGES }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { corner: "top-left" });
  }

  function build() {
    return [
      G.svgStep(
        "Ler a figura antes de responder",
        "<p><code>V = {a,b,c,d,e,f,g,i}</code> — não existe <code>h</code>: a sequência das letras pula " +
          "de <code>g</code> para <code>i</code>. São 8 vértices e 16 arestas.</p>" +
          "<p>Graus: <code>a</code> 3, <code>b</code> 4, <code>c</code> 4, <code>d</code> 5, <code>e</code> 4, " +
          "<code>f</code> 3, <code>g</code> 5, <code>i</code> 4 — soma 32 = 2 × 16, como manda a relação das mãos. " +
          "Passe o mouse num vértice para acender a vizinhança dele.</p>" +
          G.ask(
            "Por que conferir os graus antes de começar?",
            "<p>Porque quase todo erro nesta questão é de leitura da figura (aresta a mais ou a menos). " +
              "Se ∑ deg ≠ 2|E|, a lista de arestas está errada e todo o resto cai junto.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) { draw(svg, {}); }
      ),
      G.domStep(
        "Maximal/minimal não é máximo/mínimo",
        "<p><strong>Maximal</strong>: não cabe acrescentar mais nada sem quebrar a propriedade. " +
          "<strong>Minimal</strong>: não cabe tirar nada sem quebrar a propriedade. " +
          "Ambos são condições <em>locais</em>, verificáveis elemento a elemento.</p>" +
          "<p><strong>Máximo/mínimo</strong> é condição <em>global</em> de cardinalidade. " +
          "Todo ótimo é maximal/minimal, mas o contrário é falso — e é exatamente essa diferença que " +
          "a questão cobra.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Pedido", "Significa", "Não pede"],
            rows: [
              ["independente maximal", "nenhum vértice de fora pode entrar", "α máximo"],
              ["dominante minimal", "nenhum subconjunto próprio ainda domina", "dominação mínima"],
              ["cobertura minimal", "tirar qualquer vértice descobre uma aresta", "cobertura mínima"],
              ["clique maximal", "nenhum vértice é adjacente a todos", "ω máximo"],
            ],
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha típica",
            html: "Entregar o ótimo achando que é obrigatório — e, pior, <em>descartar</em> uma resposta " +
              "correta do colega por ela não ser ótima. Um independente maximal de tamanho 2 vale nota " +
              "cheia se o enunciado disse “maximal”.",
          });
        }
      ),
      G.svgStep(
        "a) Coloca b e bloqueia a vizinhança dele",
        "<p>Construção de um independente: entra <code>b</code>; automaticamente saem seus vizinhos " +
          "<code>a</code>, <code>d</code>, <code>e</code>, <code>i</code>, que agora não podem entrar.</p>" +
          "<p>Sobram candidatos apenas <code>c</code>, <code>f</code>, <code>g</code> — os únicos não " +
          "adjacentes a <code>b</code>. O foco escurece o resto para deixar essa vizinhança evidente.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            marked: ["b"],
            highlight: ["a", "d", "e", "i"],
            activeEdges: [["a", "b"], ["b", "d"], ["b", "e"], ["b", "i"]],
            focus: true,
            notes: { a: "adj. b", d: "adj. b", e: "adj. b", i: "adj. b" },
            roles: { b: "no conjunto" },
          });
        }
      ),
      G.svgStep(
        "a) Acrescenta f: {b, f} já é maximal",
        "<p><code>f</code> não é vizinho de <code>b</code>, então entra. Com <code>f</code> caem também " +
          "<code>c</code> e <code>g</code>.</p>" +
          "<p>Agora <strong>todos</strong> os seis vértices de fora tocam <code>b</code> ou <code>f</code>: " +
          "nada mais pode entrar, logo <code>{b, f}</code> é independente <strong>maximal</strong>. " +
          "Tem tamanho 2, e mesmo assim está correto.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            marked: ["b", "f"],
            highlight: ["a", "c", "d", "e", "g", "i"],
            notes: {
              a: "adj. b", d: "adj. b", e: "adj. b", i: "adj. b",
              c: "adj. f", g: "adj. f",
            },
            roles: { b: "no conjunto", f: "no conjunto" },
            legend: [
              { label: "no conjunto", color: "var(--green)" },
              { label: "bloqueado (vizinho)", color: "var(--accent)" },
            ],
          });
        }
      ),
      G.svgStep(
        "a') O máximo é {a, e, f}, com α = 3",
        "<p><code>a–e</code>, <code>a–f</code> e <code>e–f</code> não são arestas, então " +
          "<code>{a, e, f}</code> também é independente, e maximal pelo mesmo teste. " +
          "Aqui ele é ainda <strong>máximo</strong>: <code>α(G) = 3</code>.</p>" +
          "<p>Por que não cabe um independente de tamanho 4? Porque <code>V</code> se parte em " +
          "<strong>três cliques disjuntas</strong>: o triângulo <code>{a,b,d}</code>, o triângulo " +
          "<code>{c,f,g}</code> e a aresta <code>{e,i}</code>. Um independente pega no máximo " +
          "<em>um</em> vértice de cada clique, logo <code>α ≤ 3</code> — e <code>{a,e,f}</code> " +
          "atinge 3. Ou seja: <code>{b, f}</code> é maximal mas <strong>não é máximo</strong>, " +
          "e <code>{a, e, f}</code> é os dois (é, aliás, o único independente de tamanho 3 aqui).</p>" +
          G.choice(
            "O item (a) pede <em>um conjunto independente maximal</em>. Qual destas respostas " +
              "<strong>não</strong> vale?",
            [
              {
                text: "<code>{b, f}</code>",
                why: "<p>Vale. É independente e nada de fora entra. Ter só 2 vértices não é defeito: " +
                  "o enunciado não pediu máximo.</p>",
              },
              {
                text: "<code>{a, e, f}</code>",
                why: "<p>Vale. Independente, maximal, e ainda por cima máximo.</p>",
              },
              {
                text: "<code>{a, f}</code>",
                ok: true,
                why: "<p>É independente (<code>a–f</code> não é aresta), mas <strong>não é maximal</strong>: " +
                  "<code>e</code> não é vizinho de <code>a</code> nem de <code>f</code>, então " +
                  "<code>{a, e, f}</code> ainda cabe. Independência sozinha não responde ao item — " +
                  "falta o teste “nada mais entra”.</p>",
              },
            ],
            { tag: "Decida e só então confira" }
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            marked: ["a", "e", "f"],
            highlight: ["b", "c", "d", "g", "i"],
            roles: { a: "no conjunto", e: "no conjunto", f: "no conjunto" },
          });
        }
      ),
      G.svgStep(
        "b) Dominante minimal: {d, i}",
        "<p>Dominar é cobrir com <strong>vizinhanças fechadas</strong>: " +
          "<code>N[d] = {d,a,b,c,e,g}</code> e <code>N[i] = {i,b,e,f,g}</code>. " +
          "A união é <code>V</code> inteiro, então <code>{d, i}</code> domina.</p>" +
          "<p>Minimal? Sozinho, <code>d</code> deixa <code>f</code> e <code>i</code> de fora; sozinho, " +
          "<code>i</code> deixa <code>a</code>, <code>c</code> e <code>d</code>. Nenhum subconjunto próprio " +
          "domina, logo é minimal — e como nenhum vértice único domina os 8 (grau máximo 5 ⇒ " +
          "<code>|N[v]| ≤ 6</code>), é também mínimo.</p>" +
          G.ask(
            "Dá para reaproveitar a resposta do item (a) aqui?",
            "<p>Dá, e não é coincidência: <strong>todo conjunto independente maximal é um conjunto " +
              "dominante minimal</strong>. Maximal já significa que todo vértice de fora tem vizinho " +
              "dentro (senão entraria), o que é exatamente dominar; e como o conjunto é independente, " +
              "tirar qualquer <code>v</code> dele deixa o próprio <code>v</code> sem dominador. " +
              "Por isso <code>{a, e, f}</code> também responde ao item (b) — só não é o menor.</p>",
            {
              tag: "Conecte os itens",
              hint: "<p>Releia a definição de <em>maximal</em> do passo 2 e compare com a de <em>dominante</em>.</p>",
            }
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            marked: ["d", "i"],
            highlight: ["a", "b", "c", "e", "f", "g"],
            notes: { a: "por d", b: "por d", c: "por d", e: "por d", f: "por i", g: "por d" },
            roles: { d: "domina 6", i: "domina 5" },
            legend: [
              { label: "dominante", color: "var(--green)" },
              { label: "dominado", color: "var(--accent)" },
            ],
          });
        }
      ),
      G.svgStep(
        "c) Cobertura minimal é o complemento do independente",
        "<p>Regra que resolve o item em uma linha: <code>S</code> é independente " +
          "<strong>se e somente se</strong> <code>V∖S</code> é cobertura de vértices. " +
          "Toda aresta tem no máximo um extremo em <code>S</code>, logo tem pelo menos um fora.</p>" +
          "<p>Como <code>{a, e, f}</code> é independente <em>maximal</em>, o complemento " +
          "<code>{b, c, d, g, i}</code> é cobertura <strong>minimal</strong> — e mínima, com " +
          "<code>τ = n − α = 8 − 3 = 5</code>.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            marked: ["b", "c", "d", "g", "i"],
            highlight: ["a", "e", "f"],
            roles: {
              b: "na cobertura", c: "na cobertura", d: "na cobertura",
              g: "na cobertura", i: "na cobertura",
              a: "fora — independente", e: "fora — independente", f: "fora — independente",
            },
            legend: [
              { label: "cobertura", color: "var(--green)" },
              { label: "independente (fora)", color: "var(--accent)" },
            ],
          });
        }
      ),
      G.svgStep(
        "d) Clique maximal: o triângulo {a, c, d}",
        "<p><code>a–c</code>, <code>a–d</code> e <code>c–d</code> existem, então os três formam clique. " +
          "É maximal porque nenhum outro vértice é adjacente aos <strong>três</strong>: <code>b</code> " +
          "e <code>g</code> chegam perto e falham num só (<code>b</code> não é vizinho de <code>c</code>, " +
          "<code>g</code> não é vizinho de <code>a</code>); <code>e</code> e <code>f</code> falham em dois; " +
          "e <code>i</code> não é vizinho de <strong>nenhum</strong> dos três.</p>" +
          "<p>Como não há <code>K₄</code> na figura, <code>ω(G) = 3</code> e todo triângulo é " +
          "simultaneamente maximal e máximo — <code>{c,d,g}</code>, <code>{e,g,i}</code> e " +
          "<code>{f,g,i}</code> serviriam igualmente.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            marked: ["a", "c", "d"],
            activeEdges: [["a", "c"], ["a", "d"], ["c", "d"]],
            focus: true,
            roles: { a: "no clique", c: "no clique", d: "no clique" },
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Para cada item, um exemplo canônico (que por acaso é ótimo) e um que não é ótimo — " +
          "os dois valem, e a segunda coluna é a que mostra que a distinção foi entendida.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Item", "Pedido", "Canônico (ótimo)", "Também válido (não ótimo)"],
            rows: [
              ["a", "indep. maximal", "{a, e, f} (α = 3)", "{b, f}, tamanho 2"],
              ["b", "dom. minimal", "{d, i} (mínimo 2)", "{a, e, f}, tamanho 3"],
              ["c", "cob. minimal", "{b, c, d, g, i} (mínima 5)", "outras coberturas minimais maiores"],
              ["d", "clique maximal", "{a, c, d} (ω = 3)", "qualquer outro triângulo da figura"],
            ],
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<p>a) {b, f} — maximal, e <strong>não é máximo</strong> — ou {a, e, f}.</p>" +
              "<p>b) {d, i} (também {a, e, f} é dominante minimal).</p>" +
              "<p>c) {b, c, d, g, i}.</p>" +
              "<p>d) {a, c, d} — lembrando que não existe h e não existe K<sub>4</sub>.</p>",
          });
          G.checklist(host, [
            { text: "grafo lido certo: 8 vértices (sem h), 16 arestas, ∑ deg = 32", cls: "ok" },
            { text: "(a) independente: nenhuma aresta dentro + nada de fora entra", cls: "ok" },
            { text: "(b) dominante: N[·] do conjunto cobre V + tirar qualquer um descobre alguém", cls: "ok" },
            { text: "(c) cobertura: toda aresta tocada + tirar qualquer um solta uma aresta", cls: "ok" },
            { text: "(d) clique: todos os pares adjacentes + nenhum vértice vizinho de todos", cls: "ok" },
            { text: "cada justificativa é o teste LOCAL, não uma comparação de tamanhos", cls: "ok" },
          ], { title: "Checklist dos quatro itens" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Leia o sufixo antes de calcular:</p><ul>" +
              "<li><strong>maximal/minimal</strong> → basta um teste local, elemento a elemento, e a " +
              "justificativa é “nada entra” / “nada sai”;</li>" +
              "<li><strong>máximo/mínimo</strong> → é preciso argumentar cardinalidade (limitante, " +
              "complemento, ou esgotar os casos).</li></ul>" +
              "<p>Os dois pares úteis aqui: <code>S</code> independente ⟺ <code>V∖S</code> cobertura, e " +
              "<code>α + τ = n</code>.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-23-02-q5",
    num: "5",
    subject: "Grafos",
    section: "Prova 3 · 2023/2",
    title: "Conjuntos maximais e minimais",
    type: "conceitual",
    tags: ["independente", "dominante", "cobertura", "clique", "maximal", "minimal"],
    hubDesc: "Entregar maximal/minimal e contrastar com máximo/mínimo no grafo a–g, i.",
    statement:
      "<p>Considere o seguinte grafo. Pede-se:</p>" +
      "<ol type='a'>" +
      "<li>Um conjunto independente maximal;</li>" +
      "<li>Um conjunto dominante minimal;</li>" +
      "<li>Uma cobertura de vértices minimal; e</li>" +
      "<li>Um clique maximal.</li>" +
      "</ol>" +
      "<p><strong>Grafo:</strong> V = {a,b,c,d,e,f,g,i} (não há h). " +
      "Arestas: {a,b}, {a,c}, {a,d}, {b,d}, {b,e}, {b,i}, {c,d}, {c,f}, {c,g}, {d,e}, {d,g}, {e,g}, {e,i}, {f,g}, {f,i}, {g,i}.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-23-02-q5",
      label: "3ª avaliação 2023/2 · Q5",
      exam: "p3-23-02",
      item: "q5",
    },
    answers: {
      independentMaximal: ["b", "f"],
      independentMaximum: ["a", "e", "f"],
      dominatingMinimal: ["d", "i"],
      coverMinimal: ["b", "c", "d", "g", "i"],
      cliqueMaximal: ["a", "c", "d"],
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
