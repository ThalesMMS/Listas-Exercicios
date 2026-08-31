/*
 * gp-p3-22-02-q2.js — Húngaro 4×4: cada transformação da matriz, custo 15.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var COLS = ["T1", "T2", "T3", "T4"];
  var ROWS = ["M1", "M2", "M3", "M4"];
  var ORIG = [
    [14, 5, 8, 7],
    [2, 12, 6, 5],
    [7, 8, 3, 9],
    [2, 4, 6, 10],
  ];
  var AFTER_ROW = [
    [9, 0, 3, 2],
    [0, 10, 4, 3],
    [4, 5, 0, 6],
    [0, 2, 4, 8],
  ];
  var AFTER_COL = [
    [9, 0, 3, 0],
    [0, 10, 4, 1],
    [4, 5, 0, 4],
    [0, 2, 4, 6],
  ];
  var AFTER_ADJ = [
    [10, 0, 3, 0],
    [0, 9, 3, 0],
    [5, 5, 0, 4],
    [0, 1, 3, 5],
  ];
  /* Linhas M1 e M3 e coluna T1 formam a cobertura mínima do 4º passo. */
  var COVER_ROWS = { 0: true, 2: true };
  var COVER_COLS = { 0: true };
  var ASSIGN = [1, 3, 2, 0]; // M1→T2, M2→T4, M3→T3, M4→T1

  /*
   * Tabela da matriz. `caption` diz o que ESTE passo está destacando — antes
   * todas as tabelas anunciavam "zeros independentes", inclusive as que ainda
   * não tinham zeros independentes nenhum.
   */
  function matrixTable(host, title, matrix, opts) {
    opts = opts || {};
    EX.Content.callout(host, {
      kind: opts.kind || "note",
      title: title,
      html: opts.caption || "Amarelo marca as células de que este passo fala.",
    });
    EX.Content.table(host, {
      headers: [""].concat(COLS),
      rows: matrix.map(function (row, i) {
        return [ROWS[i]].concat(row.map(function (v, j) {
          if (opts.assign && opts.assign[i] === j) {
            return { html: "<span class='ok'>" + v + "</span>" };
          }
          return v;
        }));
      }),
      cellClass: function (r, c) {
        if (c === 0) return "";
        var j = c - 1;
        var v = matrix[r][j];
        if (opts.assign && opts.assign[r] === j) return "hl";
        if (opts.cover && (COVER_ROWS[r] || COVER_COLS[j])) return "hl";
        if (opts.uncovered && !COVER_ROWS[r] && !COVER_COLS[j]) return "hl";
        if (opts.hlZero && v === 0) return "hl";
        return "";
      },
    });
  }

  /*
   * Bipartido dos zeros da matriz ajustada: atribuir = emparelhar. As posições
   * são as mesmas nos três passos svg; só mudam active/marked/activeEdges.
   */
  var BI_NODES = [
    { id: "M1", x: 240, y: 60, title: "M1 — zeros em T2 e T4: duas opções" },
    { id: "M2", x: 240, y: 168, title: "M2 — zeros em T1 e T4: duas opções" },
    { id: "M3", x: 240, y: 276, title: "M3 — zero só em T3: escolha forçada" },
    { id: "M4", x: 240, y: 384, title: "M4 — zero só em T1: escolha forçada" },
    { id: "T1", x: 560, y: 60, title: "T1 — zeros vindos de M2 e M4" },
    { id: "T2", x: 560, y: 168, title: "T2 — zero só vindo de M1" },
    { id: "T3", x: 560, y: 276, title: "T3 — zero só vindo de M3" },
    { id: "T4", x: 560, y: 384, title: "T4 — zeros vindos de M1 e M2" },
  ];
  var BI_EDGES = [
    { from: "M1", to: "T2", title: "custo reduzido 0 · setup original 5" },
    { from: "M1", to: "T4", title: "custo reduzido 0 · setup original 7" },
    { from: "M2", to: "T1", title: "custo reduzido 0 · setup original 2" },
    { from: "M2", to: "T4", title: "custo reduzido 0 · setup original 5" },
    { from: "M3", to: "T3", title: "custo reduzido 0 · setup original 3" },
    { from: "M4", to: "T1", title: "custo reduzido 0 · setup original 2" },
  ];
  var MATCH = [["M1", "T2"], ["M2", "T4"], ["M3", "T3"], ["M4", "T1"]];

  function drawBip(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: BI_NODES, edges: BI_EDGES }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    G.svgLegend(svg, opts.legend || [
      { label: "aresta = célula zero", color: "var(--ink-dim)" },
      { label: "escolhida", color: "var(--yellow)" },
    ], { corner: "top-left" });
  }

  function build() {
    return [
      G.domStep(
        "A regra que autoriza mexer na matriz",
        "<p>Quatro máquinas, quatro tarefas, uma tarefa por máquina: o problema é escolher " +
          "uma célula por linha e por coluna minimizando a soma.</p>" +
          "<p>O Húngaro se apoia num único fato: <strong>subtrair uma constante de uma linha " +
          "inteira (ou coluna inteira) não muda qual atribuição é ótima</strong> — toda " +
          "atribuição usa exatamente uma célula daquela linha, então todas perdem o mesmo tanto. " +
          "É isso que permite reduzir a matriz até os zeros contarem a história.</p>",
        function (host) {
          matrixTable(host, "Tempos de setup (matriz original)", ORIG, {
            caption: "Nenhum destaque ainda: é a matriz do enunciado, intacta.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha de prova",
            html: "A redução preserva o <em>argmin</em>, não o <em>valor</em>. O custo tem de " +
              "ser lido de volta na matriz <strong>original</strong>; somar zeros dá 0, não 15.",
          });
        }
      ),
      G.domStep(
        "1ª transformação: subtrair o mínimo de cada linha",
        "<p>Mínimos por linha: 5, 2, 3, 2. Depois da subtração, toda linha tem pelo menos um " +
          "zero — ou seja, toda máquina tem ao menos uma tarefa “de custo relativo nulo”.</p>" +
          "<p>Zeros criados: (M1,T2), (M2,T1), (M3,T3), (M4,T1).</p>" +
          G.ask(
            "As colunas já têm todas um zero?",
            "<p>Não: a coluna <code>T4</code> ficou com 2, 3, 6, 8 — nenhum zero. " +
              "É exatamente por isso que existe a segunda transformação.</p>",
            { tag: "Preveja" }
          ),
        function (host) {
          matrixTable(host, "Após a redução por linhas", AFTER_ROW, {
            hlZero: true,
            caption: "Amarelo: os zeros criados. Note que T4 ainda não tem nenhum.",
          });
        }
      ),
      G.domStep(
        "2ª transformação: subtrair o mínimo de cada coluna",
        "<p>Mínimos por coluna: 0, 0, 0 e <strong>2</strong>. Só T4 muda; subtrair 2 nessa " +
          "coluna cria o zero em (M1,T4).</p>" +
          "<p>Agora cada linha e cada coluna têm pelo menos um zero. Se existisse uma escolha " +
          "de quatro zeros sem repetir linha nem coluna, ela já seria a atribuição ótima.</p>",
        function (host) {
          matrixTable(host, "Após a redução por colunas", AFTER_COL, {
            hlZero: true,
            caption: "Cinco zeros: (M1,T2), (M1,T4), (M2,T1), (M3,T3), (M4,T1).",
          });
        }
      ),
      G.domStep(
        "Por que ainda não há quatro zeros independentes",
        "<p>Independentes = um zero por linha e por coluna. Olhe as linhas <code>M2</code> e " +
          "<code>M4</code>: cada uma tem <strong>um único</strong> zero, e é o mesmo, em " +
          "<code>T1</code>. Duas linhas disputando a mesma coluna ⇒ no máximo três zeros " +
          "independentes.</p>" +
          "<p>Isso não é azar de escolha: é impossível por contagem. Faltam zeros, e o " +
          "próximo passo é criar mais um.</p>",
        function (host) {
          matrixTable(host, "O choque em T1", AFTER_COL, {
            kind: "danger",
            caption: "M2 e M4 só têm zero em T1. Qualquer atribuição deixa uma das duas sem zero.",
            hlZero: true,
          });
          EX.Content.table(host, {
            headers: ["Linha", "Zeros disponíveis"],
            rows: [
              ["M1", "T2, T4"],
              ["M2", "T1"],
              ["M3", "T3"],
              ["M4", "T1"],
            ],
            activeRow: 3,
          });
        }
      ),
      G.domStep(
        "Cobertura mínima: 3 retas < n = 4",
        "<p>O teste de parada do Húngaro é o teorema de <strong>König</strong>: o número mínimo " +
          "de retas (linhas ou colunas) que cobrem todos os zeros é igual ao número máximo de " +
          "zeros independentes.</p>" +
          "<p>Aqui bastam três retas: coluna <code>T1</code>, linha <code>M1</code> e linha " +
          "<code>M3</code>. Três < 4 confirma, sem tentativa e erro, que ainda não dá para " +
          "atribuir.</p>",
        function (host) {
          matrixTable(host, "Cobertura com 3 retas", AFTER_COL, {
            cover: true,
            caption: "Amarelo: células cobertas por T1, M1 ou M3. Todos os zeros caem no amarelo.",
          });
        }
      ),
      G.domStep(
        "α = o menor valor descoberto",
        "<p>As células <em>fora</em> da cobertura são as candidatas a virar zero. Elas ocupam " +
          "as linhas M2 e M4 nas colunas T2, T3 e T4: valores 10, 4, 1, 2, 4, 6.</p>" +
          "<p>O menor é <strong>α = 1</strong>, em (M2, T4). É o mínimo ajuste que cria um zero " +
          "novo sem produzir nenhum valor negativo.</p>",
        function (host) {
          matrixTable(host, "Células descobertas", AFTER_COL, {
            uncovered: true,
            caption: "Amarelo: o que a cobertura NÃO alcança. O mínimo desse bloco é α = 1.",
          });
        }
      ),
      G.domStep(
        "3ª transformação: −α no descoberto, +α no duplamente coberto",
        "<p>Regra: descobertos perdem α; células cobertas <em>duas vezes</em> (cruzamento de " +
          "linha coberta com coluna coberta) ganham α; as cobertas uma vez só ficam iguais. " +
          "Isso equivale a subtrair α das linhas descobertas e somar α às colunas cobertas — " +
          "por isso o argmin sobrevive.</p>" +
          "<p>Cruzamentos: (M1,T1) 9→10 e (M3,T1) 4→5. Nasce o zero em (M2,T4).</p>" +
          G.choice(
            "A célula (M1,T1) valia 9. Quanto ela vale depois do ajuste com α = 1?",
            [
              {
                text: "<code>10</code>",
                ok: true,
                why: "<p>Ela está na linha M1 <em>e</em> na coluna T1, as duas cobertas: " +
                  "é cruzamento, logo <strong>+α</strong>.</p>",
              },
              {
                text: "<code>8</code>",
                why: "<p>Esse seria o valor se (M1,T1) estivesse descoberta. Ela está " +
                  "coberta duas vezes — subtrair aqui produziria valores negativos " +
                  "adiante e desmontaria a redução.</p>",
              },
              {
                text: "<code>9</code>, porque células cobertas não mudam",
                why: "<p>Só as cobertas <em>uma</em> vez ficam iguais. Se o cruzamento " +
                  "também não mudasse, a soma de cada coluna coberta cairia e zeros " +
                  "antigos seriam destruídos.</p>",
              },
            ],
            { tag: "Decida antes de olhar a tabela" }
          ),
        function (host) {
          matrixTable(host, "Após o ajuste com α = 1", AFTER_ADJ, {
            hlZero: true,
            caption: "Seis zeros agora — e M2 deixou de depender só de T1.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro previsível",
            html: "Somar α em <strong>todas</strong> as células cobertas (e não só nos " +
              "cruzamentos) destrói zeros que já existiam e o método entra em laço.",
          });
        }
      ),
      G.svgStep(
        "Os zeros viram arestas: atribuir = emparelhar",
        "<p>Cada zero da matriz ajustada é uma aresta entre uma máquina e uma tarefa. " +
          "“Quatro zeros independentes” é o mesmo que “emparelhamento perfeito” neste " +
          "bipartido — e é assim que o Húngaro conversa com König.</p>" +
          "<p>Passe o mouse (ou navegue pelo teclado) num vértice para ver quais zeros ele " +
          "tem: cada aresta guarda também o setup original correspondente.</p>",
        VIEW,
        function (svg) {
          drawBip(svg, {
            highlight: ["M1", "M2", "M3", "M4"],
            legend: [
              { label: "aresta = célula com custo reduzido 0", color: "var(--ink-dim)" },
              { label: "máquina a atribuir", color: "var(--accent)" },
            ],
          });
        }
      ),
      G.svgStep(
        "Começar pelo grau 1: M3 e M4 estão forçadas",
        "<p>Em emparelhamento, quem tem uma única opção decide primeiro. <code>M3</code> só " +
          "toca <code>T3</code>; <code>M4</code> só toca <code>T1</code>. As duas arestas " +
          "entram sem escolha.</p>" +
          G.ask(
            "O que essas duas decisões eliminam?",
            "<p><code>T1</code> fica ocupada, então a aresta <code>M2–T1</code> morre. " +
              "Sobra para M2 apenas <code>T4</code>.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawBip(svg, {
            focus: true,
            active: ["M3", "M4"],
            marked: ["T3", "T1"],
            activeEdges: [["M3", "T3"], ["M4", "T1"]],
            legend: [
              { label: "opção única", color: "var(--yellow)" },
              { label: "descartada neste passo", color: "var(--ink-dim)" },
            ],
          });
        }
      ),
      G.svgStep(
        "O resto fecha sozinho — e por isso é única",
        "<p>Com T1 tomada, <code>M2</code> vai para <code>T4</code>. Com T4 tomada, " +
          "<code>M1</code> só pode ir para <code>T2</code>. Nenhuma bifurcação sobrou: " +
          "a atribuição de custo mínimo é <strong>única</strong>.</p>" +
          "<p>M1→T2, M2→T4, M3→T3, M4→T1.</p>",
        VIEW,
        function (svg) {
          drawBip(svg, {
            marked: ["M1", "M2", "M3", "M4", "T1", "T2", "T3", "T4"],
            activeEdges: MATCH,
            legend: [
              { label: "emparelhamento perfeito", color: "var(--yellow)" },
              { label: "zero não usado", color: "var(--ink-dim)" },
            ],
          });
        }
      ),
      G.domStep(
        "Voltar à matriz original e somar",
        "<p>O custo <strong>não</strong> se lê na matriz reduzida. Nas mesmas quatro posições, " +
          "na matriz do enunciado: 5 + 5 + 3 + 2 = <span class='accent'>15</span>.</p>" +
          G.ask(
            "Dá para conferir o 15 sem voltar à matriz original?",
            "<p>Sim: some tudo o que foi subtraído ao longo das posições escolhidas — " +
              "12 (mínimos de linha 5+2+3+2) + 2 (coluna T4) + 1 (α) = <strong>15</strong>. " +
              "As quatro células valem 0 no fim, então o total original é a soma das reduções.</p>",
            { tag: "Confira" }
          ),
        function (host) {
          matrixTable(host, "Zeros independentes na matriz ajustada", AFTER_ADJ, {
            assign: ASSIGN,
            caption: "Verde: as quatro células escolhidas, uma por linha e uma por coluna.",
          });
          matrixTable(host, "As mesmas posições na matriz original", ORIG, {
            assign: ASSIGN,
            kind: "tip",
            caption: "5 + 5 + 3 + 2 = 15.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>A atribuição ótima é única e o tempo total de setup é 15.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Máquina", "Tarefa", "Custo original"],
            rows: [
              ["01", "02", "5"],
              ["02", "04", "5"],
              ["03", "03", "3"],
              ["04", "01", "2"],
              ["total", "", "15"],
            ],
            activeRow: 4,
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Máquina 01→Tarefa 02, 02→Tarefa 04, 03→Tarefa 03, 04→Tarefa 01. " +
              "<strong>Custo 15</strong> (única).",
          });
          G.checklist(host, [
            { text: "reduzir por linhas, depois por colunas", cls: "ok" },
            { text: "cobrir os zeros com o mínimo de retas (König)", cls: "ok" },
            { text: "menos de n retas ⇒ ajustar com α e repetir", cls: "ok" },
            { text: "ler o custo na matriz ORIGINAL", cls: "ok" },
          ], { title: "Como reconhecer na prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Enunciado com matriz n×n e “uma tarefa por máquina” = Húngaro. O sinal de " +
              "que falta uma iteração é sempre o mesmo: <strong>cobertura mínima &lt; n</strong>.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-22-02-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 3 · 2022/2",
    title: "Húngaro 4×4: setup mínimo",
    type: "computacional",
    tags: ["húngaro", "atribuição"],
    hubDesc: "Reduzir a matriz 4×4 até quatro zeros independentes; custo 15.",
    statement:
      "<p>Uma empresa possui 04 máquinas para realizar 04 tarefas, sendo que cada máquina deve ser atribuída a uma única tarefa (e vice-versa). " +
      "Os tempos de preparação (setup) de cada máquina para cada tarefa são indicados na tabela abaixo. " +
      "Determine a atribuição de máquinas a tarefas que minimize o tempo total de setup.</p>" +
      "<table class='ex-table'><thead><tr><th></th><th>Tarefa 01</th><th>Tarefa 02</th><th>Tarefa 03</th><th>Tarefa 04</th></tr></thead><tbody>" +
      "<tr><td>Máquina 01</td><td>14</td><td>5</td><td>8</td><td>7</td></tr>" +
      "<tr><td>Máquina 02</td><td>2</td><td>12</td><td>6</td><td>5</td></tr>" +
      "<tr><td>Máquina 03</td><td>7</td><td>8</td><td>3</td><td>9</td></tr>" +
      "<tr><td>Máquina 04</td><td>2</td><td>4</td><td>6</td><td>10</td></tr>" +
      "</tbody></table>",
    provenance: {
      kind: "prova",
      sourceId: "p3-22-02-q2",
      label: "3ª avaliação 2022/2 · Q2",
      exam: "p3-22-02",
      item: "q2",
    },
    answers: { cost: 15, unique: true },
    parts: [{ label: "Resolução", build: build }],
  });
})();
