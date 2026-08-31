/*
 * gp-p3-23-02-q2.js — Húngaro 5×3 operadores: ótimo único, custo 90.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 480];

  var COLS = ["Maq1", "Maq2", "Maq3", "d1", "d2"];
  var ROWS = ["Op1", "Op2", "Op3", "Op4", "Op5"];
  var ORIG = [
    [50, 44, 35],
    [33, 70, 45],
    [48, 75, 50],
    [30, 35, 70],
    [70, 25, 30],
  ];
  var BALANCED = [
    [50, 44, 35, 0, 0],
    [33, 70, 45, 0, 0],
    [48, 75, 50, 0, 0],
    [30, 35, 70, 0, 0],
    [70, 25, 30, 0, 0],
  ];
  var AFTER_COL = [
    [20, 19, 5, 0, 0],
    [3, 45, 15, 0, 0],
    [18, 50, 20, 0, 0],
    [0, 10, 40, 0, 0],
    [40, 0, 0, 0, 0],
  ];
  var AFTER_ADJ = [
    [20, 14, 0, 0, 0],
    [3, 40, 10, 0, 0],
    [18, 45, 15, 0, 0],
    [0, 5, 35, 0, 0],
    [45, 0, 0, 5, 5],
  ];
  /* Linhas de cobertura mínima do quadro AFTER_COL: 1 linha + 3 colunas. */
  var COVER = { rows: [4], cols: [0, 3, 4] };
  /* Atribuição final por linha: índice da coluna escolhida. */
  var ASSIGN = [2, 3, 4, 0, 1];

  /* Grafo bipartido: operadores à esquerda, máquinas à direita. */
  var GNODES = [
    { id: "Op1", x: 170, y: 60 },
    { id: "Op2", x: 170, y: 150 },
    { id: "Op3", x: 170, y: 240 },
    { id: "Op4", x: 170, y: 330 },
    { id: "Op5", x: 170, y: 420 },
    { id: "Maq1", x: 590, y: 150 },
    { id: "Maq2", x: 590, y: 240 },
    { id: "Maq3", x: 590, y: 330 },
  ];

  function show(host, title, headers, matrix, opts) {
    opts = opts || {};
    EX.Content.callout(host, { kind: "note", title: title, html: opts.note || "Transformação da matriz." });
    EX.Content.table(host, {
      headers: [""].concat(headers),
      rows: matrix.map(function (row, i) { return [ROWS[i]].concat(row); }),
      cellClass: function (r, c) {
        if (c === 0) return "";
        if (opts.assign && opts.assign[r] === c - 1) return "hl";
        if (opts.cover && (opts.cover.rows.indexOf(r) >= 0 || opts.cover.cols.indexOf(c - 1) >= 0)) return "hl";
        if (opts.hlZero && matrix[r][c - 1] === 0) return "hl";
        return "";
      },
    });
  }

  /*
   * As 15 alocações possíveis viram arcos. Só as três escolhidas levam
   * rótulo — com 15 números o desenho ficaria ilegível; o tempo de cada
   * arco fica no tooltip (edge.title).
   */
  function bipartite(picked) {
    var edges = [];
    var i, j;
    for (i = 0; i < 5; i++) {
      for (j = 0; j < 3; j++) {
        var on = picked[i] === j;
        edges.push({
          from: ROWS[i],
          to: COLS[j],
          label: on ? String(ORIG[i][j]) : null,
          kind: on ? "path" : null,
          title: ROWS[i] + " na " + COLS[j] + ": " + ORIG[i][j] + " min" +
            (on ? " — alocação escolhida" : " — não escolhida"),
        });
      }
    }
    return edges;
  }

  function build() {
    return [
      G.domStep(
        "5 operadores para 3 máquinas: falta quadrado",
        "<p>O Húngaro só roda em matriz <strong>quadrada</strong>: ele procura uma atribuição um-para-um " +
          "que cubra todas as linhas e todas as colunas. Aqui há 5 linhas e 3 colunas.</p>" +
          "<p>Duas máquinas ficariam sem par — ou melhor, dois operadores. É esse desequilíbrio que " +
          "a próxima transformação conserta.</p>" +
          G.ask(
            "Como tornar a matriz 5×3 quadrada sem mudar o ótimo?",
            "<p>Acrescentando <strong>duas colunas fictícias</strong> (dummy) de custo 0. " +
              "Custo zero significa “este operador não foi alocado”, e somar zeros não altera o total.</p>",
            { tag: "Preveja" }
          ),
        function (host) {
          show(host, "Tempos originais (min)", ["Máquina 1", "Máquina 2", "Máquina 3"], ORIG, {
            note: "Dado do enunciado, sem transformação.",
          });
        }
      ),
      G.domStep(
        "Balanceia com duas colunas dummy",
        "<p>d1 e d2 têm custo 0 em todas as linhas: alocar um operador a uma dummy custa nada e " +
          "significa <em>não alocado</em>. A matriz vira 5×5 e o ótimo é preservado.</p>",
        function (host) {
          show(host, "Matriz 5×5 balanceada", COLS, BALANCED, {
            note: "d1 e d2 = operador não alocado, custo 0.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha típica",
            html: "Dummy de <strong>coluna</strong> aqui, porque sobram operadores (linhas). " +
              "Se faltassem operadores, a dummy seria de linha. Trocar isso desmonta o método.",
          });
        }
      ),
      G.domStep(
        "Redução das linhas não muda nada",
        "<p>A primeira etapa do Húngaro subtrai de cada linha o seu menor elemento. " +
          "Com as dummy, <strong>toda linha já tem um zero</strong> — o mínimo de cada linha é 0.</p>" +
          "<p>Logo a redução por linha subtrai 0 e a matriz permanece igual. Passo obrigatório na " +
          "demonstração, mesmo sendo inócuo.</p>",
        function (host) {
          show(host, "Após reduzir linhas (mínimo 0 em todas)", COLS, BALANCED, {
            hlZero: true,
            note: "Mínimos de linha: 0, 0, 0, 0, 0.",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro clássico",
            html: "Subtrair o menor <em>das colunas reais</em> na etapa de linha (50→15, 33→0…). " +
              "Isso ignora a dummy e produz uma matriz que não é mais equivalente ao problema.",
          });
        }
      ),
      G.domStep(
        "Redução das colunas",
        "<p>Agora subtrai-se de cada coluna o seu menor: 30 (Maq1), 25 (Maq2), 30 (Maq3), 0 e 0 nas dummy. " +
          "É a primeira transformação que de fato muda números.</p>" +
          "<p>Zeros marcam as alocações candidatas: custo relativo nulo naquela coluna.</p>",
        function (host) {
          show(host, "Após reduzir colunas", COLS, AFTER_COL, {
            hlZero: true,
            note: "Mínimos de coluna: 30, 25, 30, 0, 0.",
          });
        }
      ),
      G.domStep(
        "Cobertura mínima: 4 riscos para 5 linhas",
        "<p>Teste de parada: se for possível cobrir <strong>todos</strong> os zeros com menos de " +
          "<code>n = 5</code> riscos, ainda não há 5 zeros independentes e o quadro não é ótimo.</p>" +
          "<ul><li>colunas d1 e d2 (só zeros) — 2 riscos;</li>" +
          "<li>coluna Maq1 (zero em Op4) — 1 risco;</li>" +
          "<li>linha Op5 (zeros em Maq2 e Maq3) — 1 risco.</li></ul>" +
          "<p>Total <strong>4 < 5</strong>: é preciso viabilizar.</p>" +
          G.choice(
            "Antes de virar a página: qual é o <code>α</code> da viabilização?",
            [
              {
                text: "<code>α = 0</code>",
                why: "<p>0 é o menor elemento da <em>matriz</em>, mas todo zero está " +
                  "<strong>coberto</strong> por um risco. Subtrair 0 não muda nada e o método " +
                  "entra em laço — é o sintoma de quem esqueceu a palavra “descoberto”.</p>",
              },
              {
                text: "<code>α = 5</code>",
                ok: true,
                why: "<p>Menor entre os oito valores <strong>descobertos</strong> " +
                  "(19, 5, 45, 15, 50, 20, 10, 40), que está em (Op1, Maq3).</p>",
              },
              {
                text: "<code>α = 10</code> em Maq2 e <code>α = 5</code> em Maq3",
                why: "<p>Isso seria reduzir coluna a coluna outra vez. A viabilização usa " +
                  "<strong>um único</strong> α para o bloco descoberto inteiro; um α por coluna " +
                  "destrói a equivalência com a matriz original.</p>",
              },
            ],
            { tag: "Preveja e só então confira" }
          ),
        function (host) {
          show(host, "Riscos da cobertura mínima", COLS, AFTER_COL, {
            cover: COVER,
            note: "Em destaque, as células cobertas pelos 4 riscos.",
          });
        }
      ),
      G.domStep(
        "Viabilização com α = 5",
        "<p>Regra: <code>α</code> é o <strong>menor elemento descoberto</strong>. Descobertos são as " +
          "linhas Op1–Op4 cruzadas com as colunas Maq2 e Maq3: 19, 5, 45, 15, 50, 20, 10, 40. " +
          "Logo <code>α = 5</code>, em (Op1, Maq3).</p>" +
          "<p>Subtrai-se α de todo descoberto e soma-se α nas <strong>interseções</strong> de dois riscos " +
          "(Op5 com Maq1, d1 e d2). O que está coberto por um risco só fica inalterado.</p>" +
          G.ask(
            "Por que somar α nas interseções?",
            "<p>Porque a linha Op5 foi descontada duas vezes ao mesmo tempo (pela linha e pela coluna). " +
              "A soma repõe o desconto duplicado e mantém a matriz equivalente.</p>",
            {
              tag: "Justifique",
              hint: "<p>Conte quantos riscos passam por (Op5, Maq1): a linha Op5 e a coluna Maq1.</p>",
            }
          ),
        function (host) {
          show(host, "Após a viabilização", COLS, AFTER_ADJ, {
            hlZero: true,
            note: "Descobertos −5; interseções +5; o resto igual.",
          });
        }
      ),
      G.domStep(
        "Cinco zeros independentes",
        "<p>Agora há uma escolha de 5 zeros sem repetir linha nem coluna: " +
          "(Op4, Maq1), (Op5, Maq2), (Op1, Maq3), (Op2, d1), (Op3, d2). " +
          "Cobertura mínima passa a exigir 5 riscos: <strong>o quadro é ótimo</strong>.</p>" +
          "<p>Op2 e Op3 caíram nas dummy, ou seja, ficam sem máquina.</p>",
        function (host) {
          show(host, "Zeros independentes escolhidos", COLS, AFTER_ADJ, {
            assign: ASSIGN,
            note: "Um zero por linha e por coluna.",
          });
        }
      ),
      G.svgStep(
        "De volta à matriz original: 35 + 30 + 25",
        "<p>A atribuição é um <strong>emparelhamento perfeito</strong> no bipartido operadores × máquinas. " +
          "O custo lê-se sempre na matriz <em>original</em> — a matriz reduzida serve só para achar o " +
          "emparelhamento, não para somar.</p>" +
          "<p>Op1→Maq3 (35) + Op4→Maq1 (30) + Op5→Maq2 (25) = <span class='accent'>90</span> minutos. " +
          "Op2 e Op3 estão escurecidos: foram para as dummy.</p>",
        VIEW,
        function (svg) {
          var nodes = GNODES.map(function (n) {
            var c = G.clone(n);
            if (n.id === "Op2" || n.id === "Op3") c.note = "não alocado";
            c.title = n.id.indexOf("Op") === 0
              ? "Operador " + n.id.slice(2) + " — uma máquina no máximo"
              : "Máquina " + n.id.slice(3) + " — recebe exatamente um operador";
            return c;
          });
          G.draw(svg, { nodes: nodes, edges: bipartite(ASSIGN) }, {
            view: VIEW,
            marked: ["Op1", "Op4", "Op5", "Maq1", "Maq2", "Maq3"],
            activeEdges: [["Op1", "Maq3"], ["Op4", "Maq1"], ["Op5", "Maq2"]],
            focus: true,
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Ótimo único. Custo <span class='accent'>90</span> minutos.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Operador", "Máquina", "Tempo (min)"],
            rows: [
              ["1", "3", "35"],
              ["4", "1", "30"],
              ["5", "2", "25"],
              ["2 e 3", "não alocados", "—"],
              ["total", "", "90"],
            ],
            activeRow: 4,
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Operador 1→Máquina 3, 4→Máquina 1, 5→Máquina 2 (2 e 3 fora). <strong>Custo 90</strong>, " +
              "único: a enumeração das C(5,3)·3! = 60 atribuições confirma que nenhuma outra dá 90.",
          });
          G.checklist(host, [
            { text: "matriz quadrada: 2 colunas dummy de custo 0 (sobram operadores, logo dummy de coluna)", cls: "ok" },
            { text: "um zero por linha e por coluna: 5 zeros independentes, nenhum repetido", cls: "ok" },
            { text: "cobertura mínima chegou a 5 = n — é o teste de parada, não o chute", cls: "ok" },
            { text: "custo somado na matriz ORIGINAL: 35 + 30 + 25 = 90", cls: "ok" },
            { text: "quem caiu na dummy (Op2, Op3) não entra na soma", cls: "ok" },
          ], { title: "Checklist da resolução" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Matriz de atribuição <strong>retangular</strong> é sempre o mesmo roteiro:</p><ol>" +
              "<li>balancear com dummy de custo 0 no lado que falta;</li>" +
              "<li>reduzir linhas, reduzir colunas;</li>" +
              "<li>cobrir os zeros com o mínimo de riscos; se forem n, acabou;</li>" +
              "<li>senão, α = menor descoberto, −α nos descobertos, +α nas interseções, e volta ao passo 3;</li>" +
              "<li>somar os custos na matriz <strong>original</strong>.</li></ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-23-02-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 3 · 2023/2",
    title: "Húngaro 5×3: operadores",
    type: "computacional",
    tags: ["húngaro", "atribuição", "dummy"],
    hubDesc: "Dummy em matriz 5×3 e atribuição única de custo 90.",
    statement:
      "<p>A gerência de produção de uma empresa deve determinar qual operador será alocado para trabalhar em uma dada máquina. " +
      "Os tempos médios (em minutos) para produção de um determinado item por cada operador em cada uma das máquinas são os seguintes:</p>" +
      "<table class='ex-table'><thead><tr><th></th><th>Máquina 1</th><th>Máquina 2</th><th>Máquina 3</th></tr></thead><tbody>" +
      "<tr><td>Operador 1</td><td>50</td><td>44</td><td>35</td></tr>" +
      "<tr><td>Operador 2</td><td>33</td><td>70</td><td>45</td></tr>" +
      "<tr><td>Operador 3</td><td>48</td><td>75</td><td>50</td></tr>" +
      "<tr><td>Operador 4</td><td>30</td><td>35</td><td>70</td></tr>" +
      "<tr><td>Operador 5</td><td>70</td><td>25</td><td>30</td></tr>" +
      "</tbody></table>" +
      "<p>Utilizando o método Húngaro, determine como a gerência deve atribuir operadores às máquinas de forma a minimizar " +
      "a soma total dos tempos médios dos operadores alocados. (OBS: é obrigatório demonstrar o método passo a passo).</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-23-02-q2",
      label: "3ª avaliação 2023/2 · Q2",
      exam: "p3-23-02",
      item: "q2",
    },
    answers: { cost: 90, unique: true },
    parts: [{ label: "Resolução", build: build }],
  });
})();
