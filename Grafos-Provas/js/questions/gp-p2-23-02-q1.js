/*
 * gp-p2-23-02-q1.js — Modelagem de rodovias como AGM + instância n=4.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [700, 470];

  /* Quadrilátero levemente irregular: as duas diagonais (50 e 50) têm pontos
     médios afastados, então as pílulas dos rótulos não se sobrepõem. */
  var NODES = [
    { id: "C1", x: 170, y: 130 },
    { id: "C2", x: 560, y: 130 },
    { id: "C3", x: 230, y: 380 },
    { id: "C4", x: 520, y: 380 },
  ];

  var ALL = [
    { from: "C1", to: "C2", weight: 30, id: "C1C2" },
    { from: "C1", to: "C3", weight: 20, id: "C1C3" },
    { from: "C1", to: "C4", weight: 50, id: "C1C4" },
    { from: "C2", to: "C3", weight: 50, id: "C2C3" },
    { from: "C2", to: "C4", weight: 10, id: "C2C4" },
    { from: "C3", to: "C4", weight: 75, id: "C3C4" },
  ];

  var BASE = {
    C1C2: "C1–C2: p = 30 milhões. Ainda não avaliada por Kruskal.",
    C1C3: "C1–C3: p = 20 milhões. Ainda não avaliada por Kruskal.",
    C1C4: "C1–C4: p = 50 milhões. Ainda não avaliada por Kruskal.",
    C2C3: "C2–C3: p = 50 milhões. Ainda não avaliada por Kruskal.",
    C2C4: "C2–C4: p = 10 milhões. Ainda não avaliada por Kruskal.",
    C3C4: "C3–C4: p = 75 milhões. Ainda não avaliada por Kruskal.",
  };

  var WHY = {
    C2C4: "Aceita (10): C2 e C4 estavam em componentes diferentes.",
    C1C3: "Aceita (20): C1 e C3 estavam em componentes diferentes.",
    C1C2: "Aceita (30): une {C1,C3} a {C2,C4} — a última que faltava.",
    C1C4: "Recusada (50): C1 e C4 já na mesma componente; fecharia C1–C2–C4–C1.",
    C2C3: "Recusada (50): fecharia o ciclo C2–C3–C1–C2.",
    C3C4: "Recusada (75): fecharia o ciclo C3–C1–C2–C4–C3.",
  };

  var CUSTOS = {
    C1: "C2 30 · C3 20 · C4 50",
    C2: "C1 30 · C3 50 · C4 10",
    C3: "C1 20 · C2 50 · C4 75",
    C4: "C1 50 · C2 10 · C3 75",
  };

  var TRACE = [
    { id: "C2C4", w: 10, act: "inclui" },
    { id: "C1C3", w: 20, act: "inclui" },
    { id: "C1C2", w: 30, act: "inclui" },
    { id: "C1C4", w: 50, act: "recusa" },
    { id: "C2C3", w: 50, act: "recusa" },
    { id: "C3C4", w: 75, act: "recusa" },
  ];

  var MST = ["C2C4", "C1C3", "C1C2"];

  var LEGENDA = [
    { kind: "tree", label: "na AGM" },
    { color: "var(--yellow)", label: "em análise agora" },
    { kind: "back", label: "recusada (ciclo)" },
    { color: "var(--ink-dim)", label: "ainda não avaliada" },
  ];

  /* Vértices com a componente corrente do union-find na pílula de anotação. */
  function cities(comps) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      var comp = comps && comps[n.id];
      c.title = "Cidade " + n.id + " — custos: " + CUSTOS[n.id] +
        (comp ? " · componente atual " + comp : "");
      if (comp) c.note = comp;
      return c;
    });
  }

  /* Arestas com a classe já decidida ATÉ o passo `upto` (−1 = nenhuma). */
  function paint(upto) {
    var seen = {};
    var i;
    for (i = 0; i <= upto; i++) seen[TRACE[i].id] = TRACE[i].act;
    return ALL.map(function (e) {
      var c = G.clone(e);
      c.title = BASE[e.id];
      if (seen[e.id] === "inclui") { c.kind = "tree"; c.title = WHY[e.id]; }
      else if (seen[e.id] === "recusa") { c.kind = "back"; c.title = WHY[e.id]; }
      return c;
    });
  }

  function legenda(svg) {
    if (typeof G.legendSvg === "function") G.legendSvg(svg, LEGENDA, { corner: "top-left" });
  }

  function pergunta(q, a, o) {
    return typeof G.ask === "function" ? G.ask(q, a, o) : "";
  }

  function escolha(q, alts, o) {
    return typeof G.choice === "function" ? G.choice(q, alts, o) : "";
  }

  function build() {
    return [
      G.domStep(
        "Traduz o texto em V, E e objetivo",
        "<p>Vértices: as n cidades C1…Cn. Arestas: pares não direcionados {i,j}, porque a tabela é simétrica (a rodovia serve nos dois sentidos) e a diagonal 0 diz que não há laço. Peso da aresta: p<sub>ij</sub> &gt; 0, o custo de construção.</p>" +
        "<p>Objetivo: manter todas as cidades alcançáveis gastando o mínimo — isto é exatamente uma árvore geradora mínima (AGM), com n−1 arestas. Complexidade de Kruskal com union-find: O(m log m), m = n(n−1)/2.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["peça do enunciado", "no modelo de grafo"],
            rows: [
              ["as n cidades", "V, o conjunto de vértices"],
              ["tabela simétrica, diagonal 0", "E não direcionado, sem laços"],
              ["custo p_ij", "peso da aresta {i, j}"],
              ["“todas alcançáveis ao menor custo”", "árvore geradora mínima: conexa, n−1 arestas, soma mínima"],
              ["“forneça o método”", "Kruskal (ordena + union-find) ou Prim"],
            ],
          });
        }
      ),
      G.domStep(
        "Armadilha: o texto não pede o grafo completo",
        "<p>“A partir de cada cidade é possível chegar a outra <em>diretamente</em>” tenta induzir a construir o K<sub>n</sub> — todas as n(n−1)/2 rodovias. Isso <strong>maximizaria</strong> o custo e contradiz o pedido seguinte, de menor custo possível.</p>" +
        "<p>Leitura canônica: as rodovias são bidirecionais e o conjunto escolhido só precisa deixar o grafo <em>conexo</em>. Conexo + custo mínimo ⇒ sem ciclos ⇒ árvore.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "AGM, não clique",
            html: "Se a resposta tivesse ciclo, dava para apagar uma aresta do ciclo e continuar conexo por menos — logo a solução ótima é uma árvore com n−1 rodovias.",
          });
        }
      ),
      G.svgStep(
        "A instância n=4 é um K4 ponderado",
        "<p>Lendo a metade acima da diagonal: C1C2=30, C1C3=20, C1C4=50, C2C3=50, C2C4=10, C3C4=75 (milhões de reais). Seis arestas, todas candidatas; nenhuma decidida ainda — por isso todas em cinza.</p>" +
        "<p>Passe o mouse (ou o teclado) sobre uma cidade para acender só as rodovias que a tocam.</p>" +
        pergunta(
          "Antes de rodar qualquer algoritmo: <strong>quantas</strong> rodovias a resposta vai ter, e qual é o custo mínimo concebível?",
          "<p>Exatamente <strong>3</strong>: uma árvore geradora de n = 4 vértices tem sempre n−1 arestas. " +
          "O piso ingênuo seria a soma das 3 menores (10 + 20 + 30 = 60) — e neste fixture o piso é atingido, mas isso é sorte: as 3 mais baratas nem sempre formam árvore.</p>",
          { tag: "Preveja", reveal: "Conferir", hint: "<p>Conte quantas arestas fazem falta para conectar 4 vértices sem fechar ciclo.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: cities(null), edges: paint(-1) }, { view: VIEW });
          legenda(svg);
        }
      ),
      G.domStep(
        "A regra de Kruskal: peso crescente + teste de ciclo",
        "<p>Kruskal olha as arestas da mais barata para a mais cara e aceita a aresta se, e só se, ela liga <em>duas componentes diferentes</em>. Esse é o teste de ciclo — feito em O(α) pelo union-find, não por busca no grafo.</p>" +
        "<p>Empate entre as duas arestas de peso 50 não muda nada: quando chegar a vez delas as duas já fecharão ciclo.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["ordem", "aresta", "peso"],
            rows: TRACE.map(function (r, i) {
              return [String(i + 1), r.id.slice(0, 2) + "–" + r.id.slice(2), r.w];
            }),
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Invariante",
            html: "Depois de k aceitações, as arestas escolhidas formam uma floresta com n−k componentes. Paramos quando sobra 1 componente, ou seja, com n−1 = 3 arestas.",
          });
        }
      ),
      G.svgStep(
        "1ª aceitação: C2–C4 (10)",
        "<p>A mais barata do conjunto. C2 e C4 estavam cada um na sua própria componente, então não há ciclo possível: aceita sem pensar duas vezes.</p>" +
        "<p>O resto do grafo está escurecido de propósito — nesta decisão só interessa o par {C2, C4}. A pílula sob cada cidade mostra a componente a que ela pertence agora.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: cities({ C1: "{C1}", C2: "{C2,C4}", C3: "{C3}", C4: "{C2,C4}" }),
            edges: paint(0),
          }, { view: VIEW, focus: true, active: ["C2", "C4"], activeEdges: ["C2C4"] });
          legenda(svg);
        }
      ),
      G.svgStep(
        "2ª aceitação: C1–C3 (20)",
        "<p>Segunda mais barata. C1 e C3 continuam isolados um do outro, logo a aresta liga componentes distintas: aceita.</p>" +
        "<p>Repare que a floresta agora tem duas árvores, {C1,C3} e {C2,C4}, e nenhuma aresta as une. Ainda falta exatamente n−1−2 = 1 aresta.</p>" +
        escolha(
          "Falta uma aresta, e ela tem de cruzar de {C1,C3} para {C2,C4}. Qual delas Kruskal aceita?",
          [
            { text: "<code>C1–C2</code> (30)", ok: true,
              why: "<p>É a mais barata das quatro que cruzam o corte {C1,C3} | {C2,C4}. Pela propriedade do corte, a aresta de menor peso que cruza um corte pertence a alguma AGM — aqui, sem empate, a esta.</p>" },
            { text: "<code>C1–C4</code> (50)",
              why: "<p>Também cruza o corte, mas Kruskal chega em 30 antes de chegar em 50; quando a vez dela chegar, C1 e C4 já estarão na mesma componente.</p>" },
            { text: "<code>C2–C3</code> (50)",
              why: "<p>Mesmo caso: cruza o corte, mas é examinada depois de C1–C2 e aí já fecha o ciclo C2–C3–C1–C2.</p>" },
            { text: "<code>C3–C4</code> (75)",
              why: "<p>A mais cara do grafo. Cruzar o corte não basta: Kruskal escolhe entre as que cruzam a de <em>menor</em> peso.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: cities({ C1: "{C1,C3}", C2: "{C2,C4}", C3: "{C1,C3}", C4: "{C2,C4}" }),
            edges: paint(1),
          }, { view: VIEW, focus: true, active: ["C1", "C3"], activeEdges: ["C1C3"] });
          legenda(svg);
        }
      ),
      G.svgStep(
        "3ª aceitação: C1–C2 (30) fecha a árvore",
        "<p>Agora o grafo inteiro importa, por isso nada está escurecido: a decisão é sobre a <em>ponte</em> entre as duas componentes. Das arestas que cruzam de {C1,C3} para {C2,C4} — C1–C2 (30), C1–C4 (50), C2–C3 (50), C3–C4 (75) — a mais barata é C1–C2.</p>" +
        "<p>Com 3 = n−1 arestas e uma única componente, a árvore está completa e Kruskal poderia parar aqui.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: cities({ C1: "{C1,C2,C3,C4}", C2: "{C1,C2,C3,C4}", C3: "{C1,C2,C3,C4}", C4: "{C1,C2,C3,C4}" }),
            edges: paint(2),
          }, { view: VIEW, active: ["C1", "C2"], marked: ["C3", "C4"], activeEdges: ["C1C2"] });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Por que 50, 50 e 75 são recusadas",
        "<p>Continuar a varredura só produz recusas, e as três estão acesas ao mesmo tempo para você comparar os ciclos: C1–C4 (50) fecharia C1–C2–C4–C1; C2–C3 (50) fecharia C2–C3–C1–C2; C3–C4 (75) fecharia C3–C1–C2–C4–C3. Nada está escurecido porque a componente única já engloba as quatro cidades.</p>" +
        "<p>Recusar não é “esse vértice já foi visitado”: é “as duas pontas já estão na mesma componente”. A diferença aparece quando a aresta é caríssima mas é a única ponte entre duas componentes — nesse caso ela <em>entra</em>, por mais cara que seja.</p>" +
        escolha(
          "Qual é o motivo de <code>C2–C3</code> (50) ser recusada?",
          [
            { text: "Porque C2 e C3 já foram visitados",
              why: "<p>Kruskal não marca vértice como visitado — isso é busca (BFS/DFS). Ele testa <em>componentes</em>: C1–C2 foi aceita mesmo com C1 e C2 já tocados por arestas anteriores.</p>" },
            { text: "Porque C2 e C3 já estão na mesma componente", ok: true,
              why: "<p>Depois das três aceitações a floresta virou uma única componente; qualquer aresta a mais fecha ciclo. É exatamente o teste do union-find: <code>find(C2) === find(C3)</code>.</p>" },
            { text: "Porque 50 é maior que os pesos já aceitos (10, 20, 30)",
              why: "<p>Peso alto não é motivo de recusa. Se C2–C3 fosse a única ligação entre as duas metades, Kruskal a aceitaria com peso 50, 500 ou 5000 — a AGM tem de conectar tudo.</p>" },
          ],
          { tag: "Nomeie a armadilha" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: cities({ C1: "{C1,C2,C3,C4}", C2: "{C1,C2,C3,C4}", C3: "{C1,C2,C3,C4}", C4: "{C1,C2,C3,C4}" }),
            edges: paint(5),
          }, {
            view: VIEW,
            marked: ["C1", "C2", "C3", "C4"],
            activeEdges: ["C1C4", "C2C3", "C3C4"],
          });
          legenda(svg);
        }
      ),
      G.domStep(
        "O conjunto T e o custo 60",
        "<p>T = {C2–C4, C1–C3, C1–C2}. Custo total 10 + 20 + 30 = 60 milhões de reais, com as quatro cidades alcançáveis entre si.</p>" +
        "<p>Como os três pesos aceitos (10, 20, 30) são estritamente menores que todos os recusados (50, 50, 75), esta AGM é única neste fixture — não há outra árvore de custo 60.</p>",
        function (host) {
          EX.Content.chips(host, MST.map(function (id) {
            return { text: id.slice(0, 2) + "–" + id.slice(2), cls: "green" };
          }));
          if (typeof G.legend === "function") {
            G.legend(host, LEGENDA, { title: "Cores do diagrama" });
          }
          G.classifiedEdges(host, TRACE.map(function (r) {
            return { from: r.id.slice(0, 2), to: r.id.slice(2), kind: r.act + " (" + r.w + ")" };
          }), { title: "Varredura de Kruskal, na ordem" });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>(a) modelo de grafo não direcionado ponderado + AGM; (b) T = {C2–C4, C1–C3, C1–C2} com custo 60.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "(a) V = cidades, E = pares {i,j} com peso p<sub>ij</sub>; a solução é a árvore geradora mínima, obtida por Kruskal (ordena as m arestas e usa union-find para o teste de ciclo) ou Prim, em O(m log m). " +
              "(b) T = {C2–C4 (10), C1–C3 (20), C1–C2 (30)}, custo <strong>60</strong> milhões.",
          });
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              "“conectar tudo ao menor custo” ⇒ AGM, nunca grafo completo",
              "n−1 arestas: se a sua resposta tem outra quantidade, algo saiu errado",
              "recusa por componente igual (union-find), não por vértice já visto",
              "empate de peso não muda o custo total da AGM",
              "custo desta instância: 10 + 20 + 30 = 60",
            ], { title: "Como reconhecer na prova" });
          }
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-23-02-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 2 · 2023/2",
    title: "Rodovias como AGM",
    type: "computacional",
    tags: ["modelagem", "agm", "kruskal"],
    hubDesc: "Modelar cidades/custos como AGM e aplicar Kruskal na tabela 4×4.",
    statement:
      "<p>Considere um problema de construção de rodovias entre n cidades: C1, …, Cn. As rodovias serão construídas de tal forma que a partir de cada cidade é possível chegar a outra diretamente. O custo de construção da rodovia entre o par de cidades (i, j) é dado por p<sub>ij</sub>. De forma a garantir viabilidade econômica ao projeto de construção de rodovias, deseja-se encontrar o conjunto de rodovias que garanta que todas as cidades sejam alcançáveis ao menor custo possível.</p>" +
      "<p>a) Descreva como esse problema pode ser modelado utilizando grafos e forneça uma descrição do método utilizado para obtenção da solução.</p>" +
      "<p>b) Aplique a modelagem e método descrito no item (a) para o caso em que existem 4 cidades, cujos custos de construção (em milhões de reais) são:</p>" +
      "<table class='ex-table'><thead><tr><th></th><th>C1</th><th>C2</th><th>C3</th><th>C4</th></tr></thead><tbody>" +
      "<tr><td>C1</td><td>0</td><td>30</td><td>20</td><td>50</td></tr>" +
      "<tr><td>C2</td><td>30</td><td>0</td><td>50</td><td>10</td></tr>" +
      "<tr><td>C3</td><td>20</td><td>50</td><td>0</td><td>75</td></tr>" +
      "<tr><td>C4</td><td>50</td><td>10</td><td>75</td><td>0</td></tr>" +
      "</tbody></table>",
    provenance: {
      kind: "prova",
      sourceId: "p2-23-02-q1",
      label: "2ª avaliação 2023/2 · Q1",
      exam: "p2-23-02",
      item: "q1",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
