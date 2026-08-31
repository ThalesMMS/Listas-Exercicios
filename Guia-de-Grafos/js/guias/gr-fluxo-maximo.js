/*
 * gr-fluxo-maximo.js — Fluxo máximo: rede viável, residual, Ford-Fulkerson, max-flow/min-cut.
 * Recorte R6: aumentantes quaisquer; sem fila de hops nem blocking flow (R11).
 *
 * Didática (R16): procurar o caminho aumentante e aplicá-lo são passos
 * separados — é entre os dois que mora a ideia da aresta reversa. O passo do
 * corte usa focusNodes/focusEdges para deixar acesos só a fonte e os arcos
 * do corte que saem dela.
 *
 * Tooltips por ESTADO: o rótulo de uma aresta muda de significado quando o
 * fluxo muda. Reaproveitar a mesma lista de títulos em todos os passos faz o
 * tooltip descrever um passo que não é o da tela — por isso `withFlow` recebe
 * a tabela de títulos daquele estado, e a residual monta os seus.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var POS = [
    {
      id: "S", x: 140, y: 210, role: "source",
      title: "S — fonte: produz o fluxo e não tem arco de entrada, então conservação não se aplica a ela.",
    },
    {
      id: "A", x: 360, y: 110,
      title: "A — vértice interno: tudo que entra precisa sair. É aqui que a reversa B→A cancela fluxo já enviado.",
    },
    {
      id: "B", x: 360, y: 310,
      title: "B — vértice interno: também sujeito à conservação entra = sai.",
    },
    {
      id: "T", x: 580, y: 210, role: "sink",
      title: "T — sumidouro: absorve o fluxo. O valor do fluxo é o total que chega aqui.",
    },
  ];

  /* Títulos do estado f = 0: o rótulo f/c ainda não conta nenhuma história. */
  var T0 = {
    SA: "S→A: 0/2 — nada enviado ainda; a folga da ida é c − f = 2 e não há volta residual.",
    SB: "S→B: 0/2 — folga 2. Junto com S→A limita o valor do fluxo a no máximo 4.",
    AB: "A→B: 0/2 — arco do meio; é o que o primeiro aumentante vai saturar.",
    AT: "A→T: 0/2 — uma das duas entradas de T.",
    BT: "B→T: 0/2 — a outra entrada de T.",
  };

  /* Títulos depois do primeiro aumentante (valor 2): três arcos saturados. */
  var T2 = {
    SA: "S→A: 2/2 — saturado. Na residual sobra só a volta A→S, que aponta para dentro de S.",
    SB: "S→B: 0/2 — intocado; é a única folga que ainda sai de S.",
    AB: "A→B: 2/2 — saturado. A ida some da residual e nasce a volta B→A, de valor 2.",
    AT: "A→T: 0/2 — intocado; folga 2 esperando um caminho que chegue em A.",
    BT: "B→T: 2/2 — saturado pelo caminho S–A–B–T.",
  };

  /* Títulos do fluxo máximo (valor 4): AB voltou a zero, o corte é {S}. */
  var T4 = {
    SA: "S→A: 2/2 — saturado, e um dos dois arcos do corte mínimo {S}.",
    SB: "S→B: 2/2 — saturado, o outro arco do corte mínimo {S}.",
    AB: "A→B: 0/2 — o segundo aumentante devolveu as 2 unidades que estavam presas aqui.",
    AT: "A→T: 2/2 — saturado; as 2 unidades que entram em A saem por aqui.",
    BT: "B→T: 2/2 — saturado; as 2 unidades que entram em B saem por aqui.",
  };

  function caps(titles) {
    return [
      { from: "S", to: "A", capacity: 2, flow: 0, id: "SA", title: titles.SA },
      { from: "S", to: "B", capacity: 2, flow: 0, id: "SB", title: titles.SB },
      { from: "A", to: "B", capacity: 2, flow: 0, id: "AB", title: titles.AB },
      { from: "A", to: "T", capacity: 2, flow: 0, id: "AT", title: titles.AT },
      { from: "B", to: "T", capacity: 2, flow: 0, id: "BT", title: titles.BT },
    ];
  }

  function withFlow(map, titles) {
    return caps(titles || T0).map(function (e) {
      var c = G.clone(e);
      if (map[e.id] != null) c.flow = map[e.id];
      return c;
    });
  }

  var F0 = withFlow({ SA: 0, SB: 0, AB: 0, AT: 0, BT: 0 }, T0);
  var F2 = withFlow({ SA: 2, SB: 0, AB: 2, AT: 0, BT: 2 }, T2);
  var F4 = withFlow({ SA: 2, SB: 2, AB: 0, AT: 2, BT: 2 }, T4);

  /*
   * G.residualEdges devolve os arcos certos, mas descarta o `title` da aresta
   * original — e é exatamente no passo residual que o número precisa de
   * legenda ("2 aqui não é fluxo, é folga"). Reconstruímos o tooltip a partir
   * do arco residual, então ele fala sempre do estado desenhado.
   */
  function residualOf(edges) {
    return G.residualEdges(edges).map(function (e) {
      var c = G.clone(e);
      var back = String(c.id).slice(-4) === "-bwd";
      c.title = back
        ? c.from + "→" + c.to + ": volta residual " + c.label +
          " — fluxo já enviado por " + c.to + "→" + c.from + " e que dá para cancelar."
        : c.from + "→" + c.to + ": ida residual " + c.label +
          " = c − f — ainda cabe esse tanto de fluxo novo em " + c.from + "→" + c.to + ".";
      return c;
    });
  }

  // Legenda da rede residual: sem ela, ida e volta são só duas setas de cores
  // diferentes. Guardada por typeof porque o helper mora na infraestrutura.
  function residualLegend(svg) {
    if (typeof G.svgLegend !== "function") return;
    G.svgLegend(svg, [
      { kind: "residual-fwd", label: "ida: folga c − f (ainda cabe fluxo)" },
      { kind: "residual-bwd", label: "volta: f já enviado (dá para cancelar)" },
    ], { corner: "bottom-left" });
  }

  var FIXTURE = {
    vertices: ["S", "A", "B", "T"],
    source: "S",
    sink: "T",
    internals: ["A", "B"],
    capacities: [
      { from: "S", to: "A", capacity: 2 },
      { from: "S", to: "B", capacity: 2 },
      { from: "A", to: "B", capacity: 2 },
      { from: "A", to: "T", capacity: 2 },
      { from: "B", to: "T", capacity: 2 },
    ],
    maxFlow: 4,
    finalFlow: [
      { from: "S", to: "A", capacity: 2, flow: 2 },
      { from: "S", to: "B", capacity: 2, flow: 2 },
      { from: "A", to: "B", capacity: 2, flow: 0 },
      { from: "A", to: "T", capacity: 2, flow: 2 },
      { from: "B", to: "T", capacity: 2, flow: 2 },
    ],
    minCutS: ["S"],
    minCutCapacity: 4,
    augmentations: [
      { path: ["S", "A", "B", "T"], delta: 2, valueAfter: 2 },
      { path: ["S", "B", "A", "T"], delta: 2, valueAfter: 4, usesReverse: true },
    ],
  };

  function build() {
    return [
      G.svgStep(
        "Rede: fonte, sumidouro e capacidades",
        "<p>Uma rede de fluxo é um dirigido com capacidades c(e) ≥ 0 e dois vértices distintos: " +
          "a <span class='ok'>fonte S</span> e o <span class='no'>sumidouro T</span>. " +
          "Na convenção usada aqui (e na maioria dos enunciados) S não tem arco de entrada e T não tem arco de saída, " +
          "e então o valor do fluxo é simplesmente o total que sai de S. " +
          "No caso geral, o valor é o <em>saldo</em>: o que sai de S menos o que entra em S.</p>" +
          "<p>Cada arco vale 2 e cada rótulo é <code>f/c</code>: fluxo atual sobre capacidade. Com f = 0 em toda parte, " +
          "o desenho mostra o fluxo nulo — viável, e de valor 0.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: POS, edges: F0 }, { view: VIEW, directed: true });
        }
      ),
      G.domStep(
        "Fluxo viável: capacidade e conservação",
        "<p>f é viável se 0 ≤ f(e) ≤ c(e) em todo arco e, em cada vértice interno, " +
          "entrada = saída. O fluxo nulo respeita as duas regras. O objetivo é o maior valor viável s–t.</p>" +
          "<p>A regra de capacidade quase nunca é esquecida — ela está escrita no rótulo. " +
          "A de conservação é a que escapa, porque exige somar arcos de dois lugares diferentes do desenho.</p>" +
          G.ask(
            "Este f respeita capacidade: f(SA)=2, f(SB)=0, f(AB)=2, f(AT)=1, f(BT)=1. Ele é <em>viável</em>?",
            "<p><b>Não.</b> Em <code>A</code> entram 2 (por SA) e saem 3 (2 por AB e 1 por AT): conservação quebrada. " +
              "Em <code>B</code> o erro é simétrico — entram 2 por AB e sai só 1 por BT. " +
              "Nenhum arco passa da capacidade, e mesmo assim isso não é fluxo.</p>",
            {
              tag: "Confira antes de abrir",
              hint: "<p>Some entrada e saída em <code>A</code>, e depois em <code>B</code>, um vértice de cada vez. " +
                "S e T não entram na conta.</p>",
            }
          ),
        function (host) {
          G.flowTable(host, F0, { title: "Fluxo nulo: f = 0 em todo arco" });
          EX.Content.definition(host, {
            term: "Capacidade",
            html: "Nada atravessa além de c(e), e o fluxo não é negativo.",
          });
          EX.Content.definition(host, {
            term: "Conservação",
            html: "Em A e em B, o que entra sai. S e T estão isentos: S produz, T absorve.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "As duas regras valem sempre",
            html:
              "Toda linha do trace tem de continuar satisfazendo as duas. Um aumento que respeita " +
              "capacidade mas quebra conservação não é fluxo — é rascunho.",
          });
        }
      ),
      G.svgStep(
        "Rede residual mede a folga",
        "<p>Para cada arco (u,v) com fluxo f e capacidade c, a residual tem ida com c−f (se &gt; 0) " +
          "e <span class='accent'>volta</span> com f (se &gt; 0). Com f = 0 a residual coincide com a rede: " +
          "só idas de capacidade 2. A volta só aparece depois de enviar fluxo.</p>" +
          "<p>Os números aqui não são fluxo: são <em>quanto ainda dá para mexer</em> em cada direção. " +
          "É por isso que a residual, e não a rede original, é onde se procura caminho.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: POS, edges: residualOf(F0) }, {
            view: VIEW, directed: true,
          });
          residualLegend(svg);
        }
      ),
      G.domStep(
        "Ford-Fulkerson: pré-condições e invariante",
        "<p>O método envia fluxo ao longo de caminhos aumentantes na residual. " +
          "As <span class='accent'>pré-condições</span> e o <span class='accent'>invariante</span> " +
          "fixam o que pode ser aumentado. Não escolhemos o caminho por uma regra extra " +
          "(isso ficaria para outros métodos).</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "Pré-condições",
            html:
              "Rede com capacidades c(e) ≥ 0, fonte e sumidouro distintos. Começamos com fluxo viável " +
              "(aqui, zero). Cada aumento usa um caminho S ↝ T na residual.",
          });
          EX.Content.definition(host, {
            term: "Invariante",
            html:
              "O fluxo corrente é viável. Cada aumentação soma o gargalo δ &gt; 0 ao valor e preserva capacidade e conservação.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Parada, e por que ela basta",
            html:
              "Quando a residual não tem caminho S ↝ T, o fluxo é máximo — e a prova sai de graça. " +
              "Seja R o conjunto alcançável desde S na residual: todo arco que sai de R está saturado " +
              "(senão sobraria ida) e todo arco que entra em R está com fluxo 0 (senão sobraria volta). " +
              "Logo o valor do fluxo é exatamente a capacidade do corte (R, V∖R), e nenhum fluxo pode passar disso.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Término depende da aritmética, o teorema não",
            html:
              "Com capacidades <b>inteiras ou racionais</b> o método sempre para: cada aumento soma pelo menos " +
              "uma unidade fixa ao valor, que é limitado pela capacidade de qualquer corte. " +
              "Com capacidades <b>irracionais</b>, Ford-Fulkerson pode não terminar e o valor pode convergir " +
              "para menos que o máximo. O teorema max-flow/min-cut, esse, vale para capacidades reais quaisquer.",
          });
          G.legend(host, [
            { kind: "residual-fwd", label: "residual de ida: c − f" },
            { kind: "residual-bwd", label: "residual de volta: f (cancelamento)" },
            { color: "var(--yellow)", label: "arco do caminho aumentante do passo" },
            { kind: "cut", label: "arco que atravessa o corte" },
          ], { title: "Cores usadas nos próximos passos" });
        }
      ),
      G.svgStep(
        "Primeiro aumentante S–A–B–T",
        "<p>Um caminho na residual é S→A→B→T. O gargalo é min(2,2,2)=2. Empurramos δ=2: " +
          "SA, AB e BT saturam. O valor vira 2. A escolha deste caminho <em>entope</em> o meio; " +
          "ainda não é máximo — a residual vai expor uma volta em A←B.</p>" +
          "<p>δ é o mínimo da folga ao longo do caminho: nenhum arco pode receber mais que isso sem violar capacidade. " +
          "Empurrar menos que δ também seria viável, mas desperdiça a iteração.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: POS, edges: F2 }, {
            view: VIEW, directed: true,
            activeEdges: [["S", "A"], ["A", "B"], ["B", "T"]],
            active: ["A", "B"],
          });
        }
      ),
      G.svgStep(
        "A residual agora tem a aresta reversa",
        "<p>AB está saturado, então some a ida e nasce B→A com residual 2. " +
          "SA e BT também só têm volta. Sobram S→B e A→T com folga 2.</p>" +
          "<p>A volta não é um arco novo da rede: é a permissão de <span class='accent'>desfazer</span> " +
          "até 2 unidades que já passaram por AB. Ainda não usamos nada disso — este passo só monta o mapa.</p>" +
          G.choice(
            "Neste mapa, quais arcos <em>saem</em> de S?",
            [
              {
                text: "só <code>S→B</code>, com 2",
                ok: true,
                why: "<p>SA está saturado (f = c = 2): a ida vale c − f = 0 e some. O que resta dele é a volta " +
                  "<code>A→S</code>, que aponta para <em>dentro</em> de S e não serve para começar caminho. " +
                  "Sobra <code>S→B</code>, ainda em 0/2, com folga 2.</p>",
              },
              {
                text: "<code>S→A</code> e <code>S→B</code>, ambos com 2 — a capacidade é 2 nos dois",
                why: "<p>Esse é o erro de ler <b>c</b> onde a residual pede <b>c − f</b>. SA já carrega 2 de fluxo, " +
                  "então sua folga é 0 e o arco simplesmente não existe na residual.</p>",
              },
              {
                text: "nenhum: S→A saturou e A→S aponta para dentro",
                why: "<p>Meia verdade. <code>A→S</code> de fato entra em S e não ajuda, mas <code>S→B</code> continua " +
                  "vazio e oferece folga 2 — parar aqui declararia máximo um fluxo de valor 2.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: POS, edges: residualOf(F2) }, {
            view: VIEW, directed: true,
            active: ["B"], highlight: ["A"],
          });
          residualLegend(svg);
        }
      ),
      G.svgStep(
        "Procurar S ↝ T neste mapa",
        "<p>Andando só por arcos residuais positivos: de S sai apenas S→B (folga 2). De B sai a volta " +
          "B→A (2). De A sai A→T (folga 2). Chegamos em T, então <span class='ok'>existe</span> caminho aumentante " +
          "e o fluxo 2 ainda não é máximo.</p>" +
          "<p>O gargalo é min(2, 2, 2) = 2. Nenhum arco da rede original vai de B para A — quem autoriza o desvio é a residual. " +
          "Note que o caminho na residual não precisa ser um caminho da rede: ele é um caminho no <em>mapa de mexidas</em>.</p>",
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: POS, edges: residualOf(F2) }, {
            view: VIEW, directed: true,
            activeEdges: ["SB-fwd", "AB-bwd", "AT-fwd"],
            active: ["B", "A"],
          });
          residualLegend(svg);
        }
      ),
      G.svgStep(
        "Aplicar δ = 2: a volta cancela AB",
        "<p>Somamos δ nas idas SB e AT; <em>subtraímos</em> δ em AB, porque ali percorremos a reversa. " +
          "AB volta a 0 e o valor do fluxo vai a 4.</p>" +
          "<p>Conservação continua de pé: em A entram 2 por SA e saem 2 por AT; em B entram 2 por SB e saem 2 por BT. " +
          "Cancelar não produz fluxo negativo — só realoca as 2 unidades que estavam presas no meio.</p>" +
          G.changed([
            "f(SB): 0 → 2 (ida, soma δ)",
            "f(AT): 0 → 2 (ida, soma δ)",
            "f(AB): 2 → 0 (volta, <em>subtrai</em> δ)",
            "valor do fluxo: 2 → 4",
          ]),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: POS, edges: F4 }, {
            view: VIEW, directed: true,
            marked: ["S", "A", "B", "T"],
            activeEdges: [["S", "B"], ["A", "T"]],
          });
        }
      ),
      G.domStep(
        "Sem aumentante: o fluxo é 4",
        "<p>Na residual final, S só tem voltas: SA e SB estão saturados, então nenhuma ida sai da fonte. " +
          "Não há caminho S ↝ T. Pelo critério de parada, o valor 4 é máximo. " +
          "A coluna <code>residual</code> da tabela é a folga c − f de cada arco e deve bater com os rótulos f/c do desenho.</p>",
        function (host) {
          G.flowTable(host, F4, { title: "Fluxo final (valor 4)" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Valor",
            html: "Sai de S: 2+2 = 4. Chega em T: 2+2 = 4. Os dois lados conferem o mesmo número.",
          });
        }
      ),
      G.svgStep(
        "Máximo fluxo = corte mínimo",
        "<p>Na residual final, o conjunto alcançável a partir de S é só {S}. O corte s–t correspondente " +
          "são os arcos que saem de {S}: SA e SB, capacidade 2+2 = 4. Todo fluxo s–t atravessa o corte, " +
          "logo o valor não pode exceder 4. Como já temos fluxo 4, o corte é mínimo.</p>" +
          "<p>Tudo que está fora de {S} aparece escurecido: A, B e T caem no outro lado do corte, " +
          "e nem A nem B entram no certificado, mesmo com fluxo passando por eles. Acesos ficam " +
          "apenas S e os dois arcos tracejados que saem dele, SA e SB.</p>" +
          G.choice(
            "Nesta rede, três conjuntos do lado de S têm capacidade 4. Qual deles é o certificado que o critério de parada devolve?",
            [
              {
                text: "<code>{S}</code>",
                ok: true,
                why: "<p>É o conjunto alcançável desde S na residual final — e é sempre esse que o método entrega. " +
                  "Por construção seus arcos de saída estão saturados e os de entrada zerados, então capacidade = valor.</p>",
              },
              {
                text: "<code>{S, A, B}</code>",
                why: "<p>Também é corte mínimo: AT + BT = 2 + 2 = 4. <b>Corte mínimo não é único</b> — o que " +
                  "o algoritmo devolve é o alcançável, e A e B não são alcançáveis desde S aqui.</p>",
              },
              {
                text: "<code>{S, A}</code>",
                why: "<p>Sai SB (2), AB (2) e AT (2): capacidade 6. É um corte s–t legítimo e portanto um limite " +
                  "superior válido, mas frouxo — não certifica nada.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.drawFlow(svg, { nodes: POS, edges: F4 }, {
            view: VIEW, directed: true,
            cut: { nodes: ["S"] },
            marked: ["S"],
            // o conjunto alcançável na residual final é só {S}: o foco é
            // explícito para não acender A e B, e focusEdges mantém os dois
            // arcos do corte visíveis apesar de terem a ponta de fora.
            focusNodes: ["S"],
            focusEdges: ["SA", "SB"],
          });
        }
      ),
      G.domStep(
        "Armadilha: residual sem aresta reversa",
        "<p>Se a residual omitisse B→A após o primeiro aumentante, o algoritmo pararia com valor 2. " +
          "Isso contradiz o corte {S} de capacidade 4: 2 não pode ser máximo. " +
          "A reversa não é um arco da rede original; é a permissão de cancelar fluxo já enviado.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Corte S-lado", "Arcos para fora", "Capacidade"],
            rows: [
              ["{S}", "SA, SB", 4],
              ["{S, A}", "SB, AB, AT", 6],
              ["{S, B}", "SA, BT", 4],
              ["{S, A, B}", "AT, BT", 4],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Sem reversa a resposta fica errada",
            html:
              "Todo corte listado tem capacidade ≥ 4, então nenhum fluxo de valor 2 pode ser máximo. " +
              "Quem esquece a volta na residual entrega 2 e não percebe a contradição.",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Outras armadilhas de prova",
            html:
              "<b>Conservação:</b> um fluxo com 3 saindo de A e 2 entrando é inviável, mesmo com f ≤ c. " +
              "<b>Ordem dos caminhos:</b> o <em>valor</em> final nunca depende da ordem — o máximo é único. " +
              "O que muda é o número de iterações e qual fluxo ótimo aparece (começar por S–A–T também dá 4, em 2 iterações). " +
              "<b>Corte:</b> conte só os arcos que <em>saem</em> do lado de S; os que voltam não entram na capacidade. " +
              "<b>Unicidade:</b> o valor máximo é único, mas o fluxo ótimo e o corte mínimo podem não ser — " +
              "esta rede tem três cortes de capacidade 4.",
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Ford-Fulkerson aumenta enquanto a residual liga S a T. No fim, o conjunto alcançável " +
          "desde S define um corte cuja capacidade iguala o valor do fluxo. Essa igualdade é o " +
          "certificado: não precisamos enumerar todos os fluxos viáveis.</p>",
        function (host) {
          G.flowTable(host, F4, { title: "Fluxo máximo (valor 4)" });
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              { text: "residual montada: ida c − f, volta f — a volta nunca pode faltar", cls: "ok" },
              { text: "caminho S ↝ T só com arcos residuais positivos", cls: "ok" },
              { text: "δ = menor folga do caminho; soma nas idas, subtrai nas voltas", cls: "ok" },
              { text: "cada estado ainda viável: f ≤ c em todo arco, entra = sai em A e em B", cls: "ok" },
              { text: "parou porque a residual não liga S a T — não porque \"pareceu cheio\"", cls: "ok" },
              { text: "corte dos alcançáveis desde S: capacidade 4 = valor 4", cls: "ok" },
            ], { title: "Checklist do trace" });
          }
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "Residual com ida c−f e volta f; sem caminho aumentante, max-flow = min-cut.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-fluxo-maximo",
    num: "11",
    subject: "Grafos",
    section: "Caminhos mínimos e fluxos",
    title: "Fluxo máximo",
    type: "conceitual",
    tags: ["fluxo", "residual", "ford-fulkerson", "corte", "aumentante"],
    hubDesc: "Rede viável, residual com reversa, Ford-Fulkerson e o certificado max-flow/min-cut.",
    statement:
      "Entenda fluxo viável (capacidade e conservação), como a rede residual expõe folga e cancelamento, " +
      "e por que Ford-Fulkerson termina com valor igual à capacidade do corte mínimo.",
    provenance: {
      kind: "conceito",
      sourceId: "aula-fluxo-maximo-ford-fulkerson",
      label: "Fluxo máximo — residual, Ford-Fulkerson e corte mínimo",
      exam: null,
      item: null,
    },
    fixture: FIXTURE,
    parts: [{ label: "Guia", build: build }],
  });
})();
