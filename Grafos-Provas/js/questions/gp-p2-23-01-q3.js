/*
 * gp-p2-23-01-q3.js — Fluxo máximo em G3 (mesma rede de 2022/1 Q3).
 *
 * Roteiro: capacidades → regra do caminho aumentante → um aumentante por passo
 * (com focus) → residual travada → corte mínimo → conferência max-flow/min-cut.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "s", x: 80, y: 200, role: "source", title: "s — fonte: só produz fluxo; a soma do que sai dela é o valor do fluxo" },
    { id: "1", x: 260, y: 90, title: "1 — recebe de s (16) e de 3 (4); única saída é 1→2 (12)" },
    { id: "3", x: 260, y: 310, title: "3 — recebe de s (13) e de 2 (9); sai por 3→1 (4) e 3→4 (14)" },
    { id: "2", x: 480, y: 90, title: "2 — recebe de 1 (12) e de 4 (7); sai por 2→3 (9) e 2→t (20)" },
    { id: "4", x: 480, y: 310, title: "4 — recebe de 3 (14); sai por 4→2 (7) e 4→t (4)" },
    { id: "t", x: 680, y: 200, role: "sink", title: "t — sumidouro: só consome; a soma do que entra nele é o valor do fluxo" },
  ];

  /*
   * Dois jogos de tooltip: `title` descreve o arco COMO ELE ESTÁ no passo inicial
   * (só capacidade e topologia) e `done` descreve o desfecho. Reaproveitar o
   * texto do desfecho no primeiro passo entregaria a resposta antes da pergunta.
   * `done` fala só de fluxo e saturação: quem entra no corte é assunto do passo do
   * corte, senão o tooltip responde sozinho a pergunta que o passo está fazendo.
   */
  var CAP = [
    { from: "s", to: "1", capacity: 16, id: "s1",
      title: "s→1: capacidade 16. O rótulo é fluxo/capacidade — capacidade é teto, não é o que passa",
      done: "s→1: capacidade 16, fluxo final 12. Nunca se enche: 1 só escoa por 1→2 (12)" },
    { from: "s", to: "3", capacity: 13, id: "s3",
      title: "s→3: capacidade 13, o outro arco de saída da fonte",
      done: "s→3: capacidade 13, fluxo final 11; sobra folga 2" },
    { from: "1", to: "2", capacity: 12, id: "12",
      title: "1→2: capacidade 12 — única saída de 1",
      done: "1→2: satura em 12 — foi o gargalo do 1º aumentante e não sobrou folga nenhuma" },
    { from: "2", to: "3", capacity: 9, id: "23",
      title: "2→3: capacidade 9 — leva fluxo do lado de t de volta para o lado de s",
      done: "2→3: fluxo final 0 — nunca foi preciso devolver fluxo do lado de t para o lado de s" },
    { from: "2", to: "t", capacity: 20, id: "2t",
      title: "2→t: capacidade 20, a maior da rede",
      done: "2→t: capacidade 20, fluxo final 19; sobra folga 1, então nunca é o gargalo" },
    { from: "3", to: "1", capacity: 4, id: "31",
      title: "3→1: capacidade 4 — sobe de volta para 1",
      done: "3→1: fluxo final 0. Tem folga 4 na residual, mas de 1 não se sai mais: 1→2 está saturado" },
    { from: "3", to: "4", capacity: 14, id: "34",
      title: "3→4: capacidade 14",
      done: "3→4: capacidade 14, fluxo final 11; sobra folga 3" },
    { from: "4", to: "2", capacity: 7, id: "42",
      title: "4→2: capacidade 7 — a ponte da linha de baixo para a de cima",
      done: "4→2: satura em 7 — o desvio que salva o 3º aumentante" },
    { from: "4", to: "t", capacity: 4, id: "4t",
      title: "4→t: capacidade 4, a menor entrada de t",
      done: "4→t: satura em 4 já no 2º aumentante; é a menor entrada de t" },
  ];

  var F0 = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  var F1 = [12, 0, 12, 0, 12, 0, 0, 0, 0];
  var F2 = [12, 4, 12, 0, 12, 0, 4, 0, 4];
  var F3 = [12, 11, 12, 0, 19, 0, 11, 7, 4];

  var S_SIDE = ["s", "1", "3", "4"];

  /* didatica.js (infra) é opcional: degrada para string vazia se ausente. */
  function ask(q, a, opts) {
    return typeof G.ask === "function" ? G.ask(q, a, opts) : "";
  }
  function choice(q, alts, opts) {
    return typeof G.choice === "function" ? G.choice(q, alts, opts) : "";
  }
  function checklist(host, items, opts) {
    if (typeof G.checklist === "function") G.checklist(host, items, opts);
  }
  function legend(svg, items, corner) {
    if (typeof G.svgLegend === "function") G.svgLegend(svg, items, { corner: corner || "top-left" });
  }

  function withFlow(f, done) {
    return CAP.map(function (e, i) {
      var c = G.clone(e);
      c.flow = f[i];
      if (done && c.done) c.title = c.done;
      delete c.done;
      return c;
    });
  }

  /* No passo do corte, 2→3 cruza no sentido T→S: é marcada, mas não conta. */
  function cutEdges() {
    return withFlow(F3, true).map(function (e) {
      if (e.id !== "23") return e;
      var c = G.clone(e);
      c.color = "var(--ink-dim)";
      c.title = "2→3: sai de 2 (lado T) e chega em 3 (lado S) — confira o sentido antes de somar";
      return c;
    });
  }

  function augStep(title, body, f, path, edges) {
    return G.svgStep(title, body, VIEW, function (svg) {
      G.drawFlow(svg, { nodes: NODES, edges: withFlow(f, f === F3) }, {
        view: VIEW, directed: true, active: path, activeEdges: edges, focus: true,
      });
    });
  }

  function build() {
    return [
      G.svgStep(
        "Ler a rede: capacidade não é fluxo",
        "<p>Seis vértices, nove arcos. Cada rótulo é <code>fluxo/capacidade</code>: começamos com fluxo " +
          "nulo em todos, então tudo aparece como <code>0/c</code>. A capacidade é um teto; o fluxo é a " +
          "variável que vamos construir.</p>" +
          "<p>Duas restrições regem tudo: <strong>0 ≤ f(u,v) ≤ c(u,v)</strong> em cada arco e " +
          "<strong>conservação</strong> em todo vértice que não é s nem t (o que entra sai). Passe o mouse " +
          "por um vértice para ver quem entra e quem sai dele.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: NODES, edges: withFlow(F0) }, { view: VIEW, directed: true });
        }
      ),
      G.domStep(
        "A regra: caminho aumentante e gargalo δ",
        "<p>Ford-Fulkerson repete uma única operação: achar um caminho de s a t na <em>rede residual</em> e " +
          "empurrar por ele o máximo que couber. Edmonds-Karp só acrescenta que o caminho é escolhido por " +
          "BFS, isto é, sempre o de menor número de arcos — o que garante terminação em O(nm²).</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "Rede residual e gargalo",
            html: "Para cada arco (u,v) com fluxo f e capacidade c, a residual tem o arco direto (u,v) com " +
              "folga <strong>c − f</strong> (se sobrar) e o arco reverso (v,u) com <strong>f</strong> " +
              "(se já houver fluxo, para poder desfazer). O gargalo δ do caminho é a menor folga ao longo dele.",
          });
          EX.Content.table(host, {
            headers: ["etapa", "o que fazer", "critério de parada"],
            rows: [
              ["1", "montar a residual do fluxo atual", "—"],
              ["2", "BFS de s procurando t", "t inalcançável ⇒ acabou"],
              ["3", "δ = menor folga do caminho", "—"],
              ["4", "somar δ nos diretos, subtrair nos reversos", "—"],
              ["5", "voltar a 1", "—"],
            ],
          });
          G.legend(host, [
            { color: "var(--green)", label: "fonte s" },
            { color: "var(--red)", label: "sumidouro t" },
            { color: "var(--yellow)", label: "caminho aumentante do passo" },
            { kind: "cut", label: "aresta do corte" },
          ], { title: "Cores dos diagramas" });
        }
      ),
      augStep(
        "1º aumentante: s→1→2→t, δ = 12",
        "<p>É o caminho mais curto que a BFS encontra (3 arcos). O gargalo é " +
          "<strong>min(16, 12, 20) = 12</strong>, imposto por 1→2. Somando 12 nos três arcos, a rede passa " +
          "a levar 12 unidades até t.</p>" +
          "<p>Note quem manda: não é o arco que sai de s (16), é o do meio. δ é o <em>mínimo ao longo " +
          "do caminho inteiro</em> — olhar só o arco que sai da fonte é o erro de conta mais comum aqui.</p>" +
          ask("Empurramos 12 por s→1→2→t. Quantos arcos ficaram saturados?",
              "<p>Um só: <strong>1→2</strong>, que era o gargalo. s→1 fica 12/16 (folga 4) e 2→t fica " +
              "12/20 (folga 8). Por definição, o arco que impôs δ satura; os outros não têm por que saturar.</p>",
              { hint: "<p>Saturar é f = c. Compare 12 com cada uma das três capacidades.</p>",
                tag: "Responda antes de avançar" }),
        F1, ["s", "1", "2", "t"], [["s", "1"], ["1", "2"], ["2", "t"]]
      ),
      augStep(
        "2º aumentante: s→3→4→t, δ = 4",
        "<p>1→2 saturou, então nenhum caminho novo passa por 1. A BFS desce pelo outro lado: " +
          "<strong>min(13, 14, 4) = 4</strong>, agora limitado por 4→t. O fluxo sobe para 16.</p>" +
          "<p>4→t fica saturado — guarde essa informação: um arco saturado é candidato natural a entrar no " +
          "corte mínimo no fim.</p>",
        F2, ["s", "3", "4", "t"], [["s", "3"], ["3", "4"], ["4", "t"]]
      ),
      augStep(
        "3º aumentante: s→3→4→2→t, δ = 7",
        "<p>Com 4→t saturado, chegar em t pelo lado de baixo exige o desvio 4→2 e a capacidade folgada de " +
          "2→t. O caminho tem 4 arcos — a BFS só o aceita porque nenhum de 3 arcos sobrou. " +
          "<strong>δ = min(13−4, 14−4, 7, 20−12) = min(9, 10, 7, 8) = 7</strong>, imposto por 4→2.</p>" +
          "<p>Fluxo total = 12 + 4 + 7 = <strong>23</strong>. Repare que 2→3, ali no meio dos vértices em " +
          "destaque, terminou com fluxo 0 — e isso não é acaso: ela vai acabar cruzando o corte mínimo no " +
          "sentido T→S, e num fluxo máximo <em>todo</em> arco nessa posição tem de estar com fluxo 0.</p>" +
          ask("Chegamos a 23. Como saber que não existe um 4º aumentante, sem tentar todos os caminhos?",
              "<p>Monta-se a rede residual e roda-se uma BFS a partir de s. Se t não for alcançado, " +
              "acabou — e o conjunto alcançado já é o lado S do corte mínimo. É o próximo passo.</p>",
              { hint: "<p>O critério de parada de Ford-Fulkerson não é “cansei de procurar”: é uma " +
                "propriedade da rede residual.</p>" }),
        F3, ["s", "3", "4", "2", "t"], [["s", "3"], ["3", "4"], ["4", "2"], ["2", "t"]]
      ),
      G.svgStep(
        "A BFS trava: s alcança só {s, 1, 3, 4}",
        "<p>Esta é a rede residual do fluxo 23 (folgas para a frente, fluxo já enviado para trás). Partindo " +
          "de s: sobra 4 em s→1 e 2 em s→3; de 3 sai folga para 4 (3) e para 1 (4); de 1 e de 4 não sai " +
          "mais nada para a frente, porque 1→2, 4→2 e 4→t estão saturados. E os reversos que saem de {s, 1, 3, 4} " +
          "— 1→s, 3→s e 4→3 — voltam para dentro do próprio conjunto: nenhum deles é porta de saída.</p>" +
          "<p>Nenhum caminho residual chega a t. Pelo teorema max-flow/min-cut, isso <em>prova</em> que 23 é " +
          "o máximo — não é “não achei mais”, é “não existe mais”.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: NODES, edges: withFlow(F3, true) }, {
            view: VIEW, directed: true, residual: true,
            highlight: S_SIDE, dim: ["2", "t"],
          });
        }
      ),
      G.svgStep(
        "O corte sai de graça: S = alcançáveis, T = o resto",
        "<p>Basta transformar o conjunto alcançável na residual em corte: <strong>S = {s, 1, 3, 4}</strong> " +
          "e <strong>T = {2, t}</strong>. Quatro arcos tracejados atravessam a fronteira: 1→2, 4→2, 4→t " +
          "e 2→3.</p>" +
          choice("Qual é a capacidade do corte (S = {s, 1, 3, 4}, T = {2, t})?",
            [
              { text: "<strong>23</strong> = 12 + 7 + 4", ok: true,
                why: "<p>só 1→2, 4→2 e 4→t saem de S para T. Bate com o valor do fluxo — é essa igualdade " +
                  "que <em>prova</em> que 23 é o máximo.</p>" },
              { text: "<strong>32</strong> = 12 + 7 + 4 + 9",
                why: "<p>somou 2→3 (9). Capacidade de corte é <em>direcional</em>: 2→3 vai de T para S e " +
                  "não conta. Como 32 ≠ 23, quem soma assim conclui, errado, que ainda dá para aumentar.</p>" },
              { text: "<strong>29</strong> = 16 + 13",
                why: "<p>somou os arcos que saem de s. Isso é o corte trivial S = {s}, um limite superior " +
                  "grosseiro — legítimo como corte, mas não o mínimo. O mínimo é o que empata com o fluxo.</p>" },
            ], { tag: "Some antes de conferir" }) +
          "<p><strong>Conferência.</strong> Contam apenas os que vão de S para T: 1→2 (12), 4→2 (7) e " +
          "4→t (4) — todos saturados, soma <strong>23</strong>. O arco 2→3, em cinza, vai de T para S e " +
          "por isso não entra na conta; ele está com fluxo 0, exatamente como a teoria exige de todo arco " +
          "T→S num fluxo máximo.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: NODES, edges: cutEdges() }, {
            view: VIEW, directed: true,
            cut: { nodes: S_SIDE },
            highlight: S_SIDE,
          });
          legend(svg, [
            { color: "var(--green)", label: "fonte s" },
            { color: "var(--red)", label: "sumidouro t" },
            { kind: "cut", label: "arco do corte" },
          ]);
        }
      ),
      G.domStep(
        "Conferência do fluxo e do corte",
        "<p>Duas checagens independentes fecham a questão: conservação em cada vértice interno e igualdade " +
          "entre valor do fluxo e capacidade do corte.</p>",
        function (host) {
          G.flowTable(host, withFlow(F3, true), { title: "Fluxo final (residual = c − f)" });
          EX.Content.table(host, {
            headers: ["vértice", "entra", "sai", "ok?"],
            rows: [
              ["1", "12 (s→1) + 0 (3→1) = 12", "12 (1→2)", "sim"],
              ["2", "12 (1→2) + 7 (4→2) = 19", "0 (2→3) + 19 (2→t)", "sim"],
              ["3", "11 (s→3) + 0 (2→3) = 11", "0 (3→1) + 11 (3→4)", "sim"],
              ["4", "11 (3→4)", "7 (4→2) + 4 (4→t) = 11", "sim"],
              [{ html: "<b>valor</b>" }, "sai de s: 12 + 11 = 23", "entra em t: 19 + 4 = 23", "sim"],
            ],
            activeRow: 4,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilha: somar o arco que volta",
            html: "Capacidade de corte é <strong>direcional</strong>: só arcos de S para T entram na soma. " +
              "Quem inclui 2→3 (9) acha 32 e conclui, errado, que o fluxo não é máximo. A prova de que " +
              "você acertou é a igualdade <em>valor do fluxo = capacidade do corte</em>: 23 = 23. " +
              "Segundo erro comum: somar as capacidades dos arcos que saem de s (16 + 13 = 29) — isso é " +
              "só um limite superior grosseiro, não um corte mínimo.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Fluxo máximo e corte de capacidade mínima em G3.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "Fluxo máximo = <strong>23</strong>, obtido com os aumentantes s→1→2→t (12), s→3→4→t (4) " +
              "e s→3→4→2→t (7). Corte de capacidade mínima: <strong>S = {s, 1, 3, 4}</strong>, " +
              "<strong>T = {2, t}</strong>, arestas <strong>(1,2) = 12, (4,2) = 7, (4,t) = 4</strong>, " +
              "capacidade 23.",
          });
          checklist(host, [
            { text: "soma dos δ (12 + 4 + 7) = valor do fluxo = 23", cls: "ok" },
            { text: "conservação vale nos quatro vértices internos", cls: "ok" },
            { text: "sai de s 23 e entra em t 23", cls: "ok" },
            { text: "BFS na residual final não alcança t", cls: "ok" },
            { text: "capacidade do corte S→T = 23, igual ao fluxo", cls: "ok" },
            { text: "todo arco S→T saturado; todo arco T→S com fluxo 0", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Escolha caminhos curtos primeiro (Edmonds-Karp): dá menos iterações e menos erro de conta.</li>" +
              "<li>Anote o δ de cada aumentante; a soma dos δ é o valor do fluxo.</li>" +
              "<li>Para achar o corte, não chute: rode a BFS na residual final e chame de S tudo que s alcança.</li>" +
              "<li>Feche conferindo que todo arco S→T está saturado e todo arco T→S está com fluxo 0.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-23-01-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 2 · 2023/1",
    title: "Fluxo máximo em G3",
    type: "computacional",
    tags: ["fluxo", "corte-minimo", "residual"],
    hubDesc: "Fluxo 23 e corte residual-fonte na rede s-t compartilhada com 2022/1.",
    statement:
      "<p>Calcule fluxo máximo (passo a passo) e as arestas do corte de capacidade mínima em G3.</p>" +
      "<p>Vértices s, 1, 2, 3, 4, t. Capacidades: s→1 16, s→3 13, 1→2 12, 2→3 9, 2→t 20, 3→1 4, 3→4 14, 4→2 7, 4→t 4.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-23-01-q3",
      label: "2ª avaliação 2023/1 · Q3",
      exam: "p2-23-01",
      item: "q3",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
