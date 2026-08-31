/*
 * gp-p2-22-02-q5.js — Caminhos disjuntos em arestas (modelagem + exemplo G4).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [780, 430];

  var NODES = [
    { id: "1", x: 90, y: 215, role: "source" },
    { id: "2", x: 270, y: 80 },
    { id: "3", x: 270, y: 350 },
    { id: "4", x: 450, y: 215 },
    { id: "5", x: 660, y: 80, role: "sink" },
    { id: "6", x: 660, y: 350 },
  ];

  var NODE_ROLE = {
    "1": "fonte u · dois arcos de saída, logo no máximo 2 caminhos podem começar aqui",
    "2": "vértice intermediário · sem capacidade própria: pode ser reusado por vários caminhos",
    "3": "vértice intermediário · sem capacidade própria",
    "4": "vértice intermediário · sem capacidade própria",
    "5": "sumidouro v · dois arcos de entrada",
    "6": "vértice intermediário · não alcança 5, então não participa de nenhum caminho",
  };

  var CAP = [
    { from: "1", to: "2", capacity: 1, flow: 0 },
    { from: "1", to: "3", capacity: 1, flow: 0 },
    { from: "2", to: "4", capacity: 1, flow: 0 },
    { from: "2", to: "5", capacity: 1, flow: 0 },
    { from: "3", to: "4", capacity: 1, flow: 0 },
    { from: "3", to: "6", capacity: 1, flow: 0 },
    { from: "4", to: "5", capacity: 1, flow: 0 },
    { from: "4", to: "6", capacity: 1, flow: 0 },
  ];

  var P1 = [["1", "2"], ["2", "5"]];
  var P2 = [["1", "3"], ["3", "4"], ["4", "5"]];

  function nodes() {
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = "vértice " + n.id + " · " + NODE_ROLE[n.id];
      return c;
    });
  }

  function withFlow(pairs) {
    var key = {};
    (pairs || []).forEach(function (p) { key[p[0] + "|" + p[1]] = 1; });
    return CAP.map(function (e) {
      var c = G.clone(e);
      c.flow = key[e.from + "|" + e.to] || 0;
      c.title = e.from + " → " + e.to + " · capacidade 1 (um caminho, no máximo) · fluxo " + c.flow +
        (c.flow ? " — arco já reservado" : " — arco ainda livre");
      return c;
    });
  }

  function both() {
    return P1.concat(P2);
  }

  function build() {
    return [
      G.domStep(
        "Modelagem: o que é V, o que é A e qual é o objetivo",
        "<p>O enunciado pede um algoritmo, então o primeiro passo é traduzir o problema para uma rede " +
          "de fluxo em vez de sair procurando caminhos na mão. Dados o dígrafo G = (V, A) e os extremos " +
          "u e v, o objetivo é o número máximo de caminhos u–v <em>disjuntos em arestas</em> — podem " +
          "compartilhar vértices, mas nunca um arco.</p>" +
          "<p>Roteiro: (1) copiar V e A; (2) pôr capacidade 1 em cada arco; (3) fazer u = fonte e " +
          "v = sumidouro; (4) rodar fluxo máximo; (5) decompor o fluxo em caminhos. Pelo teorema de " +
          "Menger, o valor F do fluxo máximo é exatamente a resposta. Complexidade: Edmonds-Karp " +
          "O(|V||A|²); como toda capacidade é 1, F ≤ |A| e Ford-Fulkerson já roda em O(|A|F) ⊆ O(|A|²).</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["peça", "no modelo", "por quê"],
            rows: [
              ["V", "os mesmos vértices de G", "nada é dividido nem duplicado"],
              ["A", "os mesmos arcos, com capacidade 1", "cada arco cabe em um caminho só"],
              ["fonte / sumidouro", "u e v", "todo caminho contado sai de u e chega em v"],
              ["objetivo", "fluxo máximo u→v", "F = nº de caminhos arco-disjuntos (Menger)"],
              ["saída", "decomposição do fluxo em trilhas", "transforma o valor F na lista de caminhos"],
              ["complexidade", "O(|V||A|²) com Edmonds-Karp", "com capacidade 1, O(|A|F) ⊆ O(|A|²)"],
            ],
          });
        }
      ),
      G.domStep(
        "Por que capacidade 1 em cada arco (e só nos arcos)",
        "<p>A capacidade é o que traduz a palavra “disjunto”. Como o fluxo é inteiro e cada arco só " +
          "suporta 1 unidade, dois caminhos do fluxo nunca reusam o mesmo arco — que é exatamente a " +
          "restrição pedida. Se a capacidade fosse 2, uma unidade a mais passaria pelo mesmo arco e a " +
          "contagem perderia o sentido.</p>" +
          "<p>Os vértices, por outro lado, ficam livres de propósito: caminhos arco-disjuntos podem " +
          "se cruzar em vértices.</p>" +
          G.ask(
            "Se o enunciado pedisse caminhos disjuntos em <em>vértices</em>, o que mudaria no modelo — " +
              "e o número poderia subir?",
            "<p>No modelo: cada vértice interno x viraria um par x<sub>in</sub> → x<sub>out</sub> com " +
              "capacidade 1 nesse arco interno, e os arcos originais passariam a chegar em " +
              "x<sub>in</sub> e sair de x<sub>out</sub>. No número: <strong>nunca sobe</strong>. Toda " +
              "família vértice-disjunta já é arco-disjunta (dois caminhos sem vértice em comum também " +
              "não têm arco em comum), então disjuntos-em-vértices ≤ disjuntos-em-arestas, e a " +
              "desigualdade pode ser estrita. Fazer o split sem o enunciado pedir é responder outra " +
              "pergunta — e, quando o número cai, responder errado.</p>",
            {
              tag: "Preveja",
              hint: "<p>Onde você poria uma capacidade para impedir que dois caminhos usem o mesmo " +
                "<em>vértice</em>? Não existe capacidade de vértice em uma rede de fluxo.</p>",
              reveal: "Conferir",
            }
          ),
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: resolver a versão errada do problema",
            html: "Dividir cada vértice em x_in → x_out com capacidade 1 no arco interno resolve os " +
              "caminhos disjuntos em <em>vértices</em>, que dá um número menor ou igual e não é o que " +
              "foi pedido. Só faça o split se o enunciado disser “disjuntos em vértices”.",
          });
        }
      ),
      G.svgStep(
        "Instanciando em G4: rede unitária de 1 a 5",
        "<p>Aplicando a receita ao G4 da mesma página, com u = 1 e v = 5: os 8 arcos recebem capacidade " +
          "1 e o rótulo passa a ser fluxo/capacidade.</p>" +
          G.ask(
            "Sem rodar nada: qual é o maior valor que F pode ter nesta rede?",
            "<p><strong>F ≤ 2.</strong> Todo caminho começa em 1, e de 1 saem apenas 1→2 e 1→3, cada " +
              "um com capacidade 1 — o corte trivial em torno da fonte já vale 2. O mesmo raciocínio " +
              "pelo lado de v daria F ≤ 2 (chegam em 5 os arcos 2→5 e 4→5). Vale a pena fazer essa " +
              "conta antes: ela dá o alvo e, quando o fluxo encostar nela, a otimalidade sai de " +
              "graça.</p>",
            {
              tag: "Preveja",
              hint: "<p>Conte os arcos que saem de u — e lembre que cada um vale 1.</p>",
              reveal: "Conferir o teto",
            }
          ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes(), edges: withFlow() }, { view: VIEW, directed: true });
        }
      ),
      G.svgStep(
        "Aumentante 1: 1-2-5, δ = 1",
        "<p>Qualquer busca de 1 a 5 na rede residual serve. A primeira acha 1→2→5; como toda capacidade " +
          "é 1, δ = 1 sempre. Os dois arcos usados saturam e saem do jogo.</p>" +
          "<p>Fluxo = 1, ou seja: já temos um caminho arco-disjunto garantido.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes(), edges: withFlow(P1) }, {
            view: VIEW, directed: true, focus: true,
            active: ["1", "2", "5"],
            activeEdges: P1,
          });
        }
      ),
      G.svgStep(
        "Aumentante 2: 1-3-4-5, δ = 1",
        "<p>Restou folga em 1→3. A busca segue 1→3→4→5, três arcos ainda livres, δ = 1. Fluxo = 2.</p>" +
          "<p>Repare que 4 poderia ter sido alcançado também por 2→4; nada impede dois caminhos de " +
          "passarem pelo mesmo vértice — o que não pode repetir é arco.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes(), edges: withFlow(both()) }, {
            view: VIEW, directed: true, focus: true,
            active: ["1", "3", "4", "5"],
            activeEdges: P2,
          });
        }
      ),
      G.svgStep(
        "Parada: na residual, 1 não alcança mais ninguém",
        "<p>Os dois arcos que saem de 1 estão saturados, então a rede residual não tem nenhum arco para " +
          "frente saindo de 1. Os arcos que aparecem são os de retorno (2→1, 5→2, …), que só permitiriam " +
          "devolver fluxo. Sem caminho de 1 a 5, o fluxo é máximo e não existe um terceiro caminho.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes(), edges: withFlow(both()) }, {
            view: VIEW, directed: true, residual: true,
            highlight: ["1"],
          });
        }
      ),
      G.svgStep(
        "Certificado: o corte S = {1} vale 2",
        "<p>O conjunto alcançável na residual é S = {1}; os arcos que cruzam para T são 1→2 e 1→3, " +
          "somando capacidade 2. Fluxo 2 = corte 2, então 2 é ótimo — e o argumento é o mesmo do " +
          "limite que já tínhamos previsto olhando o grau de saída de 1.</p>" +
          "<p>Esse corte é a resposta ao “por que não 3?”: qualquer terceiro caminho teria de sair de 1 " +
          "por um arco já usado.</p>" +
          G.choice(
            "Um colega resume assim: “é 2 porque só existem dois caminhos de 1 a 5”. Onde está o erro?",
            [
              {
                text: "Caminhos há três — 1-2-5, 1-2-4-5 e 1-3-4-5; o que limita a 2 é o corte.",
                ok: true,
                why: "<p>Contar caminhos não é contar caminhos <em>disjuntos</em>: 1-2-4-5 e 1-3-4-5 " +
                  "brigam pelo arco (4,5), então esses três não podem ser usados juntos. Quem prova o " +
                  "limite é o corte de capacidade 2, que vale para qualquer família de caminhos.</p>",
              },
              {
                text: "Não há erro: são mesmo dois os caminhos de 1 a 5.",
                why: "<p>Falta 1-2-4-5. Ele existe e é legítimo — só não cabe junto com os outros dois " +
                  "sem repetir arco. Em redes maiores essa diferença explode: o número de caminhos " +
                  "pode ser exponencial e o de caminhos disjuntos continua pequeno.</p>",
              },
              {
                text: "O erro é contar 1-2-4-5: passar por 4 depois de 2 não forma caminho.",
                why: "<p>Forma sim. Caminho só não pode repetir vértice, e 1-2-4-5 não repete nenhum. " +
                  "O que 1-2-4-5 disputa com 1-3-4-5 é o <em>arco</em> (4,5), e é disso que trata a " +
                  "disjunção pedida.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: nodes(), edges: withFlow(both()) }, {
            view: VIEW, directed: true,
            cut: { nodes: ["1"] },
            highlight: ["1"],
          });
        }
      ),
      G.domStep(
        "Decompor o fluxo nos caminhos",
        "<p>O fluxo máximo entrega um número; a questão pede os caminhos. A decomposição é mecânica: " +
          "saia de u por um arco com fluxo 1, siga sempre por arcos com fluxo 1 até chegar em v, zere " +
          "esse caminho e repita enquanto sobrar fluxo saindo de u. Cada volta produz um caminho, e " +
          "eles são arco-disjuntos porque cada arco só tinha 1 unidade para dar.</p>" +
          "<p>Curiosidade útil para conferir a leitura: estes dois caminhos também não compartilham " +
          "vértice intermediário (2 de um lado, 3 e 4 do outro), então serviriam igualmente para a " +
          "versão vértice-disjunta. É coincidência deste exemplo, não regra — a modelagem continua " +
          "sendo a que o enunciado pediu.</p>",
        function (host) {
          G.flowTable(host, withFlow(both()));
          EX.Content.table(host, {
            headers: ["volta", "caminho extraído", "arcos consumidos"],
            rows: [
              ["1", "1 → 2 → 5", "(1,2), (2,5)"],
              ["2", "1 → 3 → 4 → 5", "(1,3), (3,4), (4,5)"],
            ],
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Método completo (modelagem, fluxo, decomposição) e o exemplo instanciado em G4.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Algoritmo: capacidade 1 em cada arco, u como fonte, v como sumidouro, fluxo máximo " +
              "e decomposição em trilhas. F = fluxo máximo u→v = nº de caminhos arco-disjuntos. " +
              "Em G4 de 1 a 5, F = <strong>2</strong>: 1-2-5 e 1-3-4-5.",
          });
          G.checklist(host, [
            { text: "o algoritmo está descrito por etapas numeradas, com entrada, saída e complexidade", cls: "ok" },
            { text: "a disjunção pedida (arestas) virou capacidade 1 no arco — sem split de vértice", cls: "ok" },
            { text: "o exemplo percorre todas as etapas: rede, aumentantes, parada, decomposição", cls: "ok" },
            { text: "os dois caminhos entregues não repetem arco: (1,2),(2,5) contra (1,3),(3,4),(4,5)", cls: "ok" },
            { text: "F = 2 vem acompanhado do corte {1} de capacidade 2, que prova a otimalidade", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Enunciado com “número máximo de caminhos disjuntos” é sempre fluxo com capacidade " +
              "unitária. Diga em qual objeto está a disjunção (arco → capacidade no arco; vértice → " +
              "split do vértice), entregue o valor F <em>e</em> a lista de caminhos, e feche com um " +
              "corte que prove a otimalidade.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-22-02-q5",
    num: "5",
    subject: "Grafos",
    section: "Prova 2 · 2022/2",
    title: "Caminhos disjuntos em arestas",
    type: "computacional",
    tags: ["caminhos-disjuntos", "fluxo", "modelagem", "menger"],
    hubDesc: "Reduzir disjunção em arestas a fluxo unitário e decompor F=2 em G4.",
    statement:
      "<p>Forneça um algoritmo (passo a passo) para determinar o número máximo de caminhos disjuntos em arestas existentes entre dois vértices em um grafo direcionado. Apresente um exemplo que ilustre cada uma das etapas do método proposto.</p>" +
      "<p>Exemplo desta edição: G4 da mesma página, de 1 a 5. Arcos 1→2, 1→3, 2→4, 2→5, 3→4, 3→6, 4→5, 4→6.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-22-02-q5",
      label: "2ª avaliação 2022/2 · Q5",
      exam: "p2-22-02",
      item: "q5",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
