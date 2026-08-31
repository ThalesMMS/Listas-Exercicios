/*
 * gp-p2-23-02-q4.js — Serialização como ordenação topológica.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /* Exemplo mínimo: A referencia B e C; B referencia D; C referencia D. */
  var NODES = [
    { id: "A", x: 120, y: 200 },
    { id: "B", x: 340, y: 90 },
    { id: "C", x: 340, y: 310 },
    { id: "D", x: 580, y: 200 },
  ];

  var PAPEL = {
    A: "Objeto A — referencia B e C. Nada aponta para A, então indegree 0.",
    B: "Objeto B — referenciado por A; referencia D.",
    C: "Objeto C — referenciado por A; referencia D.",
    D: "Objeto D — folha: não referencia ninguém, mas é referenciado por B e por C.",
  };

  var EDGES = [
    { id: "AB", from: "A", to: "B", directed: true, title: "A→B: A referencia B, logo A precisa ser serializado antes de B." },
    { id: "AC", from: "A", to: "C", directed: true, title: "A→C: A referencia C, logo A vem antes de C." },
    { id: "BD", from: "B", to: "D", directed: true, title: "B→D: B referencia D, logo B vem antes de D." },
    { id: "CD", from: "C", to: "D", directed: true, title: "C→D: C referencia D, logo C vem antes de D." },
  ];

  var LEGENDA = [
    { color: "var(--yellow)", label: "emitindo agora" },
    { color: "var(--green)", label: "já serializado" },
    { kind: "back", label: "arco que fecha ciclo" },
    { color: "var(--ink-dim)", label: "ainda pendente" },
  ];

  /* Vértices com o grau de entrada corrente na pílula de anotação. */
  function objs(indeg, tempos) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = PAPEL[n.id];
      if (indeg && indeg[n.id] != null) {
        c.note = "indeg " + indeg[n.id];
        c.title = PAPEL[n.id] + " Grau de entrada agora: " + indeg[n.id] + ".";
      }
      if (tempos && tempos[n.id]) {
        c.disc = tempos[n.id][0];
        c.fin = tempos[n.id][1];
        c.title = PAPEL[n.id] + " DFS: descoberto em " + tempos[n.id][0] +
          ", terminado em " + tempos[n.id][1] + ".";
      }
      return c;
    });
  }

  function legenda(svg) {
    if (typeof G.legendSvg === "function") G.legendSvg(svg, LEGENDA, { corner: "top-left" });
  }

  function pergunta(q, a, o) {
    return typeof G.ask === "function" ? G.ask(q, a, o) : "";
  }

  function escolha(q, alts, o) {
    return typeof G.choice === "function" ? G.choice(q, alts, o) : "";
  }

  function mudou(items) {
    return typeof G.changed === "function" ? G.changed(items) : "";
  }

  function build() {
    return [
      G.domStep(
        "Traduz o texto em V, E e objetivo",
        "<p>Vértices: cada estrutura/objeto a serializar, um vértice só (é isso que garante “uma única vez”). Arestas: o arco direcionado u→v existe se e somente se u faz referência a v — a relação de dependência que o enunciado manda aproveitar.</p>" +
        "<p>Objetivo: uma ordem linear em que todo referenciador apareça antes do referenciado; isto é exatamente uma ordenação topológica do dígrafo. Complexidade: Kahn ou DFS em O(n + m), n objetos e m referências.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["peça do enunciado", "no modelo de grafo"],
            rows: [
              ["estrutura/objeto", "vértice (emitido uma única vez)"],
              ["“faz referência a”", "arco direcionado u → v"],
              ["“apareça antes das referenciadas”", "u precede v na ordem de saída"],
              ["não há custo nem capacidade", "dígrafo de precedência, sem pesos"],
              ["método", "ordenação topológica: Kahn O(n+m) ou DFS O(n+m)"],
            ],
          });
        }
      ),
      G.svgStep(
        "O dígrafo de referências do exemplo",
        "<p>Exemplo mínimo, suficiente para exercitar a regra: A referencia B e C; B e C referenciam D. O grafo é acíclico, então a ordenação topológica existe.</p>" +
        "<p>A pílula sob cada vértice traz o grau de entrada — quantas referências <em>chegam</em> nele. Repare que só A tem grau 0, e D acumula 2.</p>" +
        pergunta(
          "Quantas ordens de serialização <strong>diferentes</strong> este dígrafo admite?",
          "<p>Duas: <code>A, B, C, D</code> e <code>A, C, B, D</code>. A é obrigatoriamente a primeira (é o único com indegree 0) e D a última (depende de B e de C); entre elas, B e C não se referenciam, então a ordem relativa é livre.</p>" +
          "<p>Guarde isto: a ordenação topológica <strong>não é única</strong>. Mais adiante a variante por DFS devolve justamente a outra das duas, e as duas respostas valem.</p>",
          { tag: "Preveja", reveal: "Conferir", hint: "<p>Pergunte quem <em>tem</em> de vir primeiro e quem <em>tem</em> de vir por último; o que sobrar no meio é livre.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: objs({ A: 0, B: 1, C: 1, D: 2 }),
            edges: EDGES,
          }, { view: VIEW, directed: true, active: ["A"] });
          legenda(svg);
        }
      ),
      G.domStep(
        "A regra de Kahn: emite quem tem indegree 0",
        "<p>Grau de entrada 0 significa “nenhum objeto ainda por emitir precisa vir antes deste”. Com o arco lido como u→v = “u referencia v”, quem tem indegree 0 é justamente o objeto que ninguém referencia — o candidato seguro para sair primeiro.</p>" +
        "<p>Ao emitir u, todo arco u→v é removido e o indegree de v cai 1. O vértice v entra na fila no instante em que seu contador chega a 0. Cada arco é olhado uma vez: O(n + m).</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["vértice", "indegree inicial", "quem aponta para ele"],
            rows: [
              ["A", "0", "—"],
              ["B", "1", "A"],
              ["C", "1", "A"],
              ["D", "2", "B, C"],
            ],
            activeRow: 0,
          });
          G.queue(host, ["A"], { title: "Fila de grau zero, no começo", active: 0 });
          if (typeof G.selfCheck === "function") {
            G.selfCheck(host, {
              pergunta: "Se o arco fosse desenhado ao contrário (v→u, “v é exigido por u”), qual seria a ordem produzida?",
              dica: "Pense em quem teria indegree 0 nesse desenho.",
              resposta: "<p>Seria D, B, C, A — exatamente a ordem inversa da pedida. O enunciado quer o referenciador <em>antes</em>, logo o arco tem de sair de quem referencia.</p>",
            });
          }
        }
      ),
      G.svgStep(
        "Emite A: os dois arcos de A somem",
        "<p>A sai da fila e vai para a saída. Removendo A→B e A→C, os graus de entrada de B e de C caem de 1 para 0 e ambos entram na fila.</p>" +
        "<p>Só o que A toca está aceso; D fica escurecido de propósito, porque nada nesta emissão o alcança. Confira mesmo assim a pílula dele: continua em indegree 2 — remover A→B e A→C não toca em nenhuma referência que <em>chega</em> em D.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: objs({ A: 0, B: 0, C: 0, D: 2 }),
            edges: EDGES,
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["A"], activeEdges: [["A", "B"], ["A", "C"]],
          });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Emite B e depois C: o indegree de D cai a 0",
        "<p>A fila tem dois candidatos simultâneos, B e C. Qualquer um serve — a ordenação topológica não é única. Adotamos desempate lexicográfico: B, depois C.</p>" +
        "<p>Ao emitir B some B→D (indegree de D vai a 1); ao emitir C some C→D (vai a 0), e só então D entra na fila. É por isso que D não podia sair antes: faltava uma referência pendente.</p>" +
        mudou([
          "saída: A → <strong>A, B, C</strong>",
          "indeg(D): 2 → 1 (saiu B→D) → <strong>0</strong> (saiu C→D)",
          "fila de grau zero: {B, C} → <strong>{D}</strong>",
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: objs({ A: 0, B: 0, C: 0, D: 0 }),
            edges: EDGES,
          }, {
            view: VIEW, directed: true,
            marked: ["A"], active: ["B", "C"],
            activeEdges: [["B", "D"], ["C", "D"]],
          });
          legenda(svg);
        }
      ),
      G.svgStep(
        "Emite D e a fila esvazia",
        "<p>D sai por último, com todas as suas referências de entrada já resolvidas. A fila fica vazia e o contador de emitidos chegou a 4 = n, o que confirma que não havia ciclo.</p>" +
        "<p>D é o único em amarelo porque a única coisa que este passo decide é a saída dele; os três anteriores já estão fixados, em verde.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: objs({ A: 0, B: 0, C: 0, D: 0 }),
            edges: EDGES,
          }, {
            view: VIEW, directed: true,
            marked: ["A", "B", "C"], active: ["D"],
          });
          legenda(svg);
        }
      ),
      G.domStep(
        "A ordem A, B, C, D e a verificação do invariante",
        "<p>Conferir a resposta é olhar arco por arco: em toda referência u→v, u aparece antes de v na lista. Se um único arco apontar “para trás”, a ordem está errada.</p>" +
        "<p>E cada objeto aparece uma única vez porque cada vértice é enfileirado exatamente quando seu contador chega a 0, e desenfileirado uma vez.</p>",
        function (host) {
          G.visited(host, ["A", "B", "C", "D"], { title: "Saída da serialização" });
          EX.Content.table(host, {
            headers: ["referência", "posição de u", "posição de v", "u antes de v?"],
            rows: [
              ["A → B", "1", "2", "sim"],
              ["A → C", "1", "3", "sim"],
              ["B → D", "2", "4", "sim"],
              ["C → D", "3", "4", "sim"],
            ],
          });
          G.queue(host, [], { title: "Fila de grau zero, no fim" });
        }
      ),
      G.svgStep(
        "E se houver ciclo de referências?",
        "<p>Suponha que B também referenciasse A. Agora A e B esperam um pelo outro: nenhum dos dois chega a indegree 0, a fila esvazia cedo e Kahn termina com |ordem| = 0 &lt; n.</p>" +
        "<p>Esse é o teste de aciclicidade de graça: contar quantos vértices saíram. Se saírem menos que n, os que ficaram formam pelo menos um ciclo — e a serialização simples é impossível.</p>" +
        escolha(
          "Com o arco <code>B→A</code> acrescentado, quantos vértices Kahn consegue emitir antes de travar?",
          [
            { text: "Nenhum", ok: true,
              why: "<p>Os indegrees passam a ser A = 1 (por B), B = 1 (por A), C = 1 (por A) e D = 2 (por B e C). Nenhum vale 0, então a fila inicial já nasce vazia e |ordem| = 0 &lt; 4.</p>" },
            { text: "Dois — C e D, que estão fora do ciclo",
              why: "<p>Estar fora do ciclo não basta: C só zera quando A for emitido, e A nunca é. Um ciclo trava tudo que <em>depende</em> dele, não só os vértices que ele contém.</p>" },
            { text: "Todos os quatro, só que numa ordem ruim",
              why: "<p>Se Kahn emitisse os quatro, existiria ordenação topológica — e um dígrafo com ciclo não tem nenhuma. Emitir A exigiria B antes, e emitir B exigiria A antes.</p>" },
          ],
          { tag: "Nomeie a armadilha" }
        ),
        VIEW,
        function (svg) {
          var loop = EDGES.concat([
            { id: "BA", from: "B", to: "A", directed: true, kind: "back",
              title: "B→A fecha o ciclo A→B→A: nem A nem B chegam a indegree 0." },
          ]);
          G.draw(svg, {
            nodes: objs({ A: 1, B: 1, C: 1, D: 2 }),
            edges: loop,
          }, {
            view: VIEW, directed: true, focus: true,
            active: ["A", "B"], activeEdges: [["B", "A"]],
          });
          legenda(svg);
        }
      ),
      G.domStep(
        "Armadilhas: sentido do arco e “quebrar” o ciclo",
        "<p>A primeira armadilha é orientar o arco ao contrário. O enunciado pede que o objeto apareça <em>antes</em> das estruturas que ele referencia, então o arco sai de quem referencia. Com v→u a ordenação topológica devolve a lista invertida, e a resposta fica errada mesmo com o algoritmo certo.</p>" +
        "<p>A segunda é inventar uma quebra de ciclo. O texto não menciona referência fraca, identificador adiado nem placeholder — nada que autorize serializar um objeto pela metade. O método canônico detecta o ciclo e recusa, e é isso que se responde.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Ordem invertida vale zero",
            html: "u→v deve significar “u referencia v”. Se você escrever v→u (“v é pré-requisito de u”), a ordenação topológica entrega D, B, C, A — o oposto do pedido.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Ciclo: acusar, não improvisar",
            html: "|ordem| &lt; n ⇒ há ciclo. A resposta correta é reportar a impossibilidade (ou exigir uma extensão do formato), não escolher uma aresta para ignorar.",
          });
        }
      ),
      G.svgStep(
        "Alternativa: DFS e a ordem inversa dos términos",
        "<p>A mesma resposta sai de uma busca em profundidade sobre os arcos de referência: empilhe cada vértice quando ele <em>termina</em> e leia a pilha ao contrário. As pílulas mostram [descoberta/término].</p>" +
        "<p>Aqui: A [1/8], B [2/5], D [3/4], C [6/7]. Ordem inversa de término (8, 7, 5, 4): <strong>A, C, B, D</strong> — é a outra das duas ordens previstas lá no começo, e vale tanto quanto a de Kahn.</p>" +
        "<p>O teste de ciclo também sai de graça: se a DFS encontrasse um arco para um vértice já descoberto e ainda <em>não</em> terminado (cinza, na convenção branco/cinza/preto), esse seria um arco de retorno — e arco de retorno é ciclo. Aqui o único arco não pertencente à árvore é C→D, e ele encontra D já terminado (preto) e com descoberta anterior à de C (3 &lt; 6): é arco de <em>cruzamento</em>, inofensivo.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: objs(null, { A: [1, 8], B: [2, 5], C: [6, 7], D: [3, 4] }),
            edges: EDGES,
          }, {
            view: VIEW, directed: true, marked: ["A", "B", "C", "D"],
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Modelo: dígrafo de precedência. Método: ordenação topológica. O “um ele” do enunciado original é um erro de digitação e não muda a leitura: cada objeto aparece antes das estruturas que referencia.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Modele um dígrafo com um vértice por estrutura/objeto e um arco u→v sempre que u fizer referência a v. " +
              "Se o dígrafo for acíclico, uma ordenação topológica (Kahn com fila de grau de entrada zero, ou DFS lendo os términos ao contrário) em O(n+m) serializa cada objeto <strong>uma única vez</strong> e sempre <strong>antes</strong> dos que ele referencia. " +
              "Se sobrarem vértices sem sair, há ciclo de referências e a serialização direta é impossível.",
          });
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              "“A depende de B / A referencia B” ⇒ dígrafo de precedência",
              "arco no sentido de quem deve sair primeiro",
              "Kahn: fila de indegree 0, decrementa ao emitir, O(n+m)",
              "cada vértice sai uma vez ⇒ serializado uma única vez",
              "|ordem| < n ⇒ ciclo: recuse em vez de improvisar",
            ], { title: "Como reconhecer na prova" });
          }
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p2-23-02-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 2 · 2023/2",
    title: "Serialização e ordem topológica",
    type: "conceitual",
    tags: ["modelagem", "ordenacao-topologica", "kahn"],
    hubDesc: "Modelar referências como DAG e serializar por Kahn, detectando ciclos.",
    statement:
      "<p>No contexto de armazenamento e transmissão de dados, serialização é o processo de transformação de estruturas de dados ou objetos em um formato que possa ser armazenado (por exemplo, em um arquivo ou buffer de memória, ou transmitido por meio de uma conexão de rede) e reconstruído posteriormente no mesmo ou em outro ambiente computacional. Quando a série de bytes resultante é lida, ela pode ser usada para criar um clone semanticamente idêntico à estrutura de dados ou ao objeto original.</p>" +
      "<p>Para estruturas/objetos complexos, como aqueles que fazem uso extensivo de referências, este processo não é direto, uma vez que estruturas/objetos referenciados também devem ser serializados. Dessa forma, para se implementar um mecanismo adequado de serialização de dados é importante ser capaz de usar tais relações de dependência entre as estruturas/objetos, de forma a garantir que um ele seja serializado juntamente com as demais estruturas/objetos que ele faz referência.</p>" +
      "<p>Descreva como esse problema pode ser modelado utilizando grafos e forneça uma descrição de um método que garanta que cada estrutura/objeto seja serializada uma única vez e apareça antes das estruturas/objetos referenciadas por ela.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p2-23-02-q4",
      label: "2ª avaliação 2023/2 · Q4",
      exam: "p2-23-02",
      item: "q4",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
