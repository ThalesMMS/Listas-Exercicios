/*
 * gr-edmonds-karp-dinic.js — Especializações de Ford-Fulkerson: EK e Dinic.
 * ID estável: gr-edmonds-karp-dinic.
 *
 * Não reimplementa FF básico (R6 gr-fluxo-maximo): a mesma rede mostra
 * como a escolha do aumentante muda o número de iterações.
 *
 * Didática (R16): o pingue-pongue é mostrado nas DUAS metades (ida longa e
 * volta pela reversa), o certificado do corte ganha passo próprio e Dinic
 * separa "montar os níveis" de "empurrar o fluxo de bloqueio".
 *
 * Os títulos de aresta são por ESTADO: o mesmo arco a→b significa uma coisa
 * com f = 0 e outra depois de saturado. Reaproveitar uma lista única de
 * tooltips faria o balão descrever um passo que não é o da tela.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var NODE_TITLE = {
    s: "s — fonte. Os dois arcos que saem dela somam 8: nenhum fluxo pode passar disso.",
    a: "a — interno. Recebe até 4 e pode escoar por a→t (4) ou pelo arco estreito a→b (1).",
    b: "b — interno. O arco a→b, de capacidade 1, é o gargalo que cria o pingue-pongue.",
    t: "t — sumidouro. Recebe por a→t e b→t, 4 de cada.",
  };

  var nodes = [
    { id: "s", x: 110, y: 210, role: "source", title: NODE_TITLE.s },
    { id: "a", x: 300, y: 90, title: NODE_TITLE.a },
    { id: "b", x: 300, y: 330, title: NODE_TITLE.b },
    { id: "t", x: 620, y: 210, role: "sink", title: NODE_TITLE.t },
  ];

  /* Rede intocada (f = 0): o rótulo ainda é só capacidade. */
  var T0 = {
    sa: "s→a: 0/4 — metade do corte da fonte; folga 4.",
    sb: "s→b: 0/4 — a outra metade do corte da fonte; folga 4.",
    ab: "a→b: 0/1 — o arco estreito. Basta uma unidade para saturá-lo e criar a volta b→a.",
    at: "a→t: 0/4 — junto com s→a fecha o caminho curto s-a-t.",
    bt: "b→t: 0/4 — junto com s→b fecha o caminho curto s-b-t.",
  };

  /* Depois de um aumentante longo (valor 1): só a→b está cheio. */
  var T1 = {
    sa: "s→a: 1/4 — ainda sobram 3 de folga; o gargalo não foi aqui.",
    sb: "s→b: 0/4 — intocado, folga 4.",
    ab: "a→b: 1/1 — saturado com uma única unidade. É ele que fixou Δ = 1.",
    at: "a→t: 0/4 — intocado; é por aqui que o próximo aumentante vai escoar.",
    bt: "b→t: 1/4 — recebeu a unidade que atravessou o arco estreito.",
  };

  /* Depois de s-a-t com Δ = 4: metade do trabalho de EK feita. */
  var THALF = {
    sa: "s→a: 4/4 — saturado pelo primeiro BFS; some da residual de ida.",
    sb: "s→b: 0/4 — intocado; é o começo do próximo caminho mais curto.",
    ab: "a→b: 0/1 — continua vazio; nenhum caminho curto passou por ele.",
    at: "a→t: 4/4 — saturado pelo primeiro BFS.",
    bt: "b→t: 0/4 — intocado.",
  };

  /* Fluxo máximo (valor 8): os dois arcos da fonte cheios. */
  var T8 = {
    sa: "s→a: 4/4 — saturado, e um dos dois arcos do corte mínimo {s}.",
    sb: "s→b: 4/4 — saturado, o outro arco do corte mínimo {s}.",
    ab: "a→b: 0/1 — o arco estreito nunca precisou ser usado para chegar a 8.",
    at: "a→t: 4/4 — saturado.",
    bt: "b→t: 4/4 — saturado.",
  };

  function edgesWith(flow, titles) {
    flow = flow || {};
    var T = titles || T0;
    return [
      { from: "s", to: "a", id: "sa", capacity: 4, flow: flow.sa || 0, title: T.sa },
      { from: "s", to: "b", id: "sb", capacity: 4, flow: flow.sb || 0, title: T.sb },
      { from: "a", to: "b", id: "ab", capacity: 1, flow: flow.ab || 0, title: T.ab },
      { from: "a", to: "t", id: "at", capacity: 4, flow: flow.at || 0, title: T.at },
      { from: "b", to: "t", id: "bt", capacity: 4, flow: flow.bt || 0, title: T.bt },
    ];
  }

  /*
   * G.residualEdges monta os arcos certos mas descarta o `title` do original —
   * e é justamente no passo residual que o número precisa de legenda ("1 aqui
   * não é capacidade, é folga"). Remontamos o tooltip a partir do arco
   * residual, então ele sempre fala do estado desenhado.
   */
  function residualOf(edges) {
    return G.residualEdges(edges).map(function (e) {
      var c = G.clone(e);
      var back = String(c.id).slice(-4) === "-bwd";
      c.title = back
        ? c.from + "→" + c.to + ": volta residual " + c.label + " — é fluxo já enviado por " +
          c.to + "→" + c.from + " e que dá para cancelar."
        : c.from + "→" + c.to + ": ida residual " + c.label + " = c − f — ainda cabe esse tanto em " +
          c.from + "→" + c.to + ".";
      return c;
    });
  }

  function drawNet(svg, flow, opts) {
    opts = opts || {};
    var edges = opts.edges || edgesWith(flow, opts.titles);
    if (opts.residual) edges = residualOf(edges);
    G.drawFlow(svg, { nodes: opts.nodes || nodes, edges: edges }, {
      view: VIEW,
      directed: true,
      active: opts.active,
      highlight: opts.highlight,
      marked: opts.marked,
      activeEdges: opts.activeEdges,
      cut: opts.cut,
      focus: opts.focus,
      focusNodes: opts.focusNodes,
      focusEdges: opts.focusEdges,
      dim: opts.dim,
    });
  }

  function residualLegend(svg) {
    if (typeof G.svgLegend !== "function") return;
    G.svgLegend(svg, [
      { kind: "residual-fwd", label: "ida: folga c − f" },
      { kind: "residual-bwd", label: "volta: f já enviado" },
    ], { corner: "bottom-left" });
  }

  function build() {
    return [
      G.svgStep(
        "A mesma rede, três decisões",
        "<p>Ford-Fulkerson (guia <code>gr-fluxo-maximo</code>) é um <span class='accent'>método</span>: enquanto existir caminho aumentante na residual, empurre o gargalo Δ. Ele não diz <em>qual</em> caminho escolher.</p>" +
          "<p>Nesta rede o fluxo máximo é 8 — o corte {s} tem capacidade 4+4. Se o método sempre pega <code>s→a→b→t</code> (Δ=1) e depois o reverso <code>s→b→a→t</code>, faz <span class='no'>8 iterações</span> — uma por unidade de fluxo. Com capacidades 1000 no lugar de 4 (e o arco estreito ainda em 1), seriam 2000.</p>" +
          "<p>EK e Dinic são a <em>mesma</em> ideia com uma regra de escolha em cima. Este guia compara as três na rede acima.</p>",
        VIEW,
        function (svg) {
          drawNet(svg, {}, { active: ["s"] });
        }
      ),
      G.svgStep(
        "FF: o aumentante longo satura o arco estreito",
        "<p>Primeiro aumentante longo: <code>s-a-b-t</code>. O gargalo é o arco <code>a→b</code>, de capacidade 1, então Δ=1. Depois de empurrar, <code>a→b</code> satura e a residual ganha a volta <code>b→a</code>.</p>" +
          "<p>Repare no desperdício: <code>s→a</code> e <code>b→t</code> tinham folga 4, e a iteração inteira carregou 1. Uma unidade por iteração é o pior caso, e é o método — não a rede — que o produz.</p>",
        VIEW,
        function (svg) {
          drawNet(svg, { sa: 1, ab: 1, bt: 1 }, {
            titles: T1,
            activeEdges: [["s", "a"], ["a", "b"], ["b", "t"]],
            active: ["a", "b"],
          });
        }
      ),
      G.svgStep(
        "FF: o próximo longo desfaz pela reversa",
        "<p>Na residual deste estado, o único caminho longo ainda disponível é <code>s→b</code> (folga 4), a volta <code>b→a</code> (1) e <code>a→t</code> (folga 4): <code>s-a-b-t</code> morreu quando <code>a→b</code> saturou.</p>" +
          "<p>Aplicar esse aumento zera <code>a→b</code> de novo — e a iteração seguinte pode repetir o caminho longo original. É esse <em>pingue-pongue</em> que faz o método ser <span class='no'>pseudopolinomial O(m f)</span>: o número de iterações depende do valor do fluxo, que é um número escrito na entrada, não do tamanho dela.</p>" +
          G.ask(
            "Δ deste caminho é 1, não 4. Por quê, se <code>s→b</code> e <code>a→t</code> têm folga 4?",
            "<p>Porque o gargalo é o menor <b>resíduo do caminho</b>, e o trecho do meio é a volta <code>b→a</code>, " +
              "cujo resíduo vale o fluxo que existe em <code>a→b</code> — ou seja, 1. " +
              "Δ = min(4, <b>1</b>, 4) = 1. Quem lê a capacidade original (a→b tem c = 1 mesmo, mas b→a nem existe na rede) " +
              "acaba certo por acidente; num arco com c = 5 e f = 1 a volta valeria 1, não 5.</p>",
            {
              tag: "Preveja",
              hint: "<p>Na residual, quanto vale a volta de um arco com fluxo f? E quanto vale a ida?</p>",
            }
          ),
        VIEW,
        function (svg) {
          drawNet(svg, { sa: 1, ab: 1, bt: 1 }, {
            titles: T1,
            residual: true,
            activeEdges: ["sb-fwd", "ab-bwd", "at-fwd"],
            active: ["b", "a"],
          });
          residualLegend(svg);
        }
      ),
      G.svgStep(
        "Edmonds-Karp: o mais curto em número de arcos",
        "<p>EK é FF + BFS na residual: o aumentante escolhido tem o menor <em>número de arestas</em> — o BFS ignora capacidades. " +
          "Da fonte, os caminhos de 2 arcos <code>s-a-t</code> e <code>s-b-t</code> vencem o de 3 arcos <code>s-a-b-t</code>.</p>" +
          "<p>O BFS descobre <code>a</code> e <code>b</code> no mesmo nível 1 e <code>t</code> no nível 2. O arco <code>a→b</code> chega a ser examinado, mas não descobre nada: <code>b</code> já tinha sido alcançado direto de <code>s</code>. Reconstruindo de <code>t</code> pelo predecessor visto primeiro, sai <code>s-a-t</code> com Δ = min(4,4) = 4 — por isso <code>b</code> está escurecido neste passo.</p>" +
          G.choice(
            "Por que EK descarta <code>s-a-b-t</code> nesta iteração?",
            [
              {
                text: "porque tem 3 arcos e existe um caminho de 2",
                ok: true,
                why: "<p>EK compara <b>comprimento em arcos</b>, e só isso. É essa métrica que garante o limite de " +
                  "O(n m) aumentantes: a distância de s a t na residual nunca diminui e cresce a cada m aumentantes.</p>",
              },
              {
                text: "porque o gargalo dele é 1, e EK sempre pega o caminho de maior Δ",
                why: "<p>Essa é a regra da <b>maior capacidade</b> (fat-path), outra especialização de FF — não é Edmonds-Karp. " +
                  "Aqui as duas coincidem por acaso; numa rede onde o caminho mais curto é o mais estreito, elas divergem.</p>",
              },
              {
                text: "porque <code>a→b</code> não está na rede residual com f = 0",
                why: "<p>Está, sim: com f = 0 a ida vale c − f = 1. O arco existe e é percorrível; ele só não " +
                  "participa de nenhum caminho <em>mais curto</em>.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          drawNet(svg, {}, {
            activeEdges: [["s", "a"], ["a", "t"]],
            active: ["a"],
            highlight: ["s", "t"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Segundo BFS: fluxo 8 em duas iterações",
        "<p>Depois de Δ=4 em <code>s-a-t</code>, o próximo caminho mais curto é <code>s-b-t</code>, também com Δ=4. Fluxo total 8.</p>" +
          "<p>Duas iterações contra oito do pingue-pongue. O número de aumentantes de EK é <code>O(n m)</code>; cada BFS é <code>O(m)</code> → <code>O(n m²)</code>, independente das capacidades — é o que torna EK polinomial e FF não.</p>" +
          G.changed([
            "f(s→b): 0 → 4 e f(b→t): 0 → 4",
            "valor do fluxo: 4 → 8",
            "arcos da fonte: os dois passam a saturados",
          ]),
        VIEW,
        function (svg) {
          drawNet(svg, { sa: 4, at: 4, sb: 4, bt: 4 }, {
            titles: T8,
            marked: ["s", "a", "b", "t"],
            activeEdges: [["s", "b"], ["b", "t"]],
          });
        }
      ),
      G.svgStep(
        "Não há terceiro aumentante: o corte certifica",
        "<p>Com <code>s→a</code> e <code>s→b</code> saturados, nenhuma ida residual sai de <code>s</code>: o conjunto alcançável a partir da fonte é apenas {s}.</p>" +
          "<p>O corte {s} / {a,b,t} tem capacidade 4+4 = 8, igual ao valor do fluxo. Isso encerra a discussão — qualquer política de escolha do aumentante teria de parar em 8, porque nenhum fluxo s–t pode exceder a capacidade de <em>algum</em> corte. Acesos ficam só <code>s</code> e os dois arcos tracejados que ele manda para o outro lado.</p>",
        VIEW,
        function (svg) {
          drawNet(svg, { sa: 4, at: 4, sb: 4, bt: 4 }, {
            titles: T8,
            marked: ["s"],
            cut: { nodes: ["s"] },
            // o alcançável na residual final é só {s}; focusNodes evita acender
            // a e b, e focusEdges mantém visíveis os dois arcos do corte, que
            // por definição têm a ponta de fora do foco.
            focusNodes: ["s"],
            focusEdges: [["s", "a"], ["s", "b"]],
          });
        }
      ),
      G.svgStep(
        "Armadilha: residual sem arcos reversos",
        "<p>Este é o estado depois do primeiro BFS de EK (<code>s-a-t</code>, Δ=4). A residual precisa de <span class='accent'>ida c−f</span> <em>e</em> <span class='accent'>volta f</span>: sobram <code>s→b</code> (4), <code>b→t</code> (4), <code>a→b</code> (1) e as voltas <code>a→s</code> (4) e <code>t→a</code> (4).</p>" +
          "<p>Repare que <code>a→b</code> está lá e mesmo assim não serve: a única entrada em <code>a</code> é a volta <code>t→a</code>, então qualquer rota de <code>s</code> até <code>a</code> passaria por <code>t</code> e repetiria vértice. Não é que EK o rejeite por ser longo — é que não existe caminho aumentante por ele.</p>" +
          G.ask(
            "Se alguém montar a residual <b>só com as idas</b> e começar pelo caminho longo <code>s-a-b-t</code>, em que valor Ford-Fulkerson trava?",
            "<p>Em <b>7</b>, e ele declara isso como máximo. O trace: <code>s-a-b-t</code> (Δ=1), <code>s-b-t</code> (Δ=3), " +
              "<code>s-a-t</code> (Δ=3) — e aí <code>s→a</code> está em 4/4, <code>b→t</code> em 4/4 e nenhuma ida sai de <code>s</code> " +
              "para lugar útil. Como o corte {s} vale 8, 7 não pode ser máximo: a contradição denuncia a residual incompleta.</p>" +
              "<p>Com a volta <code>b→a</code> (que vale 1, o fluxo preso em <code>a→b</code>), o caminho " +
              "<code>s→b→a→t</code> ainda existe com Δ = 1 e leva o valor a 8.</p>",
            {
              tag: "Preveja",
              hint: "<p>Empurre 1 no caminho longo e depois encha os dois caminhos curtos. O que sobra de folga saindo de <code>s</code>?</p>",
            }
          ),
        VIEW,
        function (svg) {
          drawNet(svg, { sa: 4, at: 4 }, { titles: THALF, residual: true, active: ["b"] });
          residualLegend(svg);
        }
      ),
      G.svgStep(
        "Dinic: primeiro a rede em níveis",
        "<p>Dinic (Dinitz) começa cada fase com um BFS que atribui <span class='accent'>níveis</span>: ℓ(s)=0 e ℓ(v) = distância em arcos até v na residual. Aqui ℓ(a)=ℓ(b)=1 e ℓ(t)=2.</p>" +
          "<p>A rede de níveis guarda só os arcos residuais que sobem <em>exatamente</em> um nível. É assim que Dinic elimina o caminho longo antes de tentar empurrar qualquer coisa — e é a diferença entre ele e EK: EK refaz o BFS a cada aumentante, Dinic reaproveita um BFS por fase.</p>" +
          G.choice(
            "Qual arco fica de fora da rede de níveis desta fase, e por quê?",
            [
              {
                text: "<code>a→b</code>, porque ℓ(a) = ℓ(b) = 1",
                ok: true,
                why: "<p>O critério é topológico: só entra o arco com ℓ(v) = ℓ(u) + 1. Um arco entre vértices do " +
                  "mesmo nível (ou que desce) não pode fazer parte de nenhum caminho mais curto até t.</p>",
              },
              {
                text: "<code>a→b</code>, porque é o de menor capacidade",
                why: "<p>Chega ao arco certo pelo motivo errado. A rede de níveis <b>não olha capacidade</b>: " +
                  "se <code>a→b</code> valesse 100 e ainda ligasse dois vértices de nível 1, continuaria fora.</p>",
              },
              {
                text: "<code>b→t</code>, porque <code>t</code> já é alcançável por <code>a→t</code>",
                why: "<p>Não. <code>b→t</code> sobe de ℓ=1 para ℓ=2 e entra na rede de níveis. " +
                  "A rede de níveis guarda <em>todos</em> os arcos que sobem um nível, não uma árvore de caminhos.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        VIEW,
        function (svg) {
          var leveled = [
            { id: "s", x: 110, y: 210, role: "source", level: 0, title: NODE_TITLE.s },
            { id: "a", x: 300, y: 90, level: 1, title: NODE_TITLE.a },
            { id: "b", x: 300, y: 330, level: 1, title: NODE_TITLE.b },
            { id: "t", x: 620, y: 210, role: "sink", level: 2, title: NODE_TITLE.t },
          ];
          drawNet(svg, null, {
            nodes: leveled,
            edges: [
              { from: "s", to: "a", id: "sa", capacity: 4, flow: 0, kind: "path", title: "s→a: sobe de ℓ=0 para ℓ=1 — está na rede de níveis." },
              { from: "s", to: "b", id: "sb", capacity: 4, flow: 0, kind: "path", title: "s→b: sobe de ℓ=0 para ℓ=1 — está na rede de níveis." },
              { from: "a", to: "b", id: "ab", capacity: 1, flow: 0, dashed: true, title: "a→b: liga dois vértices de nível 1, então não entra na rede de níveis desta fase." },
              { from: "a", to: "t", id: "at", capacity: 4, flow: 0, kind: "path", title: "a→t: sobe de ℓ=1 para ℓ=2 — está na rede de níveis." },
              { from: "b", to: "t", id: "bt", capacity: 4, flow: 0, kind: "path", title: "b→t: sobe de ℓ=1 para ℓ=2 — está na rede de níveis." },
            ],
            highlight: ["a", "b"],
          });
          if (typeof G.svgLegend === "function") {
            G.svgLegend(svg, [
              { kind: "path", label: "arco de nível (sobe ℓ em 1)" },
              { color: "var(--ink-dim)", label: "arco fora da rede de níveis" },
            ], { corner: "bottom-left" });
          }
        }
      ),
      G.svgStep(
        "Dinic: um fluxo de bloqueio fecha a fase",
        "<p>Dentro da rede de níveis, Dinic satura caminhos até que todo caminho s→t <em>daquela rede</em> tenha ao menos um arco cheio — o <span class='accent'>fluxo de bloqueio</span>. Aqui 4 por <code>s-a-t</code> e 4 por <code>s-b-t</code> saturam os dois arcos da fonte: valor 8 em uma única fase.</p>" +
          "<p>Bloqueio não é o mesmo que máximo: é máximo <em>dentro da rede de níveis</em>. Quem garante a otimalidade é o BFS seguinte — aqui ele não alcança t, então não há segunda fase. Há no máximo n−1 fases (a distância de s a t cresce a cada uma) e cada fase custa O(n m) → <code>O(n² m)</code>.</p>",
        VIEW,
        function (svg) {
          var leveled = [
            { id: "s", x: 110, y: 210, role: "source", level: 0, title: NODE_TITLE.s },
            { id: "a", x: 300, y: 90, level: 1, title: NODE_TITLE.a },
            { id: "b", x: 300, y: 330, level: 1, title: NODE_TITLE.b },
            { id: "t", x: 620, y: 210, role: "sink", level: 2, title: NODE_TITLE.t },
          ];
          drawNet(svg, null, {
            nodes: leveled,
            edges: [
              { from: "s", to: "a", id: "sa", capacity: 4, flow: 4, title: "s→a: 4/4 — saturado pelo fluxo de bloqueio desta fase." },
              { from: "s", to: "b", id: "sb", capacity: 4, flow: 4, title: "s→b: 4/4 — saturado pelo fluxo de bloqueio desta fase." },
              { from: "a", to: "b", id: "ab", capacity: 1, flow: 0, dashed: true, title: "a→b: ficou fora da rede de níveis, então continua com fluxo 0." },
              { from: "a", to: "t", id: "at", capacity: 4, flow: 4, title: "a→t: 4/4 — saturado." },
              { from: "b", to: "t", id: "bt", capacity: 4, flow: 4, title: "b→t: 4/4 — saturado." },
            ],
            marked: ["s", "a", "b", "t"],
            activeEdges: [["s", "a"], ["a", "t"], ["s", "b"], ["b", "t"]],
          });
        }
      ),
      G.domStep(
        "Quando escolher cada um",
        "<p>Os três produzem o mesmo <em>valor</em> de fluxo (e algum corte mínimo). A diferença é a <em>política</em> do aumentante e o pior caso.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Método", "Escolha", "Tempo", "Usar quando"],
            rows: [
              ["Ford-Fulkerson", "qualquer aumentante", "O(m f)", "capacidades pequenas; traço didático"],
              ["Edmonds-Karp", "BFS, menos arcos", "O(n m²)", "querer polinômio simples"],
              ["Dinic", "níveis + bloqueio", "O(n² m)", "redes unitárias, matching, instâncias maiores"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha de nomenclatura",
            html: "Chamar “Ford-Fulkerson” ao traçar BFS é EK; chamar EK ao pegar o caminho de maior gargalo é a regra fat-path. " +
              "Sem arcos reversos a residual está errada nos três.",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "O tempo de FF não é polinomial",
            html:
              "<code>O(m f)</code> depende do <em>valor</em> do fluxo, que é um número da entrada, não o tamanho dela. " +
              "Trocar capacidade 4 por 1000 nesta rede multiplica as iterações do pior caso por 250 sem mudar nem um vértice. " +
              "E o limite só existe com capacidades inteiras: com irracionais, FF pode nem terminar.",
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Na rede desta sessão, FF ingênuo pode fazer Θ(f) aumentantes; EK faz 2 BFS; Dinic faz 1 fase de bloqueio. O valor 8 e o corte da fonte coincidem nos três.</p>",
        function (host) {
          if (typeof G.checklist === "function") {
            G.checklist(host, [
              { text: "“qualquer caminho aumentante” = Ford-Fulkerson", cls: "ok" },
              { text: "“caminho com menos arcos / BFS na residual” = Edmonds-Karp", cls: "ok" },
              { text: "“rede em níveis / fluxo de bloqueio / fases” = Dinic", cls: "ok" },
              { text: "os três param no mesmo valor; o corte alcançável desde s é o certificado", cls: "ok" },
              { text: "toda residual tem ida c−f e volta f — nos três, sem exceção", cls: "ok" },
              { text: "rede de níveis é critério topológico (ℓ+1), nunca capacidade", cls: "ok" },
            ], { title: "Checklist para reconhecer na prova" });
          }
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "EK especializa FF com o aumentante mais curto; Dinic agrupa aumentantes de mesmo nível num fluxo de bloqueio.",
          });
          G.legend(host, [
            { kind: "path", label: "arco de nível (Dinic)" },
            { kind: "residual-fwd", label: "residual ida c−f" },
            { kind: "residual-bwd", label: "residual volta f" },
            { kind: "cut", label: "arco de corte" },
          ]);
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-edmonds-karp-dinic",
    num: "EK",
    subject: "Grafos",
    section: "Caminhos mínimos e fluxos",
    title: "Edmonds-Karp e Dinic",
    type: "conceitual",
    tags: ["edmonds-karp", "dinic", "fluxo máximo", "bfs", "rede residual"],
    hubDesc: "Como a escolha do caminho aumentante muda a complexidade: EK vs Dinic vs FF.",
    statement:
      "Compare Ford-Fulkerson, Edmonds-Karp e Dinic na mesma rede: veja por que BFS e a rede em níveis evitam o pingue-pongue O(f) e quando cada um é a escolha certa.",
    provenance: {
      kind: "conceito",
      sourceId: "edmonds-karp-dinic",
      label: "Fluxo máximo — Edmonds-Karp e Dinic",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
