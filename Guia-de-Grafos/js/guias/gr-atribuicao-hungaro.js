/*
 * gr-atribuicao-hungaro.js — Método Húngaro: redução, cobertura de zeros, atribuição.
 * Matriz quadrada (máquinas×tarefas) e retangular (dummy / quadratizar).
 *
 * R16: dois passos SVG amarram a matriz ao grafo bipartido (o modelo e o
 * emparelhamento final), com focus/shown, tooltips de custo e callouts de
 * armadilha nos pontos em que a prova costuma cobrar.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var U = EX.util;
  var VIEW = [760, 460];

  var ROWS = ["M1", "M2", "M3", "M4"];
  var COLS = ["T1", "T2", "T3", "T4"];
  var C0 = [
    [14, 5, 8, 7],
    [2, 12, 6, 5],
    [7, 8, 3, 9],
    [2, 4, 6, 10],
  ];
  var C1 = [
    [9, 0, 3, 2],
    [0, 10, 4, 3],
    [4, 5, 0, 6],
    [0, 2, 4, 8],
  ];
  var C2 = [
    [9, 0, 3, 0],
    [0, 10, 4, 1],
    [4, 5, 0, 4],
    [0, 2, 4, 6],
  ];
  var C3 = [
    [10, 0, 3, 0],
    [0, 9, 3, 0],
    [5, 5, 0, 4],
    [0, 1, 3, 5],
  ];
  var ASSIGN = [[0, 1], [1, 3], [2, 2], [3, 0]];

  /* Grafo bipartido do mesmo problema. As coordenadas NÃO mudam entre os
     passos: só variam quais arestas aparecem e quais estão em foco.

     O espaçamento é maior no MEIO da coluna (90, 140, 90) de propósito. Com
     passo uniforme, M2→T4 e M3→T3 têm exatamente o mesmo ponto médio — e no
     passo do emparelhamento os dois custos (5 e 3) eram escritos um em cima
     do outro. Abrir o vão central separa os pontos médios sem tirar nenhuma
     aresta do K4,4 nem mexer na ordem M1..M4 / T1..T4 da matriz. */
  var BI_Y = [70, 160, 300, 390];
  var BI_NODES = [];
  ROWS.forEach(function (r, i) {
    BI_NODES.push({
      id: r, x: 200, y: BI_Y[i],
      title: r + " — agente: sai dele exatamente uma aresta da atribuição",
    });
  });
  COLS.forEach(function (c, j) {
    BI_NODES.push({
      id: c, x: 560, y: BI_Y[j],
      title: c + " — tarefa: chega nela exatamente uma aresta da atribuição",
    });
  });

  function biEdges(withLabel) {
    var out = [];
    ROWS.forEach(function (r, i) {
      COLS.forEach(function (c, j) {
        var e = {
          from: r, to: c, id: r + "-" + c,
          title: r + " → " + c + " custa " + C0[i][j],
        };
        if (withLabel) e.label = String(C0[i][j]);
        out.push(e);
      });
    });
    return out;
  }

  var BI_PLAIN = biEdges(false);
  var BI_COST = biEdges(true);
  var ASSIGN_IDS = ASSIGN.map(function (p) {
    return ROWS[p[0]] + "-" + COLS[p[1]];
  });
  var LINHA_M1 = COLS.map(function (c) {
    return "M1-" + c;
  });

  function isZero(v) {
    return Number(v) === 0;
  }

  function assignedAt(r, c, assign) {
    return (assign || []).some(function (p) {
      return p[0] === r && p[1] === c;
    });
  }

  function drawMatrix(host, spec) {
    spec = spec || {};
    var matrix = spec.matrix;
    var coveredRows = spec.coveredRows || [];
    var coveredCols = spec.coveredCols || [];
    var assign = spec.assign || [];
    var title = spec.title || "Matriz de custos";
    var rowH = spec.rowHeaders || ROWS;
    var colH = spec.colHeaders || COLS;
    var headers = [""].concat(colH);
    var rows = matrix.map(function (row, r) {
      var cells = [{ html: U.escapeHtml(rowH[r]) }];
      row.forEach(function (v, c) {
        var cls = [];
        if (isZero(v)) cls.push("ok");
        if (assignedAt(r, c, assign)) cls.push("accent");
        var inner = U.escapeHtml(String(v));
        if (cls.length) inner = "<span class='" + cls.join(" ") + "'>" + inner + "</span>";
        cells.push({ html: inner });
      });
      return cells;
    });
    host.appendChild(U.el("div", "ex-callout-title", U.escapeHtml(title)));
    EX.Content.table(host, {
      headers: headers,
      rows: rows,
      cellClass: function (r, c) {
        if (c === 0) return "";
        var col = c - 1;
        if (assignedAt(r, col, assign)) return "hl";
        if (coveredRows.indexOf(r) >= 0 || coveredCols.indexOf(col) >= 0) return "hl";
        return "";
      },
    });
  }

  function drawBipartite(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: BI_NODES, edges: opts.edges || BI_PLAIN }, {
      view: VIEW,
      active: opts.active,
      marked: opts.marked,
      highlight: opts.highlight,
      activeEdges: opts.activeEdges,
      shown: opts.shown,
      focus: opts.focus,
      dim: opts.dim,
    });
    svg.label(VIEW[0] / 2, 22, opts.caption || "agentes × tarefas", {
      size: 13, weight: 700, color: "var(--ink-dim)",
    });
  }

  function build() {
    return [
      G.domStep(
        "Atribuição é matching bipartido ponderado",
        "<p>Cada máquina faz uma tarefa e cada tarefa cabe a uma máquina: na matriz de decisão entra <b>exatamente um</b> 1 por linha e por coluna, " +
          "e o custo é a soma das células escolhidas. Isso é emparelhamento perfeito de custo mínimo em K<sub>n,n</sub>.</p>",
        function (host) {
          drawMatrix(host, { matrix: C0, title: "Custos originais (4×4)" });
          EX.Content.callout(host, {
            kind: "note",
            title: "Modelo",
            html: "Linha = agente, coluna = tarefa. A célula (i,j) é o custo de ligar i a j.",
          });
        }
      ),
      G.svgStep(
        "A mesma matriz é um K4,4",
        "<p>Cada célula da matriz é uma <em>aresta</em> entre um agente e uma tarefa; o custo é o peso. " +
          "Em destaque, as quatro opções de M1 — passe o mouse numa aresta para ver o custo.</p>" +
          "<p>Escolher uma delas <span class='no'>elimina</span> as outras três: a restrição “um por linha” é exatamente a restrição de emparelhamento. " +
          "Escolher 4 arestas sem repetir vértice é escolher 4 células sem repetir linha nem coluna.</p>",
        VIEW,
        function (svg) {
          drawBipartite(svg, {
            activeEdges: LINHA_M1,
            focus: true,
            caption: "K4,4 · as 4 opções de M1",
          });
        }
      ),
      G.domStep(
        "Redução pelas linhas",
        "<p>Subtrair o mínimo de cada linha não muda a atribuição ótima: toda solução usa exatamente uma célula por linha, " +
          "logo <em>todas</em> perdem a mesma constante e a ordem entre elas se mantém. " +
          "Mínimos: 5, 2, 3, 2. Aparecem os primeiros <span class='ok'>zeros</span>.</p>",
        function (host) {
          drawMatrix(host, { matrix: C1, title: "Após mín. das linhas" });
        }
      ),
      G.domStep(
        "Redução pelas colunas",
        "<p>O mesmo argumento nas colunas — uma célula por coluna. Mínimos: 0, 0, 0, 2. A matriz continua equivalente: " +
          "um matching de zeros independentes nessa matriz é ótimo na original, e custo 0 aqui é o mínimo possível.</p>",
        function (host) {
          drawMatrix(host, { matrix: C2, title: "Após mín. das colunas" });
        }
      ),
      G.domStep(
        "Cobertura mínima de zeros",
        "<p>Monte o grafo bipartido dos zeros: linhas e colunas são os vértices, cada zero é uma aresta. Traçar uma linha ou uma coluna é escolher um vértice que cobre todas as arestas dele. " +
          "Como esse grafo <em>é</em> bipartido, vale <span class='accent'>König</span>: a menor cobertura por linhas/colunas tem exatamente o tamanho do maior conjunto de zeros independentes.</p>" +
          G.ask(
            "Antes de contar os traços: por que esta matriz <em>não</em> tem 4 zeros independentes?",
            "<p>Porque M2 e M4 têm zero em uma coluna só, e é a <b>mesma</b>: T1. Uma das duas fica sem zero para ocupar, então o maior conjunto independente tem 3 zeros — " +
              "e, por König, 3 traços bastam para cobrir todos eles.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir",
              hint: "<p>Olhe linha por linha e liste em que colunas cada uma tem zero. Duas linhas com a mesma única opção já limitam o total.</p>",
            }
          ) +
          "<p>São mesmo 3 &lt; 4: coluna T1, linha M1, linha M3. Cobertura menor que n é o sinal de que ainda falta zero — e é o que dispara o ajuste do passo seguinte.</p>",
        function (host) {
          drawMatrix(host, {
            matrix: C2,
            title: "Cobertura com 3 linhas",
            coveredRows: [0, 2],
            coveredCols: [0],
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha",
            html: "A cobertura tem de ser <b>mínima</b>. Traçar quatro linhas quando três bastam faz o teste “cobertura = n” dar falso positivo e a atribuição sair errada.",
          });
        }
      ),
      G.domStep(
        "Ajuste pelo α descoberto",
        "<p>α = mínimo das células <em>não</em> cobertas = 1, em (M2, T4). Subtrai-se α do descoberto e soma-se α nas interseções da cobertura. " +
          "Zeros velhos nas linhas cobertas uma vez permanecem.</p>" +
          "<p>Por que isso ainda preserva o ótimo: o ajuste equivale a subtrair α de cada linha <em>não</em> coberta e depois somar α em cada coluna coberta — " +
          "duas reduções de linha/coluna a mais. Cada uma delas muda o custo de <em>toda</em> atribuição pela mesma constante, então o mínimo continua no mesmo lugar.</p>" +
          G.choice(
            "α é o menor valor de qual conjunto de células?",
            [
              {
                text: "das células <b>não cobertas</b> por traço nenhum",
                ok: true,
                why: "<p>α = 1, em (M2, T4). Subtrair esse mínimo cria pelo menos um zero novo fora da cobertura — exatamente o que faltava para o próximo emparelhamento.</p>",
              },
              {
                text: "da matriz inteira",
                why: "<p>Daria α = 0, porque a matriz reduzida já está cheia de zeros. Subtrair 0 não muda nada e o algoritmo trava repetindo a mesma cobertura.</p>",
              },
              {
                text: "das células cobertas por um traço",
                why: "<p>Essas são justamente as que o ajuste <b>não</b> mexe. Mexer nelas destruiria zeros já conquistados nas reduções de linha e de coluna.</p>",
              },
            ]
          ),
        function (host) {
          drawMatrix(host, { matrix: C3, title: "Depois do ajuste α = 1" });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro comum",
            html: "Subtrair α de <b>tudo</b>. Só o descoberto perde α; a interseção de duas linhas de cobertura <b>ganha</b> α; o coberto uma vez fica igual. Quem esquece a soma nas interseções cria zeros que não existem.",
          });
        }
      ),
      G.domStep(
        "Atribuição nos zeros independentes",
        "<p>Quatro zeros independentes: M1→T2 (custo 5), M2→T4 (5), M3→T3 (3), M4→T1 (2). " +
          "Soma <span class='ok'>15</span> na matriz original. A cobertura mínima agora precisa de n = 4 traços, e por König isso é o mesmo que dizer que existem 4 zeros independentes: " +
          "o teste de parada fechou. Nesta instância a atribuição ótima é única.</p>",
        function (host) {
          drawMatrix(host, {
            matrix: C3,
            title: "Zeros da atribuição",
            assign: ASSIGN,
          });
          EX.Content.table(host, {
            headers: ["máquina", "tarefa", "custo original"],
            rows: [
              ["M1", "T2", "5"],
              ["M2", "T4", "5"],
              ["M3", "T3", "3"],
              ["M4", "T1", "2"],
            ],
          });
          EX.Content.chips(host, [{ text: "custo 15", cls: "green" }]);
        }
      ),
      G.svgStep(
        "A resposta é um emparelhamento perfeito",
        "<p>Das 16 arestas do K<sub>4,4</sub> sobram as quatro escolhidas — uma por agente, uma por tarefa, nenhum vértice repetido. " +
          "Os rótulos são os custos <em>originais</em>: 5 + 5 + 3 + 2 = 15.</p>" +
          "<p>É esta figura que a prova pede quando diz “dê a atribuição”: o conjunto de pares, não a matriz reduzida.</p>",
        VIEW,
        function (svg) {
          drawBipartite(svg, {
            edges: BI_COST,
            shown: ASSIGN_IDS,
            activeEdges: ASSIGN_IDS,
            marked: ROWS.concat(COLS),
            caption: "emparelhamento perfeito · custo 15",
          });
        }
      ),
      G.domStep(
        "Matriz retangular: quadratizar",
        "<p>Húngaro clássico exige matriz <span class='accent'>quadrada</span>. Se há mais agentes que tarefas, acrescentam-se " +
          "<span class='accent'>colunas dummy</span> de zeros (tarefas fictícias, custo 0). O agente atribuído a dummy fica de fora.</p>" +
          G.ask(
            "5 operadores e 3 máquinas: quantas colunas dummy entram e com que custo cada uma?",
            "<p><b>Duas</b>, para a matriz virar 5×5, e todas com custo <b>0</b>. " +
              "Zero porque o dummy precisa ser neutro: quem cai nele não executa serviço nenhum e não pode nem baratear nem encarecer o total. " +
              "Se sobrassem tarefas em vez de agentes, entrariam <em>linhas</em> dummy — mesma ideia.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir",
              hint: "<p>O Húngaro exige matriz quadrada. Quantas colunas faltam para chegar a 5 × 5?</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["", "Máq.1", "Máq.2", "Máq.3", "dummy", "dummy"],
            rows: [
              ["Op.1", "50", "44", "35", { html: "<span class='ok'>0</span>" }, { html: "<span class='ok'>0</span>" }],
              ["Op.2", "33", "70", "45", { html: "<span class='ok'>0</span>" }, { html: "<span class='ok'>0</span>" }],
              ["Op.3", "48", "75", "50", { html: "<span class='ok'>0</span>" }, { html: "<span class='ok'>0</span>" }],
              ["Op.4", "30", "35", "70", { html: "<span class='ok'>0</span>" }, { html: "<span class='ok'>0</span>" }],
              ["Op.5", "70", "25", "30", { html: "<span class='ok'>0</span>" }, { html: "<span class='ok'>0</span>" }],
            ],
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha",
            html: "Rodar Húngaro 5×3 sem quadratizar não está definido. Dummy de <b>zeros</b> (não de M grande) quando o objetivo é minimizar.",
          });
        }
      ),
      G.domStep(
        "Depois do dummy, o ótimo",
        "<p>Na instância 5×3 (operadores × máquinas), o Húngaro devolve o ótimo único de custo <span class='ok'>90</span>: " +
          "Op.1→Máq.3 (35), Op.4→Máq.1 (30), Op.5→Máq.2 (25); Op.2 e Op.3 ficam nas colunas dummy.</p>" +
          "<p>As colunas dummy custam 0, então o total do problema quadratizado é o total do problema real — o dummy só serve para dar um par a quem sobra.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["operador", "máquina", "custo", "papel"],
            rows: [
              ["Op.1", "Máq.3", "35", "alocado"],
              ["Op.4", "Máq.1", "30", "alocado"],
              ["Op.5", "Máq.2", "25", "alocado"],
              ["Op.2", "dummy", "0", { html: "<span class='muted'>fora</span>" }],
              ["Op.3", "dummy", "0", { html: "<span class='muted'>fora</span>" }],
            ],
            activeRow: 0,
          });
          EX.Content.chips(host, [{ text: "custo 90", cls: "green" }]);
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Reduções preservam o ótimo; zeros independentes são a atribuição; cobertura &lt; n pede o ajuste α; retângulo vira quadrado com dummy.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Húngaro: reduzir → cobrir zeros → se cobertura &lt; n, ajustar α → repetir até n zeros independentes; matriz retangular primeiro se <b>quadratiza</b>.",
          });
          EX.Content.table(host, {
            headers: ["passo do checklist", "o que conferir"],
            rows: [
              ["1. quadratizar", "linhas = colunas, dummy de zeros se faltar"],
              ["2. reduzir", "mínimo de cada linha, depois de cada coluna"],
              ["3. cobrir", "menor número possível de linhas/colunas"],
              ["4. testar", "cobertura = n? então há n zeros independentes"],
              ["5. ajustar α", "− α no descoberto, + α nas interseções"],
              ["6. responder", "os pares e o custo na matriz ORIGINAL"],
            ],
          });
          G.legend(host, [
            { color: "var(--green)", label: "zero" },
            { color: "var(--yellow)", label: "cobertura / atribuição" },
            { color: "var(--accent)", label: "célula escolhida" },
          ]);
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-atribuicao-hungaro",
    num: "03",
    subject: "Grafos",
    section: "Emparelhamento e atribuição",
    title: "Atribuição e método Húngaro",
    type: "conceitual",
    tags: ["húngaro", "atribuição", "zeros", "dummy", "quadratizar"],
    hubDesc: "Reduções, cobertura de zeros e dummy para matriz retangular no método Húngaro.",
    statement:
      "Aplique o Húngaro numa matriz quadrada (redução, cobertura de zeros, ajuste, atribuição) e veja por que " +
      "matriz retangular precisa ser quadratizada com colunas dummy.",
    provenance: {
      kind: "conceito",
      sourceId: "atribuicao-hungaro",
      label: "Slide 21 — atribuição linear e método Húngaro",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
