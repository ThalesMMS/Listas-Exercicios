/*
 * gr-isomorfismo.js — Fundamentos: isomorfismo, invariantes, subgrafos
 * induzidos e geradores. Fonte lógica: isomorfismo-subgrafo (slides 05).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * Clona o spec acrescentando campos por vértice (note, title, ...).
   * As coordenadas nunca mudam entre passos: só as anotações e os destaques.
   */
  function withNodes(base, extra) {
    extra = extra || {};
    return {
      nodes: base.nodes.map(function (n) {
        var c = G.clone(n);
        var add = extra[n.id];
        if (add) {
          for (var k in add) {
            if (Object.prototype.hasOwnProperty.call(add, k)) c[k] = add[k];
          }
        }
        return c;
      }),
      edges: base.edges,
    };
  }

  var gIso = {
    nodes: [
      { id: "1", x: 140, y: 120, title: "1 — grau 3: o único vértice de G com três arestas" },
      { id: "2", x: 320, y: 80, title: "2 — grau 2, dentro do triângulo" },
      { id: "3", x: 320, y: 220, title: "3 — grau 2, dentro do triângulo" },
      { id: "4", x: 200, y: 320, title: "4 — grau 1: o pendente de G" },
    ],
    edges: [
      { from: "1", to: "2", id: "g12", title: "aresta do triângulo de G" },
      { from: "2", to: "3", id: "g23", title: "aresta do triângulo de G" },
      { from: "3", to: "1", id: "g31", title: "aresta do triângulo de G" },
      { from: "1", to: "4", id: "g14", title: "aresta pendente de G: sai do vértice de grau 3" },
    ],
  };

  var hIso = {
    nodes: [
      { id: "A", x: 500, y: 80, title: "A — grau 2, dentro do triângulo" },
      { id: "B", x: 660, y: 180, title: "B — grau 2, dentro do triângulo" },
      { id: "C", x: 500, y: 280, title: "C — grau 3: o único vértice de H com três arestas" },
      { id: "D", x: 620, y: 340, title: "D — grau 1: o pendente de H" },
    ],
    edges: [
      { from: "A", to: "B", id: "hab", title: "aresta do triângulo de H" },
      { from: "B", to: "C", id: "hbc", title: "aresta do triângulo de H" },
      { from: "C", to: "A", id: "hca", title: "aresta do triângulo de H" },
      { from: "C", to: "D", id: "hcd", title: "aresta pendente de H: sai do vértice de grau 3" },
    ],
  };

  var g1 = {
    nodes: [
      { id: "P", x: 100, y: 80, title: "folha ligada ao vértice de grau 3" },
      { id: "Q", x: 280, y: 80, title: "segunda folha ligada ao MESMO vértice de grau 3" },
      { id: "A", x: 190, y: 180, title: "grau 3 de G₁ — vizinhos de graus 1, 1 e 3" },
      { id: "B", x: 190, y: 300, title: "grau 3 de G₁ — vizinhos de graus 3, 2 e 2" },
      { id: "C", x: 90, y: 360, title: "grau 2, no triângulo B–C–D" },
      { id: "D", x: 290, y: 360, title: "grau 2, no triângulo B–C–D" },
    ],
    edges: [
      { from: "A", to: "P", id: "1ap" }, { from: "A", to: "Q", id: "1aq" },
      { from: "A", to: "B", id: "1ab" },
      { from: "B", to: "C", id: "1bc" }, { from: "B", to: "D", id: "1bd" },
      { from: "C", to: "D", id: "1cd" },
    ],
  };

  var g2 = {
    nodes: [
      { id: "P", x: 470, y: 80, title: "folha ligada ao vértice de grau 3 (A)" },
      { id: "A", x: 560, y: 160, title: "grau 3 de G₂ — vizinhos de graus 1, 2 e 3" },
      { id: "B", x: 480, y: 250, title: "grau 2, no triângulo A–B–C" },
      { id: "C", x: 640, y: 250, title: "grau 3 de G₂ — vizinhos de graus 3, 2 e 2" },
      { id: "D", x: 560, y: 340, title: "grau 2, ligando C à folha Q" },
      { id: "Q", x: 680, y: 360, title: "folha ligada a D, e não a um vértice de grau 3" },
    ],
    edges: [
      { from: "P", to: "A", id: "2pa" }, { from: "A", to: "B", id: "2ab" },
      { from: "A", to: "C", id: "2ac" },
      { from: "B", to: "C", id: "2bc" }, { from: "C", to: "D", id: "2cd" },
      { from: "D", to: "Q", id: "2dq" },
    ],
  };

  var host = {
    nodes: [
      { id: "A", x: 180, y: 120, title: "A — vizinhos B e D" },
      { id: "B", x: 400, y: 80, title: "B — vizinhos A, C, D e E" },
      { id: "C", x: 620, y: 120, title: "C — vizinhos B e E; é o vértice que vamos apagar" },
      { id: "D", x: 280, y: 300, title: "D — vizinhos A, B e E" },
      { id: "E", x: 520, y: 300, title: "E — vizinhos B, C e D" },
    ],
    edges: [
      { from: "A", to: "B", id: "ab" },
      { from: "B", to: "C", id: "bc", title: "incidente a C: morre junto com C" },
      { from: "A", to: "D", id: "ad" },
      { from: "B", to: "D", id: "bd" },
      { from: "B", to: "E", id: "be" },
      { from: "D", to: "E", id: "de" },
      { from: "C", to: "E", id: "ce", title: "incidente a C: morre junto com C" },
    ],
  };

  function both(svg, left, right, oL, oR) {
    G.draw(svg, left, oL);
    G.draw(svg, right, oR);
  }

  function names(svg, leftText, rightText) {
    svg.label(230, 34, leftText, { size: 14, color: "var(--ink)" });
    svg.label(580, 34, rightText, { size: 14, color: "var(--ink)" });
  }

  function build() {
    return [
      G.svgStep(
        "Mesma estrutura, outros nomes",
        "<p>G (1–4) e H (A–D) não coincidem no papel: posições, nomes e comprimentos de linha são diferentes. " +
          "Ainda assim a forma é a mesma — um triângulo com um pendente. " +
          "<span class='accent'>Isomorfismo</span> é essa equivalência estrutural, e o desenho não faz parte dela.</p>",
        VIEW,
        function (svg) {
          names(svg, "G", "H");
          both(svg, gIso, hIso, { view: VIEW }, { view: VIEW });
        }
      ),
      G.svgStep(
        "A definição: bijeção que preserva adjacência",
        "<p>Uma bijeção φ: V(G) → V(H) é isomorfismo quando " +
          "<span class='formula'>uv ∈ E(G) ⇔ φ(u)φ(v) ∈ E(H)</span>. " +
          "São duas exigências: φ é bijeção (todo vértice tem um e só um par) e a <em>ida e volta</em> das arestas — " +
          "não basta levar aresta em aresta, é preciso que não-aresta vire não-aresta. " +
          "Repare que φ é bijeção de <em>vértices</em>: o que ela preserva é adjacência (vértice com vértice), " +
          "e é daí que a correspondência entre as arestas cai de graça.</p>",
        VIEW,
        function (svg) {
          names(svg, "G: triângulo + pendente", "H: triângulo + pendente");
          both(
            svg, gIso, hIso,
            { view: VIEW, focus: true, active: ["1", "2", "3"], activeEdges: ["g12", "g23", "g31"] },
            { view: VIEW, focus: true, active: ["A", "B", "C"], activeEdges: ["hab", "hbc", "hca"] }
          );
        }
      ),
      G.domStep(
        "Invariantes: necessários, não suficientes",
        "<p>Antes de caçar a bijeção, use os filtros baratos. Se G ≅ H então |V|, |E|, número de componentes e a " +
          "<span class='accent'>sequência de graus</span> coincidem. " +
          "Falhar em <em>qualquer</em> um já recusa o isomorfismo — e isso é uma refutação completa. " +
          "Passar em todos, porém, não prova nada ainda.</p>" +
          G.choice(
            "Os quatro invariantes de G e H batem. O que isso autoriza a escrever na prova?",
            [
              {
                text: "Nada ainda — falta exibir φ",
                ok: true,
                why:
                  "<p>Invariante é condição <em>necessária</em>: coincidir é passar no filtro, não provar. " +
                  "Daqui a quatro passos aparece um par que bate em todos os quatro e mesmo assim não é isomorfo.</p>",
              },
              {
                text: "Que G ≅ H, porque nenhum invariante os separa",
                why:
                  "<p>Essa é a inversão clássica: usar a necessária como se fosse suficiente. " +
                  "“Não achei diferença” não é o mesmo que “não existe diferença”.</p>",
              },
              {
                text: "Que |E(G)| = |E(H)|, e isso já garante a bijeção entre arestas",
                why:
                  "<p>A contagem fecha, mas contar não é corresponder: a bijeção precisa levar cada aresta " +
                  "de G numa aresta de H, e K₃ mais um isolado tem os mesmos |V| e |E| de um caminho P₄ " +
                  "sem ser isomorfo a ele.</p>",
              },
            ],
            { tag: "Direção da inferência" }
          ),
        function (hostEl) {
          EX.Content.table(hostEl, {
            headers: ["invariante", "G", "H", "bate?"],
            rows: [
              ["|V|", "4", "4", { html: "<span class='ok'>sim</span>" }],
              ["|E|", "4", "4", { html: "<span class='ok'>sim</span>" }],
              ["componentes", "1", "1", { html: "<span class='ok'>sim</span>" }],
              ["graus (ordenado)", "3,2,2,1", "3,2,2,1", { html: "<span class='ok'>sim</span>" }],
            ],
            activeRow: 3,
          });
          EX.Content.callout(hostEl, {
            kind: "warn",
            title: "Direção da inferência",
            html:
              "Invariante diferente ⇒ <b>não</b> isomorfos (prova encerrada). " +
              "Invariantes iguais ⇒ <b>talvez</b>; ainda é preciso exibir φ. " +
              "Inverter essas duas direções é o erro mais caro do tópico.",
          });
        }
      ),
      G.svgStep(
        "Exemplo: construir φ pelos graus raros",
        "<p>Um isomorfismo preserva grau, então grau 3 só pode ir em grau 3 e grau 1 só pode ir em grau 1. " +
          "G e H têm um de cada: <span class='accent'>φ(1) = C</span> e <span class='accent'>φ(4) = D</span> não são escolhas, são obrigações. " +
          "E a aresta que liga os dois já confere: {1,4} vira {C,D}, em foco nos dois desenhos. " +
          "Se o pendente de H saísse de um vértice de grau 2, a construção morreria aqui.</p>",
        VIEW,
        function (svg) {
          names(svg, "G", "H");
          both(
            svg,
            withNodes(gIso, { "1": { note: "d=3 → C" }, "4": { note: "d=1 → D" } }),
            withNodes(hIso, { C: { note: "d=3" }, D: { note: "d=1" } }),
            { view: VIEW, focus: true, active: ["1", "4"], activeEdges: ["g14"] },
            { view: VIEW, focus: true, active: ["C", "D"], activeEdges: ["hcd"] }
          );
        }
      ),
      G.svgStep(
        "Os dois vértices de grau 2 fecham a bijeção",
        "<p>Sobram 2 e 3 em G, A e B em H — todos de grau 2 e todos no triângulo. " +
          "Tome <span class='accent'>φ(2) = A e φ(3) = B</span>. " +
          "(A troca também funcionaria: o triângulo é simétrico, e um par de grafos pode ter mais de um isomorfismo.)</p>",
        VIEW,
        function (svg) {
          names(svg, "G", "H");
          both(
            svg,
            withNodes(gIso, {
              "1": { note: "→ C" }, "2": { note: "→ A" },
              "3": { note: "→ B" }, "4": { note: "→ D" },
            }),
            hIso,
            { view: VIEW, active: ["2", "3"], marked: ["1", "4"] },
            { view: VIEW, active: ["A", "B"], marked: ["C", "D"] }
          );
        }
      ),
      G.domStep(
        "Verificação: aresta por aresta",
        "<p>Uma bijeção só vira prova depois de conferida nas quatro arestas. " +
          "Como |E(G)| = |E(H)| = 4 e as quatro imagens caem em arestas distintas de H, a volta (⇐) também está garantida: " +
          "não sobrou aresta em H para ser imagem de uma não-aresta.</p>",
        function (hostEl) {
          EX.Content.table(hostEl, {
            headers: ["aresta de G", "imagem por φ", "existe em H?"],
            rows: [
              ["{1,2}", "{C,A}", { html: "<span class='ok'>sim</span>" }],
              ["{2,3}", "{A,B}", { html: "<span class='ok'>sim</span>" }],
              ["{3,1}", "{B,C}", { html: "<span class='ok'>sim</span>" }],
              ["{1,4}", "{C,D}", { html: "<span class='ok'>sim</span>" }],
            ],
            activeRow: 3,
          });
          EX.Content.callout(hostEl, {
            kind: "tip",
            title: "Conclusão",
            html: "φ = {1↦C, 2↦A, 3↦B, 4↦D} é isomorfismo: <b>G ≅ H</b>, o mesmo grafo a menos de rótulo.",
          });
        }
      ),
      G.svgStep(
        "Armadilha: os invariantes batem",
        "<p>Agora dois grafos diferentes. G₁ e G₂ têm n = 6, m = 6, um componente e a mesma sequência de graus " +
          "<span class='accent'>3, 3, 2, 2, 1, 1</span>. " +
          "Todos os filtros do passo 3 passam — e mesmo assim eles <span class='no'>não</span> são isomorfos. " +
          "É aqui que a prova separa quem decorou o filtro de quem entendeu a definição.</p>" +
          G.ask(
            "Antes de virar o passo: ache <em>uma</em> diferença estrutural entre G₁ e G₂.",
            "<p>As folhas moram em lugares diferentes. Em <b>G₁</b> as duas folhas (P e Q) penduram no " +
              "<em>mesmo</em> vértice de grau 3, o A. Em <b>G₂</b> elas penduram em vértices distintos: " +
              "P em A (grau 3) e Q em D (grau 2). " +
              "Logo nenhum vértice de G₂ tem duas folhas por vizinhas — e o A de G₁ fica sem imagem possível.</p>",
            {
              tag: "Preveja",
              hint: "<p>Os dois grafos têm duas folhas cada. Em cada grafo, a quem elas se penduram?</p>",
              reveal: "Conferir",
            }
          ),
        VIEW,
        function (svg) {
          names(svg, "G₁ · graus 3,3,2,2,1,1", "G₂ · graus 3,3,2,2,1,1");
          both(
            svg,
            withNodes(g1, {
              A: { note: "d=3" }, B: { note: "d=3" },
              P: { note: "d=1" }, Q: { note: "d=1" },
            }),
            withNodes(g2, {
              A: { note: "d=3" }, C: { note: "d=3" },
              P: { note: "d=1" }, Q: { note: "d=1" },
            }),
            { view: VIEW, highlight: ["A", "B"] },
            { view: VIEW, highlight: ["A", "C"] }
          );
        }
      ),
      G.svgStep(
        "O que decide: a vizinhança do grau 3",
        "<p>Em G₁ basta <em>exibir</em> um vértice: A tem grau 3 e <span class='accent'>duas</span> folhas por vizinhas (P e Q). " +
          "Em G₂ a afirmação é universal — precisa ser conferida nos <em>dois</em> vértices de grau 3, A e C. " +
          "Por isso os dois estão acesos à direita, cada um com a vizinhança inteira: " +
          "A tem uma única folha, P — seus outros dois vizinhos, B e C, têm graus 2 e 3; " +
          "C não tem folha nenhuma, porque seus vizinhos A, B e D têm graus 3, 2 e 2.</p>" +
          "<p>A outra folha de G₂, Q, é a única apagada — e apagada de propósito: ela pendura em D, " +
          "<em>fora</em> das duas vizinhanças, ou seja, não é vizinha de nenhum vértice de grau 3. " +
          "Como φ preserva grau <em>e</em> vizinhança, o vértice A de G₁ fica sem imagem possível — logo não há isomorfismo.</p>",
        VIEW,
        function (svg) {
          names(svg, "G₁ · duas folhas em A", "G₂ · A tem 1 folha, C tem 0");
          both(
            svg,
            withNodes(g1, { P: { note: "folha" }, Q: { note: "folha" } }),
            withNodes(g2, { P: { note: "folha" }, Q: { note: "folha, longe do grau 3" } }),
            {
              view: VIEW,
              // conjunto explícito: A e as duas folhas que o texto manda contar
              focusNodes: ["A", "P", "Q"],
              active: ["A"],
              highlight: ["P", "Q"],
              activeEdges: ["1ap", "1aq"],
            },
            {
              // a afirmação é sobre TODO vértice de grau 3 de G₂: A e C precisam
              // ficar visíveis com a vizinhança completa. Só Q, que está fora das
              // duas vizinhanças, escurece — e é exatamente esse o argumento.
              view: VIEW,
              focusNodes: ["A", "B", "C", "D", "P"],
              active: ["A", "C"],
              highlight: ["P"],
              activeEdges: ["2pa", "2ab", "2ac", "2bc", "2cd"],
            }
          );
        }
      ),
      G.domStep(
        "Invariante refinado: graus dos vizinhos",
        "<p>Quando a sequência de graus empata, refine: compare a <em>multiconjunto de graus dos vizinhos</em> " +
          "de cada vértice. É ainda um invariante — logo, ainda serve só para refutar — mas costuma bastar na prova.</p>",
        function (hostEl) {
          EX.Content.table(hostEl, {
            headers: ["vértice de grau 3", "graus dos vizinhos", "em qual grafo"],
            rows: [
              ["A", "1, 1, 3", "G₁"],
              ["B", "3, 2, 2", "G₁"],
              ["A", "1, 2, 3", "G₂"],
              ["C", "3, 2, 2", "G₂"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(hostEl, {
            kind: "danger",
            title: "Erro comum",
            html:
              "Concluir “são isomorfos” porque a sequência de graus bate. " +
              "A sequência é <b>necessária</b>, nunca suficiente: {1,1,3} não aparece em G₂, " +
              "e um único vértice sem imagem já mata a bijeção.",
          });
        }
      ),
      G.svgStep(
        "Subgrafo: apagar um vértice leva as arestas junto",
        "<p>H ⊆ G quando V(H) ⊆ V(G) e E(H) ⊆ E(G) — com a restrição de que toda aresta de H tenha os dois extremos em V(H). " +
          "Por isso apagar C obriga a apagar também BC e CE: <span class='accent'>aresta não vive sem os dois extremos</span>. " +
          "As duas condenadas estão acesas.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, host, {
            view: VIEW,
            focus: true,
            active: ["C"],
            highlight: ["B", "E"],
            activeEdges: ["bc", "ce"],
          });
        }
      ),
      G.svgStep(
        "G − C: o resultado da remoção",
        "<p>Some C e as duas arestas incidentes. Sobra um subgrafo com 4 vértices e 5 arestas — " +
          "e ele é <span class='accent'>induzido</span> por {A,B,D,E}, porque toda aresta original entre esses quatro " +
          "continua presente. Nada foi removido por escolha, só por consequência.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, host, {
            view: VIEW,
            shownNodes: ["A", "B", "D", "E"],
            shown: ["ab", "ad", "bd", "be", "de"],
            marked: ["A", "B", "D", "E"],
          });
        }
      ),
      G.svgStep(
        "Induzido: escolho vértices, as arestas vêm de graça",
        "<p>O induzido por {A,B,D} guarda <em>todas</em> as arestas originais entre eles: AB, AD e BD. " +
          "Não há liberdade de escolha — dado o conjunto de vértices, o subgrafo induzido é único. " +
          "É por isso que “induzido” aparece em enunciados de clique e de conjunto independente.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, host, {
            view: VIEW,
            shownNodes: ["A", "B", "D"],
            shown: ["ab", "ad", "bd"],
            marked: ["A", "B", "D"],
          });
        }
      ),
      G.svgStep(
        "Gerador: mantenho V inteiro e escolho arestas",
        "<p>Um subgrafo <span class='accent'>gerador</span> (spanning) fica com V completo — os cinco vértices — " +
          "e só perde arestas. Aqui saíram BC e CE. " +
          "Não é induzido: entre B e C a aresta original existia e foi omitida por escolha. " +
          "Árvore geradora é o caso em que o gerador é conexo e acíclico — não é o caso aqui, " +
          "porque C ficou isolado.</p>" +
          G.choice(
            "Este subgrafo (V inteiro, sem BC e sem CE) é subgrafo <em>induzido</em> de G?",
            [
              {
                text: "Não — B e C continuam presentes e a aresta BC de G sumiu",
                ok: true,
                why:
                  "<p>Induzido por S exige <em>todas</em> as arestas de G com os dois extremos em S. " +
                  "Aqui S = V, então o induzido seria o próprio G, com as sete arestas.</p>",
              },
              {
                text: "É — todo subgrafo gerador é induzido, porque guarda V inteiro",
                why:
                  "<p>Guardar V inteiro é a definição de gerador, não a de induzido. " +
                  "As duas coincidem só quando o gerador também guarda todas as arestas, isto é, quando é o próprio G.</p>",
              },
              {
                text: "Não dá para decidir sem saber se ele é conexo",
                why:
                  "<p>Conexidade não entra na definição de induzido — que é uma condição sobre arestas, " +
                  "não sobre caminhos. Basta procurar um par de vértices presentes cuja aresta original tenha sumido.</p>",
              },
            ],
            { tag: "Teste do induzido" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, host, {
            view: VIEW,
            shown: ["ab", "ad", "bd", "be", "de"],
            marked: ["A", "B", "C", "D", "E"],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Isomorfismo de grafos não tem algoritmo polinomial conhecido para o caso geral — e também não se sabe " +
          "se o problema é NP-completo. Na prática os invariantes filtram, mas quem decide é a bijeção. " +
          "E, nos subgrafos, o que muda é <em>qual conjunto você escolhe e qual vem por consequência</em>.</p>",
        function (hostEl) {
          EX.Content.table(hostEl, {
            headers: ["", "induzido por S ⊆ V", "gerador"],
            rows: [
              ["você escolhe", "os vértices S", "as arestas"],
              ["vem por consequência", "todas as arestas dentro de S", "V inteiro, sempre"],
              ["|V| do resultado", "|S|", "|V(G)|"],
              ["exemplo típico", "clique, conjunto independente", "árvore geradora, AGM"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(hostEl, {
            kind: "warn",
            title: "Teste rápido",
            html:
              "Achou dois vértices do subgrafo que eram adjacentes em G e cuja aresta sumiu? " +
              "Então <b>não</b> é induzido. Faltou algum vértice de G? Então não é gerador.",
          });
          G.checklist(hostEl, [
            { text: "comparei |V|, |E|, componentes e a sequência de graus — se um falha, acabou: não são isomorfos", cls: "ok" },
            { text: "empatou? refinei pelos graus dos vizinhos, ciclos e pendentes", cls: "ok" },
            { text: "para afirmar G ≅ H, exibi φ e conferi TODAS as arestas nas duas direções", cls: "ok" },
            { text: "não escrevi “são isomorfos” só porque nenhum invariante os separou", cls: "ok" },
            { text: "subgrafo induzido = escolho vértices; gerador = mantenho V e escolho arestas", cls: "ok" },
          ], { title: "Checklist" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-isomorfismo",
    num: "03",
    subject: "Grafos",
    section: "Fundamentos",
    title: "Isomorfismo e subgrafos",
    type: "conceitual",
    tags: ["isomorfismo", "invariantes", "subgrafo", "induzido", "gerador"],
    hubDesc: "Quando dois desenhos são o mesmo grafo, e a diferença entre induzido e gerador.",
    statement: "Entenda isomorfismo como bijeção de vértices que preserva adjacência, o papel dos invariantes e a diferença entre subgrafo induzido e gerador.",
    provenance: {
      kind: "conceito",
      sourceId: "isomorfismo-subgrafo",
      label: "Isomorfismo e subgrafos",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
