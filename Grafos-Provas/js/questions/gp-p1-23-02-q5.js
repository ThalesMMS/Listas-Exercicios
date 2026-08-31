/*
 * gp-p1-23-02-q5 — Dirac, Ore, Bondy–Chvátal e DAG semi-hamiltoniano.
 * Exemplos de (a) não são únicos.
 *
 * O pentágono dos itens (iii) e (iv) tem coordenadas fixas: as três fases do
 * fecho hamiltoniano são o MESMO desenho com mais arestas reveladas (shown),
 * e o item (iv) é o mesmo pentágono sem a corda.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 380];
  var DAG_VIEW = [760, 320];

  var K4 = {
    nodes: [
      { id: "A", x: 300, y: 90, note: "grau 3", title: "em K4 todo vértice vê os outros três" },
      { id: "B", x: 460, y: 90, note: "grau 3", title: "em K4 todo vértice vê os outros três" },
      { id: "C", x: 300, y: 250, note: "grau 3", title: "em K4 todo vértice vê os outros três" },
      { id: "D", x: 460, y: 250, note: "grau 3", title: "em K4 todo vértice vê os outros três" },
    ],
    edges: [
      { from: "A", to: "B" }, { from: "A", to: "C" }, { from: "A", to: "D" },
      { from: "B", to: "C" }, { from: "B", to: "D" }, { from: "C", to: "D" },
    ],
  };

  /* (ii) K5 nos rótulos 1..5 mais o vértice 6 pendurado em 1 e 2. */
  var PEND_POS = {
    "1": [414, 153], "2": [370, 287], "3": [229, 287],
    "4": [186, 153], "5": [300, 70], "6": [600, 215],
  };
  var PEND_DEG = { "1": 5, "2": 5, "3": 4, "4": 4, "5": 4, "6": 2 };

  function pendNodes() {
    return ["1", "2", "3", "4", "5", "6"].map(function (id) {
      return {
        id: id,
        x: PEND_POS[id][0],
        y: PEND_POS[id][1],
        note: "grau " + PEND_DEG[id],
        title: id === "6"
          ? "vértice pendurado: vizinho só de 1 e de 2"
          : "vértice do K5 (vizinho dos outros quatro)",
      };
    });
  }

  function pendEdges() {
    var ids = ["1", "2", "3", "4", "5"];
    var out = [];
    for (var i = 0; i < 5; i++) {
      for (var j = i + 1; j < 5; j++) out.push({ from: ids[i], to: ids[j], title: "aresta do K5" });
    }
    out.push({ from: "6", to: "1", title: "única aresta de 6 para o K5" });
    out.push({ from: "6", to: "2", title: "segunda e última aresta de 6" });
    return out;
  }

  /* (iii) e (iv): pentágono fixo. As arestas entram por índice via `shown`:
   * 0–4 ciclo C5 · 5 corda 1–3 · 6–7 primeira rodada do fecho · 8–9 segunda. */
  var PENT_POS = {
    "1": [380, 40], "2": [513, 137], "3": [462, 293], "4": [298, 293], "5": [247, 137],
  };
  var PENT_EDGES = [
    { from: "1", to: "2", id: "c12", title: "aresta do ciclo C5" },
    { from: "2", to: "3", id: "c23", title: "aresta do ciclo C5" },
    { from: "3", to: "4", id: "c34", title: "aresta do ciclo C5" },
    { from: "4", to: "5", id: "c45", title: "aresta do ciclo C5" },
    { from: "5", to: "1", id: "c51", title: "aresta do ciclo C5" },
    { from: "1", to: "3", id: "corda", kind: "path", title: "corda 1—3 acrescentada ao C5" },
    { from: "1", to: "4", id: "f14", kind: "path", dashed: true, title: "entra no fecho: deg(1)+deg(4) = 3+2 = 5 ≥ n" },
    { from: "3", to: "5", id: "f35", kind: "path", dashed: true, title: "entra no fecho: deg(3)+deg(5) = 3+2 = 5 ≥ n" },
    { from: "2", to: "4", id: "f24", kind: "path", dashed: true, title: "entra na 2ª rodada: 2+3 = 5 ≥ n" },
    { from: "2", to: "5", id: "f25", kind: "path", dashed: true, title: "entra na 2ª rodada: 2+3 = 5 ≥ n" },
  ];

  function pentNodes(degs) {
    return ["1", "2", "3", "4", "5"].map(function (id) {
      var n = { id: id, x: PENT_POS[id][0], y: PENT_POS[id][1] };
      if (degs) {
        n.note = "grau " + degs[id];
        n.title = "grau " + degs[id] + " nesta fase";
      }
      return n;
    });
  }

  var DEG_C5 = { "1": 2, "2": 2, "3": 2, "4": 2, "5": 2 };
  var DEG_CHORD = { "1": 3, "2": 2, "3": 3, "4": 2, "5": 2 };
  var DEG_R1 = { "1": 4, "2": 2, "3": 4, "4": 3, "5": 3 };
  var DEG_R2 = { "1": 4, "2": 4, "3": 4, "4": 4, "5": 4 };

  /* (b) DAG com caminho hamiltoniano e DAG sem. */
  var DAG_OK = {
    nodes: [
      { id: "u", x: 110, y: 120, title: "fonte: nenhum arco entra" },
      { id: "v", x: 290, y: 220, title: "segundo na única ordenação topológica" },
      { id: "w", x: 470, y: 120, title: "terceiro na ordem" },
      { id: "x", x: 650, y: 220, title: "sorvedouro: nenhum arco sai" },
    ],
    edges: [
      { from: "u", to: "v", id: "uv", kind: "path", title: "par consecutivo (u,v) da ordem: existe" },
      { from: "v", to: "w", id: "vw", kind: "path", title: "par consecutivo (v,w) da ordem: existe" },
      { from: "w", to: "x", id: "wx", kind: "path", title: "par consecutivo (w,x) da ordem: existe" },
      { from: "u", to: "w", id: "uw", dashed: true, title: "atalho: não é par consecutivo, não atrapalha nem ajuda" },
    ],
  };
  var DAG_NO = {
    nodes: [
      { id: "p", x: 130, y: 90, title: "fonte 1: indegree 0" },
      { id: "q", x: 130, y: 250, title: "fonte 2: indegree 0 — nenhum caminho liga p e q" },
      { id: "r", x: 400, y: 170, title: "junção das duas fontes" },
      { id: "s", x: 640, y: 170, title: "sorvedouro" },
    ],
    edges: [
      { from: "p", to: "r", id: "pr" },
      { from: "q", to: "r", id: "qr" },
      { from: "r", to: "s", id: "rs" },
    ],
  };

  function buildA() {
    return [
      G.domStep(
        "Três testes suficientes, encaixados um dentro do outro",
        "<p>Nenhum dos três decide hamiltonicidade: todos dão apenas garantia num sentido. E eles não são " +
        "independentes — formam uma cadeia. Se δ(G) ≥ n/2, qualquer par soma ≥ n, então <strong>Dirac ⇒ Ore</strong>. " +
        "Se todo par não adjacente soma ≥ n, o fecho acrescenta todas as arestas que faltam e chega em " +
        "K<sub>n</sub>, então <strong>Ore ⇒ Bondy–Chvátal</strong>.</p>" +
        "<p>É essa cadeia que dá sentido ao item (a): os quatro casos pedidos são exatamente os quatro " +
        "degraus da hierarquia, do mais forte ao vazio. Como as implicações só valem num sentido, cada " +
        "degrau é habitado — e os exemplos, claro, não são únicos.</p>" +
        G.choice(
          "Se as três condições fossem independentes, haveria 2³ = 8 combinações. O enunciado pede só " +
          "quatro. Qual das situações abaixo é <strong>impossível</strong> de exemplificar?",
          [
            { text: "Satisfaz <strong>Dirac</strong> mas não Bondy–Chvátal", ok: true,
              why: "<p>A cadeia proíbe. Dirac ⇒ Ore ⇒ Bondy–Chvátal: quem passa no teste mais forte passa " +
                "automaticamente nos mais fracos. Só as combinações “decrescentes” existem, e são " +
                "exatamente as quatro do item (a).</p>" },
            { text: "Satisfaz <strong>Ore</strong> mas não Dirac",
              why: "<p>Possível — é o próprio item (ii). Ore olha só pares <em>não adjacentes</em>, então " +
                "um vértice de grau baixo pode ser compensado por vizinhos de grau alto, coisa que o " +
                "grau mínimo de Dirac não perdoa.</p>" },
            { text: "É <strong>hamiltoniano</strong> e não satisfaz nenhum dos três",
              why: "<p>Possível — é o item (iv). Os teoremas são condições <em>suficientes</em>: falhar em " +
                "todos não diz nada sobre o grafo. Confundir isso com “logo não é hamiltoniano” é o erro " +
                "mais caro desta questão.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Teorema", "Teste (G simples, n ≥ 3)", "Conclusão"],
            rows: [
              ["Dirac", "δ(G) ≥ n/2", "G é hamiltoniano"],
              ["Ore", "uv ∉ E ⇒ deg(u) + deg(v) ≥ n", "G é hamiltoniano"],
              ["Bondy–Chvátal", "fecho hamiltoniano de G = Kn", "G é hamiltoniano"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "O fecho, em uma frase",
            html:
              "<p>Repita: escolha um par não adjacente com deg(u) + deg(v) ≥ n e ligue-o. Cada aresta nova " +
              "aumenta graus, então o processo pode se realimentar. O resultado não depende da ordem das " +
              "escolhas, e G é hamiltoniano se e somente se o fecho é.</p>",
          });
        }
      ),
      G.svgStep(
        "(i) K4 passa em Dirac, e por herança nos outros dois",
        "<p>n = 4 e todo vértice tem grau 3, logo δ = 3 ≥ n/2 = 2: <strong>Dirac vale</strong>. Pela cadeia " +
        "de implicações, Ore e Bondy–Chvátal vêm de graça — em K<sub>4</sub> nem existe par não adjacente " +
        "para testar, e o fecho já é o completo.</p>" +
        "<p>O ciclo hamiltoniano é imediato: A–B–D–C–A. Qualquer K<sub>n</sub> com n ≥ 3 serve para este item.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, K4, {
            view: VIEW,
            marked: ["A", "B", "C", "D"],
            activeEdges: ["A|B", "B|D", "D|C", "C|A"],
          });
        }
      ),
      G.svgStep(
        "(ii) K5 com um vértice pendurado: Dirac cai no vértice 6",
        "<p>Agora n = 6, então Dirac exige δ ≥ 3. O vértice 6 tem só dois vizinhos, 1 e 2: δ = 2 &lt; 3 e " +
        "<strong>Dirac falha</strong>. Basta um vértice fraco para derrubar o teorema, porque ele fala do " +
        "grau mínimo.</p>" +
        "<p>Falhar em Dirac não diz nada sobre o grafo ser hamiltoniano — só que este teste não decide. " +
        "É por isso que a pergunta continua no próximo passo.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: pendNodes(), edges: pendEdges() }, {
            view: VIEW,
            active: ["6"],
            activeEdges: ["6|1", "6|2"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "(ii) Ore resiste: só há três pares não adjacentes",
        "<p>Ore só olha para pares <strong>não</strong> adjacentes, e aqui existem exatamente três: " +
        "{6,3}, {6,4} e {6,5} — dentro do K<sub>5</sub> todo mundo já é vizinho de todo mundo.</p>" +
        "<p>Cada um soma deg(6) + 4 = 2 + 4 = 6 ≥ n = 6. A desigualdade passa raspando, mas passa: " +
        "<strong>Ore vale</strong> e, por implicação, Bondy–Chvátal também. O ciclo hamiltoniano " +
        "6–1–3–4–5–2–6 confirma no concreto.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: pendNodes(), edges: pendEdges() }, {
            view: VIEW,
            active: ["6"],
            highlight: ["3", "4", "5"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "(iii) C5 com a corda 1—3: Dirac e Ore falham juntos",
        "<p>n = 5, então Dirac pede δ ≥ 2,5 — e há vértices de grau 2, logo falha. Para Ore, os pares não " +
        "adjacentes são {1,4}, {3,5}, {2,4} e {2,5}; os dois últimos somam 2 + 2 = 4 &lt; 5, e um único par " +
        "abaixo do limite já derruba a condição.</p>" +
        "<p>Os dois testes fáceis acabaram sem resposta. Sobra o fecho, que é justamente o teste que sabe " +
        "aproveitar as arestas ganhas ao longo do caminho.</p>" +
        G.ask(
          "Antes de virar o passo: dos quatro pares não adjacentes, quais entram na <em>primeira</em> " +
          "rodada do fecho?",
          "<p><code>{1,4}</code> (3 + 2 = 5) e <code>{3,5}</code> (3 + 2 = 5). <code>{2,4}</code> e " +
          "<code>{2,5}</code> somam 2 + 2 = 4 e ficam de fora — por enquanto. Os dois que entram são " +
          "justamente os que tocam uma ponta da corda, o único lugar onde existe grau 3.</p>",
          { tag: "Preveja", reveal: "Conferir",
            hint: "<p>Só há dois vértices de grau 3 (as pontas da corda 1—3). Um par sem nenhum deles " +
              "soma no máximo 4.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: pentNodes(DEG_CHORD), edges: PENT_EDGES }, {
            view: VIEW, shown: 6, activeEdges: ["corda"],
          });
        }
      ),
      G.svgStep(
        "(iii) Fecho, 1ª rodada: entram 1—4 e 3—5",
        "<p>Aplicando a regra do fecho com n = 5: o par {1,4} soma 3 + 2 = 5 ≥ 5 e entra; o par {3,5} soma " +
        "3 + 2 = 5 e também entra. Os pares {2,4} e {2,5} somam 4 e ficam de fora <em>por enquanto</em>.</p>" +
        "<p>Repare no efeito colateral que faz o teorema funcionar: 4 e 5 acabam de subir de grau 2 para " +
        "grau 3. O fecho se realimenta.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: pentNodes(DEG_R1), edges: PENT_EDGES }, {
            view: VIEW, shown: 8, activeEdges: ["f14", "f35"],
          });
        }
      ),
      G.svgStep(
        "(iii) Fecho, 2ª rodada: o grafo fecha em K5",
        "<p>Com deg(4) = deg(5) = 3, os pares {2,4} e {2,5} passam a somar 2 + 3 = 5 ≥ 5 e entram. As dez " +
        "arestas de C(5,2) estão presentes: o fecho é K<sub>5</sub>.</p>" +
        "<p>Logo <strong>Bondy–Chvátal certifica</strong> que o original é hamiltoniano — o que já se via a " +
        "olho nu, porque o C<sub>5</sub> de partida é um ciclo hamiltoniano. O fecho é um argumento sobre G, " +
        "não uma alteração de G: as quatro arestas tracejadas não existem no grafo do enunciado.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: pentNodes(DEG_R2), edges: PENT_EDGES }, {
            view: VIEW, shown: 10, activeEdges: ["f24", "f25"],
          });
        }
      ),
      G.svgStep(
        "(iv) C5 puro: os três testes falham e o ciclo existe assim mesmo",
        "<p>Sem a corda, todos os graus valem 2. Dirac falha (2 &lt; 2,5) e Ore falha em qualquer par não " +
        "adjacente (2 + 2 = 4 &lt; 5). O fecho não consegue nem começar: nenhum par atinge o limite, então " +
        "o fecho de C<sub>5</sub> é o próprio C<sub>5</sub>, diferente de K<sub>5</sub>.</p>" +
        "<p>E o ciclo 1–2–3–4–5–1 está desenhado ali, passando por todos os vértices uma única vez. " +
        "É o contraexemplo que responde ao espírito do enunciado: os três teoremas são " +
        "<strong>suficientes, nunca necessários</strong>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: pentNodes(DEG_C5), edges: PENT_EDGES }, {
            view: VIEW, shown: 5,
            marked: ["1", "2", "3", "4", "5"],
            activeEdges: ["c12", "c23", "c34", "c45", "c51"],
          });
        }
      ),
      G.domStep(
        "(a) Os quatro degraus lado a lado",
        "<p>Um exemplo por faixa, todos hamiltonianos — como o enunciado exige.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Item", "Exemplo", "Dirac", "Ore", "Bondy–Chvátal"],
            rows: [
              ["(i)", "K4", "sim", "sim", "sim"],
              ["(ii)", "K5 + vértice 6 ligado a 1 e 2", "não", "sim", "sim"],
              ["(iii)", "C5 + corda 1—3", "não", "não", "sim"],
              ["(iv)", "C5", "não", "não", "não"],
            ],
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Suficiente não é necessário",
            html:
              "<p>A linha (iv) é o coração da questão: um grafo hamiltoniano que reprova nos três testes. " +
              "Escrever “não satisfaz Dirac, logo não é hamiltoniano” é o erro clássico — a implicação " +
              "só vale na direção contrária.</p>",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Exemplos não únicos",
            html:
              "<p>Qualquer grafo na mesma faixa serve. Para (ii), basta um vértice de grau &lt; n/2 cujos " +
              "não-vizinhos tenham grau alto o bastante para compensar a soma.</p>",
          });
        }
      ),
    ];
  }

  function buildB() {
    return [
      G.domStep(
        "Por que o enunciado pergunta semi-hamiltoniano, e não hamiltoniano",
        "<p>Num dígrafo <strong>acíclico</strong> a pergunta “existe ciclo hamiltoniano?” já vem respondida: " +
        "um ciclo hamiltoniano é, antes de tudo, um ciclo — e DAG não tem nenhum. Sobra a única versão da " +
        "pergunta que ainda tem conteúdo, a do <em>caminho</em>.</p>" +
        "<p>Isso também resolve uma ambiguidade de vocabulário: alguns livros definem semi-hamiltoniano " +
        "como “tem caminho hamiltoniano <em>e não</em> ciclo hamiltoniano”. Em DAG as duas definições " +
        "coincidem, porque a segunda cláusula é automática. O enunciado fixa a leitura mais simples: " +
        "semi-hamiltoniano = possui caminho hamiltoniano.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Pergunta", "Dígrafo qualquer", "Dígrafo acíclico"],
            rows: [
              ["ciclo hamiltoniano (hamiltoniano)", "NP-completo", "sempre não — DAG não tem ciclo"],
              ["caminho hamiltoniano (semi-hamiltoniano)", "NP-completo", "O(n + m)"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Onde a aciclicidade entra",
            html:
              "<p>Ela não torna o caminho mais provável — torna a <em>busca</em> desnecessária. Num DAG só " +
              "existe um candidato a caminho hamiltoniano, e ele sai de uma ordenação topológica; num " +
              "dígrafo qualquer seria preciso considerar permutações.</p>",
          });
        }
      ),
      G.svgStep(
        "Num DAG, caminho hamiltoniano é ordenação topológica sem buraco",
        "<p>Um caminho hamiltoniano v<sub>1</sub>→…→v<sub>n</sub> respeita todos os arcos e passa uma vez " +
        "por cada vértice: é, portanto, uma <strong>ordenação topológica</strong>. E ele ordena todo par " +
        "de vértices, então essa ordenação topológica é a <strong>única</strong> do DAG.</p>" +
        "<p>Daí o algoritmo: calcule uma ordenação topológica qualquer e verifique se cada par consecutivo " +
        "é um arco. Aqui a ordem é u, v, w, x e os três pares consecutivos existem — o atalho tracejado " +
        "u→w é irrelevante: nem cria nem destrói o caminho.</p>" +
        G.ask(
          "Acabamos de usar “caminho hamiltoniano ⇒ ordenação topológica única”. A recíproca também vale?",
          "<p>Vale, e é ela que garante que <em>qualquer</em> ordenação calculada serve de candidato. " +
          "Suponha a ordem única v<sub>1</sub>…v<sub>n</sub> e que faltasse o arco " +
          "(v<sub>i</sub>, v<sub>i+1</sub>). Entre os dois não há nenhum vértice, então sem o arco direto " +
          "não existe caminho de v<sub>i</sub> a v<sub>i+1</sub> — e trocá-los de lugar produziria uma " +
          "<strong>segunda</strong> ordenação topológica válida, contradizendo a unicidade. Logo todo arco " +
          "consecutivo existe. Em DAG, “ordenação topológica única” e “tem caminho hamiltoniano” são a " +
          "mesma propriedade.</p>",
          { tag: "E a volta?", reveal: "Conferir" }
        ),
        DAG_VIEW,
        function (svg) {
          G.draw(svg, DAG_OK, {
            view: DAG_VIEW, directed: true,
            marked: ["u", "v", "w", "x"],
            activeEdges: ["uv", "vw", "wx"],
          });
        }
      ),
      G.svgStep(
        "Contraexemplo: duas fontes deixam um par incomparável",
        "<p>Aqui p e q têm grau de entrada 0 e nenhum caminho liga um ao outro em qualquer sentido. " +
        "Toda ordenação topológica começa pelos dois, em alguma ordem, e o par consecutivo formado por " +
        "eles não é arco: <strong>não há caminho hamiltoniano</strong>.</p>" +
        "<p>Isso vira um atalho prático: se em algum momento a fila do algoritmo de Kahn tiver dois " +
        "vértices simultaneamente, já dá para responder “não” — dois vértices disponíveis ao mesmo tempo " +
        "são incomparáveis.</p>",
        DAG_VIEW,
        function (svg) {
          G.draw(svg, DAG_NO, {
            view: DAG_VIEW, directed: true,
            active: ["p", "q"],
            focus: true,
          });
        }
      ),
      G.domStep(
        "O algoritmo em O(n + m), linha a linha",
        "<p>Duas varreduras: uma para ordenar, outra para conferir os n − 1 pares consecutivos. Nenhuma " +
        "delas volta atrás, e é isso que separa o caso acíclico do problema geral — decidir caminho " +
        "hamiltoniano em grafo qualquer é NP-completo.</p>" +
        G.choice(
          "Por que este mesmo algoritmo linear não resolve caminho hamiltoniano num dígrafo qualquer?",
          [
            { text: "Porque sem aciclicidade não há ordenação topológica para servir de candidato único", ok: true,
              why: "<p>O algoritmo não <em>procura</em> caminho: ele testa um só candidato, entregue pela " +
                "topologia. Com ciclo não existe topologia, some o candidato, e o problema geral é " +
                "NP-completo.</p>" },
            { text: "Porque o teste dos n − 1 pares passaria a custar O(n²)",
              why: "<p>O gargalo não é o custo da varredura — com matriz de adjacência cada teste continua " +
                "O(1). O que se perde é a <em>unicidade do candidato</em>: sem ela seria preciso examinar " +
                "permutações, não uma lista.</p>" },
            { text: "Porque dígrafo com ciclo nunca tem caminho hamiltoniano",
              why: "<p>Falso. O ciclo dirigido C<sub>n</sub> tem caminho hamiltoniano: basta começar em " +
                "qualquer vértice e parar antes de fechar. Aciclicidade não é condição para <em>existir</em> " +
                "o caminho, só para <em>decidir</em> rápido.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        function (host) {
          EX.Content.code(host, {
            lang: "text",
            active: [2, 5],
            code:
              "semiHamiltoniano(D):            // D dirigido e aciclico\n" +
              "  ordem <- ordenacaoTopologica(D)   // Kahn ou DFS: O(n + m)\n" +
              "  se |ordem| < n:\n" +
              "    devolve \"D nao e aciclico\"     // sobrou vertice preso em ciclo\n" +
              "  para i de 1 ate n - 1:\n" +
              "    se (ordem[i], ordem[i+1]) nao pertence a E:\n" +
              "      devolve NAO\n" +
              "  devolve SIM, caminho = ordem[1..n]",
          });
          EX.Content.table(host, {
            headers: ["Etapa", "Custo", "Por quê"],
            rows: [
              ["Ordenação topológica (Kahn ou DFS)", "O(n + m)", "cada arco é olhado uma vez"],
              ["n − 1 testes de adjacência", "O(n)", "hash/matriz responde em O(1)"],
              ["Atalho: 2 vértices na fila de Kahn", "para antes", "par incomparável ⇒ resposta não"],
              ["Total", "O(n + m)", "linear no tamanho do dígrafo"],
            ],
          });
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>Em (a) cada exemplo mora num degrau da hierarquia; em (b) a aciclicidade é o que torna o " +
        "problema polinomial.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html:
              "<p>(a.i) K<sub>4</sub> — atende aos três. (a.ii) K<sub>5</sub> mais um vértice ligado a dois " +
              "deles — Ore e Bondy–Chvátal, não Dirac. (a.iii) C<sub>5</sub> + corda — só Bondy–Chvátal. " +
              "(a.iv) C<sub>5</sub> — nenhum dos três, e ainda assim hamiltoniano.<br>" +
              "(b) Ordenação topológica e teste dos n − 1 pares consecutivos, em <strong>O(n + m)</strong>. " +
              "Semi-hamiltoniano = tem caminho hamiltoniano.</p>",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como reconhecer na prova",
            html:
              "<p>Pediu exemplo “que atende a X mas não a Y”? Escreva primeiro a cadeia de implicações: " +
              "ela diz quais combinações são impossíveis (não existe grafo com Dirac e sem Ore) e onde " +
              "procurar. E “polinomial para dígrafo acíclico” quase sempre significa topologia + uma " +
              "varredura linear.</p>",
          });
          G.checklist(host, [
            { text: "cadeia escrita antes dos exemplos: Dirac ⇒ Ore ⇒ Bondy–Chvátal", cls: "ok" },
            { text: "os quatro exemplos são de fato hamiltonianos — o ciclo foi exibido em cada um", cls: "ok" },
            { text: "cada exemplo mostra o teste que passa E o teste que falha, com a conta do grau", cls: "ok" },
            { text: "(iv) fecha a questão: as três condições são suficientes, nunca necessárias", cls: "ok" },
            { text: "(b) algoritmo em O(n + m) e a justificativa: topo-ordem única quando o caminho existe", cls: "ok" },
            { text: "(b) o caso acíclico é polinomial; o geral continua NP-completo", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-02-q5",
    num: "5",
    subject: "Grafos",
    section: "Prova 1 · 2023/2",
    title: "Dirac, Ore, Bondy–Chvátal e DAG",
    type: "computacional",
    tags: ["gr-hamilton", "gr-semi-hamiltonian", "gr-dirac", "gr-ore", "gr-bondy-chvatal", "gr-dag-ham-path"],
    hubDesc: "Quatro faixas hamiltonianas e teste linear de caminho em DAG.",
    statement:
      "<p>Não se conhece condição necessária e suficiente trivial para ciclo (ou caminho) hamiltoniano. Dirac, Ore e Bondy–Chvátal dão condições <strong>suficientes</strong>.</p>" +
      "<ol type='a'>" +
      "<li>Um grafo hamiltoniano (com ciclo hamiltoniano) para cada situação:" +
      "<ol type='i'>" +
      "<li>atende aos 3 teoremas;</li>" +
      "<li>Ore e Bondy–Chvátal, mas não Dirac;</li>" +
      "<li>só Bondy–Chvátal (nem Dirac nem Ore);</li>" +
      "<li>não atende a nenhum dos 3.</li>" +
      "</ol></li>" +
      "<li>Algoritmo <strong>polinomial</strong> para decidir se um dígrafo <strong>acíclico</strong> é semi-hamiltoniano (tem caminho hamiltoniano), com discussão de complexidade.</li>" +
      "</ol>" +
      "<p>Os exemplos de (a) não são únicos.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-02-q5",
      label: "1ª avaliação 2023/2 · Q5",
      exam: "p1-23-02",
      item: "q5",
    },
    parts: [
      { label: "(a) Quatro faixas", build: buildA },
      { label: "(b) DAG", build: buildB },
    ],
  });
})();
