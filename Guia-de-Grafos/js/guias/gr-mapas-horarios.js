/*
 * gr-mapas-horarios.js — Como o grafo é construído: dual de um mapa e
 * grafo de conflito de horários. Não substitui gr-planaridade nem gr-coloracao.
 *
 * R16: o mapa começa SEM cor (colorir é o outro guia), as arestas do dual e do
 * conflito são reveladas uma regra por vez com focus no par em discussão, e
 * cada vértice/aresta carrega title dizendo de onde veio.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var DUAL_POS = {
    A: [470, 110],
    B: [650, 110],
    C: [470, 300],
    D: [650, 300],
  };
  // 2-coloração do dual: A e D de um lado, B e C do outro.
  var DUAL_COLOR = { A: 0, B: 1, C: 1, D: 0 };
  var DUAL_IDS = ["A", "B", "C", "D"];
  var DUAL_EDGES = [
    { from: "A", to: "B", id: "AB" },
    { from: "A", to: "C", id: "AC" },
    { from: "B", to: "D", id: "BD" },
    { from: "C", to: "D", id: "CD" },
  ];

  var SLOT1 = ["Mat", "Geo", "His", "Bio"];
  var SLOT2 = ["Por", "Ing", "Fis", "Qui"];
  var SIDE = {};
  SLOT1.forEach(function (id) { SIDE[id] = 0; });
  SLOT2.forEach(function (id) { SIDE[id] = 1; });

  var CONF_POS = {};
  SLOT1.forEach(function (id, i) { CONF_POS[id] = [160, 80 + i * 80]; });
  SLOT2.forEach(function (id, i) { CONF_POS[id] = [600, 80 + i * 80]; });
  var CONF_IDS = SLOT1.concat(SLOT2);

  /*
   * Cada aresta guarda o aluno que a gerou. As quatro primeiras saem da tabela
   * exibida no passo das matrículas (alunos 1, 4, 7 e 15); as demais vêm do
   * restante da lista de matrículas.
   */
  var CONF_EDGES = [
    { from: "Mat", to: "Por", aluno: "1" },
    { from: "Geo", to: "Por", aluno: "4" },
    { from: "Geo", to: "Ing", aluno: "7" },
    { from: "Mat", to: "Ing", aluno: "15" },
    { from: "Mat", to: "Qui", aluno: "18" },
    { from: "His", to: "Ing", aluno: "21" },
    { from: "His", to: "Fis", aluno: "24" },
    { from: "Bio", to: "Por", aluno: "27" },
    { from: "Bio", to: "Ing", aluno: "30" },
  ];
  var FROM_TABLE = ["Mat|Por", "Geo|Por", "Geo|Ing", "Mat|Ing"];

  var LONG = {
    Mat: "Matemática", Geo: "Geografia", His: "História", Bio: "Biologia",
    Por: "Português", Ing: "Inglês", Fis: "Física", Qui: "Química",
  };

  var SOFT = ["var(--accent-soft)", "var(--green-soft)"];

  /* Helpers opcionais do kit: se não estiverem carregados, degradam para
   * markup autoral equivalente — o passo entrega a mesma informação. */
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

  function legendSvg(svg, items) {
    if (typeof G.legendSvg === "function") G.legendSvg(svg, items, { corner: "bottom-left" });
  }

  function checklist(host, title, items) {
    if (typeof G.checklist === "function") {
      G.checklist(host, items.map(function (t) { return { text: t, cls: "ok" }; }), { title: title });
      return;
    }
    var html = "<ul>";
    items.forEach(function (t) { html += "<li>" + EX.util.escapeHtml(t) + "</li>"; });
    EX.Content.callout(host, { kind: "tip", title: title, html: html + "</ul>" });
  }

  // Legenda de canto: svg.label centraliza, então deslocamos meia largura.
  function caption(svg, x, y, text) {
    var str = String(text);
    if (!svg.label) {
      return svg.text(x, y, str, { size: 13, weight: 700, color: "var(--ink-dim)", anchor: "start" });
    }
    var w = str.length * 8.1 + 10;
    return svg.label(x + w / 2, y, str, { size: 13, weight: 700, color: "var(--ink-dim)" });
  }

  var REGIONS = [
    { id: "A", x: 40, y: 50, w: 140, h: 140 },
    { id: "B", x: 180, y: 50, w: 140, h: 140 },
    { id: "C", x: 40, y: 190, w: 140, h: 140 },
    { id: "D", x: 180, y: 190, w: 140, h: 140 },
  ];

  /*
   * O mapa NASCE sem cor: colorir é o assunto do outro guia. Só o passo que
   * fecha a dualidade passa `colors`, e aí as regiões recebem exatamente as
   * duas cores do dual — é isso que torna literal "colorir G* é colorir o mapa".
   */
  function drawMap(svg, opts) {
    opts = opts || {};
    REGIONS.forEach(function (r) {
      var show = !opts.shownRegions || opts.shownRegions.indexOf(r.id) >= 0;
      if (!show) return;
      var tone = opts.colors ? opts.colors[r.id] : null;
      var painted = tone != null;
      var rect = svg.rect(r.x, r.y, r.w, r.h, {
        fill: painted ? SOFT[tone % SOFT.length] : "var(--bg-soft)",
        stroke: painted ? G.paletteColor(tone) : "var(--border)",
        strokeWidth: opts.activeRegion === r.id ? 4 : 2,
      });
      if (svg.describe) {
        svg.describe(rect, painted
          ? "Região " + r.id + " — pintada com a cor " + tone + ", a mesma do vértice " + r.id + " em G*"
          : "Região " + r.id + " — ainda sem cor; por enquanto é só uma face do mapa");
      }
      svg.text(r.x + r.w / 2, r.y + r.h / 2, r.id, {
        size: 22, weight: 700, color: "var(--ink)",
      });
    });
    if (opts.markCorner) {
      svg.circle(180, 190, 6, { fill: "var(--red)", stroke: "var(--red)" });
      if (svg.label) {
        svg.label(245, 170, "só um canto", {
          size: 12, color: "var(--red)", haloStroke: "var(--red)",
        });
      } else {
        svg.text(210, 175, "canto", { size: 12, color: "var(--red)", anchor: "start" });
      }
    }
    caption(svg, 40, 24, opts.caption || "mapa");
  }

  function dualNodes(colored, titles) {
    titles = titles || {};
    return DUAL_IDS.map(function (id) {
      var n = { id: id, x: DUAL_POS[id][0], y: DUAL_POS[id][1] };
      if (colored) {
        n.color = DUAL_COLOR[id];
        n.note = "cor " + DUAL_COLOR[id];
      }
      n.title = titles[id] || "Vértice " + id + " = região " + id + " do mapa";
      return n;
    });
  }

  function dualEdges(titles) {
    titles = titles || {};
    return DUAL_EDGES.map(function (e) {
      return {
        from: e.from, to: e.to, id: e.id,
        title: titles[e.id] || "Aresta " + e.from + "–" + e.to + ": as regiões " + e.from +
          " e " + e.to + " dividem um trecho de fronteira",
      };
    });
  }

  function confNodes(colored, titles) {
    titles = titles || {};
    return CONF_IDS.map(function (id) {
      var n = { id: id, x: CONF_POS[id][0], y: CONF_POS[id][1] };
      if (colored) n.color = SIDE[id];
      n.title = titles[id] || LONG[id] + " — " + (colored
        ? "slot " + (SIDE[id] + 1)
        : "uma disciplina; a cor só aparece depois que o grafo estiver pronto");
      return n;
    });
  }

  function confEdges() {
    return CONF_EDGES.map(function (e) {
      return {
        from: e.from, to: e.to,
        title: "Aluno " + e.aluno + " cursa " + LONG[e.from] + " e " + LONG[e.to] +
          ": as duas não podem cair no mesmo horário",
      };
    });
  }

  function build() {
    return [
      G.svgStep(
        "O mapa ainda não é o grafo",
        "<p>Colorir um mapa é um problema de <em>regiões</em>. O modelo de grafos só começa quando cada região vira um vértice. " +
          "Este tópico é a <span class='accent'>construção</span> — a coloração em si vive em outro guia.</p>" +
          "<p>Por isso o mapa aparece cinza: pintar antes de decidir quem é vértice e quem é aresta é " +
          "resolver um problema que ainda não foi escrito.</p>",
        VIEW,
        function (svg) {
          svg.view(VIEW[0], VIEW[1]);
          drawMap(svg, {});
        }
      ),
      G.svgStep(
        "Vértice = região",
        "<p>No <span class='accent'>grafo dual</span> G* há um vértice por face/região. A, B, C e D já existem como nós; " +
          "as fronteiras ainda não viraram arestas.</p>" +
          "<p>O layout do dual fica à direita e não se move nos próximos passos: o que muda daqui em diante " +
          "são as arestas e, no fim, as cores.</p>",
        VIEW,
        function (svg) {
          svg.view(VIEW[0], VIEW[1]);
          drawMap(svg, {});
          G.drawColoring(svg, { nodes: dualNodes(false), edges: [] }, { view: VIEW });
          caption(svg, 430, 24, "dual G* (só vértices)");
        }
      ),
      G.svgStep(
        "Aresta = fronteira de comprimento positivo",
        "<p>Duas regiões são adjacentes em G* se compartilham um <span class='accent'>trecho</span> de bordo. " +
          "A região A divide um segmento vertical com B e um segmento horizontal com C: nascem as arestas A–B e A–C.</p>" +
          "<p>O restante do dual está escurecido de propósito — a regra é local, aplicada um par de regiões por vez.</p>" +
          choice(
            "Há seis duplas de regiões neste mapa. Aplicando a regra a todas, quantas arestas G* terá?",
            [
              {
                text: "<strong>3</strong>",
                why: "<p>Menos do que já dá para ver: A sozinha contribui com duas, e C–D e B–D também dividem segmento.</p>",
              },
              {
                text: "<strong>4</strong>",
                ok: true,
                why: "<p>A–B, A–C, B–D e C–D. As duas duplas restantes se encontram só num ponto — o próximo passo mostra quais.</p>",
              },
              {
                text: "<strong>6</strong> — todas as duplas se tocam",
                why: "<p>Duas delas se tocam apenas no ponto central. “Tocar” e “fazer fronteira” não são a mesma coisa, e é justamente aí que a próxima armadilha mora.</p>",
              },
            ],
            { tag: "Preveja antes de avançar" }
          ),
        VIEW,
        function (svg) {
          svg.view(VIEW[0], VIEW[1]);
          drawMap(svg, { activeRegion: "A", caption: "mapa · fronteiras de A" });
          G.drawColoring(svg, {
            nodes: dualNodes(false, {
              A: "Região A — divide fronteira com B (à direita) e com C (abaixo)",
              B: "Região B — divide com A o segmento vertical do meio",
              C: "Região C — divide com A o segmento horizontal do meio",
            }),
            edges: dualEdges(),
          }, {
            view: VIEW,
            shown: ["A|B", "A|C"],
            active: ["A"],
            highlight: ["B", "C"],
            focus: true,
          });
          caption(svg, 430, 24, "dual G* · arestas de A");
        }
      ),
      G.svgStep(
        "Armadilha: um canto não é fronteira",
        "<p>A e D só se encontram no ponto vermelho, e o mesmo vale para B e C. Ponto tem comprimento zero, " +
          "então <span class='no'>não há aresta A–D nem B–C</span>.</p>" +
          "<p>Repare no que o desenho mostra: entre os dois vértices acesos não passa linha nenhuma. " +
          "É a diferença entre &quot;encostar&quot; e &quot;fazer fronteira&quot; — e é o erro que mais estraga a contagem de χ " +
          "em mapa de estados, onde vários limites se cruzam num ponto só.</p>" +
          ask(
            "Se um canto valesse como fronteira, o que aconteceria com este dual?",
            "<p>Ele viraria o grafo completo K<sub>4</sub>: as quatro regiões seriam mutuamente adjacentes e " +
              "seriam necessárias 4 cores em vez de 2. A regra da fronteira é o que separa os dois resultados.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          svg.view(VIEW[0], VIEW[1]);
          drawMap(svg, { markCorner: true, caption: "mapa · o ponto do meio" });
          G.drawColoring(svg, {
            nodes: dualNodes(false, {
              A: "Região A — canto inferior direito toca D em um ponto só",
              D: "Região D — canto superior esquerdo toca A em um ponto só",
            }),
            edges: dualEdges(),
          }, {
            view: VIEW,
            active: ["A", "D"],
            focus: true,
          });
          caption(svg, 430, 24, "dual G* · A e D não se ligam");
        }
      ),
      G.svgStep(
        "Colorir G* é colorir o mapa",
        "<p>Fechadas as quatro fronteiras, G* é um ciclo de comprimento 4 — par, portanto bipartido: " +
          "duas cores bastam. A e D recebem a cor 0; B e C, a cor 1.</p>" +
          "<p>São duas exatamente, não “no máximo duas”: existe aresta no dual, então uma cor só não fecha.</p>" +
          "<p>As regiões do mapa foram repintadas com essas mesmas duas cores. É o mesmo objeto visto de dois " +
          "jeitos: cada vértice devolve sua cor à região que o gerou. O Teorema das quatro cores garante " +
          "χ(G*) ≤ 4 para todo mapa plano cujas regiões sejam <em>conexas</em> — um país partido em dois pedaços " +
          "separados quebra a hipótese e pode exigir mais que quatro. E o teto não é folga inútil: um anel de " +
          "cinco regiões dá um C<sub>5</sub> no dual, que por ser ciclo ímpar força χ ≥ 3, e há mapas cujo dual " +
          "contém K<sub>4</sub> e exigem as quatro cores.</p>",
        VIEW,
        function (svg) {
          svg.view(VIEW[0], VIEW[1]);
          drawMap(svg, { colors: DUAL_COLOR, caption: "mapa · 2 cores" });
          G.drawColoring(svg, {
            nodes: dualNodes(true, {
              A: "Vértice A (região A) — cor 0; não toca D, que também é cor 0",
              D: "Vértice D (região D) — cor 0; só encosta em A por um canto",
              B: "Vértice B (região B) — cor 1; vizinho de A e de D",
              C: "Vértice C (região C) — cor 1; vizinho de A e de D",
            }),
            edges: dualEdges(),
          }, {
            view: VIEW,
            marked: DUAL_IDS,
          });
          caption(svg, 430, 24, "dual G* · 2 cores");
          legendSvg(svg, [{ tone: 0, label: "cor 0" }, { tone: 1, label: "cor 1" }]);
        }
      ),
      G.domStep(
        "Horários: o vértice é a disciplina",
        "<p>Outra construção, mesmo motor de coloração. Cada disciplina vira um vértice. " +
          "Ainda não há arestas: o grafo de conflito nasce da tabela de matrículas, não do relógio.</p>" +
          "<p>Leia a tabela procurando <em>interseções</em>, não horários: é a lista de alunos de cada " +
          "disciplina que dirá quais pares nunca podem coincidir.</p>" +
          choice(
            "Das seis duplas possíveis entre as quatro disciplinas da tabela, quais <strong>não</strong> viram aresta?",
            [
              {
                text: "<code>Mat–Ing</code> e <code>Geo–Por</code>",
                why: "<p>Ao contrário: o aluno 15 está em Matemática e em Inglês, e o aluno 4 está em Geografia e em Português. As duas duplas <em>são</em> arestas.</p>",
              },
              {
                text: "<code>Mat–Geo</code> e <code>Por–Ing</code>",
                ok: true,
                why: "<p>Mat = {1, 8, 12, 15} e Geo = {4, 5, 7, 9} não têm ninguém em comum; Por = {1, 4, 11, 16} e Ing = {6, 7, 10, 15} também não. Justamente por isso essas duas duplas podem dividir horário.</p>",
              },
              {
                text: "nenhuma — as seis duplas viram aresta",
                why: "<p>Seriam 6 arestas num K<sub>4</sub>, exigindo 4 horários só para essas disciplinas. A tabela dá 4 arestas, e a ausência das outras duas é o que segura o número de slots.</p>",
              },
            ],
            { tag: "Interseque antes de avançar" }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["disciplina", "alunos"],
            rows: [
              ["Matemática", "1, 8, 12, 15"],
              ["Português", "1, 4, 11, 16"],
              ["Inglês", "6, 7, 10, 15"],
              ["Geografia", "4, 5, 7, 9"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Regra",
            html: "Vértice = disciplina. Aresta = as duas disciplinas compartilham <b>pelo menos um aluno</b>.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "A regra é de existência, não de contagem",
            html:
              "Um aluno em comum já basta; dez alunos em comum continuam valendo <b>uma</b> aresta. " +
              "O grafo de conflito é simples e não ponderado — quem soma alunos na aresta acaba " +
              "inventando um problema de peso que o enunciado não pediu.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "E um aluno também não é uma aresta",
            html:
              "A correspondência aluno → aresta só vale porque nesta tabela ninguém cursa três disciplinas. " +
              "Um aluno matriculado em <b>k</b> disciplinas gera <b>k(k−1)/2</b> arestas: as k disciplinas " +
              "viram uma clique K<sub>k</sub>, e por consequência χ ≥ k. É esse aluno de grade cheia que " +
              "sozinho estoura o número de horários.",
          });
        }
      ),
      G.svgStep(
        "Um aluno em comum, uma aresta",
        "<p>O aluno 1 cursa Matemática e Português: isso <span class='accent'>é</span> a aresta Mat–Por. " +
          "Nenhuma grade de horário foi consultada — só a interseção das duas listas de matrícula.</p>" +
          "<p>As disciplinas ainda estão sem cor: pintar agora seria adivinhar a resposta antes de o grafo existir.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: confNodes(false, {
              Mat: "Matemática — alunos 1, 8, 12, 15",
              Por: "Português — alunos 1, 4, 11, 16; o aluno 1 aparece nas duas listas",
            }),
            edges: confEdges(),
          }, {
            view: VIEW,
            shown: ["Mat|Por"],
            active: ["Mat", "Por"],
            activeEdges: ["Mat|Por"],
            focus: true,
          });
          caption(svg, 24, 22, "conflito · aluno 1");
        }
      ),
      G.svgStep(
        "A tabela inteira dá quatro arestas",
        "<p>Repetindo a regra para cada par da tabela: o aluno 4 liga Geografia a Português, o 7 liga " +
          "Geografia a Inglês e o 15 liga Matemática a Inglês. Quatro alunos, quatro arestas — e a conta só " +
          "bate um-para-um porque nenhum deles cursa três disciplinas.</p>" +
          "<p>E os pares que <em>não</em> aparecem valem tanto quanto os que aparecem: Mat∩Geo = ∅ e " +
          "Por∩Ing = ∅, então Matemática e Geografia podem dividir um mesmo horário, e Português e Inglês também. " +
          "As demais disciplinas seguem escurecidas — suas arestas vêm do resto da lista de matrículas.</p>" +
          "<p>O <span class='formula'>Δ</span> marca as duas disciplinas que <em>entram agora</em> no grafo: " +
          "Geografia e Inglês. Matemática e Português já haviam entrado pelo aluno 1, no passo anterior.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: confNodes(false, {
              Mat: "Matemática — conflita com Português (aluno 1) e Inglês (aluno 15)",
              Geo: "Geografia — conflita com Português (aluno 4) e Inglês (aluno 7)",
              Por: "Português — nenhum aluno em comum com Inglês",
              Ing: "Inglês — nenhum aluno em comum com Português",
            }),
            edges: confEdges(),
          }, {
            view: VIEW,
            shown: FROM_TABLE,
            marked: ["Mat", "Geo", "Por", "Ing"],
            activeEdges: FROM_TABLE,
            focus: true,
            delta: { nodes: ["Geo", "Ing"] },
          });
          caption(svg, 24, 22, "conflito · alunos 1, 4, 7 e 15");
        }
      ),
      G.svgStep(
        "Sem aresta dentro de um lado: dois horários bastam",
        "<p>Terminada a lista de matrículas, toda aresta liga {Mat, Geo, His, Bio} a {Por, Ing, Fis, Qui}. " +
          "Nenhuma aresta vive dentro de um lado — o grafo é <span class='accent'>bipartido</span>.</p>" +
          "<p>Bipartido dá χ ≤ 2. Como existe pelo menos uma aresta, uma cor só não serve, e aí sim χ = 2 " +
          "exatamente. Cada classe de cor é um horário: as quatro disciplinas de um lado podem ser oferecidas " +
          "simultaneamente sem prejudicar nenhum aluno. Dois slots resolvem a grade.</p>" +
          "<p>Vale a caracterização, e não só a exibição das duas partes: <span class='accent'>G é bipartido se " +
          "e somente se não contém ciclo de comprimento ímpar</span>. Foi ela que já tinha resolvido o dual do " +
          "mapa (um C<sub>4</sub>, par) e é ela que você usa quando o enunciado não entrega a bipartição pronta.</p>" +
          choice(
            "O que exatamente autoriza escrever <span class='formula'>χ = 2</span> aqui?",
            [
              {
                text: "o grafo é bipartido",
                why: "<p>Só isso dá χ ≤ 2. Um grafo sem aresta nenhuma também é bipartido, e nele χ = 1 — a bipartição sozinha não fixa o valor.</p>",
              },
              {
                text: "o grafo é bipartido <strong>e</strong> tem pelo menos uma aresta",
                ok: true,
                why: "<p>A bipartição dá o teto 2; a aresta dá o piso 2 (as duas pontas não podem repetir cor). Piso e teto coincidem, então χ = 2.</p>",
              },
              {
                text: "as duas partes têm o mesmo tamanho, 4 e 4",
                why: "<p>Tamanho de parte não entra na conta. A estrela K<sub>1,5</sub> tem partes de tamanho 1 e 5 e continua com χ = 2.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.drawColoring(svg, { nodes: confNodes(true), edges: confEdges() }, {
            view: VIEW,
            marked: CONF_IDS,
          });
          caption(svg, 24, 22, "conflito · 2 cores = 2 slots");
          legendSvg(svg, [
            { tone: 0, label: "slot 1" },
            { tone: 1, label: "slot 2" },
          ]);
        }
      ),
      G.domStep(
        "O que a construção decide",
        "<p>Mapa e horário usam coloração, mas os grafos nascem de regras diferentes. Errar a construção " +
          "(contar canto como fronteira, ou ligar disciplinas que não compartilham aluno) invalida χ — " +
          "e o algoritmo de coloração, por melhor que seja, responde certo à pergunta errada.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["aplicação", "vértice", "aresta", "objetivo"],
            rows: [
              ["mapa", "região / UF", "fronteira de comprimento > 0", "χ(G*) cores no mapa"],
              ["horário", "disciplina", "aluno em comum", "χ(G) slots"],
            ],
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Os dois erros que mudam a resposta",
            html:
              "<b>Canto virando aresta:</b> no mapa quadriculado isso transforma o C<sub>4</sub> em K<sub>4</sub> " +
              "e o χ salta de 2 para 4. " +
              "<b>Aresta sem aluno em comum:</b> no horário isso cria conflito inexistente e infla o número de slots. " +
              "Antes de colorir, releia a regra que gerou E e confira duas arestas na mão.",
          });
        }
      ),
      G.domStep(
        "Síntese: escreva a regra de V e E antes da paleta",
        "<p>Antes de colorir, escreva a regra que gera V e E. Dual e conflito são grafos construídos; " +
          "a paleta vem depois — e só faz sentido sobre um grafo cuja construção você consegue justificar.</p>",
        function (host) {
          checklist(host, "Checklist de construção", [
            "Quem é vértice? (região do mapa / disciplina)",
            "Quem é aresta? (fronteira de comprimento > 0 / pelo menos um aluno em comum)",
            "O que NÃO é aresta? (canto isolado / interseção vazia de matrículas)",
            "O grafo é simples e não ponderado? Repetir o critério não cria aresta nova.",
            "Algum aluno cursa 3 ou mais disciplinas? Então ele gera uma clique, não uma aresta, e o piso de χ sobe junto.",
            "Só então: colorir, e ler cada classe de cor como uma cor de mapa ou um horário.",
          ]);
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Mapa → dual (vértice = face, aresta = fronteira, canto não conta). Horário → conflito (vértice = disciplina, aresta = aluno compartilhado).",
          });
          G.legend(host, [
            { tone: 0, label: "cor / slot 1" },
            { tone: 1, label: "cor / slot 2" },
          ]);
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-mapas-horarios",
    num: "06",
    subject: "Grafos",
    section: "Otimização",
    title: "Mapas e horários: construir o grafo",
    type: "conceitual",
    tags: ["dual", "mapa", "horários", "conflito", "coloração"],
    hubDesc: "Como nascem o dual de um mapa e o grafo de conflito de horários, antes de qualquer coloração.",
    statement:
      "Veja como um mapa vira grafo dual e como uma tabela de matrículas vira grafo de conflito — a construção de V e E, não o algoritmo de coloração.",
    provenance: {
      kind: "conceito",
      sourceId: "mapas-horarios",
      label: "Slide 22 — dualidade; coloração de mapas e horários",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
