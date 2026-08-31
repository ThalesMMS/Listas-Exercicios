/*
 * gr-euler-fleury.js — Trajeto/ciclo euleriano e método de Fleury (não escolher ponte).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 440];

  /* Dois K3 ligados por uma ponte: 2 ímpares (c e d) → trajeto, não ciclo. */
  var nodes = [
    { id: "a", x: 130, y: 90, title: "a — grau 2 (par): vértice interno do triângulo esquerdo" },
    { id: "b", x: 290, y: 90, title: "b — grau 2 (par): vértice interno do triângulo esquerdo" },
    { id: "c", x: 210, y: 230, title: "c — grau 3 (ímpar): ponta esquerda da ponte, extremo do trajeto" },
    { id: "d", x: 500, y: 230, title: "d — grau 3 (ímpar): ponta direita da ponte, outro extremo do trajeto" },
    { id: "e", x: 420, y: 360, title: "e — grau 2 (par): vértice interno do triângulo direito" },
    { id: "f", x: 580, y: 360, title: "f — grau 2 (par): vértice interno do triângulo direito" },
  ];

  var DEG = { a: 2, b: 2, c: 3, d: 3, e: 2, f: 2 };

  var LEFT = "aresta do triângulo esquerdo: removê-la deixa o grafo conexo";
  var RIGHT = "aresta do triângulo direito: removê-la deixa o grafo conexo";
  var BRIDGE = "ponte: é a única ligação entre {a, b, c} e {d, e, f}; removê-la parte o grafo em dois";

  var allEdges = [
    { from: "a", to: "b", id: "ab", title: LEFT },
    { from: "b", to: "c", id: "bc", title: LEFT },
    { from: "c", to: "a", id: "ca", title: LEFT },
    { from: "c", to: "d", id: "cd", title: BRIDGE },
    { from: "d", to: "e", id: "de", title: RIGHT },
    { from: "e", to: "f", id: "ef", title: RIGHT },
    { from: "f", to: "d", id: "fd", title: RIGHT },
  ];

  /* Anota o grau (ou uma nota livre) só nos vértices pedidos. */
  function withNotes(map) {
    return nodes.map(function (n) {
      var c = G.clone(n);
      if (map && map[c.id] != null) c.note = map[c.id];
      return c;
    });
  }

  function degreeNotes(ids) {
    var map = {};
    (ids || ["a", "b", "c", "d", "e", "f"]).forEach(function (id) {
      map[id] = "grau " + DEG[id];
    });
    return withNotes(map);
  }

  /* Rótulo de aresta só no passo em que ele ensina algo. */
  function withEdgeLabels(edges, map) {
    return (edges || []).map(function (e) {
      var c = G.clone(e);
      if (map && map[c.id] != null) c.label = map[c.id];
      return c;
    });
  }

  /*
   * A ponte só ganha cor de "corte" a partir do passo em que é identificada —
   * antes disso pintá-la seria entregar a resposta antes do raciocínio.
   */
  function markBridge(edges) {
    return (edges || []).map(function (e) {
      var c = G.clone(e);
      if (c.id === "cd") c.kind = "cut";
      return c;
    });
  }

  /*
   * No grafo residual o grau MUDA, e o tooltip precisa mudar junto: os títulos
   * de `nodes` descrevem o grafo original, então reaproveitá-los num passo que
   * desenha o residual faria o tooltip contradizer as notas do próprio passo.
   * map: { id: { note, title } }.
   */
  function residualNodes(map) {
    return nodes.map(function (n) {
      var c = G.clone(n);
      var o = map && map[c.id];
      if (o) {
        if (o.note != null) c.note = o.note;
        if (o.title != null) c.title = o.title;
      }
      return c;
    });
  }

  /* Grafo residual de Fleury: a aresta caminhada é apagada, o vértice fica. */
  function remaining(usedIds) {
    var drop = G.toSet(usedIds);
    return allEdges.filter(function (e) { return !drop[e.id]; }).map(G.clone);
  }

  function trailEdges(ids) {
    var used = G.toSet(ids);
    return allEdges.map(function (e) {
      var c = G.clone(e);
      if (used[c.id]) c.kind = "path";
      return c;
    });
  }

  // Pergunta antes da revelação (G.ask/G.choice vivem em js/grafos/didatica.js).
  // Guardado: se o módulo não estiver carregado, o passo continua válido.
  function ask(question, answer, opts) {
    return typeof G.ask === "function" ? G.ask(question, answer, opts) : "";
  }
  function choice(question, options, opts) {
    return typeof G.choice === "function" ? G.choice(question, options, opts) : "";
  }
  function changed(items, opts) {
    return typeof G.changed === "function" ? G.changed(items, opts) : "";
  }

  function build() {
    return [
      G.svgStep(
        "Passar por cada aresta exatamente uma vez",
        "<p>Um <span class='accent'>trajeto euleriano</span> percorre <em>cada aresta</em> do grafo uma única vez; vértices podem repetir à vontade. Se o trajeto termina onde começou, é um <em>ciclo euleriano</em>.</p>" +
          "<p>Repare que a condição é sobre arestas, não sobre vértices — é isso que separa Euler de Hamilton. A pergunta do passo seguinte é: dá para saber se esse trajeto existe <em>sem</em> tentar construí-lo?</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes, edges: allEdges }, { view: VIEW });
        }
      ),
      G.svgStep(
        "Primeiro dado: o grau de cada vértice",
        "<p>Grau de v = número de arestas incidentes a v (um laço contaria 2; aqui não há laços). Cada vez que o trajeto <em>entra</em> num vértice, precisa <em>sair</em> por outra aresta ainda não usada — entrada e saída consomem as arestas aos pares.</p>" +
          "<p>Logo, um vértice que não seja começo nem fim do trajeto gasta suas arestas de dois em dois: precisa ter grau par. Só o começo e o fim podem sobrar ímpares. Passe o mouse (ou o teclado) por um vértice para acender a vizinhança que produz esse grau.</p>" +
          ask(
            "Antes do critério: some os graus deste grafo e diga quantos vértices ficam com grau ímpar.",
            "<p>2+2+3+3+2+2 = 14 = 2·7 (o grafo tem 7 arestas, e cada uma é contada nas duas pontas). " +
              "Ímpares: só <code>c</code> e <code>d</code>, com grau 3. Dois — nem mais, nem menos.</p>",
            {
              tag: "Preveja",
              hint: "<p>A soma dos graus conta cada aresta duas vezes. Se o total der ímpar, a conta está errada.</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: degreeNotes(), edges: allEdges }, { view: VIEW });
        }
      ),
      G.domStep(
        "Critério: contar quantos graus ímpares existem",
        "<p>O argumento do passo anterior vira um teste completo. G conexo é <span class='ok'>euleriano</span> ⇔ todos os graus são pares (existe ciclo). É <span class='accent'>semi-euleriano</span> ⇔ existe trajeto euleriano: no curso, isso inclui o caso euleriano. Equivale a ter 0 ou 2 vértices de grau ímpar. Com mais de 2 ímpares não há trajeto — sobrariam extremos demais.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Ímpares", "Classificação", "Começa em"],
            rows: [
              ["0", { html: "<span class='ok'>euleriano (logo semi-euleriano)</span>" }, "qualquer vértice"],
              ["2", { html: "<span class='accent'>semi-euleriano (trajeto aberto)</span>" }, "um dos ímpares"],
              ["> 2", { html: "<span class='no'>não semi-euleriano</span>" }, "—"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Convenção do curso",
            html: "Todo euleriano é semi-euleriano. O “sse dois ímpares” dos slides descreve o trajeto <em>que não é ciclo</em>.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Por que a tabela pula o 1",
            html:
              "∑ deg(v) = 2M é par, então a quantidade de vértices de grau ímpar é sempre <b>par</b>: " +
              "0, 2, 4, 6… Um grafo com exatamente 1 ou 3 ímpares não existe, e a linha “&gt; 2” " +
              "começa, na prática, em 4.",
          });
        }
      ),
      G.svgStep(
        "Aplicando: os únicos ímpares são c e d",
        "<p>Somando: a, b, e, f têm grau 2; c e d têm grau 3. O grafo é conexo e tem <em>exatamente dois</em> ímpares, então o critério garante trajeto euleriano — e ele obrigatoriamente começa num ímpar e termina no outro: c ↝ d ou d ↝ c.</p>" +
          "<p>Pela mesma tabela, <span class='no'>não existe ciclo euleriano</span>: para fechar seria preciso zero ímpares. Os dois vértices acesos são, portanto, os únicos pontos de partida legítimos.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: degreeNotes(["c", "d"]), edges: allEdges }, {
            view: VIEW,
            active: ["c", "d"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "A aresta perigosa: c–d é uma ponte",
        "<p>Uma <span class='accent'>ponte</span> é uma aresta cuja remoção aumenta o número de componentes. Apague c–d e o grafo se parte em {a, b, c} e {d, e, f} — nenhuma outra aresta faz isso, porque todas as outras estão em triângulos.</p>" +
          "<p>Consequência para o trajeto: ele cruza c–d <em>uma única vez</em>, e no instante em que cruzar não há volta. Tudo o que ainda não foi gasto do lado de partida fica inalcançável para sempre.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodes,
            edges: markBridge(withEdgeLabels(allEdges, { cd: "ponte" })),
          }, {
            view: VIEW,
            active: ["c", "d"],
            activeEdges: ["cd"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Regra de Fleury: recusar a ponte enquanto houver alternativa",
        "<p>Fleury constrói o trajeto aresta a aresta. Em cada vértice v ele pode escolher qualquer aresta ainda não usada, <span class='accent'>exceto uma ponte do grafo residual</span>, a menos que seja a única saída restante.</p>" +
          "<p>Começamos em c (um dos ímpares). As saídas são c–a, c–b e a ponte c–d. Como sobram alternativas, a ponte está proibida agora: tomá-la abandonaria as arestas do triângulo esquerdo, que ainda não foram gastas.</p>" +
          choice(
            "Estamos em <code>c</code>, nada foi percorrido. Qual aresta Fleury autoriza?",
            [
              {
                text: "<code>c–d</code>, a ponte, porque leva ao outro ímpar",
                why: "<p>É a única proibida agora. O destino não importa para Fleury; " +
                  "o que importa é que <code>c–a</code> e <code>c–b</code> continuam disponíveis, " +
                  "então a ponte pode (e deve) esperar.</p>",
              },
              {
                text: "<code>c–a</code> ou <code>c–b</code> — tanto faz qual das duas",
                ok: true,
                why: "<p>Sim: as duas são não-pontes do residual, e Fleury não desempata entre elas. " +
                  "Os dois trajetos resultantes são igualmente válidos.</p>",
              },
              {
                text: "a que leva ao vértice de menor rótulo ainda não visitado",
                why: "<p>Isso é regra de outro algoritmo. Fleury não olha rótulo, peso nem vértice visitado: " +
                  "o único critério é <em>não tomar ponte do grafo residual enquanto houver alternativa</em>.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodes,
            edges: markBridge(withEdgeLabels(allEdges, { cd: "ponte" })),
          }, {
            view: VIEW,
            active: ["c"],
            activeEdges: ["ca", "bc"],
            highlight: ["a", "b"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Gasta o triângulo esquerdo: C–A–B–C",
        "<p>Seguindo c–a, a–b, b–c voltamos a c. As três arestas usadas são apagadas do grafo residual (os vértices ficam: Fleury remove aresta, nunca vértice). a e b terminam com grau residual 0 — estão liquidados.</p>" +
          "<p>Agora c tem grau residual 1: só resta a ponte. Ela deixou de ser uma escolha ruim e passou a ser a única — e a regra de Fleury permite justamente esse caso.</p>" +
          changed([
            "c–a, a–b e b–c saíram do grafo residual",
            "grau residual de <code>a</code> e <code>b</code>: 2 → 0",
            "grau residual de <code>c</code>: 3 → 1",
            "c–d deixou de ser proibida — virou a única saída de c",
          ]),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: residualNodes({
              a: { note: "resta 0", title: "a — grau residual 0: a–b e c–a já foram percorridas" },
              b: { note: "resta 0", title: "b — grau residual 0: a–b e b–c já foram percorridas" },
              c: { note: "resta 1", title: "c — grau residual 1 (ímpar): só a ponte c–d ainda sai de c" },
              d: { note: "restam 3", title: "d — grau residual 3: intacto (c–d, d–e e f–d)" },
              e: { title: "e — grau residual 2: triângulo direito ainda intacto" },
              f: { title: "f — grau residual 2: triângulo direito ainda intacto" },
            }),
            edges: markBridge(withEdgeLabels(remaining(["ca", "ab", "bc"]), { cd: "ponte" })),
          }, {
            view: VIEW,
            active: ["c"],
            marked: ["a", "b"],
            activeEdges: ["cd"],
            delta: { nodes: ["a", "b", "c"] },
          });
        }
      ),
      G.svgStep(
        "Cruza a ponte: C–D, e sem arrependimento",
        "<p>Tomamos c–d. O lado esquerdo já estava esgotado, então perder o acesso a ele não custa nada — era exatamente isso que a regra da ponte protegia.</p>" +
          "<p>Restam as três arestas do triângulo direito, e d volta a ter grau residual par (2). Daqui até o fim não há mais decisão difícil: todo vértice vivo tem grau par, logo nenhuma escolha pode travar o trajeto.</p>" +
          changed([
            "a ponte c–d saiu do residual, e com ela a única ligação entre os dois lados",
            "grau residual de <code>c</code>: 1 → 0 (c está liquidado)",
            "grau residual de <code>d</code>: 3 → 2 — voltou a ser par",
            "não há mais ponte no residual: o triângulo direito não tem nenhuma",
          ]),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: residualNodes({
              a: { title: "a — grau residual 0: fora do jogo desde o triângulo esquerdo" },
              b: { title: "b — grau residual 0: fora do jogo desde o triângulo esquerdo" },
              c: { note: "resta 0", title: "c — grau residual 0: a ponte era a última aresta de c" },
              d: { note: "restam 2", title: "d — grau residual 2 (par): d–e e f–d" },
              e: { note: "restam 2", title: "e — grau residual 2 (par): d–e e e–f" },
              f: { note: "restam 2", title: "f — grau residual 2 (par): e–f e f–d" },
            }),
            edges: remaining(["ca", "ab", "bc", "cd"]),
          }, {
            view: VIEW,
            active: ["d"],
            marked: ["a", "b", "c"],
            dim: ["a", "b"],
            delta: { nodes: ["c", "d"] },
          });
        }
      ),
      G.svgStep(
        "Esgota o triângulo direito e fecha o trajeto",
        "<p>D–E, E–F, F–D consomem o que sobrou. As 7 arestas foram percorridas exatamente uma vez: <span class='ok'>C–A–B–C–D–E–F–D</span>.</p>" +
          "<p>Confira o que se repete e o que não se repete: c e d aparecem duas vezes cada (isso é permitido), nenhuma aresta aparece duas vezes (isso é o que define o trajeto). Começo c e fim d — os dois ímpares, como o critério previa.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodes,
            edges: trailEdges(["ca", "ab", "bc", "cd", "de", "ef", "fd"]),
          }, {
            view: VIEW,
            marked: ["a", "b", "c", "e", "f"],
            active: ["d"],
          });
        }
      ),
      G.domStep(
        "Armadilha: atravessar a ponte cedo demais",
        "<p>O erro previsível de prova é começar em c e tomar c–d de saída, porque “é a aresta mais óbvia”. O critério dos graus continua satisfeito — o que quebra é a <em>construção</em>.</p>" +
          ask(
            "E o outro erro de partida: começar em <code>a</code>, que tem grau par. Dá certo?",
            "<p>Não. Com exatamente dois ímpares, <em>todo</em> trajeto euleriano começa num deles e " +
              "termina no outro — logo nenhum trajeto euleriano começa em <code>a</code>. " +
              "Saindo de a você sempre trava com arestas sobrando: a–b, b–c, c–a fecha de volta em a " +
              "com as quatro arestas da direita intactas; a–c, c–d, d–e, e–f, f–d morre em d deixando " +
              "a–b e b–c de fora. " +
              "Começar em qualquer vértice só é permitido no caso de zero ímpares (ciclo euleriano).</p>",
            {
              tag: "Preveja",
              kind: "warn",
              hint: "<p>Quantas vezes o trajeto entra e sai de <code>a</code>? E quantas de <code>c</code>?</p>",
            }
          ),
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "O que acontece se você cruzar c–d primeiro",
            html: "Depois de C–D o grafo residual tem duas partes: {a, b, c} com as 3 arestas do triângulo esquerdo intactas, e {d, e, f}. Você está em d e nunca mais volta para c. Termina o passeio com 3 arestas não usadas — não é trajeto euleriano, e não há conserto sem refazer tudo.",
          });
          EX.Content.prosCons(host, {
            pros: [
              "Enquanto d(v) > 1 no residual, recusar ponte",
              "Começar num ímpar quando existem dois",
              "Apagar a aresta ao caminhar (nunca o vértice)",
              "Reavaliar quais arestas são pontes a cada passo",
            ],
            cons: [
              "Escolher a ponte c–d com c–a e c–b ainda vivas",
              "Confundir vértice já visitado com aresta já usada",
              "Exigir que o trajeto não repita vértice (isso é Hamilton)",
              "Testar ponte no grafo original em vez de no residual",
            ],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Euler fala de arestas e o teste é paridade de graus; Fleury é a construção, e o único cuidado é a ponte. Checklist para reproduzir isso numa prova em três minutos.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Conexo com 0 ímpares → ciclo euleriano; com 2 ímpares → trajeto entre eles; com mais de 2 → nada. Fleury nunca cruza uma ponte enquanto existir outra aresta disponível.",
          });
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              { text: "conferi que o grafo é conexo antes de aplicar o critério", cls: "ok" },
              { text: "contei os ímpares: 0 → ciclo, 2 → trajeto entre eles, ≥ 4 → nada", cls: "ok" },
              { text: "comecei num vértice ímpar (quando existem dois)", cls: "ok" },
              { text: "a cada passo reavaliei as pontes no residual, não no grafo original", cls: "ok" },
              { text: "só tomei ponte quando ela era a única aresta restante do vértice", cls: "ok" },
              { text: "apaguei a aresta percorrida e mantive o vértice", cls: "ok" },
              { text: "no fim, todas as M arestas foram usadas uma única vez", cls: "ok" },
            ], { title: "Checklist de Fleury" });
          }
          EX.Content.table(host, {
            headers: ["Etapa", "Neste exemplo"],
            rows: [
              ["1. Conexo?", "sim"],
              ["2. Graus ímpares", "c e d (dois)"],
              ["3. Classificação", { html: "<span class='accent'>semi-euleriano</span>, trajeto aberto" }],
              ["4. Início", "c (ou d)"],
              ["5. Primeira escolha", "c–a ou c–b, nunca c–d"],
              ["6. Trajeto", { html: "<span class='ok'>C–A–B–C–D–E–F–D</span>" }],
            ],
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-euler-fleury",
    num: "14",
    subject: "Grafos",
    section: "Percursos especiais",
    title: "Trajetos eulerianos e método de Fleury",
    type: "conceitual",
    tags: ["euler", "semi-euleriano", "fleury", "ponte", "trajeto"],
    hubDesc: "Critério de Euler por graus ímpares e Fleury recusando ponte quando há alternativa.",
    statement:
      "Classifique trajetos e ciclos eulerianos pela paridade dos graus e construa o trajeto com Fleury, sem atravessar uma ponte enquanto existir outra aresta.",
    provenance: {
      kind: "conceito",
      sourceId: "euler-fleury",
      label: "Slides 10 — trajetos eulerianos e método de Fleury",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
