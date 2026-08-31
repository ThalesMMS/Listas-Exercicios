/*
 * gp-p3-23-02-q4.js — Transporte 4×3: balanço, noroeste, ciclos, custo 11560.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 440];

  var COST = [
    [50, 44, 35],
    [33, 70, 45],
    [48, 75, 50],
    [30, 35, 70],
  ];
  var NW = [
    [80, 0, 0],
    [70, 30, 0],
    [0, 40, 0],
    [0, 30, 70],
  ];
  var AFTER1 = [
    [80, 0, 0],
    [70, 0, 30],
    [0, 40, 0],
    [0, 60, 40],
  ];
  var OPT = [
    [0, 10, 70],
    [100, 0, 0],
    [40, 0, 0],
    [10, 90, 0],
  ];
  var OF = [80, 100, 40, 100];
  var DE = [150, 100, 70];

  /*
   * O quadro de transporte É um grafo bipartido: cada célula (Oi, Dj) é um
   * arco, e uma solução básica usa m + n − 1 = 6 arcos que formam árvore
   * geradora. As coordenadas abaixo foram escolhidas para que nenhum rótulo
   * de alocação caia em cima de outro em nenhum dos quadros desenhados.
   */
  var GNODES = [
    { id: "O1", x: 170, y: 90, title: "Ponto de oferta 1 — dispõe de 80 unidades" },
    { id: "O2", x: 170, y: 150, title: "Ponto de oferta 2 — dispõe de 100 unidades" },
    { id: "O3", x: 170, y: 220, title: "Ponto de oferta 3 — dispõe de 40 unidades" },
    { id: "O4", x: 170, y: 330, title: "Ponto de oferta 4 — dispõe de 100 unidades" },
    { id: "D1", x: 590, y: 50, title: "Ponto de demanda 1 — precisa de 150 unidades" },
    { id: "D2", x: 590, y: 230, title: "Ponto de demanda 2 — precisa de 100 unidades" },
    { id: "D3", x: 590, y: 370, title: "Ponto de demanda 3 — precisa de 70 unidades" },
  ];

  /* Arcos das células básicas (alocação > 0). O rótulo é a QUANTIDADE
     transportada; o custo unitário fica no tooltip, senão o número sozinho
     seria ambíguo. */
  function arcs(X, marks) {
    marks = marks || {};
    var out = [];
    var i, j;
    for (i = 0; i < 4; i++) {
      for (j = 0; j < 3; j++) {
        if (X[i][j] <= 0) continue;
        var key = i + "," + j;
        out.push({
          from: "O" + (i + 1),
          to: "D" + (j + 1),
          id: "x" + i + j,
          label: String(X[i][j]) + (marks[key] || ""),
          title: "Célula (O" + (i + 1) + ", D" + (j + 1) + "): " + X[i][j] +
            " unidades × custo unitário " + COST[i][j] + " = " + X[i][j] * COST[i][j],
        });
      }
    }
    return out;
  }

  function tableau(host, title, X, opts) {
    opts = opts || {};
    var rows = X.map(function (row, i) {
      var sum = row[0] + row[1] + row[2];
      return ["O" + (i + 1)]
        .concat(row.map(function (v) { return v ? String(v) : "·"; }))
        .concat([String(OF[i]), sum === OF[i] ? "ok" : "≠"]);
    });
    rows.push(["demanda", String(DE[0]), String(DE[1]), String(DE[2]), "320", ""]);
    EX.Content.callout(host, { kind: "note", title: title, html: opts.note || "" });
    EX.Content.table(host, {
      headers: ["", "D1", "D2", "D3", "oferta", "linha"],
      rows: rows,
      cellClass: function (r, c) {
        if (r >= 4 || c === 0 || c >= 4) return "";
        if (opts.cycle && opts.cycle[r + "," + (c - 1)]) return "hl";
        if (!opts.cycle && X[r][c - 1] > 0) return "hl";
        return "";
      },
    });
  }

  function build() {
    return [
      G.domStep(
        "Balanço: oferta 320 = demanda 320",
        "<p>Antes de qualquer método, some os dois lados. Ofertas 80+100+40+100 = " +
          "<span class='accent'>320</span>; demandas 150+100+70 = <span class='accent'>320</span>.</p>" +
          "<p>Balanceado significa que <strong>nenhuma linha ou coluna dummy é necessária</strong> e que " +
          "toda solução viável escoa exatamente 320 unidades — o total transportado nunca muda, " +
          "só o custo.</p>" +
          G.ask(
            "E se a oferta fosse 350 e a demanda 320?",
            "<p>Acrescenta-se uma <strong>coluna dummy</strong> de demanda 30 com custo 0: as 30 unidades " +
              "sobrando “ficam no depósito”. Sem balancear, o quadro não fecha.</p>",
            { tag: "Preveja" }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["", "D1", "D2", "D3", "oferta"],
            rows: [
              ["O1", "50", "44", "35", "80"],
              ["O2", "33", "70", "45", "100"],
              ["O3", "48", "75", "50", "40"],
              ["O4", "30", "35", "70", "100"],
              ["demanda", "150", "100", "70", "320 = 320"],
            ],
            activeRow: 4,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Leitura do quadro",
            html: "As células são <strong>custos unitários</strong>, não quantidades. " +
              "A quantidade <code>x(Oi,Dj)</code> é a incógnita.",
          });
        }
      ),
      G.domStep(
        "Solução inicial pelo canto noroeste",
        "<p>Começa no canto superior esquerdo e satura o que der: <code>x(O1,D1) = min(80,150) = 80</code> " +
          "esgota a oferta de O1 e desce uma linha; <code>x(O2,D1) = 70</code> completa D1 e anda uma coluna; " +
          "e assim por diante até <code>x(O4,D3) = 70</code>.</p>" +
          "<p>Saem <strong>6 células positivas</strong>, exatamente <code>m + n − 1 = 4 + 3 − 1</code>. " +
          "O noroeste ignora custo de propósito: ele só entrega um ponto de partida viável.</p>" +
          "<p>Custo: 80·50 + 70·33 + 30·70 + 40·75 + 30·35 + 70·70 = <span class='accent'>17360</span>.</p>",
        function (host) {
          tableau(host, "Noroeste, custo 17360", NW, {
            note: "Método da aula: noroeste + custos relativos ĉ(i,j).",
          });
        }
      ),
      G.svgStep(
        "A base é uma árvore geradora do bipartido",
        "<p>O quadro é um grafo bipartido: 4 pontos de oferta, 3 de demanda, 12 células = 12 arcos possíveis. " +
          "Uma solução <em>básica</em> usa 6 arcos e eles nunca formam ciclo — formam uma " +
          "<strong>árvore geradora</strong>.</p>" +
          "<p>É essa propriedade que faz o método funcionar: acrescentar um arco fora da base cria " +
          "<strong>exatamente um</strong> ciclo, e é por ele que o fluxo será redistribuído.</p>" +
          "<p>Passe o mouse num arco para ver quantidade × custo unitário.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: GNODES, edges: arcs(NW) }, {
            view: VIEW,
            marked: ["O1", "O2", "O3", "O4"],
            highlight: ["D1", "D2", "D3"],
          });
          G.svgLegend(svg, [
            { label: "oferta", color: "var(--green)" },
            { label: "demanda", color: "var(--accent)" },
          ], { corner: "top-left" });
        }
      ),
      G.domStep(
        "Multiplicadores u e v da base",
        "<p>Para saber se vale a pena mexer, precisa-se de um preço por linha e por coluna. " +
          "Impõe-se <code>u(i) + v(j) = c(i,j)</code> em <strong>cada célula básica</strong> e fixa-se " +
          "<code>u1 = 0</code> (a base tem 6 equações e 7 incógnitas).</p>" +
          "<p>Da célula (O1,D1): <code>v1 = 50</code>. De (O2,D1): <code>u2 = 33 − 50 = −17</code>. " +
          "De (O2,D2): <code>v2 = 87</code>. Daí <code>u3 = −12</code>, <code>u4 = −52</code>, " +
          "<code>v3 = 122</code>.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Célula básica", "Equação", "Resolve"],
            rows: [
              ["(O1,D1)", "0 + v1 = 50", "v1 = 50"],
              ["(O2,D1)", "u2 + 50 = 33", "u2 = −17"],
              ["(O2,D2)", "−17 + v2 = 70", "v2 = 87"],
              ["(O3,D2)", "u3 + 87 = 75", "u3 = −12"],
              ["(O4,D2)", "u4 + 87 = 35", "u4 = −52"],
              ["(O4,D3)", "−52 + v3 = 70", "v3 = 122"],
            ],
          });
        }
      ),
      G.domStep(
        "Custos relativos das células fora da base",
        "<p>Para cada célula não-básica, <code>ĉ(i,j) = c(i,j) − u(i) − v(j)</code>. " +
          "É quanto o custo total muda por unidade empurrada para dentro daquela célula.</p>" +
          "<p><code>ĉ ≥ 0</code> em todas ⇒ ótimo. Aqui há quatro negativas, então a solução do " +
          "noroeste ainda pode melhorar.</p>" +
          G.ask(
            "Qual célula entra na base?",
            "<p>A regra de Dantzig pega a mais negativa, <code>ĉ(O1,D3) = −87</code>. " +
              "Mas <strong>qualquer</strong> ĉ &lt; 0 melhora; a cadeia registrada nesta prova entrou por " +
              "<code>(O2,D3)</code>, com ĉ = −60. Caminhos diferentes, mesmo ótimo no fim.</p>",
            { tag: "Preveja" }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Célula", "c", "u + v", "ĉ", "melhora?"],
            rows: [
              ["(O1,D2)", "44", "0 + 87", "−43", { html: "<span class='ok'>sim</span>" }],
              ["(O1,D3)", "35", "0 + 122", "−87", { html: "<span class='ok'>sim</span>" }],
              ["(O2,D3)", "45", "−17 + 122", "−60", { html: "<span class='ok'>sim</span>" }],
              ["(O3,D1)", "48", "−12 + 50", "+10", { html: "<span class='no'>não</span>" }],
              ["(O3,D3)", "50", "−12 + 122", "−60", { html: "<span class='ok'>sim</span>" }],
              ["(O4,D1)", "30", "−52 + 50", "+32", { html: "<span class='no'>não</span>" }],
            ],
            activeRow: 2,
          });
        }
      ),
      G.svgStep(
        "O ciclo de (O2,D3) e o valor de θ",
        "<p>Ao acrescentar o arco <code>(O2,D3)</code> à árvore aparece um único ciclo: " +
          "<code>(O2,D3)<sup>+</sup> → (O4,D3)<sup>−</sup> → (O4,D2)<sup>+</sup> → (O2,D2)<sup>−</sup></code>. " +
          "Os sinais alternam para que cada linha e cada coluna continue fechando.</p>" +
          "<p>Empurrar <code>θ</code> unidades pelo ciclo mantém toda linha e toda coluna fechando; " +
          "o limite é a primeira célula que <strong>perde</strong> fluxo chegar a zero — é ela que sai da base.</p>" +
          "<p>O resto do grafo está escurecido de propósito: as ofertas O1 e O3 e a demanda D1 " +
          "não participam deste ciclo.</p>" +
          G.choice(
            "As células do ciclo valem <code>x(O2,D3) = 0</code>, <code>x(O4,D3) = 70</code>, " +
              "<code>x(O4,D2) = 30</code> e <code>x(O2,D2) = 30</code>. Quanto vale <code>θ</code>?",
            [
              {
                text: "<code>θ = 0</code>",
                why: "<p>0 é a célula que <strong>entra</strong> — ela recebe fluxo, não perde. " +
                  "Incluí-la no mínimo trava o método com um pivô degenerado a cada iteração.</p>",
              },
              {
                text: "<code>θ = 30</code>",
                ok: true,
                why: "<p><code>min(70, 30) = 30</code>, o menor entre as duas células de sinal " +
                  "<code>−</code>: <code>(O4,D3)</code> e <code>(O2,D2)</code>. " +
                  "<code>(O2,D2)</code> zera e sai da base.</p>",
              },
              {
                text: "<code>θ = 70</code>",
                why: "<p>É o <em>maior</em> das que perdem. Com 70, <code>x(O2,D2)</code> viraria " +
                  "<code>−40</code>: a solução deixa de ser viável, que é exatamente o que θ existe " +
                  "para impedir.</p>",
              },
            ],
            { tag: "Decida e só então confira" }
          ),
        VIEW,
        function (svg) {
          var edges = arcs(NW, { "1,1": " −θ", "3,1": " +θ", "3,2": " −θ" });
          edges.push({
            from: "O2", to: "D3", id: "enter",
            label: "+θ", dashed: true, kind: "path",
            title: "Célula que entra na base: ĉ = −60 por unidade",
          });
          G.draw(svg, { nodes: GNODES, edges: edges }, {
            view: VIEW,
            active: ["O2", "O4", "D2", "D3"],
            activeEdges: ["enter", "x11", "x31", "x32"],
            focus: true,
          });
        }
      ),
      G.domStep(
        "Quadro depois do primeiro ciclo: 15560",
        "<p>Com <code>θ = 30</code>: <code>(O2,D3)</code> recebe 30 e entra na base; <code>(O2,D2)</code> " +
          "zera e <strong>sai</strong>; <code>(O4,D2)</code> sobe para 60 e <code>(O4,D3)</code> cai para 40.</p>" +
          "<p>Continuam 6 células positivas — a base trocou um arco, não mudou de tamanho.</p>" +
          G.changed([
            "x(O2,D3): 0 → <strong>30</strong> (entra)",
            "x(O2,D2): 30 → <strong>0</strong> (sai da base)",
            "x(O4,D2): 30 → <strong>60</strong>",
            "x(O4,D3): 70 → <strong>40</strong>",
            "custo: 17360 → <strong>15560</strong> (30 × ĉ = 30 × −60 = −1800)",
          ]),
        function (host) {
          tableau(host, "Após o ciclo 1, custo 15560", AFTER1, {
            note: "80·50 + 70·33 + 30·45 + 40·75 + 60·35 + 40·70 = 15560.",
          });
        }
      ),
      G.domStep(
        "A cadeia de melhorias até o ótimo",
        "<p>Repete-se o par <em>u,v → ĉ → ciclo → θ</em> enquanto houver <code>ĉ &lt; 0</code>. " +
          "Cada linha da tabela é uma troca de base: uma célula entra, uma sai, e o custo cai " +
          "<code>θ × ĉ</code>.</p>" +
          "<p>Continuando pelo ciclo do passo anterior, são cinco trocas até o ótimo. Como o custo " +
          "não sobe nunca e há finitas bases, o método <strong>termina</strong> — é o argumento do simplex.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Ciclo", "Entra", "ĉ", "θ", "Sai", "Custo"],
            rows: [
              ["—", "noroeste", "—", "—", "—", "17360"],
              ["1", "(O2,D3)", "−60", "30", "(O2,D2)", "15560"],
              ["2", "(O1,D3)", "−27", "30", "(O2,D3)", "14750"],
              ["3", "(O4,D1)", "−55", "40", "(O4,D3)", "12550"],
              ["4", "(O1,D2)", "−11", "10", "(O1,D1)", "12440"],
              ["5", "(O3,D1)", "−22", "40", "(O3,D2)", "11560"],
            ],
            activeRow: 5,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Confira linha a linha",
            html: "<code>θ × ĉ</code> tem de dar a queda do custo: 30×(−60) = −1800, 30×(−27) = −810, " +
              "40×(−55) = −2200, 10×(−11) = −110, 40×(−22) = −880. " +
              "Somando, 17360 − 5800 = 11560. É a conferência mais barata de fazer.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha típica",
            html: "<p>A <strong>sequência</strong> de ciclos não é única. Pela regra de Dantzig " +
              "(entrar sempre pelo ĉ mais negativo, aqui (O1,D3) com −87) o mesmo ótimo sai em " +
              "<strong>quatro</strong> trocas: 17360 → 14750 → 11670 → 11670 → 11560.</p>" +
              "<p>Repare no 11670 repetido: ali <code>θ = 0</code> — a base troca de célula " +
              "<em>sem</em> baixar o custo. Isso é <strong>degenerescência</strong>, é normal, e não " +
              "significa erro de conta. Cobrar do aluno “a” sequência do gabarito é injusto; " +
              "o que precisa bater é o <strong>custo ótimo</strong> e a viabilidade de cada quadro.</p>" +
              "<p>A cadeia do gabarito da prova (17360 → 15560 → 13160 → 12350 → 11670 → 11560) " +
              "também sai só de trocas de base: de 15560 entra (O3,D3) com ĉ = −60 e θ = 40, " +
              "depois (O1,D3) e (O3,D1). Só que ela precisa de <strong>seis</strong> trocas, não de " +
              "cinco: seis custos decrescentes exigiriam cinco pivôs, e nenhuma sequência de cinco " +
              "produz essa lista. A troca sobrando é a entrada de (O4,D1), que nessa rota tem " +
              "θ = 0 — e ela cabe em três lugares diferentes, repetindo o quadro de 13160, o de " +
              "12350 ou o de 11670. Depois dela, 11670 → 11560 é uma troca normal, (O1,D2) com " +
              "ĉ = −11 e θ = 10.</p>" +
              "<p>Por isso esta questão e o guia de transporte resolvem a mesma instância por " +
              "caminhos diferentes de propósito: aqui, cinco trocas sem nenhum quadro repetido; " +
              "lá, a rota do gabarito com o θ = 0 escrito na tabela. Os dois terminam em " +
              "<strong>11560</strong> com o mesmo quadro final — é o destino que se cobra, " +
              "não o trajeto.</p>",
          });
        }
      ),
      G.domStep(
        "Quadro ótimo: 11560",
        "<p>Seis células positivas de novo, e o balanço intacto: linhas 80, 100, 40, 100; " +
          "colunas 150, 100, 70.</p>" +
          "<p>Custo: 10·44 + 70·35 + 100·33 + 40·48 + 10·30 + 90·35 = <span class='accent'>11560</span>.</p>",
        function (host) {
          tableau(host, "Ótimo, custo 11560", OPT, {
            note: "Cada linha soma a sua oferta; cada coluna, a sua demanda.",
          });
          EX.Content.table(host, {
            headers: ["Trecho", "Conta"],
            rows: [
              ["O1→D2 e O1→D3", "10×44 + 70×35 = 2890"],
              ["O2→D1", "100×33 = 3300"],
              ["O3→D1", "40×48 = 1920"],
              ["O4→D1 e O4→D2", "10×30 + 90×35 = 3450"],
              ["total", "11560"],
            ],
            activeRow: 4,
          });
        }
      ),
      G.svgStep(
        "A base ótima, também uma árvore",
        "<p>Compare com o desenho do noroeste: os mesmos 7 vértices, outros 6 arcos, ainda sem ciclo. " +
          "Toda a diferença de 5800 unidades de custo está em <em>quais</em> arcos foram escolhidos.</p>" +
          "<p>Note que D1 agora é abastecida por três origens (O2, O3, O4), as três de custo baixo " +
          "para D1 (33, 48, 30), enquanto O1 — a mais cara para D1 — atende D2 e D3.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: GNODES, edges: arcs(OPT) }, {
            view: VIEW,
            marked: ["O1", "O2", "O3", "O4", "D1", "D2", "D3"],
          });
        }
      ),
      G.domStep(
        "Certificado de otimalidade: todo ĉ é positivo",
        "<p>Recalculando <code>u</code> e <code>v</code> na base ótima (<code>u1 = 0</code>): " +
          "<code>u = (0, −6, 9, −9)</code> e <code>v = (39, 44, 35)</code>.</p>" +
          "<p>Todos os custos relativos fora da base são <strong>estritamente positivos</strong>: " +
          "nenhum ciclo melhora, e mais — qualquer desvio <em>aumenta</em> o custo. " +
          "Por isso o ótimo é <strong>único</strong>.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Célula fora da base", "c", "u + v", "ĉ"],
            rows: [
              ["(O1,D1)", "50", "0 + 39", "+11"],
              ["(O2,D2)", "70", "−6 + 44", "+32"],
              ["(O2,D3)", "45", "−6 + 35", "+16"],
              ["(O3,D2)", "75", "9 + 44", "+22"],
              ["(O3,D3)", "50", "9 + 35", "+6"],
              ["(O4,D3)", "70", "−9 + 35", "+44"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "ĉ = 0 seria diferente",
            html: "Se algum ĉ fora da base fosse <strong>zero</strong>, existiria outro quadro com o " +
              "mesmo custo — ótimos alternativos. Aqui o menor é +6, então não há empate.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Solução única de custo 11560, com o balanço preservado do noroeste ao ótimo.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<p>O1→D2: 10 · O1→D3: 70 · O2→D1: 100 · O3→D1: 40 · O4→D1: 10 · O4→D2: 90.</p>" +
              "<p>Alocação ótima única, <strong>custo 11560</strong>. Oferta 320 = demanda 320.</p>",
          });
          G.checklist(host, [
            { text: "balanço conferido: oferta 320 = demanda 320, sem dummy", cls: "ok" },
            { text: "noroeste deu 6 = m + n − 1 células positivas, sem ciclo", cls: "ok" },
            { text: "cada quadro fecha linha (80, 100, 40, 100) e coluna (150, 100, 70)", cls: "ok" },
            { text: "todo ĉ da base final é > 0 — certificado de ótimo, e de ótimo único", cls: "ok" },
            { text: "custo somado com os custos unitários do enunciado: 11560", cls: "ok" },
          ], { title: "Checklist da resolução" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Problema de transporte “passo a passo” cobra sempre a mesma espinha:</p><ol>" +
              "<li>conferir o balanço (e criar dummy se faltar);</li>" +
              "<li>solução inicial viável — noroeste, custo mínimo ou Vogel — com m+n−1 células;</li>" +
              "<li><code>u + v = c</code> nas básicas, com u1 = 0;</li>" +
              "<li><code>ĉ = c − u − v</code> nas não-básicas; ĉ ≥ 0 em todas ⇒ pare;</li>" +
              "<li>senão, ciclo da célula que entra, θ = mínimo das que perdem, e repita.</li></ol>" +
              "<p>Cada quadro intermediário precisa fechar linha e coluna — é a conferência mais barata " +
              "de fazer e a que mais salva ponto.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-23-02-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 3 · 2023/2",
    title: "Transporte 4×3 (custo 11560)",
    type: "computacional",
    tags: ["transporte", "noroeste", "custos relativos"],
    hubDesc: "Balanço 320=320, noroeste e ciclos até o ótimo único 11560.",
    statement:
      "<p>Determine a solução (passo a passo) para o problema de transporte entre 04 pontos de oferta e 03 pontos de demanda. " +
      "Você deve considerar na sua resolução o quadro de restrições técnicas abaixo com os custos unitários de transporte e valores de ofertas e demandas.</p>" +
      "<table class='ex-table'><thead><tr><th>Ponto de Oferta</th><th>Demanda 1</th><th>Demanda 2</th><th>Demanda 3</th><th>Valor de oferta</th></tr></thead><tbody>" +
      "<tr><td>1</td><td>50</td><td>44</td><td>35</td><td>80</td></tr>" +
      "<tr><td>2</td><td>33</td><td>70</td><td>45</td><td>100</td></tr>" +
      "<tr><td>3</td><td>48</td><td>75</td><td>50</td><td>40</td></tr>" +
      "<tr><td>4</td><td>30</td><td>35</td><td>70</td><td>100</td></tr>" +
      "<tr><td>Valor da Demanda</td><td>150</td><td>100</td><td>70</td><td></td></tr>" +
      "</tbody></table>",
    provenance: {
      kind: "prova",
      sourceId: "p3-23-02-q4",
      label: "3ª avaliação 2023/2 · Q4",
      exam: "p3-23-02",
      item: "q4",
    },
    answers: { cost: 11560, supply: 320, demand: 320, unique: true },
    parts: [{ label: "Resolução", build: build }],
  });
})();
