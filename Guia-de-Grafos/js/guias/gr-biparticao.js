/*
 * gr-biparticao.js — Teste de grafo bipartido por 2-coloração (BFS/DFS).
 * Não reensina BFS: reusa fila, níveis e o kit de busca.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * Layout fixo: em todos os passos de C4 (e depois de C5) os vértices ficam
   * nas mesmas coordenadas. Só mudam cor, nível, foco e realce.
   *
   * Tooltip descreve ESTE passo, não o final da execução: enquanto o vértice
   * está sem cor, o título diz só a vizinhança; assim que a busca o pinta, o
   * título passa a falar de nível, cor e parte. Reaproveitar um título único
   * para todos os passos faria o <title> anunciar a cor de 3 num desenho em
   * que 3 ainda está branco — e a aresta 3–4, o conflito de C5, antes de a
   * busca chegar lá.
   *
   * Para ARESTA o critério não é "os dois extremos já têm cor", e sim "a busca
   * já examinou este par": em C4, no instante em que 2 pinta 3, o vértice 4
   * ainda está na fila — 3 e 4 estão coloridos, mas ninguém olhou a aresta
   * 4–3 ainda. Por isso cada passo passa a LISTA explícita de pares já
   * examinados; deduzir pela cor marcaria 3–4 como "verificada, sem conflito"
   * e entregaria de graça a pergunta daquele passo.
   */
  var C4_TITLE = {
    "1": "1 — raiz da BFS: nível 0, cor 0. Vai para a parte A",
    "2": "2 — nível 1, cor 1 (vizinho da raiz). Parte B",
    "3": "3 — nível 2, cor 0. Parte A, embora esteja no canto oposto ao 1",
    "4": "4 — nível 1, cor 1 (vizinho da raiz). Parte B",
  };
  var C4_PENDING = {
    "1": "1 — ainda sem cor. Vizinhos: 2 e 4",
    "2": "2 — ainda sem cor. Vizinhos: 1 e 3",
    "3": "3 — ainda sem cor. Vizinhos: 2 e 4",
    "4": "4 — ainda sem cor. Vizinhos: 3 e 1",
  };
  function c4Node(id, x, y, colors, levels) {
    var painted = colors[id] != null;
    return {
      id: id, x: x, y: y,
      color: colors[id], level: levels[id],
      title: painted ? C4_TITLE[id] : C4_PENDING[id],
    };
  }
  var c4Nodes = function (colors, levels) {
    colors = colors || {};
    levels = levels || {};
    return [
      c4Node("1", 220, 110, colors, levels),
      c4Node("2", 540, 110, colors, levels),
      c4Node("3", 540, 310, colors, levels),
      c4Node("4", 220, 310, colors, levels),
    ];
  };
  var C4_PAIRS = [["1", "2"], ["2", "3"], ["3", "4"], ["4", "1"]];
  var C4_EDGE_TITLE = {
    "1|2": "1–2: liga nível 0 a nível 1, cores 0 e 1. Verificada, sem conflito",
    "2|3": "2–3: liga nível 1 a nível 2, cores 1 e 0. Verificada, sem conflito",
    "3|4": "3–4: liga nível 2 a nível 1, cores 0 e 1. Verificada, sem conflito",
    "4|1": "4–1: liga nível 1 a nível 0, cores 1 e 0. Verificada, sem conflito",
  };
  /* `done` = pares que a busca JÁ examinou neste passo, na forma "u|v". */
  function edgesSeen(pairs, titles, done) {
    var seen = G.toSet(done || []);
    return pairs.map(function (p) {
      var key = p[0] + "|" + p[1];
      return {
        from: p[0], to: p[1],
        title: seen[key]
          ? titles[key]
          : p[0] + "–" + p[1] + ": a busca ainda não examinou este par",
      };
    });
  }
  var c4Edges = function (done) {
    return edgesSeen(C4_PAIRS, C4_EDGE_TITLE, done);
  };
  /* Instantes da BFS de C4 a partir de 1 (a fila é [2,4], depois [4,3]). */
  var C4_SEEN_RAIZ = ["1|2", "4|1"];
  var C4_SEEN_N2 = ["1|2", "4|1", "2|3"];
  var C4_SEEN_FIM = ["1|2", "2|3", "3|4", "4|1"];

  var C5_TITLE = {
    "1": "1 — raiz da BFS: nível 0, cor 0",
    "2": "2 — nível 1, cor 1 (vizinho da raiz)",
    "3": "3 — nível 2, cor 0, descoberto por 2",
    "4": "4 — nível 2, cor 0, descoberto por 5. Vizinho de 3, e da mesma cor",
    "5": "5 — nível 1, cor 1 (vizinho da raiz)",
  };
  var C5_PENDING = {
    "1": "1 — ainda sem cor. Vizinhos: 2 e 5",
    "2": "2 — ainda sem cor. Vizinhos: 1 e 3",
    "3": "3 — ainda sem cor. Vizinhos: 2 e 4",
    "4": "4 — ainda sem cor. Vizinhos: 3 e 5",
    "5": "5 — ainda sem cor. Vizinhos: 4 e 1",
  };
  function c5Node(id, x, y, colors, levels) {
    var painted = colors[id] != null;
    return {
      id: id, x: x, y: y,
      color: colors[id], level: levels[id],
      title: painted ? C5_TITLE[id] : C5_PENDING[id],
    };
  }
  var c5Nodes = function (colors, levels) {
    colors = colors || {};
    levels = levels || {};
    return [
      c5Node("1", 380, 70, colors, levels),
      c5Node("2", 580, 170, colors, levels),
      c5Node("3", 500, 350, colors, levels),
      c5Node("4", 260, 350, colors, levels),
      c5Node("5", 180, 170, colors, levels),
    ];
  };
  var C5_PAIRS = [["1", "2"], ["2", "3"], ["3", "4"], ["4", "5"], ["5", "1"]];
  var C5_EDGE_TITLE = {
    "1|2": "1–2: liga nível 0 a nível 1, cores 0 e 1. Verificada, sem conflito",
    "2|3": "2–3: liga nível 1 a nível 2, cores 1 e 0. Verificada, sem conflito",
    "3|4": "3–4: os dois estão no nível 2 e receberam a mesma cor. É o conflito",
    "4|5": "4–5: liga nível 2 a nível 1, cores 0 e 1. Verificada, sem conflito",
    "5|1": "5–1: liga nível 1 a nível 0, cores 1 e 0. Verificada, sem conflito",
  };
  var c5Edges = function (done) {
    return edgesSeen(C5_PAIRS, C5_EDGE_TITLE, done);
  };
  /* Instantes da BFS de C5: depois da raiz, e no exato momento do conflito. */
  var C5_SEEN_RAIZ = ["1|2", "5|1"];
  var C5_SEEN_CONFLITO = ["1|2", "2|3", "3|4", "4|5", "5|1"];

  function build() {
    return [
      G.svgStep(
        "Duas classes, arestas só entre elas",
        "<p>G é <span class='accent'>bipartido</span> quando V = A ∪ B (disjuntos) e toda aresta tem um extremo em A e o outro em B. Equivale a ser 2-colorável e — pelo teorema de König (1916) — a não ter <em>nenhum ciclo de comprimento ímpar</em>.</p>" +
          "<p>Este exemplo mínimo, C4, já sugere as classes {1,3} e {2,4}, mas “sugerir” não é decidir: falta um procedimento que funcione em qualquer grafo, inclusive nos que não têm desenho simétrico.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, { nodes: c4Nodes(), edges: c4Edges() }, { view: VIEW });
        }
      ),
      G.domStep(
        "2-coloração pela BFS",
        "<p>Não reinventamos a busca: a fila e os níveis do kit bastam. A regra nova é só a <span class='accent'>cor</span>: vizinho sem cor recebe 1 − cor(u); vizinho já colorido com a mesma cor é conflito (ciclo ímpar).</p>" +
          "<p>Repare que a decisão é sempre local — uma aresta por vez — e nunca precisa voltar atrás: a cor de w fica determinada assim que u a atribui.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Passo", "Ação"],
            rows: [
              ["1", "Cor(s) ← 0; enfileirar s"],
              ["2", "Tirar u; para cada vizinho w:"],
              ["3", "w sem cor → cor(w) ← 1 − cor(u); enfileirar"],
              ["4", "cor(w) = cor(u) → rejeitar (não bipartido)"],
              ["5", "Fila vazia sem conflito → as duas cores são as partes"],
            ],
            activeRow: 3,
          });
        }
      ),
      G.svgStep(
        "Passo 1: a raiz recebe a cor 0",
        "<p>A escolha da raiz e da cor inicial é <span class='accent'>arbitrária</span>: trocar 0 por 1 apenas troca os nomes das partes A e B. Nada mais está decidido ainda.</p>" +
          "<p>Os outros três vértices continuam sem cor. É essa ausência que o algoritmo vai eliminando, um nível por vez.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: c4Nodes({ 1: 0 }, { 1: 0 }),
            edges: c4Edges(),
          }, { view: VIEW, focus: true, active: ["1"] });
        }
      ),
      G.svgStep(
        "Passo 2: os vizinhos da raiz recebem 1 − cor(1)",
        "<p>Expandindo 1, seus vizinhos 2 e 4 estão sem cor e recebem <span class='accent'>1</span>. As duas arestas em foco já foram verificadas: extremos de cores diferentes, sem conflito.</p>" +
          "<p>O vértice 3 continua escurecido — ele não é vizinho da raiz e só será tratado no próximo nível.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: c4Nodes({ 1: 0, 2: 1, 4: 1 }, { 1: 0, 2: 1, 4: 1 }),
            edges: c4Edges(C4_SEEN_RAIZ),
          }, {
            view: VIEW,
            focus: true,
            marked: ["1"],
            active: ["2", "4"],
            activeEdges: ["1|2", "4|1"],
          });
        }
      ),
      G.domStep(
        "Fila e cores no mesmo instante",
        "<p>Depois de expandir 1, a fila tem 2 e 4 (cor 1). 3 ainda não entrou. O painel descreve exatamente o estado do passo anterior: vizinhos da raiz, cores opostas, sem conflito.</p>",
        function (host) {
          G.queue(host, ["2", "4"], { active: 0, title: "Fila (BFS a partir de 1)" });
          G.visited(host, [
            { text: "1 · cor 0", cls: "green" },
            { text: "2 · cor 1", cls: "accent" },
            { text: "4 · cor 1", cls: "accent" },
          ]);
          G.legend(host, [
            { tone: 0, label: "cor 0 — parte A" },
            { tone: 1, label: "cor 1 — parte B" },
          ], { title: "Cores do desenho" });
        }
      ),
      G.svgStep(
        "Passo 3: o nível 2 fecha C4",
        "<p>Tirando 2 da fila, seu vizinho 3 está sem cor e recebe 1 − 1 = <span class='accent'>0</span>, nível 2. Olhe a fila antes de olhar o desenho: 4 entrou antes de 3 e <em>ainda não saiu</em>, então a aresta 4–3 continua sem ter sido examinada por ninguém.</p>" +
          "<p>Nível par fica na cor 0; nível ímpar na cor 1. Como G é conexo, uma única BFS cobre V.</p>" +
          G.ask(
            "Quando 4 sair da fila, vai encontrar o vizinho 3 <em>já colorido</em>. A aresta 4–3 passa ou reprova?",
            "<p>Passa. cor(4)=1 e cor(3)=0 são diferentes, então 4–3 é uma travessia legítima entre as duas partes.</p>" +
              "<p>O teste nunca é “já vi este vértice?”, e sim “ele tem a <em>mesma</em> cor que eu?”. Reprovar todo vizinho já colorido reprovaria até um caminho simples, porque todo vértice reencontra o próprio pai.</p>",
            { tag: "Preveja", reveal: "Conferir" }
          ),
        VIEW,
        function (svg) {
          G.drawSearch(svg, {
            nodes: c4Nodes({ 1: 0, 2: 1, 3: 0, 4: 1 }, { 1: 0, 2: 1, 3: 2, 4: 1 }),
            edges: c4Edges(C4_SEEN_N2),
          }, {
            view: VIEW,
            marked: ["1", "2", "4"],
            active: ["3"],
            activeEdges: ["2|3"],
          });
        }
      ),
      G.svgStep(
        "C4 aceito: partes {1,3} e {2,4}",
        "<p>Fila vazia, nenhuma aresta reprovada: as classes são exatamente as duas cores. Todo ciclo de C4 tem comprimento 4 (par) — coerente com a caracterização.</p>" +
          "<p>Guarde a certificação: quem afirma “é bipartido” deve exibir as duas partes; quem afirma “não é” deve exibir o ciclo ímpar.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: c4Nodes({ 1: 0, 2: 1, 3: 0, 4: 1 }, { 1: 0, 2: 1, 3: 2, 4: 1 }),
            edges: c4Edges(C4_SEEN_FIM),
          }, { view: VIEW, marked: ["1", "2", "3", "4"] });
          G.svgLegend(svg, [
            { tone: 0, label: "cor 0 — parte A: {1,3}" },
            { tone: 1, label: "cor 1 — parte B: {2,4}" },
          ], { corner: "top-left" });
        }
      ),
      G.svgStep(
        "C5: os dois primeiros níveis ainda passam",
        "<p>Mesma regra, grafo novo. BFS a partir de 1: seus vizinhos no ciclo são 2 e <span class='accent'>5</span>, e ambos recebem cor 1 no nível 1. Até aqui, nenhuma aresta reprovada.</p>" +
          "<p>3 e 4 ficam para o nível 2. Nada indica problema — o conflito de um ciclo ímpar só aparece quando as duas frentes da busca se encontram.</p>" +
          G.choice(
            "A BFS a partir de 1 vai acusar o conflito em qual aresta de C5?",
            [
              { text: "<code>3–4</code>", ok: true, why: "<p>2 pinta 3 e 5 pinta 4, ambos no nível 2 e ambos com a cor 0. A aresta que sobra entre as duas frentes liga dois extremos de mesma cor.</p>" },
              { text: "<code>5–1</code>", why: "<p>Essa é a aresta que a <em>DFS</em> acusa: 1→2→3→4→5 e então 5 reencontra 1. A BFS avança por níveis e fecha o ciclo pelo meio, não pela raiz.</p>" },
              { text: "Em nenhuma: C5 é bipartido", why: "<p>C5 é um ciclo de comprimento 5, ímpar. Ciclo ímpar nunca admite 2-coloração, então alguma aresta tem de reprovar.</p>" },
            ],
            { tag: "Preveja o conflito" }
          ),
        VIEW,
        function (svg) {
          G.drawSearch(svg, {
            nodes: c5Nodes({ 1: 0, 2: 1, 5: 1 }, { 1: 0, 2: 1, 5: 1 }),
            edges: c5Edges(C5_SEEN_RAIZ),
          }, {
            view: VIEW,
            focus: true,
            marked: ["1"],
            active: ["2", "5"],
            activeEdges: ["1|2", "5|1"],
          });
        }
      ),
      G.svgStep(
        "C5: as duas frentes se encontram na aresta 3–4",
        "<p>No nível 2, 2 pinta 3 com a cor 0 e 5 pinta 4 também com 0. Só que 3 e 4 são <span class='no'>vizinhos</span>: a aresta 3–4 liga dois extremos de mesma cor.</p>" +
          "<p>Esse conflito é o certificado: percorrer 3–4 e voltar por 4–5–1–2–3 fecha um ciclo de comprimento 5. Ciclo ímpar ⇒ C5 não é bipartido, e nenhuma outra escolha de raiz ou de cor inicial salvaria.</p>",
        VIEW,
        function (svg) {
          G.drawSearch(svg, {
            nodes: c5Nodes({ 1: 0, 2: 1, 3: 0, 4: 0, 5: 1 }, { 1: 0, 2: 1, 3: 2, 4: 2, 5: 1 }),
            edges: c5Edges(C5_SEEN_CONFLITO),
          }, {
            view: VIEW,
            focus: true,
            active: ["3", "4"],
            activeEdges: ["3|4"],
          });
        }
      ),
      G.domStep(
        "DFS também 2-colore",
        "<p>A pilha no lugar da fila não muda o critério: a cor ainda é 1 − cor do pai. Conflito numa aresta de retorno para um vértice da mesma cor = ciclo ímpar.</p>" +
          "<p>Muda apenas <em>qual</em> aresta acusa: em DFS a partir de 1, o conflito aparece em 5–1 em vez de 3–4. O veredito é o mesmo.</p>" +
          "<p>Duas armadilhas fecham o tópico: o grafo desconexo e o “achei um ciclo, logo não é bipartido”.</p>",
        function (host) {
          G.stack(host, ["1", "2", "3", "4", "5"], {
            title: "Pilha no instante do conflito (DFS 1→2→3→4→5 em C5)",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha",
            html: "Grafo desconexo: uma BFS a partir de um só s não pinta o resto. O enunciado de prova costuma pedir G <em>conexo</em>; se não for, repita a busca por componente — um ciclo ímpar em qualquer componente já rejeita o grafo inteiro.",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro que custa a questão",
            html: "Concluir “é bipartido” porque <em>uma</em> tentativa de pintura funcionou até certo ponto, sem terminar a busca. E o inverso: concluir “não é bipartido” por ter encontrado <b>um</b> ciclo — só ciclo de comprimento <b>ímpar</b> rejeita; C4 tem ciclo e é bipartido.",
          });
          if (typeof G.selfCheck === "function") {
            G.selfCheck(host, {
              pergunta: "Trocar a raiz ou a cor inicial poderia salvar C5?",
              dica: "O que a caracterização por ciclo ímpar diz sobre escolhas do algoritmo?",
              resposta:
                "<p>Não. Bipartição é propriedade do grafo, não da execução: C5 tem um ciclo de comprimento 5, e nenhum ciclo ímpar admite 2-coloração.</p>" +
                "<p>Trocar raiz ou cor inicial só muda <em>qual</em> aresta acusa o conflito e quais vértices ficam em A ou B.</p>",
            });
          }
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Bipartido ⇔ 2-colorável ⇔ sem ciclo ímpar. O teste é a 2-coloração na busca; o conflito é local (uma aresta) e prova o ciclo ímpar.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Pinte a raiz com 0 e alterne na BFS/DFS; se uma aresta ligar duas pontas da mesma cor, o grafo não é bipartido.",
          });
          EX.Content.table(host, {
            headers: ["Resposta", "O que exibir como prova"],
            rows: [
              ["“é bipartido”", "as duas partes A e B, e que nenhuma aresta fica dentro de uma delas"],
              ["“não é bipartido”", "um ciclo de comprimento ímpar (a aresta do conflito fecha o ciclo)"],
              ["grafo desconexo", "o veredito por componente; basta um ímpar para rejeitar"],
            ],
            activeRow: 1,
          });
          G.legend(host, [
            { tone: 0, label: "parte A (cor 0)" },
            { tone: 1, label: "parte B (cor 1)" },
          ], { title: "Partes" });
          G.checklist(host, [
            { text: "Terminei a busca: nenhuma aresta ficou sem verificar", cls: "ok" },
            { text: "Cobri todos os componentes, não só o da raiz", cls: "ok" },
            { text: "Se aceitei, exibi A e B; se rejeitei, exibi um ciclo ímpar", cls: "ok" },
            { text: "A + B = V e A ∩ B = ∅", cls: "ok" },
            { text: "Rejeitar por “achei um ciclo” sem conferir a paridade", cls: "no" },
          ], { title: "Checklist de prova" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-biparticao",
    num: "13",
    subject: "Grafos",
    section: "Caminhos e conectividade",
    title: "Grafos bipartidos e teste por 2-coloração",
    type: "conceitual",
    tags: ["bipartido", "2-coloração", "ciclo ímpar", "bfs"],
    hubDesc: "Testa bipartição por 2-coloração na BFS/DFS, com C4 aceito e C5 rejeitado.",
    statement:
      "Decida se um grafo conexo é bipartido por 2-coloração em BFS ou DFS, reconhecendo o conflito que denuncia ciclo ímpar.",
    provenance: {
      kind: "conceito",
      sourceId: "biparticao",
      label: "Prova 1 — teste de bipartição por 2-coloração",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
