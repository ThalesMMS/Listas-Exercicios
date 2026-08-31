/*
 * gr-ciclos-agm.js — Ciclos fundamentais relativos à AGM, atualização O(m)
 * após remoção de aresta, e caminhos disjuntos via fluxo unitário.
 * ID estável: gr-ciclos-agm.
 *
 * Não reimplementa Prim/Kruskal (R6 gr-agm) nem FF (R6 gr-fluxo-maximo):
 * usa a árvore já obtida e a rede unitária como redução.
 *
 * Legibilidade/interação (R16): focus nos passos em que só o ciclo, o corte ou
 * o caminho aumentante importam; title/note explicam peso, lado do corte e
 * papel de fonte/sumidouro.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var nodes = [
    { id: "A", x: 120, y: 110 },
    { id: "B", x: 380, y: 80 },
    { id: "C", x: 180, y: 310 },
    { id: "D", x: 520, y: 280 },
  ];
  var treeEdges = [
    { from: "A", to: "B", weight: 4, kind: "tree", id: "AB" },
    { from: "A", to: "C", weight: 8, kind: "tree", id: "AC" },
    { from: "C", to: "D", weight: 2, kind: "tree", id: "CD" },
  ];
  var extraEdges = [
    { from: "B", to: "C", weight: 11, id: "BC" },
    { from: "B", to: "D", weight: 9, id: "BD" },
    { from: "A", to: "D", weight: 15, id: "AD" },
  ];
  var allEdges = treeEdges.concat(extraEdges);

  // Clona a lista aplicando campos extras por id. Coordenadas nunca mudam:
  // entre passos só mudam kind/dashed/title/note e as flags de destaque.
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

  function nodesWith(extra) {
    return withExtra(nodes, extra, function (n) { return n.id; });
  }

  function edgesWith(base, extra) {
    return withExtra(base, extra, function (e) { return e.id; });
  }

  function ask(question, answer, opts) {
    return typeof G.ask === "function" ? G.ask(question, answer, opts) : "";
  }

  // Múltipla escolha: o distrator é o erro clássico, e explica a si mesmo.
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

  var EDGE_TITLES = {
    AB: { title: "A–B (4): ramo de T" },
    AC: { title: "A–C (8): ramo de T — o mais caro da árvore" },
    CD: { title: "C–D (2): ramo de T" },
    BC: { title: "B–C (11): extra, fora de T" },
    BD: { title: "B–D (9): extra, fora de T — a mais barata das três" },
    AD: { title: "A–D (15): extra, fora de T" },
  };

  function drawG(svg, opts) {
    opts = opts || {};
    var edges = opts.edges || edgesWith(allEdges, EDGE_TITLES);
    G.drawTree(svg, { nodes: opts.nodes || nodes, edges: edges }, {
      view: VIEW,
      focus: opts.focus,
      dim: opts.dim,
      active: opts.active,
      highlight: opts.highlight,
      marked: opts.marked,
      activeEdges: opts.activeEdges,
    });
  }

  var pathNodes = [
    { id: "1", x: 120, y: 210, role: "source", title: "1 — fonte: todo caminho começa aqui" },
    { id: "2", x: 320, y: 90, title: "2 — vértice interno: conserva o que entra" },
    { id: "3", x: 320, y: 330, title: "3 — vértice interno: conserva o que entra" },
    { id: "4", x: 560, y: 210, role: "sink", title: "4 — sumidouro: todo caminho termina aqui" },
  ];
  var CAP_TITLE = "capacidade 1: esta aresta cabe em no máximo um caminho";
  var pathEdges = [
    { from: "1", to: "2", capacity: 1, flow: 0, id: "12", title: CAP_TITLE },
    { from: "1", to: "3", capacity: 1, flow: 0, id: "13", title: CAP_TITLE },
    { from: "2", to: "4", capacity: 1, flow: 0, id: "24", title: CAP_TITLE },
    { from: "3", to: "4", capacity: 1, flow: 0, id: "34", title: CAP_TITLE },
  ];

  function flowEdges(extra) {
    return withExtra(pathEdges, extra, function (e) { return e.id; });
  }

  function build() {
    return [
      G.svgStep(
        "A AGM é uma árvore; o resto fecha ciclos",
        "<p>Kruskal/Prim (guia <code>gr-agm</code>) devolvem T com n−1 arestas, em verde. " +
          "Cada aresta extra e ∉ T, reunida a T, cria <span class='accent'>exatamente um ciclo</span>: " +
          "o caminho único em T entre os extremos de e, mais e. Esse é o ciclo fundamental de e relativo a T.</p>" +
          "<p>Com G conexo há m − n + 1 deles — um por extra. Aqui n = 4, m = 6 → 3 ciclos. " +
          "(Se G tivesse K componentes, seriam m − n + K.) T = {AB 4, AC 8, CD 2}, custo 14.</p>",
        VIEW,
        function (svg) {
          drawG(svg, { marked: ["A", "B", "C", "D"] });
          legend(svg, [
            { kind: "tree", label: "ramo de T" },
            { color: "var(--ink-dim)", label: "extra (fora de T)" },
          ]);
        }
      ),
      G.svgStep(
        "Ciclo de BC: B-A-C-B",
        "<p>A extra BC (11) não está em T. O caminho em T de B a C é B-A-C, e só ele fica aceso — " +
          "D escurece porque não participa deste ciclo.</p>" +
          "<p>Não existe outro ciclo só com T ∪ {BC}: a árvore não ramifica um segundo caminho B–C. " +
          "É essa unicidade do caminho em T que torna o ciclo fundamental bem definido.</p>",
        VIEW,
        function (svg) {
          drawG(svg, {
            focus: true,
            active: ["B", "C"],
            highlight: ["A"],
            activeEdges: [["B", "C"], ["A", "B"], ["A", "C"]],
          });
        }
      ),
      G.domStep(
        "Os três ciclos fundamentais",
        "<p>Repita para cada extra: encontre em T o caminho único entre as pontas dela e feche com a " +
          "própria extra. O de AD usa o caminho A-C-D na árvore (não A-B, que não chega em D sem C).</p>" +
          ask(
            "Sem olhar a tabela: qual é o ciclo fundamental de BD?",
            "<p>Em T, o caminho de B a D é B-A-C-D. Somando a extra BD, o ciclo é <code>B-A-C-D-B</code>. " +
              "Repare que ele passa por <em>todos</em> os vértices — nada obriga um ciclo fundamental a ser curto.</p>",
            {
              hint: "<p>Ande de B até D usando <b>só as arestas verdes</b>: a própria BD está fora de T " +
                "e não pode entrar no caminho.</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Extra", "Caminho em T", "Ciclo fundamental"],
            rows: [
              ["BC (11)", "B-A-C", "B-A-C-B"],
              ["BD (9)", "B-A-C-D", "B-A-C-D-B"],
              ["AD (15)", "A-C-D", "A-C-D-A"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Contagem e armadilha",
            html:
              "m − n + 1 = 6 − 4 + 1 = 3, um por extra. Se a prova pede “todos os ciclos fundamentais”, " +
              "a resposta é essa lista, <b>relativa a T</b> — não “todos os ciclos do grafo” (que são mais) " +
              "nem os ciclos de um subgrafo qualquer.",
          });
        }
      ),
      G.svgStep(
        "Atualizar a AGM: extra que não estava em T",
        "<p>Remove-se uma aresta e de G. Se e ∉ T, então T ⊆ G − e e T continua geradora mínima: " +
          "nada a fazer, tempo O(1) depois de testar a pertinência.</p>" +
          "<p>Exemplo: sai BC (11), em vermelho tracejado. As três arestas verdes seguem sendo AGM de " +
          "G − BC, com o mesmo custo 14. Nenhuma conta a refazer.</p>",
        VIEW,
        function (svg) {
          drawG(svg, {
            edges: edgesWith(allEdges, {
              AB: EDGE_TITLES.AB,
              AC: EDGE_TITLES.AC,
              CD: EDGE_TITLES.CD,
              BC: { kind: "cut", dashed: true, title: "B–C removida de G — estava fora de T" },
              BD: EDGE_TITLES.BD,
              AD: EDGE_TITLES.AD,
            }),
            marked: ["A", "B", "C", "D"],
          });
          legend(svg, [
            { kind: "tree", label: "T (inalterada)" },
            { kind: "cut", label: "aresta removida" },
          ]);
        }
      ),
      G.svgStep(
        "Se e ∈ T: a árvore parte em dois lados",
        "<p>Agora sai AC (8), que <em>era</em> ramo. Sem ela T se quebra em duas componentes: " +
          "X = {A, B} e Y = {C, D}. Nenhuma aresta de X para X (ou de Y para Y) reconecta nada.</p>" +
          "<p>Logo qualquer AGM de G − AC precisa conter uma aresta do corte δ(X). " +
          "Achar X é uma busca em T − e, que custa O(n).</p>" +
          choice(
            "Qual aresta entra no lugar de AC?",
            [
              {
                text: "<code>CD</code> = 2, a mais barata que restou em G.",
                why: "<p>É o erro que custa a questão. CD já está em T e tem as <em>duas</em> pontas em Y: " +
                  "ela não atravessa o corte, então não reconecta X a Y. Barato não é critério — " +
                  "cruzar o corte é.</p>",
              },
              {
                text: "<code>BD</code> = 9, a mais barata entre as que atravessam δ(X).",
                ok: true,
                why: "<p>Das três que cruzam (BD 9, BC 11, AD 15), é a leve. Pela propriedade do corte, " +
                  "(T − AC) ∪ {BD} é AGM de G − AC.</p>",
              },
              {
                text: "<code>BC</code> = 11, porque B e C são as pontas do caminho que se quebrou.",
                why: "<p>BC cruza o corte, então <em>serve</em> para reconectar — mas custa 2 a mais que BD. " +
                  "A ponta do caminho quebrado não tem privilégio nenhum: o critério é só o peso entre " +
                  "as que cruzam.</p>",
              },
            ],
            { tag: "Decida antes do próximo passo" }
          ),
        VIEW,
        function (svg) {
          drawG(svg, {
            nodes: nodesWith({
              A: { color: 0, note: "lado X", title: "A: componente X de T − AC" },
              B: { color: 0, note: "lado X", title: "B: componente X de T − AC" },
              C: { color: 1, note: "lado Y", title: "C: componente Y de T − AC" },
              D: { color: 1, note: "lado Y", title: "D: componente Y de T − AC" },
            }),
            edges: edgesWith(allEdges, {
              AB: { kind: "tree", title: "A–B (4): sobrevive, dentro de X" },
              CD: { kind: "tree", title: "C–D (2): sobrevive, dentro de Y" },
              AC: { kind: "cut", dashed: true, title: "A–C (8) removida: era o ramo que unia X e Y" },
              BC: { title: "B–C (11): atravessa o corte δ(X)" },
              BD: { title: "B–D (9): atravessa o corte δ(X)" },
              AD: { title: "A–D (15): atravessa o corte δ(X)" },
            }),
          });
        }
      ),
      G.svgStep(
        "A leve do corte reconecta em O(m)",
        "<p>Das três que atravessam δ(X) — BD = 9, BC = 11 e AD = 15 — a de menor custo é " +
          "<span class='ok'>BD = 9</span>, e é só ela que fica acesa.</p>" +
          "<p>Nova T = (T − AC) ∪ {BD}, custo 14 − 8 + 9 = 15. Varrer as m arestas atrás do mínimo do " +
          "corte custa <span class='formula'>O(m)</span>, e a busca que achou X custou O(n). " +
          "<span class='no'>Proibido</span> pelo enunciado clássico: rodar Kruskal do zero, que é bem mais caro.</p>",
        VIEW,
        function (svg) {
          drawG(svg, {
            edges: edgesWith(allEdges, {
              AB: { kind: "tree", title: "A–B (4): ramo mantido" },
              CD: { kind: "tree", title: "C–D (2): ramo mantido" },
              AC: { kind: "cut", dashed: true, title: "A–C (8): removida" },
              BD: { kind: "tree", title: "B–D (9): entra no lugar de A–C" },
              BC: { title: "B–C (11): perde por 2" },
              AD: { title: "A–D (15): perde por 6" },
            }),
            marked: ["A", "B", "C"],
            active: ["D"],
            activeEdges: [["B", "D"]],
          });
          legend(svg, [
            { kind: "tree", label: "nova T" },
            { kind: "cut", label: "removida" },
            { color: "var(--ink-dim)", label: "candidata que perdeu" },
          ]);
        }
      ),
      G.svgStep(
        "Caminhos aresta-disjuntos viram fluxo unitário",
        "<p>Trocamos de problema: quantos caminhos de u a v não compartilham aresta? Construa uma rede " +
          "copiando o dígrafo, fonte u, sumidouro v, capacidade <span class='accent'>1 em todo arco</span>.</p>" +
          "<p>A capacidade 1 é exatamente a restrição “cada aresta serve a um caminho só”. " +
          "Não divida vértice nenhum em dois aqui: essa transformação existe, mas troca o problema " +
          "por disjunção em <em>vértices</em> (é o que o último passo discute). " +
          "Cada rótulo mostra fluxo/capacidade — por enquanto tudo em 0/1.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: pathNodes, edges: flowEdges() }, {
            view: VIEW,
            directed: true,
            active: ["1"],
          });
        }
      ),
      G.svgStep(
        "Primeiro caminho aumentante: 1-2-4",
        "<p>Busque um caminho da fonte ao sumidouro em que todo arco ainda tenha folga. " +
          "1-2-4 serve, e o gargalo é 1 (a menor capacidade residual do caminho): empurre 1 unidade.</p>" +
          "<p>Os dois arcos ficam 1/1, ou seja, saturados. O ramo por 3 escureceu porque nada nele mudou " +
          "neste passo — ele é o candidato do próximo aumento.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, {
            nodes: pathNodes,
            edges: flowEdges({
              12: { flow: 1, title: "1→2 saturada: 1/1, sem folga" },
              24: { flow: 1, title: "2→4 saturada: 1/1, sem folga" },
            }),
          }, {
            view: VIEW,
            directed: true,
            focus: true,
            marked: ["1"],
            active: ["2", "4"],
            activeEdges: [["1", "2"], ["2", "4"]],
          });
        }
      ),
      G.svgStep(
        "Decompor o fluxo em caminhos",
        "<p>O segundo aumentante é 1-3-4, também com gargalo 1. Fluxo total = 2, e todos os arcos " +
          "estão em 1/1.</p>" +
          "<p>Para ler os caminhos de volta: enquanto houver arco com fluxo 1 saindo da fonte, siga uma " +
          "trilha de fluxo 1 até o sumidouro e subtraia. Saem 1-2-4 e 1-3-4. " +
          "Complexidade com capacidade unitária: FF é O(m F) ⊆ O(m²).</p>" +
          "<p>Por que não há um terceiro? Remover os dois arcos que saem de 1 já desliga 4 de 1: " +
          "esse é um corte de <b>2</b> arestas, e todo caminho gasta pelo menos uma delas — " +
          "logo o máximo é ≤ 2. O <span class='accent'>teorema de Menger</span> para arestas diz que " +
          "esse limite é sempre exato: o máximo de caminhos aresta-disjuntos de u a v é igual ao " +
          "mínimo de arestas cuja remoção separa v de u. Aqui os dois lados valem 2.</p>" +
          choice(
            "E se o enunciado pedisse caminhos disjuntos em <em>vértices</em>?",
            [
              {
                text: "Nada muda: capacidade 1 nos arcos já impede repetir vértice.",
                why: "<p>Não impede. Dois caminhos podem ser aresta-disjuntos e ainda assim cruzar num " +
                  "vértice comum, entrando por um arco e saindo por outro. Aqui eles por acaso não cruzam; " +
                  "em geral cruzam.</p>",
              },
              {
                text: "Divide-se cada vértice interno v em <code>v<sub>ent</sub> → v<sub>sai</sub></code> " +
                  "com capacidade 1, e o fluxo máximo passa a contar caminhos disjuntos em vértices.",
                ok: true,
                why: "<p>O arco interno é o que limita a <em>passagem</em> por v a uma unidade. " +
                  "Fonte e sumidouro não se dividem. É a versão de Menger para vértices, pela mesma " +
                  "redução a fluxo.</p>",
              },
              {
                text: "Acha-se um caminho, apagam-se os vértices dele e repete-se até não achar mais.",
                why: "<p>Guloso sem retorno: sem os arcos reversos do residual não há como desfazer uma " +
                  "escolha ruim, e o resultado pode ficar abaixo do máximo. É exatamente o que o fluxo " +
                  "conserta.</p>",
              },
            ]
          ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, {
            nodes: pathNodes,
            edges: flowEdges({
              12: { flow: 1, title: "1→2 saturada (caminho 1)" },
              24: { flow: 1, title: "2→4 saturada (caminho 1)" },
              13: { flow: 1, title: "1→3 saturada (caminho 2)" },
              34: { flow: 1, title: "3→4 saturada (caminho 2)" },
            }),
          }, {
            view: VIEW,
            directed: true,
            marked: ["1", "2", "3", "4"],
            activeEdges: [["1", "2"], ["2", "4"], ["1", "3"], ["3", "4"]],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Ciclo fundamental = extra + caminho único na AGM. Atualizar após remover e ∈ T é o mínimo " +
          "do corte das duas componentes, O(m). Caminhos aresta-disjuntos = fluxo máximo com capacidade 1.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "A AGM define os ciclos das extras; o corte da árvore quebrada atualiza T em tempo linear; disjunção de arestas é fluxo unitário.",
          });
          EX.Content.table(host, {
            headers: ["Pedido", "Não fazer", "Fazer"],
            rows: [
              ["ciclos fundamentais", "listar qualquer ciclo", "um por extra, relativo a T"],
              ["AGM de G − e", "Kruskal/Prim do zero", "se e∈T, mínimo do corte, O(m)"],
              ["caminhos disjuntos", "capacidade nos vértices", "cap. 1 nos arcos, max flow"],
            ],
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro que custa a questão",
            html:
              "Depois de remover e ∈ T, escolher a aresta <b>mais barata que sobrou em G</b> em vez da " +
              "mais barata <b>do corte</b>. Uma aresta com as duas pontas do mesmo lado não reconecta " +
              "nada — ela fecha ciclo dentro de uma componente e a resposta deixa de ser uma árvore.",
          });
          checklist(host, [
            "Listei um ciclo por extra (m − n + 1 = 3), e cada um usa o caminho da própria T?",
            "A aresta que repôs e ∈ T cruza o corte, e é a mais leve entre as que cruzam?",
            "A nova T ainda tem n − 1 arestas e o custo novo é o antigo − peso(e) + peso(entrante)?",
            "No problema de caminhos, a capacidade 1 está nos arcos (disjunção em arestas) e não nos vértices?",
          ], "Antes de entregar, confira");
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-ciclos-agm",
    num: "CF",
    subject: "Grafos",
    section: "Árvores",
    title: "Ciclos fundamentais e atualização da AGM",
    type: "conceitual",
    tags: ["agm", "ciclo fundamental", "corte", "caminhos disjuntos", "menger"],
    hubDesc: "Ciclos de T ∪ {e}, atualização O(m) após remover aresta e caminhos disjuntos via fluxo.",
    statement:
      "Entenda o ciclo fundamental de uma extra relativo à AGM, atualize T em O(m) quando uma aresta some, e reduza caminhos aresta-disjuntos a fluxo com capacidade 1.",
    provenance: {
      kind: "conceito",
      sourceId: "ciclos-agm",
      label: "Ciclos fundamentais, atualização de AGM e caminhos disjuntos",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
