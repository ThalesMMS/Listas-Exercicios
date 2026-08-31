/*
 * gp-p1-23-01-q5 — Algoritmo: grafo conexo bipartido (BFS 2-coloração).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [700, 380];

  var TONE = ["cyan", "orange"];

  // Exemplo positivo: C4. Coordenadas fixas nos quatro passos do trace.
  var C4_NODES = [
    { id: "1", x: 200, y: 90 },
    { id: "2", x: 500, y: 90 },
    { id: "3", x: 500, y: 290 },
    { id: "4", x: 200, y: 290 },
  ];
  var C4_EDGES = [
    { from: "1", to: "2", id: "12", title: "aresta 1–2" },
    { from: "2", to: "3", id: "23", title: "aresta 2–3" },
    { from: "3", to: "4", id: "34", title: "aresta 3–4" },
    { from: "4", to: "1", id: "41", title: "aresta 4–1" },
  ];

  /*
   * Exemplo negativo: C5 (ciclo ímpar). ATENÇÃO ao detalhe que já foi errado
   * aqui: a BFS a partir de A abre B e E no MESMO nível, então a propagação
   * não percorre o ciclo em fila indiana. As cores ficam A=0, B=E=1, C=D=0 e
   * o conflito aparece na aresta C–D — a que fecha o ciclo NA BFS. Marcar
   * E–A seria a resposta de uma DFS, não deste algoritmo.
   */
  var C5_NODES = [
    { id: "A", x: 350, y: 60 },
    { id: "B", x: 474, y: 150 },
    { id: "C", x: 427, y: 296 },
    { id: "D", x: 273, y: 296 },
    { id: "E", x: 226, y: 150 },
  ];
  var C5_EDGES = [
    { from: "A", to: "B", id: "AB", title: "A–B: níveis 0 e 1, cores diferentes" },
    { from: "B", to: "C", id: "BC", title: "B–C: níveis 1 e 2, cores diferentes" },
    { from: "C", to: "D", id: "CD", kind: "cut", dashed: true,
      title: "Aresta de fechamento na BFS: C e D estão os dois no nível 2, com a mesma cor" },
    { from: "D", to: "E", id: "DE", title: "D–E: níveis 2 e 1, cores diferentes" },
    { from: "E", to: "A", id: "EA", title: "E–A: níveis 1 e 0, cores diferentes — sem conflito" },
  ];

  /*
   * Aplica o estado atual da coloração: vértice sem cor fica neutro (e é
   * escurecido com `dim`), vértice colorido recebe a cor da sua parte e a
   * anotação "cor 0" / "cor 1".
   */
  function painted(base, colors, opts) {
    /*
     * `parts: false` no exemplo que será REJEITADO: lá a cor é só uma tentativa
     * do algoritmo, e chamar de "parte V₀" afirmaria uma bipartição que não
     * existe. O tooltip precisa descrever o estado DESTE passo.
     */
    var parts = !(opts && opts.parts === false);
    return base.map(function (n) {
      var c = G.clone(n);
      var v = colors[n.id];
      if (v != null) {
        c.color = TONE[v];
        c.note = "cor " + v;
        c.title = parts
          ? n.id + " — parte " + (v === 0 ? "V₀" : "V₁")
          : n.id + " — a busca atribuiu a cor " + v;
      } else {
        c.title = n.id + " — ainda sem cor";
      }
      return c;
    });
  }

  function uncolored(base, colors) {
    var out = [];
    base.forEach(function (n) {
      if (colors[n.id] == null) out.push(n.id);
    });
    return out;
  }

  function c4(colors, opts) {
    var o = { view: VIEW, dim: uncolored(C4_NODES, colors) };
    for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
    return function (svg) {
      G.drawColoring(svg, { nodes: painted(C4_NODES, colors), edges: C4_EDGES }, o);
    };
  }

  var PSEUDO =
    "bipartido(G, s):\n" +
    "  para todo v em V: cor[v] <- indefinido\n" +
    "  cor[s] <- 0\n" +
    "  F <- fila vazia; enfileira(F, s)\n" +
    "  enquanto F nao vazia:\n" +
    "    u <- desenfileira(F)\n" +
    "    para cada w vizinho de u:\n" +
    "      se cor[w] = indefinido:\n" +
    "        cor[w] <- 1 - cor[u]\n" +
    "        enfileira(F, w)\n" +
    "      senao se cor[w] = cor[u]:\n" +
    "        devolve \"NAO e bipartido\"\n" +
    "  devolve (V0, V1)";

  function build() {
    return [
      G.domStep(
        "Traduz “bipartido” em algo que a busca sabe testar",
        "<p>Bipartido significa partir V em V₀ e V₁ de modo que <strong>toda</strong> aresta " +
        "tenha uma ponta em cada parte. Isso é exatamente pintar os vértices com duas cores " +
        "sem que uma aresta una cores iguais. Logo:</p>" +
        "<pre class='formula'>G bipartido ⇔ G é 2-colorável ⇔ G não tem ciclo de comprimento ímpar</pre>" +
        "<p>A vantagem é que a segunda forma é construtiva: a cor de um vértice fica forçada " +
        "assim que a de um vizinho é escolhida.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "2-coloração por propagação",
            html: "Escolha uma cor para a raiz s. A partir daí, todo vizinho de um vértice " +
              "de cor <code>x</code> é obrigado a receber <code>1 − x</code>. Não há escolha " +
              "livre: ou a propagação termina, ou ela se contradiz.",
          });
          G.legend(host, [
            { color: "var(--cyan)", label: "cor 0 — parte V₀" },
            { color: "var(--orange)", label: "cor 1 — parte V₁" },
            { color: "var(--ink-dim)", label: "ainda sem cor" },
            { color: "var(--red)", label: "aresta que gera conflito" },
          ], { title: "Como ler os diagramas" });
        }
      ),
      G.domStep(
        "O algoritmo: BFS que colore ao descobrir",
        "<p>Uma BFS comum, com uma linha a mais: no momento de descobrir o vizinho, pinte-o " +
        "com a cor oposta; se ele já tiver cor, confira. Como G é conexo, uma única busca " +
        "a partir de qualquer s alcança todos os vértices.</p>",
        function (host) {
          EX.Content.code(host, { code: PSEUDO, lang: "text", active: [8, 9, 10, 11, 12] });
          EX.Content.table(host, {
            headers: ["Linha", "Papel"],
            rows: [
              ["3", "escolhe arbitrariamente a cor da raiz (a outra opção só troca V₀ com V₁)"],
              ["8–10", "descoberta: a cor do vizinho é forçada, e ele entra na fila"],
              ["11–12", "verificação: vizinho já colorido com a MESMA cor ⇒ rejeita"],
              ["13", "sem conflito em nenhuma aresta ⇒ as duas cores são as partes"],
            ],
          });
        }
      ),
      G.svgStep(
        "Trace em C₄ · linha 3: pinta a raiz",
        "<p>Tomemos s = 1 e cor[1] = 0. Os demais continuam indefinidos (escuros). " +
        "Essa escolha é livre — trocar 0 por 1 apenas renomearia as partes.</p>" +
        "<p>Fila: [1].</p>",
        VIEW,
        c4({ "1": 0 }, { active: ["1"] })
      ),
      G.svgStep(
        "Trace em C₄ · linhas 8–10: os vizinhos de 1",
        "<p>Desenfileira 1 e olha seus vizinhos 2 e 4: ambos sem cor, então recebem " +
        "1 − 0 = <strong>1</strong> e entram na fila. Repare que nada foi <em>escolhido</em> " +
        "aqui: a cor 1 foi imposta pela aresta.</p>" +
        "<p>Fila: [2, 4].</p>",
        VIEW,
        c4({ "1": 0, "2": 1, "4": 1 }, { active: ["1"], activeEdges: ["12", "41"] })
      ),
      G.svgStep(
        "Trace em C₄ · o vizinho que ainda não tinha cor",
        "<p>Desenfileira 2. Seu vizinho 1 já tem cor 0 ≠ 1: sem conflito, segue. " +
        "O vizinho 3 está indefinido, então recebe 1 − 1 = <strong>0</strong>. " +
        "Todos os quatro vértices já têm cor.</p>" +
        "<p>Fila: [4, 3].</p>" +
        G.ask(
          "Sobrou uma aresta que o algoritmo ainda não olhou. Qual é, e o que vai acontecer nela?",
          "<p>É a aresta <code>3–4</code>. Ela será examinada quando 4 sair da fila, e seus " +
          "dois extremos <em>já</em> estarão coloridos — cor[3] = 0 e cor[4] = 1. " +
          "Cores diferentes: nada é rejeitado. É exatamente aqui que mora a confusão do " +
          "próximo passo, então guarde a diferença entre “já colorido” e “colorido igual”.</p>",
          { tag: "Preveja antes de avançar", reveal: "Conferir",
            hint: "<p>Três das quatro arestas já foram usadas para descobrir alguém. Qual sobrou?</p>" }
        ),
        VIEW,
        c4({ "1": 0, "2": 1, "4": 1, "3": 0 }, { active: ["2"], activeEdges: ["23"] })
      ),
      G.svgStep(
        "Trace em C₄ · linha 11: a aresta que fecha o ciclo",
        "<p>Este é o passo que decide. Ao desenfileirar 4, o vizinho 3 <em>já</em> tem cor — " +
        "então caímos na verificação: cor[3] = 0 e cor[4] = 1 são diferentes, a aresta 4–3 " +
        "liga partes opostas e nada é rejeitado.</p>" +
        "<p>A fila esvazia sem conflito: <strong>C₄ é bipartido</strong>, com partes " +
        "V₀ = {1, 3} e V₁ = {2, 4}.</p>",
        VIEW,
        c4({ "1": 0, "2": 1, "4": 1, "3": 0 }, { active: ["4"], activeEdges: ["34"] })
      ),
      G.svgStep(
        "Mesmo algoritmo em C₅: a propagação se contradiz",
        "<p>Raiz A com cor 0. A BFS descobre <strong>B e E juntos</strong>, no mesmo nível: " +
        "os dois recebem cor 1. No nível seguinte, B pinta C e E pinta D — ambos com cor 0. " +
        "As cinco cores já estão fixadas sem nenhuma escolha livre.</p>" +
        "<p>Sobra uma aresta ainda não usada: <strong>C–D</strong> (tracejada). " +
        "Seus dois extremos já têm cor, e é a <em>mesma</em> — cai na linha 11 e o " +
        "algoritmo devolve “não é bipartido”.</p>" +
        G.choice(
          "Em C₅ o conflito é inevitável. Em qual aresta esta BFS o encontra?",
          [
            { text: "<code>C–D</code>", ok: true,
              why: "<p>É a única aresta cujos dois extremos foram coloridos por ramos " +
                "diferentes da árvore de busca (C veio por B, D veio por E). " +
                "Ambos no nível 2, logo mesma cor.</p>" },
            { text: "<code>E–A</code>",
              why: "<p>Esta é a resposta de quem propaga o ciclo em fila indiana — " +
                "A, B, C, D, E — que é o comportamento de uma <em>DFS</em>. " +
                "Numa BFS, E é descoberto direto de A (nível 1), então cor(E) = 1 ≠ " +
                "cor(A) = 0 e a aresta E–A passa sem conflito.</p>" },
            { text: "Depende de onde a BFS começa; em algum ciclo ímpar pode não haver conflito.",
              why: "<p>A aresta em que o conflito aparece muda com a raiz, mas a " +
                "<em>existência</em> do conflito não: num ciclo ímpar nenhuma 2-coloração " +
                "é possível, então alguma aresta sempre falha.</p>" },
          ],
          { tag: "Escolha e só então confira", kind: "warn" }
        ),
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: painted(C5_NODES, { A: 0, B: 1, C: 0, D: 0, E: 1 }, { parts: false }),
            edges: C5_EDGES,
          }, { view: VIEW, active: ["C", "D"], activeEdges: ["CD"] });
        }
      ),
      G.domStep(
        "Por que o conflito é a prova de um ciclo ímpar",
        "<p>O conflito não é acidente de implementação: ele exibe um ciclo ímpar concreto. " +
        "Numa BFS a cor de v é a paridade do nível, cor[v] = ℓ(v) mod 2.</p>" +
        "<pre class='formula'>cor[u] = cor[w]  ⇒  ℓ(u) ≡ ℓ(w) (mod 2)\ncaminho u→…→raiz→…→w tem comprimento par\nsomando a aresta u–w: ciclo de comprimento ÍMPAR</pre>" +
        "<p>Em C₅: C e D estão os dois no nível 2, então os caminhos C–B–A e A–E–D somam " +
        "2 + 2 = 4 arestas (par); a aresta C–D fecha o ciclo C–B–A–E–D–C, de " +
        "<strong>5</strong> arestas. O conflito não só rejeitou: ele <em>entregou</em> " +
        "o ciclo ímpar como certificado.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Vértice", "Nível ℓ na BFS de A", "Cor = ℓ mod 2"],
            rows: [
              ["A", "0", "0"], ["B", "1", "1"], ["E", "1", "1 (por A–E)"],
              ["C", "2", "0"], ["D", "2", "0"],
            ],
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro previsível",
            html: "<p>Concluir “não é bipartido” só porque um vizinho já estava colorido. " +
              "A condição de rejeição é cor[w] <strong>igual</strong> a cor[u]; cor diferente " +
              "é o caso normal e acontece em toda aresta que fecha ciclo <em>par</em>, como " +
              "4–3 em C₄.</p>",
          });
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>Cada vértice entra na fila uma vez e cada aresta é examinada duas vezes " +
        "(uma por ponta): custo O(n + m), o mesmo de uma BFS comum.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "<p>Algoritmo: BFS a partir de um s qualquer, colorindo cada vértice " +
              "descoberto com a cor oposta à do vértice que o descobriu. " +
              "Se alguma aresta ligar dois vértices de mesma cor, <strong>G não é " +
              "bipartido</strong> (existe ciclo ímpar); caso contrário as duas cores são as " +
              "partes V₀ e V₁. Custo O(n + m).<br>" +
              "Exemplos: C₄ é aceito com V₀ = {1,3} e V₁ = {2,4}; C₅ é rejeitado na aresta " +
              "C–D, que fecha o ciclo ímpar C–B–A–E–D–C.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Se G não fosse conexo",
            html: "<p>O enunciado garante conexidade, e por isso uma única BFS basta. " +
              "Sem essa hipótese seria preciso repetir o processo em cada componente ainda " +
              "não colorido — e a resposta seria “bipartido” apenas se todos passassem.</p>",
          });
          G.checklist(host, [
            { text: "o algoritmo cabe em pseudocódigo, com fila e vetor de cores", cls: "ok" },
            { text: "rejeito só quando cor[w] = cor[u] — “já colorido” sozinho não rejeita", cls: "ok" },
            { text: "o exemplo positivo (C₄) percorre TODAS as etapas do método", cls: "ok" },
            { text: "o exemplo negativo (C₅) mostra onde a BFS acha o conflito: C–D", cls: "ok" },
            { text: "justifiquei a rejeição exibindo o ciclo ímpar, não só o conflito", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.table(host, {
            headers: ["Checagem", "Situação"],
            rows: [
              ["Descreveu o algoritmo passo a passo", "sim (pseudocódigo + trace)"],
              ["Exemplo que ilustra cada etapa", "C₄ passo a passo"],
              ["Exemplo de rejeição", "C₅, conflito em C–D"],
              ["Justificou a rejeição", "conflito ⇒ ciclo ímpar"],
              ["Complexidade", "O(n + m)"],
            ],
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>“Dê um algoritmo para decidir se…” pede três coisas: o procedimento " +
              "(de preferência em pseudocódigo), a justificativa de por que ele está certo, " +
              "e um exemplo executado. Para bipartição, o gatilho mental é " +
              "<em>2-coloração por BFS</em> — e o certificado de rejeição é sempre um " +
              "ciclo de comprimento ímpar.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-01-q5",
    num: "5",
    subject: "Grafos",
    section: "Prova 1 · 2023/1",
    title: "Algoritmo: grafo conexo bipartido",
    type: "computacional",
    tags: ["gr-bipartite", "gr-bfs-2color"],
    hubDesc: "2-coloração por BFS, com C4 aceito e C5 rejeitado.",
    statement:
      "<p>Forneça um algoritmo (passo a passo) para determinar se um grafo conexo é bipartido. " +
      "Apresente um exemplo que ilustre cada uma das etapas do método descrito.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-01-q5",
      label: "1ª avaliação 2023/1 · Q5",
      exam: "p1-23-01",
      item: "q5",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
