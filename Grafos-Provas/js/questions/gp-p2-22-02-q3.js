/*
 * gp-p2-22-02-q3.js — Fluxo máximo e corte mínimo em G3 (2022/2).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [820, 450];

  var NODES = [
    { id: "s", x: 60, y: 215, role: "source" },
    { id: "a", x: 250, y: 70 },
    { id: "b", x: 250, y: 215 },
    { id: "c", x: 250, y: 360 },
    { id: "d", x: 480, y: 70 },
    { id: "e", x: 480, y: 215 },
    { id: "f", x: 480, y: 360 },
    { id: "t", x: 740, y: 215, role: "sink" },
  ];

  var NODE_ROLE = {
    s: "fonte · capacidade total de saída = 10 + 5 + 15 = 30",
    t: "sumidouro · capacidade total de entrada = 10 + 10 + 10 = 30",
    a: "vértice interno · o que entra tem de sair (conservação)",
    b: "vértice interno · recebe de s e de f, escoa só por b→e (9)",
    c: "vértice interno · único escoamento é c→f (30)",
    d: "vértice interno · escoa por d→e (15) e d→t (10)",
    e: "vértice interno · escoa por e→f (15) e e→t (10)",
    f: "vértice interno · escoa por f→b (6) e f→t (10)",
  };

  var CAP = [
    { from: "s", to: "a", capacity: 10, id: "sa" },
    { from: "s", to: "b", capacity: 5, id: "sb" },
    { from: "s", to: "c", capacity: 15, id: "sc" },
    { from: "a", to: "b", capacity: 4, id: "ab" },
    { from: "a", to: "d", capacity: 9, id: "ad" },
    { from: "a", to: "e", capacity: 15, id: "ae" },
    { from: "b", to: "c", capacity: 4, id: "bc" },
    { from: "b", to: "e", capacity: 9, id: "be" },
    { from: "c", to: "f", capacity: 30, id: "cf" },
    { from: "d", to: "e", capacity: 15, id: "de" },
    { from: "d", to: "t", capacity: 10, id: "dt" },
    { from: "e", to: "f", capacity: 15, id: "ef" },
    { from: "e", to: "t", capacity: 10, id: "et" },
    { from: "f", to: "b", capacity: 6, id: "fb" },
    { from: "f", to: "t", capacity: 10, id: "ft" },
  ];

  /* Fluxo canônico após os 5 aumentantes Edmonds-Karp (BFS s,a,b,c,d,e,f,t). */
  var FLOW = {
    sa: 10, sb: 5, sc: 14,
    ab: 0, ad: 9, ae: 1,
    bc: 0, be: 9,
    cf: 14,
    de: 0, dt: 9,
    ef: 0, et: 10,
    fb: 4, ft: 10,
  };

  var F1 = { sa: 9, ad: 9, dt: 9 };
  var F2 = { sa: 10, ad: 9, ae: 1, dt: 9, et: 1 };
  var F3 = { sa: 10, sb: 5, ad: 9, ae: 1, be: 5, dt: 9, et: 6 };
  var F4 = { sa: 10, sb: 5, sc: 10, ad: 9, ae: 1, be: 5, cf: 10, dt: 9, et: 6, ft: 10 };

  var SIDE_S = ["s", "b", "c", "f"];

  function nodes() {
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = "vértice " + n.id + " · " + NODE_ROLE[n.id];
      return c;
    });
  }

  /* O rótulo mostra fluxo/capacidade; o tooltip diz o que falta — a folga. */
  function edgesFlow(map) {
    return CAP.map(function (e) {
      var c = G.clone(e);
      c.flow = map && map[e.id] != null ? map[e.id] : 0;
      c.title = e.from + " → " + e.to + " · fluxo " + c.flow + " de capacidade " + e.capacity +
        " · folga " + (e.capacity - c.flow) +
        (e.capacity - c.flow === 0 ? " (saturado)" : "");
      return c;
    });
  }

  function pathEdges(list) {
    var out = [];
    var i;
    for (i = 0; i < list.length - 1; i++) out.push([list[i], list[i + 1]]);
    return out;
  }

  function augmentStep(title, body, path, map) {
    return G.svgStep(title, body, VIEW, function (svg) {
      G.drawFlow(svg, { nodes: nodes(), edges: edgesFlow(map) }, {
        view: VIEW, directed: true, focus: true,
        active: path,
        activeEdges: pathEdges(path),
      });
    });
  }

  function build() {
    return [
      G.svgStep(
        "Ler a rede e cercar a resposta por cima",
        "<p>Antes de aumentar qualquer caminho, dois cortes triviais já limitam o resultado: tudo o que " +
          "sai de s vale 10 + 5 + 15 = 30 e tudo o que entra em t vale 10 + 10 + 10 = 30. Logo o fluxo " +
          "máximo está entre 0 e 30 — qualquer resposta acima disso está errada por construção.</p>" +
          "<p>Leitura do desenho: c→f tem capacidade <span class='accent'>30</span> (não 3), a→e tem 15 " +
          "e f→b é um arco de retorno de capacidade 6. Cada rótulo é fluxo/capacidade; passe o mouse " +
          "para ver a folga.</p>" +
          G.ask(
            "Os dois cortes triviais valem 30. Já podemos responder 30?",
            "<p>Não. 30 é <em>limite superior</em>, não valor: todo corte limita o fluxo, mas só o " +
              "<strong>menor</strong> deles é atingido. Há um corte mais apertado escondido no meio da " +
              "rede, e é ele quem fixa a resposta — vamos encontrá-lo no fim. Limite superior serve " +
              "para <em>descartar</em> uma resposta, nunca para afirmá-la.</p>",
            {
              tag: "Preveja",
              hint: "<p>Um corte é qualquer divisão S ∋ s, T ∋ t. Os dois triviais são só dois deles.</p>",
              reveal: "Conferir",
            }
          ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes(), edges: edgesFlow() }, { view: VIEW, directed: true });
        }
      ),
      augmentStep(
        "Aumentante 1: s-a-d-t, δ = 9",
        "<p>Edmonds-Karp = Ford-Fulkerson com BFS, então o caminho escolhido é sempre o de menos arcos; " +
          "com empate, vale a ordem s, a, b, c, d, e, f, t. O primeiro é s-a-d-t.</p>" +
          "<p>δ é a menor folga do caminho: min(10, 9, 10) = 9, imposta por a→d. Somar 9 em cada arco " +
          "do caminho satura a→d. Fluxo total = 9.</p>",
        ["s", "a", "d", "t"],
        F1
      ),
      augmentStep(
        "Aumentante 2: s-a-e-t, δ = 1",
        "<p>a→d ficou saturado, mas ainda sobra 1 de folga em s→a. Por esse 1 passa s-a-e-t: " +
          "δ = min(1, 15, 10) = 1, agora limitado pela entrada da rede.</p>" +
          "<p>Com isso s→a satura (10/10). Fluxo total = 10.</p>",
        ["s", "a", "e", "t"],
        F2
      ),
      augmentStep(
        "Aumentante 3: s-b-e-t, δ = 5",
        "<p>Trocamos a porta de entrada: s→b tem folga 5. δ = min(5, 9, 9) = 5, e quem manda é s→b, " +
          "que satura. Fluxo total = 15.</p>" +
          "<p>Repare que e→t já acumula 6 dos seus 10 — a folga de um arco compartilhado por vários " +
          "caminhos é sempre o que resta, não a capacidade original.</p>",
        ["s", "b", "e", "t"],
        F3
      ),
      augmentStep(
        "Aumentante 4: s-c-f-t, δ = 10",
        "<p>Resta a terceira porta, s→c com folga 15. O caminho s-c-f-t tem δ = min(15, 30, 10) = 10, " +
          "travado por f→t, que satura. Fluxo total = 25.</p>",
        ["s", "c", "f", "t"],
        F4
      ),
      augmentStep(
        "Aumentante 5: s-c-f-b-e-t, δ = 4",
        "<p>Os três caminhos curtos acabaram; a BFS agora só encontra um de 5 arcos, usando o retorno " +
          "f→b. δ = min(5, 20, 6, 4, 4) = 4, limitado ao mesmo tempo por b→e e e→t, que saturam juntos.</p>" +
          "<p>Fluxo total = <span class='accent'>29</span>.</p>" +
          G.ask(
            "Tente achar o sexto aumentante: saindo de s, por onde ainda há folga — e até onde se chega?",
            "<p>s→a (10/10) e s→b (5/5) estão saturados; sobra s→c com folga 1. De c só sai c→f " +
              "(folga 16); de f, f→t está saturado e resta f→b (folga 2); de b, b→e está saturado e " +
              "b→c volta para dentro. O alcance morre em {s, b, c, f} e <strong>t não é atingido</strong>: " +
              "não há sexto aumentante, logo 29 é máximo.</p>",
            {
              tag: "Preveja",
              hint: "<p>Some também os arcos <em>para trás</em>, que devolvem fluxo já enviado. Mesmo " +
                "com eles, veja se algum arco para frente sai desse grupo de quatro vértices.</p>",
              reveal: "Conferir o alcance",
            }
          ),
        ["s", "c", "f", "b", "e", "t"],
        FLOW
      ),
      G.svgStep(
        "Residual: até onde s ainda alcança",
        "<p>Critério de parada de Ford-Fulkerson: rodar uma busca na rede residual e não chegar em t. " +
          "Cada arco vira até dois arcos residuais — um para frente com a folga e um para trás com o " +
          "fluxo já enviado (que pode ser devolvido).</p>" +
          "<p>Saindo de s: s→c ainda tem folga 1, c→f tem 16, f→b tem 2. Chegamos a {s, b, c, f} e " +
          "paramos: s→a, b→e e f→t estão saturados, então nenhum arco residual para frente cruza a " +
          "fronteira. t é inalcançável e o fluxo é máximo.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes(), edges: edgesFlow(FLOW) }, {
            view: VIEW, directed: true, residual: true, focus: true,
            highlight: SIDE_S,
          });
        }
      ),
      G.svgStep(
        "O corte mínimo é o rastro da busca: S = {s, b, c, f}",
        "<p>O conjunto alcançado na residual é o lado S do corte; o resto (a, d, e, t) é T. As arestas " +
          "tracejadas cruzam a fronteira.</p>" +
          "<p>Só contam as que vão de <strong>S para T</strong>: (s,a) 10, (b,e) 9 e (f,t) 10, somando " +
          "<span class='accent'>29</span> = valor do fluxo. Isso é o teorema fluxo máximo–corte mínimo, " +
          "e é o certificado da resposta: nenhum corte pode valer menos que um fluxo viável.</p>" +
          G.choice(
            "São <strong>cinco</strong> os arcos tracejados, e só três entraram na conta. Quais são os " +
              "outros dois — e por que ficam de fora?",
            [
              {
                text: "(a,b) 4 e (e,f) 15, que cruzam no sentido <strong>T → S</strong>.",
                ok: true,
                why: "<p>Capacidade de corte conta só o que sai de S. O retorno T → S entra no " +
                  "<em>fluxo líquido</em> atravessando o corte, nunca na capacidade — somando os dois " +
                  "você chegaria a 48 e o corte deixaria de bater com o fluxo.</p>",
              },
              {
                text: "Nenhum: os tracejados são exatamente os três que somam 29.",
                why: "<p>Conte de novo no desenho: (a,b) e (e,f) também têm uma ponta em S e outra em " +
                  "T, então também saem tracejados. Cruzar a fronteira e <em>contar</em> para a " +
                  "capacidade são coisas diferentes.</p>",
              },
              {
                text: "(s,b) 5 e (a,d) 9, que estão saturados e por isso já não podem receber mais fluxo.",
                why: "<p>Saturado não é sinônimo de estar no corte: (s,b) tem as duas pontas em S e " +
                  "(a,d) as duas em T — nenhum dos dois cruza nada, e nenhum aparece tracejado. " +
                  "Somar todos os saturados daria 53.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes(), edges: edgesFlow(FLOW) }, {
            view: VIEW, directed: true,
            cut: { nodes: SIDE_S },
            highlight: SIDE_S,
          });
        }
      ),
      G.domStep(
        "Conferência: conservação e capacidade do corte",
        "<p>Duas checagens rápidas fecham a questão: nenhum arco passa da capacidade, e em todo vértice " +
          "interno o que entra é igual ao que sai (por exemplo b recebe 5 de s e 4 de f, e devolve 9 em " +
          "b→e).</p>",
        function (host) {
          G.flowTable(host, edgesFlow(FLOW));
          G.legend(host, [
            { color: "var(--green)", label: "fonte s" },
            { color: "var(--red)", label: "sumidouro t" },
            { color: "var(--yellow)", label: "caminho aumentante do passo" },
            { kind: "cut", label: "aresta que cruza o corte (tracejada)" },
            { color: "var(--ink-dim)", label: "arco fora do foco do passo" },
          ], { title: "Legenda das cores" });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: somar os arcos que voltam",
            html: "Dois arcos cruzam a fronteira no sentido contrário e também aparecem tracejados: " +
              "(a,b) com 4 e (e,f) com 15, ambos de T para S. Arcos T→S não entram na capacidade do " +
              "corte — somando os dois você chegaria a 48 em vez de 29, e o corte deixaria de bater " +
              "com o fluxo. Some apenas as capacidades no sentido S→T, e capacidade cheia, nunca a folga.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Fluxo viável de 29 e um corte de capacidade 29: um certifica o outro.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Fluxo máximo <strong>29</strong>. Corte S = {s, b, c, f}, T = {a, d, e, t}. " +
              "Arestas do corte: (s,a), (b,e), (f,t), com capacidades 10, 9 e 10.",
          });
          G.checklist(host, [
            { text: "valor do fluxo = soma que sai de s (10+5+14 = 29) = soma que entra em t (9+10+10 = 29)", cls: "ok" },
            { text: "nenhum arco passa da capacidade e nenhum leva fluxo negativo", cls: "ok" },
            { text: "conservação em cada vértice interno: b recebe 5+4 e devolve 9", cls: "ok" },
            { text: "t é inalcançável na residual a partir de s — sem isso não há prova de maximalidade", cls: "ok" },
            { text: "capacidade do corte S→T = 10+9+10 = 29 = valor do fluxo", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "1) limite o fluxo pelos cortes triviais em s e t; 2) aumente por BFS anotando δ = " +
              "menor folga; 3) pare quando t sair do alcance na residual; 4) o corte mínimo é " +
              "exatamente o conjunto alcançado, e a soma S→T tem de dar o mesmo valor do fluxo. " +
              "Os arcos internos podem variar; o valor 29 e esse corte, não.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-22-02-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 2 · 2022/2",
    title: "Fluxo máximo em G3",
    type: "computacional",
    tags: ["fluxo", "corte-minimo", "edmonds-karp", "residual"],
    hubDesc: "Cinco aumentantes até fluxo 29 e o corte residual-fonte.",
    statement:
      "<p>Calcule fluxo máximo (passo a passo) e as arestas do corte de capacidade mínima em G3.</p>" +
      "<p>Vértices s, a, b, c, d, e, f, t. Capacidades:</p>" +
      "<ul>" +
      "<li>s→a 10, s→b 5, s→c 15</li>" +
      "<li>a→b 4, a→d 9, a→e 15</li>" +
      "<li>b→c 4, b→e 9</li>" +
      "<li>c→f 30</li>" +
      "<li>d→e 15, d→t 10</li>" +
      "<li>e→f 15, e→t 10</li>" +
      "<li>f→b 6, f→t 10</li>" +
      "</ul>" +
      "<p>Layout em quatro colunas: s | a,b,c | d,e,f | t. c→f tem capacidade 30.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-22-02-q3",
      label: "2ª avaliação 2022/2 · Q3",
      exam: "p2-22-02",
      item: "q3",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
