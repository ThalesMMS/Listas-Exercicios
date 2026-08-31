/*
 * gp-p1-22-02-q4 — Quais grafos são semi-eulerianos.
 *
 * Leitura do fixture conferida vértice a vértice (grau medido pelo número de
 * traços que saem de cada ponto cheio; duas curvas tangentes contam duas):
 *   I   n=3 m=4   graus 2,2,4 ................. 0 ímpares → euleriano
 *   II  n=7 m=10  graus 2,4,2,2,2,2,6 ......... 0 ímpares → euleriano
 *   III n=5 m=6   graus 1,4,2,3,2 ............. 2 ímpares → trajeto aberto
 *   IV  n=4 m=6   K4, graus 3,3,3,3 ........... 4 ímpares → não
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [1200, 470];

  /*
   * Palco único com as QUATRO figuras. Coordenadas fixas em toda a sequência:
   * cada passo só muda foco e anotação de grau.
   */
  var I_IDS = ["i-l", "i-m", "i-r"];
  var II_IDS = ["ii-t", "ii-b", "ii-s", "ii-1", "ii-2", "ii-3", "ii-4"];
  var III_IDS = ["iii-a", "iii-e", "iii-b", "iii-c", "iii-d"];
  var IV_IDS = ["iv-w", "iv-x", "iv-y", "iv-z"];

  var BASE = [
    { id: "i-l", label: "L", x: 60, y: 130 },
    { id: "i-m", label: "M", x: 60, y: 340 },
    { id: "i-r", label: "R", x: 235, y: 235 },
    /*
     * II reproduz a leitura da prova: t é o ponto MAIS ALTO e s vem logo
     * abaixo (na folha os dois estão quase colados; aqui ficam afastados para
     * o aluno ver que são dois). Os arcos externos t–b descem pela borda
     * esquerda, fora do leque — a fileira do miolo é levemente inclinada para
     * que as descidas até b não passem raspando no vizinho da esquerda.
     */
    { id: "ii-t", label: "t", x: 330, y: 60 },
    { id: "ii-s", label: "s", x: 480, y: 105 },
    { id: "ii-1", label: "1", x: 420, y: 230 },
    { id: "ii-2", label: "2", x: 490, y: 244 },
    { id: "ii-3", label: "3", x: 560, y: 258 },
    { id: "ii-4", label: "4", x: 630, y: 272 },
    { id: "ii-b", label: "b", x: 330, y: 390 },
    { id: "iii-a", label: "a", x: 710, y: 130 },
    { id: "iii-d", label: "d", x: 925, y: 125 },
    { id: "iii-b", label: "b", x: 820, y: 235 },
    { id: "iii-e", label: "e", x: 710, y: 340 },
    { id: "iii-c", label: "c", x: 895, y: 355 },
    { id: "iv-w", label: "w", x: 1030, y: 120 },
    { id: "iv-x", label: "x", x: 1160, y: 120 },
    { id: "iv-y", label: "y", x: 1030, y: 350 },
    { id: "iv-z", label: "z", x: 1160, y: 350 },
  ];

  var DEG = {
    "i-l": 2, "i-m": 2, "i-r": 4,
    "ii-t": 2, "ii-s": 4, "ii-1": 2, "ii-2": 2, "ii-3": 2, "ii-4": 2, "ii-b": 6,
    "iii-a": 1, "iii-b": 4, "iii-c": 2, "iii-d": 3, "iii-e": 2,
    "iv-w": 3, "iv-x": 3, "iv-y": 3, "iv-z": 3,
  };

  var TITLES = {
    "i-l": "I · L — duas arestas paralelas até R: grau 2 (par)",
    "i-m": "I · M — duas arestas paralelas até R: grau 2 (par)",
    "i-r": "I · R — ponto onde os dois círculos se tocam; recebe as 4 paralelas: grau 4 (par)",
    "ii-t": "II · t — o ponto MAIS ALTO da figura; não toca o leque: seus dois únicos traços são os arcos externos até b, grau 2 (par)",
    "ii-s": "II · s — o segundo ponto do alto, logo abaixo de t: é o centro do leque, 4 arestas para o miolo, grau 4 (par)",
    "ii-1": "II · miolo — sobe para s e desce para b: grau 2 (par)",
    "ii-2": "II · miolo — sobe para s e desce para b: grau 2 (par)",
    "ii-3": "II · miolo — sobe para s e desce para b: grau 2 (par)",
    "ii-4": "II · miolo — sobe para s e desce para b: grau 2 (par)",
    "ii-b": "II · b — 4 arestas do miolo + os 2 arcos externos: grau 6 (par)",
    "iii-a": "III · a — a ponta solta do desenho: uma única aresta, grau 1 (ímpar)",
    "iii-b": "III · b — grau 4: e, c e as DUAS paralelas até d",
    "iii-c": "III · c — grau 2 (b, d)",
    "iii-d": "III · d — grau 3 (ímpar): c e as duas paralelas vindas de b",
    "iii-e": "III · e — grau 2 (a, b)",
    "iv-w": "IV · w — em K4 todo vértice vê os outros três: grau 3 (ímpar)",
    "iv-x": "IV · x — grau 3 (ímpar)",
    "iv-y": "IV · y — grau 3 (ímpar)",
    "iv-z": "IV · z — grau 3 (ímpar)",
  };

  var EDGES = [
    { from: "i-l", to: "i-r", id: "i1", title: "I · 1ª paralela L–R: soma 1 em deg(L) e 1 em deg(R)" },
    { from: "i-l", to: "i-r", id: "i2", title: "I · 2ª paralela L–R: paralela NÃO é a mesma aresta; soma mais 1 de cada lado" },
    { from: "i-m", to: "i-r", id: "i3", title: "I · 1ª paralela M–R" },
    { from: "i-m", to: "i-r", id: "i4", title: "I · 2ª paralela M–R" },
    { from: "ii-t", to: "ii-b", id: "ii-tb1", title: "II · 1º arco externo: desce do ponto mais alto (t) até b pela borda, sem tocar o leque" },
    { from: "ii-t", to: "ii-b", id: "ii-tb2", title: "II · 2º arco externo: mesma ligação t–b pelo outro lado — é uma segunda aresta, não a mesma" },
    { from: "ii-s", to: "ii-1", id: "ii-s1", title: "II · raio do leque s–1" },
    { from: "ii-s", to: "ii-2", id: "ii-s2", title: "II · raio do leque s–2" },
    { from: "ii-s", to: "ii-3", id: "ii-s3", title: "II · raio do leque s–3" },
    { from: "ii-s", to: "ii-4", id: "ii-s4", title: "II · raio do leque s–4" },
    { from: "ii-1", to: "ii-b", id: "ii-1b", title: "II · descida 1–b" },
    { from: "ii-2", to: "ii-b", id: "ii-2b", title: "II · descida 2–b" },
    { from: "ii-3", to: "ii-b", id: "ii-3b", title: "II · descida 3–b" },
    { from: "ii-4", to: "ii-b", id: "ii-4b", title: "II · descida 4–b" },
    { from: "iii-a", to: "iii-e", id: "iii-ae", title: "III · a–e: a única aresta de a — por isso deg(a) = 1" },
    { from: "iii-e", to: "iii-b", id: "iii-eb", title: "III · e–b" },
    { from: "iii-b", to: "iii-c", id: "iii-bc", title: "III · b–c" },
    { from: "iii-c", to: "iii-d", id: "iii-cd", title: "III · c–d" },
    { from: "iii-b", to: "iii-d", id: "iii-bd1", title: "III · 1ª paralela b–d" },
    { from: "iii-b", to: "iii-d", id: "iii-bd2", title: "III · 2ª paralela b–d: é ela que leva deg(b) a 4 e deg(d) a 3" },
    { from: "iv-w", to: "iv-x", id: "iv-wx", title: "IV · lado do quadrado" },
    { from: "iv-w", to: "iv-y", id: "iv-wy", title: "IV · lado do quadrado" },
    { from: "iv-x", to: "iv-z", id: "iv-xz", title: "IV · lado do quadrado" },
    { from: "iv-y", to: "iv-z", id: "iv-yz", title: "IV · lado do quadrado" },
    { from: "iv-w", to: "iv-z", id: "iv-wz", title: "IV · diagonal w–z (a que está desenhada por dentro)" },
    { from: "iv-x", to: "iv-y", id: "iv-xy", title: "IV · diagonal x–y (a que está desenhada como arco por fora)" },
  ];

  function scene(o) {
    o = o || {};
    var notes = o.notes || {};
    return {
      nodes: BASE.map(function (n) {
        var c = G.clone(n);
        c.title = TITLES[n.id];
        if (o.degrees) c.note = "grau " + DEG[n.id];
        if (notes[n.id] != null) c.note = notes[n.id];
        return c;
      }),
      edges: EDGES,
    };
  }

  function degNotes(ids) {
    var out = {};
    ids.forEach(function (id) { out[id] = "grau " + DEG[id]; });
    return out;
  }

  function build() {
    return [
      G.domStep(
        "Fixar a convenção antes de contar",
        "<p>O enunciado escreve «semi-eurelianos». No curso, <strong>semi-euleriano</strong> significa " +
        "«existe trajeto euleriano» — um passeio que usa cada aresta exatamente uma vez. Como todo ciclo " +
        "euleriano também é um trajeto, <strong>todo euleriano é semi-euleriano</strong>. As duas classes " +
        "não são exclusivas, e é essa leitura que a questão cobra. Fleury não é pedido: ninguém precisa " +
        "exibir o trajeto.</p>" +
        G.choice("Um grafo que tem <em>ciclo</em> euleriano é semi-euleriano?", [
          { text: "Sim — todo euleriano é semi-euleriano", ok: true,
            why: "<p>Semi-euleriano é «existe trajeto que usa cada aresta uma vez». Um ciclo euleriano é " +
              "um trajeto desses (que ainda por cima fecha). A classe maior contém a menor.</p>" },
          { text: "Não — euleriano e semi-euleriano são classes exclusivas",
            why: "<p>É a leitura que mais custa ponto aqui. Sob ela, I e II (todos os graus pares) sairiam " +
              "como «não», e é justamente o contrário do que a convenção do curso diz.</p>" },
          { text: "Só se ele também tiver exatamente 2 vértices de grau ímpar",
            why: "<p>Um grafo não pode ter 0 e 2 ímpares ao mesmo tempo — a condição descrita é a do trajeto " +
              "<em>aberto</em>, um caso particular, não um requisito adicional.</p>" },
        ]),
        function (host) {
          EX.Content.definition(host, {
            term: "trajeto euleriano",
            html: "Sequência de arestas adjacentes que usa <strong>cada aresta uma única vez</strong>. " +
              "Se além disso termina onde começou, é um <em>ciclo</em> euleriano.",
          });
          EX.Content.table(host, {
            headers: ["Objeto", "Fecha no início?", "Semi-euleriano?"],
            rows: [
              ["ciclo euleriano", "sim", { html: "<span class='ok'>sim</span>" }],
              ["trajeto euleriano aberto", "não", { html: "<span class='ok'>sim</span>" }],
              ["nem um nem outro", "—", { html: "<span class='no'>não</span>" }],
            ],
          });
        }
      ),
      G.domStep(
        "De onde sai o «0 ou 2 ímpares»",
        "<p>Este é o argumento que vale ponto, não o número. Num trajeto, cada visita a um vértice " +
        "<em>intermediário</em> gasta uma aresta para entrar e outra para sair: as arestas ali são consumidas " +
        "aos <span class='accent'>pares</span>. Como o trajeto usa <strong>todas</strong> as arestas, todo " +
        "vértice que não seja ponta acaba com grau par. Só as duas pontas podem ficar ímpares — e se elas " +
        "coincidirem (ciclo), nenhuma fica.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Papel no trajeto", "Arestas usadas", "Paridade forçada"],
            rows: [
              ["intermediário", "entra + sai, sempre aos pares", "par"],
              ["início ≠ fim", "1 a mais de saída", "ímpar"],
              ["fim ≠ início", "1 a mais de chegada", "ímpar"],
              ["início = fim (ciclo)", "entra e sai também aqui", "par"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Critério operacional",
            html: "<strong>Conexo</strong> (nas arestas) <strong>e</strong> 0 ou 2 vértices de grau ímpar. " +
              "Com 0, existe ciclo euleriano; com 2, o trajeto obrigatoriamente começa num ímpar e termina no outro.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "A paridade sozinha não basta",
            html: "A condição é <em>conexo <strong>e</strong> paridade</em>. Dois triângulos separados têm " +
              "todos os graus pares e nenhum trajeto euleriano: nenhuma aresta liga uma parte à outra.",
          });
        }
      ),
      G.svgStep(
        "As quatro figuras, com os graus à vista",
        "<p>Todo o risco desta questão está na <em>leitura</em> do desenho. Cada ponto cheio é um vértice; " +
        "cada traço que sai dele conta 1 no grau, mesmo quando dois traços vão para o mesmo vizinho " +
        "(paralelas) ou quando duas curvas passam quase coladas. Anote o grau antes de julgar: é a única " +
        "entrada do critério. Passe o mouse num vértice para ver de quais arestas vem o grau dele.</p>" +
        G.ask(
          "Há uma conferência que pega quase todo erro de leitura destes desenhos. Qual?",
          "<p>Somar os graus e comparar com <code>2|E|</code>. I: 2+2+4 = 8 = 2×4. II: 2+4+2+2+2+2+6 = 20 = " +
          "2×10. III: 1+4+2+3+2 = 12 = 2×6. IV: 3×4 = 12 = 2×6. Se a soma der ímpar, a leitura está errada " +
          "com certeza — nenhum grafo tem soma de graus ímpar.</p>",
          { tag: "Autoverificação", reveal: "Ver a conferência",
            hint: "<p>Lema do aperto de mãos: cada aresta é contada duas vezes.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, scene({ degrees: true }), { view: VIEW });
        }
      ),
      G.svgStep(
        "I: paralelas contam separadamente",
        "<p>São dois «círculos» que se tocam em <code>R</code>, e cada círculo é um par de arestas " +
        "<strong>paralelas</strong> — quatro arestas ao todo, não duas. Cada paralela soma 1 em cada " +
        "extremidade, logo <code>deg(L) = deg(M) = 2</code> e <code>deg(R) = 4</code>. Soma 8 = 2×4, " +
        "coerente com as 4 arestas. <span class='ok'>Zero</span> vértices de grau ímpar e o grafo é " +
        "conexo ⇒ <strong>euleriano</strong>, portanto semi-euleriano.</p>" +
        "<p>Um ciclo que serve de prova: <code>L → R → M → R → L</code>, usando as paralelas em ordens " +
        "diferentes na ida e na volta.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, scene({ notes: degNotes(I_IDS) }), {
            view: VIEW, focus: true,
            active: ["i-r"], marked: ["i-l", "i-m"],
            activeEdges: ["i1", "i2", "i3", "i4"],
          });
        }
      ),
      G.svgStep(
        "II: o vértice do topo não é o centro do leque",
        "<p>Na folha da prova esta peça traz <strong>dois</strong> pontos cheios quase colados no alto, e " +
        "fundi-los num só é o erro clássico daqui — por isso o palco os desenha afastados. O de cima, " +
        "<code>t</code>, não encosta no leque: recebe apenas os dois arcos externos, grau 2. O de baixo, " +
        "<code>s</code>, é o centro do leque e manda 4 arestas para o miolo: grau 4. Cada vértice do miolo " +
        "sobe para <code>s</code> e desce para <code>b</code>: grau 2. E <code>b</code> recebe as 4 descidas " +
        "mais os 2 arcos externos: grau 6.</p>" +
        "<p>Soma 2 + 4 + 4×2 + 6 = 20 = 2×10, conferindo com as 10 arestas. De novo " +
        "<span class='ok'>zero</span> ímpares e conexo ⇒ euleriano ⇒ semi-euleriano.</p>" +
        G.choice("Os dois arcos externos de II saem de qual dos dois vértices do alto?", [
          { text: "De <code>t</code>, o ponto mais alto — que por isso fica com grau 2", ok: true,
            why: "<p>Os arcos descem do ponto mais alto pela borda e vão até <code>b</code>, sem tocar o " +
              "leque. <code>t</code> não tem nenhum outro traço: seu único vizinho é <code>b</code>, " +
              "alcançado duas vezes.</p>" },
          { text: "De <code>s</code>, o centro do leque — que ficaria com grau 6",
            why: "<p>É a leitura que funde os dois pontos num só. Ela dá <code>n = 6</code> em vez de 7 e " +
              "graus 6 e 6 nos polos. Aqui o veredito não muda (continua tudo par), mas a contagem " +
              "apresentada fica errada — e numa figura vizinha o mesmo descuido inverte a resposta.</p>" },
          { text: "De um dos vértices do miolo",
            why: "<p>Os arcos passam por fora, longe do miolo. Cada vértice do miolo tem exatamente dois " +
              "traços: um para cima, até <code>s</code>, e um para baixo, até <code>b</code>.</p>" },
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, scene({ notes: degNotes(II_IDS) }), {
            view: VIEW, focus: true,
            active: ["ii-t", "ii-s"], marked: ["ii-b", "ii-1", "ii-2", "ii-3", "ii-4"],
            activeEdges: ["ii-tb1", "ii-tb2"],
          });
        }
      ),
      G.svgStep(
        "III: dois ímpares — trajeto aberto, e só ele",
        "<p><code>a</code> é a ponta solta do desenho: uma única aresta, <code>deg(a) = 1</code>. Do outro " +
        "lado, <code>b</code> e <code>d</code> estão ligados por <strong>duas</strong> arestas paralelas, o " +
        "que leva <code>deg(b)</code> a 4 e <code>deg(d)</code> a 3. Graus: " +
        "<code>1, 4, 2, 3, 2</code> — soma 12 = 2×6, conferindo com as 6 arestas.</p>" +
        "<p>Exatamente <span class='accent'>dois</span> ímpares (<code>a</code> e <code>d</code>) e o grafo " +
        "é conexo ⇒ semi-euleriano, mas <strong>não</strong> euleriano: não existe ciclo, só trajeto aberto.</p>" +
        G.ask(
          "Onde esse trajeto tem de começar e terminar — e por quê?",
          "<p>Nas duas pontas ímpares: começa em <code>a</code> e termina em <code>d</code> (ou o inverso). " +
          "Um vértice de grau ímpar não pode ser intermediário, porque ali as arestas seriam consumidas aos " +
          "pares. Um trajeto que serve: <code>a → e → b → c → d → b → d</code>, gastando as duas paralelas " +
          "<code>b–d</code> em momentos diferentes.</p>",
          { tag: "Preveja", reveal: "Conferir",
            hint: "<p>Quem tem grau ímpar não consegue ser «entra e sai» todas as vezes.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, scene({ notes: degNotes(III_IDS) }), {
            view: VIEW, focus: true,
            active: ["iii-a", "iii-d"], marked: ["iii-b", "iii-c", "iii-e"],
            activeEdges: ["iii-bd1", "iii-bd2"],
          });
        }
      ),
      G.svgStep(
        "IV: K4 tem quatro ímpares",
        "<p>O quadrado com as duas diagonais (uma delas desenhada como arco por fora) é " +
        "<code>K<sub>4</sub></code>: cada vértice vê os outros três, logo todos têm grau 3. Soma 12 = 2×6, " +
        "conferindo com as 6 arestas — mas são <span class='no'>quatro</span> vértices ímpares, e o " +
        "critério só admite 0 ou 2. <code>K<sub>4</sub></code> <strong>não</strong> é semi-euleriano.</p>" +
        G.ask(
          "<code>K₄</code> é conexo, regular e simétrico. Por que nada disso ajuda?",
          "<p>Porque o critério não olha simetria nem regularidade: olha a <em>paridade</em> dos graus. " +
          "Ser 3-regular é exatamente o problema — 3 é ímpar, e com 4 vértices isso dá 4 pontas possíveis " +
          "para um trajeto que só pode ter 2. Vale a regra geral: <code>K<sub>n</sub></code> é euleriano " +
          "quando <code>n</code> é ímpar (grau <code>n−1</code> par) e nem semi-euleriano quando " +
          "<code>n ≥ 4</code> é par.</p>",
          { tag: "Justifique", reveal: "Conferir" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, scene({ notes: degNotes(IV_IDS) }), {
            view: VIEW, focus: true,
            active: IV_IDS,
            activeEdges: ["iv-wz", "iv-xy"],
          });
        }
      ),
      G.domStep(
        "Armadilhas típicas desta questão",
        "<p>Os quatro erros abaixo aparecem mais do que erro de conta — e três deles são de leitura da " +
        "figura, não de teoria.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Onde a questão derruba",
            html:
              "<ol>" +
              "<li><strong>Tratar euleriano e semi-euleriano como exclusivos.</strong> Pela convenção do " +
              "curso, 0 ímpares responde <em>sim</em>. Quem exige «exatamente 2» erra I e II.</li>" +
              "<li><strong>Contar multiaresta como uma só.</strong> Duas paralelas somam 2 no grau de cada " +
              "ponta. Sem isso, I vira 2,2,2 e III perde os graus 4 e 3.</li>" +
              "<li><strong>Fundir dois pontos cheios que estão colados.</strong> É o topo de II: são dois " +
              "vértices, não um. O mesmo vale para duas curvas tangentes num vértice — em III, " +
              "<code>b</code> tem quatro traços, mesmo que dois deles saiam quase juntos.</li>" +
              "<li><strong>Esquecer a conexidade.</strong> A paridade é necessária, não suficiente: um " +
              "grafo em duas partes com todos os graus pares não tem trajeto euleriano.</li>" +
              "</ol>",
          });
          EX.Content.table(host, {
            headers: ["Grafo", "n, m", "Graus", "Ímpares", "Semi-euleriano?"],
            rows: [
              ["I", "3, 4", "2, 2, 4", "0", { html: "<span class='ok'>sim</span> (é euleriano)" }],
              ["II", "7, 10", "2, 4, 2, 2, 2, 2, 6", "0", { html: "<span class='ok'>sim</span> (é euleriano)" }],
              ["III", "5, 6", "1, 4, 2, 3, 2", "2", { html: "<span class='ok'>sim</span> (trajeto aberto)" }],
              ["IV", "4, 6", "3, 3, 3, 3", "4", { html: "<span class='no'>não</span>" }],
            ],
            activeRow: 3,
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Os quatro grafos são conexos, então tudo se decide na contagem de vértices de grau ímpar.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html:
              "<p><strong>I, II e III são semi-eulerianos; IV não é.</strong></p>" +
              "<p>I (graus 2, 2, 4) e II (graus 2, 4, 2, 2, 2, 2, 6) não têm nenhum vértice de grau ímpar: " +
              "são <em>eulerianos</em> e, portanto, semi-eulerianos.<br>" +
              "III (graus 1, 4, 2, 3, 2) tem exatamente dois ímpares, <code>a</code> e <code>d</code>: " +
              "existe trajeto euleriano aberto de <code>a</code> a <code>d</code>, mas não ciclo.<br>" +
              "IV é <code>K<sub>4</sub></code>, com os quatro vértices de grau 3: quatro ímpares, mais do " +
              "que os 2 permitidos.</p>",
          });
          G.checklist(host, [
            { text: "convenção do curso declarada: semi-euleriano = existe trajeto, e todo euleriano entra", cls: "ok" },
            { text: "soma dos graus conferida contra 2|E| nas quatro figuras", cls: "ok" },
            { text: "paralelas de I e III contadas uma a uma", cls: "ok" },
            { text: "os dois pontos colados do topo de II lidos como dois vértices", cls: "ok" },
            { text: "conexidade citada junto com a paridade em cada veredito", cls: "ok" },
            { text: "em III, as pontas do trajeto nomeadas (a e d), não só o número 2", cls: "ok" },
            { text: "Fleury não era pedido: nenhum trajeto precisava ser exibido", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html:
              "<ul>" +
              "<li>Some os graus e confira contra <code>2|E|</code> antes de julgar: um grau errado troca a resposta.</li>" +
              "<li>Só o <em>número</em> de ímpares importa — 0 ou 2 passa, qualquer outro reprova.</li>" +
              "<li>Diga sempre «conexo e …»: a banca corta ponto de quem cita só a paridade.</li>" +
              "<li>Com 2 ímpares, aponte que o trajeto começa num deles e termina no outro — é a justificativa completa.</li>" +
              "<li><code>K<sub>n</sub></code>: euleriano para <code>n</code> ímpar; para <code>n</code> par e ≥ 4, nem semi-euleriano.</li>" +
              "</ul>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-02-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 1 · 2022/2",
    title: "Quais grafos são semi-eulerianos",
    type: "computacional",
    tags: ["gr-euler", "gr-semi-eulerian"],
    hubDesc: "Critério 0 ou 2 ímpares aplicado a quatro figuras com multiarestas.",
    statement:
      "<p>Determine quais dos seguintes grafos são semi-eurelianos, justificando sua resposta.</p>" +
      "<p>Quatro grafos não dirigidos I–IV, alguns com multiarestas. Grafia do enunciado: «semi-eurelianos». Leitura da figura:</p>" +
      "<ul>" +
      "<li><strong>I</strong> — dois círculos que se tocam num vértice comum: três vértices <code>L</code>, <code>M</code>, <code>R</code>, com duas arestas paralelas <code>L–R</code> e duas arestas paralelas <code>M–R</code>. n = 3, m = 4.</li>" +
      "<li><strong>II</strong> — sete vértices: no alto, dois pontos quase colados; o de cima (<code>t</code>) liga-se ao vértice de baixo (<code>b</code>) pelos dois arcos externos que contornam a figura; o de baixo dele (<code>s</code>) manda quatro arestas para quatro vértices do miolo, e cada um desses desce para <code>b</code>. n = 7, m = 10.</li>" +
      "<li><strong>III</strong> — espiral com cinco vértices sobre a linha média: <code>a–e</code>, <code>e–b</code>, <code>b–c</code>, <code>c–d</code> e ainda duas arestas paralelas <code>b–d</code>. <code>a</code> é a ponta solta. n = 5, m = 6.</li>" +
      "<li><strong>IV</strong> — quadrado com as duas diagonais, uma delas desenhada como arco por fora: é <code>K₄</code>. n = 4, m = 6.</li>" +
      "</ul>" +
      "<p>Convenção do curso: semi-euleriano = existe trajeto euleriano; todo euleriano é semi-euleriano.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-02-q4",
      label: "1ª avaliação 2022/2 · Q4",
      exam: "p1-22-02",
      item: "q4",
    },
    answers: {
      semiEulerian: { I: true, II: true, III: true, IV: false },
      degrees: { I: [2, 2, 4], II: [2, 4, 2, 2, 2, 2, 6], III: [1, 4, 2, 3, 2], IV: [3, 3, 3, 3] },
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
