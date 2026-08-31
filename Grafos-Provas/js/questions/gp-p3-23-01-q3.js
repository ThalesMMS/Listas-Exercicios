/*
 * gp-p3-23-01-q3.js — Prova m ≤ 3n − 6 como cadeia de argumentos.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /* Exemplo mínimo que acompanha os elos 2 e 3: quadrado com uma diagonal.
   * n = 4, m = 5, f = 3, graus de face 3 + 3 + 4 = 10 = 2m. */
  var EX_NODES = [
    { id: "A", x: 200, y: 120, title: "A — grau 3 (B, C, D)" },
    { id: "B", x: 500, y: 120, title: "B — grau 2 (A, C)" },
    { id: "C", x: 500, y: 320, title: "C — grau 3 (A, B, D)" },
    { id: "D", x: 200, y: 320, title: "D — grau 2 (A, C)" },
  ];
  var EX_EDGES = [
    { from: "A", to: "B", id: "AB", title: "fronteira de F1 e da face externa" },
    { from: "B", to: "C", id: "BC", title: "fronteira de F1 e da face externa" },
    { from: "C", to: "D", id: "CD", title: "fronteira de F2 e da face externa" },
    { from: "D", to: "A", id: "DA", title: "fronteira de F2 e da face externa" },
    { from: "A", to: "C", id: "AC", title: "diagonal — separa F1 de F2; conta 1 vez em cada" },
  ];

  /* K4 desenhado no plano: n = 4, m = 6 = 3n − 6, toda face é triângulo. */
  var K4_NODES = [
    { id: "P", x: 380, y: 80, title: "P — grau 3" },
    { id: "Q", x: 180, y: 340, title: "Q — grau 3" },
    { id: "R", x: 580, y: 340, title: "R — grau 3" },
    { id: "S", x: 380, y: 240, title: "S — grau 3, dentro do triângulo PQR" },
  ];
  var K4_EDGES = [
    { from: "P", to: "Q", id: "PQ" }, { from: "Q", to: "R", id: "QR" },
    { from: "R", to: "P", id: "RP" }, { from: "P", to: "S", id: "PS" },
    { from: "Q", to: "S", id: "QS" }, { from: "R", to: "S", id: "RS" },
  ];

  /* K3,3: satisfaz m ≤ 3n − 6 e mesmo assim não é planar. */
  var K33_NODES = [
    { id: "a1", x: 220, y: 90 }, { id: "a2", x: 220, y: 230 }, { id: "a3", x: 220, y: 370 },
    { id: "b1", x: 540, y: 90 }, { id: "b2", x: 540, y: 230 }, { id: "b3", x: 540, y: 370 },
  ];
  var K33_EDGES = (function () {
    var out = [];
    ["a1", "a2", "a3"].forEach(function (a) {
      ["b1", "b2", "b3"].forEach(function (b) {
        out.push({ from: a, to: b, id: a + b, title: "aresta de K3,3 — grafo bipartido, sem triângulo" });
      });
    });
    return out;
  })();

  function build() {
    return [
      G.domStep(
        "Hipóteses: cada uma entra em um elo diferente",
        "<p>Antes de escrever qualquer conta, separe o que o enunciado dá. A prova não é um bloco único: " +
          "é uma cadeia em que cada hipótese sustenta exatamente um passo. Perder uma hipótese é perder o elo, " +
          "não só um detalhe de redação.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Hipótese", "Elo que ela sustenta", "O que quebra sem ela"],
            rows: [
              ["simples", "toda face tem grau ≥ 3", "laço faz face de grau 1; aresta dupla, face de grau 2"],
              ["conexo", "vale a fórmula de Euler n − m + f = 2", "com k componentes seria n − m + f = 1 + k"],
              ["planar", "existe um desenho plano com faces", "sem desenho plano não há f para contar"],
              ["m > 1", "impede a face de grau 2 do grafo K₂", "n = 2, m = 1: 3n − 6 = 0 < 1, a tese é falsa"],
            ],
          });
        }
      ),
      G.domStep(
        "Elo 1: n ≥ 3 sai de graça",
        "<p>Nada de assumir n ≥ 3 como hipótese extra — ele é <em>consequência</em>. Um grafo simples com " +
          "n ≤ 2 tem no máximo uma aresta (sem laço, sem paralela), e o enunciado exige m &gt; 1.</p>" +
          "<p>Isso importa porque 3n − 6 só é ≥ 1 a partir de n = 3: em n = 2 o lado direito vale 0 e a " +
          "desigualdade seria falsa. A hipótese m &gt; 1 é o que remove esse caso.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Elo 1",
            html: "<pre class='formula'>simples e m > 1  ⇒  n ≥ 3</pre>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Caso excluído",
            html: "n = 2, m = 1: simples, conexo e planar, mas 1 &gt; 0 = 3·2 − 6. É exatamente ele que " +
              "m &gt; 1 tira do caminho.",
          });
        }
      ),
      G.svgStep(
        "Fixa um desenho plano: face é do desenho",
        "<p>“Planar” é uma propriedade do grafo; “face” só existe depois de escolher um <strong>desenho plano</strong>. " +
          "Então o primeiro movimento da prova é fixar um desenho sem cruzamentos e contar as regiões que ele cria.</p>" +
          "<p>No exemplo (n = 4, m = 5) o desenho tem três faces: F1 e F2, delimitadas pela diagonal, e a face " +
          "<strong>externa</strong> F3, a região ilimitada — esquecer que ela conta é o erro mais frequente.</p>" +
          "<p>Euler garante que o número de faces é sempre o mesmo, qualquer que seja o desenho plano escolhido.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: EX_NODES, edges: EX_EDGES }, { view: VIEW, activeEdges: ["AC"] });
          svg.label(400, 187, "F1  grau 3", { size: 13, mono: false, color: "var(--ink)", haloStroke: "var(--accent)" });
          svg.label(300, 253, "F2  grau 3", { size: 13, mono: false, color: "var(--ink)", haloStroke: "var(--accent)" });
          svg.label(648, 392, "F3 externa  grau 4", { size: 13, mono: false, color: "var(--ink)", haloStroke: "var(--yellow)" });
        }
      ),
      G.domStep(
        "Elo 2: Euler entrega f = m − n + 2",
        "<p>Para todo grafo conexo com desenho plano vale n − m + f = 2. No exemplo: 4 − 5 + 3 = 2.</p>" +
          "<p>Isolando f, trocamos uma incógnita geométrica (quantas regiões o desenho tem) por uma expressão " +
          "puramente combinatória em n e m. É esse o papel do elo: tirar o desenho da conta.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Fórmula de Euler",
            html: "<pre class='formula'>n − m + f = 2\nf = m − n + 2</pre>",
          });
        }
      ),
      G.svgStep(
        "Elo 3: toda face tem grau ≥ 3",
        "<p>O <strong>grau de uma face</strong> é o número de arestas do passeio que a contorna — uma ponte é " +
          "percorrida duas vezes e conta duas vezes.</p>" +
          "<p>Como o grafo é <em>simples</em>, não há laço (fecharia face de grau 1) nem aresta paralela " +
          "(fecharia face de grau 2); e como m ≥ 2 e o grafo é conexo, nenhum contorno se fecha com menos de " +
          "três arestas. Aqui a face externa em destaque tem grau 4 (A→B→C→D) e as internas, grau 3.</p>" +
          G.ask(
            "Cada aresta é contada quantas vezes na soma dos graus das faces?",
            "<p>Exatamente duas: ela separa duas faces, ou é percorrida duas vezes pela mesma face. " +
              "Daí Σ grau(F) = 2m — a “relação das mãos” das faces.</p>",
            {
              tag: "Preveja",
              hint: "<p>Some os graus do exemplo: 3 + 3 + 4 = 10, e m = 5. Compare com 2m.</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: EX_NODES, edges: EX_EDGES }, {
            view: VIEW,
            activeEdges: ["AB", "BC", "CD", "DA"],
            marked: ["A", "B", "C", "D"],
          });
          svg.label(400, 187, "F1  grau 3", { size: 13, mono: false, color: "var(--ink-dim)" });
          svg.label(300, 253, "F2  grau 3", { size: 13, mono: false, color: "var(--ink)", haloStroke: "var(--border-soft)" });
          svg.label(648, 392, "F3 externa  grau 4", { size: 13, mono: false, color: "var(--ink)", haloStroke: "var(--yellow)" });
        }
      ),
      G.domStep(
        "Elo 3 (conta): 2m ≥ 3f, logo f ≤ 2m/3",
        "<p>Somando o grau de todas as faces cada aresta aparece duas vezes, então Σ grau(F) = 2m. " +
          "Como cada uma das f parcelas vale pelo menos 3, a soma é pelo menos 3f.</p>" +
          "<p>No exemplo: 2m = 10 e 3f = 9 — a folga de 1 é justamente a face externa, que tem grau 4 em vez de 3.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Relação das mãos para faces",
            html: "<pre class='formula'>2m = Σ grau(F) ≥ 3f\nf ≤ 2m/3</pre>",
          });
        }
      ),
      G.domStep(
        "Elo 4: a álgebra fecha a desigualdade",
        "<p>Agora as duas expressões de f se encontram: a igualdade de Euler entra na desigualdade das faces. " +
          "Substituindo f = m − n + 2 em f ≤ 2m/3 e multiplicando por 3 (positivo, não inverte o sinal):</p>" +
          "<p>3m − 3n + 6 ≤ 2m ⇒ m ≤ 3n − 6. Nenhum passo usou o desenho específico, só n, m e as hipóteses.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Fechamento",
            html: "<pre class='formula'>m − n + 2 ≤ 2m/3\n3m − 3n + 6 ≤ 2m\n     m ≤ 3n − 6   ∎</pre>",
          });
        }
      ),
      G.svgStep(
        "Quando vale a igualdade: triangulações",
        "<p>A única desigualdade usada foi 2m ≥ 3f. Ela vira igualdade exatamente quando <em>toda</em> face tem " +
          "grau 3 — inclusive a externa. Esses são os grafos planares <strong>maximais</strong> (triangulações).</p>" +
          "<p>K₄ desenhado no plano é o menor exemplo: n = 4, m = 6 e 3n − 6 = 6. Quatro faces triangulares " +
          "(PQS, QRS, RPS e a externa PQR), 2m = 12 = 3f = 12.</p>" +
          "<p>Voltando ao quadrado com diagonal: lá a face externa tinha grau 4, sobrava folga e a desigualdade " +
          "era estrita (5 &lt; 6).</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: K4_NODES, edges: K4_EDGES }, { view: VIEW, marked: ["P", "Q", "R", "S"] });
          /* baricentro de cada face interna, para o rótulo cair DENTRO dela */
          svg.label(313, 220, "PQS: 3", { size: 12, mono: false, color: "var(--ink-dim)" });
          svg.label(380, 307, "QRS: 3", { size: 12, mono: false, color: "var(--ink-dim)" });
          svg.label(447, 220, "RPS: 3", { size: 12, mono: false, color: "var(--ink-dim)" });
          svg.label(648, 60, "externa PQR: 3", { size: 12, mono: false, color: "var(--ink)", haloStroke: "var(--green)" });
        }
      ),
      G.svgStep(
        "Armadilha: a recíproca é falsa",
        "<p>m ≤ 3n − 6 é condição <strong>necessária</strong>, nunca suficiente. Quem usa a desigualdade para " +
          "“provar que é planar” erra a questão inteira.</p>" +
          "<p>K₃,₃ tem n = 6 e m = 9, e 3n − 6 = 12: passa folgado no teste — e não é planar. O teste só serve " +
          "no sentido contrapositivo: se m &gt; 3n − 6, então o grafo <em>não</em> é planar (é assim que se " +
          "descarta K₅, com 10 &gt; 9).</p>" +
          G.choice(
            "Um grafo simples e conexo tem n = 7 e m = 14. O que a desigualdade permite concluir?",
            [
              {
                text: "nada — o teste não decide este caso",
                ok: true,
                why: "<p>3n − 6 = 15 e 14 ≤ 15: o grafo <em>passa</em> no teste. Passar não é prova de nada, " +
                  "porque a condição é necessária e não suficiente. Para decidir é preciso exibir um desenho " +
                  "plano ou achar uma subdivisão de K₅ / K₃,₃ (Kuratowski).</p>",
              },
              {
                text: "que ele é planar",
                why: "<p>É o erro que zera a justificativa: usar a desigualdade como se fosse suficiente. " +
                  "K₃,₃ satisfaz 9 ≤ 12 e mesmo assim não é planar.</p>",
              },
              {
                text: "que ele não é planar",
                why: "<p>A contrapositiva só dispara quando a desigualdade é <em>violada</em>. " +
                  "Aqui 14 ≤ 15, então ela não diz nada.</p>",
              },
            ],
            { tag: "Decida antes de conferir" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: K33_NODES, edges: K33_EDGES }, {
            view: VIEW,
            marked: ["a1", "a2", "a3"],
            highlight: ["b1", "b2", "b3"],
          });
          G.svgLegend(svg, [
            { label: "n = 6, m = 9", color: "var(--ink-dim)" },
            { label: "9 ≤ 3n − 6 = 12", color: "var(--green)" },
            { label: "e não é planar", color: "var(--red)" },
          ], { corner: "top-left" });
        }
      ),
      G.domStep(
        "Refinamento sem triângulo: m ≤ 2n − 4",
        "<p>A mesma prova com um ajuste resolve K₃,₃. Se o grafo é planar, simples, conexo, com m &gt; 1 e " +
          "<strong>sem triângulo</strong> (por exemplo, bipartido), então toda face tem grau ≥ 4.</p>" +
          "<p>Repetindo a conta com 2m ≥ 4f: m − n + 2 ≤ m/2, logo m ≤ 2n − 4. Para K₃,₃: 2·6 − 4 = 8 &lt; 9. " +
          "Agora sim a desigualdade prova a não planaridade.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Grafo", "n", "m", "3n − 6", "2n − 4 (sem triângulo)", "planar?"],
            rows: [
              ["quadrado + diagonal", "4", "5", "6", "—", "sim (estrita)"],
              ["K₄", "4", "6", "6", "—", "sim (igualdade)"],
              ["K₅", "5", "10", "9", "—", "não: 10 > 9"],
              ["K₃,₃", "6", "9", "12", "8", "não: 9 > 8"],
            ],
            activeRow: 3,
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>A cadeia completa é: n ≥ 3 → desenho plano e Euler → grau de face ≥ 3 → álgebra. " +
          "Cada elo consome uma hipótese, e nenhum pode ser pulado.</p>",
        function (host) {
          G.checklist(host, [
            { text: "elo 1 — simples e m > 1 ⇒ n ≥ 3 (não é hipótese, é consequência)", cls: "ok" },
            { text: "elo 2 — fixar um desenho plano e aplicar Euler: f = m − n + 2 (usa conexo)", cls: "ok" },
            { text: "elo 3 — simples ⇒ grau de face ≥ 3, e 2m = Σ grau(F) ≥ 3f ⇒ f ≤ 2m/3", cls: "ok" },
            { text: "elo 4 — substituir e multiplicar por 3: m ≤ 3n − 6", cls: "ok" },
            { text: "igualdade ⇔ toda face é triângulo (inclusive a externa)", cls: "ok" },
            { text: "não usar a desigualdade para AFIRMAR planaridade", cls: "no" },
          ], { title: "Os quatro elos, na ordem" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "Sob as hipóteses do enunciado (simples, conexo, planar, m &gt; 1), vale " +
              "<strong>m ≤ 3n − 6</strong>, com igualdade se e só se o desenho é uma triangulação.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Escreva os quatro elos na ordem: n ≥ 3, Euler, Σ grau(F) = 2m ≥ 3f, álgebra.</li>" +
              "<li>Diga onde cada hipótese entrou — é isso que a banca procura na correção.</li>" +
              "<li>Nunca conclua planaridade a partir da desigualdade: use-a só para <em>negar</em>.</li>" +
              "<li>Sem triângulo, troque 3 por 4 no grau das faces e obtenha m ≤ 2n − 4.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-23-01-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 3 · 2023/1",
    title: "Prova m ≤ 3n − 6",
    type: "conceitual",
    tags: ["planaridade", "desigualdade planar", "euler"],
    hubDesc: "Encadear n≥3, Euler, mãos e álgebra até m ≤ 3n−6.",
    statement:
      "<p>Considere um grafo G simples conexo e planar com n vértices e m arestas. " +
      "Prove que m ≤ 3n – 6, para m > 1.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-23-01-q3",
      label: "3ª avaliação 2023/1 · Q3",
      exam: "p3-23-01",
      item: "q3",
    },
    answers: { inequality: "m ≤ 3n − 6" },
    parts: [{ label: "Resolução", build: build }],
  });
})();
