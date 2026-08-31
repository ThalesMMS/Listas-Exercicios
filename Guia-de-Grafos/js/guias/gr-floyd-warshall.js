/*
 * gr-floyd-warshall.js — Caminhos mínimos entre todos os pares (Floyd-Warshall).
 * ID estável: gr-floyd-warshall.
 *
 * Não reimplementa Dijkstra n vezes: a recorrência dist(i,j,k) é o ponto.
 *
 * Layout (R16): os quatro vértices em losango, na ordem 1-2-3-4, para que os
 * arcos da cadeia sejam lados do polígono e só 2→4 seja diagonal. Na disposição
 * retangular anterior, 2→3 e 1→4 se cruzavam no centro e os rótulos "1" e "5"
 * encostavam um no outro.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var INF = "∞";

  var NODE_TITLE = {
    "1": "Vértice 1 — só tem arcos de saída. Ninguém o alcança, então a coluna 1 é ∞ fora da diagonal (D[1][1] continua 0) e permitir 1 como intermediário nunca ajuda.",
    "2": "Vértice 2 — primeiro intermediário útil: é por ele que 1 chega a 3.",
    "3": "Vértice 3 — o intermediário que faltava para 1→4 e 2→4 encurtarem.",
    "4": "Vértice 4 — sumidouro da cadeia: sem arco de saída, k=4 não altera nenhuma célula.",
  };

  var nodes = [
    { id: "1", x: 120, y: 210, title: NODE_TITLE["1"] },
    { id: "2", x: 380, y: 90, title: NODE_TITLE["2"] },
    { id: "3", x: 640, y: 210, title: NODE_TITLE["3"] },
    { id: "4", x: 380, y: 330, title: NODE_TITLE["4"] },
  ];
  var edges = [
    { from: "1", to: "2", weight: 1, title: "1→2: peso 1. Único arco que sai de 1 além do atalho caro 1→4." },
    { from: "2", to: "3", weight: 1, title: "2→3: peso 1. Com 1→2, forma o caminho de custo 2 até 3." },
    { from: "3", to: "4", weight: 1, title: "3→4: peso 1. É o arco que só entra na conta quando 3 vira intermediário permitido." },
    { from: "1", to: "4", weight: 5, title: "1→4: peso 5. Arco direto — caro, mas é a única entrada de D⁽⁰⁾ para o par (1,4)." },
    { from: "2", to: "4", weight: 4, title: "2→4: peso 4. Atalho intermediário: melhor que 5, pior que os 2 do caminho por 3." },
  ];

  var D0 = [
    [0, 1, INF, 5],
    [INF, 0, 1, 4],
    [INF, INF, 0, 1],
    [INF, INF, INF, 0],
  ];
  var D1 = [
    [0, 1, INF, 5],
    [INF, 0, 1, 4],
    [INF, INF, 0, 1],
    [INF, INF, INF, 0],
  ];
  var D2 = [
    [0, 1, 2, 5],
    [INF, 0, 1, 4],
    [INF, INF, 0, 1],
    [INF, INF, INF, 0],
  ];
  var D3 = [
    [0, 1, 2, 3],
    [INF, 0, 1, 2],
    [INF, INF, 0, 1],
    [INF, INF, INF, 0],
  ];

  function matrix(host, D, opts) {
    opts = opts || {};
    var headers = ["", "1", "2", "3", "4"];
    var rows = D.map(function (row, i) {
      return [String(i + 1)].concat(row);
    });
    EX.Content.table(host, {
      headers: headers,
      rows: rows,
      cellClass: function (r, c) {
        if (!opts.hl) return "";
        for (var k = 0; k < opts.hl.length; k++) {
          if (opts.hl[k][0] === r && opts.hl[k][1] === c) return "hl";
        }
        return "";
      },
    });
  }

  function drawGraph(svg, opts) {
    opts = opts || {};
    G.drawShortest(svg, { nodes: opts.nodes || nodes, edges: edges }, {
      view: VIEW,
      directed: true,
      active: opts.active,
      highlight: opts.highlight,
      marked: opts.marked,
      activeEdges: opts.activeEdges,
      focus: opts.focus,
    });
  }

  function build() {
    return [
      G.svgStep(
        "Todos os pares, um único k",
        "<p>n Dijkstra resolvem todos os pares só com pesos ≥ 0, em <code>O(n³)</code> na implementação ingênua. Com negativos, n Bellman-Ford vira <code>O(n² m)</code> — até <code>O(n⁴)</code>.</p>" +
          "<p>Floyd-Warshall calcula <span class='accent'>dist(i,j)</span> para todo par com a mesma ordem de grandeza <code>O(n³)</code>, admitindo pesos negativos (sem ciclo negativo).</p>" +
          "<p>Guarde este grafo: a cadeia <code>1→2→3→4</code> custa 3, e os atalhos diretos (5 e 4) são justamente as respostas erradas que a matriz vai corrigir.</p>",
        VIEW,
        function (svg) {
          drawGraph(svg, { active: ["1"] });
        }
      ),
      G.domStep(
        "dist(i, j, k) só usa {1..k} como intermediários",
        "<p>Numere os vértices de 1 a n. <code>dist(i,j,k)</code> é o menor caminho de i a j cujos intermediários estão em <span class='accent'>{1, 2, …, k}</span> — não “caminhos com k hops”.</p>" +
          "<p>Caso base: <code>dist(i,j,0)</code> é o peso da aresta (i,j), ou ∞ se ela não existe; a diagonal é 0.</p>" +
          G.ask(
            "A recorrência lê três células de <code>D⁽ᵏ⁻¹⁾</code>, mas todo mundo implementa Floyd com <b>uma matriz só</b>, sobrescrevendo <code>D</code> em cima. Por que isso não corrompe a conta?",
            "<p>Porque a linha k e a coluna k <em>não mudam</em> durante a rodada k. Formalmente, " +
              "<code>dist(i,k,k) = dist(i,k,k−1)</code>: um caminho de i até k que usasse k no meio passaria por k duas vezes, " +
              "e sem ciclo negativo repetir vértice nunca sai mais barato. O mesmo vale para <code>dist(k,j,k)</code>.</p>" +
              "<p>As duas parcelas da soma vêm exatamente dessa linha e dessa coluna, então continuam valendo <code>D⁽ᵏ⁻¹⁾</code> " +
              "mesmo depois de a matriz ter sido sobrescrita. Sem essa observação seria obrigatório guardar as n+1 matrizes.</p>",
            {
              tag: "Responda antes de avançar",
              hint: "<p>Pergunte o que acontece com <code>dist(i,k)</code> e <code>dist(k,j)</code> durante a própria rodada k.</p>",
            }
          ),
        function (host) {
          EX.Content.definition(host, {
            term: "Recorrência",
            html: "<code>dist(i,j,k) = min( dist(i,j,k−1), dist(i,k,k−1) + dist(k,j,k−1) )</code>. Ou o caminho evita k, ou entra em k e sai de k — ambos só com intermediários &lt; k.",
          });
          EX.Content.definition(host, {
            term: "Intermediário",
            html: "vértice que aparece no caminho <b>sem ser</b> a ponta i nem a ponta j. Por isso k não limita o comprimento: limita <em>quem pode ficar no meio</em>.",
          });
        }
      ),
      G.domStep(
        "D⁽⁰⁾: só as arestas",
        "<p>A matriz inicial copia o grafo: nenhum vértice pode ser intermediário ainda, então só sobrevive o arco direto. <code>1→4 = 5</code> é o atalho caro, pior do que o caminho de três arcos que ainda está escondido.</p>",
        function (host) {
          matrix(host, D0);
          EX.Content.callout(host, {
            kind: "note",
            title: "Leitura",
            html: "Linha = origem, coluna = destino. ∞ = par ainda inalcançável com zero intermediários. A diagonal começa em 0 e, sem ciclo negativo, fica em 0.",
          });
        }
      ),
      G.svgStep(
        "O triângulo i — k — j",
        "<p>Cada célula é decidida por um triângulo: fica com <code>dist(i,j)</code> como está, ou troca por <code>dist(i,k) + dist(k,j)</code>. O desenho usa k=2 (amarelo), i=1 e j=3 porque é o primeiro triângulo que realmente muda alguma coisa — a rodada k=1 vem antes e não muda nada, e é o próximo passo.</p>" +
          "<p>De 1 a 3 o caminho direto é ∞; via 2 vira 1+1=2, então a célula (1,3) muda. O vértice 4 está escurecido porque não participa deste teste — ele ainda não é intermediário permitido.</p>",
        VIEW,
        function (svg) {
          drawGraph(svg, {
            active: ["2"],
            highlight: ["1", "3"],
            activeEdges: [["1", "2"], ["2", "3"]],
            focus: true,
          });
          G.svgLegend(svg, [
            { color: "var(--yellow)", label: "k = intermediário liberado agora" },
            { color: "var(--accent)", label: "i e j = pontas do par testado" },
            { color: "var(--ink-dim)", label: "fora deste triângulo" },
          ], { corner: "top-left" });
        }
      ),
      G.domStep(
        "k = 1: o vértice 1 não ajuda",
        "<p>Ninguém alcança 1 (coluna 1 é toda ∞, salvo a diagonal). Permitir 1 como intermediário <span class='muted'>não muda nenhuma célula</span>: para entrar em 1 seria preciso <code>dist(i,1)</code> finito. k=1 significa “o vértice de índice 1”, não “um salto”.</p>" +
          G.choice(
            "Preveja a rodada seguinte: com k=2 liberado, quais células de <code>D</code> mudam?",
            [
              {
                text: "Só a célula (1,3).",
                ok: true,
                why: "<p>Ela cai de ∞ para 1+1 = 2. Nenhuma outra melhora, e a (1,4) tem um motivo que vale ler na alternativa seguinte.</p>",
              },
              {
                text: "As células (1,3) e (1,4).",
                why: "<p>Quase. Via 2, a célula (1,4) daria <code>dist(1,2)+dist(2,4) = 1+4 = 5</code> — exatamente o valor que já está lá. " +
                  "Só trocamos quando a soma é <b>estritamente menor</b>, então empate não escreve nada. O 3 de (1,4) é outra história, e vem em k=3.</p>",
              },
              {
                text: "Nenhuma: o vértice 2 é intermediário de um caminho de dois arcos, e ainda estamos em k=2.",
                why: "<p>Aqui mora a confusão central: k não conta arcos. k=2 quer dizer “o vértice de índice 2 pode ficar no meio”, e o caminho 1–2–3 tem dois arcos justamente porque tem um intermediário.</p>",
              },
            ],
            { tag: "Preveja e só então avance" }
          ),
        function (host) {
          matrix(host, D1);
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha do k",
            html: "Trocar k por “número de arestas do caminho” atrasa ou inventa atualizações. Depois de k=2 ainda <em>não</em> temos 1→4 = 3; isso só aparece quando 3 entra no conjunto de intermediários.",
          });
        }
      ),
      G.domStep(
        "k = 2: 1 alcança 3 via 2",
        "<p><code>dist(1,3,2) = min(∞, dist(1,2,1)+dist(2,3,1)) = 1+1 = 2</code>. Já a célula (1,4) tem duas razões para continuar 5: o caminho 1-2-3-4 usa o intermediário 3, ainda proibido, e o caminho 1-2-4, que é permitido, dá <code>1+4 = 5</code> — <span class='accent'>empata</span> com o arco direto. Empate não troca: a regra é soma estritamente menor.</p>" +
          "<p>Só uma célula mudou, e ela é a semente da próxima rodada — a matriz é o estado que carrega o trabalho de um k para o seguinte.</p>" +
          G.changed(["dist(1,3): ∞ → 2, pelo caminho 1-2-3"]),
        function (host) {
          matrix(host, D2, { hl: [[0, 3]] });
        }
      ),
      G.domStep(
        "k = 3: os caminhos longos aparecem",
        "<p>Agora 3 pode ser intermediário. <code>1→4</code> cai de 5 para <span class='ok'>3</span> porque <code>dist(1,3,2)=2</code> já estava na matriz e <code>dist(3,4)=1</code>; e <code>2→4</code> cai de 4 para <span class='ok'>2</span>.</p>" +
          "<p>Repare que o caminho 1-2-3-4 tem três arcos e nunca foi montado arco a arco: ele nasceu de duas células já calculadas. É a diferença entre programação dinâmica e busca — Floyd nunca enumera caminho, só compõe subcaminhos.</p>" +
          "<p>Ainda falta a rodada k=4, e ela não pode estragar nada: a recorrência só toma mínimo, então uma célula nunca sobe. O que resta saber é se ela ainda desce.</p>" +
          G.changed(["dist(1,4): 5 → 3, pelo caminho 1-2-3-4", "dist(2,4): 4 → 2, pelo caminho 2-3-4"]),
        function (host) {
          matrix(host, D3, { hl: [[0, 4], [1, 4]] });
        }
      ),
      G.domStep(
        "k = 4: a rodada que não muda nada",
        "<p>O algoritmo só termina em k = n, então a rodada de 4 acontece. Como 4 não tem arco de saída, <code>dist(4,j)</code> é ∞ para todo j ≠ 4 e a soma <code>dist(i,4) + dist(4,j)</code> nunca vence.</p>" +
          "<p>“Nada mudou” é um resultado válido, não um erro de conta: a matriz abaixo já é a resposta final para os 16 pares.</p>",
        function (host) {
          // Sem `hl`: o passo diz que nada mudou, e célula destacada seria lida
          // como célula alterada.
          matrix(host, D3);
          EX.Content.callout(host, {
            kind: "danger",
            title: "Confira a diagonal antes de entregar",
            html:
              "Se algum <code>D[i][i]</code> ficasse negativo, existiria ciclo negativo passando por i, e as células " +
              "dos pares contaminados por esse ciclo deixariam de ser distâncias. Aqui a diagonal continua 0 — a " +
              "resposta vale para os 16 pares. O próximo passo mostra como é quando ela não continua.",
          });
        }
      ),
      G.svgStep(
        "Armadilha: ciclo negativo derruba a diagonal",
        "<p>Toda a leitura acima depende de uma hipótese que quase nunca é escrita: não há ciclo negativo. " +
          "Neste outro grafo, <code>1→2→3→1</code> soma <code>2 + 3 − 6 = −1</code>.</p>" +
          "<p>Floyd roda igual e não reclama de nada. Na rodada <code>k=2</code> a célula <code>D[3][3]</code> já cai para " +
          "<code>−1</code>, pelo passeio fechado <code>3→1→2→3</code>. No fim de <code>k=3</code> a diagonal inteira é " +
          "negativa — <code>−1, −1, −2</code> — e aquele <code>−2</code> é o mesmo ciclo percorrido <em>duas</em> voltas.</p>" +
          "<p>Aí está o teste inteiro, e ele custa n comparações: <code>D[i][i] &lt; 0</code> para algum i equivale a existir " +
          "ciclo negativo. Mas não estenda a conclusão: o estrago é <em>local</em>. Deixam de ser distância exatamente as " +
          "células (i,j) em que i alcança um ciclo negativo <b>e</b> esse ciclo alcança j — só aí dá para baixar o custo à " +
          "vontade dando mais voltas, e o mínimo não existe. Os pares que não encostam no ciclo continuam corretos: " +
          "acrescente a este grafo dois vértices 4 e 5 ligados só por <code>4→5</code> de peso 1 e a matriz final acusa o " +
          "ciclo (<code>D[1][1] = −1</code>) e, ao mesmo tempo, entrega <code>D[4][5] = 1</code> — a distância verdadeira, " +
          "porque nenhum passeio de 4 a 5 toca o ciclo. É a mesma fronteira do guia de Bellman-Ford: ciclo negativo " +
          "estraga quem ele alcança, não o grafo inteiro.</p>" +
          G.choice(
            "Terminada apenas a rodada k=1, a diagonal deste grafo ainda é <code>0, 0, 0</code> — e o ciclo negativo já está lá. O teste da diagonal falhou?",
            [
              {
                text: "Não: o teste vale para a matriz <b>final</b>, depois de k = n.",
                ok: true,
                why: "<p>O passeio <code>3→1→2→3</code> usa o vértice 2 no meio, então só pode aparecer a partir de k=2. " +
                  "Aplicado ao fim, o critério é exato nos dois sentidos: existe ciclo negativo se e somente se algum <code>D[i][i]</code> ficou negativo.</p>",
              },
              {
                text: "Sim: a diagonal só enxerga ciclo de dois arcos.",
                why: "<p>Ela enxerga passeio fechado de qualquer comprimento — desde que os intermediários necessários já estejam liberados. O ciclo daqui tem três arcos e aparece em k=2.</p>",
              },
              {
                text: "Não, e é por isso que dá para olhar a diagonal em qualquer rodada.",
                why: "<p>É o contrário: olhar cedo produz falso negativo, exatamente como nesta rodada k=1.</p>",
              },
            ],
            { tag: "Escolha e só então confira", kind: "warn" }
          ),
        VIEW,
        function (svg) {
          var negNodes = [
            { id: "1", x: 170, y: 300, title: "Vértice 1 — D[1][1] termina em −1: existe passeio fechado por 1 com soma negativa." },
            { id: "2", x: 380, y: 110, title: "Vértice 2 — intermediário do passeio 3→1→2→3, que é o que derruba D[3][3] em k=2." },
            { id: "3", x: 590, y: 300, title: "Vértice 3 — o primeiro a ter diagonal negativa (−1 em k=2, −2 em k=3)." },
          ];
          var negEdges = [
            { from: "1", to: "2", weight: 2, title: "1→2: peso 2." },
            { from: "2", to: "3", weight: 3, title: "2→3: peso 3." },
            { from: "3", to: "1", weight: -6, title: "3→1: peso −6. É ele que torna a volta completa negativa (2+3−6 = −1)." },
          ];
          G.drawShortest(svg, { nodes: negNodes, edges: negEdges }, {
            view: VIEW,
            directed: true,
            // sem focus: os três vértices formam o ciclo e todos entram no
            // argumento — não há o que escurecer.
            active: ["1", "2", "3"],
            activeEdges: [["1", "2"], ["2", "3"], ["3", "1"]],
          });
          G.svgLegend(svg, [
            { color: "var(--yellow)", label: "ciclo de soma −1: percorra de novo e fica −2" },
          ], { corner: "top-left" });
        }
      ),
      G.svgStep(
        "Reconstrução: guardar o intermediário",
        "<p>Além de D, mantenha <code>next[i][j]</code> (o sucessor de i no caminho até j). Quando a soma via k ganha, faça <code>next[i][j] ← next[i][k]</code>.</p>" +
          "<p>De 1 a 4: next[1][4]=2, next[2][4]=3, next[3][4]=4 → <code>1 → 2 → 3 → 4</code>, custo 3 — igual à célula (1,4). Sem essa tabela, D dá o custo e não dá a rota.</p>",
        VIEW,
        function (svg) {
          drawGraph(svg, {
            nodes: nodes.map(function (n) {
              var c = G.clone(n);
              if (n.id !== "4") c.note = "next[" + n.id + "][4]=" + (n.id === "1" ? "2" : n.id === "2" ? "3" : "4");
              return c;
            }),
            marked: ["1", "2", "3"],
            active: ["4"],
            activeEdges: [["1", "2"], ["2", "3"], ["3", "4"]],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Três laços <code>k, i, j</code> de 1 a n; o k mais externo é o conjunto de intermediários. Complexidade <code>O(n³)</code>, memória <code>O(n²)</code>.</p>",
        function (host) {
          G.checklist(host, [
            { text: "D⁽⁰⁾ = pesos dos arcos, ∞ onde não há arco, 0 na diagonal", cls: "ok" },
            { text: "para cada k, teste todos os pares (i,j) — inclusive os que já parecem prontos", cls: "ok" },
            { text: "só troque quando a soma via k for estritamente menor (empate não escreve)", cls: "ok" },
            { text: "vá até k = n, mesmo que uma rodada não mude nada", cls: "ok" },
            { text: "no fim, e só no fim, confira a diagonal: D[i][i] < 0 = ciclo negativo", cls: "ok" },
            { text: "a rota sai de next[·][·]; D dá só o custo", cls: "ok" },
          ], { title: "Checklist da matriz" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "dist(i,j,k) = min entre evitar k e passar por k; k é vértice, não comprimento.",
          });
          EX.Content.table(host, {
            headers: ["Erro comum", "Correção"],
            rows: [
              ["k = número de hops", "k = maior índice permitido como intermediário"],
              ["atualizar só a linha k", "cada k pode alterar qualquer par (i,j)"],
              ["parar quando uma rodada não muda", "o laço vai até k = n"],
              ["D[i][i] < 0 ignorado", "diagonal negativa = ciclo negativo"],
              ["n Dijkstra com peso negativo", "Floyd (ou n Bellman-Ford)"],
            ],
            activeRow: 0,
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-floyd-warshall",
    num: "FW",
    subject: "Grafos",
    section: "Caminhos mínimos e fluxos",
    title: "Floyd-Warshall",
    type: "conceitual",
    tags: ["floyd-warshall", "todos os pares", "programação dinâmica", "matriz"],
    hubDesc: "Recorrência dist(i,j,k), matrizes por k e reconstrução do caminho.",
    statement:
      "Entenda dist(i,j,k) como caminhos que só usam {1..k} de intermediários, leia a matriz a cada k e reconstrua o caminho — sem confundir k com número de saltos.",
    provenance: {
      kind: "conceito",
      sourceId: "floyd-warshall",
      label: "Caminho mínimo — Floyd-Warshall",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
