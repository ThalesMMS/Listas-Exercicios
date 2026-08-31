/*
 * gp-p3-22-02-q4.js — Dual do mapa do Brasil: χ = 4 e hipótese cartográfica.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /* Recorte didático do dual: GO e o C5 MT–TO–BA–MG–MS. Não é o dual completo. */
  var NODES = [
    {
      id: "GO", x: 380, y: 210,
      title: "GO — no recorte faz fronteira com MT, TO, BA, MG e MS (o centro da roda); " +
        "no mapa completo ainda faz fronteira com o DF, que por sua vez também toca MG",
    },
    { id: "MT", x: 220, y: 120, title: "MT — vizinho de GO, de TO e de MS no recorte" },
    { id: "TO", x: 380, y: 70, title: "TO — vizinho de GO, de MT e de BA no recorte" },
    { id: "BA", x: 540, y: 140, title: "BA — vizinho de GO, de TO e de MG no recorte" },
    { id: "MG", x: 540, y: 300, title: "MG — vizinho de GO, de BA e de MS no recorte" },
    { id: "MS", x: 240, y: 310, title: "MS — vizinho de GO, de MG e de MT no recorte" },
  ];
  var SPOKES = [
    { from: "GO", to: "MT", title: "fronteira GO–MT" },
    { from: "GO", to: "TO", title: "fronteira GO–TO" },
    { from: "GO", to: "BA", title: "fronteira GO–BA" },
    { from: "GO", to: "MG", title: "fronteira GO–MG" },
    { from: "GO", to: "MS", title: "fronteira GO–MS" },
  ];
  var RIM = [
    { from: "MT", to: "TO", title: "fronteira MT–TO (aresta da borda)" },
    { from: "TO", to: "BA", title: "fronteira TO–BA (aresta da borda)" },
    { from: "BA", to: "MG", title: "fronteira BA–MG (aresta da borda)" },
    { from: "MG", to: "MS", title: "fronteira MG–MS (aresta da borda)" },
    { from: "MS", to: "MT", title: "fronteira MS–MT (fecha o ciclo de 5)" },
  ];
  var EDGES = SPOKES.concat(RIM);
  var RIM_PAIRS = [["MT", "TO"], ["TO", "BA"], ["BA", "MG"], ["MG", "MS"], ["MS", "MT"]];
  var RING = ["MT", "TO", "BA", "MG", "MS"];

  /* Caixa de destaque em passo svg: mesmas classes de EX.Content.callout. */
  function box(kind, title, html) {
    return (
      '<div class="ex-callout ' + kind + '">' +
      '<div class="ex-callout-title">' + title + "</div>" +
      '<div class="ex-callout-body">' + html + "</div></div>"
    );
  }

  /* Pinta e anota sem mexer nas coordenadas: layout estável entre passos. */
  function paint(colors, notes) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      if (colors && colors[n.id] != null) c.color = colors[n.id];
      if (notes && notes[n.id] != null) c.note = notes[n.id];
      return c;
    });
  }

  /* Marca em vermelho a aresta cujos extremos receberam a mesma cor. */
  function conflict(pair) {
    return EDGES.map(function (e) {
      var c = G.clone(e);
      if (pair && ((e.from === pair[0] && e.to === pair[1]) || (e.from === pair[1] && e.to === pair[0]))) {
        c.color = "var(--red)";
        c.dashed = true;
        c.title = "conflito: " + e.from + " e " + e.to + " ficaram com a mesma cor";
      }
      return c;
    });
  }

  function drawDual(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: paint(opts.colors, opts.notes), edges: opts.edges || EDGES }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      dim: opts.dim || [],
      focus: !!opts.focus,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { corner: "top-left" });
  }

  function build() {
    return [
      G.domStep(
        "Traduzir o mapa: cada estado vira vértice",
        "<p>“Colorir o mapa” não é problema de geometria: o que importa é <em>quem faz " +
          "fronteira com quem</em>. O grafo dual G* guarda exatamente isso e joga fora o resto " +
          "(forma, área, distância).</p>" +
          "<p>Colorir o mapa com k cores ⇔ colorir os vértices de G* com k cores sem que dois " +
          "vizinhos repitam. A pergunta do enunciado vira: quanto vale χ(G*)?</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["No mapa", "Em G*"],
            rows: [
              ["região (estado / DF)", "vértice"],
              ["fronteira de comprimento > 0", "aresta"],
              ["mera quina (só um ponto em comum)", "não é aresta"],
              ["mapa desenhado no plano", "G* é planar"],
            ],
            activeRow: 3,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Por que “comprimento > 0”",
            html: "Duas regiões que se tocam só num ponto podem receber a mesma cor sem " +
              "confundir o leitor do mapa — por isso a quina não vira aresta.",
          });
        }
      ),
      G.domStep(
        "Hipótese cartográfica do corpus",
        "<p>O mapa impresso na prova <span class='accent'>não rotula</span> os estados. A " +
          "identificação usada aqui vem da cartografia padrão correspondente ao desenho — não " +
          "inventamos nomes que o bitmap não traz.</p>" +
          "<p>Isso é seguro porque o argumento não depende de nenhuma fronteira duvidosa: as " +
          "cinco fronteiras da borda e as cinco de GO são todas incontroversas. Se o DF for " +
          "omitido como região distinta, o argumento continua idêntico.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Hipótese cartográfica",
            html: "Estados identificados pela cartografia padrão correspondente ao desenho, não " +
              "por rótulos do PDF (não há rótulos). O gabarito não pinta os 27 vértices: o " +
              "enunciado pede o número mínimo via dual, não uma 4-coloração nomeada.",
          });
        }
      ),
      G.svgStep(
        "O recorte que basta: GO e a borda MT–TO–BA–MG–MS",
        "<p>Não é preciso montar os 27 vértices. Para uma <strong>cota inferior</strong> basta " +
          "exibir um subgrafo que já obrigue muitas cores — e o subgrafo herda as arestas, então " +
          "o que vale nele vale no dual inteiro.</p>" +
          "<p>Goiás faz fronteira com MT, TO, BA, MG e MS, e esses cinco formam um anel fechado " +
          "entre si. O resultado é uma <em>roda</em>: GO no centro, esses cinco na borda.</p>" +
          "<p>Goiás ainda faz fronteira com o DF, deixado de fora deste recorte de propósito. " +
          "O DF <strong>não</strong> é enclave de Goiás: ele também toca MG, então no dual tem grau 2, " +
          "não 1. De todo modo, acrescentar vértices e arestas só pode <em>aumentar</em> a exigência " +
          "de cores, nunca diminuí-la — a cota obtida no recorte continua valendo no dual inteiro.</p>",
        VIEW,
        function (svg) {
          drawDual(svg, {
            active: ["GO"],
            marked: RING,
            legend: [
              { label: "centro da roda", color: "var(--yellow)" },
              { label: "borda", color: "var(--green)" },
            ],
          });
        }
      ),
      G.domStep(
        "Cota superior: χ(G*) ≤ 4",
        "<p>O dual de um mapa desenhado no plano é planar. Pelo <strong>teorema das quatro " +
          "cores</strong>, todo grafo planar admite 4-coloração própria. Logo χ(G*) ≤ 4 sem " +
          "precisar exibir a coloração.</p>" +
          "<p>Metade da resposta está pronta. Falta a metade que a maioria esquece: mostrar que " +
          "3 cores <em>não</em> bastam.</p>" +
          G.choice(
            "O teorema das quatro cores, sozinho, já responde “4”?",
            [
              {
                text: "Não: ele só garante χ ≤ 4",
                ok: true,
                why: "<p>É uma cota <em>superior</em>. Para fechar em 4 é preciso exibir um " +
                  "subgrafo que impeça 3 cores.</p>",
              },
              {
                text: "Sim: todo mapa planar exige 4 cores",
                why: "<p>Confunde suficiente com necessário. Um mapa em faixas paralelas é " +
                  "bipartido e se colore com 2 cores, e continua planar.</p>",
              },
              {
                text: "Sim, porque o Brasil tem 27 regiões",
                why: "<p>O número de regiões não fixa χ: um mapa com 27 regiões em fila tem " +
                  "χ = 2, e K<sub>4</sub>, com só 4, já tem χ = 4.</p>",
              },
            ],
            { tag: "Decida antes de abrir" }
          ),
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "χ ≤ 4",
            html: "G* planar ⇒ χ(G*) ≤ 4 pelo teorema das quatro cores.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha de prova",
            html: "Responder “4, pelo teorema das quatro cores” vale pouco: o teorema só dá " +
              "χ ≤ 4. Sem uma cota inferior, a resposta poderia ser 1, 2 ou 3.",
          });
        }
      ),
      G.svgStep(
        "A borda é um ciclo ímpar — e ímpar não aceita 2 cores",
        "<p>MT – TO – BA – MG – MS – MT é um ciclo de comprimento <strong>5</strong>. Tentando " +
          "alternar duas cores ao longo dele, a volta não fecha: MT azul, TO verde, BA azul, " +
          "MG verde, MS azul — e MS faz fronteira com MT, ambos azuis.</p>" +
          box(
            "danger",
            "Por que sempre falha",
            "Num ciclo, alternar 2 cores força cores iguais a distância par. Com comprimento " +
              "ímpar, o primeiro e o último vértice ficam a distância par pelo caminho e " +
              "adjacentes pela aresta que fecha o ciclo. Ciclo ímpar ⇒ χ ≥ 3, sempre."
          ),
        VIEW,
        function (svg) {
          drawDual(svg, {
            focus: true,
            edges: conflict(["MS", "MT"]),
            colors: { MT: 0, TO: 1, BA: 0, MG: 1, MS: 0 },
            notes: { MT: "cor 1", TO: "cor 2", BA: "cor 1", MG: "cor 2", MS: "cor 1 ✗" },
            marked: RING,
            dim: ["GO"],
            activeEdges: RIM_PAIRS,
            legend: [
              { label: "borda (ciclo de 5)", color: "var(--green)" },
              { label: "conflito de cor", color: "var(--red)" },
            ],
          });
        }
      ),
      G.svgStep(
        "Com 3 cores a borda fecha",
        "<p>Basta gastar uma terceira cor em um vértice do anel: MT 1, TO 2, BA 1, MG 2, " +
          "MS <strong>3</strong>. Agora nenhuma aresta da borda tem extremos iguais.</p>" +
          "<p>Ou seja: a borda sozinha exige exatamente 3 cores — nem menos, nem mais.</p>" +
          G.ask(
            "Isso já prova que o mapa precisa de 4 cores?",
            "<p>Ainda não. Prova que precisa de <strong>pelo menos 3</strong>. A quarta só " +
              "aparece quando entra o vértice que toca os cinco.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawDual(svg, {
            focus: true,
            colors: { MT: 0, TO: 1, BA: 0, MG: 1, MS: 2 },
            notes: { MT: "cor 1", TO: "cor 2", BA: "cor 1", MG: "cor 2", MS: "cor 3" },
            marked: RING,
            dim: ["GO"],
            activeEdges: RIM_PAIRS,
            legend: [
              { label: "borda 3-colorida", color: "var(--green)" },
              { label: "GO fora deste passo", color: "var(--ink-dim)" },
            ],
          });
        }
      ),
      G.svgStep(
        "GO toca as cinco: a quarta cor é obrigatória",
        "<p>Devolvendo GO ao desenho: os cinco raios ligam GO a <em>todos</em> os vértices da " +
          "borda. Como a borda já consome três cores distintas, nenhuma delas está livre para " +
          "GO — ele precisa de uma quarta.</p>" +
          "<p>E não adianta repintar a borda: por ser ciclo ímpar, ela nunca consegue usar " +
          "menos de 3 cores. A conclusão vale para <strong>qualquer</strong> coloração, " +
          "não só para esta. Portanto χ(G*) ≥ 4.</p>" +
          G.choice(
            "Se a borda em volta de GO fosse um ciclo de comprimento <strong>4</strong>, " +
              "quantas cores a roda exigiria?",
            [
              {
                text: "3",
                ok: true,
                why: "<p>Ciclo par é bipartido: 2 cores na borda, mais 1 para o centro. O que " +
                  "força a quarta cor é a <em>paridade</em> da borda, não o grau de GO.</p>",
              },
              {
                text: "4, porque GO continua tocando todo mundo",
                why: "<p>Tocar todo mundo só obriga a usar uma cor a mais do que a borda " +
                  "consome. Com borda par ela consome 2, e o total fica em 3.</p>",
              },
              {
                text: "5, uma por vértice",
                why: "<p>Vértices não adjacentes podem repetir cor — a borda alterna entre " +
                  "duas, e χ nunca é “um por vértice”.</p>",
              },
            ],
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          drawDual(svg, {
            focus: true,
            colors: { MT: 0, TO: 1, BA: 0, MG: 1, MS: 2 },
            notes: { GO: "precisa de cor 4", MT: "1", TO: "2", BA: "1", MG: "2", MS: "3" },
            active: ["GO"],
            marked: RING,
            activeEdges: [["GO", "MT"], ["GO", "TO"], ["GO", "BA"], ["GO", "MG"], ["GO", "MS"]],
            legend: [
              { label: "vértice sem cor livre", color: "var(--yellow)" },
              { label: "borda já 3-colorida", color: "var(--green)" },
            ],
          });
        }
      ),
      G.svgStep(
        "As duas cotas se encontram: χ = 4",
        "<p>χ ≥ 4 pela roda de borda ímpar; χ ≤ 4 pelo teorema das quatro cores. As duas cotas " +
          "coincidem, então χ(G*) = <span class='accent'>4</span> — e a coloração abaixo " +
          "testemunha que 4 realmente bastam neste recorte.</p>",
        VIEW,
        function (svg) {
          drawDual(svg, {
            colors: { GO: 3, MT: 0, TO: 1, BA: 0, MG: 1, MS: 2 },
            notes: { GO: "cor 4" },
            active: ["GO"],
            legend: [
              { label: "cor 1", color: G.paletteColor(0) },
              { label: "cor 2", color: G.paletteColor(1) },
              { label: "cor 3", color: G.paletteColor(2) },
              { label: "cor 4", color: G.paletteColor(3) },
            ],
          });
        }
      ),
      G.domStep(
        "Escopo: por que seis vértices bastam de justificativa",
        "<p>Uma cota inferior é sempre <em>local</em>: exibir um subgrafo que exige 4 cores " +
          "prova que o grafo inteiro exige 4. Uma cota superior é sempre <em>global</em>, e " +
          "quem a fornece é o teorema das quatro cores. Juntas fecham a resposta sem pintar " +
          "os 27 vértices.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Afirmação", "De onde vem", "Alcance"],
            rows: [
              ["χ(G*) ≤ 4", "teorema das quatro cores (G* é planar)", "grafo inteiro"],
              ["χ(G*) ≥ 3", "borda MT–TO–BA–MG–MS é ciclo ímpar", "subgrafo"],
              ["χ(G*) ≥ 4", "GO adjacente aos cinco da borda", "subgrafo"],
              ["χ(G*) = 4", "as duas cotas se encontram", "grafo inteiro"],
            ],
            activeRow: 3,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha de prova",
            html: "Duas respostas erradas frequentes: “27 cores, uma por estado” (nada obriga " +
              "cores distintas entre não vizinhos) e “3 cores, porque dá para alternar” " +
              "(a roda de borda ímpar impede).",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>O recorte GO + C<sub>5</sub> basta para a cota inferior; o teorema das quatro cores " +
          "dá a superior. Não atribuímos cor a cada um dos 27 vértices: isso não está no enunciado.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Número mínimo de cores: <strong>χ = 4</strong> (dual planar + roda de borda " +
              "ímpar em GO, sob a hipótese cartográfica do corpus).",
          });
          G.checklist(host, [
            { text: "montar o dual: região → vértice, fronteira → aresta", cls: "ok" },
            { text: "cota superior: planar ⇒ χ ≤ 4", cls: "ok" },
            { text: "cota inferior: exibir subgrafo que force 4", cls: "ok" },
            { text: "declarar a hipótese cartográfica (mapa sem rótulos)", cls: "ok" },
          ], { title: "Como reconhecer na prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "Pergunta de coloração de mapa = duas cotas. A superior é sempre o teorema " +
              "das quatro cores; a inferior é sempre um subgrafo pequeno — triângulo (χ ≥ 3), " +
              "ciclo ímpar (χ ≥ 3) ou <strong>roda de borda ímpar</strong> (χ ≥ 4).",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-22-02-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 3 · 2022/2",
    title: "Dual do mapa do Brasil (χ = 4)",
    type: "conceitual",
    tags: ["dualidade", "coloração", "quatro cores", "número cromático"],
    hubDesc: "Montar o dual, documentar a hipótese cartográfica e obter χ = 4.",
    statement:
      "<p>Qual o número mínimo de cores necessário para colorir o mapa do Brasil " +
      "(considerando-se que estados vizinhos tenham cores diferentes)? " +
      "Justifique sua resposta utilizando um grafo dual " +
      "(OBS: resposta sem justificativa será desconsiderada).</p>" +
      "<p>A figura da prova é o mapa político do Brasil em traço, <strong>sem nomes de estados</strong>.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-22-02-q4",
      label: "3ª avaliação 2022/2 · Q4",
      exam: "p3-22-02",
      item: "q4",
    },
    answers: { chi: 4, cartographicHypothesis: true },
    parts: [{ label: "Resolução", build: build }],
  });
})();
