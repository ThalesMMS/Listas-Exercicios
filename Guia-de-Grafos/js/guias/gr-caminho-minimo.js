/*
 * gr-caminho-minimo.js — Caminho mínimo: BFS não ponderado e Dijkstra (pesos ≥ 0).
 * Recorte R6: distâncias a partir de uma origem, sem rótulo iterado em arco negativo nem todas-as-pares (R11).
 *
 * Didática (R16): o trace é revelado em três tempos — relaxar as saídas de um
 * fechado, justificar a extração do menor d, só então reconstruir o caminho.
 * Cada passo em que só parte do grafo importa usa focus: true.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var POS = {
    S: [140, 210],
    A: [360, 110],
    B: [360, 310],
    T: [580, 210],
  };

  // Tooltip nativo (<title>): o que o rótulo numérico sozinho não conta.
  var NODE_TITLE = {
    S: "S — origem do problema: d(S) = 0 por definição, π(S) é indefinido.",
    A: "A — vizinho direto de S. Guarda a estimativa d(A) e o predecessor π(A).",
    B: "B — alcançável de dois jeitos: direto por S ou passando por A.",
    T: "T — destino. d(T) só vira resposta quando T é extraído da fila.",
  };

  var EDGE_TITLE = {
    SA: "S→A: peso 2. Peso é custo do arco; d(A) é a soma acumulada desde S.",
    SB: "S→B: peso 5. Estimativa inicial de B pela via direta.",
    AB: "A→B: peso 1. Somado a d(A), dá a estimativa de B passando por A.",
    AT: "A→T: peso 4. Fecha um caminho de dois arcos S–A–T.",
    BT: "B→T: peso 1. Fecha um caminho de três arcos S–A–B–T.",
  };

  var EDGES = [
    { from: "S", to: "A", weight: 2, id: "SA", title: EDGE_TITLE.SA },
    { from: "S", to: "B", weight: 5, id: "SB", title: EDGE_TITLE.SB },
    { from: "A", to: "B", weight: 1, id: "AB", title: EDGE_TITLE.AB },
    { from: "A", to: "T", weight: 4, id: "AT", title: EDGE_TITLE.AT },
    { from: "B", to: "T", weight: 1, id: "BT", title: EDGE_TITLE.BT },
  ];

  var NEG_EDGES = [
    { from: "S", to: "A", weight: 2, id: "SA", title: "S→A: peso 2. Chave menor, então Dijkstra fecha A primeiro." },
    { from: "S", to: "B", weight: 4, id: "SB", title: "S→B: peso 4. Chave maior, então B só é extraído depois de A." },
    { from: "B", to: "A", weight: -3, id: "BA", title: "B→A: peso −3. Um arco negativo pode baratear um vértice já fechado." },
  ];

  var FIXTURE = {
    vertices: ["S", "A", "B", "T"],
    source: "S",
    edges: EDGES.map(function (e) {
      return { from: e.from, to: e.to, weight: e.weight, id: e.id };
    }),
    bfsDist: { S: 0, A: 1, B: 1, T: 2 },
    dijkstraDist: { S: 0, A: 2, B: 3, T: 4 },
    dijkstraPred: { S: null, A: "S", B: "A", T: "B" },
    shortestPath: ["S", "A", "B", "T"],
    shortestCost: 4,
    allSimpleST: [
      { path: ["S", "A", "T"], cost: 6 },
      { path: ["S", "A", "B", "T"], cost: 4 },
      { path: ["S", "B", "T"], cost: 6 },
    ],
    weightsNonNegative: true,
  };

  function nodesFrom(posMap, extra, titles) {
    extra = extra || {};
    titles = titles || {};
    return Object.keys(posMap).map(function (id) {
      var n = { id: id, x: posMap[id][0], y: posMap[id][1] };
      if (titles[id]) n.title = titles[id];
      var o = extra[id];
      if (o) {
        for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) n[k] = o[k];
      }
      return n;
    });
  }

  function nodes(extra) {
    return nodesFrom(POS, extra, NODE_TITLE);
  }

  function hops() {
    return EDGES.map(function (e) {
      return {
        from: e.from,
        to: e.to,
        id: e.id,
        title: e.from + "→" + e.to + ": em BFS o peso é ignorado; este arco custa 1 nível.",
      };
    });
  }

  function build() {
    return [
      G.svgStep(
        "Hops mínimos não são custo mínimo",
        "<p>Em grafo <span class='accent'>não ponderado</span>, o caminho mínimo é o de menos arestas. " +
          "Com pesos, o número de hops deixa de decidir: S–A–T tem duas arestas e custo 6, " +
          "enquanto S–A–B–T tem três arestas e custo 4. BFS resolve o primeiro problema; " +
          "não resolve o segundo.</p>" +
          "<p>O caminho em destaque é o mais curto em arestas — e não é o mais barato. " +
          "Passe o mouse por um vértice para acender só a vizinhança dele.</p>" +
          G.choice(
            "Rodando BFS a partir de S, o caminho devolvido até T é o de custo 4 (S–A–B–T)?",
            [
              {
                text: "Não: o BFS alcança T pelo nível 2, com <code>S–A–T</code>.",
                ok: true,
                why: "<p>BFS conta arestas. Ele descobre T assim que processa A, e o custo 6 nunca chega a ser comparado com nada.</p>",
              },
              {
                text: "Sim: o BFS percorre todos os caminhos e guarda o de menor soma.",
                why: "<p>O BFS não soma peso nenhum. A fila garante o menor <em>número de arestas</em>, e só isso.</p>",
              },
              {
                text: "Sim, desde que a fila processe B antes de A.",
                why: "<p>Nenhuma ordem de fila conserta isso: com peso, o critério do BFS é o errado — não é a implementação que está torta.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: EDGES }, {
            view: VIEW, directed: true,
            activeEdges: [["S", "A"], ["A", "T"]],
            highlight: ["S", "T"],
          });
        }
      ),
      G.svgStep(
        "BFS: a distância é o nível",
        "<p>Ignorando pesos, BFS a partir de S coloca A e B no nível 1 e T no nível 2. " +
          "A invariante da fila: todo vértice extraído já tem o número mínimo de arestas até S. " +
          "d(T)=2 por hops, mas isso não é o custo ponderado.</p>" +
          "<p>Os arcos aparecem sem rótulo de propósito: neste passo o peso não existe.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, {
            nodes: nodes({
              S: { dist: 0, level: 0, pred: "—" },
              A: { dist: 1, level: 1, pred: "S" },
              B: { dist: 1, level: 1, pred: "S" },
              T: { dist: 2, level: 2, pred: "A" },
            }),
            edges: hops(),
          }, {
            view: VIEW, directed: true,
            marked: ["S", "A", "B"],
            active: ["T"],
          });
        }
      ),
      G.domStep(
        "Dijkstra: pré-condições e invariante",
        "<p>Para custos, usamos Dijkstra. As <span class='accent'>pré-condições</span> e o " +
          "<span class='accent'>invariante</span> vêm antes do relaxamento: sem eles, " +
          "extrair o mínimo da fila não significa distância verdadeira.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "Pré-condições",
            html:
              "Grafo dirigido ou não, a partir de uma origem s. <b>Pesos ≥ 0</b> em toda aresta. " +
              "Peso negativo não é “caso difícil” de Dijkstra: é hipótese violada. O algoritmo roda " +
              "até o fim, com toda a aritmética certa, e devolve um número errado.",
          });
          EX.Content.definition(host, {
            term: "Invariante",
            html:
              "Chame de <b>F</b> o conjunto dos vértices já fechados (aqui a origem se chama S, então " +
              "o conjunto ganha outra letra). Para todo v em F vale <b>d(v) = δ(s,v)</b>: a estimativa " +
              "já é a distância verdadeira. A próxima extração é o vértice fora de F com menor d, e " +
              "relaxar só parte de um vértice recém-fechado.",
          });
          G.legend(host, [
            { color: "var(--green)", label: "fechado: d(v) já é definitivo" },
            { color: "var(--yellow)", label: "vértice do passo atual" },
            { color: "var(--accent)", label: "aberto: d(v) ainda é estimativa" },
            { color: "var(--ink-dim)", label: "fora do passo (ainda ∞ ou já resolvido)" },
          ], { title: "Como ler as cores do trace" });
          // A fila deste algoritmo é de PRIORIDADE (menor d), não a fila FIFO do
          // BFS do passo anterior: mostrar a fila errada aqui já ensinaria errado.
          G.priority(host, [
            { v: "S", key: 0 },
            { v: "A", key: "∞" },
            { v: "B", key: "∞" },
            { v: "T", key: "∞" },
          ], { title: "Fila de prioridade no início do trace", activeRow: 0 });
        }
      ),
      G.svgStep(
        "Inicialização: só S vale 0",
        "<p>d(S)=0 e π(S) indefinido. Os demais começam em ∞: ainda não há caminho conhecido. " +
          "Nenhum vértice está fechado. O layout permanece o mesmo até o fim do trace.</p>" +
          "<p>∞ não quer dizer “inalcançável”; quer dizer “nenhum caminho descoberto até agora”.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, {
            nodes: nodes({
              S: { dist: 0, pred: "—" },
              A: { dist: "∞", pred: "—" },
              B: { dist: "∞", pred: "—" },
              T: { dist: "∞", pred: "—" },
            }),
            edges: EDGES,
          }, { view: VIEW, directed: true, active: ["S"] });
        }
      ),
      G.svgStep(
        "S fecha e relaxa as duas saídas",
        "<p>S tem a menor chave (0), então fecha. Relaxar é testar cada arco que sai dele: " +
          "0+2 &lt; ∞ dá d(A)=2 com π(A)=S; 0+5 &lt; ∞ dá d(B)=5 com π(B)=S.</p>" +
          "<p>T está escurecido porque nenhuma aresta de S o alcança: relaxamento só olha os " +
          "vizinhos do vértice que acabou de fechar, nunca o grafo inteiro.</p>" +
          G.ask(
            "Com d(A)=2 e d(B)=5, qual vértice fecha em seguida — e por que não é o vizinho da aresta mais leve do grafo, A→B de peso 1?",
            "<p>Fecha <code>A</code>, com chave 2. A aresta A→B pesa 1, mas peso de aresta não é chave: " +
              "a chave de B vale 0+5 = 5. O critério é o menor <em>d acumulado desde a origem</em> entre os abertos — " +
              "é isso que separa Dijkstra de um algoritmo guloso sobre arestas.</p>",
            { tag: "Preveja", reveal: "Conferir", hint: "<p>A fila compara valores de <code>d</code>, não pesos de aresta.</p>" }
          ),
        VIEW,
        function (svg) {
          G.drawShortest(svg, {
            nodes: nodes({
              S: { dist: 0, pred: "—" },
              A: { dist: 2, pred: "S", note: "0+2" },
              B: { dist: 5, pred: "S", note: "0+5" },
              T: { dist: "∞", pred: "—" },
            }),
            edges: EDGES,
          }, {
            view: VIEW, directed: true,
            marked: ["S"], highlight: ["A", "B"],
            activeEdges: [["S", "A"], ["S", "B"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Extrair o menor d aberto é seguro",
        "<p>Entre os abertos, A=2 é a menor chave. O argumento tem duas metades. " +
          "Tome qualquer caminho P de S até A e olhe o <em>primeiro</em> vértice u de P que ainda está aberto: " +
          "o pedaço de S até u já foi relaxado, então o custo desse prefixo é d(u) ≥ 2, porque A é o mínimo. " +
          "O resto de P só acrescenta pesos ≥ 0. Logo custo(P) ≥ 2, e nenhuma rota futura pode baratear A.</p>" +
          "<p>Guarde qual metade depende de qual hipótese: “d(u) ≥ 2” vem da extração do mínimo; " +
          "“o resto só acrescenta” vem de <span class='accent'>pesos ≥ 0</span>. É a segunda que o último passo vai quebrar.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, {
            nodes: nodes({
              S: { dist: 0, pred: "—" },
              A: { dist: 2, pred: "S", note: "mín" },
              B: { dist: 5, pred: "S" },
              T: { dist: "∞", pred: "—" },
            }),
            edges: EDGES,
          }, {
            view: VIEW, directed: true,
            marked: ["S"], active: ["A"], highlight: ["B"],
            focus: true,
          });
        }
      ),
      G.domStep(
        "A fecha e barateia B",
        "<p>Com A fechado, relaxamos os arcos que saem dele. A→B: 2+1 = 3, que é melhor que 5, " +
          "então d(B)=3 e π(B) passa de S para A. A→T: 2+4 = 6 melhora ∞, então d(T)=6 e π(T)=A.</p>" +
          "<p>A fila reordena sozinha: agora B=3 é a menor chave e será o próximo fechado.</p>" +
          G.changed(["d(B): 5 → 3", "π(B): S → A", "d(T): ∞ → 6, com π(T) = A"]) +
          G.choice(
            "d(T)=6 já está anotado. Dá para escrever 6 como resposta e parar?",
            [
              {
                text: "Não: T ainda está aberto, então 6 é estimativa, não distância.",
                ok: true,
                why: "<p>Só a extração fecha o valor. Enquanto T estiver na fila, qualquer vértice que feche depois pode relaxar uma aresta que entra em T.</p>",
              },
              {
                text: "Sim: 6 é o menor valor já visto para T.",
                why: "<p>Menor valor já visto não é mínimo. Relaxar é corrigir para baixo enquanto existir rota mais barata — e existe uma, por B.</p>",
              },
              {
                text: "Sim: T só é alcançado a partir de A.",
                why: "<p>Falso no desenho: B→T também entra em T. É justamente essa aresta que vai derrubar d(T) no próximo passo.</p>",
              },
            ],
            { tag: "Decida antes de avançar" }
          ),
        function (host) {
          G.distances(host, [
            { v: "S", d: 0, pred: "—", state: "fechado" },
            { v: "A", d: 2, pred: "S", state: "fechado" },
            { v: "B", d: 3, pred: "A", state: "aberto" },
            { v: "T", d: 6, pred: "A", state: "aberto" },
          ], { activeRow: 2 });
          G.priority(host, [
            { v: "B", key: 3 },
            { v: "T", key: 6 },
          ], { activeRow: 0 });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro previsível",
            html:
              "Atualizar d(B) e <b>esquecer π(B)</b>. O número final sai certo e o caminho sai errado: " +
              "a prova costuma pedir a rota, não só o custo. Quem melhora d melhora também o predecessor.",
          });
        }
      ),
      G.svgStep(
        "B fecha e melhora T",
        "<p>B tem chave 3 e fecha. Relaxar B→T: 3+1 = 4, melhor que os 6 anotados via A, " +
          "então d(T)=4 e π(T) passa a ser B.</p>" +
          "<p>Repare que T já tinha estimativa: relaxar não é “descobrir”, é <em>corrigir para baixo</em> " +
          "enquanto houver rota mais barata.</p>" +
          G.changed(["d(T): 6 → 4", "π(T): A → B"]),
        VIEW,
        function (svg) {
          G.drawShortest(svg, {
            nodes: nodes({
              S: { dist: 0, pred: "—" },
              A: { dist: 2, pred: "S" },
              B: { dist: 3, pred: "A" },
              T: { dist: 4, pred: "B", note: "3+1" },
            }),
            edges: EDGES,
          }, {
            view: VIEW, directed: true,
            marked: ["S", "A"],
            active: ["B"],
            highlight: ["T"],
            activeEdges: [["B", "T"]],
            delta: { nodes: ["T"] },
          });
        }
      ),
      G.svgStep(
        "Reconstruir o caminho por π",
        "<p>T é extraído por último, com d(T)=4. O caminho não sai da fila: sai da cadeia de " +
          "predecessores, lida de trás para frente — T←B, B←A, A←S.</p>" +
          "<p>Invertendo: <span class='ok'>S → A → B → T</span>, custo 2+1+1 = 4. " +
          "A via A→T (custo 6) foi descartada quando d(T) caiu para 4.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, {
            nodes: nodes({
              S: { dist: 0, pred: "—" },
              A: { dist: 2, pred: "S" },
              B: { dist: 3, pred: "A" },
              T: { dist: 4, pred: "B" },
            }),
            edges: EDGES,
          }, {
            view: VIEW, directed: true,
            marked: ["S", "A", "B"],
            active: ["T"],
            activeEdges: [["S", "A"], ["A", "B"], ["B", "T"]],
          });
        }
      ),
      G.domStep(
        "Verificação independente dos caminhos",
        "<p>Há só três caminhos simples de S a T. Somar os pesos lista 6, 4 e 6: o mínimo é 4 " +
          "e coincide com d(T). A reconstrução S–A–B–T não depende da ordem em que T foi " +
          "anotado pela primeira vez (a via A–T, custo 6, foi descartada).</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Caminho", "Custo", "Mínimo?"],
            rows: [
              ["S → A → T", 6, "não"],
              ["S → A → B → T", 4, { html: "<span class='ok'>sim</span>" }],
              ["S → B → T", 6, "não"],
            ],
            activeRow: 1,
          });
          G.distances(host, [
            { v: "S", d: 0, pred: "—", state: "fechado" },
            { v: "A", d: 2, pred: "S", state: "fechado" },
            { v: "B", d: 3, pred: "A", state: "fechado" },
            { v: "T", d: 4, pred: "B", state: "fechado" },
          ], { title: "Distâncias finais", activeRow: 3 });
        }
      ),
      G.svgStep(
        "Armadilha: peso negativo quebra o invariante",
        "<p>Se B→A vale −3, Dijkstra fecha A com d=2 (chave menor que B=4) e nunca reabre A. " +
          "O caminho verdadeiro S–B–A custa 1. A extração gulosa só é correta com pesos ≥ 0: " +
          "um peso negativo pode baratear um vértice já fechado.</p>" +
          "<p>O erro não é de conta, é de hipótese: o algoritmo devolve 2 com toda a aritmética " +
          "certa. Detectar a pré-condição violada é parte da resposta.</p>" +
          G.ask(
            "Qual metade do argumento de correção deixou de valer aqui — a que diz “d(u) ≥ d(A)” ou a que diz “o resto do caminho só acrescenta”?",
            "<p>A segunda. Continua verdade que B estava aberto com chave 4 ≥ 2. O que caiu foi o " +
              "“só acrescenta”: o trecho que falta, B→A, vale −3 e <em>desconta</em>. Por isso S→B→A custa 1 " +
              "e não 4 e pouco. Sem pesos ≥ 0, extrair o mínimo deixa de ser um valor definitivo.</p>",
            {
              tag: "Responda antes de avançar",
              kind: "warn",
              hint: "<p>Escreva o caminho S→B→A e some: 4 + (−3).</p>",
            }
          ),
        VIEW,
        function (svg) {
          var negPos = { S: [140, 210], A: [420, 120], B: [420, 300] };
          G.drawShortest(svg, {
            nodes: nodesFrom(negPos, {
              S: { dist: 0, pred: "—" },
              A: { dist: 2, pred: "S", note: "fechado cedo" },
              B: { dist: 4, pred: "S" },
            }, {
              S: "S — origem.",
              A: "A — fechado com d=2; a rota por B custaria 1 e chega tarde demais.",
              B: "B — ainda aberto quando A fechou.",
            }),
            edges: NEG_EDGES,
          }, {
            view: VIEW, directed: true,
            // sem focus: o grafo do contraexemplo tem só S, A e B, e os três
            // participam do argumento — não há nada a escurecer.
            marked: ["S", "A"],
            active: ["B"],
            activeEdges: [["B", "A"]],
          });
        }
      ),
      G.domStep(
        "Síntese: BFS para hops, Dijkstra para pesos ≥ 0",
        "<p>Use BFS quando cada aresta conta 1. Use Dijkstra quando os pesos são não negativos " +
          "e a chave extraída torna-se distância definitiva. Empate de chaves: qualquer mínimo " +
          "pode ser extraído; as distâncias finais não mudam, os caminhos podem mudar.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilhas de prova",
            html:
              "<b>Peso negativo:</b> Dijkstra pode reportar d(A)=2 quando δ=1. " +
              "<b>Confundir hops com custo:</b> S–A–T tem menos arestas e custo pior. " +
              "<b>Empate:</b> se duas chaves iguais saem da fila, ambas as distâncias estão corretas.",
          });
          G.checklist(host, [
            { text: "d(s)=0 e todo o resto ∞ — ∞ é “ainda não descoberto”, não “inalcançável”", cls: "ok" },
            { text: "fecha sempre o menor d aberto, nunca a aresta mais leve", cls: "ok" },
            { text: "relaxa só os arcos que saem do recém-fechado", cls: "ok" },
            { text: "ao melhorar d, atualiza π na mesma linha", cls: "ok" },
            { text: "lê o caminho de trás para frente por π e soma os pesos para conferir d", cls: "ok" },
            { text: "antes de tudo: confere se todo peso é ≥ 0 (esta é a caixa que a prova gosta de deixar vazia)" },
          ], { title: "Checklist do trace" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "BFS mede arestas; Dijkstra mede soma de pesos ≥ 0 fechando sempre o menor d aberto.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-caminho-minimo",
    num: "10",
    subject: "Grafos",
    section: "Caminhos mínimos e fluxos",
    title: "Caminhos mínimos",
    type: "conceitual",
    tags: ["bfs", "dijkstra", "distância", "relaxamento"],
    hubDesc: "Hops via BFS versus Dijkstra com pesos não negativos, reconstrução e peso negativo.",
    statement:
      "Entenda quando o caminho mínimo é o de menos arestas (BFS) e quando é a menor soma de " +
      "pesos (Dijkstra com pesos ≥ 0), incluindo o invariante dos vértices fechados e a falha com peso negativo.",
    provenance: {
      kind: "conceito",
      sourceId: "aula-caminho-minimo-bfs-dijkstra",
      label: "Caminho mínimo — BFS e Dijkstra",
      exam: null,
      item: null,
    },
    fixture: FIXTURE,
    parts: [{ label: "Guia", build: build }],
  });
})();
