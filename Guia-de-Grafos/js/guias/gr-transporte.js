/*
 * gr-transporte.js — Solução viável inicial, custos relativos, ciclos de ajuste.
 * Oferta, demanda e custo total calculados a cada tableau (sincronizados).
 *
 * R16: dois passos SVG mostram que o tableau É um grafo bipartido e que o
 * "ciclo de ajuste" é literalmente um ciclo nesse grafo (com focus).
 *
 * Números conferidos por simplex de transporte sobre esta instância:
 * u = (0, −17, −12, −52), v = (50, 87, 122) no noroeste; ĉ negativos em
 * (O1,D3) = −87, (O2,D3) = −60, (O3,D3) = −60 e (O1,D2) = −43; ótimo único
 * de custo 11560 com todos os ĉ estritamente positivos.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var U = EX.util;
  var VIEW = [760, 460];

  var ORIG = ["O1", "O2", "O3", "O4"];
  var DEST = ["D1", "D2", "D3"];
  var SUPPLY = [80, 100, 40, 100];
  var DEMAND = [150, 100, 70];
  var COST = [
    [50, 44, 35],
    [33, 70, 45],
    [48, 75, 50],
    [30, 35, 70],
  ];
  var X0 = [
    [80, 0, 0],
    [70, 30, 0],
    [0, 40, 0],
    [0, 30, 70],
  ];
  var X1 = [
    [80, 0, 0],
    [70, 0, 30],
    [0, 40, 0],
    [0, 60, 40],
  ];
  var XSTAR = [
    [0, 10, 70],
    [100, 0, 0],
    [40, 0, 0],
    [10, 90, 0],
  ];

  /* Potenciais do tableau noroeste, fixando u1 = 0 (sinal tipográfico). */
  var U0 = ["0", "−17", "−12", "−52"];
  var V0 = ["50", "87", "122"];

  /* Rede bipartida do mesmo tableau — coordenadas fixas entre os passos. */
  var NET_NODES = [];
  ORIG.forEach(function (o, i) {
    NET_NODES.push({
      id: o, x: 180, y: 80 + i * 100, note: "oferta " + SUPPLY[i],
      title: o + " — origem com " + SUPPLY[i] + " unidades para escoar",
    });
  });
  DEST.forEach(function (d, j) {
    NET_NODES.push({
      id: d, x: 580, y: 130 + j * 100, note: "demanda " + DEMAND[j],
      title: d + " — destino que precisa receber " + DEMAND[j] + " unidades",
    });
  });

  function arcId(i, j) {
    return ORIG[i] + "-" + DEST[j];
  }

  /* Arcos: um por célula. `marks` troca o rótulo e a cor das células do ciclo. */
  function netEdges(X, marks) {
    var out = [];
    ORIG.forEach(function (o, i) {
      DEST.forEach(function (d, j) {
        var e = {
          from: o, to: d, id: arcId(i, j), directed: true,
          label: String(X[i][j]),
          title: o + " → " + d + ": custo unitário " + COST[i][j] + ", enviando " + X[i][j],
        };
        (marks || []).forEach(function (m) {
          if (m[0] !== i || m[1] !== j) return;
          e.label = String(X[i][j]) + " " + m[2] + "θ";
          e.color = m[2] === "+" ? "var(--accent)" : "var(--red)";
          e.title = m[2] === "+"
            ? o + " → " + d + ": célula +θ — recebe θ unidades (custo unitário " + COST[i][j] + ")."
            : o + " → " + d + ": célula −θ — devolve θ unidades; hoje tem " + X[i][j] +
              ", e o menor valor entre as células −θ é quem fixa θ.";
        });
        out.push(e);
      });
    });
    return out;
  }

  function basicIds(X) {
    var ids = [];
    ORIG.forEach(function (_, i) {
      DEST.forEach(function (__, j) {
        if (X[i][j] > 0) ids.push(arcId(i, j));
      });
    });
    return ids;
  }

  function totalCost(X) {
    var s = 0;
    for (var i = 0; i < X.length; i++) {
      for (var j = 0; j < X[i].length; j++) s += X[i][j] * COST[i][j];
    }
    return s;
  }

  function rowSum(X, i) {
    var s = 0;
    for (var j = 0; j < X[i].length; j++) s += X[i][j];
    return s;
  }

  function colSum(X, j) {
    var s = 0;
    for (var i = 0; i < X.length; i++) s += X[i][j];
    return s;
  }

  function demandTotal() {
    var s = 0;
    DEMAND.forEach(function (d) {
      s += d;
    });
    return s;
  }

  function supplyTotal() {
    var s = 0;
    SUPPLY.forEach(function (o) {
      s += o;
    });
    return s;
  }

  function drawNet(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: NET_NODES, edges: opts.edges }, {
      view: VIEW,
      directed: true,
      marked: opts.marked,
      active: opts.active,
      highlight: opts.highlight,
      activeEdges: opts.activeEdges,
      shown: opts.shown,
      focus: opts.focus,
      focusNodes: opts.focusNodes,
      focusEdges: opts.focusEdges,
      dim: opts.dim,
    });
    svg.label(VIEW[0] / 2, 22, opts.caption || "rede de transporte", {
      size: 13, weight: 700, color: "var(--ink-dim)",
    });
  }

  function drawTableau(host, spec) {
    spec = spec || {};
    var X = spec.X;
    var cycle = spec.cycle || [];
    var title = spec.title || "Tableau";
    var custo = totalCost(X);
    var headers = [""].concat(DEST).concat(["oferta"]);
    var rows = X.map(function (row, i) {
      var cells = [{ html: U.escapeHtml(ORIG[i]) }];
      row.forEach(function (x, j) {
        var mark = "";
        cycle.forEach(function (c) {
          if (c[0] === i && c[1] === j) mark = c[2];
        });
        var body = x > 0 ? String(x) : "·";
        var extra = mark ? " " + mark : "";
        var cls = x > 0 ? "ok" : "muted";
        if (mark) cls = mark === "+" ? "accent" : "no";
        cells.push({
          html:
            "<span class='" +
            cls +
            "'>" +
            U.escapeHtml(body + extra) +
            "</span><br><span class='muted'>c=" +
            U.escapeHtml(String(COST[i][j])) +
            "</span>",
        });
      });
      var rs = rowSum(X, i);
      var ok = rs === SUPPLY[i];
      cells.push({
        html:
          "<span class='" +
          (ok ? "ok" : "no") +
          "'>" +
          U.escapeHtml(String(rs) + " / " + String(SUPPLY[i])) +
          "</span>",
      });
      return cells;
    });
    var dem = [{ html: "demanda" }];
    DEST.forEach(function (_, j) {
      var cs = colSum(X, j);
      var ok = cs === DEMAND[j];
      dem.push({
        html:
          "<span class='" +
          (ok ? "ok" : "no") +
          "'>" +
          U.escapeHtml(String(cs) + " / " + String(DEMAND[j])) +
          "</span>",
      });
    });
    dem.push({
      html:
        "<span class='accent'>" +
        U.escapeHtml(String(supplyTotal()) + " = " + String(demandTotal())) +
        "</span>",
    });
    rows.push(dem);
    host.appendChild(U.el("div", "ex-callout-title", U.escapeHtml(title)));
    EX.Content.table(host, { headers: headers, rows: rows });
    EX.Content.chips(host, [
      { text: "oferta " + supplyTotal(), cls: "accent" },
      { text: "demanda " + demandTotal(), cls: "accent" },
      { text: "custo " + custo, cls: "green" },
    ]);
  }

  var CYCLE = [[1, 2, "+"], [3, 2, "−"], [3, 1, "+"], [1, 1, "−"]];
  var CYCLE_IDS = CYCLE.map(function (c) {
    return arcId(c[0], c[1]);
  });

  function build() {
    var c0 = totalCost(X0);
    var c1 = totalCost(X1);
    var cstar = totalCost(XSTAR);

    return [
      G.domStep(
        "Origens, destinos e balanço",
        "<p>Cada origem tem uma <span class='accent'>oferta</span>, cada destino uma <span class='accent'>demanda</span>. " +
          "O problema está <span class='ok'>balanceado</span> quando as somas coincidem — aqui ambas valem 320. " +
          "Sem balanço, introduz-se origem ou destino fictício.</p>" +
          "<p>Balanço não é detalhe de forma: é o que garante que existe solução viável e que o sistema " +
          "u<sub>i</sub> + v<sub>j</sub> = c<sub>ij</sub> das básicas tem exatamente um grau de liberdade.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["", "D1", "D2", "D3", "oferta"],
            rows: [
              ["O1", "50", "44", "35", "80"],
              ["O2", "33", "70", "45", "100"],
              ["O3", "48", "75", "50", "40"],
              ["O4", "30", "35", "70", "100"],
              ["demanda", "150", "100", "70", "320"],
            ],
          });
          EX.Content.chips(host, [
            { text: "oferta 320", cls: "accent" },
            { text: "demanda 320", cls: "accent" },
            { text: "balanceado", cls: "green" },
          ]);
        }
      ),
      G.domStep(
        "Viável inicial: canto noroeste",
        "<p>Preenche-se a célula noroeste com min(oferta restante, demanda restante) e avança-se. " +
          "O resultado é viável (linhas e colunas fecham) mas em geral não ótimo — o método nem olha os custos. " +
          "O custo sai da soma x<sub>ij</sub> c<sub>ij</sub>.</p>" +
          "<p>É de propósito que a heurística ignore o custo: o papel dela é só entregar um ponto de partida " +
          "<em>básico</em>, do qual o resto do método sabe descer. Vogel e mínimo-custo começam mais perto, " +
          "e ao mesmo preço de correção.</p>",
        function (host) {
          drawTableau(host, { X: X0, title: "Noroeste (viável inicial)" });
        }
      ),
      G.svgStep(
        "O tableau é uma rede bipartida",
        "<p>Cada célula com x &gt; 0 é um <em>arco</em> de uma origem para um destino; o rótulo é a quantidade enviada. " +
          "As pílulas sob os vértices repetem oferta e demanda: some os arcos que saem de O2 e você obtém 100.</p>" +
          "<p>São 6 arcos — exatamente m + n − 1 = 4 + 3 − 1 — e eles não formam ciclo: as células básicas são " +
          "uma <span class='accent'>árvore geradora</span> do bipartido. É isso que quer dizer solução <em>básica</em> viável. " +
          "Aqui todas as básicas são positivas, então a solução é básica <em>não degenerada</em>; quando alguma básica " +
          "vale 0 a árvore continua com 6 arcos, só que um deles carrega zero.</p>",
        VIEW,
        function (svg) {
          drawNet(svg, {
            edges: netEdges(X0),
            shown: basicIds(X0),
            marked: ORIG.concat(DEST),
            caption: "6 arcos básicos = m + n − 1",
          });
        }
      ),
      G.domStep(
        "Custos relativos",
        "<p>Nas células básicas resolve-se u<sub>i</sub> + v<sub>j</sub> = c<sub>ij</sub>. " +
          "São 6 equações e 7 incógnitas, então fixa-se uma — aqui u<sub>1</sub> = 0 — e o resto sai encadeado pela árvore. " +
          "Nas não-básicas, ĉ<sub>ij</sub> = c<sub>ij</sub> − u<sub>i</sub> − v<sub>j</sub> é a variação de custo " +
          "<em>por unidade</em> que passar a usar aquela célula.</p>" +
          "<p>Se todos os ĉ ≥ 0, a solução é ótima — este é o teste de parada, e é o " +
          "<span class='accent'>certificado</span> com que o método encerra. Condição <b>suficiente</b>: " +
          "a recíproca (ĉ &lt; 0 ⇒ não é ótima) só vale com a base <em>não degenerada</em>. " +
          "Se alguma básica vale 0, um ĉ &lt; 0 pode render θ = 0 e não melhorar nada — " +
          "é exatamente o que acontece no ciclo 3 desta instância, mais adiante.</p>" +
          G.choice(
            "Quatro células têm ĉ &lt; 0. Pela regra usual (a mais negativa), qual entra na base?",
            [
              {
                text: "<code>(O1,D3)</code>, com ĉ = −87",
                ok: true,
                why: "<p>É a mais negativa das quatro (−87, −60, −60, −43). A regra de Dantzig manda entrar essa.</p>",
              },
              {
                text: "<code>(O2,D3)</code>, com ĉ = −60",
                why: "<p>É negativa — e por isso <b>também</b> serve: entrar por ela reduz o custo e o método converge do mesmo jeito. " +
                  "Só não é a que a regra da mais negativa escolhe. É esta que vamos seguir nos próximos passos, " +
                  "justamente para deixar claro que a escolha muda o caminho e não o destino.</p>",
              },
              {
                text: "<code>(O3,D1)</code>, com ĉ = +10",
                why: "<p>Sinal errado. ĉ &gt; 0 quer dizer que cada unidade colocada ali <em>aumenta</em> o custo em 10. " +
                  "Num problema de minimização só entram células com ĉ negativo.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        function (host) {
          EX.Content.chips(host, [
            { text: "u₁=" + U0[0], cls: "accent" },
            { text: "u₂=" + U0[1], cls: "accent" },
            { text: "u₃=" + U0[2], cls: "accent" },
            { text: "u₄=" + U0[3], cls: "accent" },
            { text: "v₁=" + V0[0], cls: "green" },
            { text: "v₂=" + V0[1], cls: "green" },
            { text: "v₃=" + V0[2], cls: "green" },
          ]);
          EX.Content.table(host, {
            headers: ["célula", "tipo", "ĉ = c − u − v", "leitura"],
            rows: [
              ["as 6 básicas", "básica", "0", "por construção: u + v = c nelas"],
              ["(O1,D3)", "não-básica", { html: "<span class='no'>−87</span>" }, "a mais negativa: entra pela regra de Dantzig"],
              ["(O2,D3)", "não-básica", { html: "<span class='no'>−60</span>" }, "negativa: também melhoraria"],
              ["(O3,D3)", "não-básica", { html: "<span class='no'>−60</span>" }, "negativa: também melhoraria"],
              ["(O1,D2)", "não-básica", { html: "<span class='no'>−43</span>" }, "negativa: também melhoraria"],
              ["(O3,D1)", "não-básica", "+10", "fica fora"],
              ["(O4,D1)", "não-básica", "+32", "fica fora"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Sinal, e o que ĉ mede",
            html:
              "Minimizando, entra a não-básica com ĉ negativo; todas ĉ ≥ 0 é o certificado de ótimo. " +
              "Mas ĉ é ganho <b>por unidade</b>: a queda real é ĉ · θ, e quem tem o ĉ mais negativo " +
              "nem sempre tem o maior θ. A regra da mais negativa é heurística, não garantia de menos iterações.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha de contagem",
            html:
              "Listar só duas ou três não-básicas e parar é o erro mais comum aqui. São m · n − (m + n − 1) = " +
              "12 − 6 = <b>6</b> células não-básicas, e todas precisam de ĉ antes de se decidir qualquer coisa.",
          });
        }
      ),
      G.domStep(
        "Ciclo de ajuste",
        "<p>Vamos seguir por (O2,D3), com ĉ = −60. Acrescentá-la à árvore fecha um ciclo com as básicas: " +
          "(O2,D3)<span class='accent'>+</span> (O4,D3)<span class='no'>−</span> " +
          "(O4,D2)<span class='accent'>+</span> (O2,D2)<span class='no'>−</span>. " +
          "Os sinais alternam ao percorrer o ciclo, e θ é o quanto se empurra nele.</p>" +
          "<p>As células <span class='accent'>+</span> ganham θ e as <span class='no'>−</span> perdem θ. " +
          "Como nenhuma quantidade pode ficar negativa, θ é limitado pelas células que <em>perdem</em>.</p>" +
          G.ask(
            "Olhando o tableau abaixo: quanto vale θ, e qual célula deixa a base?",
            "<p>θ = <b>30</b>. As células com sinal − são (O4,D3) = 70 e (O2,D2) = 30; θ = min(70, 30) = 30. " +
              "Quem zera é <code>(O2,D2)</code>, e é ela que sai da base — (O4,D3) fica com 70 − 30 = 40.</p>" +
              "<p>A queda de custo é ĉ · θ = −60 · 30 = <b>−1800</b>.</p>",
            {
              tag: "Preveja",
              hint: "<p>θ não olha para as células <span class='accent'>+</span>: elas só crescem. Olhe o menor valor entre as <span class='no'>−</span>.</p>",
            }
          ),
        function (host) {
          drawTableau(host, {
            X: X0,
            title: "Ciclo sobre o noroeste",
            cycle: CYCLE,
          });
        }
      ),
      G.svgStep(
        "O ciclo, visto no grafo",
        "<p>As básicas formam uma árvore geradora do bipartido; acrescentar um arco a uma árvore fecha " +
          "<span class='accent'>exatamente um</span> ciclo. É por isso que o ciclo de ajuste sempre existe e é único — " +
          "não é sorte da instância, é propriedade de árvore.</p>" +
          "<p>Percorrendo-o, os sinais têm de alternar: <span class='accent'>+θ</span> em O2→D3, " +
          "<span class='no'>−θ</span> em O4→D3, +θ em O4→D2, −θ em O2→D2. Alternar é o que preserva o balanço: " +
          "cada vértice do ciclo recebe um +θ e um −θ, então nenhuma oferta e nenhuma demanda muda. " +
          "O1, O3 e D1 estão fora do ciclo (escurecidos) e não sentem nada.</p>",
        VIEW,
        function (svg) {
          drawNet(svg, {
            edges: netEdges(X0, CYCLE),
            shown: basicIds(X0).concat(CYCLE_IDS),
            activeEdges: CYCLE_IDS,
            marked: ["O2", "O4", "D2", "D3"],
            focus: true,
            caption: "ciclo O2→D3→O4→D2→O2 · θ = 30",
          });
          if (typeof G.svgLegend === "function") {
            G.svgLegend(svg, [
              { label: "célula + θ", color: "var(--accent)" },
              { label: "célula − θ", color: "var(--red)" },
              { label: "fora do ciclo", color: "var(--ink-dim)" },
            ], { corner: "bottom-left" });
          }
        }
      ),
      G.domStep(
        "Depois do ciclo: custo sincronizado",
        "<p>x<sub>23</sub> recebe 30, x<sub>22</sub> sai da base. As somas de linha e coluna continuam iguais às ofertas/demandas — " +
          "o ciclo alternado garantiu isso. Custo: " +
          U.escapeHtml(String(c0)) +
          " → <span class='ok'>" +
          U.escapeHtml(String(c1)) +
          "</span>, exatamente 60·30 = 1800 a menos.</p>" +
          G.changed([
            "x<sub>23</sub>: 0 → 30 (entra na base)",
            "x<sub>22</sub>: 30 → 0 (sai da base)",
            "x<sub>42</sub>: 30 → 60 e x<sub>43</sub>: 70 → 40",
            "custo: " + c0 + " → " + c1 + "; oferta e demanda inalteradas",
          ]),
        function (host) {
          drawTableau(host, { X: X1, title: "Após θ = 30" });
        }
      ),
      G.domStep(
        "Repetir até ĉ ≥ 0",
        "<p>Cada ciclo com ĉ &lt; 0 e θ &gt; 0 reduz o custo estritamente e preserva o balanço. " +
          "Continuando pela regra da mais negativa a partir do tableau anterior, esta instância desce assim:</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["ciclo", "entra", "ĉ", "θ", "Δ = ĉ·θ", "custo"],
            rows: [
              ["noroeste", "—", "—", "—", "—", String(c0)],
              ["1", "(O2,D3)", "−60", "30", "−1800", String(c1)],
              ["2", "(O3,D3)", "−60", "40", "−2400", "13160"],
              ["3", "(O4,D1)", "−28", { html: "<span class='no'>0</span>" }, "0", "13160"],
              ["4", "(O1,D3)", "−27", "30", "−810", "12350"],
              ["5", "(O3,D1)", "−17", "40", "−680", "11670"],
              ["6", "(O1,D2)", "−11", "10", "−110", String(cstar)],
            ],
            activeRow: 6,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Invariante",
            html: "A cada ciclo: soma das linhas = oferta (320), soma das colunas = demanda (320), custo = Σ x<sub>ij</sub> c<sub>ij</sub>. Os três vão juntos.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Esta sequência não é única",
            html:
              "Trocar a entrante em qualquer linha muda o caminho — o número de ciclos e os custos intermediários — " +
              "mas não o destino: o ótimo desta instância é 11560 sempre. Começando por (O1,D3), a −87, " +
              "o primeiro tableau já cai para 14750. Ler a tabela como “a” sequência do problema é erro de leitura.",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "O ciclo 3 tem θ = 0",
            html:
              "Depois do ciclo 2, (O4,D3) fica <b>básica valendo 0</b>: o ciclo 2 tirou dela exatamente as 40 unidades que sobravam. " +
              "Aí o ciclo 3 tem θ = 0 — troca a base sem mexer no custo. É degeneração, não erro de conta; " +
              "e é por causa dela que o simplex precisa, em teoria, de uma regra anticiclagem (Bland) para garantir término.",
          });
        }
      ),
      G.domStep(
        "Tableau ótimo",
        "<p>Custo " +
          U.escapeHtml(String(cstar)) +
          ": 10·44 + 70·35 + 100·33 + 40·48 + 10·30 + 90·35 = 11560. " +
          "Repare que O1 deixou de mandar para D1 (c=50) e passou a mandar tudo para D3 (c=35), enquanto " +
          "D1 é atendido por O2 e O4, que são as origens baratas nessa coluna.</p>" +
          G.ask(
            "O que certifica que 11560 é o mínimo, sem testar nenhuma outra alocação?",
            "<p>Recalcular u, v e todos os seis ĉ das não-básicas: <code>(O1,D1)=11</code>, <code>(O2,D2)=32</code>, " +
              "<code>(O2,D3)=16</code>, <code>(O3,D2)=22</code>, <code>(O3,D3)=6</code>, <code>(O4,D3)=44</code>. " +
              "Todos ≥ 0 ⇒ nenhum ciclo de ajuste melhora ⇒ ótimo.</p>" +
              "<p>E como todos são <b>estritamente</b> positivos, o ótimo é <b>único</b>. " +
              "Se algum ĉ fosse exatamente 0, pivotar por ela daria outra alocação com o mesmo custo 11560 — " +
              "e aqui isso valeria mesmo, porque a base ótima não é degenerada (as seis básicas são positivas), " +
              "então o pivô teria θ &gt; 0. Otimalidade continuaria valendo, unicidade não.</p>",
            {
              tag: "Responda antes de avançar",
              hint: "<p>O teste de parada do método é uma condição sobre os ĉ. Qual, e sobre quais células?</p>",
            }
          ),
        function (host) {
          drawTableau(host, { X: XSTAR, title: "Ótimo único" });
        }
      ),
      G.domStep(
        "Armadilha: instância desbalanceada",
        "<p>Se oferta ≠ demanda, o método clássico não fecha. Acrescenta-se uma origem ou destino dummy com custo 0 " +
          "(ou uma penalidade, se o enunciado exigir). Dummy aqui é o mesmo espírito do Húngaro retangular.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Antes de iterar",
            html: "Confira Σ oferta = Σ demanda. Sem isso, noroeste deixa uma linha ou coluna aberta, o sistema u<sub>i</sub> + v<sub>j</sub> = c<sub>ij</sub> fica indeterminado e todos os ĉ saem errados.",
          });
          EX.Content.table(host, {
            headers: ["situação", "o que fazer"],
            rows: [
              ["oferta = demanda", "tableau m+n−1 básicas"],
              ["oferta > demanda", "destino dummy (absorve o excedente)"],
              ["oferta < demanda", "origem dummy"],
            ],
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "A outra armadilha: degeneração",
            html:
              "Uma solução é <b>degenerada</b> quando alguma célula básica vale 0 — foi o que aconteceu com (O4,D3) " +
              "depois do ciclo 2. O número de básicas continua sendo m + n − 1; o erro é <b>descartá-la</b> da base " +
              "por estar zerada. Com menos de m + n − 1 células a árvore quebra, o ciclo não fecha e o sistema " +
              "u + v = c fica indeterminado. Aparece sempre que duas células −θ empatam no mínimo: uma sai, " +
              "a outra <b>fica na base com valor 0</b>.",
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Noroeste dá viabilidade; custos relativos dizem quem entra; o ciclo ajusta θ sem quebrar o balanço; ĉ ≥ 0 certifica o ótimo. " +
          "Tudo isso é simplex — só que escrito num tableau, porque a matriz do transporte é a de uma rede bipartida.</p>",
        function (host) {
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              { text: "Σ oferta = Σ demanda (320 = 320); senão, dummy antes de qualquer conta", cls: "ok" },
              { text: "viável inicial com m + n − 1 = 6 básicas formando árvore (sem ciclo)", cls: "ok" },
              { text: "u e v só nas básicas, fixando um u = 0", cls: "ok" },
              { text: "ĉ nas SEIS não-básicas; alguma negativa? entra (a mais negativa, por convenção)", cls: "ok" },
              { text: "ciclo único, sinais alternados, θ = menor célula −θ; ela sai da base", cls: "ok" },
              { text: "básica que zera continua básica: degeneração não é motivo para descartá-la", cls: "ok" },
              { text: "parar com todas ĉ ≥ 0 e responder o custo total (11560, único porque todas ĉ > 0)", cls: "ok" },
            ], { title: "Checklist do tableau" });
          }
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Transporte: viável inicial → ĉ<sub>ij</sub> → ciclo com θ → repetir enquanto houver ĉ &lt; 0, sempre com oferta, demanda e custo no mesmo tableau.",
          });
          G.legend(host, [
            { color: "var(--green)", label: "básica (x > 0)" },
            { color: "var(--accent)", label: "+ do ciclo" },
            { color: "var(--red)", label: "− do ciclo" },
          ]);
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-transporte",
    num: "04",
    subject: "Grafos",
    section: "Emparelhamento e atribuição",
    title: "Problema de transporte",
    type: "conceitual",
    tags: ["transporte", "noroeste", "custos relativos", "ciclo", "oferta", "demanda"],
    hubDesc: "Noroeste, custos relativos e ciclos de ajuste com oferta, demanda e custo sincronizados.",
    statement:
      "Construa uma solução viável inicial, leia custos relativos, ajuste por ciclos e reconheça otimalidade, " +
      "mantendo oferta, demanda e custo total coerentes a cada passo.",
    provenance: {
      kind: "conceito",
      sourceId: "transporte",
      label: "Slide 20 — problema de transporte",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
