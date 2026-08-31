/*
 * gr-coloracao.js — Coloração: número cromático, limites, guloso e Welch-Powell.
 * Heurística ≠ ótima. Recorte R6: sem cartografia nem grade escolar (R12).
 *
 * R16: a pintura é REVELADA em etapas (cor 0 → cor 1/2 → cor 3), cada passo com
 * focus no subconjunto que a regra está olhando, note "cor k" no vértice,
 * title explicando a decisão e legenda dentro do próprio SVG.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var POS = {
    A: [200, 110],
    B: [520, 110],
    D: [200, 270],
    C: [520, 270],
    E: [350, 370],
  };

  var EDGES = [
    { from: "A", to: "B", id: "AB" },
    { from: "A", to: "D", id: "AD" },
    { from: "A", to: "E", id: "AE" },
    { from: "B", to: "C", id: "BC" },
    { from: "B", to: "D", id: "BD" },
    { from: "C", to: "D", id: "CD" },
  ];

  var GREEDY = { C: 0, E: 0, A: 1, D: 2, B: 3 };
  var WP = { B: 0, E: 0, D: 1, A: 2, C: 2 };

  // Coloração parcial: mesmos valores de GREEDY / WP, revelados aos poucos.
  var GREEDY_1 = { C: 0, E: 0 };
  var GREEDY_2 = { C: 0, E: 0, A: 1, D: 2 };
  var WP_1 = { B: 0, E: 0, D: 1 };

  var IDS = ["A", "B", "C", "D", "E"];
  var DEG = { A: 3, B: 3, C: 2, D: 3, E: 1 };
  var ADJ = {
    A: ["B", "D", "E"],
    B: ["A", "C", "D"],
    C: ["B", "D"],
    D: ["A", "B", "C"],
    E: ["A"],
  };

  var FIXTURE = {
    vertices: ["A", "B", "C", "D", "E"],
    edges: EDGES.map(function (e) {
      return { from: e.from, to: e.to, id: e.id };
    }),
    degrees: { A: 3, B: 3, C: 2, D: 3, E: 1 },
    delta: 3,
    omega: 3,
    clique: ["A", "B", "D"],
    chi: 3,
    greedyOrder: ["C", "E", "A", "D", "B"],
    greedyColors: GREEDY,
    greedyColorCount: 4,
    wpOrder: ["B", "D", "A", "C", "E"],
    wpColors: WP,
    wpColorCount: 3,
    heuristicIsOptimal: false,
  };

  function baseTitle(id) {
    return id + " — grau " + DEG[id] + "; vizinhos " + ADJ[id].join(", ");
  }

  /*
   * nodes(colors, titles): mesmas coordenadas em TODOS os passos. Só mudam a
   * cor revelada, a nota "cor k" e o tooltip que justifica a escolha.
   */
  function nodes(colors, titles) {
    colors = colors || {};
    titles = titles || {};
    return IDS.map(function (id) {
      var n = { id: id, x: POS[id][0], y: POS[id][1] };
      if (colors[id] != null) {
        n.color = colors[id];
        n.note = "cor " + colors[id];
      }
      n.title = titles[id] || baseTitle(id);
      return n;
    });
  }

  function edges(titles) {
    titles = titles || {};
    return EDGES.map(function (e) {
      return {
        from: e.from,
        to: e.to,
        id: e.id,
        title: titles[e.id] || e.from + "–" + e.to + ": as duas pontas precisam de cores diferentes",
      };
    });
  }

  function paletteItems(n) {
    var out = [];
    for (var i = 0; i < n; i++) out.push({ tone: i, label: "cor " + i });
    return out;
  }

  /*
   * Os helpers didáticos opcionais do kit (G.ask, G.changed, G.legendSvg) podem
   * não estar carregados nesta cópia; cada wrapper abaixo degrada para markup
   * autoral equivalente, então o passo entrega a mesma informação de qualquer jeito.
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

  function changed(items) {
    if (typeof G.changed === "function") return G.changed(items);
    var out = "<p><strong>Mudou agora</strong></p><ul>";
    items.forEach(function (t) { out += "<li>" + t + "</li>"; });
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

  function build() {
    return [
      G.svgStep(
        "Coloração própria e número cromático",
        "<p>Colorir vértices é atribuir rótulos de modo que <span class='accent'>adjacentes nunca compartilhem</span> " +
          "a cor. O grafo é k-colorível se isso cabe em k cores. O " +
          "<span class='formula'>número cromático χ(G)</span> é o menor k possível.</p>" +
          "<p>Ainda não pintamos nada: o layout fica fixo daqui até a síntese, e só a pintura muda. " +
          "Passe o mouse (ou navegue pelo teclado) sobre um vértice para acender a vizinhança dele — " +
          "é a vizinhança, não o desenho, que decide cada cor.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, { nodes: nodes({}), edges: edges() }, { view: VIEW });
        }
      ),
      G.domStep(
        "Limites: clique embaixo, grau+1 em cima",
        "<p>Uma clique de tamanho ω exige ω cores distintas, logo χ(G) ≥ ω(G). Do outro lado, o teto χ(G) ≤ Δ(G)+1 " +
          "não exige hipótese nenhuma sobre G: ele sai do <em>próprio guloso</em>. Cada vértice tem no máximo Δ vizinhos, " +
          "então entre as cores 0…Δ sempre sobra uma livre — qualquer ordem termina dentro de Δ+1.</p>" +
          "<p>Os dois lados prendem χ sem calculá-lo, e é isso que permite julgar depois se uma heurística acertou. " +
          "Guarde a assimetria: o piso ω precisa de um <em>certificado</em> exibido (a clique); o teto Δ+1 sai de graça.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "ω(G) ≤ χ(G) ≤ Δ(G)+1",
            html: "Limite inferior pelo maior clique; limite superior pelo grau máximo mais um.",
          });
          EX.Content.table(host, {
            headers: ["v", "grau", "vizinhos"],
            rows: [
              ["A", 3, "B, D, E"],
              ["B", 3, "A, C, D"],
              ["D", 3, "A, B, C"],
              ["C", 2, "B, D"],
              ["E", 1, "A"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Δ+1 é teto, não valor",
            html:
              "Δ = 3 aqui, mas isso <b>não</b> significa χ = 4. O limite superior só garante que " +
              "4 cores <i>bastam</i>; quantas são realmente necessárias ainda está em aberto.",
          });
        }
      ),
      G.svgStep(
        "O triângulo A–B–D obriga três cores",
        "<p>A, B e D são mutuamente adjacentes: é uma clique de tamanho 3. Duas cores não cabem, " +
          "porque a terceira ponta tocaria as duas anteriores — daí <span class='formula'>χ ≥ 3</span>.</p>" +
          "<p>Com Δ = 3 no outro lado, ficamos com <span class='accent'>3 ≤ χ ≤ 4</span>. " +
          "C e E estão escurecidos de propósito: eles não participam deste argumento.</p>" +
          ask(
            "Antes de avançar: 2 cores poderiam bastar em <em>algum</em> grafo com Δ = 3?",
            "<p>Sim — Δ alto não impede χ = 2. Um grafo bipartido (uma estrela, por exemplo) tem " +
              "Δ grande e χ = 2. O que trava a 2-coloração aqui é o triângulo, não o grau.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: nodes({}, {
              A: "A — ponta do triângulo A–B–D; toca B e D",
              B: "B — ponta do triângulo A–B–D; toca A e D",
              D: "D — ponta do triângulo A–B–D; toca A e B",
            }),
            edges: edges({
              AB: "A–B: lado do triângulo — A e B não podem repetir cor",
              BD: "B–D: lado do triângulo — B e D não podem repetir cor",
              AD: "A–D: lado do triângulo — A e D não podem repetir cor",
            }),
          }, {
            view: VIEW,
            active: ["A", "B", "D"],
            activeEdges: [["A", "B"], ["B", "D"], ["A", "D"]],
            focus: true,
          });
        }
      ),
      G.domStep(
        "Guloso: pré-condições e invariante",
        "<p>O guloso percorre uma ordem fixa e dá a cada vértice a menor cor que nenhum vizinho " +
          "<em>já colorido</em> usa. As <span class='accent'>pré-condições</span> e o " +
          "<span class='accent'>invariante</span> deixam claro que isso é heurística: a ordem muda o " +
          "número de cores, e nada garante χ. A coloração produzida é sempre própria.</p>" +
          "<p>E não é que o guloso seja incapaz de acertar: dada uma coloração ótima qualquer, listar os vértices " +
          "classe de cor por classe de cor faz o guloso gastar exatamente χ. Ou seja, <span class='accent'>a ordem " +
          "perfeita sempre existe</span> — achá-la é que é o problema difícil. Heurística aqui é sobre a ordem, " +
          "não sobre a pintura.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "Pré-condições",
            html: "Grafo não dirigido, sem laços. Uma permutação dos vértices é dada de antemão (aqui: C, E, A, D, B).",
          });
          EX.Content.definition(host, {
            term: "Invariante",
            html: "O prefixo já colorido é uma coloração própria. A cor escolhida é o menor índice ausente na vizinhança já pintada.",
          });
          G.legend(host, paletteItems(4), { title: "Paleta (índices, não nomes)" });
        }
      ),
      G.svgStep(
        "Guloso abre com C e E na cor 0",
        "<p>C é o primeiro da ordem: nenhum vizinho está colorido, então a menor cor livre é 0. " +
          "E vem em seguida — seu único vizinho é A, ainda sem cor —, então também recebe 0.</p>" +
          "<p>Repare que o invariante olha só para a <span class='accent'>vizinhança já pintada</span>. " +
          "C e E receberem a mesma cor é legítimo porque C–E não é aresta.</p>" +
          "<p>A partir daqui, o selo <span class='formula'>Δ</span> no ombro do vértice aponta quem " +
          "<em>mudou neste passo</em> — nada a ver com o <span class='formula'>Δ(G)</span> dos limites, " +
          "que é o grau máximo. Mesmo símbolo, dois papéis: no desenho é &quot;mudou agora&quot;, na fórmula é grau.</p>" +
          changed([
            "<code>C</code> recebe a <strong>cor 0</strong> (nenhum vizinho pintado)",
            "<code>E</code> recebe a <strong>cor 0</strong> (A ainda não tem cor)",
          ]) +
          choice(
            "O próximo da ordem é o <code>A</code>. Que cor ele recebe?",
            [
              {
                text: "cor <strong>0</strong> — é sempre a primeira tentativa do guloso",
                why: "<p>É a primeira tentativa, mas ela falha: <code>E</code> é vizinho de <code>A</code> e já está com 0.</p>",
              },
              {
                text: "cor <strong>1</strong>",
                ok: true,
                why: "<p>Vizinhos de <code>A</code>: B, D e E. Só E está pintado (0), então a menor cor ausente é 1.</p>",
              },
              {
                text: "cor <strong>2</strong> — para não bater nem com <code>C</code> nem com <code>E</code>",
                why: "<p>Dois enganos num só: <code>C</code> não é vizinho de <code>A</code> (a vizinhança de A é B, D, E), e o guloso pega a menor cor <em>ausente na vizinhança</em>, não uma cor folgada.</p>",
              },
            ],
            { tag: "Preveja antes de avançar" }
          ),
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: nodes(GREEDY_1, {
              C: "C — primeiro da ordem; nenhum vizinho pintado, logo menor cor livre = 0",
              E: "E — único vizinho é A, ainda sem cor, logo a cor 0 continua livre",
            }),
            edges: edges(),
          }, {
            view: VIEW,
            marked: ["C", "E"],
            focus: true,
            delta: { nodes: ["C", "E"] },
          });
          legendSvg(svg, paletteItems(1));
        }
      ),
      G.svgStep(
        "A e D pegam a menor cor ausente na vizinhança pintada",
        "<p>A é o terceiro: entre seus vizinhos, só E está pintado (cor 0), então A fica com <strong>1</strong>. " +
          "D é o quarto: vê C = 0 e A = 1, e a menor cor ausente é <strong>2</strong>.</p>" +
          "<p>B ainda não conta para ninguém — está escurecido. É exatamente esse detalhe que faz o " +
          "resultado depender da ordem: quem chega depois paga a conta de quem chegou antes.</p>" +
          changed([
            "<code>A</code>: vizinho pintado E = 0 → <strong>cor 1</strong>",
            "<code>D</code>: vizinhos pintados C = 0 e A = 1 → <strong>cor 2</strong>",
          ]),
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: nodes(GREEDY_2, {
              A: "A — vizinho pintado: E (cor 0). Menor cor livre = 1",
              D: "D — vizinhos pintados: C (cor 0) e A (cor 1). Menor cor livre = 2",
              C: "C — já pintado com a cor 0; restringe D",
              E: "E — já pintado com a cor 0; restringe A",
            }),
            edges: edges({
              AE: "A–E: a única aresta de A que já apontava para um vértice pintado",
              AD: "A–D: quando D é analisado, A já vale 1",
              CD: "C–D: quando D é analisado, C já vale 0",
            }),
          }, {
            view: VIEW,
            active: ["D"],
            marked: ["A", "C", "E"],
            activeEdges: [["A", "D"], ["C", "D"], ["A", "E"]],
            dim: ["B"],
            focus: true,
            delta: { nodes: ["A", "D"] },
          });
          legendSvg(svg, paletteItems(3));
        }
      ),
      G.svgStep(
        "Armadilha: B fica sem escapatória e abre a cor 3",
        "<p>Os três vizinhos de B já estão pintados com 0 (C), 1 (A) e 2 (D). A menor cor ausente é " +
          "<span class='no'>3</span> — o guloso gasta quatro cores nesta ordem. Só <code>B</code> recebe o selo " +
          "de mudança: é o único vértice pintado neste passo.</p>" +
          "<p>Quatro é exatamente o teto Δ+1. Atingir o teto não prova que χ = 4: prova apenas que " +
          "<em>esta</em> ordem foi ruim. E é aqui que a prova costuma cobrar a diferença.</p>" +
          ask(
            "E se B tivesse sido o primeiro da ordem?",
            "<p>B começaria com 0, e os vizinhos se acomodariam abaixo do teto. É o que Welch-Powell " +
              "faz nos próximos passos: coloca os vértices de grau alto na frente e fecha com 3 cores.</p>",
            { tag: "Compare" }
          ),
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: nodes(GREEDY, {
              B: "B — vizinhos pintados: C (0), A (1), D (2). Menor cor livre = 3",
              A: "A — cor 1; bloqueia o índice 1 para B",
              C: "C — cor 0; bloqueia o índice 0 para B",
              D: "D — cor 2; bloqueia o índice 2 para B",
              E: "E — cor 0, mas E não é vizinho de B: não restringe nada aqui",
            }),
            edges: edges({
              AB: "A–B: bloqueia a cor 1 para B",
              BC: "B–C: bloqueia a cor 0 para B",
              BD: "B–D: bloqueia a cor 2 para B",
            }),
          }, {
            view: VIEW,
            active: ["B"],
            marked: ["A", "C", "D"],
            activeEdges: [["A", "B"], ["B", "C"], ["B", "D"]],
            dim: ["E"],
            focus: true,
            delta: { nodes: ["B"] },
          });
          legendSvg(svg, paletteItems(4));
        }
      ),
      G.domStep(
        "Welch-Powell ordena por grau decrescente",
        "<p>Antes de pintar, Welch-Powell ordena os vértices por grau não crescente: B, D, A (grau 3), " +
          "depois C (2) e E (1). Empate de grau: a ordem entre B, D e A é um desempate; " +
          "não é canônica. Cada cor é varrida na lista, pintando todo vértice ainda livre que não toque essa cor.</p>" +
          "<p>A intuição é a de sempre: quem tem mais vizinhos é quem tem menos opções, então escolhe primeiro. " +
          "Só que isso é palpite, não garantia — Welch-Powell continua sendo heurística.</p>" +
          choice(
            "A varredura da cor 0 começa em <code>B</code>. Quem mais entra nessa mesma cor?",
            [
              {
                text: "<code>D</code>, o segundo da lista",
                why: "<p><code>B–D</code> é aresta: D é pulado na cor 0 e vira o primeiro da cor 1.</p>",
              },
              {
                text: "<code>C</code>, que só tem grau 2",
                why: "<p>Grau baixo não ajuda: <code>B–C</code> também é aresta. C é pulado nas cores 0 e 1.</p>",
              },
              {
                text: "<code>E</code>, o último da lista",
                ok: true,
                why: "<p>O único vizinho de <code>E</code> é <code>A</code>, então nada impede E de dividir a cor 0 com B. A classe de cor é um <strong>conjunto independente</strong> — grau alto ou baixo não entra na conta, só adjacência.</p>",
              },
            ],
            { tag: "Preveja antes de avançar" }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Ordem WP", "grau", "papel"],
            rows: [
              ["B", 3, "primeiro da cor 0"],
              ["D", 3, "primeiro da cor 1"],
              ["A", 3, "primeiro da cor 2"],
              ["C", 2, "cabe na cor 2"],
              ["E", 1, "cabe na cor 0"],
            ],
            activeRow: 0,
          });
          G.legend(host, [
            { tone: 0, label: "cor 0" },
            { tone: 1, label: "cor 1" },
            { tone: 2, label: "cor 2" },
            { tone: 3, label: "cor 3 (só o guloso)" },
          ], { title: "Paleta" });
        }
      ),
      G.svgStep(
        "Varredura da cor 0, depois da cor 1",
        "<p>Cor 0 varre a lista B, D, A, C, E: B entra; D, A e C tocam B e são pulados; E não toca B e entra. " +
          "A cor 0 fecha como o conjunto independente <span class='accent'>{B, E}</span>.</p>" +
          "<p>Cor 1 varre o que sobrou (D, A, C): D entra; A e C tocam D e são pulados. " +
          "A cor 1 fecha como {D}. A e C, ainda sem cor, estão escurecidos.</p>" +
          changed([
            "cor 0 = <strong>{B, E}</strong> — nenhuma aresta dentro do conjunto",
            "cor 1 = <strong>{D}</strong> — A e C tocam D e ficaram de fora",
          ]),
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: nodes(WP_1, {
              B: "B — maior grau, abre a varredura da cor 0",
              E: "E — não é vizinho de B, então cabe na mesma cor 0",
              D: "D — toca B, ficou fora da cor 0; abre a cor 1",
              A: "A — toca B e toca D: fora da cor 0 e da cor 1",
              C: "C — toca B e toca D: fora da cor 0 e da cor 1",
            }),
            edges: edges({
              BD: "B–D: impede D de entrar na cor 0",
              AB: "A–B: impede A de entrar na cor 0",
              BC: "B–C: impede C de entrar na cor 0",
            }),
          }, {
            view: VIEW,
            marked: ["B", "E", "D"],
            dim: ["A", "C"],
            focus: true,
            delta: { nodes: ["B", "E", "D"] },
          });
          legendSvg(svg, paletteItems(2));
        }
      ),
      G.svgStep(
        "Welch-Powell fecha com três cores",
        "<p>Sobraram A e C — os dois com o selo de mudança. A entra na cor 2; C também, porque A–C não é aresta. Total: " +
          "<span class='ok'>3 cores</span>.</p>" +
          "<p>Agora as duas pontas se encontram: o triângulo dá χ ≥ 3 e esta coloração própria dá χ ≤ 3, " +
          "logo <span class='formula'>χ(G) = 3</span>. A otimalidade vem do <em>certificado</em> " +
          "(o clique), não do método — Welch-Powell continua sendo heurística.</p>",
        VIEW,
        function (svg) {
          G.drawColoring(svg, {
            nodes: nodes(WP, {
              A: "A — toca B (cor 0) e D (cor 1); a cor 2 é a menor livre",
              C: "C — toca B (0) e D (1), mas não toca A: repete a cor 2",
              B: "B — cor 0",
              D: "D — cor 1",
              E: "E — cor 0, junto de B",
            }),
            edges: edges(),
          }, {
            view: VIEW,
            marked: ["A", "B", "C", "D", "E"],
            delta: { nodes: ["A", "C"] },
          });
          legendSvg(svg, paletteItems(3));
        }
      ),
      G.domStep(
        "Verificação: as seis arestas, ponta a ponta",
        "<p>A propriedade &quot;ser própria&quot; não depende do algoritmo: basta percorrer as 6 arestas e conferir " +
          "as cores das pontas. A 3-coloração de Welch-Powell passa; a 4-coloração gulosa também passa — " +
          "é própria, só que gasta uma cor a mais.</p>" +
          "<p>Passar na verificação prova apenas <em>χ ≤ número de cores usado</em>. O piso continua vindo do clique.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Aresta", "cores WP", "própria?"],
            rows: [
              ["A–B", "2 ≠ 0", { html: "<span class='ok'>sim</span>" }],
              ["A–D", "2 ≠ 1", { html: "<span class='ok'>sim</span>" }],
              ["A–E", "2 ≠ 0", { html: "<span class='ok'>sim</span>" }],
              ["B–C", "0 ≠ 2", { html: "<span class='ok'>sim</span>" }],
              ["B–D", "0 ≠ 1", { html: "<span class='ok'>sim</span>" }],
              ["C–D", "2 ≠ 1", { html: "<span class='ok'>sim</span>" }],
            ],
          });
          EX.Content.table(host, {
            headers: ["v", "guloso (C,E,A,D,B)", "Welch-Powell"],
            rows: ["A", "B", "C", "D", "E"].map(function (v) {
              return [v, "cor " + GREEDY[v], "cor " + WP[v]];
            }),
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro comum: ler χ no resultado da heurística",
            html:
              "O guloso terminou com 4 cores; concluir daí que χ = 4 é o erro clássico. " +
              "Uma coloração própria com k cores só prova <b>χ ≤ k</b>. Para fechar em igualdade é " +
              "preciso um certificado do outro lado — aqui, o triângulo A–B–D, que prova χ ≥ 3.",
          });
        }
      ),
      G.domStep(
        "Síntese: prender χ, pintar, e só então concluir",
        "<p>Prenda χ pelos limites, produza uma coloração própria com guloso ou Welch-Powell, " +
          "e só conclua otimalidade se um certificado independente (clique, bipartição) fechar a conta. " +
          "Aproximação aqui significa: eficiente, própria, sem garantia de χ.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilhas de prova",
            html:
              "<b>Aproximação:</b> guloso e Welch-Powell não calculam χ. " +
              "<b>Ordem:</b> a sequência C,E,A,D,B gasta 4; B,D,A,C,E gasta 3. " +
              "<b>Empate de grau:</b> desempates diferentes mudam a varredura de Welch-Powell.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Um teto mais fino: teorema de Brooks",
            html:
              "Se G é <b>conexo</b>, <b>não é grafo completo</b> e <b>não é ciclo ímpar</b>, então χ(G) ≤ Δ(G) — " +
              "um a menos que o teto guloso. Este grafo cumpre as três hipóteses, então Brooks já fecharia " +
              "χ ≤ 3 antes de qualquer pintura. Só cite Brooks com as hipóteses na mão: em K<sub>n</sub> " +
              "(χ = Δ+1) e em C<sub>2k+1</sub> (χ = 3 = Δ+1) o teto volta a ser Δ+1.",
          });
          checklist(host, "Checklist de prova", [
            "Achei uma clique de tamanho ω? Então χ ≥ ω (piso).",
            "Calculei Δ? Então χ ≤ Δ+1 (teto) — teto não é resposta.",
            "Produzi uma coloração própria com k cores? Então χ ≤ k.",
            "Piso e teto coincidem? Só aí escrevo χ = k.",
            "Conferi as arestas uma a uma antes de declarar a coloração própria?",
          ]);
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "ω ≤ χ ≤ Δ+1; heurísticas pintam de forma própria; só um certificado (clique ou 2-coloração) decide χ.",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-coloracao",
    num: "13",
    subject: "Grafos",
    section: "Otimização",
    title: "Coloração de vértices",
    type: "conceitual",
    tags: ["coloração", "número cromático", "guloso", "welch-powell"],
    hubDesc: "Limites de χ, guloso dependente da ordem e Welch-Powell como heurística, não como ótimo.",
    statement:
      "Entenda coloração própria e número cromático, os limites ω ≤ χ ≤ Δ+1, e por que o guloso e " +
      "Welch-Powell produzem colorações válidas sem garantir o mínimo de cores.",
    provenance: {
      kind: "conceito",
      sourceId: "aula-coloracao-guloso-welch-powell",
      label: "Coloração — limites, guloso e Welch-Powell",
      exam: null,
      item: null,
    },
    fixture: FIXTURE,
    parts: [{ label: "Guia", build: build }],
  });
})();
