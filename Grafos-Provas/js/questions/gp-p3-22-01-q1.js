/*
 * gp-p3-22-01-q1.js — Kahn: ordenação topológica única (Prova 3 · 2022/1).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "B", x: 90, y: 210 },
    { id: "A", x: 240, y: 110 },
    { id: "E", x: 390, y: 210 },
    { id: "F", x: 540, y: 210 },
    { id: "C", x: 670, y: 110 },
    { id: "D", x: 670, y: 310 },
  ];

  var RAW_EDGES = [
    { from: "B", to: "A" },
    { from: "B", to: "E" },
    { from: "B", to: "F" },
    { from: "A", to: "E" },
    { from: "E", to: "F" },
    { from: "E", to: "D" },
    { from: "F", to: "C" },
    { from: "C", to: "D" },
  ];

  var ORDER = ["B", "A", "E", "F", "C", "D"];

  /*
   * Estado de Kahn depois de emitir os `k` primeiros vértices da ordem:
   * um arco só conta no grau de entrada enquanto a sua origem não saiu.
   * Função pura — recalcula do zero, então nenhum passo herda estado do outro.
   */
  function stateAfter(k) {
    var removed = {};
    var deg = {};
    var i;
    for (i = 0; i < k; i++) removed[ORDER[i]] = i + 1;
    NODES.forEach(function (n) { deg[n.id] = 0; });
    RAW_EDGES.forEach(function (e) {
      if (removed[e.from]) return;
      deg[e.to] += 1;
    });
    return { removed: removed, deg: deg };
  }

  /*
   * O arco também tem estado: enquanto a origem não saiu, ele PROÍBE algo e
   * conta 1 no grau de entrada do destino; depois que a origem sai, ele já foi
   * consumido e não conta mais nada. Reaproveitar um único texto para os dois
   * momentos faria o tooltip descrever um passo que não é o da tela.
   */
  function edgesAt(k) {
    var st = stateAfter(k);
    return RAW_EDGES.map(function (e) {
      var c = G.clone(e);
      if (st.removed[e.from]) {
        c.dashed = true;
        c.title = e.from + " → " + e.to + " · consumido: " + e.from +
          " já saiu (" + st.removed[e.from] + "º da ordem), então este arco não conta mais " +
          "no grau de entrada de " + e.to;
        return c;
      }
      c.title = e.from + " → " + e.to + " · pendente: " + e.to +
        " não pode sair antes de " + e.from + " · conta 1 no grau de entrada de " +
        e.to + ", que agora vale " + st.deg[e.to];
      return c;
    });
  }

  function nodesAt(k) {
    var st = stateAfter(k);
    return NODES.map(function (n) {
      var c = G.clone(n);
      if (st.removed[n.id]) {
        c.note = st.removed[n.id] + "º";
        c.title = n.id + " · já emitido, posição " + st.removed[n.id] + " da ordenação";
        return c;
      }
      c.note = "ent " + st.deg[n.id];
      c.title = n.id + " · grau de entrada agora " + st.deg[n.id] +
        (st.deg[n.id] === 0 ? " · pronto para entrar na fila" : " · ainda espera arco chegar");
      return c;
    });
  }

  function drawDag(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: nodesAt(opts.done || 0), edges: edgesAt(opts.done || 0) }, {
      view: VIEW,
      directed: true,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    if (opts.legend) {
      G.svgLegend(svg, [
        { label: "sai agora", color: "var(--yellow)" },
        { label: "já saiu", color: "var(--green)" },
        { label: "ainda espera", color: "var(--ink-dim)" },
      ], { x: 12, y: 16 });
    }
  }

  function removalStep(title, body, done, active, edges, changed) {
    return G.svgStep(
      title,
      body + G.changed(changed),
      VIEW,
      function (svg) {
        drawDag(svg, {
          done: done,
          active: [active],
          marked: ORDER.slice(0, done - 1),
          activeEdges: edges,
          focus: true,
          legend: done === 1,
        });
      }
    );
  }

  function build() {
    return [
      G.svgStep(
        "Conta o grau de entrada de cada vértice",
        "<p>Kahn não lê o desenho da esquerda para a direita: ele lê o <strong>grau de entrada</strong> " +
          "de cada vértice, isto é, quantos arcos <em>chegam</em> nele. Grau de entrada 0 significa " +
          "“nenhum pré-requisito pendente”, e só isso autoriza emitir o vértice.</p>" +
          "<p>Nos 8 arcos: A recebe de B; C recebe de F; D recebe de E e de C; E recebe de B e de A; " +
          "F recebe de B e de E. <span class='accent'>B não recebe nenhum</span>. " +
          "A pílula sob cada vértice guarda esse número e vai sendo atualizada a cada passo.</p>" +
          G.ask(
            "Some os seis graus de entrada anotados no desenho. Que número tem de sair, " +
              "e por que ele serve de conferência?",
            "<p>1 + 0 + 1 + 2 + 2 + 2 = <strong>8</strong> — exatamente o número de arcos. " +
              "Cada arco chega em um único vértice, então <code>Σ ent(v) = |E|</code>. " +
              "Se a sua soma não der 8, algum arco foi lido duas vezes ou nenhuma, " +
              "e o resto do método herda o erro.</p>",
            {
              tag: "Confira antes de avançar",
              hint: "<p>Pergunte quantas vezes cada arco é contado quando você percorre " +
                "a coluna dos graus de entrada.</p>",
            }
          ),
        VIEW,
        function (svg) { drawDag(svg, { active: ["B"] }); }
      ),
      G.domStep(
        "Fila inicial: quem não espera ninguém",
        "<p>A fila de Kahn guarda <em>todos</em> os vértices com grau de entrada 0 no momento. " +
          "O invariante é: quem está na fila pode ser emitido em qualquer ordem sem violar arco algum, " +
          "porque nenhum arco ainda pendente aponta para ele.</p>" +
          "<p>Aqui a fila nasce com um único elemento, então não há escolha a fazer.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Vértice", "Arcos que chegam", "Grau de entrada", "Na fila?"],
            rows: [
              ["A", "B→A", "1", "não"],
              ["B", "—", "0", "sim"],
              ["C", "F→C", "1", "não"],
              ["D", "E→D, C→D", "2", "não"],
              ["E", "B→E, A→E", "2", "não"],
              ["F", "B→F, E→F", "2", "não"],
            ],
            activeRow: 1,
          });
          G.queue(host, ["B"], { title: "Fila de Kahn (grau de entrada 0)" });
        }
      ),
      removalStep(
        "Emite B e apaga os arcos que saem dele",
        "<p>A regra de atualização é sempre a mesma: ao emitir <code>u</code>, todo arco " +
          "<code>u→v</code> deixa de existir e o grau de entrada de <code>v</code> cai 1. " +
          "Quem chega a 0 entra na fila. Arco consumido aparece <strong>tracejado</strong> " +
          "daqui para a frente.</p>" +
          "<p>B tem três arcos de saída — só eles importam agora, por isso o resto do grafo escurece.</p>" +
          G.choice(
            "B alimenta A, E e F. Depois de decrementar os três, quem entra na fila?",
            [
              {
                text: "só <code>A</code>",
                ok: true,
                why: "<p>A tinha grau de entrada 1 e o único arco que chegava nele era B→A. " +
                  "E e F tinham 2 e caem para 1: ainda esperam A→E e E→F.</p>",
              },
              {
                text: "<code>A</code>, <code>E</code> e <code>F</code>",
                why: "<p>Este é o erro de tratar “perdeu um arco” como “ficou livre”. " +
                  "Só entra na fila quem chega a <strong>zero</strong>, não quem apenas diminuiu.</p>",
              },
              {
                text: "<code>A</code> e <code>E</code>",
                why: "<p>E ainda tem o arco <code>A→E</code> pendente — e A nem foi emitido. " +
                  "Emitir E agora inverteria esse arco na saída.</p>",
              },
            ],
            { tag: "Decida antes de conferir" }
          ),
        1,
        "B",
        [["B", "A"], ["B", "E"], ["B", "F"]],
        [
          "ent(A): 1 → <strong>0</strong> — entra na fila",
          "ent(E): 2 → 1 — ainda falta A→E",
          "ent(F): 2 → 1 — ainda falta E→F",
        ]
      ),
      removalStep(
        "Emite A e libera E",
        "<p>A fila continua com um único candidato, A. Seu único arco de saída é A→E, " +
          "que era justamente o último pendente sobre E.</p>",
        2,
        "A",
        [["A", "E"]],
        ["ent(E): 1 → <strong>0</strong> — entra na fila"]
      ),
      removalStep(
        "Emite E e reduz dois vértices de uma vez",
        "<p>E tem dois arcos de saída, E→F e E→D. F chega a 0 e entra na fila; " +
          "D cai de 2 para 1 e continua esperando, porque ainda falta C→D.</p>" +
          G.ask(
            "Por que D não pode ser emitido agora, se já perdeu um dos arcos?",
            "<p>Porque grau de entrada 1 ≠ 0. Falta o arco <code>C→D</code>, e C nem saiu ainda. " +
              "Emitir D aqui colocaria D antes de C, invertendo esse arco.</p>",
            { tag: "Preveja" }
          ),
        3,
        "E",
        [["E", "F"], ["E", "D"]],
        [
          "ent(F): 1 → <strong>0</strong> — entra na fila",
          "ent(D): 2 → 1 — segue fora da fila",
        ]
      ),
      removalStep(
        "Emite F e libera C",
        "<p>F carrega um único arco, F→C. Com ele apagado, C fica sem pré-requisito e assume a fila.</p>",
        4,
        "F",
        [["F", "C"]],
        ["ent(C): 1 → <strong>0</strong> — entra na fila"]
      ),
      removalStep(
        "Emite C e zera D",
        "<p>C→D era o último arco pendente do grafo. Depois dele, D fica com grau de entrada 0 " +
          "e é o único vértice que sobra.</p>",
        5,
        "C",
        [["C", "D"]],
        ["ent(D): 1 → <strong>0</strong> — entra na fila"]
      ),
      G.svgStep(
        "Emite D e checa a terminação",
        "<p>D sai e a fila esvazia. O critério de parada de Kahn tem duas saídas: se a fila esvazia " +
          "com os <strong>n</strong> vértices emitidos, existe ordenação topológica; " +
          "se esvazia antes, o que sobrou tem grau de entrada ≥ 1 — isto é, há um <strong>ciclo</strong> " +
          "e o grafo não é DAG.</p>" +
          "<p>Emitimos 6 de 6. O grafo é acíclico e a ordenação existe.</p>",
        VIEW,
        function (svg) {
          drawDag(svg, { done: 6, active: ["D"], marked: ORDER.slice(0, 5) });
        }
      ),
      G.domStep(
        "Trace completo da fila",
        "<p>A tabela é o que a prova pede como “demonstração do método”: em cada iteração, o conteúdo " +
          "da fila, o vértice emitido e quais graus de entrada foram atualizados.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Passo", "Fila", "Emite", "Atualiza"],
            rows: [
              ["0", "{B}", "B", "A←0, E←1, F←1"],
              ["1", "{A}", "A", "E←0"],
              ["2", "{E}", "E", "F←0, D←1"],
              ["3", "{F}", "F", "C←0"],
              ["4", "{C}", "C", "D←0"],
              ["5", "{D}", "D", "—"],
            ],
          });
          G.visited(host, ["B", "A", "E", "F", "C", "D"], { title: "Saída na ordem de emissão" });
        }
      ),
      G.svgStep(
        "Verificação: nenhum arco aponta para trás",
        "<p>Numerando os vértices pela posição de saída (1º a 6º), a condição de ordenação topológica " +
          "é local e fácil de conferir: <strong>para todo arco u→v, pos(u) &lt; pos(v)</strong>.</p>" +
          "<p>B(1)→A(2), B(1)→E(3), B(1)→F(4), A(2)→E(3), E(3)→F(4), E(3)→D(6), F(4)→C(5), C(5)→D(6). " +
          "Todos crescentes: a ordem está correta.</p>",
        VIEW,
        function (svg) {
          drawDag(svg, { done: 6, marked: ORDER });
        }
      ),
      G.domStep(
        "Armadilha: ordenação topológica costuma não ser única",
        "<p>O erro caro nesta questão é generalizar. Kahn dá uma ordem única <em>só</em> quando a fila " +
          "nunca tem dois elementos ao mesmo tempo — cada empate na fila é uma bifurcação e multiplica " +
          "as respostas possíveis.</p>" +
          "<p>Aqui a coluna “Fila” do trace tem sempre um único vértice, então a ordem é única. " +
          "Numa prova com fila {C, D}, qualquer das duas escolhas seria aceita.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Dois erros previsíveis",
            html: "<ul>" +
              "<li>Esquecer de <strong>decrementar</strong> o grau de entrada dos sucessores ao emitir " +
              "um vértice — o trace trava e parece haver ciclo onde não há.</li>" +
              "<li>Ler a ordem no desenho (esquerda → direita) em vez de rodar o método. " +
              "O enunciado exige o passo a passo, não só o resultado.</li>" +
              "</ul>",
          });
          EX.Content.table(host, {
            headers: ["Situação da fila", "Consequência"],
            rows: [
              ["sempre 1 elemento", "ordenação topológica única"],
              ["algum passo com ≥ 2", "várias ordenações válidas"],
              ["esvazia com vértices sobrando", "há ciclo: não é DAG"],
            ],
            activeRow: 0,
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Kahn produz uma única ordenação topológica neste DAG.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<pre class='formula'>B, A, E, F, C, D</pre>" +
              "<p>Fila unitária em todos os passos, 6 vértices emitidos, nenhum arco para trás — " +
              "não há outra ordem compatível.</p>",
          });
          G.checklist(host, [
            { text: "Σ ent(v) = 8 = |E| antes de começar", cls: "ok" },
            { text: "6 de 6 vértices emitidos: a fila nunca secou cedo, logo não há ciclo", cls: "ok" },
            { text: "os 8 arcos têm pos(origem) &lt; pos(destino)", cls: "ok" },
            { text: "a fila teve 1 elemento em todos os passos: a ordenação é única", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Monte a coluna dos graus de entrada antes de qualquer coisa.</li>" +
              "<li>Emita um vértice de grau 0, apague seus arcos de saída e decremente os sucessores.</li>" +
              "<li>Registre a fila a cada iteração: é ela que responde “a ordem é única?”.</li>" +
              "<li>Confira no fim que todo arco u→v tem pos(u) &lt; pos(v).</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-22-01-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 3 · 2022/1",
    title: "Kahn: ordenação topológica única",
    type: "computacional",
    tags: ["kahn", "ordenação topológica", "dag"],
    hubDesc: "Aplicar Kahn passo a passo num DAG cuja fila nunca empata.",
    statement:
      "<p>Determine uma ordenação topológica para o grafo abaixo usando o método de Kahn " +
      "(é obrigatório demonstrar o método passo a passo).</p>" +
      "<p><strong>Dígrafo:</strong> vértices {A, B, C, D, E, F}. " +
      "Arcos: B→A, B→E, B→F, A→E, E→F, E→D, F→C, C→D.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-22-01-q1",
      label: "3ª avaliação 2022/1 · Q1",
      exam: "p3-22-01",
      item: "q1",
    },
    answers: { topo: "B, A, E, F, C, D" },
    parts: [{ label: "Resolução", build: build }],
  });
})();
