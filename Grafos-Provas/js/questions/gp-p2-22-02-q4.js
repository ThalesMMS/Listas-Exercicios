/*
 * gp-p2-22-02-q4.js — Kahn lexicográfico em G4 (rótulos Word).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [780, 430];

  var NODES = [
    { id: "1", x: 90, y: 215 },
    { id: "2", x: 270, y: 80 },
    { id: "3", x: 270, y: 350 },
    { id: "4", x: 450, y: 215 },
    { id: "5", x: 660, y: 80 },
    { id: "6", x: 660, y: 350 },
  ];

  var IDS = ["1", "2", "3", "4", "5", "6"];

  var EDGES = [
    { from: "1", to: "2", directed: true },
    { from: "1", to: "3", directed: true },
    { from: "2", to: "4", directed: true },
    { from: "2", to: "5", directed: true },
    { from: "3", to: "4", directed: true },
    { from: "3", to: "6", directed: true },
    { from: "4", to: "5", directed: true },
    { from: "4", to: "6", directed: true },
  ];

  /*
   * Estado depois de k extrações: grau de entrada de quem ainda está no grafo.
   * Ausente do mapa = já saiu. STATES[0] é a contagem inicial.
   */
  var STATES = [
    { indeg: { "1": 0, "2": 1, "3": 1, "4": 2, "5": 2, "6": 2 }, ready: ["1"] },
    { indeg: { "2": 0, "3": 0, "4": 2, "5": 2, "6": 2 }, ready: ["2", "3"] },
    { indeg: { "3": 0, "4": 1, "5": 1, "6": 2 }, ready: ["3"] },
    { indeg: { "4": 0, "5": 1, "6": 1 }, ready: ["4"] },
    { indeg: { "5": 0, "6": 0 }, ready: ["5", "6"] },
    { indeg: { "6": 0 }, ready: ["6"] },
    { indeg: {}, ready: [] },
  ];

  var OUT = ["1", "2", "3", "4", "5", "6"];

  function taken(k) {
    return OUT.slice(0, k);
  }

  /*
   * node.note carrega o grau de entrada corrente (a única coisa que Kahn
   * precisa saber); node.title explica o que esse número significa.
   */
  function nodesAt(k) {
    var st = STATES[k];
    var done = taken(k);
    return NODES.map(function (n) {
      var c = G.clone(n);
      var pos = done.indexOf(n.id);
      if (pos >= 0) {
        c.note = "saída " + (pos + 1);
        c.title = "vértice " + n.id + " · já emitido na posição " + (pos + 1) + " da ordenação";
        return c;
      }
      var g = st.indeg[n.id];
      c.note = "ge " + g;
      c.title = "vértice " + n.id + " · grau de entrada " + g +
        (g === 0
          ? " · pronto: nenhuma dependência restante"
          : " · ainda depende de " + g + " vértice(s) não emitido(s)");
      return c;
    });
  }

  function edgesFrom(id) {
    return EDGES.filter(function (e) { return e.from === id; })
      .map(function (e) { return [e.from, e.to]; });
  }

  function targetsOf(id) {
    return EDGES.filter(function (e) { return e.from === id; })
      .map(function (e) { return e.to; });
  }

  function extractStep(k, title, body) {
    var v = OUT[k];
    return G.svgStep(title, body, VIEW, function (svg) {
      G.draw(svg, { nodes: nodesAt(k + 1), edges: EDGES }, {
        view: VIEW, directed: true, focus: true,
        marked: taken(k + 1),
        active: targetsOf(v),
        activeEdges: edgesFrom(v),
      });
    });
  }

  function build() {
    return [
      G.svgStep(
        "Contar o grau de entrada de cada vértice",
        "<p>Kahn não olha para os arcos que saem: olha para quantos arcos <em>chegam</em>. O grau de " +
          "entrada (ge, na pílula abaixo de cada círculo) conta quantas dependências ainda faltam " +
          "cumprir antes de o vértice poder ser emitido.</p>" +
          "<p>Dos oito arcos, ninguém aponta para 1: ge(1) = 0, e ele é a única fonte. " +
          "ge(2) = ge(3) = 1; ge(4) = ge(5) = ge(6) = 2. Soma dos graus de entrada = 8 = número de arcos, " +
          "conferido.</p>" +
          "<p>Hipótese de leitura da figura: os dígitos 1–6 não estão no desenho extraído dos círculos; " +
          "são caixas de texto do Word sobrepostas no PDF, conferidas no render da página.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodesAt(0), edges: EDGES }, {
            view: VIEW, directed: true, active: ["1"],
          });
        }
      ),
      G.domStep(
        "A regra: menor rótulo entre os de grau zero",
        "<p>O laço de Kahn é sempre o mesmo: pegue um vértice com ge = 0, emita-o, apague seus arcos de " +
          "saída e decremente o ge dos sucessores. Quando mais de um vértice está pronto, a escolha é " +
          "livre — e é por isso que a ordenação topológica não é única.</p>" +
          "<p>O enunciado tira essa liberdade: entre os prontos, sai sempre o de <strong>menor " +
          "rótulo</strong>. Sem essa regra a resposta não seria única e não daria para corrigir.</p>" +
          G.ask(
            "Por que 1 é <em>obrigatoriamente</em> o primeiro, e não apenas uma escolha conveniente?",
            "<p>Porque todo outro vértice tem ge ≥ 1: existe alguém que precisa vir antes dele, e " +
              "antes da primeira posição não há lugar. Em geral, os candidatos a primeiro são " +
              "exatamente as <strong>fontes</strong> do grafo — aqui só existe uma, então nem o " +
              "desempate lexicográfico é acionado nesta rodada.</p>",
            {
              tag: "Preveja",
              hint: "<p>Suponha que 4 fosse o primeiro. Que arco do enunciado isso violaria?</p>",
              reveal: "Conferir",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["vértice", "arcos que chegam", "ge inicial", "pronto?"],
            rows: [
              ["1", "—", "0", "sim (única fonte)"],
              ["2", "1→2", "1", "não"],
              ["3", "1→3", "1", "não"],
              ["4", "2→4, 3→4", "2", "não"],
              ["5", "2→5, 4→5", "2", "não"],
              ["6", "3→6, 4→6", "2", "não"],
            ],
            activeRow: 0,
          });
          G.queue(host, ["1"], { title: "Conjunto pronto (ge = 0)", active: 0 });
        }
      ),
      extractStep(
        0,
        "Emite 1: dois sucessores zeram de uma vez",
        "<p>1 sai na posição 1. Apagando 1→2 e 1→3, os graus de entrada de 2 e 3 caem de 1 para 0: os " +
          "dois entram no conjunto pronto ao mesmo tempo. É aqui que o desempate começa a valer.</p>"
      ),
      extractStep(
        1,
        "Emite 2 antes de 3: decrementar não é liberar",
        "<p>Entre 2 e 3 sai 2, por ser o menor rótulo. Seus arcos 2→4 e 2→5 derrubam ge(4) de 2 para " +
          "1 e ge(5) de 2 para 1.</p>" +
          G.choice(
            "Depois de emitir 2, qual é o conjunto pronto?",
            [
              {
                text: "{3}",
                ok: true,
                why: "<p>Só 3 tem ge = 0. 4 e 5 baixaram para 1, e 1 ainda é uma dependência " +
                  "pendente.</p>",
              },
              {
                text: "{3, 4, 5}",
                why: "<p>É o erro de tratar “o ge caiu” como “o vértice liberou”. Emitir 4 agora " +
                  "colocaria 4 antes de 3, violando o arco 3→4 — a sequência deixaria de ser " +
                  "topológica.</p>",
              },
              {
                text: "{4, 5}",
                why: "<p>Além de liberar cedo demais, esta esquece 3: ele ficou pronto no passo " +
                  "anterior e continua pronto — sair da fila só acontece quando o vértice é " +
                  "<em>emitido</em>.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ) +
          "<p>Confundir “o ge caiu” com “o vértice liberou” é o erro mais comum aqui: 1 não é 0, e " +
          "cada um dos dois ainda depende de um vértice não emitido — 4 espera 3, e 5 espera 4.</p>"
      ),
      extractStep(
        2,
        "Emite 3: agora 4 finalmente zera",
        "<p>3 era o segundo predecessor de 4. Com 3→4 apagado, ge(4) vai a 0 e 4 entra no conjunto " +
          "pronto; 3→6 leva ge(6) de 2 para 1. O conjunto pronto é {4}, sem escolha a fazer.</p>"
      ),
      extractStep(
        3,
        "Emite 4: 5 e 6 liberam juntos",
        "<p>4 zera os dois que faltavam: 4→5 leva ge(5) a 0 e 4→6 leva ge(6) a 0. O conjunto pronto " +
          "volta a ter dois candidatos, {5, 6}, e o desempate lexicográfico decide de novo.</p>"
      ),
      G.svgStep(
        "Emite 5 e depois 6: o grafo esvazia",
        "<p>5 &lt; 6, então 5 sai em quinto e 6 em sexto. Emitimos os 6 vértices, o que confirma que G4 " +
          "é acíclico: se restasse algum vértice com ge &gt; 0 e o conjunto pronto ficasse vazio, o " +
          "grafo teria um ciclo e não admitiria ordenação topológica.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodesAt(6), edges: EDGES }, {
            view: VIEW, directed: true, marked: IDS,
          });
        }
      ),
      G.domStep(
        "Trace completo do laço",
        "<p>Uma linha por extração: quem saiu, quem ficou pronto depois e por quê.</p>" +
          G.ask(
            "A coluna “escolha” tem exatamente dois empates. Quantas ordenações topológicas G4 admite " +
              "no total?",
            "<p><strong>Quatro.</strong> Os únicos momentos de liberdade são {2,3} e {5,6}, e as duas " +
              "decisões são independentes: 2 × 2 = 4. São elas 1-2-3-4-5-6, 1-2-3-4-6-5, 1-3-2-4-5-6 " +
              "e 1-3-2-4-6-5. O desempate lexicográfico do enunciado seleciona a primeira.</p>",
            {
              tag: "Preveja",
              hint: "<p>Cada linha com dois vértices prontos é uma escolha binária; multiplique.</p>",
              reveal: "Conferir a contagem",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["passo", "emitido", "ge que caem", "pronto depois", "escolha"],
            rows: [
              ["1", "1", "2 → 0, 3 → 0", "{2, 3}", "única fonte"],
              ["2", "2", "4 → 1, 5 → 1", "{3}", "lex: 2 < 3"],
              ["3", "3", "4 → 0, 6 → 1", "{4}", "sem alternativa"],
              ["4", "4", "5 → 0, 6 → 0", "{5, 6}", "sem alternativa"],
              ["5", "5", "—", "{6}", "lex: 5 < 6"],
              ["6", "6", "—", "∅", "fim"],
            ],
          });
          G.visited(host, IDS, { title: "Ordem emitida" });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: tratar a ordenação como única",
            html: "Sem a regra lexicográfica, 1, 3, 2, 4, 6, 5 também seria uma resposta válida — os " +
              "arcos são todos respeitados. Se a prova não fixar o desempate, diga qual critério você " +
              "usou. E cuidado com a direção: o vértice emitido é o de grau de <em>entrada</em> zero, " +
              "não o de saída zero (esse dá a ordem invertida).",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Ordenação topológica de Kahn com desempate lexicográfico em G4: 1, 2, 3, 4, 5, 6.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<strong>1, 2, 3, 4, 5, 6</strong>. Hipótese declarada: os rótulos 1–6 vêm das caixas " +
              "de texto do Word sobrepostas no PDF, não da figura extraída dos círculos.",
          });
          G.checklist(host, [
            { text: "os 6 vértices saíram: nenhum sobrou com ge > 0 (confirma que G4 é acíclico)", cls: "ok" },
            { text: "soma dos ge iniciais = 0+1+1+2+2+2 = 8 = número de arcos", cls: "ok" },
            { text: "cada um dos 8 arcos u→v tem u antes de v na sequência entregue", cls: "ok" },
            { text: "nos dois empates ({2,3} e {5,6}) saiu o menor rótulo, como o enunciado exige", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Monte a coluna de graus de entrada, marque os zeros, e a cada extração só decremente " +
              "os sucessores diretos. Confira no fim: soma dos ge iniciais = número de arcos, e todo " +
              "arco u→v tem u antes de v na sequência entregue.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-22-02-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 2 · 2022/2",
    title: "Kahn lexicográfico em G4",
    type: "computacional",
    tags: ["kahn", "ordenacao-topologica", "desempate"],
    hubDesc: "Fila de indegree 0 com desempate lex; rótulos 1–6 conferidos no Word.",
    statement:
      "<p>Calcule (passo a passo) uma ordenação topológica para G4 pelo método de Kahn (usar ordem lexicográfica, quando necessário).</p>" +
      "<p>DAG. Arcos: 1→2, 1→3, 2→4, 2→5, 3→4, 3→6, 4→5, 4→6.</p>" +
      "<p>Hipótese explícita: os dígitos 1–6 não estão na figura extraída dos círculos; são rótulos do Word sobrepostos no PDF. Layout conferido no render: 2 e 5 no topo, 1 e 4 no meio, 3 e 6 embaixo; 1 à esquerda.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-22-02-q4",
      label: "2ª avaliação 2022/2 · Q4",
      exam: "p2-22-02",
      item: "q4",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
