/*
 * gr-ordenacao-topologica.js — Ordenação topológica: DFS e Kahn.
 * ID estável: gr-ordenacao-topologica.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * Helpers didáticos opcionais do kit (G.ask, G.choice, G.checklist): se não
   * estiverem carregados nesta cópia, cada wrapper degrada para markup autoral
   * equivalente — o passo entrega a mesma informação de qualquer jeito.
   */
  function ask(question, answer, opts) {
    opts = opts || {};
    if (typeof G.ask === "function") return G.ask(question, answer, opts);
    return (
      "<p><strong>" + (opts.tag || "Responda antes de avançar") + ":</strong> " + question + "</p>" +
      "<details><summary>Conferir resposta</summary>" + answer + "</details>"
    );
  }

  function choice(question, options, opts) {
    opts = opts || {};
    if (typeof G.choice === "function") return G.choice(question, options, opts);
    var out = "<p><strong>" + (opts.tag || "Escolha e só então confira") + ":</strong> " +
      question + "</p><ul>";
    options.forEach(function (o) {
      out += "<li><details><summary>" + o.text + "</summary><strong>" +
        (o.ok ? "Correta" : "Incorreta") + "</strong> " + (o.why || "") + "</details></li>";
    });
    return out + "</ul>";
  }

  function checklist(host, title, items) {
    if (typeof G.checklist === "function") {
      G.checklist(host, items.map(function (t) { return { text: t, cls: "ok" }; }), { title: title });
      return;
    }
    var html = "<ul>";
    items.forEach(function (t) { html += "<li>" + t + "</li>"; });
    EX.Content.callout(host, { kind: "tip", title: title, html: html + "</ul>" });
  }

  var nodes = [
    { id: "1", x: 90, y: 210, title: "1 — grau de entrada 0: única fonte, começa toda ordenação" },
    { id: "2", x: 250, y: 90, title: "2 — depende só de 1; sua saída decrementa 4 e 5, mas não libera nenhum dos dois: o 4 ainda espera o 3 e o 5 ainda espera o 4" },
    { id: "3", x: 250, y: 330, title: "3 — depende só de 1; sua saída decrementa 4 e 6; o 4 zera assim que o 2 também tiver saído, o 6 ainda espera o 4" },
    { id: "4", x: 430, y: 210, title: "4 — depende de 2 e de 3: só fica pronto quando ambos saírem" },
    { id: "5", x: 610, y: 90, title: "5 — depende de 2 e de 4" },
    { id: "6", x: 610, y: 330, title: "6 — depende de 3 e de 4" },
  ];
  var edges = [
    { from: "1", to: "2", title: "1 precede 2" },
    { from: "1", to: "3", title: "1 precede 3" },
    { from: "2", to: "4", title: "2 precede 4" },
    { from: "2", to: "5", title: "2 precede 5" },
    { from: "3", to: "4", title: "3 precede 4 — é este arco que impede 1,2,4,3,…" },
    { from: "3", to: "6", title: "3 precede 6" },
    { from: "4", to: "5", title: "4 precede 5" },
    { from: "4", to: "6", title: "4 precede 6" },
  ];

  /* Anota grau de entrada (ou nota livre) só nos vértices que o passo discute. */
  function noted(list, map) {
    return list.map(function (n) {
      var c = G.clone(n);
      if (map && map[c.id] != null) c.note = map[c.id];
      return c;
    });
  }

  function drawDag(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: opts.nodes || nodes, edges: edges }, {
      view: VIEW,
      directed: true,
      active: opts.active,
      highlight: opts.highlight,
      marked: opts.marked,
      activeEdges: opts.activeEdges,
      focus: opts.focus,
      dim: opts.dim,
    });
  }

  var cycleNodes = [
    { id: "A", x: 180, y: 210, title: "A — grau de entrada 0: a única extração possível" },
    { id: "B", x: 380, y: 110, title: "B — recebe de A e de C; nunca chega a 0" },
    { id: "C", x: 380, y: 310, title: "C — recebe de B; nunca chega a 0" },
  ];
  var cycleEdges = [
    { from: "A", to: "B", title: "arco de fora para o ciclo" },
    { from: "B", to: "C", title: "arco do ciclo B → C" },
    { from: "C", to: "B", title: "arco de volta C → B: é ele que fecha o ciclo" },
  ];

  function build() {
    return [
      G.svgStep(
        "Ordenação linear de um DAG",
        "<p>Ordenar topologicamente um dígrafo acíclico é enfileirar os vértices numa linha de modo que <span class='accent'>todo arco aponte para a frente</span>: se o arco (v,w) existe, v aparece antes de w.</p>" +
          "<p>Leia cada arco como “precisa vir antes”. A pergunta prática é: essa linha sempre existe? E quando existe, é única? Passe o mouse por um vértice para ver de quem ele depende antes de responder.</p>",
        VIEW,
        function (svg) {
          drawDag(svg, { active: ["1"] });
        }
      ),
      G.domStep(
        "Várias ordens válidas — e o que invalida uma",
        "<p>Vértices sem arco entre si podem trocar de lugar livremente: nada os obriga a uma ordem. Por isso um mesmo DAG costuma admitir muitas ordenações topológicas.</p>" +
          "<p>Para reprovar uma sequência basta exibir <em>um</em> arco apontando para trás — é o teste que você aplica na prova, linha por linha da tabela.</p>" +
          choice(
            "Aplique o teste em três sequências que <em>não</em> estão na tabela. Qual delas <strong>não</strong> é ordenação topológica deste DAG?",
            [
              {
                text: "<code>1, 3, 2, 4, 5, 6</code>",
                why: "<p>É válida. Entre 2 e 3 não existe arco nenhum, então trocá-los é livre; todos os oito arcos continuam apontando para a frente.</p>",
              },
              {
                text: "<code>1, 2, 3, 5, 4, 6</code>",
                ok: true,
                why: "<p>O arco <code>4→5</code> aponta para trás: o 5 aparece em 4º e o 4 em 5º. Um único arco invertido já reprova a sequência inteira — não é preciso achar os outros.</p>",
              },
              {
                text: "<code>1, 2, 3, 4, 6, 5</code>",
                why: "<p>É válida. O 4 sai antes de 5 e de 6, e entre 5 e 6 não há arco: a ordem entre eles é livre.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Sequência", "Válida?"],
            rows: [
              ["1, 2, 3, 4, 5, 6", { html: "<span class='ok'>sim</span> (Kahn com desempate lex)" }],
              ["1, 3, 2, 4, 6, 5", { html: "<span class='ok'>sim</span> (a que a DFS produz)" }],
              ["1, 2, 4, 3, 5, 6", { html: "<span class='no'>não — o arco 3→4 aponta para trás</span>" }],
              ["2, 1, 3, 4, 5, 6", { html: "<span class='no'>não — o arco 1→2 aponta para trás</span>" }],
            ],
            activeRow: 0,
          });
        }
      ),
      G.svgStep(
        "Kahn: quem não depende de ninguém",
        "<p>O grau de entrada de v (anotado <code>in</code>) conta quantos arcos chegam em v, isto é, quantas dependências ainda o bloqueiam. Só pode ser emitido agora quem tem <code>in = 0</code>.</p>" +
          "<p>Contando: 1 tem 0; 2 e 3 têm 1; 4, 5 e 6 têm 2. A fila inicial contém apenas o <code>1</code>. O laço será sempre o mesmo: extrair um vértice pronto, decrementar o <code>in</code> de cada sucessor e enfileirar quem zerar.</p>",
        VIEW,
        function (svg) {
          drawDag(svg, {
            nodes: noted(nodes, {
              "1": "in=0", "2": "in=1", "3": "in=1",
              "4": "in=2", "5": "in=2", "6": "in=2",
            }),
            active: ["1"],
          });
        }
      ),
      G.svgStep(
        "Extrai 1 → dois vértices ficam prontos ao mesmo tempo",
        "<p>Emitido o 1, seus dois arcos somem e tanto 2 quanto 3 chegam a <code>in = 0</code>. A fila agora tem dois candidatos, e o algoritmo, sozinho, não diz qual escolher: qualquer um dá uma ordenação válida.</p>" +
          "<p>Como o enunciado de prova costuma exigir resposta única, adota-se o desempate <span class='accent'>lexicográfico</span>: entre os prontos, extrair sempre o menor rótulo. Aqui isso escolhe o 2. Note que apenas o subgrafo aceso mudou — 4, 5 e 6 continuam bloqueados.</p>" +
          choice(
            "Extraindo o 2 agora, quem <strong>entra</strong> na fila?",
            [
              {
                text: "<code>4</code> e <code>5</code> — a extração do 2 tocou os dois",
                why: "<p>Este é o erro clássico: confundir “ser tocado” com “ser liberado”. Os dois contadores caem, mas caem de 2 para 1 — nenhum chega a zero.</p>",
              },
              {
                text: "só o <code>4</code> — o 2 era a dependência dele",
                why: "<p>O 4 recebe arco de 2 <em>e</em> de 3. Enquanto o 3 não sair, o contador do 4 não zera.</p>",
              },
              {
                text: "ninguém — a fila continua só com o <code>3</code>",
                ok: true,
                why: "<p>4 vai a 1 (ainda espera o 3) e 5 vai a 1 (ainda espera o 4). O próximo passo confirma no desenho.</p>",
              },
            ],
            { tag: "Preveja antes de avançar" }
          ),
        VIEW,
        function (svg) {
          drawDag(svg, {
            nodes: noted(nodes, { "1": "saiu 1º", "2": "in=0", "3": "in=0" }),
            active: ["1"],
            highlight: ["2", "3"],
            activeEdges: [["1", "2"], ["1", "3"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Extrai 2 → decrementar não é liberar",
        "<p>Sai o 2 e seus arcos atingem 4 e 5, que caem de 2 para 1. Nenhum dos dois entra na fila: ainda falta uma dependência em cada um (4 espera o 3; 5 espera o 4).</p>" +
          "<p>Este é o passo que separa quem entendeu Kahn de quem decorou. Ser tocado por uma extração não basta — o vértice só é liberado quando o contador chega exatamente a zero. A fila, neste instante, contém só o 3.</p>",
        VIEW,
        function (svg) {
          drawDag(svg, {
            nodes: noted(nodes, { "2": "saiu 2º", "4": "in 2→1", "5": "in 2→1" }),
            marked: ["1"],
            active: ["2"],
            highlight: ["4", "5"],
            activeEdges: [["2", "4"], ["2", "5"]],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Extrai 3 → agora sim o 4 é liberado",
        "<p>O 3 era a última dependência do 4. Com sua saída, 4 vai de 1 para 0 e entra na fila; 6 apenas cai de 2 para 1, porque ainda espera o próprio 4.</p>" +
          "<p>Compare com o passo anterior: mesma operação, efeito diferente, e a diferença está só no contador. É também aqui que se vê por que <code>1, 2, 4, 3, …</code> era inválida — o 4 simplesmente não existia como opção antes do 3 sair.</p>",
        VIEW,
        function (svg) {
          drawDag(svg, {
            nodes: noted(nodes, { "3": "saiu 3º", "4": "in 1→0", "6": "in 2→1" }),
            marked: ["1", "2"],
            active: ["3"],
            highlight: ["4", "6"],
            activeEdges: [["3", "4"], ["3", "6"]],
            focus: true,
          });
        }
      ),
      G.domStep(
        "O resto do laço e a ordem completa",
        "<p>Extraído o 4, seus arcos zeram 5 e 6 de uma vez; o desempate lex tira o 5 e depois o 6. Todos os seis vértices foram emitidos, então o grafo é mesmo um DAG.</p>" +
          "<p>Resposta: <code>1, 2, 3, 4, 5, 6</code>. Sem o desempate lexicográfico, os pares 2/3 e 5/6 poderiam inverter — igualmente corretos, resposta diferente.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Extraído", "Fila depois", "Quem zerou"],
            rows: [
              ["1", "{2, 3}", "2 e 3"],
              ["2", "{3}", "— (4 e 5 caíram para 1)"],
              ["3", "{4}", "4"],
              ["4", "{5, 6}", "5 e 6"],
              ["5", "{6}", "—"],
              ["6", "∅", "—"],
            ],
            activeRow: 3,
          });
          G.queue(host, [{ v: "5" }, { v: "6" }], {
            title: "Fila após extrair 4 (lex: sai o 5, depois o 6)",
          });
          if (typeof G.selfCheck === "function") {
            G.selfCheck(host, {
              pergunta: "Se o desempate fosse pelo MAIOR rótulo, qual seria a saída de Kahn neste DAG?",
              dica: "Refaça só as duas rodadas em que houve empate: {2,3} e {5,6}.",
              resposta: "<p><code>1, 3, 2, 4, 6, 5</code> — a mesma sequência que a DFS produz no próximo passo. Continua válida: o desempate escolhe entre ordenações corretas, nunca cria uma incorreta.</p>",
            });
          }
        }
      ),
      G.svgStep(
        "DFS: a ordem inversa dos tempos de término",
        "<p>A outra via não usa contador. Roda-se uma DFS no dígrafo (aqui visitando a vizinhança em ordem crescente de rótulo) e <span class='accent'>empilha-se o vértice quando ele termina</span>, isto é, quando toda a sua descendência já foi explorada. A ordenação é a pilha lida de cima para baixo.</p>" +
          "<p>O invariante vale <em>enquanto o dígrafo for acíclico</em>: se existe arco v→w, então w termina antes de v (TT(w) &lt; TT(v)), logo v fica acima de w na pilha. Com ciclo o invariante quebra exatamente numa aresta de retorno, onde w ainda está cinza e TT(w) acaba maior — é esse o sinal que a DFS usa para acusar ciclo dois passos adiante.</p>" +
          "<p>Os pares [descoberta/término] no desenho dão términos 5, 6, 4, 2, 3, 1; invertendo, <code>1, 3, 2, 4, 6, 5</code> — válida e diferente da ordem de Kahn.</p>" +
          choice(
            "A pilha da DFS é lida na ordem de qual tempo?",
            [
              {
                text: "descoberta (TD) crescente",
                why: "<p>Daria <code>1, 2, 4, 5, 6, 3</code>, e o arco <code>3→4</code> aponta para trás. TD é a ordem em que a DFS <em>entra</em>; ordenação topológica depende de quando ela <em>sai</em>.</p>",
              },
              {
                text: "término (TT) decrescente",
                ok: true,
                why: "<p>12, 11, 9, 8, 7, 5 — ou seja <code>1, 3, 2, 4, 6, 5</code>. É a pilha lida do topo para o fundo.</p>",
              },
              {
                text: "término (TT) crescente",
                why: "<p>Daria <code>5, 6, 4, 2, 3, 1</code>: todos os oito arcos apontariam para trás. Não é lixo, porém — é uma ordenação topológica do dígrafo <em>invertido</em>.</p>",
              },
            ],
            {
              tag: "Escolha e só então confira",
              kind: "warn",
            }
          ),
        VIEW,
        function (svg) {
          var timed = [
            { id: "1", x: 90, y: 210, disc: 1, fin: 12, title: "1 termina por último: fica no topo da pilha" },
            { id: "2", x: 250, y: 90, disc: 2, fin: 9, title: "2 termina depois de 4, 5 e 6" },
            { id: "3", x: 250, y: 330, disc: 10, fin: 11, title: "3 é visitado por último: 4 e 6 já estavam pretos" },
            { id: "4", x: 430, y: 210, disc: 3, fin: 8, title: "4 termina depois de 5 e 6" },
            { id: "5", x: 610, y: 90, disc: 4, fin: 5, title: "5 é o primeiro a terminar: fica no fundo da pilha" },
            { id: "6", x: 610, y: 330, disc: 6, fin: 7, title: "6 termina logo depois de 5" },
          ];
          G.drawSearch(svg, { nodes: timed, edges: edges }, {
            view: VIEW,
            directed: true,
            marked: ["1", "2", "4", "5", "6", "3"],
          });
        }
      ),
      G.svgStep(
        "Armadilha: rodar Kahn num grafo com ciclo",
        "<p>Agora o arco C→B fecha um ciclo com B→C. Graus de entrada: A = 0, B = 2, C = 1. Extrai-se A, o B cai para 1 — e a fila esvazia com dois vértices ainda dentro.</p>" +
          "<p>B espera C e C espera B: a dependência é circular e nenhum contador chega a zero. A resposta correta é <span class='no'>não existe ordenação topológica</span>.</p>" +
          "<p>Separe as duas coisas: o laço de Kahn <em>para</em> quando a fila esvazia — isso é o critério de parada. Quem decide a resposta é o contador de emitidos, e o teorema é uma equivalência: <span class='accent'>Kahn emite os |V| vértices se e somente se o dígrafo é acíclico</span>. Aqui emitiu 1 de 3, então há ciclo.</p>" +
          ask(
            "Fila vazia com 2 vértices dentro — dá para dizer <em>quais</em> vértices estão em ciclo?",
            "<p>Não. O que sobra é todo vértice <em>alcançável a partir de</em> algum ciclo — o ciclo e tudo que vem depois dele. Aqui sobraram B e C, que por acaso são exatamente o ciclo; se houvesse um arco B→D com D sem outra entrada, D também sobraria, travado por B, sem estar em ciclo nenhum. Já quem apenas <em>chega</em> ao ciclo sai normalmente: o A, com in = 0, foi o primeiro emitido.</p>",
            {
              tag: "Vá além",
              hint: "<p>Um vértice fica preso quando <em>alguma</em> dependência sua nunca zera — e essa dependência pode estar a vários arcos de distância do ciclo.</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: noted(cycleNodes, { A: "saiu, in=0", B: "in 2→1", C: "in=1" }),
            edges: cycleEdges,
          }, {
            view: VIEW,
            directed: true,
            active: ["B", "C"],
            marked: ["A"],
            dim: ["A"],
            activeEdges: [["B", "C"], ["C", "B"]],
          });
        }
      ),
      G.domStep(
        "A DFS denuncia o mesmo ciclo, por outro sinal",
        "<p>Na DFS dirigida, encontrar uma aresta de <span class='accent'>retorno</span> — que aponta para um vértice cinza, ainda aberto na pilha de recursão — já prova a existência de ciclo, e a ordenação é abandonada na hora.</p>" +
          "<p>Kahn e DFS decidem a mesma coisa (“é DAG?”) e custam o mesmo O(n+m); diferem na ordem que produzem e no que é preciso registrar durante a execução.</p>",
        function (host) {
          G.classifiedEdges(host, [
            { from: "A", to: "B", kind: "árvore" },
            { from: "B", to: "C", kind: "árvore" },
            { from: "C", to: "B", kind: "retorno — prova o ciclo" },
          ], { activeRow: 2 });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro que custa a questão inteira",
            html: "Entregar uma permutação dos vértices “porque a prova pediu uma ordenação”. Se restou vértice preso em ciclo, a resposta é que a ordenação <em>não existe</em> — inventar A, B, C ou ordenar por rótulo dá zero, mesmo com o traço de Kahn correto até ali.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Isto aqui não é erro",
            html: "Uma fila FIFO sem desempate lexicográfico produz outra ordem válida, não uma ordem errada. Só marque como incorreta a sequência que tiver algum arco apontando para trás.",
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Todo DAG finito tem pelo menos uma ordenação topológica; com ciclo, nenhuma. Kahn a constrói por graus de entrada e fila; a DFS, pelo inverso dos tempos de término. O desempate lexicográfico só serve para tornar a resposta única quando o enunciado exige.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Kahn extrai fontes repetidamente; a DFS lista no inverso do término; ambos falham exatamente quando resta um ciclo.",
          });
          EX.Content.table(host, {
            headers: ["Método", "Estrutura", "Acusa ciclo quando", "Saída neste DAG"],
            rows: [
              ["Kahn (lex)", "fila dos de in = 0", "sobraram vértices não extraídos", { html: "<code>1, 2, 3, 4, 5, 6</code>" }],
              ["DFS", "pilha / tempos de término", "aparece aresta de retorno", { html: "<code>1, 3, 2, 4, 6, 5</code>" }],
            ],
          });
          checklist(host, "Checklist antes de entregar", [
            "Todo arco (v,w) tem v <strong>antes</strong> de w na minha linha? Um contraexemplo já reprova.",
            "Se usei Kahn: emiti os <code>|V|</code> vértices, ou sobrou alguém preso?",
            "Se usei DFS: li o <strong>término</strong> (TT) decrescente, e não a descoberta (TD)?",
            "Houve empate na fila? Então a minha resposta é uma entre várias — o desempate lex torna única, não torna correta.",
            "Sobrou vértice? Então a resposta é “não existe ordenação”, e não uma permutação inventada.",
          ]);
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-ordenacao-topologica",
    num: "OT",
    subject: "Grafos",
    section: "Ordenação",
    title: "Ordenação topológica",
    type: "conceitual",
    tags: ["ordenação topológica", "kahn", "dfs", "dag", "ciclo"],
    hubDesc: "Kahn e DFS, desempate lexicográfico, várias ordens e detecção de ciclo.",
    statement:
      "Entenda ordenação topológica como alinhamento de um DAG, compare Kahn (indegree 0, desempate lex) com DFS (inverso do término) e reconheça quando o ciclo torna a ordem impossível.",
    provenance: {
      kind: "conceito",
      sourceId: "ordenacao-topologica",
      label: "Ordenação topológica — DFS e Kahn",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
