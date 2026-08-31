/*
 * gr-separabilidade.js — Articulação, ponte, κ(G), λ(G) e grafo separável.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * Dois triângulos que compartilham c: articulação clássica. Layout fixo.
   *
   * O título BASE só descreve o que está desenhado (grau e vizinhança). O
   * veredito “é / não é articulação” é conclusão da remoção, e por isso entra
   * depois, por `retitle`: anunciá-lo no passo 1 responderia sozinho a
   * pergunta daquele passo, que é justamente se o grau já decide.
   */
  var bowNodes = [
    { id: "a", x: 140, y: 90, title: "a — grau 2 (b, c): só toca o triângulo da esquerda" },
    { id: "b", x: 140, y: 330, title: "b — grau 2 (a, c): só toca o triângulo da esquerda" },
    { id: "c", x: 330, y: 210, title: "c — grau 4 (a, b, d, e): o único vértice que aparece nos dois triângulos" },
    { id: "d", x: 560, y: 90, title: "d — grau 2 (c, e): só toca o triângulo da direita" },
    { id: "e", x: 560, y: 330, title: "e — grau 2 (c, d): só toca o triângulo da direita" },
  ];
  var BOW_VEREDITO = {
    a: "a — grau 2 (b, c). G − a continua conexo: a não é articulação",
    b: "b — grau 2 (a, c). G − b continua conexo: b não é articulação",
    c: "c — grau 4 (a, b, d, e). G − c tem dois componentes: c é articulação",
    d: "d — grau 2 (c, e). G − d continua conexo: d não é articulação",
    e: "e — grau 2 (c, d). G − e continua conexo: e não é articulação",
  };
  var bowEdges = [
    { from: "a", to: "b" },
    { from: "b", to: "c", title: "b–c: uma das duas arestas que ligam {a,b} ao resto" },
    { from: "c", to: "a", title: "c–a: a outra aresta que liga {a,b} ao resto" },
    { from: "c", to: "d" },
    { from: "d", to: "e" },
    { from: "e", to: "c" },
  ];

  /* Mesmo padrão + ponte: dois K3 ligados por uma aresta. Layout próprio. */
  var bridgeNodes = [
    { id: "a", x: 120, y: 90, title: "a — grau 2, dentro do triângulo esquerdo" },
    { id: "b", x: 280, y: 90, title: "b — grau 2, dentro do triângulo esquerdo" },
    { id: "c", x: 200, y: 240, title: "c — grau 3 (a, b, d): extremo esquerdo da ponte" },
    { id: "d", x: 480, y: 240, title: "d — grau 3 (c, e, f): extremo direito da ponte" },
    { id: "e", x: 400, y: 360, title: "e — grau 2, dentro do triângulo direito" },
    { id: "f", x: 560, y: 360, title: "f — grau 2, dentro do triângulo direito" },
  ];
  var bridgeEdges = [
    { from: "a", to: "b" },
    { from: "b", to: "c" },
    { from: "c", to: "a" },
    { from: "c", to: "d", kind: "cut", title: "c–d: única aresta entre os dois triângulos. Apagá-la desconecta G" },
    { from: "d", to: "e" },
    { from: "e", to: "f" },
    { from: "f", to: "d" },
  ];

  var c4Nodes = [
    { id: "w", x: 220, y: 110, title: "w — grau 2. Sem w, x–y–z ainda é um caminho conexo" },
    { id: "x", x: 520, y: 110, title: "x — grau 2. Sem x, y–z–w ainda é um caminho conexo" },
    { id: "y", x: 520, y: 310, title: "y — grau 2. Sem y, z–w–x ainda é um caminho conexo" },
    { id: "z", x: 220, y: 310, title: "z — grau 2. Sem z, w–x–y ainda é um caminho conexo" },
  ];
  var c4Edges = [
    { from: "w", to: "x" },
    { from: "x", to: "y" },
    { from: "y", to: "z" },
    { from: "z", to: "w" },
  ];

  /*
   * Depois de tirar um vértice (ou uma aresta) o grau dos que ficam MUDA, e o
   * tooltip precisa mudar junto: os títulos de bowNodes/bridgeNodes descrevem
   * G inteiro, então reaproveitá-los num passo que desenha o grafo reduzido
   * faria o <title> contradizer o próprio desenho.
   */
  function retitle(list, map) {
    return list.map(function (n) {
      var c = G.clone(n);
      if (map && map[c.id] != null) c.title = map[c.id];
      return c;
    });
  }

  function without(ids) {
    var drop = G.toSet(ids);
    return {
      nodes: bowNodes.filter(function (n) { return !drop[n.id]; }),
      edges: bowEdges.filter(function (e) { return !drop[e.from] && !drop[e.to]; }),
    };
  }

  function build() {
    return [
      G.svgStep(
        "Conexo ainda pode ser frágil",
        "<p>Este grafo é conexo, mas um único vértice segura as duas metades. <span class='accent'>Separabilidade</span> pergunta quão pequeno é o corte que desconecta — não se o grafo “parece” ligado.</p>" +
          "<p>Todos os graus são 2, exceto c, que tem 4. Grau alto <em>sugere</em> um gargalo, mas não prova nada: quem prova é a remoção.</p>" +
          G.ask(
            "c tem o maior grau do grafo. Isso já basta para concluir que c é articulação?",
            "<p>Não. Em K<sub>5</sub> todo vértice tem grau 4 e <em>nenhum</em> é articulação, porque entre qualquer par sobra caminho alternativo.</p>" +
              "<p>A recíproca também falha: no caminho a–v–b o vértice v tem grau 2 e é articulação. Grau não decide nem num sentido nem no outro — só a remoção decide.</p>",
            { tag: "Responda antes de avançar", reveal: "Conferir", hint: "<p>Existe grafo em que todo vértice tem grau alto e nenhum é corte?</p>" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: bowNodes, edges: bowEdges }, {
            view: VIEW, active: ["c"], marked: ["a", "b", "d", "e"],
          });
        }
      ),
      G.svgStep(
        "Articulação: remover o vértice desconecta",
        "<p>c é <span class='accent'>articulação</span> (vértice de corte): G − c tem dois componentes, {a,b} e {d,e}. Um grafo conexo com |V| ≥ 3 que tenha alguma articulação é <em>separável</em>, e isso equivale a κ(G)=1.</p>" +
          "<p>Antes de apagar, repare no que c segura: as quatro arestas em destaque são exatamente as que incidem em c, e toda rota de {a,b} até {d,e} usa duas delas. Entre os dois triângulos não há atalho nenhum.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: retitle(bowNodes, { c: BOW_VEREDITO.c }),
            edges: bowEdges,
          }, {
            view: VIEW,
            active: ["c"],
            highlight: ["a", "b", "d", "e"],
            activeEdges: ["b|c", "c|a", "c|d", "e|c"],
          });
        }
      ),
      G.svgStep(
        "Remoção progressiva de c",
        "<p>O layout permanece: só c e suas arestas saem. Sem caminho entre o triângulo esquerdo e o direito, o grafo deixou de ser conexo. Essa é a definição operacional de articulação.</p>" +
          "<p>Sobrou uma aresta de cada lado (a–b e d–e): dois componentes, K=2. Um só vértice removido elevou K de 1 para 2, logo κ(G)=1.</p>",
        VIEW,
        function (svg) {
          var g = without(["c"]);
          G.draw(svg, {
            nodes: retitle(g.nodes, {
              a: "a — grau 1 em G − c: só resta a–b, e não há mais rota até {d, e}",
              b: "b — grau 1 em G − c: só resta a–b",
              d: "d — grau 1 em G − c: só resta d–e",
              e: "e — grau 1 em G − c: só resta d–e",
            }),
            edges: g.edges,
          }, {
            view: VIEW,
            marked: ["a", "b"],
            highlight: ["d", "e"],
          });
          G.svgLegend(svg, [
            { color: "var(--green)", label: "componente 1: {a,b}" },
            { color: "var(--accent)", label: "componente 2: {d,e}" },
          ], { corner: "top-left" });
        }
      ),
      G.svgStep(
        "Contraste: G − a continua conexo",
        "<p>Um vértice não vira articulação só por existir. Removendo <span class='accent'>a</span>, o que resta (b–c–d–e–c) ainda tem caminho entre todo par: K continua 1, logo a <span class='no'>não</span> é articulação.</p>" +
          "<p>É por isso que o teste é por vértice, um a um. Só c reprova; a, b, d e e passam.</p>",
        VIEW,
        function (svg) {
          var g = without(["a"]);
          G.draw(svg, {
            nodes: retitle(g.nodes, {
              b: "b — grau 1 em G − a: sobrou só b–c, e uma aresta já basta para b seguir ligado",
              c: "c — grau 3 em G − a (b, d, e). Continua articulação: sem c, b ficaria isolado",
              d: "d — grau 2 (c, e): a remoção de a não tocou neste lado",
              e: "e — grau 2 (c, d): a remoção de a não tocou neste lado",
            }),
            edges: g.edges,
          }, {
            view: VIEW,
            marked: ["b", "c", "d", "e"],
          });
        }
      ),
      G.svgStep(
        "O mesmo grafo, agora cortando arestas",
        "<p>Para isolar {a,b} <em>sem</em> remover vértices é preciso apagar as duas arestas tracejadas, b–c e c–a. Nenhuma aresta sozinha desconecta este grafo, então λ(G)=2.</p>" +
          "<p>Compare: um vértice bastou (κ=1), duas arestas foram necessárias (λ=2). É exatamente a folga da desigualdade <span class='formula'>κ ≤ λ ≤ δ</span>, aqui 1 ≤ 2 ≤ 2.</p>" +
          G.choice(
            "Qual é o menor número de <em>arestas</em> cuja remoção desconecta este grafo?",
            [
              { text: "1", why: "<p>Uma aresta sozinha seria uma ponte, e aqui não existe nenhuma: toda aresta está num triângulo, que sempre oferece a volta pelo terceiro vértice.</p>" },
              { text: "2", ok: true, why: "<p>b–c e c–a isolam {a,b}; c–d e e–c isolam {d,e}. Nenhum corte de tamanho 1 funciona, logo λ(G)=2 — enquanto κ(G)=1.</p>" },
              { text: "4", why: "<p>As quatro arestas incidentes em c desconectam mesmo, mas λ é o <em>menor</em> corte de arestas, não qualquer corte que funcione.</p>" },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: retitle(bowNodes, BOW_VEREDITO),
            edges: bowEdges,
          }, {
            view: VIEW,
            highlight: ["a", "b"],
            marked: ["c", "d", "e"],
            cut: { nodes: ["a", "b"] },
          });
        }
      ),
      G.svgStep(
        "Ponte: o corte de uma aresta",
        "<p>Novo grafo: dois K<sub>3</sub> ligados por c–d. Essa aresta é <span class='accent'>ponte</span> (aresta de corte): removê-la desconecta G, embora nenhum extremo seja removido. λ(G) é o tamanho do menor corte de arestas; aqui λ=1.</p>" +
          "<p>Em foco só a ponte e seus extremos. Toda aresta de um triângulo tem um caminho alternativo pelo terceiro vértice; a ponte não tem nenhum.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: bridgeNodes, edges: bridgeEdges }, {
            view: VIEW,
            focus: true,
            active: ["c", "d"],
          });
        }
      ),
      G.svgStep(
        "Depois da ponte: dois blocos",
        "<p>Apagar só a aresta c–d deixa os dois triângulos intactos e incomunicáveis. Aqui λ=1 <em>e</em> κ=1: c e d têm grau 3, e cada um deles sozinho também desconecta G.</p>" +
          "<p>Nenhuma das duas implicações vale de graça. “Extremo de ponte” só dá articulação quando o extremo tem grau ≥ 2; e articulação não exige ponte — c, no primeiro grafo, era articulação com λ=2, sem nenhuma ponte por perto.</p>" +
          G.choice(
            "Todo extremo de uma ponte é articulação?",
            [
              { text: "Sim, desde que |V| ≥ 3", why: "<p>Falso. Em K<sub>1,3</sub> (estrela de três folhas, |V|=4) toda aresta é ponte, e nenhuma folha é articulação: apagar uma folha deixa o resto conexo.</p>" },
              { text: "Só o extremo que tem grau ≥ 2", ok: true, why: "<p>Com grau ≥ 2, remover o extremo apaga a ponte <em>e</em> deixa vizinho do lado de cá sem rota para o lado de lá: desconecta. Com grau 1 o extremo é folha, e folha nunca é articulação.</p>" },
              { text: "Nunca: ponte é corte de aresta, e articulação é corte de vértice", why: "<p>São conceitos distintos, mas não independentes. Aqui c e d são extremos da ponte, têm grau 3 e são os dois articulações.</p>" },
            ]
          ),
        VIEW,
        function (svg) {
          var rest = bridgeEdges.filter(function (e) { return !(e.from === "c" && e.to === "d"); });
          G.draw(svg, {
            nodes: retitle(bridgeNodes, {
              c: "c — grau 2 neste desenho: sem a ponte sobrou o triângulo a–b–c, e aqui c já não segura ninguém",
              d: "d — grau 2 neste desenho: sem a ponte sobrou o triângulo d–e–f, e aqui d já não segura ninguém",
            }),
            edges: rest,
          }, {
            view: VIEW,
            marked: ["a", "b", "c"],
            highlight: ["d", "e", "f"],
          });
          G.svgLegend(svg, [
            { color: "var(--green)", label: "componente 1: {a,b,c}" },
            { color: "var(--accent)", label: "componente 2: {d,e,f}" },
          ], { corner: "top-left" });
        }
      ),
      G.domStep(
        "κ, λ e k-conectividade",
        "<p>κ(G) = tamanho do menor corte de vértices; λ(G) = o de arestas. Sempre κ ≤ λ ≤ δ (Whitney). G é <span class='accent'>k-conexo</span> (em vértices) quando κ ≥ k. Para G conexo com |V| ≥ 3: separável ⇔ κ = 1.</p>" +
          "<p>As duas primeiras linhas são os grafos que acabamos de desmontar: mesma κ, λ diferentes. A desigualdade pode ser folgada em qualquer um dos dois lados.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Grafo", "κ", "λ", "δ", "separável?"],
            rows: [
              ["Dois triângulos em c", "1", "2", "2", { html: "<span class='no'>sim</span>" }],
              ["Dois K3 + ponte", "1", "1", "2", { html: "<span class='no'>sim</span>" }],
              ["C4", "2", "2", "2", { html: "<span class='ok'>não</span>" }],
              ["K_{3,3}", "3", "3", "3", { html: "<span class='ok'>não</span>" }],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Inclusão",
            html: "Se κ ≥ k então G também é (k−1)-conexo. K_{3,3} é 1-, 2- e 3-conexo, mas não 4-conexo.",
          });
          if (typeof G.selfCheck === "function") {
            G.selfCheck(host, {
              pergunta: "Toda ponte torna o grafo separável?",
              dica: "Pense no menor grafo que tem uma ponte.",
              resposta:
                "<p>Quase. Em K<sub>2</sub> (dois vértices e uma aresta) a aresta é ponte, mas remover qualquer vértice deixa um único vértice — ainda conexo, logo não há articulação.</p>" +
                "<p>Com |V| ≥ 3 e G conexo, uma ponte sempre tem ao menos um extremo que é articulação, e aí G é separável.</p>",
            });
          }
        }
      ),
      G.svgStep(
        "C4 não é separável",
        "<p>Em C4, remover qualquer vértice deixa um caminho de três vértices — ainda conexo. Não há articulação, logo κ=2=δ.</p>" +
          "<p>O contraexemplo evita a leitura “todo grafo com um vértice ‘no meio’ é separável”: o que importa é existir <span class='accent'>caminho alternativo</span>, e o ciclo garante dois caminhos internamente disjuntos entre todo par.</p>" +
          G.ask(
            "E em C<sub>100</sub>? Quantos vértices é preciso remover para desconectá-lo?",
            "<p>Dois, como em C4 — e sempre dois, para qualquer C<sub>n</sub> com n ≥ 3. Tirar um vértice de um ciclo deixa um caminho, que continua conexo; só o segundo corte parte o caminho em dois pedaços.</p>" +
              "<p>Logo κ(C<sub>n</sub>) = λ(C<sub>n</sub>) = δ(C<sub>n</sub>) = 2: um caso em que a cadeia κ ≤ λ ≤ δ fecha com igualdade em toda parte. Tamanho do grafo não muda nada; o que muda é a existência de caminho alternativo.</p>",
            { tag: "Preveja", reveal: "Conferir" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: c4Nodes, edges: c4Edges }, {
            view: VIEW, marked: ["w", "x", "y", "z"],
          });
        }
      ),
      G.domStep(
        "Algoritmo: testar cada vértice",
        "<p>Versão ingênua O(n(n+m)): para cada v, apague v e teste conexidade (BFS/DFS do kit). A versão linear usa low na DFS: a raiz é articulação se tiver ≥ 2 filhos na árvore; um não-raiz v é articulação se algum filho w tem low(w) ≥ TD(v).</p>" +
          "<p>A armadilha mora no passo 2: ele tem de rodar para <em>todos</em> os v. Parar no primeiro vértice que “parece” central foi exatamente o que o passo do contraste desmontou.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Passo", "O que faz"],
            rows: [
              ["1", "Confirmar que G é conexo (senão o enunciado não se aplica)"],
              ["2", "Para cada v, G − v: ainda conexo?"],
              ["3", "Se algum G − v desconecta, κ = 1: separável"],
              ["4", "Senão, κ ≥ 2: não separável"],
            ],
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha de prova",
            html: "Testar um vértice só e concluir. Como no passo do contraste, G − a continuava conexo — quem respondesse “a não é articulação, logo G não é separável” erraria. Um único v que desconecta já basta para κ=1; para negar é preciso testar <em>todos</em>.",
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Articulação e ponte são cortes de tamanho 1. Separável significa exatamente κ=1. Remova de fato o vértice/aresta e conte componentes — não declare corte só pela aparência.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Para G conexo com |V| ≥ 3: separável ⇔ existe articulação ⇔ κ(G)=1. Ponte é o análogo em arestas (λ=1). Sempre κ ≤ λ ≤ δ. (Em K<sub>2</sub> a aresta é ponte e κ=1, mas não há articulação — por isso a hipótese |V| ≥ 3.)",
          });
          EX.Content.table(host, {
            headers: ["Para responder…", "Faça…"],
            rows: [
              ["“v é articulação?”", "conte os componentes de G − v; mais de 1 ⇒ sim"],
              ["“uv é ponte?”", "conte os componentes de G − uv (só a aresta)"],
              ["“G é separável?”", "existe alguma articulação? — teste todos os vértices"],
              ["“G é k-conexo?”", "κ ≥ k; use κ ≤ λ ≤ δ para descartar k grande de imediato"],
            ],
          });
          G.checklist(host, [
            { text: "Confirmei que G é conexo antes de falar em articulação", cls: "ok" },
            { text: "Testei TODOS os vértices antes de negar que exista articulação", cls: "ok" },
            { text: "Contei os componentes do grafo reduzido, não do original", cls: "ok" },
            { text: "Conferi κ ≤ λ ≤ δ com os três números que calculei", cls: "ok" },
            { text: "Concluir por grau alto, ou por um único vértice testado", cls: "no" },
          ], { title: "Checklist de prova" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-separabilidade",
    num: "12",
    subject: "Grafos",
    section: "Caminhos e conectividade",
    title: "Separabilidade, cortes e k-conectividade",
    type: "conceitual",
    tags: ["articulação", "ponte", "separável", "k-conexo", "corte"],
    hubDesc: "Mostra articulação e ponte por remoção progressiva e relaciona κ, λ e δ.",
    statement:
      "Reconheça vértices e arestas de corte, calcule o efeito da remoção nos componentes e distinga grafo separável de k-conexo.",
    provenance: {
      kind: "conceito",
      sourceId: "separabilidade",
      label: "Slides 09 — separabilidade e k-conectividade",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
