/*
 * gr-definicao.js — Fundamentos: G=(V,E), direção, adjacência, incidência,
 * vizinhança, graus e tipos. Fonte lógica: definicao-grafo (slides 01).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * Clona o spec acrescentando campos por vértice (note/title/dist/...).
   * As coordenadas nunca mudam: o layout fica estável entre passos e só
   * variam as anotações e os destaques.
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

  var simple = {
    nodes: [
      { id: "A", x: 180, y: 140, title: "A — vizinhança {B, D}, grau 2" },
      { id: "B", x: 400, y: 90, title: "B — vizinhança {A, C, D, E}, grau 4 (o maior daqui)" },
      { id: "C", x: 620, y: 140, title: "C — vizinhança {B}, grau 1: vértice pendente" },
      { id: "D", x: 300, y: 310, title: "D — vizinhança {A, B, E}, grau 3" },
      { id: "E", x: 520, y: 310, title: "E — vizinhança {B, D}, grau 2" },
    ],
    edges: [
      { from: "A", to: "B", id: "ab", title: "{A,B}: incidente a A e a B; torna A e B adjacentes" },
      { from: "B", to: "C", id: "bc", title: "{B,C}: única aresta de C — por isso C tem grau 1" },
      { from: "A", to: "D", id: "ad", title: "{A,D}: adjacente a {A,B}, porque as duas tocam A" },
      { from: "B", to: "D", id: "bd", title: "{B,D}: fecha o triângulo A–B–D" },
      { from: "B", to: "E", id: "be", title: "{B,E}: incidente a B e a E" },
      { from: "D", to: "E", id: "de", title: "{D,E}: incidente a D e a E" },
    ],
  };

  var withLoop = {
    nodes: [
      { id: "A", x: 200, y: 210, title: "A — laço + duas paralelas: grau 4 (o laço vale 2)" },
      { id: "B", x: 480, y: 120, title: "B — duas paralelas para A e a aresta para C: grau 3" },
      { id: "C", x: 560, y: 300, title: "C — grau 1" },
    ],
    edges: [
      { from: "A", to: "A", id: "loop", title: "laço em A: os dois extremos são A; soma 2 ao grau" },
      { from: "A", to: "B", id: "ab1", title: "paralela 1 de {A,B}" },
      { from: "A", to: "B", id: "ab2", title: "paralela 2 de {A,B}: mesmo par, aresta diferente" },
      { from: "B", to: "C", id: "bc", title: "{B,C}" },
    ],
  };

  var directed = {
    nodes: [
      { id: "P", x: 200, y: 200, title: "P — saída 2, entrada 0: só é origem de arcos" },
      { id: "F", x: 560, y: 120, title: "F — entrada 1, saída 0" },
      { id: "N", x: 560, y: 300, title: "N — entrada 1, saída 0" },
    ],
    edges: [
      { from: "P", to: "F", id: "pf", title: "arco (P,F): par ORDENADO; (F,P) não existe" },
      { from: "P", to: "N", id: "pn", title: "arco (P,N)" },
    ],
  };

  var complete = {
    nodes: [
      { id: "1", x: 200, y: 120, title: "grau 3 = n − 1, como todo vértice de K4" },
      { id: "2", x: 560, y: 120, title: "grau 3 = n − 1" },
      { id: "3", x: 200, y: 300, title: "grau 3 = n − 1" },
      { id: "4", x: 560, y: 300, title: "grau 3 = n − 1" },
    ],
    edges: [
      { from: "1", to: "2" }, { from: "1", to: "3" }, { from: "1", to: "4" },
      { from: "2", to: "3" }, { from: "2", to: "4" }, { from: "3", to: "4" },
    ],
  };

  var bip = {
    nodes: [
      { id: "U1", x: 180, y: 130, color: 0, title: "lado V1 — só se liga a W1, W2, W3" },
      { id: "U2", x: 180, y: 300, color: 0, title: "lado V1 — nenhuma aresta chega a U1" },
      { id: "W1", x: 580, y: 100, color: 1, title: "lado V2 — só se liga a U1 e U2" },
      { id: "W2", x: 580, y: 215, color: 1, title: "lado V2" },
      { id: "W3", x: 580, y: 330, color: 1, title: "lado V2" },
    ],
    edges: [
      { from: "U1", to: "W1" }, { from: "U1", to: "W2" }, { from: "U1", to: "W3" },
      { from: "U2", to: "W1" }, { from: "U2", to: "W2" }, { from: "U2", to: "W3" },
    ],
  };

  function caption(svg, text) {
    svg.label(380, 32, text, { size: 14, color: "var(--ink)" });
  }

  function build() {
    return [
      G.svgStep(
        "G é o par (V, E)",
        "<p>Um grafo <span class='accent'>G = (V, E)</span> tem V finito e não vazio (vértices) e E (arestas). " +
          "Começamos só com V: o desenho é informal, a definição são os conjuntos. " +
          "Nada aqui ainda diz quem se relaciona com quem.</p>",
        VIEW,
        function (svg) {
          caption(svg, "V = {A, B, C, D, E}    n = |V| = 5    E = ∅ (por enquanto)");
          G.draw(svg, simple, { view: VIEW, shown: 0, highlight: ["A", "B", "C", "D", "E"] });
        }
      ),
      G.svgStep(
        "Arestas ligam extremos",
        "<p>Agora revelamos E. Em grafo <span class='accent'>não dirigido</span> a aresta é um par não ordenado {A,B} — " +
          "os dois extremos têm o mesmo papel. Em dígrafo é o par ordenado (A,B): pai→filho não volta. " +
          "Passe o mouse por um vértice para acender a vizinhança dele.</p>",
        VIEW,
        function (svg) {
          caption(svg, "E = {AB, BC, AD, BD, BE, DE}    m = |E| = 6");
          G.draw(svg, simple, { view: VIEW, shown: 6, active: ["B"] });
        }
      ),
      G.svgStep(
        "Simples versus laços e paralelas",
        "<p>Laço liga um vértice a si mesmo; paralelas ligam o mesmo par duas vezes. " +
          "<span class='accent'>Grafo simples</span> não tem nem laço nem paralela. " +
          "Em dígrafo, antiparalelas são (u,v) e (v,u) — essas são permitidas em dígrafo simples.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, withLoop, {
            view: VIEW,
            focus: true,
            active: ["A"],
            highlight: ["B"],
            activeEdges: ["loop", "ab1", "ab2"],
          });
        }
      ),
      G.domStep(
        "Armadilha: o laço soma 2, não 1",
        "<p>O grau conta <em>extremidades</em> incidentes, e o laço encosta duas vezes no mesmo vértice. " +
          "Só assim o lema do aperto de mãos continua valendo em grafo com laço. " +
          "É a conta que a prova cobra quando o desenho tem laço ou paralela.</p>" +
          G.choice(
            "No grafo do passo anterior (laço em A + duas paralelas A–B + aresta BC), quanto vale <code>d(A)</code>?",
            [
              {
                text: "<b>4</b>",
                ok: true,
                why:
                  "<p>2 pelo laço + 1 por cada paralela. Some tudo: 4 + 3 + 1 = 8 = 2 · 4 arestas ✓.</p>",
              },
              {
                text: "<b>3</b> — o laço é uma aresta só, então soma 1",
                why:
                  "<p>Aí a soma dos graus daria 7, ímpar — e ∑ d(v) = 2|E| é sempre par. " +
                  "A própria conta denuncia o erro: o laço tem <em>dois</em> extremos, e os dois são A.</p>",
              },
              {
                text: "<b>2</b> — A só tem um vizinho distinto, B, e ele mesmo",
                why:
                  "<p>Isso é |N(A)|, o número de vizinhos distintos. Grau conta <em>arestas incidentes</em>; " +
                  "os dois números só coincidem em grafo simples.</p>",
              },
            ],
            { tag: "Decida antes de olhar a tabela" }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["vértice", "de onde vem o grau", "d(v)"],
            rows: [
              ["A", "laço (2) + duas paralelas para B (2)", "4"],
              ["B", "duas paralelas para A (2) + BC (1)", "3"],
              ["C", "BC (1)", "1"],
              [{ html: "<b>soma</b>" }, { html: "m = 4 arestas" }, { html: "<b>8 = 2m</b>" }],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro comum",
            html:
              "Contar o laço como 1 e concluir soma ímpar. Paralelas também contam uma vez <em>cada</em>: " +
              "grau conta arestas, não vizinhos distintos.",
          });
        }
      ),
      G.svgStep(
        "Adjacência não é incidência",
        "<p><span class='accent'>Adjacência</span> é entre iguais: vértices adjacentes compartilham uma aresta; " +
          "arestas adjacentes compartilham um extremo. <span class='accent'>Incidência</span> mistura naturezas: " +
          "a aresta AB é incidente a A e a B. Fora do triângulo A–B–D nada disso está em jogo, por isso o resto escureceu.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, simple, {
            view: VIEW,
            focus: true,
            active: ["A", "B"],
            highlight: ["D"],
            activeEdges: ["ab", "ad", "bd"],
          });
        }
      ),
      G.svgStep(
        "Vizinhança e grau de um vértice",
        "<p>A vizinhança N(B) são os <em>adjacentes</em> de B: {A, C, D, E}. " +
          "O <span class='accent'>grau</span> é o número de arestas <em>incidentes</em> — acesas em amarelo, quatro delas. " +
          "Aqui os dois números coincidem porque o grafo é simples.</p>" +
          G.ask(
            "|N(B)| = 4 e d(B) = 4. Em que grafo esses dois números <em>deixam</em> de coincidir?",
            "<p>Assim que houver laço ou paralela. Naquele grafo com laço em A e duas paralelas A–B, " +
              "<code>N(A) = {A, B}</code> tem 2 elementos e <code>d(A) = 4</code>: " +
              "a paralela soma grau sem acrescentar vizinho novo, e o laço soma 2 sem acrescentar nenhum. " +
              "Em grafo simples <code>d(v) = |N(v)|</code> sempre.</p>",
            {
              tag: "Preveja",
              hint: "<p>Qual operação acrescenta aresta sem acrescentar vizinho novo?</p>",
              reveal: "Conferir",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, withNodes(simple, { B: { note: "grau 4" } }), {
            view: VIEW,
            active: ["B"],
            highlight: ["A", "C", "D", "E"],
            activeEdges: ["ab", "bc", "bd", "be"],
          });
        }
      ),
      G.svgStep(
        "Anote o grau de cada vértice",
        "<p>Antes de somar, leia o grau vértice a vértice: basta contar as pontas que chegam. " +
          "A sequência ordenada 4, 3, 2, 2, 1 é o primeiro invariante que a prova pede — " +
          "e o próximo passo mostra que a soma dela não é livre.</p>" +
          G.ask(
            "Sem olhar o próximo passo: quanto dá a soma dos cinco graus, e por que ela <em>não</em> podia dar 11?",
            "<p><b>12.</b> E não podia dar 11 porque cada aresta entrega duas pontas: a soma é 2|E| = 2 · 6, " +
              "sempre par. Se a sua contagem der ímpar, é erro de leitura do desenho, não um grafo exótico.</p>",
            {
              tag: "Preveja",
              hint: "<p>Não some os graus: conte as arestas e pergunte quantas pontas cada uma entrega.</p>",
              reveal: "Conferir",
            }
          ),
        VIEW,
        function (svg) {
          caption(svg, "sequência de graus: 4, 3, 2, 2, 1");
          G.draw(svg, withNodes(simple, {
            A: { note: "d=2" },
            B: { note: "d=4" },
            C: { note: "d=1" },
            D: { note: "d=3" },
            E: { note: "d=2" },
          }), { view: VIEW, marked: ["A", "B", "C", "D", "E"] });
        }
      ),
      G.domStep(
        "Lema do aperto de mãos",
        "<p>Cada aresta tem dois extremos, logo contribui com 2 na soma dos graus. " +
          "Daí <span class='formula'>∑ d(v) = 2|E| = 2M</span>. " +
          "Consequência que a prova adora: a soma é sempre par, então o número de vértices de grau ímpar é par — " +
          "não existe grafo com exatamente um vértice de grau ímpar.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["vértice", "d(v)"],
            rows: [
              ["A", "2"], ["B", "4"], ["C", "1"], ["D", "3"], ["E", "2"],
              [{ html: "<b>soma</b>" }, { html: "<b>12 = 2|E|</b>" }],
            ],
            activeRow: 5,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Fórmula",
            html:
              "<p class='formula'>∑ d(v) = 2|E| = 2M</p>" +
              "<p>Aqui 2+4+1+3+2 = 12 = 2·6 ✓. Os graus ímpares são os de C (1) e D (3): dois vértices, número par.</p>",
          });
        }
      ),
      G.svgStep(
        "Em dígrafo: entrada e saída",
        "<p>Grau de saída conta sucessores; grau de entrada conta predecessores. São números " +
          "<span class='accent'>independentes</span>: aqui P tem saída 2 e entrada 0 — “ser pai” não é simétrico. " +
          "O aperto de mãos vira ∑ d⁺(v) = ∑ d⁻(v) = |E|.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, withNodes(directed, {
            P: { note: "sai 2 · entra 0" },
            F: { note: "sai 0 · entra 1" },
            N: { note: "sai 0 · entra 1" },
          }), {
            view: VIEW,
            directed: true,
            active: ["P"],
            highlight: ["F", "N"],
          });
        }
      ),
      G.svgStep(
        "Completo e regular",
        "<p><code>K<sub>n</sub></code> liga <em>todo</em> par: |E| = n(n−1)/2 e cada vértice tem grau n−1. " +
          "Como todos os graus são iguais, K<sub>n</sub> também é <span class='accent'>regular</span> — " +
          "mas regular não implica completo (um ciclo é 2-regular e não é completo).</p>",
        VIEW,
        function (svg) {
          caption(svg, "K₄ · n = 4 · m = 4·3/2 = 6 · 3-regular");
          G.draw(svg, withNodes(complete, {
            "1": { note: "d=3" }, "2": { note: "d=3" },
            "3": { note: "d=3" }, "4": { note: "d=3" },
          }), { view: VIEW, highlight: ["1", "2", "3", "4"] });
        }
      ),
      G.svgStep(
        "Exemplo: o bipartido completo K₂,₃",
        "<p>Bipartido é V = V<sub>1</sub> ∪ V<sub>2</sub> com toda aresta cruzando a partição. " +
          "Aqui toda aresta sai de {U1,U2} e chega a {W1,W2,W3}: nenhuma vive dentro de um lado. " +
          "Como todo par cruzado existe, é o bipartido completo <code>K<sub>m,n</sub></code> com m = 2 e n = 3: " +
          "ele tem m·n arestas, aqui 2·3 = 6. " +
          "Cuidado com a notação: em <code>K<sub>m,n</sub></code> as duas letras contam os <em>lados</em> da partição — " +
          "não são o n = |V| e o m = |E| do resto do guia, que aqui valem 5 e 6.</p>",
        VIEW,
        function (svg) {
          caption(svg, "K₂,₃ · lado V1 = {U1, U2} · lado V2 = {W1, W2, W3} · m = 6");
          G.draw(svg, bip, { view: VIEW });
        }
      ),
      G.svgStep(
        "Armadilha: C é pendente, não isolado",
        "<p><span class='accent'>Isolado</span> tem grau 0; <span class='accent'>pendente</span> tem grau 1. " +
          "C é folha do desenho, não um vértice solto: a aresta BC existe. " +
          "Complemento <code>Ḡ</code> tem exatamente as arestas que faltam para K<sub>n</sub>; grafo nulo é o de |E| = 0.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, withNodes(simple, { C: { note: "grau 1 → pendente" } }), {
            view: VIEW,
            focus: true,
            active: ["C"],
            highlight: ["B"],
            activeEdges: ["bc"],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Guarde as distinções que a prova cobra por nome, não por desenho: " +
          "um mesmo grafo aceita infinitos desenhos, mas V, E e os graus não mudam.</p>",
        function (host) {
          G.checklist(host, [
            { text: "G = (V, E); simples = sem laço nem paralela", cls: "ok" },
            { text: "adjacência (iguais) ≠ incidência (mistas); vizinhança = os adjacentes", cls: "ok" },
            { text: "∑ d(v) = 2M, logo a quantidade de graus ímpares é par; laço soma 2", cls: "ok" },
            { text: "d(v) = |N(v)| só em grafo simples", cls: "ok" },
            { text: "dígrafo separa entrada e saída: ∑ d⁺ = ∑ d⁻ = |E|", cls: "ok" },
            { text: "K com n vértices tem n(n−1)/2 arestas; o bipartido completo de lados m e n tem m·n", cls: "ok" },
            { text: "grau 0 = isolado; grau 1 = pendente", cls: "ok" },
          ], { title: "Checklist" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-definicao",
    num: "02",
    subject: "Grafos",
    section: "Fundamentos",
    title: "Definição de grafo",
    type: "conceitual",
    tags: ["definição", "grau", "adjacência", "incidência", "vizinhança", "bipartido"],
    hubDesc: "G=(V,E), direção, adjacência versus incidência, graus e tipos clássicos.",
    statement: "Entenda G=(V,E), a diferença entre adjacência e incidência, e como grau e tipo (simples, completo, bipartido) se leem no desenho.",
    provenance: {
      kind: "conceito",
      sourceId: "definicao-grafo",
      label: "Definição de grafo — adjacência, incidência e graus",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
