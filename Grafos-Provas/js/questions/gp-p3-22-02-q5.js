/*
 * gp-p3-22-02-q5.js — Clique maximal: algoritmo + exemplo autoral.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "1", x: 150, y: 180, title: "1 — grau 2: vizinhos 2 e 3" },
    { id: "2", x: 390, y: 90, title: "2 — grau 2: vizinhos 1 e 3" },
    { id: "3", x: 390, y: 300, title: "3 — grau 3: vizinhos 1, 2 e 4; é o único que alcança 4" },
    {
      id: "4", x: 620, y: 300,
      title: "4 — grau 1: vizinho só de 3. Todo clique que contém 4 tem no máximo 2 vértices",
    },
  ];
  var EDGES = [
    { from: "1", to: "2", title: "{1,2} — lado do triângulo" },
    { from: "2", to: "3", title: "{2,3} — lado do triângulo" },
    { from: "3", to: "1", title: "{3,1} — lado do triângulo" },
    { from: "3", to: "4", title: "{3,4} — única aresta que sai do triângulo (ponte para o grau 1)" },
  ];
  var TRI = [["1", "2"], ["2", "3"], ["3", "1"]];

  /* Caixa de destaque em passo svg: mesmas classes de EX.Content.callout. */
  function box(kind, title, html) {
    return (
      '<div class="ex-callout ' + kind + '">' +
      '<div class="ex-callout-title">' + title + "</div>" +
      '<div class="ex-callout-body">' + html + "</div></div>"
    );
  }

  function nodesWith(notes) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      if (notes && notes[n.id] != null) c.note = notes[n.id];
      return c;
    });
  }

  function draw(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: nodesWith(opts.notes), edges: EDGES }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    if (opts.legend !== false) {
      G.svgLegend(svg, opts.legend || [
        { label: "C (clique atual)", color: "var(--green)" },
        { label: "candidato", color: "var(--accent)" },
      ], { corner: "top-left" });
    }
  }

  function build() {
    return [
      G.domStep(
        "Maximal não é máximo",
        "<p>Os dois adjetivos vivem em escalas diferentes, e a prova cobra exatamente essa " +
          "distinção:</p>" +
          "<ul><li><strong>maximal</strong> é uma propriedade <em>local</em>: nenhum vértice de " +
          "fora estende C. Basta olhar a vizinhança de C;</li>" +
          "<li><strong>máximo</strong> é uma propriedade <em>global</em>: |C| = ω(G), o maior " +
          "valor possível no grafo inteiro. Exige comparar com todos os outros cliques.</li></ul>" +
          "<p>Todo clique máximo é maximal; a recíproca é falsa. O enunciado pede maximal — o " +
          "que é uma boa notícia, porque achar o máximo é NP-difícil.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "Clique maximal vs. clique máximo",
            html: "Maximal = não extensível (parada local). Máximo = maior cardinalidade " +
              "possível (ótimo global). Um algoritmo guloso garante o primeiro, nunca o segundo.",
          });
          EX.Content.table(host, {
            headers: ["", "maximal", "máximo"],
            rows: [
              ["critério", "não é extensível", "|C| = ω(G)"],
              ["como verificar", "olhar a vizinhança de C", "comparar com todos os cliques"],
              ["custo", "polinomial (guloso)", "NP-difícil"],
            ],
            activeRow: 0,
          });
        }
      ),
      G.domStep(
        "O algoritmo guloso, e por que ele está correto",
        "<p>Começa vazio e absorve, um por vez, qualquer vértice adjacente a <em>todos</em> os " +
          "que já estão em C.</p>" +
          "<ul><li><strong>Invariante:</strong> C sempre induz um subgrafo completo. Vale no " +
          "início (C = ∅) e é preservado, porque só entra quem é vizinho de todo mundo em C;</li>" +
          "<li><strong>Terminação:</strong> cada iteração aumenta |C| em 1, e |C| ≤ n;</li>" +
          "<li><strong>Parada:</strong> ao sair do laço, nenhum v ∉ C é adjacente a todo C — " +
          "que é literalmente a definição de maximal.</li></ul>" +
          "<p>Repare no que a prova de correção <em>não</em> diz: em nenhum momento |C| é " +
          "comparado com ω(G).</p>",
        function (host) {
          EX.Content.code(host, {
            code: "C ← ∅\ncand ← V\nenquanto cand ≠ ∅:\n" +
              "  escolha v ∈ cand          // aqui mora a arbitrariedade\n" +
              "  C ← C ∪ {v}\n" +
              "  cand ← cand ∩ N(v)        // sobram só os vizinhos de TODO o C\n" +
              "devolva C",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Onde a ordem entra",
            html: "A linha “escolha v ∈ cand” é livre. Duas ordens diferentes produzem dois " +
              "cliques maximais diferentes — e é isso que o exemplo a seguir explora.",
          });
        }
      ),
      G.svgStep(
        "Exemplo autoral — não há grafo no PDF",
        "<p>O enunciado pede <em>um</em> algoritmo e <em>um</em> exemplo do próprio aluno, sem " +
          "fornecer grafo. O grafo abaixo é <span class='accent'>autoral</span>: " +
          "V = {1,2,3,4}, arestas {1,2}, {2,3}, {3,1}, {3,4} — um triângulo com um pendente.</p>" +
          "<p>Ele foi escolhido pelo desequilíbrio de graus: <code>4</code> tem grau 1 e " +
          "<code>3</code> tem grau 3. É esse desequilíbrio que permite duas execuções com " +
          "respostas diferentes.</p>" +
          box(
            "warn",
            "Exemplo autoral",
            "Este grafo <strong>não</strong> está no PDF da prova. É um exemplo de autoria, " +
              "marcado como tal no corpus, para ilustrar as etapas e a distinção maximal ≠ máximo."
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            highlight: ["1", "2", "3", "4"],
            notes: { 3: "grau 3", 4: "grau 1" },
            legend: [
              { label: "vértice do exemplo", color: "var(--accent)" },
              { label: "aresta", color: "var(--ink-dim)" },
            ],
          });
        }
      ),
      G.svgStep(
        "Execução A · escolhe 4: C = {4}",
        "<p>Ordem de visita 4, 3, 2, 1. Primeira iteração: C = {4} e " +
          "<code>cand</code> passa a ser N(4) = {3}.</p>" +
          "<p>Os vértices 1 e 2 já saíram do jogo — não porque foram “rejeitados”, mas porque " +
          "não são vizinhos de 4. O guloso nunca mais volta a considerá-los.</p>" +
          G.choice(
            "Com C = {4} e <code>cand</code> = {3}, o que esta execução vai devolver?",
            [
              {
                text: "<code>{3,4}</code>",
                ok: true,
                why: "<p>Só há um candidato. Depois de absorvê-lo, " +
                  "<code>cand ← {3} ∩ N(3) = ∅</code> e o laço para.</p>",
              },
              {
                text: "<code>{1,2,3}</code>",
                why: "<p>Esse é o resultado da <em>outra</em> ordem. O guloso não desfaz " +
                  "escolhas: 1 e 2 saíram de <code>cand</code> na primeira iteração e não " +
                  "voltam.</p>",
              },
              {
                text: "<code>{2,3,4}</code>",
                why: "<p>Não é clique: 2 e 4 não são adjacentes. Clique exige <em>todas</em> " +
                  "as arestas entre os membros, não uma cadeia que os conecte.</p>",
              },
            ],
            { tag: "Preveja o resultado" }
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            focus: true,
            marked: ["4"],
            highlight: ["3"],
            activeEdges: [["3", "4"]],
            notes: { 4: "em C", 3: "candidato" },
          });
        }
      ),
      G.svgStep(
        "Execução A · absorve 3 e para: C = {3,4}",
        "<p>Só havia um candidato, então C = {3,4} e <code>cand ← {3} ∩ N(3) = ∅</code>. " +
          "O laço termina.</p>" +
          "<p>Por que 1 e 2 não entram? Ambos são vizinhos de 3, mas nenhum é vizinho de 4 — " +
          "e a condição exige adjacência a <strong>todos</strong> os membros de C.</p>" +
          G.ask(
            "O clique devolvido é maximal?",
            "<p>Sim. Nenhum vértice de fora é adjacente aos dois membros de C, que é " +
              "exatamente a definição. O algoritmo cumpriu o que promete.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            focus: true,
            marked: ["3", "4"],
            activeEdges: [["3", "4"]],
            notes: { 3: "em C", 4: "em C" },
          });
        }
      ),
      G.svgStep(
        "Armadilha: maximal com |C| = 2, e existe clique de 3",
        "<p>Ao lado do C = {3,4} devolvido, o triângulo <code>{1,2,3}</code> continua ali, " +
          "intocado. Os dois são cliques maximais; um tem 2 vértices e o outro 3.</p>" +
          box(
            "danger",
            "Erro clássico de prova",
            "Escrever “o algoritmo guloso encontra o clique máximo”. Ele encontra <em>um</em> " +
              "clique maximal. Aqui a primeira escolha (o vértice de grau 1) já condena o " +
              "resultado a ter tamanho 2, e nenhuma iteração posterior conserta."
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            marked: ["3", "4"],
            highlight: ["1", "2"],
            activeEdges: TRI,
            notes: { 3: "em C", 4: "em C", 1: "fora", 2: "fora" },
            legend: [
              { label: "C devolvido {3,4}", color: "var(--green)" },
              { label: "triângulo {1,2,3} que ficou de fora", color: "var(--yellow)" },
            ],
          });
        }
      ),
      G.svgStep(
        "Execução B · escolhe 1: C = {1}",
        "<p>Mesmo algoritmo, ordem 1, 2, 3, 4. Agora C = {1} e <code>cand</code> = N(1) = " +
          "{2, 3}. Note que <code>4</code> caiu logo na primeira iteração — o simétrico do que " +
          "aconteceu com 1 e 2 na execução A.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            focus: true,
            marked: ["1"],
            highlight: ["2", "3"],
            activeEdges: [["1", "2"], ["3", "1"]],
            notes: { 1: "em C", 2: "candidato", 3: "candidato" },
          });
        }
      ),
      G.svgStep(
        "Execução B · absorve 2: C = {1,2}",
        "<p><code>cand ← {2,3} ∩ N(2) = {3}</code>. Sobrou um candidato, e ele é adjacente " +
          "tanto a 1 quanto a 2 — a interseção sucessiva é justamente o que garante isso sem " +
          "reverificar as arestas antigas.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            focus: true,
            marked: ["1", "2"],
            highlight: ["3"],
            activeEdges: [["1", "2"], ["2", "3"], ["3", "1"]],
            notes: { 1: "em C", 2: "em C", 3: "candidato" },
          });
        }
      ),
      G.svgStep(
        "Execução B · absorve 3 e para: C = {1,2,3}",
        "<p>C = {1,2,3} e <code>cand ← {3} ∩ N(3) = ∅</code>. O 4 é vizinho de 3, mas não de 1 " +
          "nem de 2, então não estende o clique.</p>" +
          "<p>Aqui |C| = 3 = ω(G): este é maximal <em>e</em> máximo. O algoritmo não sabe disso " +
          "— quem sabe somos nós, olhando o grafo inteiro.</p>" +
          G.ask(
            "Devolver {1,2,3} prova que ω(G) = 3?",
            "<p>Não sozinho. Todo clique dá uma cota <em>inferior</em>: ω(G) ≥ 3. A igualdade " +
              "vem de um argumento à parte — um K<sub>4</sub> precisaria dos quatro vértices " +
              "dois a dois adjacentes, e <code>4</code> tem grau 1. Logo não há clique de " +
              "tamanho 4 e ω(G) = 3.</p>",
            {
              tag: "Preveja",
              hint: "<p>O que o algoritmo garante ao parar é maximalidade. Para falar de " +
                "ω é preciso olhar os graus.</p>",
            }
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            focus: true,
            marked: ["1", "2", "3"],
            activeEdges: TRI,
            notes: { 1: "em C", 2: "em C", 3: "em C" },
          });
        }
      ),
      G.domStep(
        "As duas execuções lado a lado",
        "<p>Mesmo grafo, mesmo algoritmo, mesma prova de correção — dois resultados. É a " +
          "evidência de que a parada garante <strong>maximalidade</strong>, e nada além disso.</p>" +
          "<p>Para obter o máximo seria preciso enumerar (Bron–Kerbosch) ou provar uma cota; " +
          "o enunciado não pede isso.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Ordem de escolha", "Passos de C", "C final", "|C|", "Maximal?", "Máximo?"],
            rows: [
              ["4, 3, 2, 1", "{4} → {3,4}", "{3,4}", "2", "sim", "não"],
              ["1, 2, 3, 4", "{1} → {1,2} → {1,2,3}", "{1,2,3}", "3", "sim", "sim"],
            ],
            activeRow: 0,
          });
          G.checklist(host, [
            { text: "invariante: C induz um completo", cls: "ok" },
            { text: "parada: nenhum v de fora é adjacente a todo C ⇒ maximal", cls: "ok" },
            { text: "nada no algoritmo compara |C| com ω(G)", cls: "no" },
          ], { title: "O que a correção prova (e o que não prova)" });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Qualquer algoritmo correto de clique <em>maximal</em> atende ao enunciado. Não há " +
          "resposta numérica única: a prova não fixa o grafo, e o exemplo é do aluno.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<p>Algoritmo: partir de C = ∅ e absorver repetidamente um vértice adjacente " +
              "a todos os de C, até não existir candidato. A parada é a própria definição de " +
              "maximal.</p>" +
              "<p>Exemplo <strong>autoral</strong> (triângulo 1–2–3 mais o pendente 4): " +
              "a ordem 4, 3, 2, 1 devolve {3,4}, maximal de tamanho 2; a ordem 1, 2, 3, 4 " +
              "devolve {1,2,3}, máximo de tamanho 3.</p>",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Se o enunciado disser <strong>maximal</strong>, um guloso com prova de " +
              "invariante e parada basta — e vale citar um contraexemplo mostrando que ele não " +
              "dá o máximo. Se disser <strong>máximo</strong>, guloso não serve: é preciso " +
              "enumeração (Bron–Kerbosch) ou um argumento de cota.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-22-02-q5",
    num: "5",
    subject: "Grafos",
    section: "Prova 3 · 2022/2",
    title: "Clique maximal (exemplo autoral)",
    type: "conceitual",
    tags: ["clique", "maximal", "máximo"],
    hubDesc: "Algoritmo de clique maximal e contraexemplo autoral maximal ≠ máximo.",
    statement:
      "<p>Forneça um algoritmo (passo a passo) para determinar um clique maximal de um grafo. " +
      "Apresente um exemplo que ilustre cada uma das etapas do método proposto.</p>" +
      "<p>Não há grafo na prova: o exemplo da resolução é <strong>autoral</strong>.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-22-02-q5",
      label: "3ª avaliação 2022/2 · Q5",
      exam: "p3-22-02",
      item: "q5",
    },
    answers: { autoral: true, maximalNotMaximum: true },
    parts: [{ label: "Resolução", build: build }],
  });
})();
