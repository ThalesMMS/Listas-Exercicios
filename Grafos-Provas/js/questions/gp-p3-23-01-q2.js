/*
 * gp-p3-23-01-q2.js — Húngaro 6×4 nadadores: custo 254 e três ótimos.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var COLS = ["Costas", "Peito", "Borb.", "Livre", "d1", "d2"];
  var ROWS = ["N1", "N2", "N3", "N4", "N5", "N6"];
  var ORIG = [
    [65, 73, 63, 57],
    [67, 70, 65, 58],
    [68, 72, 69, 55],
    [67, 75, 70, 59],
    [71, 69, 75, 57],
    [69, 71, 66, 59],
  ];
  /* Depois das duas colunas dummy e da redução das quatro colunas reais. */
  var REDUCED = [
    [0, 4, 0, 2, 0, 0],
    [2, 1, 2, 3, 0, 0],
    [3, 3, 6, 0, 0, 0],
    [2, 6, 7, 4, 0, 0],
    [6, 0, 12, 2, 0, 0],
    [4, 2, 3, 4, 0, 0],
  ];
  /* Após o 1º ajuste (δ = 1 sobre as linhas N2, N4, N6). */
  var AJUSTE1 = [
    [0, 4, 0, 2, 1, 1],
    [1, 0, 1, 2, 0, 0],
    [3, 3, 6, 0, 1, 1],
    [1, 5, 6, 3, 0, 0],
    [6, 0, 12, 2, 1, 1],
    [3, 1, 2, 3, 0, 0],
  ];
  /* Após o 2º ajuste (δ = 1 sobre as colunas costas, borboleta e livre). */
  var AJUSTE2 = [
    [0, 5, 0, 2, 2, 2],
    [0, 0, 0, 1, 0, 0],
    [3, 4, 6, 0, 2, 2],
    [0, 5, 5, 2, 0, 0],
    [5, 0, 11, 1, 1, 1],
    [2, 1, 1, 2, 0, 0],
  ];

  /* Grafo bipartido nadadores × estilos reais; aresta = zero da matriz. */
  var BI_NODES = [
    { id: "N1", x: 200, y: 50 },
    { id: "N2", x: 200, y: 110 },
    { id: "N3", x: 200, y: 170 },
    { id: "N4", x: 200, y: 230 },
    { id: "N5", x: 200, y: 290 },
    { id: "N6", x: 200, y: 350 },
    { id: "C", label: "Costas", x: 580, y: 90, r: 34 },
    { id: "P", label: "Peito", x: 580, y: 175, r: 34 },
    { id: "B", label: "Borb.", x: 580, y: 260, r: 34 },
    { id: "L", label: "Livre", x: 580, y: 345, r: 34 },
  ];
  var COL_TITLE = {
    C: "coluna costas — mínimo 65, atingido por N1",
    P: "coluna peito — mínimo 69, atingido por N5",
    B: "coluna borboleta — mínimo 63, atingido por N1",
    L: "coluna livre — mínimo 55, atingido por N3",
  };

  function biNodes(zeros, notes) {
    var deg = {};
    zeros.forEach(function (e) {
      deg[e[0]] = (deg[e[0]] || 0) + 1;
      deg[e[1]] = (deg[e[1]] || 0) + 1;
    });
    return BI_NODES.map(function (n) {
      var c = G.clone(n);
      var d = deg[n.id] || 0;
      c.title = COL_TITLE[n.id]
        ? COL_TITLE[n.id] + " — " + d + " zero(s) nesta coluna"
        : "nadador " + n.id + " — " + d + " zero(s) nas colunas reais";
      if (notes && notes[n.id] != null) c.note = notes[n.id];
      return c;
    });
  }

  function biEdges(zeros) {
    return zeros.map(function (e) {
      return {
        from: e[0], to: e[1], id: e[0] + e[1],
        title: "zero na matriz reduzida: " + e[0] + " × " + e[1],
      };
    });
  }

  function drawBipartido(svg, zeros, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: biNodes(zeros, opts.notes), edges: biEdges(zeros) }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { corner: "top-left" });
  }

  /*
   * Tabela de matriz com as linhas de cobertura (fundo amarelo), os zeros
   * (verde) e a menor célula descoberta (vermelho).
   */
  function matrixTable(host, spec) {
    var m = spec.matrix;
    var headers = spec.headers || COLS;
    var rowCov = spec.rowsCovered || {};
    var colCov = spec.colsCovered || {};
    var min = spec.minCell || null;
    EX.Content.table(host, {
      headers: [""].concat(headers.map(function (h, c) {
        return colCov[c] ? { html: "<span class='hl'>" + h + "</span>" } : h;
      })),
      rows: m.map(function (row, r) {
        var label = rowCov[r]
          ? { html: "<span class='hl'>" + ROWS[r] + "</span>" }
          : ROWS[r];
        return [label].concat(row);
      }),
      cellClass: function (r, c) {
        if (c === 0) return "";
        var covered = rowCov[r] || colCov[c - 1];
        var cls = covered ? "hl" : "";
        if (min && min[0] === r && min[1] === c - 1) cls += (cls ? " " : "") + "no";
        else if (m[r][c - 1] === 0) cls += (cls ? " " : "") + "ok";
        return cls;
      },
    });
  }

  function build() {
    return [
      G.domStep(
        "Modela como atribuição 6×6: duas colunas dummy",
        "<p>O Húngaro casa <em>cada</em> linha com <em>uma</em> coluna, então a matriz precisa ser quadrada. " +
          "Temos 6 nadadores para 4 estilos: faltam duas colunas.</p>" +
          "<p>Entram duas colunas <strong>dummy</strong> (d1 e d2) preenchidas com <span class='accent'>zeros</span>: " +
          "quem cair nelas fica de fora do revezamento. O custo de não nadar é 0 porque esse nadador não entra na " +
          "soma dos quatro tempos — pôr ∞ ou o tempo médio mudaria a função objetivo e é o erro mais comum aqui.</p>" +
          G.ask(
            "Por que zero, e não ∞, nas colunas dummy?",
            "<p>Porque a soma a minimizar tem só quatro parcelas reais. A dummy precisa ser neutra: com ∞ ela " +
              "seria proibida, e o método não teria como deixar dois nadadores de fora.</p>",
            { tag: "Preveja" }
          ),
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Tempos médios originais (s)",
            html: "6 nadadores × 4 estilos — a matriz que a prova entrega.",
          });
          EX.Content.table(host, {
            headers: ["", "Costas", "Peito", "Borboleta", "Livre"],
            rows: ORIG.map(function (row, i) { return [ROWS[i]].concat(row); }),
          });
        }
      ),
      G.domStep(
        "Redução: subtrair constante não muda o ótimo",
        "<p>A regra que autoriza tudo: subtrair uma constante <em>c</em> de uma linha (ou de uma coluna) inteira " +
          "baixa em exatamente <em>c</em> o custo de <strong>toda</strong> atribuição completa — cada atribuição usa " +
          "aquela linha uma única vez. O ranking das soluções não muda; só aparecem zeros.</p>" +
          "<p>Com as dummy, toda linha já tem um zero, então a redução por linhas não faz nada. Reduzimos as quatro " +
          "colunas reais pelos seus mínimos: costas 65 (N1), peito 69 (N5), borboleta 63 (N1), livre 55 (N3).</p>" +
          "<p>Guarde a soma retirada: <span class='accent'>65 + 69 + 63 + 55 = 252</span>. Ela volta no fim.</p>",
        function (host) {
          matrixTable(host, { matrix: REDUCED });
          EX.Content.callout(host, {
            kind: "note",
            title: "Matriz reduzida",
            html: "Zeros em verde. d1 e d2 = nadador não escalado.",
          });
        }
      ),
      G.svgStep(
        "Por que 5 zeros independentes é o teto (Hall)",
        "<p>A solução sairia de graça se desse para escolher 6 zeros sem repetir linha nem coluna — ou seja, um " +
          "<strong>emparelhamento perfeito</strong> no grafo bipartido nadadores × colunas cujas arestas são os zeros.</p>" +
          "<p>Nas quatro colunas reais só existem quatro zeros, e eles vêm de três nadadores: N1 (costas e borboleta), " +
          "N5 (peito) e N3 (livre). O conjunto S = {costas, peito, borboleta, livre} tem vizinhança " +
          "N(S) = {N1, N3, N5}, com <span class='accent'>|N(S)| = 3 &lt; 4 = |S|</span>: a condição de Hall falha.</p>" +
          "<p>Então no máximo três colunas reais recebem zero; somando d1 e d2, o teto é 5 zeros independentes. " +
          "Falta um, e é por isso que o método ainda vai precisar de ajustes.</p>",
        VIEW,
        function (svg) {
          drawBipartido(svg, [["N1", "C"], ["N1", "B"], ["N3", "L"], ["N5", "P"]], {
            active: ["C", "P", "B", "L"],
            marked: ["N1", "N3", "N5"],
            focus: true,
            legend: [
              { label: "S: 4 colunas reais", color: "var(--yellow)" },
              { label: "N(S): N1, N3, N5", color: "var(--green)" },
              { label: "aresta = zero", color: "var(--ink-dim)" },
            ],
          });
        }
      ),
      G.domStep(
        "Cobertura mínima I: 5 linhas confirmam o teto",
        "<p>König: o número mínimo de retas (horizontais ou verticais) que cobrem todos os zeros é igual ao máximo " +
          "de zeros independentes. É o mesmo 5 que o argumento de Hall deu — a cobertura é só a forma de calculá-lo " +
          "à mão.</p>" +
          "<p>Cobrimos com as <strong>linhas N1, N3, N5</strong> e as <strong>colunas d1, d2</strong>: 5 retas, " +
          "menos que a ordem 6 da matriz. Enquanto 5 &lt; 6, não existe atribuição só com zeros.</p>",
        function (host) {
          matrixTable(host, {
            matrix: REDUCED,
            rowsCovered: { 0: true, 2: true, 4: true },
            colsCovered: { 4: true, 5: true },
            minCell: [1, 1],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Leitura da tabela",
            html: "Amarelo = célula coberta por alguma reta. Em vermelho, a <strong>menor célula descoberta</strong>: " +
              "δ = 1, na casa (N2, peito).",
          });
        }
      ),
      G.domStep(
        "Ajuste I: δ = 1 nas células descobertas",
        "<p>Regra do ajuste, com δ = menor valor descoberto: subtraia δ de <em>toda</em> célula descoberta, some δ " +
          "em <em>toda</em> célula coberta duas vezes (cruzamento de reta com reta) e deixe as cobertas uma vez como " +
          "estão.</p>" +
          "<p>É o mesmo que subtrair δ das três linhas descobertas (N2, N4, N6) e devolver δ às duas colunas cobertas " +
          "(d1, d2) — duas reduções legítimas em sequência, então a otimalidade continua valendo. Nasce pelo menos um " +
          "zero novo: (N2, peito).</p>" +
          G.changed(["(N2, peito): 1 → 0", "N4 e N6 perderam 1 nas colunas reais", "as dummy de N1, N3 e N5 subiram para 1"]),
        function (host) {
          matrixTable(host, { matrix: AJUSTE1 });
          EX.Content.callout(host, {
            kind: "note",
            title: "Contabilidade do ótimo",
            html: "Cada ajuste soma δ × (n − nº de retas) = 1 × 1 ao custo final. Total já acumulado: 252 + 1.",
          });
        }
      ),
      G.domStep(
        "Cobertura mínima II: ainda 5 retas",
        "<p>Refazemos a cobertura na matriz nova. Agora o mínimo é: <strong>linha N1</strong>, <strong>linha N3</strong>, " +
          "<strong>coluna peito</strong>, <strong>coluna d1</strong> e <strong>coluna d2</strong>.</p>" +
          "<p>São 5 retas outra vez — o gargalo não é a quantidade de zeros, e sim a concentração deles: as colunas " +
          "costas, borboleta e livre continuam dependendo de N1 e N3.</p>" +
          G.ask(
            "Onde está o menor valor descoberto agora?",
            "<p>δ = 1, e ele se repete: valem 1 as casas (N2, costas), (N2, borboleta) e (N4, costas). " +
              "A casa (N6, peito) também vale 1, mas está <em>coberta</em> pela coluna peito e por isso não " +
              "concorre: o mínimo é procurado só entre as descobertas. Qual das três é escolhida não importa — " +
              "o que entra na conta é o valor δ = 1.</p>",
            {
              tag: "Preveja",
              hint: "<p>Risque mentalmente a linha N1, a linha N3 e as colunas peito, d1 e d2. " +
                "Sobram as linhas N2, N4, N5 e N6 cruzando costas, borboleta e livre.</p>",
            }
          ),
        function (host) {
          matrixTable(host, {
            matrix: AJUSTE1,
            rowsCovered: { 0: true, 2: true },
            colsCovered: { 1: true, 4: true, 5: true },
            minCell: [1, 0],
          });
        }
      ),
      G.domStep(
        "Ajuste II: chegam os 6 zeros independentes",
        "<p>Mesma regra com δ = 1: as células descobertas (linhas N2, N4, N5, N6 nas colunas costas, borboleta e livre) " +
          "caem 1; os cruzamentos das linhas N1 e N3 com as colunas peito, d1 e d2 sobem 1.</p>" +
          "<p>Agora dá para escolher 6 zeros sem repetir linha nem coluna, e o custo ótimo já está fechado pela " +
          "contabilidade das reduções: <span class='accent'>252 + 1 + 1 = 254</span>.</p>",
        function (host) {
          matrixTable(host, { matrix: AJUSTE2 });
          EX.Content.callout(host, {
            kind: "note",
            title: "Custo ótimo pela dual",
            html: "<pre class='formula'>redução das colunas : 65 + 69 + 63 + 55 = 252\najuste I            : +1\najuste II           : +1\ncusto ótimo         : 254</pre>",
          });
        }
      ),
      G.svgStep(
        "Extração: N3 e N5 estão forçados",
        "<p>Extrai-se a atribuição pelas linhas com um <strong>único</strong> zero. Olhando a matriz do ajuste II, " +
          "N3 só zera em livre e N5 só zera em peito (as dummy de N3 e N5 valem 2 e 1) — os dois estão presos.</p>" +
          "<p>Sobram costas e borboleta. N1 zera nas duas, N2 zera em costas e borboleta, N4 zera só em costas e " +
          "N6 não zera em coluna real nenhuma, então N6 sempre fica de fora.</p>" +
          G.choice(
            "Escalando N1 em costas, N5 no peito, N2 na borboleta e N3 no livre, qual é o tempo somado?",
            [
              {
                text: "<strong>254 s</strong>",
                ok: true,
                why: "<p>65 + 69 + 65 + 55, lidos na tabela <em>original</em> da prova. Confere com a " +
                  "contabilidade dual: 252 das reduções + 1 + 1 dos dois ajustes.</p>",
              },
              {
                text: "<strong>0 s</strong>",
                why: "<p>0 é o que essa escalação vale na matriz <em>transformada</em>. Isso é o certificado " +
                  "de que ela é ótima, não o tempo do revezamento — o tempo nunca se lê na matriz reduzida.</p>",
              },
              {
                text: "<strong>252 s</strong>",
                why: "<p>252 é só a soma dos mínimos retirados das quatro colunas. Faltam os dois ajustes, " +
                  "cada um valendo δ · (n − retas) = 1 · (6 − 5) = 1.</p>",
              },
            ],
            { tag: "Some antes de conferir" }
          ),
        VIEW,
        function (svg) {
          drawBipartido(svg, [
            ["N1", "C"], ["N1", "B"], ["N2", "C"], ["N2", "P"], ["N2", "B"],
            ["N3", "L"], ["N4", "C"], ["N5", "P"],
          ], {
            marked: ["N3", "N5", "L", "P"],
            active: ["N1", "N2", "N4", "C", "B"],
            activeEdges: [["N3", "L"], ["N5", "P"]],
            notes: { N6: "sem zero real" },
            legend: [
              { label: "forçado", color: "var(--green)" },
              { label: "em disputa", color: "var(--yellow)" },
              { label: "aresta = zero", color: "var(--ink-dim)" },
            ],
          });
        }
      ),
      G.domStep(
        "As três saídas possíveis, todas de custo 254",
        "<p>Com N3 no livre e N5 no peito, restam três formas de fechar costas e borboleta com zeros: " +
          "N1 costas + N2 borboleta; N2 costas + N1 borboleta; N4 costas + N1 borboleta. Os demais caem em d1/d2.</p>" +
          "<p>Somando na matriz <em>original</em> (nunca na reduzida), as três dão o mesmo total — como tinha de ser, " +
          "já que todas usam apenas zeros da matriz final. São <strong>três ótimos</strong> distintos de custo 254.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["#", "Costas", "Peito", "Borboleta", "Livre", "Fora", "Soma"],
            rows: [
              ["1", "N1 (65)", "N5 (69)", "N2 (65)", "N3 (55)", "N4, N6", "65 + 69 + 65 + 55 = 254"],
              ["2", "N2 (67)", "N5 (69)", "N1 (63)", "N3 (55)", "N4, N6", "67 + 69 + 63 + 55 = 254"],
              ["3", "N4 (67)", "N5 (69)", "N1 (63)", "N3 (55)", "N2, N6", "67 + 69 + 63 + 55 = 254"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Invariantes dos três",
            html: "Peito = N5, livre = N3, N6 sempre fora, custo 254. Só costas e borboleta permutam.",
          });
        }
      ),
      G.domStep(
        "Armadilhas típicas desta questão",
        "<p>Três erros custam a questão inteira mesmo com a conta certa no meio do caminho.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Não some na matriz reduzida",
            html: "Uma atribuição de zeros vale 0 na matriz transformada e <strong>254</strong> na original. " +
              "A resposta é sempre lida na tabela de tempos que a prova deu.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Não pare na primeira cobertura",
            html: "Cobertura com 5 &lt; 6 retas significa que <em>ainda não há</em> solução. Foram necessários dois " +
              "ajustes; parar no primeiro produz uma atribuição incompleta.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Dummy não é penalidade",
            html: "d1 e d2 valem 0 e existem só para quadrar a matriz. Quem cai nelas não nada — não é o " +
              "“pior” nadador, é apenas o que sobra.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Qualquer uma das três atribuições é gabarito: todas escalam quatro nadadores com soma mínima.</p>",
        function (host) {
          G.checklist(host, [
            { text: "matriz quadrada: 6 linhas × (4 estilos + 2 colunas dummy de zero)", cls: "ok" },
            { text: "reduções anotadas: 65 + 69 + 63 + 55 = 252", cls: "ok" },
            { text: "dois ajustes com δ = 1 e 5 retas: +1 e +1", cls: "ok" },
            { text: "6 zeros independentes na matriz final (cobertura chegou a 6 retas)", cls: "ok" },
            { text: "custo somado na tabela ORIGINAL: 254 s", cls: "ok" },
          ], { title: "Confira antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<p>Soma mínima dos tempos: <strong>254 s</strong>, com três ótimos:</p>" +
              "<ul>" +
              "<li>N1 costas, N5 peito, N2 borboleta, N3 livre (fora N4 e N6)</li>" +
              "<li>N2 costas, N5 peito, N1 borboleta, N3 livre (fora N4 e N6)</li>" +
              "<li>N4 costas, N5 peito, N1 borboleta, N3 livre (fora N2 e N6)</li>" +
              "</ul>",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Matriz não quadrada ⇒ complete com dummy de zeros e diga por quê.</li>" +
              "<li>Reduza linhas e depois colunas, anotando a soma retirada.</li>" +
              "<li>Cubra os zeros com o mínimo de retas; se forem menos que n, ajuste com δ e repita.</li>" +
              "<li>Extraia começando pelas linhas/colunas com um único zero.</li>" +
              "<li>Confira: soma das reduções + Σ δ·(n − retas) tem de bater com o custo lido na matriz original.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-23-01-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 3 · 2023/1",
    title: "Húngaro: revezamento 4×100 (254)",
    type: "computacional",
    tags: ["húngaro", "atribuição", "dummy"],
    hubDesc: "Matriz 6×4 com dummy; três atribuições ótimas de custo 254.",
    statement:
      "<p>A prova de natação de revezamento 4 × 100 medley envolve quatro nadadores diferentes, " +
      "os quais nadam sucessivamente distâncias de 100 metros nos estilos costas, peito, borboleta e livre. " +
      "O treinador de uma equipe possui seis nadadores que podem fazer parte do revezamento. " +
      "Os tempos médios (em segundos) dos nadadores em cada um dos estilos são os seguintes:</p>" +
      "<table class='ex-table'><thead><tr><th></th><th>Costas</th><th>Peito</th><th>Borboleta</th><th>Livre</th></tr></thead><tbody>" +
      "<tr><td>Nadador 1</td><td>65</td><td>73</td><td>63</td><td>57</td></tr>" +
      "<tr><td>Nadador 2</td><td>67</td><td>70</td><td>65</td><td>58</td></tr>" +
      "<tr><td>Nadador 3</td><td>68</td><td>72</td><td>69</td><td>55</td></tr>" +
      "<tr><td>Nadador 4</td><td>67</td><td>75</td><td>70</td><td>59</td></tr>" +
      "<tr><td>Nadador 5</td><td>71</td><td>69</td><td>75</td><td>57</td></tr>" +
      "<tr><td>Nadador 6</td><td>69</td><td>71</td><td>66</td><td>59</td></tr>" +
      "</tbody></table>" +
      "<p>Utilizando o método Húngaro, determine como o treinador deve atribuir nadadores aos estilos de forma a minimizar " +
      "a soma dos tempos médios obtidos pelos quatro nadadores selecionados para a prova de revezamento. " +
      "(OBS: é obrigatório demonstrar o método passo a passo).</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-23-01-q2",
      label: "3ª avaliação 2023/1 · Q2",
      exam: "p3-23-01",
      item: "q2",
    },
    answers: { cost: 254, nOptima: 3 },
    parts: [{ label: "Resolução", build: build }],
  });
})();
