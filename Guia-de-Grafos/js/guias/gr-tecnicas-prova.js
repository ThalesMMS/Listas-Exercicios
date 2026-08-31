/*
 * gr-tecnicas-prova.js — Preliminares: direta, construção, contradição,
 * contraexemplo e indução, com exemplos de Grafos (aperto de mãos, limites,
 * m ≤ 3n − 6 só como esqueleto de prova — planaridade é outro tópico).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /* Clona um spec acrescentando notas por vértice; coordenadas intactas. */
  function withNotes(base, notes) {
    notes = notes || {};
    return {
      nodes: base.nodes.map(function (n) {
        var c = G.clone(n);
        if (notes[n.id] != null) c.note = notes[n.id];
        return c;
      }),
      edges: base.edges,
    };
  }

  function ask(host, spec) {
    if (typeof G.selfCheck === "function") return G.selfCheck(host, spec);
    return EX.Content.callout(host, {
      kind: "note",
      title: spec.title || "Antes de avançar",
      html: "<p>" + EX.util.escapeHtml(spec.pergunta) + "</p>" + (spec.resposta || ""),
    });
  }

  var TRIANGLE = {
    nodes: [
      { id: "a", x: 220, y: 160, title: "a — duas arestas incidentes, deg(a) = 2" },
      { id: "b", x: 500, y: 160, title: "b — duas arestas incidentes, deg(b) = 2" },
      { id: "c", x: 360, y: 300, title: "c — duas arestas incidentes, deg(c) = 2" },
    ],
    edges: [
      { from: "a", to: "b", id: "ab", title: "{a,b}: soma 1 em deg(a) e 1 em deg(b) — 2 no total" },
      { from: "b", to: "c", id: "bc", title: "{b,c}: soma 2 na soma dos graus" },
      { from: "c", to: "a", id: "ca", title: "{c,a}: soma 2 na soma dos graus" },
    ],
  };

  var K2 = {
    nodes: [
      { id: "u", x: 260, y: 210, title: "u — grau 1, ímpar" },
      { id: "v", x: 500, y: 210, title: "v — grau 1, ímpar" },
    ],
    edges: [{ from: "u", to: "v", id: "uv", title: "a única aresta: m = 1, ∑ deg = 2" }],
  };

  /*
   * Os DOIS contraexemplos do tópico no mesmo enquadramento: C4 à esquerda
   * (todos os graus pares) e K2 à direita (todos ímpares). O passo V/F fala
   * dos dois — desenhar só um deixava metade do texto sem figura.
   */
  var PARITY = {
    nodes: [
      { id: "a", x: 150, y: 140, title: "C₄: grau 2, par" },
      { id: "b", x: 320, y: 140, title: "C₄: grau 2, par" },
      { id: "c", x: 320, y: 310, title: "C₄: grau 2, par" },
      { id: "d", x: 150, y: 310, title: "C₄: grau 2, par" },
      { id: "u", x: 520, y: 225, title: "K₂: grau 1, ímpar" },
      { id: "v", x: 680, y: 225, title: "K₂: grau 1, ímpar" },
    ],
    edges: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
      { from: "d", to: "a" },
      { from: "u", to: "v", id: "uv2", title: "a única aresta de K₂: m = 1, ∑ deg = 2" },
    ],
  };

  var TREE = {
    nodes: [
      { id: "1", x: 380, y: 110, title: "raiz do desenho — a árvore não é enraizada, é só posição" },
      { id: "2", x: 240, y: 220, title: "grau 3: não é folha, não serve para o passo indutivo" },
      { id: "3", x: 520, y: 220, title: "grau 1: também é folha, serviria igualmente" },
      { id: "4", x: 160, y: 340, title: "grau 1: folha" },
      { id: "5", x: 320, y: 340, title: "grau 1: a folha que vamos remover" },
    ],
    edges: [
      { from: "1", to: "2", id: "t12" },
      { from: "1", to: "3", id: "t13" },
      { from: "2", to: "4", id: "t24" },
      { from: "2", to: "5", id: "t25", title: "única aresta da folha 5: sai e volta junto com ela" },
    ],
  };

  function prism6() {
    var nodes = [];
    var edges = [];
    var i;
    var cx = 380;
    var cy = 240;
    var r = 118;
    for (i = 0; i < 6; i++) {
      var ang = -Math.PI / 2 + (i * Math.PI) / 3;
      nodes.push({
        id: String(i),
        x: cx + r * Math.cos(ang),
        y: cy + r * Math.sin(ang),
        title: "vértice " + i + " — dois vizinhos no ciclo e um diametral: grau 3",
      });
    }
    for (i = 0; i < 6; i++) {
      edges.push({
        from: String(i),
        to: String((i + 1) % 6),
        id: "c" + i,
        title: "aresta do ciclo",
      });
    }
    for (i = 0; i < 3; i++) {
      edges.push({
        from: String(i),
        to: String(i + 3),
        id: "d" + i,
        title: "aresta diametral: liga i a i + n/2",
      });
    }
    return { nodes: nodes, edges: edges };
  }

  var PRISM = prism6();

  function caption(svg, title, sub) {
    svg.label(380, 30, title, { size: 15, mono: false, weight: 700, color: "var(--ink)" });
    if (sub) {
      svg.label(380, 56, sub, { size: 13, color: "var(--ink-dim)" });
    }
  }

  function build() {
    return [
      {
        title: "Prova, lema e o que a prova pede",
        body:
          "<p>Uma <span class='accent'>prova</span> é um argumento de que o enunciado vale. " +
          "Teorema é o enunciado de interesse; <span class='accent'>lema</span> é peça que serve a outro resultado " +
          "(o aperto de mãos é o lema típico). Na prova da disciplina você precisa <em>provar</em> o verdadeiro " +
          "e <em>refutar</em> o falso — um palpite V/F sem justificativa some.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.table(host, {
              headers: ["peça", "papel"],
              rows: [
                ["prova", "cadeia em que cada linha segue da anterior"],
                ["teorema", "enunciado já demonstrado, de interesse próprio"],
                ["lema", "enunciado auxiliar (aperto de mãos, Euler)"],
                ["corolário", "cai de um teorema com pouco trabalho"],
                ["contraexemplo", "um objeto concreto que mata um “sempre”"],
              ],
              activeRow: 2,
            });
            EX.Content.callout(host, {
              kind: "note",
              title: "Treino das provas",
              html: "Paridade de graus (V/F) e o limite m ≤ 3n − 6 aparecem como justificativa, não como desenho solto.",
            });
          },
        },
      },
      {
        title: "Roteiro: hipótese → propriedade → conclusão → verificação",
        body:
          "<p>Antes da técnica, o esqueleto. Escreva a <span class='accent'>hipótese</span> (o que o enunciado dá), " +
          "a <span class='accent'>propriedade</span> que você invoca, a <span class='accent'>conclusão</span> que ela autoriza " +
          "e uma <span class='accent'>verificação</span> (conta, desenho ou caso extremo). Sem essa cadeia, a banca trata como chute.</p>",
        visual: {
          type: "svg",
          view: [760, 280],
          draw: function (svg) {
            EX.Diagram.flowchart(svg, {
              nodes: [
                { id: "h", kind: "process", label: "Hipótese", x: 95, y: 140, w: 150, h: 56 },
                { id: "p", kind: "process", label: "Propriedade", x: 285, y: 140, w: 150, h: 56 },
                { id: "c", kind: "process", label: "Conclusão", x: 475, y: 140, w: 150, h: 56 },
                { id: "v", kind: "process", label: "Verificação", x: 665, y: 140, w: 150, h: 56 },
              ],
              edges: [
                { from: "h", to: "p" },
                { from: "p", to: "c" },
                { from: "c", to: "v" },
              ],
            }, { view: [760, 280], highlight: ["h"] });
            svg.label(380, 36, "justificativa válida = cadeia completa", {
              size: 14,
              mono: false,
              weight: 700,
              color: "var(--ink-dim)",
            });
          },
        },
      },
      G.svgStep(
        "Direta: uma aresta contribui 2, e some tudo",
        "<p>Prova direta parte da hipótese e caminha até a tese sem rodeios. " +
          "O passo elementar do aperto de mãos é o da aresta em foco: {a,b} tem <span class='accent'>dois</span> extremos, " +
          "logo soma 1 em deg(a), 1 em deg(b) e 2 na soma total. " +
          "Repetindo para cada uma das m arestas: <span class='formula'>∑ deg(v) = 2m</span>, sempre par — " +
          "aqui 2 + 2 + 2 = 6 = 2·3 ✓. " +
          "Repare no que a prova <em>não</em> usou: nenhum desenho específico, só “toda aresta tem dois extremos”.</p>",
        VIEW,
        function (svg) {
          caption(svg, "prova direta", "{a,b} soma +2 · ∑ deg = 6 = 2m, com m = 3");
          G.draw(svg, withNotes(TRIANGLE, { a: "deg=2", b: "deg=2", c: "deg=2" }), {
            view: VIEW,
            active: ["a", "b"],
            marked: ["c"],
            activeEdges: ["ab"],
          });
        }
      ),
      G.svgStep(
        "Construção: exibir o objeto e conferir a propriedade",
        "<p>Enunciado do tipo “existe”: para n par, n &gt; 2, existe grafo 3-regular. " +
          "A prova é <span class='accent'>exibir um</span>: ponha os n vértices no círculo, ligue vizinhos (o ciclo) " +
          "e ligue cada i ao oposto i + n/2 — as três arestas acesas em 0 mostram a receita. " +
          "Só que construir não basta: cada i tem exatamente os vizinhos i−1, i+1 e i+n/2, distintos quando n &gt; 2, " +
          "logo grau 3 em <em>todos</em> (as notas). " +
          "Erro comum: descrever E e parar antes dessa conferência.</p>" +
          G.ask(
            "As duas hipóteses (n <em>par</em>, n &gt; 2) restringem a <em>receita</em> ou o <em>objeto</em>?",
            "<p>As duas restringem o <b>objeto</b> — nenhuma delas é conserto da construção. " +
              "<b>n par</b>: num 3-regular ∑ deg = 3n = 2m, e 3n só é par se n for par. " +
              "<b>n &gt; 2</b>: em grafo simples d(v) ≤ n − 1 (v tem no máximo n − 1 vizinhos distintos, sem laço nem paralela), " +
              "então grau 3 exige n − 1 ≥ 3, isto é n ≥ 4. " +
              "Com n ímpar <em>ou</em> com n = 2 o grafo pedido não existe; não há o que construir. " +
              "A receita só reflete isso: para n = 2 ela pediria m = 3n/2 = 3 arestas entre 2 vértices, " +
              "e o diametral i + n/2 cai em cima do vizinho do ciclo, sobrando grau 1.</p>",
            {
              tag: "Preveja",
              hint:
                "<p>Duas contas, nenhuma delas no desenho: quanto vale ∑ deg num 3-regular com n vértices, " +
                "e qual é o grau máximo possível num grafo simples com n vértices?</p>",
              reveal: "Conferir",
            }
          ),
        VIEW,
        function (svg) {
          caption(svg, "prova por construção · ciclo + diametrais · n = 6", "todos com grau 3 · ∑ deg = 18 = 2m ⇒ m = 9 ✓");
          G.draw(svg, withNotes(PRISM, {
            "0": "d=3", "1": "d=3", "2": "d=3", "3": "d=3", "4": "d=3", "5": "d=3",
          }), {
            view: VIEW,
            active: ["0"],
            marked: ["1", "2", "3", "4", "5"],
            activeEdges: ["c0", "c5", "d0"],
          });
        }
      ),
      {
        title: "Contradição: a soma ímpar não existe",
        body:
          "<p>Suponha o contrário do que se quer: existe G com ∑ deg ímpar. " +
          "O lema exige ∑ deg = 2m, par. Absurdo — logo a suposição cai e a soma é sempre par. " +
          "Como corolário, o número de vértices de grau ímpar é par.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.table(host, {
              headers: ["passo", "texto"],
              rows: [
                ["hipótese (negação)", "existe G com ∑ deg ímpar"],
                ["propriedade", { html: "lema: ∑ deg = 2m, logo par" }],
                ["contradição", "ímpar = par"],
                ["conclusão", "a hipótese cai: a soma é sempre par"],
              ],
              activeRow: 2,
            });
            EX.Content.callout(host, {
              kind: "warn",
              title: "Onde a contradição vive",
              html:
                "Ela precisa nascer da <b>hipótese + lema</b>. Um desenho feio não é contradição, " +
                "e um absurdo que não usa a hipótese negada não prova nada.",
            });
          },
        },
      },
      G.svgStep(
        "Contraexemplo: um G concreto mata o “sempre”",
        "<p>Para refutar “sempre existe vértice de grau par”, um objeto basta: " +
          "<span class='accent'>K<sub>2</sub></span>, com graus 1 e 1. " +
          "Refutação é barata — mas só vale exibida com números. " +
          "Erro comum: dizer “um ciclo qualquer” sem apresentar n, m e a sequência de graus.</p>",
        VIEW,
        function (svg) {
          caption(svg, "K₂ refuta “sempre há grau par”", "n = 2 · m = 1 · graus 1, 1 · ∑ deg = 2 ✓");
          G.draw(svg, withNotes(K2, { u: "d=1", v: "d=1" }), {
            view: VIEW,
            active: ["u", "v"],
            activeEdges: ["uv"],
          });
        }
      ),
      G.svgStep(
        "Indução: base e hipótese",
        "<p>Tese: toda árvore com n vértices tem m = n − 1. " +
          "<span class='accent'>Base</span>: n = 1 tem m = 0 ✓. " +
          "<span class='accent'>HI</span>: <em>suponha</em> a tese válida para as árvores de n vértices — " +
          "só para elas, não para o n + 1 que queremos provar. " +
          "Agora tome uma árvore com n + 1 = 5 vértices. " +
          "Toda árvore com ≥ 2 vértices tem folha — aqui escolhemos a folha 5, em foco.</p>",
        VIEW,
        function (svg) {
          caption(svg, "passo indutivo · n + 1 = 5 vértices", "escolha uma folha: 5 (também serviriam 3 ou 4)");
          G.draw(svg, withNotes(TREE, { "5": "folha: d=1" }), {
            view: VIEW,
            focus: true,
            active: ["5"],
            highlight: ["2"],
            activeEdges: ["t25"],
          });
        }
      ),
      G.svgStep(
        "Indução: remova a folha e aplique a HI",
        "<p>Tirar a folha 5 tira também a sua única aresta, e o que sobra <em>ainda é uma árvore</em> " +
          "(continua conexa e sem ciclo) com n = 4 vértices. " +
          "Pela hipótese de indução ela tem <span class='accent'>4 − 1 = 3</span> arestas — conte no desenho.</p>" +
          G.choice(
            "Qual é a justificativa correta para o que sobrou ainda ser uma árvore?",
            [
              {
                text: "Remover uma <em>folha</em> não desconecta ninguém e não pode criar ciclo",
                ok: true,
                why:
                  "<p>A folha só participava de um caminho como ponta, então nenhum par de vértices restantes " +
                  "perde a sua ligação; e apagar aresta nunca cria ciclo. Conexo + acíclico = árvore.</p>",
              },
              {
                text: "Remover qualquer vértice de uma árvore devolve uma árvore",
                why:
                  "<p>Falso, e é justamente por isso que o passo escolheu uma folha: tire o vértice 2 (grau 3) " +
                  "e sobram três pedaços soltos — nem conexo, logo nem árvore.</p>",
              },
              {
                text: "Porque saiu 1 vértice e 1 aresta, então m = n − 1 continua valendo",
                why:
                  "<p>Circular: m = n − 1 é o que se quer provar para n + 1, e a HI só pode ser aplicada " +
                  "depois de mostrar que o objeto restante é uma árvore de n vértices.</p>",
              },
            ],
            { tag: "A hipótese de indução só vale para árvores" }
          ),
        VIEW,
        function (svg) {
          caption(svg, "após remover a folha", "n = 4 · m = 3 = n − 1 (pela HI)");
          G.draw(svg, TREE, {
            view: VIEW,
            shownNodes: ["1", "2", "3", "4"],
            shown: ["t12", "t13", "t24"],
            marked: ["1", "2", "3", "4"],
          });
        }
      ),
      G.svgStep(
        "Indução: devolva a folha e conclua",
        "<p>Devolver a folha soma 1 vértice e 1 aresta: de (4, 3) vamos a (5, 4). " +
          "Como 4 = 5 − 1, a tese vale para n + 1 e a indução fecha. " +
          "Erro comum: invocar a HI no mesmo n que se quer provar, sem o movimento n → n + 1.</p>",
        VIEW,
        function (svg) {
          caption(svg, "indução em n — conclusão", "n = 5 · m = 4 = n − 1 ✓");
          G.draw(svg, TREE, {
            view: VIEW,
            marked: ["1", "2", "3", "4"],
            active: ["5"],
            activeEdges: ["t25"],
          });
        }
      ),
      {
        title: "Limites de arestas com o lema",
        body:
          "<p>Grafo simples, n = 10, k = 5 componentes. Mínimo: floresta, m = n − k = 5. " +
          "Máximo: um K<sub>6</sub> e 4 isolados, m = C(6, 2) = 15. " +
          "Como ∑ deg = 2m, soma 10 é possível (m = 5) e soma &gt; 100 é impossível (m ≤ 15).</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            ask(host, {
              pergunta: "Com n = 10 e k = 5 componentes, um grafo simples pode ter m = 4 arestas?",
              dica: "Quantas arestas custa, no mínimo, manter 5 componentes conexos com 10 vértices?",
              resposta:
                "<p><b>Não.</b> Cada componente com p vértices precisa de pelo menos p − 1 arestas; " +
                "somando, m ≥ n − k = 10 − 5 = 5. Com 4 arestas sobrariam mais de 5 componentes.</p>",
            });
            EX.Content.table(host, {
              headers: ["pergunta", "conta", "veredito"],
              rows: [
                ["m = 4?", "4 < n − k = 5", { html: "<span class='no'>impossível</span>" }],
                ["∑ deg = 10?", "2m = 10 ⇒ m = 5 (mínimo)", { html: "<span class='ok'>possível</span> · 5 cópias de K₂" }],
                ["∑ deg > 100?", "m > 50, mas m ≤ 15", { html: "<span class='no'>impossível</span>" }],
              ],
              activeRow: 1,
            });
            EX.Content.callout(host, {
              kind: "warn",
              title: "Erro comum",
              html:
                "Aplicar C(n, 2) direto e responder 45: com k = 5 componentes o máximo é " +
                "C(n − k + 1, 2) = C(6, 2) = 15. Descontar os componentes é parte da conta.",
            });
          },
        },
      },
      {
        title: "Exemplo de prova: m ≤ 3n − 6",
        body:
          "<p>Não é a aula de planaridade. É o <span class='accent'>esqueleto</span> de uma prova que a prova cobra: " +
          "hipóteses (simples, conexo, planar, m &gt; 1) → Euler f = m − n + 2 → toda face tem grau ≥ 3 ⇒ 2m ≥ 3f → álgebra m ≤ 3n − 6. " +
          "K<sub>5</sub> tem m = 10 e 3n − 6 = 9: se fosse planar, contradiria o limite.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.table(host, {
              headers: ["#", "peça da cadeia"],
              rows: [
                ["1", "simples + m > 1 ⇒ n ≥ 3"],
                ["2", "Euler: n − m + f = 2  ⇒  f = m − n + 2"],
                ["3", "simples ⇒ deg(face) ≥ 3  ⇒  2m ≥ 3f  ⇒  f ≤ 2m/3"],
                ["4", "m − n + 2 ≤ 2m/3  ⇒  m ≤ 3n − 6"],
              ],
              activeRow: 3,
            });
            EX.Content.callout(host, {
              kind: "warn",
              title: "Fora deste tópico",
              html:
                "Faces, dual e Kuratowski ficam em planaridade. Aqui o limite só ilustra hipótese → lema → álgebra. " +
                "Erro: usar m ≤ 3n − 6 em multigrafo (laço ou paralela) ou com n = 2, onde 3n − 6 = 0 e m = 1 já estoura. " +
                "Desconexo <b>não</b> é problema: a prova usa Euler num grafo conexo, mas o limite sobrevive — " +
                "acrescentar arestas até conectar só faz m crescer.",
            });
          },
        },
      },
      G.svgStep(
        "V/F: paridade de graus",
        "<p>Os dois contraexemplos do tópico, agora lado a lado: " +
          "C<sub>4</sub> tem quatro graus pares e <span class='accent'>zero</span> ímpares; " +
          "K<sub>2</sub> tem zero pares e dois ímpares. " +
          "Os dois obedecem ao lema (8 = 2·4 e 2 = 2·1) e mesmo assim se completam: " +
          "é K₂ que refuta “sempre existe grau par” e é C₄ que refuta “sempre existe grau ímpar”. " +
          "Justificar V é invocar o lema; justificar F é nomear o grafo <em>e</em> os graus.</p>",
        VIEW,
        function (svg) {
          caption(svg, "dois contraexemplos, um enquadramento", "C₄: n = 4, m = 4, ∑ deg = 8   ·   K₂: n = 2, m = 1, ∑ deg = 2");
          G.draw(svg, withNotes(PARITY, {
            a: "d=2", b: "d=2", c: "d=2", d: "d=2", u: "d=1", v: "d=1",
          }), {
            view: VIEW,
            marked: ["a", "b", "c", "d"],
            active: ["u", "v"],
          });
          svg.label(235, 96, "C₄ · 4 pares · 0 ímpares", { size: 13, mono: false, color: "var(--ink-dim)" });
          svg.label(600, 96, "K₂ · 0 pares · 2 ímpares", { size: 13, mono: false, color: "var(--ink-dim)" });
        }
      ),
      {
        title: "As cinco afirmativas",
        body:
          "<p>Mesmo enunciado da prova: G simples não dirigido. Sem justificativa a linha zera. " +
          "Pratique as duas direções: o lema prova (a); K<sub>2</sub> e C<sub>4</sub> refutam o resto.</p>" +
          G.choice(
            "Feche a tabela e decida (d): “sempre existe vértice de grau ímpar” é V ou F?",
            [
              {
                text: "<b>F</b> — C<sub>4</sub> não tem nenhum grau ímpar",
                ok: true,
                why:
                  "<p>O lema garante que a <em>quantidade</em> de graus ímpares é par, e <b>zero é par</b>. " +
                  "Um grafo pode não ter nenhum: C₄ (todos 2) ou o vértice isolado (grau 0).</p>",
              },
              {
                text: "<b>V</b> — pelo lema, os ímpares vêm sempre aos pares, logo existem",
                why:
                  "<p>Aqui mora a armadilha: “o número de ímpares é par” não diz que esse número é ≥ 2. " +
                  "Ele pode ser 0, e 0 é par. O lema limita a paridade da contagem, não a existência.</p>",
              },
              {
                text: "<b>V</b> — K<sub>2</sub> tem dois vértices de grau ímpar",
                why:
                  "<p>K₂ é um exemplo, e exemplo não prova “sempre”. Para um enunciado universal, " +
                  "um único contraexemplo (C₄) já encerra o caso.</p>",
              },
            ],
            { tag: "Escolha e só então confira" }
          ),
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.table(host, {
              headers: ["#", "afirmativa", "V/F", "justificativa"],
              rows: [
                [
                  "a",
                  "nº de graus ímpares é sempre par",
                  { html: "<span class='ok'>V</span>" },
                  "∑ ímpar tem de ser par, pois ∑ = 2m",
                ],
                [
                  "b",
                  "nº de graus pares é sempre ímpar",
                  { html: "<span class='no'>F</span>" },
                  "C₄: 4 pares (ou K₂: 0 pares)",
                ],
                [
                  "c",
                  "sempre existe grau par",
                  { html: "<span class='no'>F</span>" },
                  "K₂ (graus 1, 1) ou K₄ (3-regular)",
                ],
                [
                  "d",
                  "sempre existe grau ímpar",
                  { html: "<span class='no'>F</span>" },
                  "C₄, ou um único isolado (grau 0)",
                ],
                [
                  "e",
                  "ímpares = pares sempre",
                  { html: "<span class='no'>F</span>" },
                  "C₄ (0 ímpares, 4 pares)",
                ],
              ],
              activeRow: 0,
            });
            EX.Content.callout(host, {
              kind: "danger",
              title: "Erro comum",
              html:
                "Marcar V/F pelo desenho que veio à cabeça. Só (a) é teorema; as outras quatro " +
                "caem com <b>um</b> contraexemplo cada — e o contraexemplo precisa vir escrito com n, m e graus.",
            });
          },
        },
      },
      G.domStep(
        "Síntese: checklist de justificativa",
        "<p>Técnica certa mais cadeia completa: o <span class='accent'>checklist</span> ao lado. " +
          "Um exemplo não prova ∀; um G sem números não refuta. " +
          "Provar e refutar são ofícios distintos — a prova pede os dois.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["técnica", "quando", "erro típico"],
            rows: [
              ["direta", "a propriedade aplica-se ao objeto", "um desenho no lugar de ∀"],
              ["construção", "o enunciado é “existe”", "não conferir a propriedade no objeto"],
              ["contradição", "a negação quebra um lema", "absurdo que não usa a hipótese"],
              ["contraexemplo", "refutar “sempre” / V/F falso", "grafo vago, sem n, m, graus"],
              ["indução", "enunciado em n ou m", "HI no mesmo n, sem passo"],
            ],
          });
          G.checklist(host, [
            { text: "hipótese copiada do enunciado (simples? conexo? n, k, m > 1?)", cls: "ok" },
            { text: "propriedade nomeada (aperto de mãos, floresta, Euler, definição)", cls: "ok" },
            { text: "conclusão que essa propriedade realmente autoriza", cls: "ok" },
            { text: "verificação: conta, grafo concreto com n, m e graus, ou caso n mínimo", cls: "ok" },
            { text: "se o enunciado é universal, não entreguei um exemplo no lugar do argumento", cls: "ok" },
          ], { title: "Checklist (válida se as cinco batem)" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-tecnicas-prova",
    num: "02",
    subject: "Grafos",
    section: "Preliminares",
    title: "Técnicas de prova em grafos",
    type: "conceitual",
    tags: [
      "prova",
      "lema",
      "construção",
      "contradição",
      "contraexemplo",
      "indução",
      "aperto de mãos",
      "paridade",
      "limites",
      "planaridade",
    ],
    hubDesc: "Direta, construção, contradição, contraexemplo e indução com o lema do aperto de mãos e V/F de graus.",
    statement:
      "Pratique provar e refutar em Grafos: roteiro hipótese → propriedade → conclusão → verificação, " +
      "lema do aperto de mãos, limites de arestas, o esqueleto de m ≤ 3n − 6 e as afirmativas V/F de paridade.",
    provenance: {
      kind: "conceito",
      sourceId: "slides-01-provas",
      label: "Preliminares — técnicas de prova e paridade de graus",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
