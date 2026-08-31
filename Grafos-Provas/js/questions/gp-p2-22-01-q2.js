/*
 * gp-p2-22-01-q2.js — Floyd-Warshall, 2ª avaliação 2022/1 Q2.
 *
 * A matriz sozinha esconde o mecanismo: cada caixa k só pode mudar as células
 * (i,j) com i chegando em k e k chegando em j. Por isso a resolução alterna
 * grafo (quem entra × quem sai de k, com focus) e matriz (a relaxação escrita).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var INF = "∞";
  var LABS = ["1", "2", "3", "4", "5", "6"];
  var VIEW = [760, 430];

  /* Layout escolhido para não cruzar arcos: {1,2,3} à esquerda, {4,5,6} à
     direita — os dois blocos que a resposta final separa. */
  var NODES = [
    { id: "1", x: 110, y: 110 },
    { id: "2", x: 330, y: 110 },
    { id: "3", x: 330, y: 330 },
    { id: "5", x: 560, y: 110 },
    { id: "4", x: 560, y: 330 },
    { id: "6", x: 710, y: 220 },
  ];

  var ARCS = [
    { from: "1", to: "2", weight: 1, id: "a12" },
    { from: "2", to: "3", weight: 1, id: "a23" },
    { from: "2", to: "4", weight: 3, id: "a24" },
    { from: "2", to: "5", weight: 2, id: "a25" },
    { from: "3", to: "1", weight: 3, id: "a31" },
    { from: "3", to: "4", weight: 2, id: "a34" },
    { from: "4", to: "6", weight: 2, id: "a46" },
    { from: "5", to: "4", weight: -3, id: "a54" },
    { from: "6", to: "5", weight: 3, id: "a65" },
  ];

  var NODE_ROLE = {
    "1": "vértice 1 — recebe de 3; sai só para 2",
    "2": "vértice 2 — recebe de 1; sai para 3, 4 e 5 (o vértice mais “aberto”)",
    "3": "vértice 3 — recebe de 2; sai para 1 e 4",
    "4": "vértice 4 — recebe de 2, 3 e 5; sai só para 6",
    "5": "vértice 5 — recebe de 2 e 6; sai para 4 com custo −3",
    "6": "vértice 6 — recebe de 4; sai para 5",
  };

  var D = {
    0: [
      [0, 1, null, null, null, null],
      [null, 0, 1, 3, 2, null],
      [3, null, 0, 2, null, null],
      [null, null, null, 0, null, 2],
      [null, null, null, -3, 0, null],
      [null, null, null, null, 3, 0],
    ],
    1: [
      [0, 1, null, null, null, null],
      [null, 0, 1, 3, 2, null],
      [3, 4, 0, 2, null, null],
      [null, null, null, 0, null, 2],
      [null, null, null, -3, 0, null],
      [null, null, null, null, 3, 0],
    ],
    2: [
      [0, 1, 2, 4, 3, null],
      [null, 0, 1, 3, 2, null],
      [3, 4, 0, 2, 6, null],
      [null, null, null, 0, null, 2],
      [null, null, null, -3, 0, null],
      [null, null, null, null, 3, 0],
    ],
    3: [
      [0, 1, 2, 4, 3, null],
      [4, 0, 1, 3, 2, null],
      [3, 4, 0, 2, 6, null],
      [null, null, null, 0, null, 2],
      [null, null, null, -3, 0, null],
      [null, null, null, null, 3, 0],
    ],
    4: [
      [0, 1, 2, 4, 3, 6],
      [4, 0, 1, 3, 2, 5],
      [3, 4, 0, 2, 6, 4],
      [null, null, null, 0, null, 2],
      [null, null, null, -3, 0, -1],
      [null, null, null, null, 3, 0],
    ],
    5: [
      [0, 1, 2, 0, 3, 2],
      [4, 0, 1, -1, 2, 1],
      [3, 4, 0, 2, 6, 4],
      [null, null, null, 0, null, 2],
      [null, null, null, -3, 0, -1],
      [null, null, null, 0, 3, 0],
    ],
    6: [
      [0, 1, 2, 0, 3, 2],
      [4, 0, 1, -1, 2, 1],
      [3, 4, 0, 2, 6, 4],
      [null, null, null, 0, 5, 2],
      [null, null, null, -3, 0, -1],
      [null, null, null, 0, 3, 0],
    ],
  };

  /* Relaxações que efetivamente mudaram a matriz em cada caixa k. */
  var RELAX = {
    1: [["3", "2", INF, "D[3,1] + D[1,2] = 3 + 1", "4"]],
    2: [
      ["1", "3", INF, "D[1,2] + D[2,3] = 1 + 1", "2"],
      ["1", "4", INF, "D[1,2] + D[2,4] = 1 + 3", "4"],
      ["1", "5", INF, "D[1,2] + D[2,5] = 1 + 2", "3"],
      ["3", "5", INF, "D[3,2] + D[2,5] = 4 + 2", "6"],
    ],
    3: [["2", "1", INF, "D[2,3] + D[3,1] = 1 + 3", "4"]],
    4: [
      ["1", "6", INF, "D[1,4] + D[4,6] = 4 + 2", "6"],
      ["2", "6", INF, "D[2,4] + D[4,6] = 3 + 2", "5"],
      ["3", "6", INF, "D[3,4] + D[4,6] = 2 + 2", "4"],
      ["5", "6", INF, "D[5,4] + D[4,6] = −3 + 2", "−1"],
    ],
    5: [
      ["1", "4", "4", "D[1,5] + D[5,4] = 3 + (−3)", "0"],
      ["1", "6", "6", "D[1,5] + D[5,6] = 3 + (−1)", "2"],
      ["2", "4", "3", "D[2,5] + D[5,4] = 2 + (−3)", "−1"],
      ["2", "6", "5", "D[2,5] + D[5,6] = 2 + (−1)", "1"],
      ["6", "4", INF, "D[6,5] + D[5,4] = 3 + (−3)", "0"],
    ],
    6: [["4", "5", INF, "D[4,6] + D[6,5] = 2 + 3", "5"]],
  };

  function ask(q, a, opts) {
    return typeof G.ask === "function" ? G.ask(q, a, opts) : "";
  }

  function choice(q, alts, opts) {
    return typeof G.choice === "function" ? G.choice(q, alts, opts) : "";
  }

  function cell(v) {
    return v == null ? INF : String(v);
  }

  function matrixTable(host, k, activeRow) {
    var prev = k > 0 ? D[k - 1] : null;
    var cur = D[k];
    EX.Content.table(host, {
      headers: ["i\\j"].concat(LABS),
      rows: cur.map(function (row, i) {
        return [LABS[i]].concat(row.map(cell));
      }),
      activeRow: activeRow,
      cellClass: function (r, c) {
        if (c === 0 || !prev) return "";
        return prev[r][c - 1] !== cur[r][c - 1] ? "hl" : "";
      },
    });
  }

  function relaxTable(host, k) {
    EX.Content.table(host, {
      headers: ["i", "j", "D antigo", "candidato via k = " + k, "D novo"],
      rows: RELAX[k],
    });
  }

  function nodesFor() {
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = NODE_ROLE[n.id];
      return c;
    });
  }

  function arcsFor() {
    return ARCS.map(function (e) {
      var c = G.clone(e);
      c.title = "arco " + e.from + "→" + e.to + ", custo " + e.weight +
        (e.weight < 0 ? " (único arco negativo da rede)" : "");
      return c;
    });
  }

  function graph(svg, o) {
    o = o || {};
    G.drawShortest(svg, { nodes: nodesFor(), edges: arcsFor() }, {
      view: VIEW,
      directed: true,
      active: o.active || [],
      highlight: o.highlight || [],
      activeEdges: o.edges || [],
      focus: !!o.focus,
    });
  }

  function matrixStep(k, body, extra) {
    return G.domStep(
      "Caixa k = " + k + ": aplica a recorrência",
      "<p>" + body + "</p>" +
        "<p>Regra: D<sup>(k)</sup>[i,j] = min(D<sup>(k−1)</sup>[i,j], D<sup>(k−1)</sup>[i,k] + D<sup>(k−1)</sup>[k,j]). " +
        "As células destacadas são as que a caixa k = " + k + " mudou.</p>" +
        (extra || ""),
      function (host) {
        relaxTable(host, k);
        matrixTable(host, k);
      }
    );
  }

  function build() {
    return [
      G.svgStep(
        "Da matriz para o dígrafo",
        "<p>Primeiro traduza o dado: cada célula D[i,j] diferente de 0 e de ∞ é um <strong>arco</strong> i→j com aquele custo. Saem 9 arcos, e o desenho já entrega a estrutura que a matriz esconde.</p>" +
          "<p>Repare em dois fatos que explicam a resposta final: nenhum arco sai de {4, 5, 6} para {1, 2, 3} — logo as três primeiras colunas das linhas 4, 5 e 6 ficarão em ∞ — e o arco 5→4 custa <strong>−3</strong>, o que já descarta Dijkstra e obriga um método que aceite peso negativo.</p>" +
          ask(
            "Dá para garantir, <em>antes</em> de rodar as seis caixas, que D[4,1], D[5,2] e D[6,3] terminarão em ∞?",
            "<p>Dá. Floyd-Warshall só <strong>combina</strong> caminhos que já existem: D[i,j] recebe D[i,k] + D[k,j], e ∞ + x continua ∞. Como nenhum arco sai de {4, 5, 6} para {1, 2, 3}, nenhum caminho pode cruzar essa fronteira, e o algoritmo não inventa arco nenhum. As nove células do bloco inferior-esquerdo já podem ser copiadas como ∞ em todas as seis grades.</p>",
            {
              tag: "Preveja",
              hint: "<p>Pergunte-se o que a recorrência é capaz de <em>criar</em>: ela soma dois caminhos existentes, nunca abre um arco novo.</p>",
            }
          ),
        VIEW,
        function (svg) { graph(svg, {}); }
      ),
      G.domStep(
        "Indexação e a recorrência",
        "<p>A matriz impressa na prova não traz cabeçalhos. Hipótese explícita: linha/coluna i = vértice i, e a caixa k = i libera o vértice i como <em>intermediário</em>. Sem fixar isso, as seis grades k = 1 … k = 6 não casam com D.</p>" +
          "<p>Invariante: depois da caixa k, D[i,j] é o menor custo de i a j usando apenas {1, …, k} como vértices internos. A diagonal começa em 0 e nunca deve ficar negativa.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Hipótese de indexação",
            html: "Vértices 1…6 na ordem visual da matriz; k = i usa o vértice i. Declare essa hipótese na prova — ela é o que torna o trace verificável.",
          });
          matrixTable(host, 0);
        }
      ),
      G.svgStep(
        "k = 1: quem entra em 1 × quem sai de 1",
        "<p>Uma caixa k só consegue mexer nas células (i,j) com D[i,k] e D[k,j] finitos. Em 1 entra apenas 3 (custo 3) e de 1 sai apenas 2 (custo 1): um único par candidato.</p>" +
          "<p>Logo a caixa k = 1 tem no máximo uma alteração: D[3,2].</p>",
        VIEW,
        function (svg) {
          graph(svg, { active: ["1"], highlight: ["3", "2"], edges: ["a31", "a12"], focus: true });
        }
      ),
      matrixStep(1, "O par (3 → 1 → 2) fecha o caminho 3→2, que não existia como arco: D[3,2] = 3 + 1 = 4."),
      G.svgStep(
        "k = 2: o vértice que mais abre caminhos",
        "<p>Em 2 entram 1 (arco, custo 1) e 3 (caminho 3→1→2 = 4, criado na caixa anterior); de 2 saem 3, 4 e 5. São 2 × 3 pares candidatos.</p>" +
          "<p>Cuidado: “3 entra em 2” não é um arco do desenho — é o valor 4 que a matriz já guarda. A partir da caixa 2, D combina <em>caminhos</em>, não apenas arestas.</p>",
        VIEW,
        function (svg) {
          graph(svg, {
            active: ["2"], highlight: ["1", "3", "4", "5"],
            edges: ["a12", "a23", "a24", "a25"], focus: true,
          });
        }
      ),
      matrixStep(2, "Quatro células saem de ∞: 1→3 = 2, 1→4 = 4, 1→5 = 3 e 3→5 = 6."),
      matrixStep(
        3,
        "Só 2→1 melhora: 2→3→1 = 1 + 3 = 4. Os candidatos D[1,4] = 2 + 2 e D[2,4] = 1 + 2 empatam com o valor atual, e empate não substitui.",
        choice("Na caixa k = 3, a célula D[1,4] muda?", [
          { text: "Sim: 1→3→4 custa 2 + 2 = 4, então D[1,4] = 4", why: "<p>A conta está certa, mas D[1,4] <em>já</em> valia 4 desde a caixa k = 2 (por 1→2→4 = 1 + 3). O candidato empata, e a recorrência usa <code>&lt;</code>, não <code>≤</code>: sem melhora estrita, a célula não é reescrita.</p>" },
          { text: "Não: o candidato via 3 empata com o valor atual (4 = 4)", ok: true, why: "<p>Exatamente. Empate não substitui. Marcar a célula como “mudou” aqui suja o trace e faz perder o rastro de qual caixa realmente produziu o valor.</p>" },
          { text: "Não: D[1,3] ainda vale ∞ na caixa 3", why: "<p>D[1,3] deixou de ser ∞ na caixa anterior: k = 2 escreveu D[1,3] = 2 pelo caminho 1→2→3. A partir da caixa 2 a matriz guarda <em>caminhos</em>, não só arcos.</p>" },
        ], { tag: "Decida e só então confira" })
      ),
      matrixStep(4, "O vértice 4 é a única porta para 6, então a coluna 6 se preenche de uma vez: 1→6 = 6, 2→6 = 5, 3→6 = 4 e 5→6 = −3 + 2 = −1."),
      G.svgStep(
        "k = 5: o arco negativo encurta tudo que passa por 5",
        "<p>Agora entra o arco 5→4 = −3. Quem já alcançava 5 (1 com 3, 2 com 2, 3 com 6, 6 com 3) pode chegar a 4 pagando 3 a menos do que o caminho direto. Repare que só 2→5 e 6→5 são <em>arcos</em>: 1 e 3 chegam a 5 pelo desvio por 2 (1→2→5 = 3 e 3→1→2→5 = 6), valores que a matriz já guarda desde a caixa k = 2.</p>" +
          "<p>É exatamente aqui que Dijkstra erraria: ele fecharia D[2,4] = 3 antes de olhar para o desvio por 5, e nunca veria D[2,4] = 2 + (−3) = −1.</p>" +
          ask(
            "Quantas células a caixa k = 5 <em>pode</em> mudar, e quantas realmente mudam?",
            "<p>Pode mudar 4 × 2 = <strong>8</strong>: quem alcança 5 é {1 (3), 2 (2), 3 (6), 6 (3)} e o que sai de 5 é {4 (−3), 6 (−1)}. Dessas oito, cinco melhoram — D[1,4] = 0, D[1,6] = 2, D[2,4] = −1, D[2,6] = 1 e D[6,4] = 0 — e três resistem: D[3,4] (6 − 3 = 3 é pior que 2), D[3,6] (6 − 1 = 5 é pior que 4) e D[6,6] (3 − 1 = 2 é pior que 0).</p>",
            {
              tag: "Preveja",
              hint: "<p>Liste primeiro a <em>coluna</em> 5 (quem entra em 5) e a <em>linha</em> 5 (o que sai de 5). Só o produto cartesiano dessas duas listas pode mudar.</p>",
            }
          ),
        VIEW,
        function (svg) {
          /*
           * SEM focus aqui: o texto nomeia 1, 2, 3 e 6 como quem alcança 5, e
           * a derivação automática (active ∪ highlight ∪ pontas de a54/a65 =
           * {4,5,6}) escureceria exatamente 1, 2 e 3 — o argumento do passo.
           * a25 fica aceso por ser a única porta de entrada em 5 vinda de
           * {1,2,3}; 1 e 3 passam por ela.
           */
          graph(svg, { active: ["5"], highlight: ["4", "6"], edges: ["a54", "a65", "a25"] });
        }
      ),
      matrixStep(5, "Cinco células caem: D[1,4] = 0, D[1,6] = 2, D[2,4] = −1, D[2,6] = 1 e D[6,4] = 0. Já D[3,4] resiste: 6 + (−3) = 3 é pior que os 2 do arco direto 3→4."),
      matrixStep(6, "Última caixa: 4→6→5 = 2 + 3 = 5 preenche D[4,5], a única melhora que sobrou. Repare na diagonal: em nenhuma das seis caixas algum D[i,i] ficou negativo — esse é o certificado de que a rede não tem ciclo negativo. Se um D[i,i] caísse abaixo de 0, dar a volta no ciclo baratearia o caminho indefinidamente e as “distâncias” deixariam de existir."),
      G.domStep(
        "Resposta final",
        "<p>Depois de k = 6 a matriz está fechada: 4, 5 e 6 continuam sem alcançar 1, 2 e 3, e a diagonal permanece em 0.</p>",
        function (host) {
          matrixTable(host, 6);
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Linha 1: 0, 1, 2, 0, 3, 2. Linha 2: 4, 0, 1, −1, 2, 1. Linha 3: 3, 4, 0, 2, 6, 4. Linha 4: ∞, ∞, ∞, 0, 5, 2. Linha 5: ∞, ∞, ∞, −3, 0, −1. Linha 6: ∞, ∞, ∞, 0, 3, 0.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erros que a banca procura",
            html: "1) ∞ + x continua ∞ — não some com ausência de aresta. 2) Empate não substitui: só troque quando o candidato for estritamente menor. 3) Peso negativo é permitido; o que invalida o resultado é <em>ciclo</em> negativo, e ele aparece como D[i,i] &lt; 0. 4) Cada caixa k lê a matriz da caixa anterior, não a linha que você acabou de reescrever.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Matriz n × n e pedido de “todos os pares” ⇒ Floyd-Warshall em Θ(n³). Para ganhar tempo, em cada caixa k liste primeiro quem <em>entra</em> em k e quem <em>sai</em> de k: só esse produto cartesiano pode mudar, e o resto da grade você copia.",
          });
          G.checklist(host, [
            { text: "linha k e coluna k não mudam na caixa k (o desvio seria por k mesmo)", cls: "ok" },
            { text: "diagonal em 0 nas seis caixas — sem ciclo negativo", cls: "ok" },
            { text: "bloco inferior-esquerdo (linhas 4–6 × colunas 1–3) em ∞ do início ao fim", cls: "ok" },
            { text: "toda célula alterada tem a soma D[i,k] + D[k,j] escrita ao lado", cls: "ok" },
            { text: "nenhuma soma envolveu ∞ (∞ + x continua ∞)", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-22-01-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 2 · 2022/1",
    title: "Floyd-Warshall na matriz 6×6",
    type: "computacional",
    tags: ["floyd-warshall", "caminho-minimo", "matriz"],
    hubDesc: "Atualizar D por intermediário k, com a hipótese de indexação 1…6.",
    statement:
      "<p>Considere a matriz D abaixo, em que um valor na posição D[i, j] ≠ 0 representa o comprimento da aresta direcionada (i, j), enquanto ∞ representa a ausência dela. Demonstrar passo a passo o uso do método de Floyd-Warshall para se determinar a distância entre todos os pares de vértices do grafo.</p>" +
      "<p>Matriz inicial (6×6, sem cabeçalhos impressos no original):</p>" +
      "<table class='ex-table'><thead><tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead><tbody>" +
      "<tr><td>1</td><td>0</td><td>1</td><td>∞</td><td>∞</td><td>∞</td><td>∞</td></tr>" +
      "<tr><td>2</td><td>∞</td><td>0</td><td>1</td><td>3</td><td>2</td><td>∞</td></tr>" +
      "<tr><td>3</td><td>3</td><td>∞</td><td>0</td><td>2</td><td>∞</td><td>∞</td></tr>" +
      "<tr><td>4</td><td>∞</td><td>∞</td><td>∞</td><td>0</td><td>∞</td><td>2</td></tr>" +
      "<tr><td>5</td><td>∞</td><td>∞</td><td>∞</td><td>−3</td><td>0</td><td>∞</td></tr>" +
      "<tr><td>6</td><td>∞</td><td>∞</td><td>∞</td><td>∞</td><td>3</td><td>0</td></tr>" +
      "</tbody></table>" +
      "<p>A página traz seis grades vazias rotuladas k=1 … k=6.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-22-01-q2",
      label: "2ª avaliação 2022/1 · Q2",
      exam: "p2-22-01",
      item: "q2",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
