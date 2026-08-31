/*
 * gr-representacao.js — Representação: incidência, adjacência, listas e custo.
 * Fonte lógica: estruturas-dados-representacao (slides 02). ID estável.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /* Layout estável em TODOS os passos: só mudam realce, foco e anotações. */
  var undirectedNodes = [
    { id: "A", x: 160, y: 210, title: "A — grau 2; incide em e1 e e3; L(A) = {B, D}" },
    { id: "B", x: 380, y: 100, title: "B — grau 3; incide em e1, e2 e e4; L(B) = {A, C, D}" },
    { id: "C", x: 600, y: 210, title: "C — grau 2; incide em e2 e e5; L(C) = {B, D}" },
    { id: "D", x: 380, y: 320, title: "D — grau 3; incide em e3, e4 e e5; L(D) = {A, B, C}" },
  ];

  var undirected = {
    nodes: undirectedNodes,
    edges: [
      { from: "A", to: "B", id: "e1", label: "e1", title: "e1 = {A,B}: a coluna e1 tem 1 em A e 1 em B" },
      { from: "B", to: "C", id: "e2", label: "e2", title: "e2 = {B,C}: a coluna e2 tem 1 em B e 1 em C" },
      { from: "A", to: "D", id: "e3", label: "e3", title: "e3 = {A,D}: a coluna e3 tem 1 em A e 1 em D" },
      { from: "B", to: "D", id: "e4", label: "e4", title: "e4 = {B,D}: a coluna e4 tem 1 em B e 1 em D" },
      { from: "C", to: "D", id: "e5", label: "e5", title: "e5 = {C,D}: a coluna e5 tem 1 em C e 1 em D" },
    ],
  };

  var directedNodes = [
    { id: "A", x: 160, y: 210, title: "A — saída 2 (e1, e3), entrada 0: só produz −1 na coluna" },
    { id: "B", x: 380, y: 100, title: "B — saída 2 (e2, e4), entrada 1 (e1)" },
    { id: "C", x: 600, y: 210, title: "C — saída 0, entrada 2 (e2, e5): só recebe +1" },
    { id: "D", x: 380, y: 320, title: "D — saída 1 (e5), entrada 2 (e3, e4)" },
  ];

  var directed = {
    nodes: directedNodes,
    edges: [
      { from: "A", to: "B", id: "e1", label: "e1", title: "e1 = (A,B): −1 em A (origem), +1 em B (destino)" },
      { from: "B", to: "C", id: "e2", label: "e2", title: "e2 = (B,C): −1 em B, +1 em C" },
      { from: "A", to: "D", id: "e3", label: "e3", title: "e3 = (A,D): −1 em A, +1 em D" },
      { from: "B", to: "D", id: "e4", label: "e4", title: "e4 = (B,D): −1 em B, +1 em D" },
      { from: "D", to: "C", id: "e5", label: "e5", title: "e5 = (D,C): −1 em D, +1 em C" },
    ],
  };

  /* Clona nós acrescentando a nota curta da pílula de anotação. */
  function noted(nodes, notes) {
    return nodes.map(function (n) {
      var c = G.clone(n);
      if (notes[n.id] != null) c.note = notes[n.id];
      return c;
    });
  }

  function hl(cells) {
    return function (i, j) {
      for (var k = 0; k < cells.length; k++) {
        if (cells[k][0] === i && cells[k][1] === j) return "hl";
      }
      return "";
    };
  }

  function build() {
    return [
      G.svgStep(
        "O desenho precisa virar estrutura",
        "<p>Algoritmos não leem círculos: leem matrizes ou listas. O mesmo G admite várias representações; o que muda é o <span class='accent'>custo</span> de espaço e de consulta.</p>" +
          "<p>Fixe os nomes agora: N = 4 vértices, M = 5 arestas rotuladas e1…e5. Toda tabela adiante é este desenho reescrito.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, undirected, { view: VIEW, active: ["B"] });
        }
      ),
      G.domStep(
        "Matriz de incidência (não dirigida)",
        "<p>N linhas (vértices) × M colunas (arestas). Em grafo <span class='accent'>simples</span> cada coluna tem exatamente dois 1s — os dois extremos daquela aresta. A linha de B tem três 1s: d(B)=3.</p>" +
          "<p>Somar a matriz inteira dá 2M: cada aresta é contada uma vez em cada ponta. É o lema do aperto de mãos escrito em tabela. A hipótese “dois 1s por coluna” cai com laço: um laço envolve um vértice só, mas vale 2 no grau.</p>" +
          G.ask(
            "Sem contar célula por célula: quantos 1s tem a matriz inteira?",
            "<p><b>10</b>. Cada uma das M=5 colunas contribui com exatamente dois, então o total é 2M — e 2M é também a soma dos graus. Conferir a matriz pela soma é mais rápido do que reler o desenho.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir",
              hint: "<p>Não olhe as linhas: olhe quantas colunas há e quantos 1s cada coluna é obrigada a ter.</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["", "e1", "e2", "e3", "e4", "e5"],
            rows: [
              ["A", "1", "0", "1", "0", "0"],
              ["B", "1", "1", "0", "1", "0"],
              ["C", "0", "1", "0", "0", "1"],
              ["D", "0", "0", "1", "1", "1"],
            ],
            activeRow: 1,
            cellClass: hl([[1, 1], [1, 2], [1, 4]]),
          });
        }
      ),
      G.svgStep(
        "Uma coluna é uma aresta, nada mais",
        "<p>Antes de ler a matriz inteira, leia <span class='accent'>uma coluna</span>. A coluna e4 tem 1 só em B e em D — exatamente os dois extremos da aresta destacada; as outras quatro arestas não aparecem nela.</p>" +
          "<p>Por isso a incidência precisa de N·M células: cada aresta paga uma coluna inteira, mesmo tendo apenas dois valores não nulos.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, undirected, {
            view: VIEW,
            focus: true,
            active: ["B", "D"],
            activeEdges: ["e4"],
          });
        }
      ),
      G.svgStep(
        "Incidência dirigida: −1 sai, +1 entra",
        "<p>Convenção desta disciplina: <span class='accent'>−1</span> na origem, <span class='accent'>+1</span> no destino. Contar −1 na linha dá o grau de saída; contar +1, o de entrada. Cada coluna ainda tem só dois não-nulos.</p>" +
          "<p>Em foco, as duas arestas que saem de A: as colunas e1 e e3 têm −1 na linha de A. A soma da coluna passa a ser 0, não 2.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, directed, {
            view: VIEW,
            directed: true,
            focus: true,
            active: ["A"],
            highlight: ["B", "D"],
            activeEdges: ["e1", "e3"],
          });
        }
      ),
      G.domStep(
        "Exemplo: incidência do dígrafo",
        "<p>e1 sai de A (−1) e entra em B (+1). Não inverta a convenção: alguns livros usam o oposto.</p>" +
          "<p>Leitura rápida: a linha de C não tem nenhum −1, logo C não tem sucessor; a linha de A não tem nenhum +1, logo ninguém aponta para A.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["", "e1", "e2", "e3", "e4", "e5"],
            rows: [
              ["A", "−1", "0", "−1", "0", "0"],
              ["B", "+1", "−1", "0", "−1", "0"],
              ["C", "0", "+1", "0", "0", "+1"],
              ["D", "0", "0", "+1", "+1", "−1"],
            ],
            cellClass: function (r, c) {
              if (c === 1 && (r === 0 || r === 1)) return "hl";
              if (c === 3 && (r === 0 || r === 3)) return "hl";
              return "";
            },
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como conferir em 5 segundos",
            html: "Toda coluna soma 0 e tem exatamente um −1 e um +1. Se alguma coluna tiver dois −1, dois +1 ou três não-nulos, a matriz está errada.",
          });
        }
      ),
      G.domStep(
        "Matriz de adjacência N×N",
        "<p>A<sub>ij</sub> = 1 se há aresta de i para j. Não dirigida ⇒ matriz <span class='accent'>simétrica</span> e, ainda em grafo simples, grau = 1s na linha (= 1s na coluna). Consulta de arco em tempo constante; espaço Θ(N²) mesmo se o grafo for esparso.</p>" +
          "<p>Repare que a informação “qual aresta” se perdeu: e1…e5 sumiram. Adjacência responde <em>se existe</em>, não <em>por qual aresta</em>.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["", "A", "B", "C", "D"],
            rows: [
              ["A", "0", "1", "0", "1"],
              ["B", "1", "0", "1", "1"],
              ["C", "0", "1", "0", "1"],
              ["D", "1", "1", "1", "0"],
            ],
            activeRow: 1,
          });
        }
      ),
      G.domStep(
        "Adjacência dirigida: linha sai, coluna entra",
        "<p>A linha de A tem dois 1s (saída 2). A coluna de C tem dois 1s (entrada 2). Permutar linhas/colunas muda a matriz, não o grafo — desde que o mapa índice↔vértice acompanhe.</p>" +
          "<p>A simetria acabou: A<sub>BD</sub>=1 mas A<sub>DB</sub>=0. Perder isso é o erro clássico de copiar o procedimento do caso não dirigido.</p>" +
          G.choice(
            "Onde se lê o grau de <em>entrada</em> de C?",
            [
              {
                text: "Na <b>coluna</b> de C",
                ok: true,
                why: "<p>A<sub>iC</sub>=1 significa i→C. A coluna de C tem 1 em B e 1 em D: entrada 2.</p>",
              },
              {
                text: "Na <b>linha</b> de C",
                why: "<p>A linha é o grau de <em>saída</em>. A de C é toda 0 — C não aponta para ninguém, e é justamente por isso que confundir linha com coluna daria entrada 0.</p>",
              },
              {
                text: "Tanto faz: linha e coluna coincidem",
                why: "<p>Coincidem só no caso não dirigido, em que a matriz é simétrica. Aqui A<sub>BD</sub>=1 e A<sub>DB</sub>=0.</p>",
              },
            ]
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["", "A", "B", "C", "D"],
            rows: [
              ["A", "0", "1", "0", "1"],
              ["B", "0", "0", "1", "1"],
              ["C", "0", "0", "0", "0"],
              ["D", "0", "0", "1", "0"],
            ],
            activeRow: 0,
          });
        }
      ),
      G.svgStep(
        "Listas de adjacência",
        "<p>Uma lista por vértice. Em não dirigido, |L(v)| = d(v); a ordem dentro da lista é irrelevante. Espaço Θ(N+M): cabem os cabeçalhos e cada extremo.</p>" +
          "<p>Em foco, a lista de B: as três arestas incidentes e os três vizinhos. A nota sob cada vértice já é o tamanho da sua lista.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: noted(undirectedNodes, { A: "|L|=2", B: "|L|=3", C: "|L|=2", D: "|L|=3" }),
            edges: undirected.edges,
          }, {
            view: VIEW,
            active: ["B"],
            highlight: ["A", "C", "D"],
            activeEdges: ["e1", "e2", "e4"],
          });
        }
      ),
      G.domStep(
        "Listas: o que B enxerga",
        "<p>Exemplo: L(A)={B,D}, L(B)={A,C,D}, L(C)={B,D}, L(D)={A,B,C}. Cada aresta aparece <span class='accent'>duas vezes</span> no total — por isso a soma dos tamanhos é 2M = 10, e não 5.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "L(v)", "|L(v)| = d(v)"],
            rows: [
              ["A", "B, D", "2"],
              ["B", "A, C, D", "3"],
              ["C", "B, D", "2"],
              ["D", "A, B, C", "3"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha em dígrafo",
            html: "Por padrão L(v) guarda apenas os <em>sucessores</em>. Então |L(v)| é o grau de saída, não o grau total. Para responder “quem aponta para v?” em O(1) é preciso guardar também a lista de predecessores — e isso dobra o espaço.",
          });
        }
      ),
      G.svgStep(
        "A consulta que separa as estruturas: existe A–C?",
        "<p>Só o par (A, C) importa aqui. Na adjacência a resposta é uma célula: A<sub>AC</sub>=0, tempo constante. Nas listas é preciso <span class='accent'>varrer</span> L(A)={B,D} até o fim para concluir que C não está lá — O(d(A)).</p>" +
          "<p>Nenhuma aresta liga os dois vértices em foco: essa ausência é a resposta, e o custo de descobri-la é o que decide a escolha da estrutura.</p>" +
          G.ask(
            "Quantas comparações a lista de A exige para responder “não existe A–C”?",
            "<p><b>d(A) = 2</b>: é preciso olhar B, depois D, e só então concluir. Responder <em>não</em> custa a lista inteira; responder <em>sim</em> pode parar no meio. O pior caso de uma busca em lista é sempre a resposta negativa.</p>",
            { tag: "Preveja", reveal: "Conferir" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: noted(undirectedNodes, { A: "varre L(A)", C: "procurado" }),
            edges: undirected.edges,
          }, {
            view: VIEW,
            active: ["A", "C"],
            dim: ["B", "D"],
          });
        }
      ),
      G.domStep(
        "Armadilha: custo da estrutura errada",
        "<p>Incidência ocupa Θ(N·M). Em grafo denso M≈N², isso vira Θ(N³). Adjacência é Θ(N²) sempre — boa para densos. Listas são Θ(N+M), mas testar se uv existe custa O(grau), não O(1).</p>" +
          "<p>Cada coluna da tabela responde a <span class='accent'>uma</span> pergunta. A incidência é O(1) para “v incide na aresta e?”, e isso costuma ser confundido com “existe a aresta uv?” — para esta última ela é a pior das três: não há índice por par, só resta varrer as M colunas.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["estrutura", "espaço", "existe aresta uv?", "quando usar"],
            rows: [
              ["incidência N×M", "Θ(NM) → Θ(N³) se denso", "Θ(M): varre as colunas", "O(1) para “v incide em e?”; a aresta é objeto"],
              ["adjacência N×N", "Θ(N²)", "O(1)", "grafo denso"],
              ["listas", "Θ(N+M)", "O(grau)", "grafo esparso"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha",
            html: "Uma matriz representa o grafo de forma inequívoca, mas o mesmo grafo tem muitas matrizes (permutação de índices). Sem o mapa vértice↔linha a matriz sozinha não “é” o desenho.",
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Escolha a estrutura pelo perfil de consultas e pela densidade, não pelo hábito.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html:
              "Incidência: colunas = arestas (−1/+1 se dirigido). Adjacência: A<sub>ij</sub> e espaço N². Listas: N+M, sucessores por padrão. Convenção da disciplina na incidência dirigida: −1 origem, +1 destino.",
          });
          EX.Content.table(host, {
            headers: ["Se a pergunta é…", "Leia…"],
            rows: [
              ["grau de v (não dirigido)", "1s na linha v (incidência ou adjacência) = |L(v)|"],
              ["grau de saída / entrada", "−1 / +1 na linha v, ou linha / coluna da adjacência"],
              ["existe uv?", "célula da adjacência (O(1)) ou varredura de L(u)"],
              ["quais são as arestas?", "colunas da incidência — só ela nomeia e1…e5"],
            ],
          });
          G.checklist(host, [
            { text: "toda coluna da incidência tem dois não-nulos (e soma 0 se dirigida)", cls: "ok" },
            { text: "soma da incidência não dirigida = 2M = soma dos graus", cls: "ok" },
            { text: "adjacência não dirigida é simétrica; dirigida, quase nunca", cls: "ok" },
            { text: "linha = saída, coluna = entrada", cls: "ok" },
            { text: "soma dos |L(v)| = 2M no não dirigido; = M no dirigido (só sucessores)", cls: "ok" },
            { text: "escolheu a estrutura olhando a consulta que vai repetir, não a densidade sozinha", cls: "ok" },
          ], { title: "Antes de entregar, confira" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-representacao",
    num: "04",
    subject: "Grafos",
    section: "Representação",
    title: "Matrizes e listas",
    type: "conceitual",
    tags: ["incidência", "adjacência", "listas", "custo", "espaço"],
    hubDesc: "Matrizes de incidência e adjacência, listas e o custo de cada escolha.",
    statement: "Entenda como gravar um grafo em matriz de incidência, matriz de adjacência ou listas, e o custo de espaço e de consulta de cada uma.",
    provenance: {
      kind: "conceito",
      sourceId: "estruturas-dados-representacao",
      label: "Estruturas de dados para representação de grafos",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
