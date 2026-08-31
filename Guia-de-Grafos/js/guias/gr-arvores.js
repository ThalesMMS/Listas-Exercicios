/*
 * gr-arvores.js — Árvores: folhas, propriedades equivalentes, geradoras.
 * Fonte lógica: introducao-arvores (slides 11). ID estável.
 *
 * Legibilidade/interação (R16): usa focus nos passos em que só um subconjunto
 * importa (caminho único, ciclo criado pelo elo, ciclo derrubado na construção
 * de T) e title/note para explicar grau e papel de cada aresta.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var tree = {
    nodes: [
      { id: "A", x: 380, y: 80 },
      { id: "B", x: 220, y: 190 },
      { id: "C", x: 540, y: 190 },
      { id: "D", x: 120, y: 320 },
      { id: "E", x: 320, y: 320 },
      { id: "F", x: 540, y: 320 },
    ],
    edges: [
      { from: "A", to: "B", id: "ab", kind: "tree" },
      { from: "A", to: "C", id: "ac", kind: "tree" },
      { from: "B", to: "D", id: "bd", kind: "tree" },
      { from: "B", to: "E", id: "be", kind: "tree" },
      { from: "C", to: "F", id: "cf", kind: "tree" },
    ],
  };

  var withCycle = {
    nodes: tree.nodes,
    edges: tree.edges.concat([{ from: "D", to: "E", id: "de" }]),
  };

  var hostG = {
    nodes: [
      { id: "A", x: 200, y: 120 },
      { id: "B", x: 380, y: 80 },
      { id: "C", x: 560, y: 120 },
      { id: "D", x: 280, y: 280 },
      { id: "E", x: 480, y: 280 },
    ],
    edges: [
      { from: "A", to: "B", id: "ab" },
      { from: "B", to: "C", id: "bc" },
      { from: "A", to: "D", id: "ad" },
      { from: "B", to: "D", id: "bd" },
      { from: "B", to: "E", id: "be" },
      { from: "D", to: "E", id: "de" },
      { from: "C", to: "E", id: "ce" },
    ],
  };

  var forest = {
    nodes: [
      { id: "A", x: 140, y: 120, color: 0 },
      { id: "B", x: 140, y: 280, color: 0 },
      { id: "C", x: 400, y: 90, color: 1 },
      { id: "D", x: 320, y: 240, color: 1 },
      { id: "E", x: 480, y: 240, color: 1 },
      { id: "F", x: 640, y: 200, color: 2 },
    ],
    edges: [
      { from: "A", to: "B", id: "fab", kind: "tree" },
      { from: "C", to: "D", id: "fcd", kind: "tree" },
      { from: "C", to: "E", id: "fce", kind: "tree" },
    ],
  };

  // Clona a lista aplicando campos extras por id (title, note, kind, dashed).
  // Mantém as coordenadas intactas: o layout não muda entre passos.
  function withExtra(list, extra, keyOf) {
    extra = extra || {};
    return list.map(function (item) {
      var c = G.clone(item);
      var o = extra[keyOf(item)];
      if (o) {
        for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k];
      }
      return c;
    });
  }

  function nodesOf(spec, extra) {
    return withExtra(spec.nodes, extra, function (n) { return n.id; });
  }

  function edgesOf(spec, extra) {
    return withExtra(spec.edges, extra, function (e) { return e.id; });
  }

  // Pergunta antes da revelação (G.ask vive em js/grafos/didatica.js).
  // Guardado: se o helper não estiver carregado, o passo continua válido.
  function ask(question, answer, opts) {
    return typeof G.ask === "function" ? G.ask(question, answer, opts) : "";
  }

  // Múltipla escolha com veredito por alternativa (G.choice, mesmo módulo).
  // Usada onde o erro clássico tem nome e o distrator vira conteúdo.
  function choice(question, options, opts) {
    return typeof G.choice === "function" ? G.choice(question, options, opts) : "";
  }

  // Legenda dentro do próprio SVG, quando o passo usa mais de uma cor semântica.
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

  var TREE_TITLES = {
    A: { title: "A — vértice interno (grau 2): liga as duas ramificações" },
    B: { title: "B — vértice interno de grau 3: o de maior grau da árvore" },
    C: { title: "C — vértice interno (grau 2)" },
    D: { title: "D — folha (grau 1): remover D–B não desconecta o resto" },
    E: { title: "E — folha (grau 1)" },
    F: { title: "F — folha (grau 1)" },
  };

  /*
   * withCycle NÃO é a árvore: o elo D–E dá grau 2 a D e a E, que deixam de ser
   * folhas. Reaproveitar TREE_TITLES aqui faria o tooltip jurar "folha (grau
   * 1)" justamente nas duas pontas da aresta que o passo está explicando.
   */
  var CYCLE_TITLES = {
    A: { title: "A — grau 2: está fora do ciclo D–B–E–D criado pelo elo" },
    B: { title: "B — grau 3: o vértice interno que o ciclo D–B–E–D atravessa" },
    C: { title: "C — grau 2: está fora do ciclo" },
    D: { title: "D — grau 2 agora: era folha na árvore, e o elo D–E lhe deu a segunda aresta" },
    E: { title: "E — grau 2 agora: a outra ponta do elo, também deixou de ser folha" },
    F: { title: "F — grau 1: a única folha que sobrou depois da adição do elo" },
  };

  /*
   * Passo da construção: só A, B, C, D e as arestas A–B, A–C, B–D estão
   * desenhadas. Os graus do desenho são 2, 2, 1, 1 — não os da árvore pronta.
   */
  var BUILD_TITLES = {
    A: { title: "A — vértice inicial: dele saíram as anexações A–B e A–C (grau 2 até aqui)" },
    B: { title: "B — anexado por A–B e já usado para anexar D (grau 2 até aqui)" },
    C: { title: "C — anexado por A–C: uma aresta, um vértice novo (grau 1 até aqui)" },
    D: { title: "D — o último anexado, por B–D (grau 1 até aqui)" },
  };

  var TREE_EDGE_TITLES = {
    ab: { title: "A–B é ponte: sem ela, {B, D, E} se separa de {A, C, F}" },
    ac: { title: "A–C é ponte: sem ela, {C, F} se separa do resto" },
    bd: { title: "B–D é ponte e liga a folha D" },
    be: { title: "B–E é ponte e liga a folha E" },
    cf: { title: "C–F é ponte e liga a folha F" },
  };

  /*
   * No passo da construção, E e F ainda não existem no desenho: reusar
   * TREE_EDGE_TITLES faria A–B jurar que separa {B, D, E}, um conjunto que
   * o passo ainda não desenhou. Aqui cada aresta conta a anexação que ela é.
   */
  var BUILD_EDGE_TITLES = {
    ab: { title: "A–B: primeira anexação — B entrou custando exatamente uma aresta" },
    ac: { title: "A–C: segunda anexação — C entrou custando exatamente uma aresta" },
    bd: { title: "B–D: terceira anexação — D entrou por B, e não por A" },
  };

  function build() {
    return [
      G.svgStep(
        "Árvore = conexo e acíclico",
        "<p>Esta figura não tem ciclo e há caminho entre todo par: é uma <span class='accent'>árvore</span>. " +
          "As duas exigências andam juntas — sem conexidade seria floresta, com ciclo deixaria de ser árvore.</p>" +
          "<p>Subárvore é qualquer subgrafo que continue conexo e acíclico. Passe o mouse por um vértice para acender a vizinhança dele.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodesOf(tree, TREE_TITLES),
            edges: edgesOf(tree, TREE_EDGE_TITLES),
          }, { view: VIEW });
        }
      ),
      G.svgStep(
        "Folhas têm grau 1",
        "<p>D, E e F são <span class='accent'>folhas</span> (grau 1). A, B e C são internos (grau ≥ 2). " +
          "Toda árvore com pelo menos dois vértices tem no mínimo duas folhas — aqui são três.</p>" +
          "<p>O grau anotado embaixo de cada vértice é o que sustenta o argumento: se todos tivessem grau ≥ 2, " +
          "dava para andar sem repetir aresta indefinidamente e, num grafo finito, um vértice se repetiria — " +
          "ou seja, um ciclo apareceria.</p>" +
          ask(
            "Uma árvore com dois ou mais vértices pode ter <em>exatamente uma</em> folha?",
            "<p>Não. Tome um caminho de comprimento máximo P = v₀ … v<sub>k</sub> (existe porque o grafo é finito). " +
              "Se v₀ tivesse grau ≥ 2, a segunda aresta dele iria para fora de P — e então P não era o mais longo — " +
              "ou para dentro de P, fechando ciclo. Numa árvore nenhuma das duas coisas acontece, logo v₀ tem grau 1. " +
              "O mesmo argumento vale para v<sub>k</sub>: são <b>duas</b> folhas, no mínimo.</p>" +
              "<p>Por isso o mínimo é dois, e não um: a contagem de folhas é o gancho das provas por indução " +
              "(“remova uma folha, aplique a hipótese, recoloque”).</p>",
            {
              hint: "<p>Ande pelo caminho mais comprido que a árvore permite e pergunte o que pode existir " +
                "na ponta dele.</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodesOf(tree, {
              A: { note: "grau 2", title: TREE_TITLES.A.title },
              B: { note: "grau 3", title: TREE_TITLES.B.title },
              C: { note: "grau 2", title: TREE_TITLES.C.title },
              D: { note: "grau 1", title: TREE_TITLES.D.title },
              E: { note: "grau 1", title: TREE_TITLES.E.title },
              F: { note: "grau 1", title: TREE_TITLES.F.title },
            }),
            edges: edgesOf(tree, TREE_EDGE_TITLES),
          }, {
            view: VIEW,
            active: ["D", "E", "F"],
            highlight: ["B"],
          });
        }
      ),
      G.svgStep(
        "Construção: cada vértice novo custa uma aresta",
        "<p>Antes da fórmula, veja a construção. Comece com um vértice e nenhuma aresta. " +
          "Para anexar um vértice novo mantendo a conexidade, uma aresta basta; " +
          "uma segunda aresta para o mesmo vértice fecharia ciclo.</p>" +
          "<p>Aqui já há 4 vértices e 3 arestas. O invariante <span class='formula'>arestas = vértices − 1</span> " +
          "vale desde o primeiro passo e sobrevive a cada anexação.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodesOf(tree, BUILD_TITLES),
            edges: edgesOf(tree, BUILD_EDGE_TITLES),
          }, {
            view: VIEW,
            shownNodes: ["A", "B", "C", "D"],
            shown: ["ab", "ac", "bd"],
            marked: ["A", "B", "C", "D"],
          });
        }
      ),
      G.domStep(
        "N vértices ⇒ N − 1 arestas",
        "<p>A construção do passo anterior fecha o argumento: cada vértice além do primeiro traz " +
          "exatamente uma aresta. Com N = 6 temos 5 arestas.</p>" +
          choice(
            "Um grafo com N = 5 vértices e |E| = 4 é necessariamente uma árvore?",
            [
              {
                text: "Sim: <code>|E| = N − 1</code> é o que define árvore.",
                why: "<p>|E| = N − 1 é <em>consequência</em> de ser árvore, não a definição. " +
                  "Um triângulo mais uma aresta solta entre dois vértices novos tem N = 5 e |E| = 4, " +
                  "e não é árvore.</p>",
              },
              {
                text: "Só se G também for conexo — ou, o que dá no mesmo aqui, só se for acíclico.",
                ok: true,
                why: "<p>Com |E| = N − 1, conexo ⇒ acíclico e acíclico ⇒ conexo. Basta <b>uma</b> das duas " +
                  "hipóteses ao lado da contagem; sozinha, a contagem não decide nada.</p>",
              },
              {
                text: "Não: 4 arestas nunca ligam 5 vértices.",
                why: "<p>Ligam sim — toda árvore com 5 vértices tem exatamente 4 arestas. " +
                  "O problema não é a quantidade ser pequena demais, é ela não dizer <em>como</em> " +
                  "as arestas estão distribuídas.</p>",
              },
            ],
            { tag: "Decida antes de abrir os quadros abaixo" }
          ),
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Fórmula",
            html: "<p class='formula'>|E| = N − 1</p><p>Uma aresta a mais cria ciclo; uma a menos desconecta.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: a contagem sozinha não decide",
            html:
              "<b>|E| = N − 1 não basta.</b> Um triângulo mais um vértice isolado tem N = 4 e " +
              "|E| = 3, e não é árvore: tem ciclo e é desconexo. A contagem só vira critério " +
              "quando vem acompanhada de <em>conexo</em> ou de <em>acíclico</em>.",
          });
        }
      ),
      G.svgStep(
        "Exemplo: caminho único D–B–A–C–F",
        "<p>De D a F só existe D–B–A–C–F — o resto do grafo escurece porque nada mais participa. " +
          "Se houvesse um segundo caminho, a união dos dois fecharia um ciclo.</p>" +
          "<p>A caracterização mais usada em prova é: <b>existe exatamente um caminho entre cada par</b> ⇔ árvore. " +
          "Note o “exatamente”: <em>no máximo um</em> caminho por par caracteriza <span class='accent'>floresta</span> " +
          "(acíclico, podendo ser desconexo) — é a existência que carrega a conexidade.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodesOf(tree, TREE_TITLES),
            edges: edgesOf(tree, TREE_EDGE_TITLES),
          }, {
            view: VIEW,
            focus: true,
            marked: ["D", "B", "A", "C", "F"],
            activeEdges: ["bd", "ab", "ac", "cf"],
          });
        }
      ),
      G.svgStep(
        "Uma aresta extra cria um único ciclo",
        "<p>O elo D–E fecha exatamente o ciclo D–B–E–D, e é só ele que fica aceso. " +
          "Não nascem dois ciclos de uma só adição: a árvore já tinha um único caminho entre D e E, " +
          "e o novo ciclo é esse caminho mais a aresta nova.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesOf(tree, CYCLE_TITLES),
            edges: edgesOf(withCycle, {
              de: { title: "elo D–E: fecha o caminho D–B–E que já existia na árvore" },
            }),
          }, {
            view: VIEW,
            focus: true,
            activeEdges: ["de"],
            highlight: ["D", "B", "E"],
          });
        }
      ),
      G.svgStep(
        "Árvore geradora: todos os vértices, sem ciclo",
        "<p>Trocamos de grafo: este G tem 5 vértices e as 7 arestas que você vê — nenhuma foi escolhida ainda. " +
          "T é <span class='accent'>geradora</span> de G se V(T) = V(G), T é conexo e acíclico; " +
          "pela fórmula, |E(T)| = N − 1 = 4.</p>" +
          "<p>G tem geradora <span class='accent'>sse G é conexo</span>, e este é. Várias T diferentes cabem aqui, " +
          "mas todas deixam de fora 7 − 4 = 3 arestas — os <span class='accent'>elos</span>. " +
          "Os dois passos seguintes escolhem uma delas.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesOf(hostG, {
              A: { title: "A — grau 2 em G (A–B, A–D)" },
              B: { title: "B — grau 4 em G: toca A, C, D e E" },
              C: { title: "C — grau 2 em G (B–C, C–E)" },
              D: { title: "D — grau 3 em G (A–D, B–D, D–E)" },
              E: { title: "E — grau 3 em G (B–E, D–E, C–E)" },
            }),
            edges: hostG.edges,
          }, {
            view: VIEW,
            marked: ["A", "B", "C", "D", "E"],
          });
        }
      ),
      G.svgStep(
        "Ache um ciclo e derrube uma aresta dele",
        "<p>Como obter T a partir de G: enquanto houver ciclo, remova uma aresta dele. " +
          "Aqui o ciclo aceso é A–B–D–A; o resto do grafo escurece para você ver só a decisão atual.</p>" +
          "<p>Remover B–D é seguro porque o ciclo oferecia <em>dois</em> caminhos entre B e D — " +
          "sobra um, e a conectividade não se perde. Repita com A–D–E–B–A e com B–C–E–B.</p>" +
          ask(
            "Das três arestas do ciclo A–B–D–A, quais podem ser removidas sem desconectar G?",
            "<p>Qualquer uma das três. Nenhuma aresta de um ciclo é ponte: os dois extremos " +
              "continuam ligados pelo outro arco do ciclo. É por isso que o processo sempre termina " +
              "com um grafo conexo.</p>" +
              "<p>A recíproca também vale e é o que dá nome à ideia: uma aresta é ponte " +
              "<em>exatamente</em> quando não pertence a ciclo nenhum.</p>",
            {
              hint: "<p>Pergunte, para cada uma delas: depois de removê-la, ainda sobra um caminho " +
                "entre as duas pontas? O próprio ciclo responde.</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: hostG.nodes,
            edges: edgesOf(hostG, {
              ab: { title: "A–B: no ciclo A–B–D–A" },
              bd: { title: "B–D: escolhida para sair — o ciclo dava dois caminhos B→D" },
              ad: { title: "A–D: no ciclo A–B–D–A" },
            }),
          }, {
            view: VIEW,
            focus: true,
            activeEdges: ["ab", "bd", "ad"],
            highlight: ["A", "B", "D"],
          });
        }
      ),
      G.svgStep(
        "O que fica é ramo; o que sai é elo",
        "<p>Depois de derrubar B–D, D–E e C–E sobra T = {A–B, B–C, A–D, B–E}: 4 = N − 1 arestas, " +
          "em verde. As três tracejadas em laranja são os <span class='accent'>elos</span>.</p>" +
          "<p>A contagem de elos é M − (N − 1) = 7 − 4 = 3 e <em>não</em> depende de qual T você escolheu; " +
          "outra sequência de remoções trocaria quais arestas são elo, nunca quantas.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: hostG.nodes,
            edges: edgesOf(hostG, {
              ab: { kind: "tree", title: "ramo de T" },
              bc: { kind: "tree", title: "ramo de T" },
              ad: { kind: "tree", title: "ramo de T" },
              be: { kind: "tree", title: "ramo de T" },
              bd: { kind: "back", dashed: true, title: "elo: fora de T" },
              de: { kind: "back", dashed: true, title: "elo: fora de T" },
              ce: { kind: "back", dashed: true, title: "elo: fora de T" },
            }),
          }, {
            view: VIEW,
            marked: ["A", "B", "C", "D", "E"],
          });
          legend(svg, [
            { kind: "tree", label: "ramo: fica em T" },
            { kind: "back", label: "elo: fora de T" },
          ]);
        }
      ),
      G.svgStep(
        "Desconexo: floresta geradora",
        "<p>Floresta = grafo acíclico, ou seja, cada componente é uma árvore. " +
          "Se G é desconexo não existe geradora; aplicando o processo em cada componente sai uma " +
          "<span class='accent'>floresta geradora</span>.</p>" +
          "<p>Com K componentes ela tem N − K arestas — aqui 6 − 3 = 3. O vértice isolado F conta como árvore trivial.</p>",
        VIEW,
        function (svg) {
          G.drawTree(svg, {
            nodes: nodesOf(forest, {
              A: { title: "componente 1: árvore com 2 vértices" },
              C: { title: "componente 2: árvore com 3 vértices" },
              F: { title: "componente 3: árvore trivial (vértice isolado)" },
            }),
            edges: forest.edges,
          }, { view: VIEW });
        }
      ),
      G.svgStep(
        "Armadilha: ponte da árvore não é ponte do grafo",
        "<p>Voltamos à árvore dos primeiros passos — a de seis vértices — e ao elo D–E. Reinserir um elo " +
          "cria exatamente um ciclo; remover esse mesmo elo não desconecta nada, porque ele já estava " +
          "fora da árvore.</p>" +
          "<p>Com o ramo C–F é o oposto: ele é ponte aqui também, e removê-lo isola F. " +
          "Mas cuidado com o atalho “ramo ⇒ ponte”: dois dos cinco ramos <em>deixaram</em> de ser " +
          "pontes assim que o elo voltou. Ponte é propriedade do grafo em que se está olhando, " +
          "não um carimbo permanente da aresta.</p>" +
          choice(
            "Neste desenho (a árvore mais o elo D–E), quais arestas ainda são pontes?",
            [
              {
                text: "As cinco da árvore — ramo é sempre ponte.",
                why: "<p>Só na árvore sozinha. Aqui o elo devolveu um segundo caminho entre D e E, " +
                  "e B–D e B–E perderam o status.</p>",
              },
              {
                text: "<code>A–B</code>, <code>A–C</code> e <code>C–F</code>: os ramos que ficaram fora do ciclo.",
                ok: true,
                why: "<p>Ponte é aresta que não está em ciclo nenhum. O único ciclo é D–B–E–D, " +
                  "então saem da lista B–D, B–E e o próprio elo D–E; sobram A–B, A–C e C–F.</p>",
              },
              {
                text: "Nenhuma: um grafo com ciclo não tem ponte.",
                why: "<p>O ciclo derruba só as arestas <em>dele</em>. Remova A–C e {C, F} se separa do resto — " +
                  "ela continua sendo ponte.</p>",
              },
            ]
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: nodesOf(tree, CYCLE_TITLES),
            edges: edgesOf(withCycle, {
              ab: { kind: "tree", title: "ramo A–B: continua ponte — está fora do ciclo" },
              ac: { kind: "tree", title: "ramo A–C: continua ponte — está fora do ciclo" },
              bd: { kind: "tree", title: "ramo B–D: está no ciclo D–B–E–D, logo não é ponte" },
              be: { kind: "tree", title: "ramo B–E: está no ciclo D–B–E–D, logo não é ponte" },
              cf: { kind: "tree", title: "ramo C–F: ponte — removê-lo isola F" },
              de: { kind: "back", dashed: true, title: "elo D–E: removê-lo não desconecta ninguém" },
            }),
          }, {
            view: VIEW,
            activeEdges: ["cf", "de"],
            highlight: ["F"],
          });
          legend(svg, [
            { kind: "tree", label: "ramo de T" },
            { kind: "back", label: "elo (fora de T)" },
          ]);
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Para um grafo finito G com N vértices, as seis linhas abaixo dizem a mesma coisa: " +
          "qualquer uma delas serve de definição e as outras viram teorema.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Equivalências",
            html:
              "<ul>" +
              "<li>G é conexo e acíclico.</li>" +
              "<li>G é conexo e |E| = N − 1.</li>" +
              "<li>G é acíclico e |E| = N − 1.</li>" +
              "<li>Existe <em>exatamente um</em> caminho entre cada par de vértices.</li>" +
              "<li>G é conexo e <em>minimal</em>: remover qualquer aresta desconecta.</li>" +
              "<li>G é acíclico e <em>maximal</em>: acrescentar qualquer aresta nova cria ciclo — e um só.</li>" +
              "</ul>" +
              "<p>Fora da lista, mas do mesmo assunto: G é conexo ⇔ existe árvore geradora; " +
              "sendo desconexo com K componentes, sai floresta geradora com N − K arestas.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Onde a equivalência quebra se você trocar a hipótese",
            html:
              "Escrever “G é conexo e toda aresta nova cria um único ciclo” <b>não</b> caracteriza árvore: " +
              "num grafo completo não existe aresta nova para acrescentar, a condição vale à toa e K₄ " +
              "passaria por árvore. É por isso que a linha certa exige <em>acíclico</em> e maximal, " +
              "não <em>conexo</em> e maximal.",
          });
          checklist(host, [
            "Citei duas das três propriedades (conexo, acíclico, N − 1)? Uma só não caracteriza.",
            "Contei os elos como M − (N − 1), e não “as arestas feias do desenho”?",
            "Se G é desconexo, respondi floresta geradora — nunca árvore geradora.",
            "Disse ponte de quê? A mesma aresta é ponte da geradora T e pode não ser ponte de G.",
          ], "Checklist antes de responder");
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-arvores",
    num: "06",
    subject: "Grafos",
    section: "Árvores",
    title: "Árvores e geradoras",
    type: "conceitual",
    tags: ["árvore", "folha", "geradora", "floresta", "ciclo fundamental"],
    hubDesc: "Folhas, N−1 arestas, caminho único e árvores geradoras.",
    statement: "Entenda a definição de árvore, as propriedades equivalentes e como uma geradora (ou floresta) se obtém de G.",
    provenance: {
      kind: "conceito",
      sourceId: "introducao-arvores",
      label: "Introdução às árvores e árvore geradora",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
