/*
 * gp-p1-22-01-q5 — Algoritmo do diâmetro, com aviso dirigido.
 *
 * O enunciado pede o algoritmo E um exemplo que ilustre CADA etapa. Por isso
 * as quatro BFS de P4 aparecem em quatro passos, uma por vértice, com o
 * caminho que realiza a excentricidade em destaque.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 300];

  var POS = [["1", 100, 150], ["2", 280, 150], ["3", 460, 150], ["4", 640, 150]];
  var EDGE_IDS = ["1-2", "2-3", "3-4"];
  var EDGES = [
    { from: "1", to: "2", id: "1-2", title: "Aresta 1–2: a BFS conta arestas, cada uma vale 1" },
    { from: "2", to: "3", id: "2-3", title: "Aresta 2–3: a BFS conta arestas, cada uma vale 1" },
    { from: "3", to: "4", id: "3-4", title: "Aresta 3–4: a BFS conta arestas, cada uma vale 1" },
  ];

  function num(id) { return Number(id); }
  function dist(a, b) { return Math.abs(num(a) - num(b)); }
  function ecc(src) { return Math.max(dist(src, "1"), dist(src, "4")); }
  function farthest(src) { return dist(src, "1") >= dist(src, "4") ? "1" : "4"; }

  /* Arestas do caminho que realiza ε(src) — é o que o passo põe em foco. */
  function pathEdges(src) {
    var a = num(src), b = num(farthest(src));
    var lo = Math.min(a, b), hi = Math.max(a, b);
    var out = [];
    for (var i = lo; i < hi; i++) out.push(i + "-" + (i + 1));
    return out;
  }

  function bfsNodes(src) {
    return POS.map(function (n) {
      var d = dist(n[0], src);
      var o = { id: n[0], x: n[1], y: n[2], dist: d };
      if (n[0] === src) o.note = "ε=" + ecc(src);
      o.title = n[0] === src
        ? "Vértice " + n[0] + ": raiz desta BFS, ε(" + n[0] + ") = " + ecc(src)
        : "Vértice " + n[0] + ": nível " + d + " da BFS enraizada em " + src;
      return o;
    });
  }

  function plainNodes() {
    return POS.map(function (n) {
      return {
        id: n[0], x: n[1], y: n[2],
        title: "Vértice " + n[0] + " de P4 — grau " +
          (n[0] === "1" || n[0] === "4" ? "1 (ponta)" : "2 (interno)"),
      };
    });
  }

  function bfsStep(src) {
    var alvo = farthest(src);
    var e = ecc(src);
    var extra = src === "1"
      ? "<p>Esta primeira BFS também responde à etapa 1 do algoritmo: ela alcançou os " +
        "4 vértices, portanto <code>G</code> é conexo e o diâmetro é finito.</p>"
      : src === "2"
        ? "<p>Repare que o vértice 1 ficou fora do caminho em destaque: ele está a distância " +
          "1, e quem manda em <code>ε</code> é o <strong>máximo</strong>, não a soma.</p>" +
          G.choice(
            "Se a busca tivesse começado por <code>2</code> e parado aqui, o que se poderia " +
            "afirmar sobre <code>diam(P₄)</code>?",
            [
              { text: "Apenas que <code>2 ≤ diam ≤ 4</code>", ok: true,
                why: "<p>Vale sempre <code>ε(s) ≤ diam(G) ≤ 2·ε(s)</code>: o piso porque o " +
                  "diâmetro é o máximo das excentricidades, e o teto pela desigualdade " +
                  "triangular passando por <code>s</code>. Com <code>ε(2) = 2</code> sai o " +
                  "intervalo <code>[2, 4]</code> — que contém 3, mas não o determina.</p>" },
              { text: "Que <code>diam = 2</code>",
                why: "<p>Este é o erro de parar numa BFS só. <code>ε(2) = 2</code> é a " +
                  "excentricidade <em>de 2</em>; o diâmetro é o máximo sobre <strong>todos</strong> " +
                  "os vértices, e as pontas ainda vão dar 3.</p>" },
              { text: "Que <code>diam = 4</code>",
                why: "<p>4 é só o teto da estimativa <code>2·ε(s)</code>, atingido quando " +
                  "<code>s</code> fica exatamente no meio de um caminho mais longo. Aqui não é " +
                  "o caso.</p>" },
              { text: "Nada: uma BFS não diz nada sobre o diâmetro",
                why: "<p>Diz sim — dá o intervalo <code>[ε(s), 2·ε(s)]</code>. É uma " +
                  "aproximação por fator 2, e é justamente o que a heurística de «duas BFS» " +
                  "explora. Só não é a resposta exata.</p>" },
            ],
            { tag: "Escolha e só então confira" }
          )
        : src === "3"
          ? "<p>Por simetria com o vértice 2, dá 2 de novo. Os dois internos empatam — eles " +
            "formam o <em>centro</em> do grafo.</p>"
          : "<p>Última BFS. Nenhum valor novo aparece: o máximo da coluna ε já está fixado em 3.</p>";
    return G.svgStep(
      "BFS a partir de " + src + ": ε(" + src + ") = " + e,
      "<p>Enraizando a BFS em <code>" + src + "</code>, os níveis saem " +
      POS.map(function (n) { return dist(n[0], src); }).join(", ") +
      " para os vértices 1, 2, 3, 4. A excentricidade é o <strong>maior</strong> nível " +
      "alcançado: <code>ε(" + src + ") = " + e + "</code>, realizada pelo vértice " +
      "<code>" + alvo + "</code> — o caminho em destaque.</p>" + extra,
      VIEW,
      function (svg) {
        G.drawSearch(svg, { nodes: bfsNodes(src), edges: EDGES }, {
          view: VIEW,
          active: [src],
          highlight: [alvo],
          activeEdges: pathEdges(src),
          focus: true,
        });
      }
    );
  }

  function build() {
    return [
      G.domStep(
        "Do que exatamente o diâmetro é o máximo",
        "<p>O diâmetro não se calcula direto: ele é o topo de uma cadeia de três definições, " +
        "e é preciso descer até a base para saber o que o algoritmo tem de computar.</p>" +
        "<p>Repare que o enunciado diz apenas «um grafo», sem dizer se é dirigido. A resolução " +
        "trata o caso <strong>não dirigido e conexo</strong> e registra a variante dirigida " +
        "num passo próprio.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "distância d(u, v)",
            html: "número de arestas do <strong>menor</strong> caminho entre u e v " +
              "(<code>∞</code> se não houver caminho).",
          });
          EX.Content.definition(host, {
            term: "excentricidade ε(v)",
            html: "<code>ε(v) = max<sub>u ∈ V</sub> d(v, u)</code> — a distância do vértice mais " +
              "afastado de v.",
          });
          EX.Content.definition(host, {
            term: "diâmetro e raio",
            html: "<code>diam(G) = max<sub>v</sub> ε(v)</code> e " +
              "<code>rad(G) = min<sub>v</sub> ε(v)</code>. Se algum par for inalcançável, " +
              "o diâmetro é infinito (ou indefinido).",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Consequência prática",
            html: "<p>Computar o diâmetro é computar <strong>todas</strong> as distâncias " +
              "par a par. Todo o algoritmo se resume a escolher a maneira de obtê-las.</p>",
          });
        }
      ),
      G.domStep(
        "O algoritmo: uma BFS enraizada em cada vértice",
        "<p>Como o grafo é não ponderado, a BFS já dá distância mínima: o nível em que a busca " +
        "alcança um vértice <strong>é</strong> a distância até ele. Não é preciso Dijkstra.</p>" +
        "<p>Cada linha 4–6 é uma etapa que o exemplo vai ilustrar em seguida, uma BFS por passo.</p>",
        function (host) {
          EX.Content.code(host, {
            lang: "text",
            code:
              "ENTRADA: G = (V, E) nao ponderado, n = |V|\n" +
              "\n" +
              "1. BFS a partir de um vertice qualquer s\n" +
              "2. se a BFS nao alcancou os n vertices:\n" +
              "3.     devolve INFINITO   (G desconexo)\n" +
              "4. para cada v em V:\n" +
              "5.     nivel <- BFS(G, v)\n" +
              "6.     eps[v] <- max(nivel)          // excentricidade\n" +
              "7. devolve max(eps)                  // diametro\n" +
              "\n" +
              "CUSTO: n execucoes de BFS = O(n * (n + m))",
            active: [4, 5, 6, 7],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Por que a linha 1–3 vem antes",
            html: "<p>Uma única BFS já decide a conexidade <strong>em grafo não dirigido</strong>. " +
              "Sem ela, o algoritmo devolveria um número finito para um grafo com pares " +
              "inalcançáveis — resposta errada, não apenas incompleta.</p>" +
              "<p>Em <em>dígrafo</em> esse atalho não vale: uma BFS dirigida que alcança todo " +
              "mundo prova só que <code>s</code> alcança os demais, não que eles alcançam " +
              "<code>s</code>. O passo do caso dirigido volta a isso.</p>",
          });
        }
      ),
      G.svgStep(
        "O exemplo: o caminho P4",
        "<p>Quatro vértices em linha, três arestas. Escolhido de propósito: <code>P₄</code> é o " +
        "<strong>menor</strong> grafo em que o raio e o diâmetro ficam em " +
        "<code>rad &lt; diam &lt; 2·rad</code> — aqui <code>2</code> e <code>3</code>.</p>" +
        "<p>Em <code>P₃</code> raio e diâmetro já diferem (1 e 2), mas lá " +
        "<code>diam = 2·rad</code>: uma BFS do centro dá 1 e o dobro já entrega a resposta. " +
        "Em <code>P₄</code> isso não funciona, e é justamente por isso que o exemplo ilustra a " +
        "necessidade de <em>repetir</em> a BFS.</p>" +
        G.ask(
          "Antes de calcular: quanto valem o diâmetro e o raio de <code>P₄</code>?",
          "<p><code>diam = 3</code> (das pontas <code>1</code> a <code>4</code>) e " +
          "<code>rad = 2</code> (de qualquer um dos dois internos). Dois valores diferentes " +
          "saindo do mesmo grafo — e nenhuma BFS isolada devolve os dois.</p>",
          { tag: "Preveja antes de rodar", reveal: "Conferir",
            hint: "<p>Qual é o par de vértices mais distante? E qual vértice está mais " +
              "«no meio»?</p>" }
        ) +
        "<p>Nenhuma distância foi calculada ainda. Os quatro passos seguintes executam a " +
        "linha 5 do algoritmo, um vértice de cada vez.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: plainNodes(), edges: EDGES }, {
            view: VIEW, marked: ["1", "2", "3", "4"],
          });
        }
      ),
      bfsStep("1"),
      bfsStep("2"),
      bfsStep("3"),
      bfsStep("4"),
      G.domStep(
        "Linha 7: o máximo da coluna ε",
        "<p>Com as quatro BFS na mesa, a última linha do algoritmo é uma leitura de coluna. " +
        "O maior valor é o diâmetro; o menor, o raio; os vértices que atingem o raio formam " +
        "o centro.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "d(v, 1)", "d(v, 2)", "d(v, 3)", "d(v, 4)", "ε(v)"],
            rows: POS.map(function (n) {
              return [
                n[0],
                String(dist(n[0], "1")), String(dist(n[0], "2")),
                String(dist(n[0], "3")), String(dist(n[0], "4")),
                { html: "<strong>" + ecc(n[0]) + "</strong>" },
              ];
            }),
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Leitura da coluna ε",
            html: "<p><code>diam(P₄) = max{3, 2, 2, 3} = 3</code> · " +
              "<code>rad(P₄) = min{3, 2, 2, 3} = 2</code> · " +
              "centro = <code>{2, 3}</code>, periferia = <code>{1, 4}</code>.</p>",
          });
        }
      ),
      G.domStep(
        "Custo e a alternativa por matriz",
        "<p>São <code>n</code> buscas, cada uma <code>O(n + m)</code> em lista de adjacência, " +
        "logo <code>O(n·(n + m))</code>. Para grafo esparso isso é praticamente " +
        "<code>O(n²)</code>; para grafo denso, <code>O(n³)</code>.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Método", "Quando usar", "Custo"],
            rows: [
              ["BFS de cada vértice", "não ponderado (este caso)", "O(n·(n+m))"],
              ["Dijkstra de cada vértice", "pesos positivos", "O(n·(m + n log n))"],
              [{ html: "Floyd–Warshall" }, "matriz densa, pesos quaisquer sem ciclo negativo", "O(n³)"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Depois de Floyd–Warshall",
            html: "<p>Com a matriz <code>D</code> pronta, <code>ε(v)</code> é o máximo da " +
              "<strong>linha</strong> v e o diâmetro é o máximo da matriz inteira — desde que " +
              "nenhum <code>D[u][v]</code> tenha ficado infinito.</p>",
          });
        }
      ),
      G.domStep(
        "Caso dirigido e caso desconexo",
        "<p>O mesmo esqueleto vale, trocando a BFS por uma BFS <strong>dirigida</strong> (que " +
        "só segue arcos no sentido da seta). O que muda é a chance de encontrar par " +
        "inalcançável — e, com ela, o atalho das linhas 1–3.</p>" +
        G.ask(
          "Num dígrafo, uma BFS dirigida a partir de <code>s</code> alcançou os n vértices. " +
          "Isso garante diâmetro finito?",
          "<p><strong>Não.</strong> Isso só prova que <code>s</code> alcança todo mundo — é " +
          "conexidade <em>a partir de s</em>, não conexidade forte. Em " +
          "<code>s → u</code>, <code>s → v</code> a BFS de <code>s</code> alcança tudo, mas " +
          "<code>d(u, v) = ∞</code>. Num dígrafo o atalho correto é testar f-conexidade " +
          "(uma busca em <code>G</code> e outra em <code>G</code> transposto, a partir do " +
          "mesmo <code>s</code>) — ou simplesmente deixar o laço das linhas 4–6 detectar " +
          "qualquer <code>ε(v)</code> infinito.</p>",
          { tag: "Armadilha do caso dirigido", reveal: "Conferir", kind: "warn",
            hint: "<p>Alcançar todo mundo a partir de <code>s</code> é o mesmo que todo mundo " +
              "alcançar <code>s</code>?</p>" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Situação", "Efeito sobre ε e sobre o diâmetro"],
            rows: [
              ["não dirigido e conexo", "todas as distâncias finitas; diâmetro finito"],
              ["não dirigido e desconexo", "existe par sem caminho ⇒ diâmetro infinito"],
              ["dígrafo fortemente conexo", "todas as distâncias finitas; d(u,v) PODE diferir de d(v,u)"],
              ["dígrafo não fortemente conexo", "algum ε(v) infinito ⇒ diâmetro infinito"],
            ],
            activeRow: 3,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Ambiguidade leve do enunciado",
            html: "O enunciado não diz se G é dirigido. A resolução cobre o caso não dirigido " +
              "conexo, apresenta o algoritmo em forma independente disso e registra a variante " +
              "dirigida — que só é finita para grafos f-conexos.",
          });
        }
      ),
      G.domStep(
        "Armadilhas de questão de diâmetro",
        "<p>As três primeiras trocam a definição; a última troca o algoritmo.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 1 — confundir com o maior caminho simples",
            html: "<p>Diâmetro é o maior dos <strong>menores</strong> caminhos. Num ciclo " +
              "<code>C₆</code>, o maior caminho simples tem 5 arestas, mas o diâmetro é 3.</p>",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 2 — usar DFS no lugar de BFS",
            html: "<p>A DFS não dá distância mínima: a profundidade em que ela encontra um " +
              "vértice depende da ordem da lista de adjacência. Só a BFS garante que o nível " +
              "é <code>d(v, u)</code>.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro 3 — parar em uma BFS só",
            html: "<p>Uma BFS dá <code>ε(s)</code> de um único vértice, e " +
              "<code>ε(s) ≤ diam(G) ≤ 2·ε(s)</code> — é apenas uma estimativa. Em " +
              "<code>P₄</code>, começar por 2 daria 2 em vez de 3.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro 4 — aplicar BFS em grafo ponderado",
            html: "<p>Com pesos, nível de BFS deixa de ser distância. Aí a etapa 5 vira " +
              "Dijkstra (pesos positivos) ou Floyd–Warshall.</p>",
          });
        }
      ),
      G.domStep(
        "Resposta final e checklist",
        "<p>O método pedido é «uma BFS por vértice», com a checagem de conexidade na frente e " +
        "o máximo das excentricidades no fim.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html:
              "<p><strong>Algoritmo.</strong> (1) BFS de um vértice qualquer; se não alcançar " +
              "os <code>n</code> vértices, devolva infinito. (2) Para cada <code>v ∈ V</code>, " +
              "rode BFS e faça <code>ε(v) =</code> maior nível. (3) Devolva " +
              "<code>diam(G) = max<sub>v</sub> ε(v)</code>. Custo <code>O(n·(n + m))</code>.</p>" +
              "<p><strong>Exemplo.</strong> Em <code>P₄</code>: ε(1)=3, ε(2)=2, ε(3)=2, ε(4)=3 " +
              "⇒ <code>diam = 3</code> (e raio 2, centro {2,3}).</p>" +
              "<p>Se <code>G</code> for desconexo — ou um dígrafo com par inalcançável — o " +
              "diâmetro é infinito.</p>",
          });
          G.checklist(host, [
            { text: "defini a cadeia inteira antes do pseudocódigo: d → ε → diam", cls: "ok" },
            { text: "tratei o caso degenerado (desconexo / par inalcançável) antes do custo", cls: "ok" },
            { text: "uma BFS por vértice, ε(v) = maior nível — e não uma BFS só", cls: "ok" },
            { text: "usei BFS porque o grafo é NÃO ponderado; com pesos seria Dijkstra", cls: "ok" },
            { text: "ilustrei cada etapa num exemplo mínimo que ainda distingue: P₄", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Quando a questão pedir «um algoritmo para calcular X», entregue sempre " +
              "as quatro peças, nesta ordem:</p>" +
              "<pre class='formula'>definição de X  →  pseudocódigo numerado  →\ncaso degenerado (∞ / vazio)  →  custo  →  exemplo pequeno</pre>" +
              "<p>Escolha o exemplo <strong>mínimo que ainda distingue</strong> os conceitos: " +
              "<code>P₄</code> serve porque diâmetro e raio diferem nele. Um triângulo, em que " +
              "tudo vale 1, não ilustraria etapa nenhuma.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-01-q5",
    num: "5",
    subject: "Grafos",
    section: "Prova 1 · 2022/1",
    title: "Algoritmo do diâmetro",
    type: "computacional",
    tags: ["gr-eccentricity", "gr-diameter", "gr-bfs"],
    hubDesc: "Calcular o diâmetro por BFS em cada vértice, com exemplo P4.",
    statement:
      "<p>Forneça um algoritmo (passo a passo) para calcular o diâmetro de um grafo. " +
      "Apresente um exemplo que ilustre cada uma das etapas do método descrito.</p>" +
      "<p>O enunciado não distingue dirigido/não dirigido. A resolução trata o caso conexo não dirigido e registra a variante dirigida.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-01-q5",
      label: "1ª avaliação 2022/1 · Q5",
      exam: "p1-22-01",
      item: "q5",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
