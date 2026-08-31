/*
 * gr-bellman-ford.js — Caminhos mínimos com pesos negativos (Bellman-Ford).
 * ID estável: gr-bellman-ford.
 *
 * Compara com Dijkstra (R6 gr-caminho-minimo): não reimplementa o heap;
 * mostra por que fechar um vértice cedo falha quando há peso negativo.
 *
 * Didática (R16): uma passagem por passo, com focus: true nos arcos que
 * efetivamente relaxam, e a reconstrução por π isolada do último relaxamento.
 * Layout: a e b à esquerda, c e d à direita em alturas diferentes, para que os
 * arcos que se cruzam no meio (a→d e b→c) não empilhem rótulos no mesmo ponto.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODE_TITLE = {
    s: "s — origem. d(s)=0 e nenhuma passagem baixa esse valor: o ciclo mais barato que volta a s é s→b→c→a→d→s, que soma exatamente 0. Zero não é negativo, então d(s) fica em 0.",
    a: "a — o vértice interessante: entra com 6 pelo arco direto e cai para 2 quando o negativo c→a é relaxado.",
    b: "b — chega a 7 já na primeira passagem e nenhuma outra o melhora; ainda assim Bellman-Ford não o declara fechado.",
    c: "c — só recebe valor quando b já tem estimativa; é intermediário do caminho ótimo até a.",
    d: "d — destino do exemplo. Recebe 2 na 2ª passagem e −2 na 4ª, depois que d(a) melhora.",
  };

  var nodesBase = [
    { id: "s", x: 110, y: 210, title: NODE_TITLE.s },
    { id: "a", x: 300, y: 90, title: NODE_TITLE.a },
    { id: "b", x: 300, y: 330, title: NODE_TITLE.b },
    { id: "c", x: 560, y: 140, title: NODE_TITLE.c },
    { id: "d", x: 560, y: 300, title: NODE_TITLE.d },
  ];
  var edgesG2 = [
    { from: "s", to: "a", weight: 6, title: "s→a: 6. Estimativa inicial de a — e a que o arco negativo c→a vai derrubar." },
    { from: "s", to: "b", weight: 7, title: "s→b: 7. Nenhum arco melhora b depois: 7 é definitivo já na 1ª passagem." },
    { from: "a", to: "b", weight: 8, title: "a→b: 8. Nunca relaxa: 6+8 e 2+8 são piores que 7." },
    { from: "a", to: "c", weight: 5, title: "a→c: 5. Daria c=11; b→c chega antes com 4 e vence." },
    { from: "a", to: "d", weight: -4, title: "a→d: −4. Arco negativo: só entrega o melhor valor depois que d(a) cai para 2." },
    { from: "b", to: "c", weight: -3, title: "b→c: −3. Arco negativo que abre o caminho barato até c." },
    { from: "b", to: "d", weight: 9, title: "b→d: 9. Nunca relaxa: 7+9 é muito pior que a rota por a." },
    { from: "c", to: "a", weight: -2, title: "c→a: −2. O arco que Dijkstra não conseguiria aproveitar: a já estaria fechado." },
    { from: "d", to: "s", weight: 2, title: "d→s: 2. Fecha o ciclo s→a→d→s, de custo 6−4+2 = 4 (positivo)." },
    { from: "d", to: "c", weight: 7, title: "d→c: 7. Nunca relaxa: c já vale 4." },
  ];

  function withDist(map, pred, notes) {
    notes = notes || {};
    return nodesBase.map(function (n) {
      var c = G.clone(n);
      c.dist = map[n.id];
      c.pred = pred[n.id];
      if (notes[n.id] != null) c.note = notes[n.id];
      return c;
    });
  }

  function drawG(svg, map, pred, opts) {
    opts = opts || {};
    G.drawShortest(svg, { nodes: withDist(map, pred, opts.notes), edges: edgesG2 }, {
      view: VIEW,
      directed: true,
      active: opts.active,
      marked: opts.marked,
      highlight: opts.highlight,
      activeEdges: opts.activeEdges,
      focus: opts.focus,
      delta: opts.delta,
    });
  }

  var INF = "∞";
  var d0 = { s: 0, a: INF, b: INF, c: INF, d: INF };
  var p0 = { s: "—", a: "—", b: "—", c: "—", d: "—" };
  var d1 = { s: 0, a: 6, b: 7, c: INF, d: INF };
  var p1 = { s: "—", a: "s", b: "s", c: "—", d: "—" };
  var d2 = { s: 0, a: 6, b: 7, c: 4, d: 2 };
  var p2 = { s: "—", a: "s", b: "s", c: "b", d: "a" };
  var d3 = { s: 0, a: 2, b: 7, c: 4, d: 2 };
  var p3 = { s: "—", a: "c", b: "s", c: "b", d: "a" };
  var d4 = { s: 0, a: 2, b: 7, c: 4, d: -2 };
  var p4 = { s: "—", a: "c", b: "s", c: "b", d: "a" };

  var trapNodes = [
    { id: "s", x: 140, y: 210, dist: 0, pred: "—", title: "s — origem do contraexemplo." },
    { id: "a", x: 400, y: 100, dist: 4, pred: "s", title: "a — Dijkstra fecha aqui com 4 e não reabre; o ótimo é 2." },
    { id: "b", x: 400, y: 320, dist: 5, pred: "s", title: "b — ainda aberto quando a fechou; o arco b→a chega tarde." },
  ];
  var trapEdges = [
    { from: "s", to: "a", weight: 4, title: "s→a: 4. Menor chave, então a é extraído primeiro." },
    { from: "s", to: "b", weight: 5, title: "s→b: 5. Chave maior — e mesmo assim está no caminho ótimo até a." },
    { from: "b", to: "a", weight: -3, title: "b→a: −3. 5 − 3 = 2 < 4: baratearia um vértice já fechado." },
  ];

  var cycNodes = [
    { id: "s", x: 120, y: 200, dist: 0, pred: "—", title: "s — origem; alcança o ciclo negativo." },
    { id: "a", x: 340, y: 100, dist: 1, pred: "s", title: "a — dentro do ciclo: nenhum valor de d(a) é final." },
    { id: "b", x: 340, y: 320, dist: 2, pred: "a", title: "b — dentro do ciclo: cada volta subtrai 3." },
    { id: "t", x: 600, y: 330, dist: 3, pred: "s", title: "t — fora do ciclo: d(t)=3 continua bem definido." },
  ];
  var cycEdges = [
    { from: "s", to: "a", weight: 1, title: "s→a: 1. Entrada no ciclo." },
    { from: "a", to: "b", weight: 1, title: "a→b: 1." },
    { from: "b", to: "a", weight: -4, title: "b→a: −4. Com a→b = 1, a volta completa custa −3." },
    { from: "s", to: "t", weight: 3, title: "s→t: 3. Não toca o ciclo." },
  ];

  function build() {
    return [
      G.svgStep(
        "Pesos negativos exigem outra estratégia",
        "<p>Dijkstra (guia <code>gr-caminho-minimo</code>) fecha o vértice de menor chave e nunca o reabre. Isso só é seguro com pesos <span class='accent'>≥ 0</span>.</p>" +
          "<p>Aqui há arcos negativos (<code>a→d = −4</code>, <code>b→c = −3</code>, <code>c→a = −2</code>) e <span class='accent'>nenhum ciclo negativo</span> — o ciclo mais barato do grafo é <code>s→b→c→a→d→s</code> e soma exatamente 0. Note a hipótese exata: o que Bellman-Ford exige é que nenhum ciclo alcançável seja negativo, não que todo ciclo seja positivo.</p>" +
          "<p>O caminho mínimo de <code>s</code> a <code>d</code> usa o arco negativo <em>depois</em> de passar por <code>b</code> e <code>c</code> — e é por isso que fechar vértice cedo não funciona.</p>",
        VIEW,
        function (svg) {
          drawG(svg, d0, p0, { active: ["s"] });
        }
      ),
      G.domStep(
        "Relaxar uma aresta tensa",
        "<p>Bellman-Ford não fecha vértices. Mantém um potencial <code>d[·]</code> e, para cada arco <code>(v,w)</code>, pergunta: a aresta está <span class='accent'>tensa</span>?</p>" +
          "<p>Se <code>d[w] > d[v] + w(v,w)</code>, atualiza <code>d[w]</code> e <code>π[w] ← v</code>. Uma passagem percorre <em>todos</em> os arcos; isso se repete até <code>|V|−1</code> vezes.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "Relaxação",
            html: "se <code>d[w] > d[v] + w(v,w)</code> então <code>d[w] ← d[v] + w(v,w)</code> e <code>π[w] ← v</code>.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Por que |V| − 1 passagens?",
            html: "Um caminho simples tem no máximo <code>n−1</code> arcos. Cada passagem permite que um caminho cresça em um arco. Se a <code>n</code>-ésima passagem ainda relaxa, o caminho tem ciclo — e o ciclo é negativo.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Nenhuma cor aqui quer dizer “fechado”",
            html:
              "Bellman-Ford não tem conjunto de fechados. O verde marca só o vértice cujo <code>d</code> " +
              "serviu de <b>base</b> da conta desta passagem — e esse valor ainda pode cair depois. " +
              "É o que acontece com <code>a</code>: verde com 6 na passagem 2, amarelo com 2 na passagem 3.",
          });
          G.legend(host, [
            { color: "var(--yellow)", label: "d mudou nesta passagem" },
            { color: "var(--green)", label: "d usado como base do relaxamento (ainda revisável)" },
            { color: "var(--ink-dim)", label: "fora do foco desta passagem" },
          ], { title: "Como ler as cores nas passagens" });
        }
      ),
      G.svgStep(
        "Inicialização: só a origem vale 0",
        "<p><code>d(s)=0</code> e os demais ∞. Predecessores vazios. A lista de arcos é <code>s→a, s→b, a→b, a→c, a→d, b→c, b→d, c→a, d→s, d→c</code>, e a relaxação aqui é <span class='accent'>síncrona</span>: dentro de uma passagem todo teste consulta o vetor do <em>início</em> da iteração.</p>" +
          "<p>Consequência que vale anotar: sendo síncrona, <b>a ordem dos arcos não altera o vetor <code>d</code></b> de nenhuma passagem — cada célula é o mínimo sobre todos os arcos que entram nela. A ordem só pode desempatar <code>π</code>. É isso que torna a tabela por passagem reprodutível na prova; na relaxação <em>in-place</em> a ordem passa a importar.</p>",
        VIEW,
        function (svg) {
          drawG(svg, d0, p0, { active: ["s"] });
        }
      ),
      G.svgStep(
        "Passagem 1: só os arcos que saem de s",
        "<p>Na primeira passagem, só <code>s</code> tem distância finita. Relaxar <code>s→a</code> e <code>s→b</code> dá <code>d(a)=6</code> e <code>d(b)=7</code>. Os negativos ainda não entram: seus extremos de origem ainda são ∞.</p>" +
          "<p>Uma aresta com origem ∞ nunca está tensa — ∞ + peso não melhora nada. É por isso que a informação avança no máximo um arco por passagem.</p>" +
          G.ask(
            "Os arcos negativos <code>b→c</code> e <code>a→d</code> já existem no grafo desde o começo. Por que nenhum deles relaxa nada aqui?",
            "<p>Porque a relaxação é síncrona: o teste de <code>b→c</code> consulta o vetor do <em>início</em> da passagem, " +
              "onde <code>d(b)</code> ainda é ∞. Peso negativo não compensa origem ∞. " +
              "Os dois só entram na passagem seguinte, quando <code>a</code> e <code>b</code> já têm valor.</p>",
            { tag: "Preveja", reveal: "Conferir", hint: "<p>Olhe o valor de <code>d(a)</code> e <code>d(b)</code> <em>antes</em> desta passagem, não depois.</p>" }
          ),
        VIEW,
        function (svg) {
          drawG(svg, d1, p1, {
            marked: ["s"],
            active: ["a", "b"],
            activeEdges: [["s", "a"], ["s", "b"]],
            focus: true,
            notes: { a: "0+6", b: "0+7" },
            delta: { nodes: ["a", "b"] },
          });
        }
      ),
      G.svgStep(
        "Passagem 2: os arcos negativos entram em cena",
        "<p>Agora <code>a</code> e <code>b</code> têm valor, então seus arcos podem ficar tensos. <code>a→d</code> dá <code>6 − 4 = 2</code> e <code>b→c</code> dá <code>7 − 3 = 4</code>.</p>" +
          "<p><code>a→c</code> também estava tenso (<code>6 + 5 = 11</code>), mas 4 é menor: a passagem guarda o mínimo, não a primeira melhora encontrada.</p>" +
          G.changed(["d(c): ∞ → 4, π(c) = b", "d(d): ∞ → 2, π(d) = a"]) +
          G.choice(
            "Todos os vértices já têm valor finito. O <code>d(a)=6</code> desta linha é definitivo?",
            [
              {
                text: "Não: o arco <code>c→a</code> ainda vai derrubar <code>a</code> para 2.",
                ok: true,
                why: "<p>Agora que <code>d(c)=4</code>, o teste <code>4 − 2 = 2 &lt; 6</code> passa a valer. Todo vértice de onde sai um arco recém-melhorado precisa ser revisitado.</p>",
              },
              {
                text: "Sim: uma vez finito, o valor de um vértice não volta a mudar.",
                why: "<p>Esse é o reflexo de Dijkstra, onde extrair da fila congela o valor. Bellman-Ford não fecha nada — é exatamente por isso que ele aguenta peso negativo.</p>",
              },
              {
                text: "Sim: <code>s→a</code> é o único arco que entra em <code>a</code>.",
                why: "<p>Falso no desenho: <code>c→a</code> também entra em <code>a</code>, e é ele que traz o −2.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          drawG(svg, d2, p2, {
            marked: ["a", "b"],
            active: ["c", "d"],
            activeEdges: [["b", "c"], ["a", "d"]],
            focus: true,
            notes: { c: "7−3", d: "6−4" },
            delta: { nodes: ["c", "d"] },
          });
        }
      ),
      G.svgStep(
        "Passagem 3: −2 corrige um vértice já anotado",
        "<p>Com <code>d(c)=4</code>, o arco <code>c→a</code> fica tenso: <code>4 − 2 = 2 &lt; 6</code>. O valor de <code>a</code> cai de 6 para <span class='ok'>2</span> e <code>π(a)</code> passa a ser <code>c</code>.</p>" +
          "<p>É exatamente isto que Dijkstra não faz: <code>a</code> já teria sido fechado com 6 e o algoritmo nunca reabriria o vértice. Sem vértices fechados, revisar é normal.</p>" +
          G.changed(["d(a): 6 → 2", "π(a): s → c"]),
        VIEW,
        function (svg) {
          // Só c é base da conta desta passagem (o arco relaxado é c→a). Marcar
          // b de verde aqui sugeriria que o 7 dele entra em 4 − 2, e não entra.
          drawG(svg, d3, p3, {
            marked: ["c"],
            active: ["a"],
            activeEdges: [["c", "a"]],
            focus: true,
            notes: { a: "4−2" },
            delta: { nodes: ["a"] },
          });
        }
      ),
      G.svgStep(
        "Passagem 4: a melhora de a propaga para d",
        "<p>Um vértice revisado obriga a revisar quem depende dele. Com <code>d(a)=2</code>, o arco <code>a→d</code> volta a ficar tenso: <code>2 − 4 = −2 &lt; 2</code>.</p>" +
          "<p>Distâncias finais: <code>a=2, b=7, c=4, d=−2</code>. Foram necessárias 4 = |V|−1 passagens porque o caminho ótimo até <code>d</code> tem 4 arcos — e o limite |V|−1 existe justamente porque nenhum caminho mínimo precisa de mais arcos que isso.</p>" +
          G.changed(["d(d): 2 → −2 (o mesmo arco a→d relaxou duas vezes, com bases diferentes)"]),
        VIEW,
        function (svg) {
          drawG(svg, d4, p4, {
            marked: ["a"],
            active: ["d"],
            activeEdges: [["a", "d"]],
            focus: true,
            notes: { d: "2−4" },
            delta: { nodes: ["d"] },
          });
        }
      ),
      G.svgStep(
        "Reconstrução do caminho por π",
        "<p>O vetor <code>d</code> dá o custo; o caminho sai de <code>π</code>. Predecessores finais: <code>a←c, b←s, c←b, d←a</code>.</p>" +
          "<p>Andando de trás para frente a partir de <code>d</code>: <code>d ← a ← c ← b ← s</code>. Invertendo, <span class='ok'>s → b → c → a → d</span>, com custo <code>7 − 3 − 2 − 4 = −2</code> — igual a <code>d(d)</code>, como tem de ser.</p>" +
          "<p>Neste passo o verde muda de sentido: não é mais “base do relaxamento”, e sim “vértice já colocado no caminho”. Somar os pesos do caminho e comparar com <code>d</code> é a única conferência que pega π errado.</p>",
        VIEW,
        function (svg) {
          drawG(svg, d4, p4, {
            marked: ["s", "b", "c", "a"],
            active: ["d"],
            activeEdges: [["s", "b"], ["b", "c"], ["c", "a"], ["a", "d"]],
          });
        }
      ),
      G.domStep(
        "Tabela síncrona e a 5ª passagem",
        "<p>|V|−1 = 4 passagens bastam para chegar ao vetor final, mas quem <em>certifica</em> a resposta é a 5ª: ela não altera nenhum <code>d[·]</code>, logo não há ciclo negativo alcançável a partir de <code>s</code>.</p>" +
          "<p>Vale conferir onde a folga é apertada. O ciclo mais barato deste grafo é <code>s→b→c→a→d→s</code>, e ele soma <code>7 − 3 − 2 − 4 + 2 = 0</code> — zero, não positivo. Um ciclo de peso zero é permitido: ele não baixa nada, só empata. O critério é “nenhum ciclo alcançável com soma <b>negativa</b>”, e não “todo ciclo positivo”.</p>" +
          G.ask(
            "Quantas passagens você precisa executar, ao todo, para poder afirmar por escrito que não existe ciclo negativo alcançável?",
            "<p><code>|V| = 5</code>. As 4 primeiras produzem o vetor; a 5ª é o teste. Parar em 4 dá o vetor certo neste grafo, " +
              "mas não autoriza a conclusão — sem a passagem extra, o vetor e um grafo com ciclo negativo são indistinguíveis para você.</p>",
            { tag: "Responda antes de avançar", hint: "<p>Uma coisa é ter o resultado; outra é ter o certificado de que ele existe.</p>" }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["i", "s", "a", "b", "c", "d"],
            rows: [
              ["0", 0, INF, INF, INF, INF],
              ["1", 0, 6, 7, INF, INF],
              ["2", 0, 6, 7, 4, 2],
              ["3", 0, 2, 7, 4, 2],
              ["4", 0, 2, 7, 4, -2],
            ],
            activeRow: 4,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro previsível na tabela",
            html:
              "Parar quando uma passagem “parece pronta”. A linha 2 já tem todos os vértices finitos, " +
              "mas 3 e 4 ainda mudam valores. Só a passagem <em>sem nenhuma alteração</em> autoriza parar.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Síncrona vs. CLRS",
            html: "Relaxação <em>in-place</em> (CLRS) pode chegar ao mesmo vetor em menos passagens. As distâncias finais coincidem; o gabarito de prova usa o vetor síncrono acima.",
          });
        }
      ),
      G.svgStep(
        "Armadilha: Dijkstra com arco negativo",
        "<p>Neste grafo mínimo, o ótimo é <code>d(a)=2</code> via <code>s→b→a</code> (5 − 3). Dijkstra extrai <code>a</code> com chave 4 e <span class='no'>fecha</span> o vértice: o arco <code>b→a</code> chega tarde demais.</p>" +
          "<p>O conserto que todo mundo tenta — somar uma constante a todos os pesos até ficarem ≥ 0 — também falha, e falha neste mesmo grafo.</p>" +
          G.ask(
            "Some 3 a cada peso: <code>s→a</code> vira 4+3 = 7, <code>s→b</code> vira 8, <code>b→a</code> vira 0. Agora tudo é ≥ 0. Rodando Dijkstra no grafo deslocado, que caminho até <code>a</code> ele devolve?",
            "<p>Devolve <code>s→a</code>, com 7, porque <code>s→b→a</code> passou a custar 8. E o ótimo verdadeiro era <code>s→b→a</code>.</p>" +
              "<p>O motivo: a constante entra <b>uma vez por arco</b>. Um caminho de 1 arco recebe +3; um de 2 arcos recebe +6. " +
              "O deslocamento penaliza caminhos longos, então não preserva a ordem dos custos — só preservaria se todos os " +
              "caminhos comparados tivessem o mesmo número de arcos.</p>",
            {
              tag: "Preveja",
              kind: "warn",
              reveal: "Conferir",
              hint: "<p>Conte quantas vezes o +3 entra em cada um dos dois caminhos.</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: trapNodes, edges: trapEdges }, {
            view: VIEW,
            directed: true,
            // sem focus: s, a e b são o grafo inteiro e todos entram no
            // contraexemplo — escurecer alguém aqui seria mentira visual.
            marked: ["s", "a"],
            active: ["b"],
            activeEdges: [["b", "a"]],
          });
        }
      ),
      G.svgStep(
        "Armadilha: ciclo negativo alcançável",
        "<p>O ciclo <code>a → b → a</code> tem custo −3. Depois de |V|−1 passagens, a |V|-ésima ainda relaxa <code>a</code> ou <code>b</code>. Não existe caminho mínimo de <code>s</code> até esses vértices: dá para diminuir à vontade.</p>" +
          "<p><code>t</code> não toca o ciclo, e <code>d(t)=3</code> continua bem definido: um ciclo negativo estraga apenas os vértices <span class='accent'>alcançáveis a partir dele</span>, não o grafo inteiro.</p>" +
          "<p>Cuidado com a conclusão apressada: “os vértices sem caminho mínimo” <em>não</em> são simplesmente os que relaxaram na |V|-ésima passagem. Aquela passagem só entrega alguns representantes; o conjunto estragado é obtido caminhando para a frente a partir deles, seguindo os arcos. Aqui os representantes são <code>a</code> e <code>b</code>, e avançar a partir deles não chega em <code>t</code>.</p>",
        VIEW,
        function (svg) {
          G.drawShortest(svg, { nodes: cycNodes, edges: cycEdges }, {
            view: VIEW,
            directed: true,
            active: ["a", "b"],
            marked: ["t"],
            activeEdges: [["a", "b"], ["b", "a"]],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Bellman-Ford resolve origem-única com pesos negativos, detecta ciclo negativo e reconstrói o caminho por <code>π</code>. Complexidade <code>O(|V| |E|)</code>.</p>",
        function (host) {
          G.checklist(host, [
            { text: "vetor inicial: 0 na origem, ∞ no resto", cls: "ok" },
            { text: "uma passagem = todos os arcos, sem exceção", cls: "ok" },
            { text: "dentro da passagem, todo teste consulta o vetor antigo (síncrona)", cls: "ok" },
            { text: "repete |V|−1 vezes, mesmo que uma passagem intermediária pareça pronta", cls: "ok" },
            { text: "roda a passagem |V|: se ainda relaxa, há ciclo negativo alcançável", cls: "ok" },
            { text: "confere o caminho por π e soma os pesos — tem de bater com d", cls: "ok" },
            { text: "nunca escreve “fechado”: aqui nenhum vértice fecha" },
          ], { title: "Checklist do trace" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Repita a relaxação de todos os arcos |V|−1 vezes; se a próxima passagem ainda atualizar, há ciclo negativo alcançável.",
          });
          EX.Content.table(host, {
            headers: ["Situação", "Algoritmo"],
            rows: [
              ["pesos ≥ 0, uma origem", "Dijkstra (gr-caminho-minimo)"],
              ["pesos negativos, sem ciclo negativo", "Bellman-Ford"],
              ["todos os pares, negativos ok", "Floyd-Warshall"],
              ["ciclo negativo alcançável", "não há caminho mínimo"],
            ],
            activeRow: 1,
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-bellman-ford",
    num: "BF",
    subject: "Grafos",
    section: "Caminhos mínimos e fluxos",
    title: "Bellman-Ford",
    type: "conceitual",
    tags: ["bellman-ford", "caminho mínimo", "peso negativo", "ciclo negativo", "relaxação"],
    hubDesc: "Relaxação repetida, pesos negativos, detecção de ciclo e reconstrução por predecessor.",
    statement:
      "Entenda por que Bellman-Ford relaxa todos os arcos |V|−1 vezes, como reconstruir o caminho por π e como a passagem extra denuncia ciclo negativo — e por que Dijkstra não se aplica.",
    provenance: {
      kind: "conceito",
      sourceId: "bellman-ford",
      label: "Caminho mínimo — Bellman-Ford",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
