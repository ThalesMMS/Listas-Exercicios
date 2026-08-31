/*
 * gr-planaridade.js — Planaridade: faces, Euler, os limites 3N−6 / 2N−4,
 * K5, K3,3 e o enunciado correto de Kuratowski.
 * Não cobre mapas/horários (R12). Fonte lógica: planaridade-grafos (slides 22).
 *
 * Legibilidade/interação (R16): as faces são reveladas uma por passo com
 * focus + rótulo em pílula (svg.label), em vez de aparecerem prontas na tabela.
 *
 * Correção de layout (este bloco): o passo do K2,3 afirmava "agora dá para
 * desenhar sem cruzamento" enquanto exibia o layout bipartido padrão, em que
 * U1–W3 cruza U2–W1. O desenho contradizia a frase. Agora K2,3 sai num layout
 * de fato plano (theta), e é ele que sustenta o argumento das regiões.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var k4cross = {
    nodes: [
      { id: "A", x: 200, y: 90 },
      { id: "B", x: 560, y: 90 },
      { id: "C", x: 200, y: 330 },
      { id: "D", x: 560, y: 330 },
    ],
    edges: [
      { from: "A", to: "B", id: "ab" },
      { from: "B", to: "D", id: "bd" },
      { from: "D", to: "C", id: "dc" },
      { from: "C", to: "A", id: "ca" },
      { from: "A", to: "D", id: "ad", title: "A–D cruza B–C neste desenho — e só neste" },
      { from: "B", to: "C", id: "bc", title: "B–C cruza A–D neste desenho — e só neste" },
    ],
  };

  var k4plane = {
    nodes: [
      { id: "A", x: 380, y: 80 },
      { id: "B", x: 160, y: 330 },
      { id: "C", x: 600, y: 330 },
      { id: "D", x: 380, y: 230, title: "D foi para dentro do triângulo: as três arestas dele saem sem cruzar" },
    ],
    edges: [
      { from: "A", to: "B" }, { from: "B", to: "C" }, { from: "C", to: "A" },
      { from: "A", to: "D" }, { from: "B", to: "D" }, { from: "C", to: "D" },
    ],
  };

  var k5 = {
    nodes: (function () {
      var out = [];
      var labels = ["A", "B", "C", "D", "E"];
      var i;
      for (i = 0; i < 5; i++) {
        var ang = -Math.PI / 2 + i * (2 * Math.PI / 5);
        out.push({
          id: labels[i],
          x: Math.round(380 + 150 * Math.cos(ang)),
          y: Math.round(210 + 140 * Math.sin(ang)),
          title: "grau 4: ligado a todos os outros quatro",
        });
      }
      return out;
    })(),
    edges: (function () {
      var ring = { AB: 1, BC: 1, CD: 1, DE: 1, AE: 1 };
      var ids = ["A", "B", "C", "D", "E"];
      var e = [];
      var i, j;
      for (i = 0; i < 5; i++) {
        for (j = i + 1; j < 5; j++) {
          var id = ids[i] + ids[j];
          e.push({
            from: ids[i],
            to: ids[j],
            id: id,
            title: ring[id]
              ? "lado do pentágono: cabe no desenho sem cruzar"
              : "diagonal: precisa passar por dentro ou por fora do pentágono",
          });
        }
      }
      return e;
    })(),
  };

  /* Layout bipartido canônico: serve para RECONHECER K3,3 e contar 6/9 —
     não para discutir cruzamentos, porque aqui o desenho já cruza. */
  var k33 = {
    nodes: [
      { id: "U1", x: 180, y: 90, color: 0, title: "U1 — grau 3: vizinho de W1, W2 e W3" },
      { id: "U2", x: 180, y: 210, color: 0, title: "U2 — grau 3: vizinho de W1, W2 e W3" },
      { id: "U3", x: 180, y: 330, color: 0, title: "U3 — grau 3: vizinho de W1, W2 e W3" },
      { id: "W1", x: 580, y: 90, color: 1, title: "W1 — grau 3: vizinho de U1, U2 e U3" },
      { id: "W2", x: 580, y: 210, color: 1, title: "W2 — grau 3: vizinho de U1, U2 e U3" },
      { id: "W3", x: 580, y: 330, color: 1, title: "W3 — grau 3: vizinho de U1, U2 e U3" },
    ],
    edges: [
      { from: "U1", to: "W1", id: "u1w1", title: "aresta do ciclo U1–W1–U2–W2–U1, o menor ciclo do grafo (4 arestas)" },
      { from: "U1", to: "W2", id: "u1w2", title: "aresta do ciclo U1–W1–U2–W2–U1, o menor ciclo do grafo (4 arestas)" },
      { from: "U1", to: "W3", id: "u1w3" },
      { from: "U2", to: "W1", id: "u2w1", title: "aresta do ciclo U1–W1–U2–W2–U1, o menor ciclo do grafo (4 arestas)" },
      { from: "U2", to: "W2", id: "u2w2", title: "aresta do ciclo U1–W1–U2–W2–U1, o menor ciclo do grafo (4 arestas)" },
      { from: "U2", to: "W3", id: "u2w3" },
      { from: "U3", to: "W1", id: "u3w1" },
      { from: "U3", to: "W2", id: "u3w2" },
      { from: "U3", to: "W3", id: "u3w3" },
    ],
  };

  /*
   * K2,3 num desenho DE FATO plano (theta): os três caminhos U1–Wi–U2 ficam
   * encaixados um dentro do outro, sem nenhum cruzamento. As três regiões que
   * ele cria são o argumento inteiro do passo seguinte.
   */
  var POS23 = {
    U1: [120, 210], U2: [640, 210],
    W1: [380, 70], W2: [300, 230], W3: [460, 350],
    U3: [380, 160],
  };
  function at(id, extra) {
    var n = { id: id, x: POS23[id][0], y: POS23[id][1], color: id.charAt(0) === "U" ? 0 : 1 };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) n[k] = extra[k];
    return n;
  }
  var k23edges = [
    { from: "U1", to: "W1", id: "u1w1", title: "borda de cima da região onde U3 caiu" },
    { from: "U2", to: "W1", id: "u2w1", title: "borda de cima da região onde U3 caiu" },
    { from: "U1", to: "W2", id: "u1w2", title: "borda de baixo da região onde U3 caiu" },
    { from: "U2", to: "W2", id: "u2w2", title: "borda de baixo da região onde U3 caiu — é ela que a terceira aresta atravessa" },
    { from: "U1", to: "W3", id: "u1w3", title: "o caminho U1–W3–U2 fecha a região de baixo; W3 não toca a região de cima" },
    { from: "U2", to: "W3", id: "u2w3", title: "o caminho U1–W3–U2 fecha a região de baixo; W3 não toca a região de cima" },
  ];
  var k23plane = {
    nodes: [
      at("U1", { title: "U1 — uma das duas pontas dos três caminhos" }),
      at("U2", { title: "U2 — a outra ponta: os três caminhos U1–Wi–U2 ficam encaixados" }),
      at("W1", { title: "W1 — está na fronteira da região de cima e da externa" }),
      at("W2", { title: "W2 — está na fronteira da região de cima e da de baixo" }),
      at("W3", { title: "W3 — está na fronteira da região de baixo e da externa, nunca na de cima" }),
    ],
    edges: k23edges,
  };
  var k33plane = {
    nodes: k23plane.nodes.concat([
      at("U3", { title: "U3 — colocado na região de cima; dali só W1 e W2 estão ao alcance" }),
    ]),
    edges: k23edges.concat([
      { from: "U3", to: "W1", id: "x1", kind: "path", dashed: true, title: "W1 está na fronteira desta região: passa sem cruzar" },
      { from: "U3", to: "W2", id: "x2", kind: "path", dashed: true, title: "W2 também está na fronteira: passa sem cruzar" },
      { from: "U3", to: "W3", id: "x3", kind: "cut", dashed: true, title: "W3 está fora da região: esta aresta é obrigada a cruzar U2–W2" },
    ]),
  };

  var facesG = {
    nodes: [
      { id: "A", x: 200, y: 100 },
      { id: "B", x: 560, y: 100 },
      { id: "C", x: 560, y: 320 },
      { id: "D", x: 200, y: 320 },
    ],
    edges: [
      { from: "A", to: "B", id: "ab" },
      { from: "B", to: "C", id: "bc" },
      { from: "C", to: "D", id: "cd" },
      { from: "D", to: "A", id: "da" },
      { from: "A", to: "C", id: "ac", title: "a diagonal A–C parte o quadrilátero em duas faces" },
    ],
  };

  // Rótulo de face: pílula grampeada no viewBox (svg.label), nunca svg.text
  // solto por cima das linhas do desenho.
  function faceLabel(svg, x, y, text, on) {
    if (!svg.label) return null;
    return svg.label(x, y, text, {
      size: 14,
      mono: false,
      color: on ? "var(--ink)" : "var(--ink-dim)",
      haloStroke: on ? "var(--accent)" : "var(--border-soft)",
      haloOpacity: on ? 1 : 0.8,
    });
  }

  // Pergunta antes da revelação (G.ask vive em js/grafos/didatica.js).
  // Guardado: se o helper não estiver carregado, o passo continua válido.
  function ask(question, answer, opts) {
    return typeof G.ask === "function" ? G.ask(question, answer, opts) : "";
  }

  // Múltipla escolha com veredito por alternativa: aqui o distrator é o erro
  // clássico ("cruzou, logo não é planar" e "passou no 3N−6, logo é planar").
  function choice(question, options, opts) {
    return typeof G.choice === "function" ? G.choice(question, options, opts) : "";
  }

  function legend(svg, items) {
    if (typeof G.svgLegend === "function") G.svgLegend(svg, items, { x: 14, y: 16 });
  }

  function build() {
    return [
      G.svgStep(
        "Cruzar no papel não decide",
        "<p>G é <span class='accent'>planar</span> se existe <em>algum</em> desenho sem cruzamento — " +
          "um grafo plano. A definição fala de existência, não do desenho que você fez primeiro.</p>" +
          "<p>K<sub>4</sub> neste layout cruza AD com BC. Isso ainda não prova nada sobre K<sub>4</sub>: " +
          "prova só que <em>este</em> desenho não é plano.</p>" +
          choice(
            "O cruzamento AD × BC autoriza qual conclusão?",
            [
              {
                text: "K<sub>4</sub> não é planar",
                why: "<p>Este é o erro que a sequência inteira ataca. Um desenho ruim reprova o desenho, " +
                  "não o grafo: para condenar K<sub>4</sub> seria preciso mostrar que <em>nenhum</em> " +
                  "desenho funciona.</p>",
              },
              {
                text: "nada sobre K<sub>4</sub>; só que este desenho não é plano",
                ok: true,
                why: "<p>Exatamente. “Planar” quantifica sobre a existência de um desenho, " +
                  "e um contraexemplo de desenho não nega uma existência.</p>",
              },
              {
                text: "K<sub>4</sub> é planar, porque só há um cruzamento",
                why: "<p>A conclusão até é verdadeira, mas não por este motivo: contar cruzamentos " +
                  "de <em>um</em> desenho não decide nada. O passo seguinte prova a planaridade do " +
                  "jeito certo — exibindo um desenho limpo.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, k4cross, {
            view: VIEW,
            activeEdges: [["A", "D"], ["B", "C"]],
          });
        }
      ),
      G.svgStep(
        "Exemplo: K<sub>4</sub> redesenhado",
        "<p>Mesmo grafo, outras coordenadas: colocando D no interior do triângulo ABC, as seis arestas " +
          "passam a não se cruzar. Logo K<sub>4</sub> é planar — bastou <span class='accent'>um</span> " +
          "desenho bom.</p>" +
          "<p>Árvores, caminhos, ciclos, rodas e K<sub>2,3</sub> também são planares. " +
          "Guarde o par: um cruzamento não condena; um desenho limpo absolve.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, k4plane, { view: VIEW, marked: ["D"] });
        }
      ),
      G.svgStep(
        "A primeira face: o triângulo ABC",
        "<p>Num desenho plano, o que sobra do plano depois de tirar vértices e arestas são regiões " +
          "conexas: as <span class='accent'>faces</span>. Aqui a diagonal AC divide o quadrilátero.</p>" +
          "<p>A face f<sub>1</sub> é a região fechada pelo passeio AB, BC, CA — só ela está acesa. " +
          "Uma face não é “um triângulo qualquer do desenho”: é uma região que nenhuma aresta atravessa.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, facesG, {
            view: VIEW,
            focus: true,
            highlight: ["A", "B", "C"],
            activeEdges: ["ab", "bc", "ac"],
          });
          faceLabel(svg, 440, 175, "f1", true);
          faceLabel(svg, 320, 247, "f2", false);
          faceLabel(svg, 380, 392, "f∞", false);
        }
      ),
      G.svgStep(
        "A segunda face e a face infinita",
        "<p>Trocando o foco, f<sub>2</sub> é a região fechada por AC, CD, DA. Repare que a diagonal AC " +
          "contorna as duas faces: cada aresta separa exatamente duas regiões.</p>" +
          "<p>Falta a de fora: sempre existe uma <span class='accent'>face externa</span>, ilimitada, " +
          "contornada por AB, BC, CD, DA. Esquecê-la é o erro clássico da contagem. " +
          "Aqui F = 3, e F é invariante: outro desenho plano de G dá o mesmo número.</p>" +
          ask(
            "Antes da tabela: qual é o grau da face externa deste desenho?",
            "<p>4. O passeio que a contorna é AB, BC, CD, DA — a diagonal AC não toca a região externa. " +
              "Com 3 + 3 + 4 = 10 = 2M, e M = 5, a conta fecha.</p>",
            {
              tag: "Preveja",
              hint: "<p>Ande pela borda de fora do desenho e conte quantas arestas você pisa " +
                "antes de voltar ao ponto de partida.</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, facesG, {
            view: VIEW,
            focus: true,
            highlight: ["A", "C", "D"],
            activeEdges: ["ac", "cd", "da"],
          });
          faceLabel(svg, 440, 175, "f1", false);
          faceLabel(svg, 320, 247, "f2", true);
          faceLabel(svg, 380, 392, "f∞ (externa)", true);
        }
      ),
      G.domStep(
        "Grau de face e 2M",
        "<p>Grau de uma face = arestas no passeio fechado que a contorna. Uma <span class='accent'>ponte</span> " +
          "tem a <em>mesma</em> face dos dois lados, então o passeio dessa face passa por ela " +
          "<span class='accent'>duas vezes</span> e ela conta 2. " +
          "A soma dos graus de face vale 2M: cada aresta é margem de duas faces (ou da mesma face duas vezes).</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["face", "contorno", "grau"],
            rows: [
              ["f1 (Δ ABC)", "AB, BC, CA", "3"],
              ["f2 (Δ ADC)", "AC, CD, DA", "3"],
              ["f∞ (externa)", "AB, BC, CD, DA", "4"],
              [{ html: "<b>soma</b>" }, "", { html: "<b>10 = 2M</b>" }],
            ],
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Fórmula",
            html: "<p class='formula'>∑ deg(f) = 2M</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha da ponte",
            html:
              "Numa árvore não há região fechada: existe só a face externa, e o grau dela é 2M, " +
              "porque toda aresta é ponte e o passeio percorre cada uma nos dois sentidos. " +
              "Contar “1 por aresta” quebra a identidade.",
          });
        }
      ),
      G.domStep(
        "Euler: N − M + F = 2, e o limite que sai dela",
        "<p>Para todo grafo <span class='accent'>conexo planar</span> desenhado no plano, N − M + F = 2. " +
          "Como N e M são propriedades do grafo (não do desenho), F fica determinado — é daí que vem a " +
          "invariância do número de faces. No K<sub>4</sub> plano: N = 4, M = 6, F = 4 e 4 − 6 + 4 = 2.</p>" +
          "<p>Agora o uso que decide questão. Em grafo <em>simples</em> com N ≥ 3, toda face tem grau ≥ 3, " +
          "logo 2M = ∑ deg(f) ≥ 3F, ou seja F ≤ 2M/3. Substituindo em F = 2 − N + M: " +
          "2 ≤ N − M/3, isto é <span class='accent'>M ≤ 3N − 6</span>. " +
          "Se o grafo não tem triângulo (todo bipartido, por exemplo), toda face tem grau ≥ 4, " +
          "F ≤ M/2 e o limite aperta para <span class='accent'>M ≤ 2N − 4</span>.</p>" +
          choice(
            "Um grafo simples e conexo tem N = 6 e M = 9. O teste dá 9 ≤ 3·6 − 6 = 12. O que ficou decidido?",
            [
              {
                text: "que o grafo é planar",
                why: "<p>Este é o erro de sentido. M ≤ 3N − 6 é condição <em>necessária</em>, " +
                  "não suficiente: K<sub>3,3</sub> tem exatamente N = 6, M = 9, passa folgado no teste " +
                  "e não é planar.</p>",
              },
              {
                text: "nada: o limite só serve para reprovar",
                ok: true,
                why: "<p>Isso. Violar M ≤ 3N − 6 prova não-planaridade; respeitar não prova nada, " +
                  "e é preciso outro argumento (um desenho plano, ou o limite 2N − 4, ou Kuratowski).</p>",
              },
              {
                text: "que o grafo não é planar",
                why: "<p>Ao contrário: quem reprova é a desigualdade <em>violada</em>. " +
                  "Aqui ela foi respeitada, então o teste ficou em silêncio.</p>",
              },
            ],
            { tag: "Decida o sentido da implicação" }
          ),
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Fórmula de Euler e corolários",
            html: "<p class='formula'>N − M + F = 2</p>" +
              "<p class='formula'>M ≤ 3N − 6 &nbsp;(simples, N ≥ 3)</p>" +
              "<p class='formula'>M ≤ 2N − 4 &nbsp;(simples sem triângulo, N ≥ 3)</p>" +
              "<p>No quadrado com uma diagonal: N=4, M=5, F=3 (dois triângulos + externa) e 4−5+3=2.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Pré-condição que a prova esconde",
            html:
              "Euler vale para grafo <b>conexo</b> e <b>planar</b>, com o grafo já desenhado no plano. " +
              "Aplicá-la a um grafo desconexo dá resultado errado (com c componentes a identidade vira " +
              "N − M + F = 1 + c) — antes de usar a fórmula, verifique a conexidade. " +
              "Já os limites M ≤ 3N − 6 e M ≤ 2N − 4 seguem valendo em grafo desconexo, porque desconectar só tira arestas.",
          });
        }
      ),
      G.svgStep(
        "K<sub>5</sub> não é planar: 10 > 3N − 6",
        "<p>K<sub>5</sub> tem N = 5 e M = 10. O limite dá 3N − 6 = 9, e 10 > 9: " +
          "<span class='no'>nenhum desenho</span> de K<sub>5</sub> pode ser plano. " +
          "Isto é uma prova — não depende de tentativa de desenho.</p>" +
          "<p>A intuição bate com a conta: os cinco lados do pentágono (acesos) cabem sem cruzar, " +
          "mas sobram cinco diagonais e não há espaço para todas por dentro nem por fora. " +
          "K<sub>5</sub> é o não-planar com <span class='accent'>menos vértices</span>: " +
          "tirar um vértice devolve K<sub>4</sub>, planar.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, k5, {
            view: VIEW,
            activeEdges: ["AB", "BC", "CD", "DE", "AE"],
            marked: ["A", "B", "C", "D", "E"],
          });
        }
      ),
      G.svgStep(
        "K<sub>3,3</sub>: aqui o 3N − 6 não pega",
        "<p>K<sub>3,3</sub> tem N = 6 e M = 9, e 9 ≤ 3·6 − 6 = 12. O primeiro limite passa — " +
          "quem para por aqui conclui errado que o grafo é planar.</p>" +
          "<p>O que salva é a bipartição: sem ciclo ímpar não há triângulo, e o menor ciclo tem " +
          "4 arestas (o aceso: U1–W1–U2–W2–U1). Num desenho plano toda face teria grau ≥ 4, " +
          "logo M ≤ 2N − 4 = 8 — e M = 9 > 8. <span class='no'>Não é planar</span>, e com " +
          "9 arestas é o não-planar com <span class='accent'>menos arestas</span>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, k33, {
            view: VIEW,
            activeEdges: ["u1w1", "u2w1", "u2w2", "u1w2"],
            highlight: ["U1", "U2", "W1", "W2"],
          });
        }
      ),
      G.svgStep(
        "Por dentro: K<sub>2,3</sub> é plano e a terceira aresta de U3 não cabe",
        "<p>Tire U3 e sobra K<sub>2,3</sub>, desenhado aqui <em>sem cruzamento nenhum</em>: os três caminhos " +
          "U1–W<sub>i</sub>–U2 ficam encaixados. Ou seja, remover um vértice de K<sub>3,3</sub> já devolve " +
          "um grafo planar — a não-planaridade é uma propriedade global, e K<sub>5</sub> e K<sub>3,3</sub> " +
          "são obstáculos mínimos: todo subgrafo próprio deles é planar.</p>" +
          "<p>Agora devolva U3 (arestas tracejadas). Esse K<sub>2,3</sub> já partiu o plano em três regiões, " +
          "e cada uma tem exatamente <span class='accent'>dois</span> dos três W na fronteira. " +
          "U3 caiu na região de cima: alcança W1 e W2 de graça e a terceira aresta é obrigada a " +
          "cruzar — em vermelho.</p>" +
          ask(
            "Quais W estão na fronteira de cada região, e o que isso força?",
            "<p>Região de cima: W1 e W2 (contorno U1–W1–U2–W2). Região de baixo: W2 e W3. " +
              "Região externa: W1 e W3. Nenhuma das três tem os três W, então qualquer posição de U3 " +
              "deixa um W fora e a aresta até ele atravessa a fronteira. " +
              "Aqui U3–W3 corta U2–W2.</p>",
            {
              tag: "Preveja",
              hint: "<p>Percorra o contorno de uma região e anote só os vértices W que você pisa.</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, k33plane, {
            view: VIEW,
            active: ["U3"],
            highlight: ["W1", "W2"],
          });
          legend(svg, [
            { label: "K2,3 plano", color: "var(--ink-dim)" },
            { label: "U3 alcança", kind: "path" },
            { label: "obrigada a cruzar", kind: "cut" },
          ]);
        }
      ),
      G.svgStep(
        "Armadilha do desenho ruim — e o que Kuratowski dá em troca",
        "<p>Voltamos ao primeiro desenho. Exibir cruzamentos mostra só que <span class='no'>aquele</span> " +
          "desenho não é plano — e já vimos que este grafo tem outro desenho, sem cruzamento algum. " +
          "Para afirmar não-planar é preciso argumentar que <em>nenhum</em> desenho funciona.</p>" +
          "<p><span class='accent'>Kuratowski</span>: G é planar ⇔ G não contém subgrafo que seja uma " +
          "<em>subdivisão</em> de K<sub>5</sub> ou de K<sub>3,3</sub> (subdividir = trocar arestas por " +
          "caminhos de vértices novos de grau 2). O “subdivisão” não é detalhe: um grafo pode ser " +
          "não-planar sem ter K<sub>5</sub> nem K<sub>3,3</sub> como subgrafo literal — o de Petersen " +
          "nem sequer tem ciclo de tamanho 4, mas contém uma subdivisão de K<sub>3,3</sub>. " +
          "<span class='accent'>Wagner</span> diz o mesmo trocando subdivisão por <em>menor</em> " +
          "(apagar e contrair arestas).</p>",
        VIEW,
        function (svg) {
          G.draw(svg, k4cross, { view: VIEW, active: ["A", "D", "B", "C"] });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Planaridade é existência de desenho, não qualidade do primeiro esboço. " +
          "Na prova, o caminho curto é contagem: Euler dá os limites, e quem os viola está condenado.</p>",
        function (host) {
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              { text: "planar = existe grafo plano; um desenho cruzado não é prova de nada", cls: "ok" },
              { text: "contei a face externa: F inclui sempre a região ilimitada", cls: "ok" },
              { text: "∑ deg(f) = 2M, com ponte contando 2", cls: "ok" },
              { text: "usei N − M + F = 2 só com o grafo conexo (senão é 1 + c)", cls: "ok" },
              { text: "M > 3N − 6 reprova; M ≤ 3N − 6 não aprova", cls: "ok" },
              { text: "grafo sem triângulo (bipartido): o limite é 2N − 4", cls: "ok" },
              { text: "para condenar sem contagem, achei uma subdivisão de K5 ou K3,3", cls: "ok" },
            ], { title: "Checklist antes de responder" });
          }
          EX.Content.callout(host, {
            kind: "tip",
            title: "Os números que fecham o assunto",
            html:
              "<ul>" +
              "<li>K<sub>5</sub>: N=5, M=10, 3N−6=9 → 10 > 9, não planar. Menor não-planar em vértices.</li>" +
              "<li>K<sub>3,3</sub>: N=6, M=9, 3N−6=12 (silêncio), 2N−4=8 → 9 > 8, não planar. Menor em arestas.</li>" +
              "<li>K<sub>4</sub>: N=4, M=6, F=4 e 4−6+4=2. K<sub>2,3</sub>: N=5, M=6, F=3. Ambos planares.</li>" +
              "</ul>",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Os erros que derrubam a questão",
            html:
              "<ul>" +
              "<li>Concluir “não é planar” porque o seu desenho cruzou.</li>" +
              "<li>Contar faces esquecendo a externa — F vem sempre com o +1 de fora.</li>" +
              "<li>Usar Euler sem checar que o grafo é conexo.</li>" +
              "<li>Ler M ≤ 3N − 6 como certificado de planaridade (K<sub>3,3</sub> passa nele).</li>" +
              "<li>Procurar K<sub>5</sub>/K<sub>3,3</sub> como subgrafo literal e esquecer a subdivisão.</li>" +
              "<li>Dizer que K<sub>5</sub> é o menor não-planar “em tudo”: em número de arestas quem ganha é K<sub>3,3</sub> (9 &lt; 10).</li>" +
              "</ul>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-planaridade",
    num: "07",
    subject: "Grafos",
    section: "Planaridade",
    title: "Planaridade e Euler",
    type: "conceitual",
    tags: ["planaridade", "faces", "K5", "K3,3", "Euler"],
    hubDesc: "Faces, os obstáculos K5 e K3,3, e a fórmula de Euler — só a teoria.",
    statement: "Entenda o que torna um grafo planar, como contar faces e por que K5 e K3,3 são os obstáculos mínimos.",
    provenance: {
      kind: "conceito",
      sourceId: "planaridade-grafos",
      label: "Planaridade em grafos",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
