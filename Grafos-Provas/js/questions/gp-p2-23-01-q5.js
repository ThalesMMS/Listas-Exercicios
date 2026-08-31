/*
 * gp-p2-23-01-q5.js — Caminhos disjuntos em arestas; exemplo G4 de B a D.
 *
 * Roteiro: modelagem (capacidade 1) → algoritmo → instância → um aumentante por
 * passo com focus → residual travada → corte de 2 arestas como certificado.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODES = [
    { id: "A", x: 200, y: 70, title: "A — só recebe de B e só alcança E: todo caminho por A passa depois por E" },
    { id: "B", x: 400, y: 70, role: "source", title: "B — origem u: outdegree 3, logo o limite por saída é 3" },
    { id: "E", x: 200, y: 210, title: "E — recebe de B e de A; é o único acesso direto a D pela esquerda" },
    { id: "F", x: 400, y: 210, title: "F — recebe de B e de E; única porta para C" },
    { id: "C", x: 580, y: 210, title: "C — recebe só de F; único acesso a D pela direita" },
    { id: "D", x: 400, y: 360, role: "sink", title: "D — destino v: indegree 2 (E→D e C→D), logo o limite por entrada é 2" },
  ];

  /*
   * `title` descreve o arco antes de rodar o algoritmo; `done` descreve o desfecho.
   * Usar o texto do desfecho no passo da instância entregaria a resposta antes da
   * pergunta "por que não podem ser 3 caminhos?". Pelo mesmo motivo `done` fala só
   * de saturação: quem entra no corte é assunto de cutEdges, usado apenas no passo
   * do certificado — no passo da residual a pergunta é justamente essa.
   */
  var CAP = [
    { from: "B", to: "A", capacity: 1,
      title: "B→A: capacidade 1 — cada arco pode ser usado por no máximo um caminho",
      done: "B→A: fluxo final 0. Sobrou livre, mas de A só se chega a E, que já esgotou a saída para D" },
    { from: "B", to: "E", capacity: 1,
      title: "B→E: capacidade 1, uma das três saídas de B",
      done: "B→E: satura no 1º caminho" },
    { from: "B", to: "F", capacity: 1,
      title: "B→F: capacidade 1, uma das três saídas de B",
      done: "B→F: satura no 2º caminho" },
    { from: "A", to: "E", capacity: 1,
      title: "A→E: capacidade 1 — o desvio B→A→E chega ao mesmo E, gastando um arco a mais",
      done: "A→E: fluxo final 0 nesta decomposição; trocar B→E por B→A→E daria solução igualmente válida" },
    { from: "E", to: "F", capacity: 1,
      title: "E→F: capacidade 1, a ligação interna entre os dois ramos",
      done: "E→F: fluxo final 0 — sobra folga 1, então na residual ainda se anda de E para F" },
    { from: "E", to: "D", capacity: 1,
      title: "E→D: capacidade 1 — um dos dois arcos que entram em D",
      done: "E→D: satura no 1º caminho — o acesso esquerdo a D fecha aqui" },
    { from: "F", to: "C", capacity: 1,
      title: "F→C: capacidade 1, única saída de F",
      done: "F→C: satura no 2º caminho — única saída de F, agora esgotada" },
    { from: "C", to: "D", capacity: 1,
      title: "C→D: capacidade 1 — o outro arco que entra em D",
      done: "C→D: satura no 2º caminho — é o acesso direito a D" },
  ];

  var P1 = [["B", "E"], ["E", "D"]];
  var P2 = [["B", "F"], ["F", "C"], ["C", "D"]];
  var S_SIDE = ["B", "A", "E", "F"];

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

  function flowOn(pairs, done) {
    var key = {};
    (pairs || []).forEach(function (p) { key[p[0] + "|" + p[1]] = 1; });
    return CAP.map(function (e) {
      var c = G.clone(e);
      c.flow = key[e.from + "|" + e.to] || 0;
      if (done && c.done) c.title = c.done;
      delete c.done;
      return c;
    });
  }

  /*
   * Só no passo do certificado os arcos ganham o papel de fronteira. Dizer isso
   * antes (no passo da residual) responderia a pergunta que aquele passo faz.
   */
  function cutEdges() {
    var role = {
      "E|D": "E→D: saturado e cruzando de S para T — é um dos dois arcos do corte",
      "F|C": "F→C: saturado e cruzando de S para T — é o outro arco do corte",
      "C|D": "C→D: C e D estão ambos em T; o arco não cruza a fronteira e não conta",
    };
    return flowOn(P1.concat(P2), true).map(function (e) {
      var r = role[e.from + "|" + e.to];
      if (!r) return e;
      var c = G.clone(e);
      c.title = r;
      return c;
    });
  }

  function augStep(title, body, pairs, path, edges, done) {
    return G.svgStep(title, body, VIEW, function (svg) {
      G.drawFlow(svg, { nodes: NODES, edges: flowOn(pairs, done) }, {
        view: VIEW, directed: true, active: path, activeEdges: edges, focus: true,
      });
    });
  }

  function build() {
    return [
      G.domStep(
        "Traduzir “disjunto em arestas” para uma restrição de capacidade",
        "<p>A pergunta é combinatória, mas há uma tradução exata para fluxo. “Dois caminhos não " +
          "compartilham aresta” é a mesma coisa que “nenhuma aresta é usada mais de uma vez”, e isso é " +
          "literalmente <strong>capacidade 1 em cada arco</strong>.</p>" +
          "<p>O que faz a tradução funcionar é o <em>teorema da integralidade</em>: com capacidades " +
          "inteiras, Ford-Fulkerson produz fluxo inteiro; com capacidades 1, cada arco carrega 0 ou 1, e a " +
          "decomposição do fluxo em caminhos devolve exatamente caminhos que não repetem arco.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "Teorema de Menger (versão arco-disjunta e dirigida)",
            html: "O número máximo de caminhos arco-disjuntos de u a v é igual ao número mínimo de arcos " +
              "que é preciso remover para desconectar v de u. Em linguagem de fluxo: " +
              "<strong>fluxo máximo = capacidade do corte mínimo</strong>. É por isso que o mesmo algoritmo " +
              "responde à pergunta <em>e</em> prova que a resposta é máxima.",
          });
          EX.Content.table(host, {
            headers: ["peça do problema", "no modelo de fluxo"],
            rows: [
              ["V", "os mesmos vértices, sem duplicar nada"],
              ["A", "os mesmos arcos, cada um com capacidade 1"],
              ["u (origem)", "fonte s da rede"],
              ["v (destino)", "sumidouro t da rede"],
              ["nº de caminhos arco-disjuntos", "valor do fluxo máximo"],
              ["certificado de máximo", "corte mínimo (conjunto de arcos a remover)"],
            ],
          });
        }
      ),
      G.domStep(
        "O algoritmo, etapa por etapa",
        "<p>Cinco etapas; as três primeiras são construção e as duas últimas são o que se entrega na " +
          "resposta — o número <em>e</em> os caminhos.</p>" +
          "<p>Sobre o custo: Edmonds-Karp é O(|V||A|²) no caso geral, mas aqui o valor do fluxo é no máximo " +
          "min(outdeg(u), indeg(v)) ≤ |A|, e cada aumentante custa uma BFS O(|V| + |A|). Logo o total é " +
          "O(|A|·F) ⊆ O(|A|²) — a versão simples de Ford-Fulkerson já basta, porque capacidades unitárias " +
          "impedem o comportamento patológico.</p>" +
          choice("O enunciado pede disjunção <em>em arestas</em>. Qual modelo responde exatamente a isso?",
            [
              { text: "Capacidade 1 em cada arco; nenhum vértice é alterado", ok: true,
                why: "<p>a restrição “nenhuma aresta usada duas vezes” é literalmente c(u,v) = 1. " +
                  "Os vértices continuam podendo ser atravessados por vários caminhos.</p>" },
              { text: "Dividir cada vértice interno em v<sub>in</sub> → v<sub>out</sub> com capacidade 1",
                why: "<p>esse é o modelo de disjunção em <em>vértices</em>: ele proíbe dois caminhos de " +
                  "passarem pelo mesmo vértice, o que o enunciado não pediu. Em geral devolve um número " +
                  "menor ou igual — modelo diferente, pergunta diferente.</p>" },
              { text: "Capacidade igual ao peso da aresta, como num problema de fluxo comum",
                why: "<p>não há peso aqui, e usar capacidade maior que 1 deixaria dois caminhos " +
                  "compartilharem a mesma aresta — que é exatamente o que se quer proibir.</p>" },
            ], { tag: "Escolha antes de continuar" }),
        function (host) {
          EX.Content.table(host, {
            headers: ["#", "etapa", "custo"],
            rows: [
              ["1", "atribuir capacidade 1 a todo arco; fonte = u, sumidouro = v", "O(|A|)"],
              ["2", "BFS na rede residual procurando um caminho de u a v", "O(|V| + |A|) por iteração"],
              ["3", "empurrar δ = 1 pelo caminho; repetir 2 enquanto houver caminho", "≤ F iterações"],
              ["4", "F = valor do fluxo = número máximo de caminhos arco-disjuntos", "—"],
              ["5", "decompor o fluxo: seguir arcos com f = 1 de u até v, F vezes", "O(|V|·F)"],
            ],
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: modelar o problema errado",
            html: "Se o enunciado pedisse caminhos disjuntos em <strong>vértices</strong>, o modelo seria " +
              "outro: cada vértice interno vira dois (v<sub>in</sub> → v<sub>out</sub> com capacidade 1) " +
              "para impedir que dois caminhos passem pelo mesmo vértice. Aqui o pedido é " +
              "<em>em arestas</em>, então <strong>não se divide vértice nenhum</strong>. " +
              "Vale sempre a desigualdade <em>vértice-disjuntos ≤ arco-disjuntos</em>, e ela costuma ser " +
              "estrita — dois caminhos podem cruzar num vértice sem repetir aresta. " +
              "Neste exemplo específico os dois números calham de dar 2, mas isso é coincidência da " +
              "instância: entregar o modelo errado continua sendo erro de método.",
          });
        }
      ),
      G.svgStep(
        "Instância: G4, de B até D, todo arco com capacidade 1",
        "<p>Mesmos 6 vértices e 8 arcos de G4; os rótulos passam a ser <code>fluxo/capacidade</code>, " +
          "começando em <code>0/1</code>. B é a origem (verde) e D o destino (vermelho).</p>" +
          "<p>Antes de rodar qualquer coisa, dois limitantes fáceis: saem 3 arcos de B e entram apenas " +
          "<strong>2</strong> em D (E→D e C→D). Logo F ≤ min(3, 2) = <strong>2</strong>. Se o algoritmo " +
          "devolver 2, já sabemos que é ótimo.</p>" +
          ask("Saem 3 arcos de B. Por que a resposta não pode ser 3?",
              "<p>Porque todo caminho tem de <em>terminar</em> em D, e só dois arcos entram em D. Como os " +
              "caminhos são arco-disjuntos, cada um consome um arco de entrada diferente: no máximo 2. " +
              "Limitantes por entrada e por saída valem sempre; use o menor.</p>",
              { hint: "<p>Não olhe para onde os caminhos começam. Olhe para onde eles são obrigados a " +
                "terminar.</p>" }),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: NODES, edges: flowOn() }, { view: VIEW, directed: true });
        }
      ),
      augStep(
        "1º caminho: B→E→D, δ = 1",
        "<p>É o mais curto que a BFS encontra (2 arcos). Empurrar δ = 1 satura B→E e E→D de uma vez — com " +
          "capacidade unitária, todo arco do caminho satura simultaneamente.</p>" +
          "<p>Fluxo = 1. E→D saturado significa que o acesso esquerdo a D acabou: qualquer outro caminho " +
          "terá que entrar em D por C.</p>",
        P1, ["B", "E", "D"], P1
      ),
      augStep(
        "2º caminho: B→F→C→D, δ = 1",
        "<p>A BFS não acha mais nada com 2 arcos, então aceita o de 3. Nenhum arco deste caminho foi usado " +
          "pelo primeiro — é exatamente a disjunção que o problema pede, garantida pela capacidade 1.</p>" +
          "<p>Fluxo = <strong>2</strong>, que é o limitante que já tínhamos previsto — então é possível " +
          "parar aqui com uma justificativa, e não com um “não achei mais”. Sobra o arco B→A sem uso; o " +
          "próximo passo mostra, na rede residual, por que ele não vira um terceiro caminho.</p>",
        P1.concat(P2), ["B", "F", "C", "D"], P2, true
      ),
      G.svgStep(
        "A busca trava: de B só se alcança {B, A, E, F}",
        "<p>Rede residual do fluxo 2. De B sobra apenas B→A (folga 1); de A vai-se a E; de E sobra E→F. " +
          "Daí não se avança mais: os três arcos saturados da rede — E→D, F→C e C→D — sumiram do sentido " +
          "direto, e os reversos só voltam para dentro do conjunto já alcançado.</p>" +
          "<p>D é inalcançável: não existe terceiro caminho. Sem essa verificação, “achei 2” é chute; com " +
          "ela, é demonstração.</p>" +
          ask("Se você tivesse de separar B de D <em>removendo arcos</em>, quais removeria — e por que " +
              "dois bastam?",
              "<p><code>E→D</code> e <code>F→C</code>: são exatamente os arcos que saem do conjunto " +
              "alcançável {B, A, E, F} para o resto. Cuidado com o <code>C→D</code>: ele também está " +
              "saturado, mas sai de C, que já está do lado de lá — saturado não é sinônimo de " +
              "fronteira. Dois bastam porque o fluxo vale 2, e por Menger nenhum corte pode ficar " +
              "abaixo do fluxo — nem o fluxo acima do menor corte. O próximo passo desenha esse corte.</p>",
              { hint: "<p>Olhe a fronteira do conjunto que a busca alcançou: quais arcos a atravessam " +
                "para fora?</p>", tag: "Preveja antes de avançar" }),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: NODES, edges: flowOn(P1.concat(P2), true) }, {
            view: VIEW, directed: true, residual: true,
            highlight: S_SIDE, dim: ["C", "D"],
          });
        }
      ),
      G.svgStep(
        "Certificado de Menger: 2 arcos separam B de D",
        "<p>Tomando S = {B, A, E, F} (o alcançável na residual) e T = {C, D}, os únicos arcos que " +
          "atravessam de S para T são <strong>E→D</strong> e <strong>F→C</strong>, tracejados.</p>" +
          "<p>Removê-los desconecta D de B — é impossível fazer isso com um só arco. Corte de tamanho 2 e " +
          "fluxo 2: pelo teorema de Menger, os dois valores coincidem e a resposta está provada, não " +
          "apenas encontrada.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: NODES, edges: cutEdges() }, {
            view: VIEW, directed: true,
            cut: { nodes: S_SIDE },
            highlight: S_SIDE,
          });
          legend(svg, [
            { color: "var(--green)", label: "origem B" },
            { color: "var(--red)", label: "destino D" },
            { kind: "cut", label: "corte mínimo" },
          ]);
        }
      ),
      G.domStep(
        "Decompor o fluxo nos caminhos",
        "<p>A etapa 5 do algoritmo: partindo de B, siga sempre um arco com f = 1 até chegar em D, zere esse " +
          "caminho e repita. Duas passagens esgotam o fluxo.</p>",
        function (host) {
          G.flowTable(host, flowOn(P1.concat(P2), true), { title: "Fluxo final (0/1 por arco)" });
          EX.Content.table(host, {
            headers: ["caminho", "arcos usados", "arcos em comum com o outro"],
            rows: [
              ["B→E→D", "B→E, E→D", "nenhum"],
              ["B→F→C→D", "B→F, F→C, C→D", "nenhum"],
            ],
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "A solução não é única — o número é",
            html: "Trocar o primeiro caminho por <strong>B→A→E→D</strong> dá outro par igualmente válido " +
              "(usa B→A e A→E no lugar de B→E). O que a questão pede, e o que é único, é o " +
              "<em>número máximo</em> F = 2. Não perca ponto tentando justificar “o” conjunto de caminhos " +
              "como se fosse o único possível.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Método geral e o resultado no exemplo pedido.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "<strong>Método:</strong> dê capacidade 1 a todo arco, tome u como fonte e v como " +
              "sumidouro, rode fluxo máximo (Edmonds-Karp, O(|A|·F) com capacidades unitárias) e decomponha " +
              "o fluxo; o valor F é o número máximo de caminhos arco-disjuntos, e o corte mínimo é o " +
              "certificado (Menger).<br>" +
              "<strong>Exemplo (G4, de B a D):</strong> F = <strong>2</strong>, com os caminhos " +
              "<strong>B→E→D</strong> e <strong>B→F→C→D</strong>; corte mínimo {E→D, F→C}, de tamanho 2.",
          });
          checklist(host, [
            { text: "modelo declarado: capacidade 1 por arco, nenhum vértice dividido", cls: "ok" },
            { text: "F = 2 bate com o limitante min(outdeg(B), indeg(D)) = min(3, 2)", cls: "ok" },
            { text: "os dois caminhos exibidos não compartilham nenhuma aresta", cls: "ok" },
            { text: "BFS na residual final não alcança D: não há terceiro caminho", cls: "ok" },
            { text: "corte {E→D, F→C} de tamanho 2 = F: certificado de Menger", cls: "ok" },
            { text: "resposta entrega o método, o número e o exemplo com as etapas", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>“Disjuntos em <em>arestas</em>” ⇒ capacidade 1 nos arcos, vértices intactos. " +
              "“Disjuntos em <em>vértices</em>” ⇒ divide cada vértice interno em dois.</li>" +
              "<li>Estime o teto antes de calcular: F ≤ min(outdeg(u), indeg(v)). Muitas vezes ele já " +
              "casa com a resposta.</li>" +
              "<li>Não pare no número: exiba os caminhos (decomposição) e o corte (prova de máximo).</li>" +
              "<li>Grafo não dirigido? A mesma receita vale, com capacidade 1 em cada sentido.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-23-01-q5",
    num: "5",
    subject: "Grafos",
    section: "Prova 2 · 2023/1",
    title: "Caminhos disjuntos em arestas",
    type: "computacional",
    tags: ["caminhos-disjuntos", "fluxo", "modelagem"],
    hubDesc: "Fluxo unitário e decomposição F=2 de B a D no G4 desta prova.",
    statement:
      "<p>Forneça um algoritmo (passo a passo) para determinar o número máximo de caminhos disjuntos em arestas existentes entre dois vértices em um grafo direcionado. Apresente um exemplo que ilustre cada uma das etapas do método proposto.</p>" +
      "<p>Exemplo desta edição: G4 (A–F) de B a D. Arcos B→A, B→E, B→F, A→E, E→F, E→D, F→C, C→D.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-23-01-q5",
      label: "2ª avaliação 2023/1 · Q5",
      exam: "p2-23-01",
      item: "q5",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
