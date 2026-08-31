/*
 * gr-hamilton.js — Dirac, Ore, Bondy–Chvátal (suficientes ≠ necessárias) e DAG.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 470];

  var k4Nodes = [
    { id: "A", x: 250, y: 120, title: "A — grau 3: adjacente a todos os outros" },
    { id: "B", x: 510, y: 120, title: "B — grau 3: adjacente a todos os outros" },
    { id: "C", x: 250, y: 350, title: "C — grau 3: adjacente a todos os outros" },
    { id: "D", x: 510, y: 350, title: "D — grau 3: adjacente a todos os outros" },
  ];
  var k4Edges = [
    { from: "A", to: "B" }, { from: "A", to: "C" }, { from: "A", to: "D" },
    { from: "B", to: "C" }, { from: "B", to: "D" }, { from: "C", to: "D" },
  ];

  /* n=6: K5 em {1..5} + vértice 6 adj. só a 1 e 2. Ore sim, Dirac não. */
  var oreNodes = [
    { id: "1", x: 380, y: 55, title: "1 — grau 5: 4 dentro do K5 mais a aresta para o vértice 6" },
    { id: "2", x: 560, y: 150, title: "2 — grau 5: 4 dentro do K5 mais a aresta para o vértice 6" },
    { id: "3", x: 500, y: 300, title: "3 — grau 4: só dentro do K5; não é vizinho de 6" },
    { id: "4", x: 260, y: 300, title: "4 — grau 4: só dentro do K5; não é vizinho de 6" },
    { id: "5", x: 200, y: 150, title: "5 — grau 4: só dentro do K5; não é vizinho de 6" },
    { id: "6", x: 380, y: 400, title: "6 — grau 2: é o δ(G) que derruba Dirac; vizinho apenas de 1 e 2" },
  ];
  function k5plus() {
    var e = [];
    var vs = ["1", "2", "3", "4", "5"];
    for (var i = 0; i < vs.length; i++) {
      for (var j = i + 1; j < vs.length; j++) {
        e.push({ from: vs[i], to: vs[j], title: "aresta do K5 sobre {1,…,5}" });
      }
    }
    e.push({ from: "6", to: "1", title: "uma das duas únicas arestas do vértice 6" });
    e.push({ from: "6", to: "2", title: "uma das duas únicas arestas do vértice 6" });
    return e;
  }

  var c5Nodes = [
    { id: "1", x: 380, y: 70 },
    { id: "2", x: 580, y: 180 },
    { id: "3", x: 500, y: 360 },
    { id: "4", x: 260, y: 360 },
    { id: "5", x: 180, y: 180 },
  ];
  var c5Edges = [
    { from: "1", to: "2" }, { from: "2", to: "3" }, { from: "3", to: "4" },
    { from: "4", to: "5" }, { from: "5", to: "1" },
  ];
  var CORDA = "corda 1–3: a única aresta a mais que o ciclo C5";
  var c5Chord = c5Edges.concat([{ from: "1", to: "3", id: "13", title: CORDA }]);
  var c5Closure = c5Chord.concat([
    { from: "1", to: "4", id: "14", dashed: true, title: "entra no fecho: deg(1)+deg(4) = 3+2 = 5 ≥ n" },
    { from: "3", to: "5", id: "35", dashed: true, title: "entra no fecho: deg(3)+deg(5) = 3+2 = 5 ≥ n" },
    { from: "2", to: "4", id: "24", dashed: true, title: "2ª rodada: deg(2)+deg(4) = 2+3 = 5 ≥ n — deg(4) subiu de 2 para 3 com a entrada de 1–4" },
    { from: "2", to: "5", id: "25", dashed: true, title: "2ª rodada: deg(2)+deg(5) = 2+3 = 5 ≥ n — deg(5) subiu de 2 para 3 com a entrada de 3–5" },
  ]);

  var dagOk = [
    { id: "s", x: 140, y: 235, title: "s — indegree 0: único candidato a primeiro da ordem" },
    { id: "a", x: 380, y: 235, title: "a — sucessor imediato de s na topo-ordem" },
    { id: "t", x: 620, y: 235, title: "t — outdegree 0: último da ordem" },
  ];
  var dagOkE = [
    { from: "s", to: "a", directed: true, title: "arco entre consecutivos da topo-ordem: serve ao caminho" },
    { from: "a", to: "t", directed: true, title: "arco entre consecutivos da topo-ordem: serve ao caminho" },
  ];
  var dagNo = [
    { id: "s", x: 160, y: 235, title: "s — indegree 0" },
    { id: "p", x: 480, y: 125, title: "p — indegree 0 depois de s; incomparável com q" },
    { id: "q", x: 480, y: 345, title: "q — indegree 0 depois de s; incomparável com p" },
  ];
  var dagNoE = [
    { from: "s", to: "p", directed: true, title: "s precede p" },
    { from: "s", to: "q", directed: true, title: "s precede q" },
  ];

  function cycleKind(edges, ids) {
    var set = G.toSet(ids);
    return edges.map(function (e) {
      var c = G.clone(e);
      var key = e.from + "|" + e.to;
      var rev = e.to + "|" + e.from;
      if (set[key] || set[rev] || set[e.id]) c.kind = "path";
      return c;
    });
  }

  /* Anota grau (ou nota livre) só nos vértices que o passo está discutindo. */
  function noted(list, map) {
    return list.map(function (n) {
      var c = G.clone(n);
      if (map && map[c.id] != null) c.note = map[c.id];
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

  function build() {
    return [
      G.svgStep(
        "Visitar cada vértice uma vez",
        "<p>Um <span class='accent'>ciclo hamiltoniano</span> passa por todos os vértices exatamente uma vez e fecha. Se não precisa fechar, é um <em>caminho</em> hamiltoniano, e o grafo é semi-hamiltoniano; todo hamiltoniano é semi-hamiltoniano.</p>" +
          "<p>Troque “aresta” por “vértice” e o problema muda de natureza: Euler tem critério de paridade, Hamilton não tem critério simples conhecido. Por isso o que existe são condições <em>suficientes</em> — hipóteses de densidade que forçam o ciclo a existir.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: k4Nodes,
            edges: cycleKind(k4Edges, ["A|B", "B|D", "D|C", "C|A"]),
          }, { view: VIEW, marked: ["A", "B", "C", "D"], active: ["A"] });
        }
      ),
      G.domStep(
        "Três teoremas, nenhum necessário",
        "<p>Para G simples com n ≥ 3: <span class='accent'>Dirac</span> pede δ(G) ≥ n/2; <span class='accent'>Ore</span> pede que todo par não adjacente tenha soma de graus ≥ n; <span class='accent'>Bondy–Chvátal</span> pede que o fecho hamiltoniano (ir adicionando arestas uv com deg(u)+deg(v) ≥ n até não caber mais) seja o completo K<sub>n</sub>.</p>" +
          "<p>Elas encaixam umas nas outras: Dirac ⇒ Ore ⇒ Bondy–Chvátal. Cada uma é estritamente mais fraca que a anterior, ou seja, exige menos e cobre mais grafos. Os próximos passos exibem um grafo em cada faixa dessa hierarquia.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Teorema", "Hipótese", "Conclusão"],
            rows: [
              ["Dirac", "δ(G) ≥ n/2", "G hamiltoniano"],
              ["Ore", "uv ∉ E ⇒ deg(u)+deg(v) ≥ n", "G hamiltoniano"],
              ["Bondy–Chvátal", "fecho hamiltoniano = K_n", "G hamiltoniano"],
            ],
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Suficiente ≠ necessário",
            html: "A implicação vale num sentido só: hipótese verdadeira ⇒ ciclo existe. Se a hipótese falha, nada foi decidido — o ciclo ainda pode existir. C5 é o contraexemplo clássico e fecha esta sequência.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Letras miúdas das três hipóteses",
            html:
              "As três pedem G <b>simples</b> e <b>n ≥ 3</b>, e as três concluem <b>ciclo</b> hamiltoniano " +
              "(não caminho). Em Ore a exigência é sobre <em>todo</em> par não adjacente: um único par " +
              "reprovado derruba a hipótese. E o fecho de Bondy–Chvátal é <b>bem definido</b> — não depende " +
              "da ordem em que as arestas entram —, por isso “calcular o fecho” é uma resposta única.",
          });
        }
      ),
      G.svgStep(
        "(i) K4: as três hipóteses passam juntas",
        "<p>n = 4 e todo vértice tem grau 3, então δ = 3 ≥ n/2 = 2 e <span class='ok'>Dirac vale</span>. Pela hierarquia, Ore e Bondy–Chvátal também valem — não há par não adjacente para testar e o fecho já é K4.</p>" +
          "<p>O ciclo A–B–D–C–A é uma testemunha concreta. Este é o caso fácil: serve de referência para medir o que se perde nos próximos exemplos.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: noted(k4Nodes, { A: "grau 3", B: "grau 3", C: "grau 3", D: "grau 3" }),
            edges: k4Edges,
          }, { view: VIEW, marked: ["A", "B", "C", "D"] });
        }
      ),
      G.svgStep(
        "(ii) Dirac falha: o vértice 6 tem grau 2",
        "<p>Agora um K5 sobre {1,…,5} mais um vértice 6 ligado <em>só</em> a 1 e 2. Com n = 6, Dirac exigiria todo grau ≥ 3.</p>" +
          "<p>δ(G) = deg(6) = 2 < 3, então <span class='no'>Dirac não se aplica</span>. Repare no que está apagado: 3, 4 e 5 são justamente os vértices que 6 não alcança em um passo — é essa escassez de vizinhos que derruba a hipótese.</p>" +
          ask(
            "Dirac reprovou. Antes de virar a página: <em>quais</em> pares Ore ainda vai ter de checar aqui?",
            "<p>Só três: {6,3}, {6,4} e {6,5}. Todos os outros pares estão dentro do K<sub>5</sub> e já são " +
              "adjacentes — e sobre par adjacente Ore não pede nada. É por isso que uma hipótese mais fraca " +
              "consegue passar onde Dirac travou.</p>",
            {
              tag: "Preveja",
              hint: "<p>Ore ignora quem já é vizinho. Quem, neste grafo, <em>não</em> é vizinho de quem?</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: noted(oreNodes, { "6": "grau 2" }),
            edges: k5plus(),
          }, {
            view: VIEW,
            active: ["6"],
            highlight: ["1", "2"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "(ii) Ore só cobra dos pares não adjacentes",
        "<p>Ore é mais tolerante: ignora quem já é vizinho e só exige soma ≥ n dos pares <em>sem</em> aresta entre si. Aqui esses pares são exatamente {6,3}, {6,4} e {6,5} — os que estão acesos.</p>" +
          "<p>Cada um soma deg(6) + 4 = 2 + 4 = 6 ≥ n = 6. Todos passam, logo <span class='ok'>Ore vale</span> e o grafo é hamiltoniano, mesmo com Dirac reprovado. É a primeira separação da hierarquia.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: noted(oreNodes, { "6": "grau 2", "3": "grau 4", "4": "grau 4", "5": "grau 4" }),
            edges: k5plus(),
          }, {
            view: VIEW,
            active: ["6"],
            highlight: ["3", "4", "5"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "(ii) O ciclo que Ore garantiu",
        "<p>Ore é um teorema de existência: ele não constrói o ciclo. Mas neste grafo é fácil exibir um — 6–1–3–4–5–2–6, destacado agora sobre o grafo inteiro.</p>" +
          "<p>Note que o ciclo entra em 6 por 1 e sai por 2: as duas únicas arestas que 6 possui são obrigatoriamente usadas. Um vértice de grau 2 não tem escolha em ciclo hamiltoniano nenhum — é uma dica útil para achar ciclos à mão.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: oreNodes,
            edges: cycleKind(k5plus(), ["6|1", "1|3", "3|4", "4|5", "5|2", "2|6"]),
          }, { view: VIEW, active: ["6"], marked: ["1", "2", "3", "4", "5"] });
        }
      ),
      G.svgStep(
        "(iii) C5 com uma corda: Dirac e Ore falham",
        "<p>Cinco vértices em ciclo, mais a corda 1–3. Graus: 1 e 3 valem 3; 2, 4 e 5 valem 2. Com n = 5, Dirac pediria δ ≥ 2,5 — e δ = 2, então <span class='no'>não Dirac</span>.</p>" +
          "<p>Ore também cai: o par {2,4} não é adjacente e soma 2 + 2 = 4 < 5. Basta um par reprovado para a hipótese morrer. Sobra a condição mais fraca das três.</p>" +
          choice(
            "Dirac falhou e Ore falhou. O que já ficou decidido sobre este grafo?",
            [
              {
                text: "que ele não é hamiltoniano",
                why: "<p>Esta é a recíproca, e ela é falsa. Os teoremas só sabem dizer “sim”; " +
                  "quando a hipótese cai, eles não dizem nada — e o passo seguinte exibe o ciclo.</p>",
              },
              {
                text: "nada ainda: hipótese que falha não decide",
                ok: true,
                why: "<p>Correto. Falta testar uma condição mais fraca (o fecho) ou exibir um ciclo " +
                  "na mão. Para <em>reprovar</em> é preciso outro tipo de argumento, e não a negação " +
                  "de Dirac/Ore.</p>",
              },
              {
                text: "que ele é hamiltoniano, porque tem uma corda a mais que C5",
                why: "<p>A conclusão é verdadeira, mas “tem uma aresta a mais” não é teorema nenhum. " +
                  "Sem justificativa, isso vale zero numa prova.</p>",
              },
            ],
            { tag: "Escolha e só então confira", kind: "warn" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: noted(c5Nodes, {
              "1": "grau 3", "2": "grau 2", "3": "grau 3", "4": "grau 2", "5": "grau 2",
            }),
            edges: c5Chord,
          }, { view: VIEW, activeEdges: ["13"], highlight: ["2", "4"] });
        }
      ),
      G.svgStep(
        "(iii) Fecho hamiltoniano: fechar até virar K5",
        "<p>Bondy–Chvátal não olha o grafo dado, e sim o <em>fecho</em>: enquanto existir par não adjacente com deg(u)+deg(v) ≥ n, acrescente a aresta e recalcule os graus. Se o processo termina em K<sub>n</sub>, o grafo original é hamiltoniano.</p>" +
          "<p>1ª rodada: {1,4} e {3,5} somam 3+2 = 5 ≥ 5 e entram. Com isso deg(4) e deg(5) sobem de 2 para 3 (e deg(1), deg(3) para 4), então na 2ª rodada {2,4} e {2,5} somam 2+3 = 5 e também passam. Sobrou K5, logo <span class='ok'>Bondy–Chvátal vale</span> e o grafo original é hamiltoniano.</p>" +
          "<p>As tracejadas são arestas do <em>fecho</em>, não do grafo: passe o mouse para ver qual soma autorizou cada uma. O grafo desenhado continua sendo C5 + corda — o fecho é um instrumento de prova, não uma modificação do enunciado.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: c5Nodes, edges: c5Closure }, {
            view: VIEW,
            activeEdges: ["14", "35", "24", "25"],
            highlight: ["1", "2", "3", "4", "5"],
          });
        }
      ),
      G.svgStep(
        "(iv) C5 puro: as três falham e o ciclo existe",
        "<p>Tire a corda. Todos os graus viram 2: δ = 2 < 2,5 (não Dirac); pares não adjacentes somam 4 < 5 (não Ore); nenhuma aresta entra no fecho, que continua sendo o próprio C5 ≠ K5 (não Bondy–Chvátal).</p>" +
          "<p>E, no entanto, <span class='ok'>1–2–3–4–5–1 é um ciclo hamiltoniano</span>, marcado no desenho. As três hipóteses falharam ao mesmo tempo e o ciclo estava lá — prova de que nenhuma delas é condição necessária.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: noted(c5Nodes, {
              "1": "grau 2", "2": "grau 2", "3": "grau 2", "4": "grau 2", "5": "grau 2",
            }),
            edges: cycleKind(c5Edges, ["1|2", "2|3", "3|4", "4|5", "5|1"]),
          }, { view: VIEW, marked: ["1", "2", "3", "4", "5"] });
        }
      ),
      G.svgStep(
        "DAG: aí sim há critério exato, e em tempo linear",
        "<p>Em dígrafo acíclico o problema deixa de ser difícil. Um DAG tem caminho hamiltoniano ⇔ alguma ordenação topológica v₁…v<sub>n</sub> tem o arco v<sub>i</sub>→v<sub>i+1</sub> para todo i. Equivalentemente: ⇔ a ordenação topológica é <span class='accent'>única</span> — é essa a forma que se testa na prática.</p>" +
          "<p>Aqui a ordem é s, a, t e os dois arcos consecutivos existem: o caminho hamiltoniano é o próprio s→a→t. Custo O(n+m): uma ordenação topológica e uma varredura conferindo os pares vizinhos.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: dagOk, edges: dagOkE }, {
            view: VIEW, directed: true, marked: ["s", "a", "t"],
            activeEdges: ["s|a", "a|t"],
          });
        }
      ),
      G.svgStep(
        "DAG com bifurcação: dois vértices de indegree 0",
        "<p>Mude só os arcos: s→p e s→q. Depois de extrair s, o algoritmo de Kahn coloca p e q prontos ao mesmo tempo — não há arco entre eles, são incomparáveis, e a topo-ordem deixa de ser única.</p>" +
          "<p>Sem arco p→q nem q→p, nenhuma ordem tem todos os pares consecutivos ligados: <span class='no'>não há caminho hamiltoniano</span>. Só o par {p, q} fica aceso no desenho — s já saiu da fila, e o que decide é o vão entre p e q. Na prática, assim que a fila de Kahn tiver dois vértices simultâneos já se pode responder “não”, ainda em O(n+m).</p>" +
          ask(
            "Quantas ordenações topológicas este dígrafo admite — e por que isso responde a pergunta?",
            "<p>Duas: <code>s, p, q</code> e <code>s, q, p</code>. Mais de uma ordem significa que em algum " +
              "momento dois vértices ficaram incomparáveis, e vértices consecutivos incomparáveis não têm " +
              "arco entre si. Como caminho hamiltoniano exige arco entre <em>todos</em> os consecutivos, " +
              "a resposta é não.</p>",
            {
              tag: "Preveja",
              hint: "<p>Liste as ordens válidas. Se houver mais de uma, o teste já acabou.</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: dagNo, edges: dagNoE }, {
            view: VIEW, directed: true, active: ["p", "q"], marked: ["s"],
            focusNodes: ["p", "q"],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Hamilton fala de vértices; as três condições são suficientes e cada uma é estritamente mais fraca que a anterior. C5 separa “hipótese falhou” de “ciclo não existe”. Em DAG, o teste vira a topo-ordem com arcos consecutivos.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Exemplo", "Dirac", "Ore", "B–C", "Hamiltoniano?"],
            rows: [
              ["K4", { html: "<span class='ok'>sim</span>" }, { html: "<span class='ok'>sim</span>" }, { html: "<span class='ok'>sim</span>" }, { html: "<span class='ok'>sim</span>" }],
              ["K5+v", { html: "<span class='no'>não</span>" }, { html: "<span class='ok'>sim</span>" }, { html: "<span class='ok'>sim</span>" }, { html: "<span class='ok'>sim</span>" }],
              ["C5+corda", { html: "<span class='no'>não</span>" }, { html: "<span class='no'>não</span>" }, { html: "<span class='ok'>sim</span>" }, { html: "<span class='ok'>sim</span>" }],
              ["C5", { html: "<span class='no'>não</span>" }, { html: "<span class='no'>não</span>" }, { html: "<span class='no'>não</span>" }, { html: "<span class='ok'>sim</span>" }],
            ],
            activeRow: 3,
          });
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              { text: "conferi n ≥ 3 e grafo simples antes de citar Dirac ou Ore", cls: "ok" },
              { text: "usei δ(G) (o menor grau), não a média, para testar Dirac", cls: "ok" },
              { text: "em Ore, testei TODO par não adjacente — um par reprovado derruba a hipótese", cls: "ok" },
              { text: "no fecho, recalculei os graus depois de cada aresta acrescentada", cls: "ok" },
              { text: "hipótese que falhou virou “não decide”, nunca “não é hamiltoniano”", cls: "ok" },
              { text: "para negar, exibi corte/grau 1 (c(G−S) > |S|) em vez de negar Dirac", cls: "ok" },
              { text: "em DAG, testei se a ordenação topológica é única", cls: "ok" },
            ], { title: "Checklist antes de responder" });
          }
          EX.Content.callout(host, {
            kind: "note",
            title: "A condição que serve para REPROVAR",
            html:
              "Dirac, Ore e Bondy–Chvátal só sabem aprovar. Do outro lado existe uma condição " +
              "<b>necessária</b>: se para algum S ⊆ V a remoção de S deixa mais de |S| componentes " +
              "(c(G − S) &gt; |S|), então G <b>não</b> é hamiltoniano — o ciclo teria de entrar e sair " +
              "de cada componente por vértices distintos de S. Casos particulares: vértice de corte " +
              "(S com um vértice só) e vértice de grau 1.",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro que a última linha da tabela previne",
            html: "Escrever “δ < n/2, logo G não é hamiltoniano”. A recíproca de Dirac (e a de Ore, e a de Bondy–Chvátal) é falsa. Quando a hipótese falha, a resposta honesta é “o teorema não decide” — e é preciso exibir um ciclo ou um argumento próprio de impossibilidade, como um vértice de corte ou um grau 1.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Dirac ⇒ Ore ⇒ Bondy–Chvátal ⇒ hamiltoniano, e nenhuma recíproca vale. Em DAG, existe caminho hamiltoniano sse a ordenação topológica (única, quando o caminho existe) tem todos os arcos consecutivos.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-hamilton",
    num: "15",
    subject: "Grafos",
    section: "Percursos especiais",
    title: "Hamilton: Dirac, Ore, Bondy–Chvátal e DAG",
    type: "conceitual",
    tags: ["hamilton", "dirac", "ore", "bondy-chvatal", "semi-hamiltoniano", "dag"],
    hubDesc: "Separa as três condições suficientes com exemplos e decide caminho hamiltoniano em DAG.",
    statement:
      "Distinga condições suficientes de necessárias para ciclo hamiltoniano (Dirac, Ore, Bondy–Chvátal) e decida caminho hamiltoniano em DAG pela ordenação topológica.",
    provenance: {
      kind: "conceito",
      sourceId: "hamilton-condicoes",
      label: "Slides 10 — Dirac, Ore, Bondy–Chvátal e DAG semi-hamiltoniano",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
