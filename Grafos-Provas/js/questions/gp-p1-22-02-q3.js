/*
 * gp-p1-22-02-q3 — Quais dos cinco grafos são isomorfos.
 *
 * Leitura do fixture conferida vértice a vértice (ponto cheio = vértice;
 * dobra ou cruzamento sem ponto = não é vértice):
 *   I   n=5 m=6  triângulo sobre quadrado ................. casa
 *   II  n=5 m=6  reta com vértice no meio + dois arcos ..... casa
 *   III n=5 m=6  pentágono + diagonal ..................... casa
 *   IV  n=5 m=6  quadrilátero + vértice no meio da diagonal  K2,3
 *   V   n=5 m=7  caminho de 4 + vértice ligado aos quatro .. leque (sozinho)
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [1000, 420];

  /*
   * Palco único com as TRÊS formas que aparecem no fixture. Coordenadas fixas
   * em toda a sequência: só mudam foco, cor e anotação.
   */
  var K23_IDS = ["k-p", "k-q", "k-x", "k-y", "k-z"];

  var BASE = [
    { id: "c-t", label: "t", x: 150, y: 60 },
    { id: "c-l", label: "l", x: 70, y: 190 },
    { id: "c-r", label: "r", x: 230, y: 190 },
    { id: "c-u", label: "u", x: 70, y: 330 },
    { id: "c-w", label: "w", x: 230, y: 330 },
    { id: "k-p", label: "p", x: 400, y: 240 },
    { id: "k-q", label: "q", x: 620, y: 240 },
    { id: "k-x", label: "x", x: 510, y: 90 },
    { id: "k-y", label: "y", x: 510, y: 200 },
    { id: "k-z", label: "z", x: 510, y: 350 },
    { id: "f-j", label: "j", x: 700, y: 120 },
    { id: "f-k", label: "k", x: 790, y: 80 },
    { id: "f-m", label: "m", x: 890, y: 80 },
    { id: "f-n", label: "n", x: 960, y: 150 },
    { id: "f-h", label: "h", x: 830, y: 340 },
  ];

  var TITLES = {
    "c-t": "t — grau 2; é o terceiro vértice do triângulo t–l–r",
    "c-l": "l — grau 3 (t, r, u); um dos dois vértices de grau 3 da casa",
    "c-r": "r — grau 3 (t, l, w); vizinho de l",
    "c-u": "u — grau 2 (l, w); canto da base",
    "c-w": "w — grau 2 (r, u); canto da base",
    "k-p": "p — polo de K2,3, grau 3 (x, y, z); NÃO é vizinho de q",
    "k-q": "q — polo de K2,3, grau 3 (x, y, z); NÃO é vizinho de p",
    "k-x": "x — lado de três, grau 2 (p, q)",
    "k-y": "y — lado de três, grau 2 (p, q)",
    "k-z": "z — lado de três, grau 2 (p, q)",
    "f-j": "j — grau 2 (k, h); ponta do caminho j–k–m–n",
    "f-k": "k — grau 3 (j, m, h)",
    "f-m": "m — grau 3 (k, n, h)",
    "f-n": "n — grau 2 (m, h); outra ponta do caminho",
    "f-h": "h — grau 4: ligado aos quatro vértices do caminho",
  };

  var DEG = {
    "c-t": 2, "c-l": 3, "c-r": 3, "c-u": 2, "c-w": 2,
    "k-p": 3, "k-q": 3, "k-x": 2, "k-y": 2, "k-z": 2,
    "f-j": 2, "f-k": 3, "f-m": 3, "f-n": 2, "f-h": 4,
  };

  var CASA_EDGES = [
    { from: "c-t", to: "c-l", id: "ct-cl", title: "t–l: lado do triângulo" },
    { from: "c-t", to: "c-r", id: "ct-cr", title: "t–r: lado do triângulo" },
    { from: "c-l", to: "c-r", id: "cl-cr", title: "l–r: liga os DOIS vértices de grau 3 — é este arco que separa as classes" },
    { from: "c-l", to: "c-u", id: "cl-cu", title: "l–u: parede esquerda" },
    { from: "c-r", to: "c-w", id: "cr-cw", title: "r–w: parede direita" },
    { from: "c-u", to: "c-w", id: "cu-cw", title: "u–w: base" },
  ];
  var K23_EDGES = [
    { from: "k-p", to: "k-x", id: "kp-kx", title: "p–x: polo → lado de três" },
    { from: "k-p", to: "k-y", id: "kp-ky", title: "p–y: polo → lado de três" },
    { from: "k-p", to: "k-z", id: "kp-kz", title: "p–z: polo → lado de três" },
    { from: "k-q", to: "k-x", id: "kq-kx", title: "q–x: polo → lado de três" },
    { from: "k-q", to: "k-y", id: "kq-ky", title: "q–y: polo → lado de três" },
    { from: "k-q", to: "k-z", id: "kq-kz", title: "q–z: polo → lado de três" },
  ];
  var FAN_EDGES = [
    { from: "f-j", to: "f-k", id: "fj-fk", title: "j–k: aresta do caminho j–k–m–n" },
    { from: "f-k", to: "f-m", id: "fk-fm", title: "k–m: aresta do caminho" },
    { from: "f-m", to: "f-n", id: "fm-fn", title: "m–n: aresta do caminho" },
    { from: "f-h", to: "f-j", id: "fh-fj", title: "h–j: raio do leque" },
    { from: "f-h", to: "f-k", id: "fh-fk", title: "h–k: raio do leque — é ESTE o arco externo do desenho, a 7ª aresta. Tire-o e sobra a casa; o raio que chega a uma ponta do caminho não serve, veja h–n." },
    { from: "f-h", to: "f-m", id: "fh-fm", title: "h–m: raio do leque" },
    { from: "f-h", to: "f-n", id: "fh-fn", title: "h–n: raio do leque. Não é o arco externo: sem ele, n ficaria com grau 1 e o que sobra não é a casa." },
  ];
  var EDGES = CASA_EDGES.concat(K23_EDGES, FAN_EDGES);

  function scene(o) {
    o = o || {};
    var notes = o.notes || {};
    var comps = o.components || {};
    return {
      nodes: BASE.map(function (n) {
        var c = G.clone(n);
        c.title = TITLES[n.id];
        if (o.degrees) c.note = "grau " + DEG[n.id];
        if (notes[n.id] != null) c.note = notes[n.id];
        if (comps[n.id] != null) c.component = comps[n.id];
        return c;
      }),
      edges: EDGES,
    };
  }

  function build() {
    return [
      G.domStep(
        "Duas obrigações diferentes",
        "<p>Isomorfismo não se demonstra do mesmo jeito nos dois sentidos. Para dizer «são isomorfos» é preciso " +
        "exibir a <strong>bijeção</strong> que preserva adjacência. Para dizer «não são» basta um " +
        "<strong>invariante</strong> que difira. A estratégia econômica é rodar os invariantes do mais barato " +
        "ao mais caro e parar assim que um deles separar.</p>" +
        G.ask(
          "Com cinco desenhos na folha, qual é a primeira coisa a fazer — antes de qualquer comparação?",
          "<p>Contar <code>n</code> e <code>m</code> nos cinco. É a conta mais barata da lista e, nesta questão, " +
          "ela já resolve um dos cinco grafos sozinha. Só quem pula essa etapa vai comparar graus de coisas que " +
          "nem têm o mesmo número de arestas.</p>",
          { tag: "Preveja", reveal: "Conferir",
            hint: "<p>Qual invariante custa menos que olhar grau de vértice?</p>" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["#", "Invariante", "Custo", "Decide aqui?"],
            rows: [
              ["1", "nº de vértices n", "trivial", { html: "<span class='no'>não</span> (todos 5)" }],
              ["2", "nº de arestas m", "trivial", { html: "<span class='ok'>sim</span> — isola V (m = 7)" }],
              ["3", "sequência de graus", "baixo", { html: "<span class='no'>não</span> separa casa de K2,3" }],
              ["4", "os dois grau 3 são adjacentes?", "baixo", { html: "<span class='ok'>sim</span>" }],
              ["5", "existe triângulo / é bipartido?", "baixo", { html: "<span class='ok'>sim</span>" }],
            ],
            activeRow: 1,
          });
        }
      ),
      G.svgStep(
        "Filtro 2: contar arestas já elimina V",
        "<p>As três formas do fixture estão no palco: a <strong>casa</strong> (triângulo sobre quadrado), " +
        "<code>K<sub>2,3</sub></code> e o <strong>leque</strong> (um caminho <code>j–k–m–n</code> com um " +
        "quinto vértice <code>h</code> ligado aos quatro). Os cinco desenhos têm <code>n = 5</code>, mas " +
        "só quatro deles têm <code>m = 6</code>: o leque tem <strong>7</strong>. Uma bijeção que preserva " +
        "adjacência preserva o número de pares adjacentes, então <code>m</code> é invariante — e o leque já " +
        "está fora, sem precisar olhar nenhum grau.</p>" +
        G.choice("O leque tem 7 arestas e os outros 6. O que isso autoriza a concluir?", [
          { text: "Que o leque não é isomorfo a nenhum dos outros — e a conta acaba aqui para ele", ok: true,
            why: "<p>Invariante com valores diferentes ⇒ não há bijeção possível. É a forma mais barata de " +
              "justificativa que a prova aceita: basta escrever «6 ≠ 7».</p>" },
          { text: "Nada: o número de arestas não é invariante de isomorfismo",
            why: "<p>É invariante, sim. Se <code>φ</code> preserva adjacência nos dois sentidos, ela leva " +
              "aresta em aresta de forma bijetiva, logo <code>m</code> é igual nos dois grafos.</p>" },
          { text: "Que o leque é isomorfo aos outros se a sequência de graus bater",
            why: "<p>Duas coisas erradas na mesma frase: sequência de graus igual <strong>não</strong> prova " +
              "isomorfismo, e aqui a sequência nem bate — o leque tem um vértice de grau 4.</p>" },
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, scene({}), { view: VIEW });
        }
      ),
      G.svgStep(
        "Filtro 3: a sequência de graus empata casa e K2,3",
        "<p>Casa: <code>t</code> 2, <code>l</code> 3, <code>r</code> 3, <code>u</code> 2, <code>w</code> 2. " +
        "<code>K<sub>2,3</sub></code>: polos <code>p, q</code> com 3 e o lado <code>x, y, z</code> com 2. " +
        "As duas ordenadas dão <code>(2,2,2,3,3)</code> — empate. O leque dá <code>(2,2,3,3,4)</code> e " +
        "confirma, por um segundo caminho, o que a contagem de arestas já tinha dito.</p>" +
        "<p>Grave o sentido da implicação: sequências <em>diferentes</em> provam que <strong>não</strong> são " +
        "isomorfos; sequências <em>iguais</em> não provam nada. É o erro que mais aparece nesta questão.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, scene({ degrees: true }), {
            view: VIEW, highlight: ["c-l", "c-r", "k-p", "k-q", "f-k", "f-m"],
            active: ["f-h"],
          });
        }
      ),
      G.svgStep(
        "Na casa, os dois vértices de grau 3 são vizinhos",
        "<p>Adjacência entre vértices de mesmo grau é invariante: um isomorfismo leva grau 3 em grau 3 e " +
        "preserva a aresta entre eles. Na casa, <code>l</code> e <code>r</code> são as duas quinas do telhado " +
        "e a aresta <code>l–r</code> existe — ela é o «chão» do triângulo e, ao mesmo tempo, o «teto» do " +
        "quadrado.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, scene({ notes: { "c-l": "grau 3", "c-r": "grau 3" } }), {
            view: VIEW, focus: true,
            highlight: ["c-l", "c-r"], marked: ["c-t", "c-u", "c-w"],
            activeEdges: ["cl-cr"],
          });
        }
      ),
      G.svgStep(
        "Em K2,3, os dois de grau 3 nunca se tocam",
        "<p>Os polos <code>p</code> e <code>q</code> só têm vizinhos no lado <code>{x, y, z}</code>: a aresta " +
        "<code>p–q</code> <strong>não existe</strong>. O mesmo invariante deu valores diferentes " +
        "(vizinhos × não vizinhos), então nenhuma bijeção é possível entre a casa e " +
        "<code>K<sub>2,3</sub></code>.</p>" +
        G.ask(
          "Por que «os dois vértices de grau 3 são adjacentes» é um invariante legítimo, e não um detalhe do desenho?",
          "<p>Porque um isomorfismo <code>φ</code> preserva grau: ele obriga o par de grau 3 de um grafo a ir " +
          "no par de grau 3 do outro. E preserva adjacência: se houvesse aresta entre eles de um lado, teria " +
          "de haver do outro. Como aqui só um dos lados tem, <code>φ</code> não pode existir.</p>",
          { tag: "Justifique", reveal: "Conferir" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, scene({ notes: { "k-p": "grau 3", "k-q": "grau 3" } }), {
            view: VIEW, focus: true,
            highlight: ["k-p", "k-q"], marked: ["k-x", "k-y", "k-z"],
          });
        }
      ),
      G.svgStep(
        "Confirmação independente: triângulo × bipartido",
        "<p>Um segundo invariante confirma a separação sem depender do primeiro. A casa contém o triângulo " +
        "<code>t–l–r</code> (ciclo de comprimento 3, ímpar). <code>K<sub>2,3</sub></code> é bipartido — cor 1 " +
        "para os polos, cor 2 para o lado — e grafo bipartido não tem ciclo ímpar, logo não tem triângulo.</p>" +
        "<p>Cuidado com o alcance deste invariante: o leque <em>também</em> tem triângulos " +
        "(<code>h–j–k</code>, por exemplo). Ele separa <code>K<sub>2,3</sub></code> dos outros dois, não a " +
        "casa do leque — quem faz esse serviço é a contagem de arestas do passo 2.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, scene({
            components: { "k-p": 0, "k-q": 0, "k-x": 1, "k-y": 1, "k-z": 1 },
            notes: { "k-p": "lado 1", "k-q": "lado 1", "k-x": "lado 2", "k-y": "lado 2", "k-z": "lado 2" },
          }), {
            view: VIEW,
            highlight: ["c-t", "c-l", "c-r"],
            marked: ["c-u", "c-w"].concat(K23_IDS),
            activeEdges: ["ct-cl", "ct-cr", "cl-cr"],
          });
        }
      ),
      G.domStep(
        "Ler o desenho antes de contar",
        "<p>Quatro dos cinco desenhos escondem a mesma forma sob traçados diferentes, e todo o risco desta " +
        "questão está na <em>leitura</em>, não na teoria. Fixe quatro convenções antes de contar qualquer " +
        "coisa — cada uma delas aparece pelo menos uma vez nesta figura.</p>" +
        G.ask(
          "Em IV, o bico de cima é um vértice? E o que muda na resposta se você contá-lo como um?",
          "<p>Não é: ali não há ponto cheio. O bico é <strong>uma</strong> aresta só — o lado de cima do " +
          "quadrilátero, ligando os dois cantos superiores — desenhada com uma dobra para fora. Na leitura " +
          "de <code>K<sub>2,3</sub></code> ela é uma aresta <em>polo → lado de três</em> (do tipo " +
          "<code>p–x</code>): um dos cantos tem grau 3, o outro grau 2. Não é ligação entre os dois vértices " +
          "de grau 3 — essa continua não existindo em IV, e é justamente ela que separa IV da casa. " +
          "Contando o bico como vértice, IV passaria a ter <code>n = 6</code> e <code>m = 7</code> e sairia " +
          "da comparação — trocando a resposta certa por outra completamente diferente. Vértice é ponto " +
          "cheio; dobra e cruzamento não são.</p>",
          { tag: "Armadilha do desenho", reveal: "Conferir",
            hint: "<p>Compare o bico de IV com o ápice de I e de III: um deles não tem bolinha.</p>" }
        ),
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Quatro convenções de leitura",
            html:
              "<ol>" +
              "<li>Ponto cheio <strong>sobre</strong> uma reta é vértice: a reta vira <em>duas</em> arestas. " +
              "É o vértice do meio em II.</li>" +
              "<li>Dobra <strong>sem</strong> ponto cheio não é vértice: é uma aresta só, torta. É o bico de IV.</li>" +
              "<li>Arco comprido continua sendo <strong>uma</strong> aresta: o arco de baixo em II liga as duas " +
              "pontas da reta; o arco externo em V é a sétima aresta — e ele chega a um vértice " +
              "<em>interno</em> do caminho, não a uma ponta: tirar um raio de ponta deixaria grau 1, " +
              "e o que sobra não seria a casa.</li>" +
              "<li>Traços que se cruzam sem ponto cheio <strong>não</strong> criam vértice: o X no meio de II " +
              "é só sobreposição de tinta.</li>" +
              "</ol>",
          });
          EX.Content.table(host, {
            headers: ["Grafo", "Como está desenhado", "n, m", "Grau 3 vizinhos?", "Classe"],
            rows: [
              ["I", "triângulo sobre quadrado", "5, 6", "sim", "casa"],
              ["II", "reta com vértice no meio; um arco por baixo liga as pontas; outro arco liga os dois de baixo", "5, 6", "sim", "casa"],
              ["III", "pentágono + uma diagonal", "5, 6", "sim", "casa"],
              ["IV", "quadrilátero + vértice no meio de uma diagonal (o bico não é vértice)", "5, 6", "não", "K2,3"],
              ["V", "caminho de 4 vértices + um quinto ligado aos quatro", "5, 7", "—", "leque, sozinho"],
            ],
            activeRow: 4,
          });
        }
      ),
      G.domStep(
        "A bijeção que sustenta I ≅ II ≅ III",
        "<p>Negar isomorfismo pede um invariante; <strong>afirmar</strong> pede a bijeção escrita. Nomeie os " +
        "cinco papéis da casa uma vez — <code>l</code> e <code>r</code> os de grau 3, <code>t</code> o terceiro " +
        "vértice do triângulo, <code>u</code> e <code>w</code> os outros dois do quadrado — e depois é só " +
        "localizar esses papéis em cada desenho.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Papel na casa", "I", "II", "III"],
            rows: [
              [{ html: "<code>l</code> — grau 3" }, "ombro esquerdo", "ponta esquerda da reta", "extremo superior da diagonal"],
              [{ html: "<code>r</code> — grau 3, vizinho de l" }, "ombro direito", "ponta direita da reta", "extremo inferior da diagonal"],
              [{ html: "<code>t</code> — 3º vértice do triângulo" }, "ápice", "vértice do meio da reta", "canto inferior esquerdo"],
              [{ html: "<code>u</code> — vizinho de l no quadrado" }, "canto inferior esquerdo", "vértice inferior esquerdo", "ápice do pentágono"],
              [{ html: "<code>w</code> — vizinho de r no quadrado" }, "canto inferior direito", "vértice inferior direito", "canto superior direito"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Por que III engana",
            html: "Em III o triângulo não está em cima: ele é <code>l–t–r</code> com <code>t</code> no canto " +
              "<em>inferior</em> esquerdo, e o «telhado» do pentágono é apenas um dos vértices do quadrado. " +
              "Girar o desenho na cabeça custa menos que recontar adjacências.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Teste rápido de reconhecimento",
            html: "Com <code>n = 5</code>, <code>m = 6</code> e sequência (2,2,2,3,3), há apenas duas " +
              "possibilidades conexas: os dois vértices de grau 3 são vizinhos (casa) ou não são " +
              "(<code>K<sub>2,3</sub></code>). Ache os dois de grau 3 e pergunte se há aresta entre eles.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Duas classes entre os quatro grafos de 6 arestas, e um grafo que sai da comparação antes disso.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<p><strong>I ≅ II ≅ III</strong> (a casa: triângulo e quadrado colados por uma aresta).<br>" +
              "<strong>IV</strong> é <code>K<sub>2,3</sub></code> e não é isomorfo a nenhum dos outros.<br>" +
              "<strong>V</strong> tem 7 arestas e também não é isomorfo a nenhum dos outros.</p>",
          });
          G.checklist(host, [
            { text: "n e m contados nos cinco desenhos antes de qualquer comparação", cls: "ok" },
            { text: "V descartado pelo invariante mais barato: 6 arestas contra 7", cls: "ok" },
            { text: "empate da sequência (2,2,2,3,3) reconhecido como não conclusivo", cls: "ok" },
            { text: "IV separado por invariante nomeado: os dois de grau 3 não são adjacentes", cls: "ok" },
            { text: "separação confirmada por triângulo × bipartido, invariante independente", cls: "ok" },
            { text: "afirmação de isomorfismo acompanhada da bijeção papel a papel", cls: "ok" },
            { text: "nenhuma dobra ou cruzamento contado como vértice", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html:
              "<ul>" +
              "<li>Sequência de graus igual <strong>não</strong> prova isomorfismo — só serve para provar o contrário.</li>" +
              "<li>Quando ela empata, olhe a <em>adjacência entre vértices de mesmo grau</em>; é o próximo invariante mais barato.</li>" +
              "<li>Bipartido versus triângulo resolve quase todo caso pequeno: bipartido não tem ciclo ímpar.</li>" +
              "<li>Para afirmar «isomorfos», escreva a bijeção; para negar, escreva o invariante e os dois valores.</li>" +
              "</ul>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-02-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 1 · 2022/2",
    title: "Quais grafos são isomorfos",
    type: "computacional",
    tags: ["gr-isomorphism", "gr-house-graph", "gr-k2-3"],
    hubDesc: "Contar n e m, comparar graus e separar a casa de K2,3 entre cinco desenhos.",
    statement:
      "<p>Determine quais dos seguintes grafos são isomorfos entre si, justificando sua resposta.</p>" +
      "<p>Cinco grafos não dirigidos rotulados I–V. Leitura da figura (ponto cheio é vértice; dobra ou cruzamento de traços não é):</p>" +
      "<ul>" +
      "<li><strong>I</strong> — triângulo sobre um quadrado: ápice ligado aos dois ombros, ombros ligados entre si, cada ombro ligado ao canto de baixo do seu lado e os dois cantos ligados entre si. n = 5, m = 6.</li>" +
      "<li><strong>II</strong> — uma reta horizontal com um vértice no meio (duas arestas) e um vértice em cada ponta; um arco por baixo liga as duas pontas; mais dois vértices abaixo, cada um ligado à ponta do seu lado, e um arco por cima liga esses dois. n = 5, m = 6.</li>" +
      "<li><strong>III</strong> — pentágono com uma diagonal. n = 5, m = 6.</li>" +
      "<li><strong>IV</strong> — quadrilátero com um vértice no meio de uma diagonal; o bico do topo é apenas uma dobra do traço, não um vértice. n = 5, m = 6.</li>" +
      "<li><strong>V</strong> — um caminho de quatro vértices e um quinto vértice ligado aos quatro; a última ligação é o arco externo que contorna o desenho. n = 5, m = 7.</li>" +
      "</ul>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-02-q3",
      label: "1ª avaliação 2022/2 · Q3",
      exam: "p1-22-02",
      item: "q3",
    },
    answers: {
      classes: [["I", "II", "III"], ["IV"], ["V"]],
      sizes: { I: [5, 6], II: [5, 6], III: [5, 6], IV: [5, 6], V: [5, 7] },
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
