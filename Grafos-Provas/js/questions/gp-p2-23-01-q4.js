/*
 * gp-p2-23-01-q4.js — Kahn lexicográfico em G4 (A–F).
 *
 * Roteiro: conta indegree, enuncia a regra, e emite UM vértice por passo — a
 * pílula de cada vértice mostra o indegree corrente (ou a posição na saída).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "A", x: 200, y: 70, title: "A — indegree inicial 1 (só B→A); ao sair, libera E. A pílula mostra o indegree corrente" },
    { id: "B", x: 400, y: 70, title: "B — indegree inicial 0: única fonte do DAG, obrigatoriamente o primeiro" },
    { id: "E", x: 200, y: 210, title: "E — indegree inicial 2 (B→E e A→E); só zera depois que B e A saírem" },
    { id: "F", x: 400, y: 210, title: "F — indegree inicial 2 (B→F e E→F); depende de E" },
    { id: "C", x: 580, y: 210, title: "C — indegree inicial 1 (só F→C)" },
    { id: "D", x: 400, y: 360, title: "D — indegree inicial 2 (E→D e C→D): único sumidouro, obrigatoriamente o último" },
  ];

  var EDGES = [
    { from: "B", to: "A", directed: true, title: "B→A: A só pode sair depois de B" },
    { from: "B", to: "E", directed: true, title: "B→E: uma das duas dependências de E" },
    { from: "B", to: "F", directed: true, title: "B→F: uma das duas dependências de F" },
    { from: "A", to: "E", directed: true, title: "A→E (para BAIXO no desenho): é A que precede E, não o contrário" },
    { from: "E", to: "F", directed: true, title: "E→F: a segunda dependência de F" },
    { from: "E", to: "D", directed: true, title: "E→D: uma das duas dependências de D" },
    { from: "F", to: "C", directed: true, title: "F→C: única dependência de C" },
    { from: "C", to: "D", directed: true, title: "C→D: é ela que segura D até o fim" },
  ];

  var IN0 = { A: 1, B: 0, C: 1, D: 2, E: 2, F: 2 };
  var IN1 = { A: 0, B: 0, C: 1, D: 2, E: 1, F: 1 };
  var IN2 = { A: 0, B: 0, C: 1, D: 2, E: 0, F: 1 };
  var IN3 = { A: 0, B: 0, C: 1, D: 1, E: 0, F: 0 };
  var IN4 = { A: 0, B: 0, C: 0, D: 1, E: 0, F: 0 };
  var IN5 = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };

  /* didatica.js (infra) é opcional: degrada para string vazia se ausente. */
  function ask(q, a, opts) {
    return typeof G.ask === "function" ? G.ask(q, a, opts) : "";
  }
  function choice(q, alts, opts) {
    return typeof G.choice === "function" ? G.choice(q, alts, opts) : "";
  }
  function changed(items) {
    return typeof G.changed === "function" ? G.changed(items) : "";
  }
  function checklist(host, items, opts) {
    if (typeof G.checklist === "function") G.checklist(host, items, opts);
  }
  function legend(svg, items, corner) {
    if (typeof G.svgLegend === "function") G.svgLegend(svg, items, { corner: corner || "top-left" });
  }

  function state(emitted, indeg) {
    var order = {};
    emitted.forEach(function (v, i) { order[v] = "ordem " + (i + 1); });
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.note = order[n.id] != null ? order[n.id] : "in=" + indeg[n.id];
      return c;
    });
  }

  /*
   * `keep` entra no foco junto com os emitidos e os alvos dos arcos do passo:
   * sem ele o `focus` derivado escurece o vértice que o próprio texto comenta
   * (o D no passo em que ele ainda está com in = 1).
   */
  function emitStep(title, body, emitted, indeg, freed, out, delta, keep) {
    return G.svgStep(title, body + changed(delta), VIEW, function (svg) {
      var fn = null;
      if (out) {
        var set = {};
        emitted.forEach(function (id) { set[id] = true; });
        (freed || []).forEach(function (id) { set[id] = true; });
        out.forEach(function (p) { set[p[0]] = true; set[p[1]] = true; });
        (keep || []).forEach(function (id) { set[id] = true; });
        fn = Object.keys(set);
      }
      G.draw(svg, { nodes: state(emitted, indeg), edges: EDGES }, {
        view: VIEW,
        directed: true,
        marked: emitted,
        active: freed,
        activeEdges: out,
        focusNodes: fn,
        /* Δ nos vértices cujo indegree caiu neste passo — mesma lista da faixa. */
        delta: { nodes: (out || []).map(function (e) { return e[1]; }) },
      });
    });
  }

  function build() {
    return [
      G.svgStep(
        "Primeiro trabalho: contar as setas que chegam",
        "<p>Kahn não olha para o desenho, olha para um número por vértice: o <strong>indegree</strong>, " +
          "quantos arcos entram nele. A pílula abaixo de cada círculo mostra esse número.</p>" +
          "<p>Cuidado com a leitura do diagrama: A fica <em>acima</em> de E e a seta desce, ou seja " +
          "<span class='accent'>A→E</span>. Quem lê E→A troca os indegrees de A e E e erra a ordem inteira. " +
          "B é o único com in = 0; D é o único sem saída.</p>" +
          choice("Se alguém lesse essa seta como <code>E→A</code>, o que aconteceria?",
            [
              { text: "A saída viraria <strong>B, E, A, F, C, D</strong> — e o desempate lexicográfico, " +
                  "que aqui nunca é usado, passaria a ser necessário", ok: true,
                why: "<p>com E→A, E fica com in = 1 (só B→E) e A com in = 2 (B→A e E→A). Depois de emitir " +
                  "B e E, o conjunto pronto seria {A, F} — dois candidatos ao mesmo tempo, e só então a " +
                  "regra “menor rótulo” entraria em ação. Uma seta invertida muda o traço inteiro.</p>" },
              { text: "Nada: A e E ficam trocados no papel, mas a saída é a mesma",
                why: "<p>a saída muda de <code>B, A, E, …</code> para <code>B, E, A, …</code>. Indegree não " +
                  "é simétrico: inverter a seta transfere a dependência de um vértice para o outro.</p>" },
              { text: "O grafo deixaria de ser um DAG e Kahn acusaria ciclo",
                why: "<p>não: com E→A ainda existe ordenação topológica (B, E, A, F, C, D), logo continua " +
                  "acíclico. Kahn só acusa ciclo quando o conjunto pronto esvazia antes de emitir |V| " +
                  "vértices.</p>" },
            ], { tag: "Decida antes de contar" }),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: state([], IN0), edges: EDGES }, {
            view: VIEW, directed: true, active: ["B"],
          });
        }
      ),
      G.domStep(
        "A regra e o papel do desempate lexicográfico",
        "<p>O algoritmo é um laço curto: mantenha o conjunto <em>pronto</em> = {v : indegree(v) = 0}; " +
          "retire um vértice dele, emita-o e decremente o indegree de cada sucessor; quem chegar a zero " +
          "entra no pronto. Repita até esvaziar.</p>" +
          "<p>O enunciado manda desempatar por ordem lexicográfica <em>quando necessário</em>. Neste DAG " +
          "nunca é: o conjunto pronto tem sempre exatamente um vértice, então a ordem é única e a regra de " +
          "desempate nunca chega a ser exercida — mas vale dizer isso na folha.</p>" +
          ask("Olhando só a coluna de indegrees, dá para saber quem sai primeiro e quem sai por último?",
              "<p>Sim. Indegree 0 só B ⇒ B é o primeiro. Outdegree 0 só D ⇒ D é o último. Os quatro do " +
              "meio é que exigem rodar o algoritmo.</p>",
              { hint: "<p>Um vértice sem nada entrando não espera ninguém; um vértice sem nada saindo não " +
                "libera ninguém.</p>" }),
        function (host) {
          EX.Content.table(host, {
            headers: ["vértice", "indegree inicial", "vem de"],
            rows: [
              [{ html: "<b>B</b>" }, { html: "<b>0</b>" }, "—"],
              ["A", 1, "B"],
              ["C", 1, "F"],
              ["D", 2, "E, C"],
              ["E", 2, "B, A"],
              ["F", 2, "B, E"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: ordenar por nome em vez de por dependência",
            html: "“Ordem lexicográfica” vale <strong>só entre os vértices prontos</strong>, nunca entre " +
              "todos. Responder A, B, C, D, E, F é o erro clássico: A não pode preceder B, porque B→A. " +
              "Se em algum momento o conjunto pronto ficar vazio antes de todos saírem, o grafo tem ciclo " +
              "e não existe ordenação topológica — é assim que Kahn detecta ciclo.",
          });
          G.legend(host, [
            { color: "var(--green)", label: "já emitido" },
            { color: "var(--yellow)", label: "zerou agora: entra no pronto" },
          ], { title: "Cores dos diagramas" });
        }
      ),
      emitStep(
        "Emite B — três decrementos de uma vez",
        "<p>Pronto = {B}, sem alternativa. Ao sair B, seus três sucessores perdem uma entrada: A vai de 1 a " +
          "<strong>0</strong>, E de 2 a 1, F de 2 a 1.</p>" +
          "<p>Só A zera. E e F ainda têm uma dependência pendente cada (A→E e E→F), então continuam " +
          "bloqueados. Saída parcial: B.</p>",
        ["B"], IN1, ["A"], [["B", "A"], ["B", "E"], ["B", "F"]],
        ["in(A): 1 → <strong>0</strong> (entra no pronto)",
         "in(E): 2 → 1", "in(F): 2 → 1", "saída: B"]
      ),
      emitStep(
        "Emite A — E finalmente zera",
        "<p>Pronto = {A}. O único arco que sai de A é A→E, e ele derruba o indegree de E de 1 para " +
          "<strong>0</strong>. Era a segunda e última dependência de E.</p>" +
          "<p>Saída parcial: B, A. Repare que E precisou dos dois predecessores (B e A) antes de ficar " +
          "disponível — é essa espera que a ordem topológica está codificando.</p>",
        ["B", "A"], IN2, ["E"], [["A", "E"]],
        ["in(E): 1 → <strong>0</strong> (entra no pronto)", "saída: B, A"]
      ),
      emitStep(
        "Emite E — libera F, mas não D",
        "<p>Pronto = {E}. Saem dois arcos: E→F leva F de 1 a <strong>0</strong>, e E→D leva D de 2 a 1.</p>" +
          "<p>D não entra no pronto: ainda falta C→D. É exatamente por isso que D, mesmo sendo alcançado " +
          "cedo, só pode sair no fim. Saída parcial: B, A, E.</p>" +
          ask("E derruba o indegree de F e de D. Por que só F entra no conjunto pronto?",
              "<p>F tinha in = 1 (só faltava E→F) e chega a 0. D tinha in = 2 e cai para 1: o arco C→D " +
              "continua pendente. Zerar é o critério — decrementar não basta.</p>"),
        ["B", "A", "E"], IN3, ["F"], [["E", "F"], ["E", "D"]],
        ["in(F): 1 → <strong>0</strong> (entra no pronto)",
         "in(D): 2 → 1 (ainda bloqueado)", "saída: B, A, E"]
      ),
      emitStep(
        "Emite F — desbloqueia C",
        "<p>Pronto = {F}. O arco F→C zera o indegree de C. Saída parcial: B, A, E, F.</p>" +
          "<p>Neste ponto D ainda está com in = 1: a cadeia F→C→D é o caminho mais longo até o sumidouro e " +
          "define o final da ordem.</p>",
        ["B", "A", "E", "F"], IN4, ["C"], [["F", "C"]],
        ["in(C): 1 → <strong>0</strong> (entra no pronto)", "saída: B, A, E, F"],
        ["D"]
      ),
      emitStep(
        "Emite C — cai a última dependência de D",
        "<p>Pronto = {C}. O arco C→D leva D de 1 para <strong>0</strong>. Saída parcial: B, A, E, F, C.</p>" +
          "<p>Confirma-se o que já se sabia pela estrutura: D é o único sumidouro e sai por último.</p>",
        ["B", "A", "E", "F", "C"], IN5, ["D"], [["C", "D"]],
        ["in(D): 1 → <strong>0</strong> (entra no pronto)", "saída: B, A, E, F, C"]
      ),
      emitStep(
        "Emite D — saída completa: B, A, E, F, C, D",
        "<p>Pronto = {D}, e depois dele o conjunto fica vazio com todos os vértices emitidos. Esse é o " +
          "critério de sucesso de Kahn: |saída| = |V| = 6, logo G4 é acíclico e a ordenação topológica é " +
          "<strong>B, A, E, F, C, D</strong>.</p>" +
          "<p>Todo arco do desenho vai de um vértice mais cedo para um mais tarde na sequência — " +
          "a verificação final de qualquer ordenação topológica.</p>",
        ["B", "A", "E", "F", "C", "D"], IN5, null, null
      ),
      G.domStep(
        "Trace completo e verificação arco a arco",
        "<p>À esquerda, o que o algoritmo fez; à direita, a checagem que o corretor faz: para cada arco " +
          "u→v, a posição de u tem que ser menor que a de v.</p>",
        function (host) {
          G.visited(host, ["B", "A", "E", "F", "C", "D"], { title: "Saída, na ordem" });
          EX.Content.table(host, {
            headers: ["extraído", "decrementa", "pronto depois", "por quê"],
            rows: [
              ["B", "A, E, F", "{A}", "só A zera; E e F guardam 1 dependência"],
              ["A", "E", "{E}", "era a 2ª entrada de E"],
              ["E", "F, D", "{F}", "F zera; D cai para 1"],
              ["F", "C", "{C}", "única entrada de C"],
              ["C", "D", "{D}", "última entrada de D"],
              ["D", "—", "∅", "fim: 6 de 6 emitidos ⇒ acíclico"],
            ],
          });
          EX.Content.table(host, {
            headers: ["arco", "posições", "ok?"],
            rows: [
              ["B→A", "1 < 2", "sim"],
              ["B→E", "1 < 3", "sim"],
              ["B→F", "1 < 4", "sim"],
              ["A→E", "2 < 3", "sim"],
              ["E→F", "3 < 4", "sim"],
              ["E→D", "3 < 6", "sim"],
              ["F→C", "4 < 5", "sim"],
              ["C→D", "5 < 6", "sim"],
            ],
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Ordenação topológica de G4 pelo método de Kahn.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "<strong>B, A, E, F, C, D</strong> — e ela é a única ordenação topológica de G4, porque " +
              "o conjunto de vértices prontos teve sempre um só elemento (o desempate lexicográfico nunca " +
              "precisou ser aplicado).",
          });
          checklist(host, [
            { text: "|saída| = |V| = 6: nenhum vértice ficou preso, logo G4 é acíclico", cls: "ok" },
            { text: "os 8 arcos apontam para a frente na sequência", cls: "ok" },
            { text: "B (única fonte) abre e D (único sumidouro) fecha", cls: "ok" },
            { text: "o conjunto pronto nunca teve dois vértices: a ordem é única", cls: "ok" },
            { text: "a seta entre A e E foi lida como A→E, não E→A", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Escreva a coluna de indegrees antes de qualquer coisa; ela é o estado do algoritmo.</li>" +
              "<li>Comece pelos vértices com in = 0; se não houver nenhum, o grafo tem ciclo.</li>" +
              "<li>A cada extração, risque as setas que saem e atualize os números — não recomece a contagem.</li>" +
              "<li>Confira no fim: |saída| = |V| e todo arco aponta para a direita na sequência.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-23-01-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 2 · 2023/1",
    title: "Kahn em G4 (A–F)",
    type: "computacional",
    tags: ["kahn", "ordenacao-topologica"],
    hubDesc: "Fila de indegree 0 no DAG A–F, com A→E para baixo.",
    statement:
      "<p>Calcule (passo a passo) uma ordenação topológica para G4 pelo método de Kahn (usar ordem lexicográfica, quando necessário).</p>" +
      "<p>Vértices A–F. Arcos: B→A, B→E, B→F, A→E, E→F, E→D, F→C, C→D.</p>" +
      "<p>Visual: A acima de E, seta A→E para baixo (não E→A). B é a única fonte; D o único sumidouro.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-23-01-q4",
      label: "2ª avaliação 2023/1 · Q4",
      exam: "p2-23-01",
      item: "q4",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
