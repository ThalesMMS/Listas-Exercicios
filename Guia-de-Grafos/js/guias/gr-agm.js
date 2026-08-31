/*
 * gr-agm.js — Árvore geradora mínima: corte, Prim e Kruskal.
 * Recorte R6: não inclui a base gerada pela remoção de aresta (R11).
 *
 * Legibilidade/interação (R16): focus nos passos em que só o corte atual
 * importa, note com a chave de Prim e title explicando o papel de cada peso.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var POS = {
    A: [180, 120],
    B: [540, 120],
    C: [180, 300],
    D: [540, 300],
  };

  var EDGES = [
    { from: "A", to: "B", weight: 2, id: "AB" },
    { from: "A", to: "C", weight: 3, id: "AC" },
    { from: "B", to: "D", weight: 1, id: "BD" },
    { from: "C", to: "D", weight: 3, id: "CD" },
    { from: "A", to: "D", weight: 5, id: "AD" },
  ];

  var FIXTURE = {
    vertices: ["A", "B", "C", "D"],
    edges: EDGES.map(function (e) {
      return { from: e.from, to: e.to, weight: e.weight, id: e.id };
    }),
    n: 4,
    mstCost: 6,
    primTree: [["A", "B"], ["B", "D"], ["C", "D"]],
    kruskalTree: [["B", "D"], ["A", "B"], ["A", "C"]],
    spanningEdgeCount: 3,
  };

  function nodes(extra) {
    extra = extra || {};
    return ["A", "B", "C", "D"].map(function (id) {
      var n = { id: id, x: POS[id][0], y: POS[id][1] };
      var o = extra[id];
      if (o) {
        for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) n[k] = o[k];
      }
      return n;
    });
  }

  function edgesWith(kindMap, extra) {
    extra = extra || {};
    return EDGES.map(function (e) {
      var c = G.clone(e);
      if (kindMap && kindMap[e.id]) c.kind = kindMap[e.id];
      if (extra[e.id]) {
        var o = extra[e.id];
        for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k];
      }
      return c;
    });
  }

  // Pergunta antes da revelação; sem o helper carregado o passo segue válido.
  function ask(question, answer, opts) {
    return typeof G.ask === "function" ? G.ask(question, answer, opts) : "";
  }

  // Múltipla escolha: cada distrator abre a própria explicação.
  function choice(question, options, opts) {
    return typeof G.choice === "function" ? G.choice(question, options, opts) : "";
  }

  function legend(svg, items) {
    if (typeof G.svgLegend === "function") G.svgLegend(svg, items, { x: 16, y: 18 });
  }

  // Checklist de fechamento; sem o helper, cai numa lista equivalente.
  function checklist(host, items, title) {
    if (typeof G.checklist === "function") {
      G.checklist(host, items, { title: title });
      return;
    }
    EX.Content.callout(host, {
      kind: "warn",
      title: title,
      html: "<ul><li>" + items.join("</li><li>") + "</li></ul>",
    });
  }

  var WEIGHT_TITLES = {
    AB: { title: "A–B custa 2: a mais barata que sai de A" },
    AC: { title: "A–C custa 3: empata com C–D e decide o desempate final" },
    BD: { title: "B–D custa 1: a aresta mais barata do grafo inteiro" },
    CD: { title: "C–D custa 3: empata com A–C" },
    AD: { title: "A–D custa 5: a mais cara — nenhuma AGM a usa" },
  };

  function build() {
    return [
      G.svgStep(
        "Uma árvore geradora cobre tudo sem ciclo",
        "<p>Em um grafo conexo não dirigido, uma <span class='accent'>árvore geradora</span> " +
          "usa todos os vértices, permanece conexa e não tem ciclo. Equivale a ter exatamente " +
          "<span class='formula'>n − 1</span> arestas. Aqui n = 4, então qualquer árvore geradora " +
          "tem 3 arestas.</p>" +
          "<p>São 5 arestas disponíveis e cada uma tem um peso; passe o mouse por um vértice para " +
          "ver quais delas competem por ele.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: edgesWith(null, WEIGHT_TITLES) }, { view: VIEW });
        }
      ),
      G.svgStep(
        "O custo é a soma dos pesos",
        "<p>Com pesos positivos, o custo de uma árvore é a soma das arestas escolhidas. " +
          "A estrela AB + AC + AD é geradora — 3 arestas, conexa, sem ciclo — e custa " +
          "<span class='formula'>2 + 3 + 5 = 10</span>.</p>" +
          "<p>A <span class='accent'>árvore geradora mínima</span> (AGM) é a geradora de custo mínimo. " +
          "Esta não é: sobra a suspeita de que AD = 5 é cara demais. Os próximos passos constroem a " +
          "resposta em vez de anunciá-la.</p>" +
          ask(
            "Trocando uma única aresta desta estrela, quanto dá para economizar?",
            "<p>Trocar AD (5) por BD (1) mantém a árvore geradora e baixa o custo para 6. " +
              "Nenhuma outra troca isolada faz melhor — e é justamente 6 o custo mínimo que Prim e " +
              "Kruskal vão atingir por caminhos diferentes.</p>"
          ),
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodes(),
            edges: edgesWith({ AB: "tree", AC: "tree", AD: "tree" }, WEIGHT_TITLES),
          }, { view: VIEW, marked: ["A", "B", "C", "D"] });
        }
      ),
      G.svgStep(
        "Aresta leve do corte é segura",
        "<p>Um <span class='accent'>corte</span> parte V em S e V\\S, ambos não vazios. " +
          "A propriedade do corte: entre as arestas com uma ponta em S e a outra fora, uma de peso mínimo " +
          "— uma aresta <em>leve</em> do corte — está em <em>alguma</em> AGM. " +
          "Cuidado com o quantificador: “alguma”, não “toda”. A garantia mais forte vale numa " +
          "direção só: <b>se</b> a leve for a única de peso mínimo daquele corte, <b>então</b> ela está " +
          "em todas as AGMs. A volta é falsa — no triângulo P–Q–R com PQ = PR = 1 e QR = 5 a AGM é " +
          "única, {PQ, PR}, então PQ está em <em>todas</em> elas; ainda assim PQ empata com PR dentro do " +
          "corte δ({P}). Empate num corte não exclui ninguém das AGMs.</p>" +
          "<p>Com S = {A}, as arestas tracejadas são as do corte: AB = 2, AC = 3 e AD = 5. " +
          "BD = 1, a mais barata do grafo inteiro, não está nessa lista: as duas pontas dela ficam fora de S. " +
          "A regra não olha o grafo inteiro — só o que atravessa a fronteira.</p>" +
          choice(
            "Com S = {A}, qual aresta Prim pode tomar agora?",
            [
              {
                text: "<code>BD</code> = 1, a mais leve do grafo.",
                why: "<p>Leve ela é, mas de <em>outro</em> corte. Não toca S, logo tomá-la agora quebraria o " +
                  "invariante de Prim: o que já foi escolhido deixaria de ser <em>uma</em> árvore contendo A " +
                  "e viraria dois pedaços soltos. Quem pode começar por ela é Kruskal, que não tem raiz nem corte.</p>",
              },
              {
                text: "<code>AB</code> = 2, a mais leve entre as que atravessam o corte.",
                ok: true,
                why: "<p>É a leve de δ({A}), e a propriedade do corte garante que existe AGM contendo AB. " +
                  "Como 2 &lt; 3 &lt; 5, ela é a <em>única</em> de peso mínimo do corte — e aí a direção forte " +
                  "do teorema entrega mais: AB está em <b>todas</b> as AGMs deste grafo.</p>",
              },
              {
                text: "<code>AD</code> = 5, para já resolver o vértice mais distante.",
                why: "<p>Atravessa o corte, mas não é leve. “Resolver primeiro o que parece difícil” não é " +
                  "critério nenhum: o invariante só se sustenta se a aresta escolhida for de peso mínimo " +
                  "no corte.</p>",
              },
            ],
            { tag: "Decida antes do próximo passo" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodes({ A: { note: "S = {A}", title: "A: único vértice de S neste corte" } }),
            edges: edgesWith(null, {
              AB: { title: "atravessa δ({A}) com peso 2 — a leve" },
              AC: { title: "atravessa δ({A}) com peso 3" },
              AD: { title: "atravessa δ({A}) com peso 5" },
              BD: { title: "não atravessa o corte: as duas pontas estão fora de S" },
              CD: { title: "não atravessa o corte: as duas pontas estão fora de S" },
            }),
          }, {
            view: VIEW,
            cut: { nodes: ["A"] },
            marked: ["A"],
          });
        }
      ),
      G.domStep(
        "Prim: pré-condições e invariante",
        "<p>Antes do trace, declaramos as <span class='accent'>pré-condições</span> e o " +
          "<span class='accent'>invariante</span>. Prim cresce um único componente a partir de uma raiz. " +
          "Não reabre vértices já em S. Empates no corte são permitidos: qualquer aresta leve é segura.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "Pré-condições de Prim",
            html:
              "Grafo <b>não dirigido</b>, <b>conexo</b> e com pesos reais. A raiz é arbitrária " +
              "(aqui, A). Pesos negativos são legais para AGM, mas o exemplo usa pesos positivos.",
          });
          EX.Content.definition(host, {
            term: "Invariante",
            html:
              "As arestas já escolhidas formam uma árvore sobre S, e essa árvore está contida em " +
              "<em>alguma</em> AGM de G. A próxima aresta é uma aresta leve do corte (S, V\\S).",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Parada",
            html: "Quando |S| = n, há n − 1 arestas. A estrutura é geradora e, pelo invariante, mínima.",
          });
        }
      ),
      G.svgStep(
        "Prim escolhe a aresta leve AB",
        "<p>S começa em {A}. Entre as arestas do corte, AB = 2 é estritamente mais leve que AC = 3 " +
          "e AD = 5, então B entra em S e AB entra na árvore.</p>" +
          "<p>Com B dentro, o desenho já mostra o corte seguinte, (S, V\\S) com S = {A, B}: as três " +
          "arestas vermelhas tracejadas — AC = 3, BD = 1 e AD = 5 — atravessam a fronteira e ficam " +
          "acesas, porque é entre elas que sai a próxima escolha. C e D estão escurecidos por " +
          "estarem fora de S, e a única aresta verde, AB, é a que já pertence à árvore. " +
          "O invariante já está de pé com uma aresta.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodes(),
            edges: edgesWith({ AB: "tree" }, WEIGHT_TITLES),
          }, {
            view: VIEW,
            focus: true,
            // as arestas do corte TÊM uma ponta fora de S; sem focusEdges o
            // próprio foco apagaria justamente o que o passo quer mostrar.
            focusEdges: ["AC", "BD", "AD"],
            cut: { nodes: ["A", "B"] },
            marked: ["A"],
            active: ["B"],
            activeEdges: [["A", "B"]],
          });
        }
      ),
      G.domStep(
        "Prioridade após incluir B",
        "<p>A fila de chaves guarda, para cada vértice fora de S, o menor peso até S. " +
          "D cai de 5 para 1 porque BD atravessa o novo corte. C continua com chave 3 via A. " +
          "A menor chave é D: Prim extrai D e leva BD.</p>",
        function (host) {
          G.priority(host, [
            { v: "D", key: 1 },
            { v: "C", key: 3 },
          ], { activeRow: 0, title: "Chaves de Prim (fora de S = {A, B})" });
          G.classifiedEdges(host, [
            { from: "A", to: "B", kind: "árvore" },
            { from: "B", to: "D", kind: "próxima (leve)" },
            { from: "A", to: "C", kind: "corte, chave 3" },
            { from: "A", to: "D", kind: "obsoleta (5 > 1)" },
          ], { activeRow: 1 });
        }
      ),
      G.svgStep(
        "Prim relaxa o corte e leva BD",
        "<p>Este é o passo de <span class='accent'>relaxamento</span>: com S = {A, B}, a fronteira " +
          "mudou e a chave de D despencou de 5 (via AD) para 1 (via BD). O caminho antigo A–D não " +
          "some do grafo, apenas deixa de ser o mais barato até S.</p>" +
          "<p>BD = 1 é a leve do novo corte, então D entra. C escureceu: a chave dele não mudou " +
          "e ele não participa desta decisão.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodes({
              D: { note: "chave 1 via B", title: "D: chave caiu de 5 para 1 quando B entrou em S" },
              C: { note: "chave 3 via A", title: "C: chave inalterada — ainda 3 via A" },
            }),
            edges: edgesWith({ AB: "tree", BD: "tree" }, {
              BD: { title: "B–D = 1: a leve do corte δ({A, B})" },
              AD: { title: "A–D = 5: obsoleta, 5 > 1" },
            }),
          }, {
            view: VIEW,
            focus: true,
            cut: { nodes: ["A", "B"] },
            marked: ["A", "B"],
            active: ["D"],
            activeEdges: [["B", "D"]],
          });
        }
      ),
      G.svgStep(
        "Empate no último corte fecha a AGM",
        "<p>S = {A, B, D}. O corte oferece AC = 3 e CD = 3: empate. Qualquer uma é leve, logo segura. " +
          "Prim toma <span class='accent'>CD</span> (escolhemos a ponta fora de S ligada a D).</p>" +
          "<p>C entra, |S| = 4 e a árvore fecha com custo <span class='formula'>2 + 1 + 3 = 6</span> — " +
          "os mesmos 6 previstos lá atrás, agora justificados aresta a aresta. Se tivéssemos tomado AC, " +
          "a árvore seria outra e o custo, o mesmo.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodes({
              C: { note: "chave 3 — empate", title: "C: alcançável por AC = 3 ou por CD = 3" },
            }),
            edges: edgesWith({ AB: "tree", BD: "tree", CD: "tree" }, {
              AC: { title: "A–C = 3: também é leve deste corte — seria igualmente segura" },
              CD: { title: "C–D = 3: a escolhida, com o mesmo peso de A–C" },
            }),
          }, {
            view: VIEW,
            marked: ["A", "B", "D"],
            active: ["C"],
            activeEdges: [["C", "D"]],
          });
          legend(svg, [
            { kind: "tree", label: "aresta da AGM" },
            { color: "var(--yellow)", label: "decisão deste passo" },
          ]);
        }
      ),
      G.domStep(
        "Verificação independente do custo",
        "<p>Não confiamos no caminho do algoritmo. Este grafo tem 8 subconjuntos de 3 arestas que são " +
          "geradoras; enumerando os custos, o mínimo é 6 e ele é atingido por duas árvores distintas. " +
          "AD = 5 nunca entra numa AGM: a geradora mais barata que a usa custa 9 " +
          "(AC + BD + AD, ou BD + CD + AD), três a mais que o ótimo.</p>" +
          ask(
            "Se os cinco pesos fossem todos diferentes, a AGM ainda poderia ser duas?",
            "<p>Não: <b>pesos todos distintos ⇒ AGM única</b>. Foi o empate 3 = 3 no último corte " +
              "que abriu espaço para duas respostas.</p>" +
              "<p>A recíproca é falsa, e é aí que a prova pega: AGM única <em>não</em> exige pesos distintos. " +
              "Um caminho A–B–C com as duas arestas de peso 1 tem empate e uma única geradora. " +
              "O que importa é se as arestas empatadas chegam a competir no mesmo corte.</p>",
            {
              hint: "<p>Pense em qual passo do trace teve mais de uma escolha válida — e por quê.</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Arestas", "Custo", "Geradora mínima?"],
            rows: [
              ["AB, BD, CD", 6, { html: "<span class='ok'>sim (Prim)</span>" }],
              ["AB, BD, AC", 6, { html: "<span class='ok'>sim (Kruskal)</span>" }],
              ["AC, BD, CD", 7, "não"],
              ["AB, AC, CD", 8, "não"],
              ["AC, BD, AD", 9, "não — a mais barata que usa AD"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Propriedade independente",
            html: "n − 1 = 3, o subgrafo é conexo e o custo 6 coincide com o mínimo enumerado. Isso não depende da ordem das extrações de Prim.",
          });
        }
      ),
      G.svgStep(
        "Kruskal parte de n árvores triviais",
        "<p>Kruskal ignora corte e raiz: ordena as arestas por peso — BD = 1, AB = 2, AC = 3, " +
          "CD = 3, AD = 5 — e começa com <span class='accent'>quatro</span> árvores triviais, " +
          "uma por vértice.</p>" +
          "<p>BD une {B} com {D}: aceita. AB une {A} com {B, D}: aceita. Só C continua sozinho, " +
          "por isso ele é o único fora do bloco aceso.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodes({
              C: { note: "árvore trivial", title: "C ainda é um componente sozinho" },
            }),
            edges: edgesWith({ BD: "tree", AB: "tree" }, WEIGHT_TITLES),
          }, {
            view: VIEW,
            focus: true,
            marked: ["A", "B", "D"],
            activeEdges: [["B", "D"], ["A", "B"]],
          });
        }
      ),
      G.svgStep(
        "Kruskal aceita AC e recusa CD por ciclo",
        "<p>Na ordem vem AC = 3: C ainda é um componente à parte, então a aresta une dois " +
          "componentes distintos e <span class='ok'>entra</span>. Já temos n − 1 = 3 arestas.</p>" +
          "<p><span class='no'>CD = 3 é recusada</span>: suas duas pontas já estão no mesmo componente " +
          "e fechariam o ciclo A–B–D–C–A (tracejado). AD = 5 seria recusada pelo mesmo motivo. " +
          "O critério de Kruskal é componente, não peso.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodes(),
            edges: edgesWith({ AB: "tree", BD: "tree", AC: "tree" }, {
              CD: { dashed: true, kind: "back", title: "C–D fecharia o ciclo A–B–D–C–A" },
              AD: { title: "A–D também cicla; e a árvore já tem n − 1 arestas" },
            }),
          }, {
            view: VIEW,
            marked: ["A", "B", "C", "D"],
            activeEdges: [["A", "C"]],
            highlight: ["C"],
          });
          legend(svg, [
            { kind: "tree", label: "aceita" },
            { kind: "back", label: "recusada: ciclo" },
          ]);
        }
      ),
      G.domStep(
        "Armadilha: empate, ciclo e síntese",
        "<p>Prim devolveu {AB, BD, CD} e Kruskal devolveu {AB, BD, AC} — árvores diferentes, " +
          "o mesmo custo 6. Isso não é erro: a AGM não é única quando há empate.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Aresta", "Peso", "Kruskal"],
            rows: [
              ["BD", 1, { html: "<span class='ok'>aceita</span>" }],
              ["AB", 2, { html: "<span class='ok'>aceita</span>" }],
              ["AC", 3, { html: "<span class='ok'>aceita (desempate)</span>" }],
              ["CD", 3, { html: "<span class='no'>ciclo — recusa</span>" }],
              ["AD", 5, "nem chega (já n − 1)"],
            ],
            activeRow: 3,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Os três erros que a prova cobra",
            html:
              "<ul>" +
              "<li><b>Empate:</b> AC e CD pesam 3; ambas são leves, mas as duas <em>juntas</em> ciclam. " +
              "Escolha uma, não as duas.</li>" +
              "<li><b>Ciclo:</b> Kruskal recusa pelo componente das pontas, nunca pelo peso — " +
              "uma aresta barata é recusada se ciclar.</li>" +
              "<li><b>Prim fora do corte:</b> tomar AD com S = {A} porque “ainda não usei D” viola " +
              "a regra da aresta leve.</li>" +
              "</ul>",
          });
          checklist(host, [
            "A resposta tem n − 1 = 3 arestas, é conexa e não tem ciclo?",
            "Cada aresta que entrou era leve no corte daquele momento (Prim) ou unia dois componentes diferentes (Kruskal)?",
            "O custo somado bate com o da AGM obtida pelo outro algoritmo? Árvores diferentes, custo igual.",
            "Onde houve empate, escolhi uma das arestas — e não as duas?",
          ], "Antes de entregar, confira");
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Prim cresce um corte a partir da raiz; Kruskal funde uma floresta pela ordem dos pesos. Ambos entregam custo mínimo; o traço das arestas pode diferir no empate.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-agm",
    num: "07",
    subject: "Grafos",
    section: "Árvores",
    title: "Árvore geradora mínima",
    type: "conceitual",
    tags: ["agm", "prim", "kruskal", "corte", "árvore"],
    hubDesc: "Corte seguro, Prim por chaves e Kruskal que recusa ciclo, com empate de custo.",
    statement:
      "Entenda o que é uma árvore geradora mínima, por que uma aresta leve de corte é segura, " +
      "e como Prim e Kruskal constroem uma AGM com o mesmo custo — inclusive quando há empate.",
    provenance: {
      kind: "conceito",
      sourceId: "aula-agm-corte-prim-kruskal",
      label: "Árvore geradora mínima — corte, Prim e Kruskal",
      exam: null,
      item: null,
    },
    fixture: FIXTURE,
    parts: [{ label: "Guia", build: build }],
  });
})();
