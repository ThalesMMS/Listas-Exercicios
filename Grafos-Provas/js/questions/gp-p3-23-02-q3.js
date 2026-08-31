/*
 * gp-p3-23-02-q3.js — Faces de um 5-regular planar com 32 vértices.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * Exemplo mínimo (K4 desenhado no plano) para o aluno CONTAR as faces
   * antes de confiar na fórmula — inclusive a face externa, que é o item
   * mais esquecido na prova.
   */
  var K4_NODES = [
    { id: "A", x: 230, y: 110, title: "grau 3 — vizinhos B, C, D" },
    { id: "B", x: 530, y: 110, title: "grau 3 — vizinhos A, C, D" },
    { id: "C", x: 380, y: 330, title: "grau 3 — vizinhos A, B, D" },
    { id: "D", x: 380, y: 195, title: "grau 3 — vizinhos A, B, C (vértice interno do desenho)" },
  ];
  var K4_EDGES = [
    { from: "A", to: "B", title: "aresta do contorno" },
    { from: "B", to: "C", title: "aresta do contorno" },
    { from: "A", to: "C", title: "aresta do contorno" },
    { from: "A", to: "D", title: "aresta interna" },
    { from: "B", to: "D", title: "aresta interna" },
    { from: "C", to: "D", title: "aresta interna" },
  ];

  function faceLabel(svg, x, y, text) {
    svg.label(x, y, text, {
      size: 13,
      mono: false,
      color: "var(--ink)",
      haloStroke: "var(--accent)",
      haloFill: "var(--accent-soft)",
      haloOpacity: 1,
    });
  }

  function build() {
    return [
      G.domStep(
        "Relação das mãos: 2m = 32 × 5",
        "<p>O enunciado dá o grau, não o número de arestas. A ponte entre os dois é a relação das mãos: " +
          "somar os graus conta <strong>cada aresta duas vezes</strong>, uma por extremo.</p>" +
          "<p>Todos os 32 vértices têm grau 5, então a soma dos graus é 160 e <span class='accent'>m = 80</span>.</p>" +
          G.ask(
            "Por que 32 × 5 não é o número de arestas?",
            "<p>Porque cada aresta {u,v} aparece no grau de <code>u</code> e no de <code>v</code>. " +
              "A soma dos graus é <code>2m</code>, nunca <code>m</code>.</p>",
            {
              tag: "Preveja",
              hint: "<p>Desenhe uma única aresta e some os graus dos dois extremos: dá 2, não 1.</p>",
            }
          ),
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Arestas",
            html: "<pre class='formula'>∑ deg(v) = 2m\n32 × 5 = 160 = 2m\nm = 80</pre>",
          });
        }
      ),
      G.domStep(
        "Euler exige conexo: a hipótese que falta",
        "<p><code>n − m + f = 2</code> vale para grafo planar <strong>conexo</strong> já desenhado no plano. " +
          "O enunciado não escreve “conexo”.</p>" +
          "<p>A leitura de prova (singular, “um grafo planar”) assume <code>c = 1</code>. Vale explicitar a " +
          "hipótese na resposta: é o tipo de observação que a banca aceita e o silêncio que ela cobra.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Hipótese explícita",
            html: "Conexo. Com <code>c</code> componentes, Euler vira <code>n − m + f = 1 + c</code> " +
              "e o número de faces passaria a <code>49 + c</code>.",
          });
        }
      ),
      G.svgStep(
        "Como se contam faces: exemplo mínimo",
        "<p>Antes de aplicar a fórmula num grafo de 80 arestas, conte num que cabe na tela. " +
          "Este é o <code>K₄</code> desenhado sem cruzamentos: <code>n = 4</code>, <code>m = 6</code>.</p>" +
          "<p>As faces são as regiões em que o desenho corta o plano: três triângulos internos " +
          "(<code>f1</code>, <code>f2</code>, <code>f3</code>) <strong>mais a região ilimitada</strong> " +
          "<code>f4</code>. São 4, e <code>4 − 6 + 4 = 2</code> confere.</p>" +
          G.choice(
            "Com o exemplo na mão, volte ao enunciado (<code>n = 32</code>, <code>m = 80</code>): " +
              "quantas faces Euler vai entregar?",
            [
              {
                text: "<code>f = 130</code>",
                why: "<p>Veio de <code>m = 32 × 5 = 160</code>. A soma dos graus é <code>2m</code>, " +
                  "então <code>m = 80</code>, e o 130 é o dobro do erro.</p>",
              },
              {
                text: "<code>f = 49</code>",
                why: "<p>É o total <em>sem</em> a face ilimitada. No <code>K₄</code> ao lado isso daria " +
                  "3 em vez de 4, e <code>4 − 6 + 3 = 1 ≠ 2</code>: a fórmula denuncia o esquecimento.</p>",
              },
              {
                text: "<code>f = 50</code>",
                ok: true,
                why: "<p><code>32 − 80 + f = 2</code>. A conta inteira vem no próximo passo.</p>",
              },
            ],
            { tag: "Preveja e só então confira" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: K4_NODES, edges: K4_EDGES }, { view: VIEW });
          faceLabel(svg, 380, 140, "f1");
          faceLabel(svg, 445, 215, "f2");
          faceLabel(svg, 315, 215, "f3");
          faceLabel(svg, 110, 340, "f4 (externa)");
        }
      ),
      G.domStep(
        "Aplica Euler ao grafo do enunciado",
        "<p>Com <code>n = 32</code> e <code>m = 80</code> só sobra uma incógnita. " +
          "O resultado <strong>já inclui a face externa</strong>, como no exemplo do passo anterior.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Conta",
            html: "<pre class='formula'>n − m + f = 2\n32 − 80 + f = 2\nf = 2 + 80 − 32\nf = 50</pre>",
          });
        }
      ),
      G.domStep(
        "Checagem de consistência do resultado",
        "<p>Duas desigualdades valem em todo grafo simples planar conexo. Se o <code>f</code> obtido " +
          "as violasse, o enunciado seria impossível e a resposta certa seria “não existe”.</p>" +
          "<ul><li>Cada face tem grau ≥ 3 e cada aresta faz fronteira com 2 faces: <code>2m ≥ 3f</code>.</li>" +
          "<li>Substituindo <code>f</code> por <code>2 − n + m</code> na anterior sai <code>m ≤ 3n − 6</code>.</li></ul>" +
          "<p>As duas passam, então um 5-regular planar com 32 vértices é plausível — e a questão pede " +
          "apenas <code>f</code>, não o desenho.</p>" +
          G.ask(
            "Passar nos dois testes <em>prova</em> que esse grafo existe?",
            "<p>Não. <code>2m ≥ 3f</code> e <code>m ≤ 3n − 6</code> são condições " +
              "<strong>necessárias</strong>, não suficientes: um grafo que as viola certamente não é " +
              "planar simples, mas passar nelas não constrói desenho nenhum. Elas servem aqui como " +
              "<em>conferência</em> do <code>f</code> calculado, e é assim que devem ser escritas na prova.</p>",
            {
              tag: "Cuidado com a direção",
              hint: "<p>Compare com “todo múltiplo de 4 é par”: falhar em ser par mata o candidato, " +
                "ser par não basta.</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Teste", "Conta", "Ok?"],
            rows: [
              ["2m ≥ 3f", "160 ≥ 150", { html: "<span class='ok'>sim</span>" }],
              ["m ≤ 3n − 6", "80 ≤ 90", { html: "<span class='ok'>sim</span>" }],
            ],
          });
        }
      ),
      G.domStep(
        "As três armadilhas desta questão",
        "<p>O valor 50 é fácil; perder ponto aqui costuma ser por um destes três deslizes.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erros que anulam a justificativa",
            html: "<ol>" +
              "<li>Usar <code>m = 32 × 5 = 160</code> (esquecer o fator 2) e concluir <code>f = 130</code>.</li>" +
              "<li>Esquecer a face externa e responder 49.</li>" +
              "<li>Confundir <em>grau de vértice</em> (5, dado) com <em>grau de face</em> (≥ 3, usado só na checagem).</li>" +
              "</ol>",
          });
          G.checklist(host, [
            { text: "2m = 160 pela relação das mãos, logo m = 80", cls: "ok" },
            { text: "hipótese de conexidade declarada", cls: "ok" },
            { text: "f = 50 inclui a face ilimitada", cls: "ok" },
            { text: "2m ≥ 3f e m ≤ 3n − 6 conferidas", cls: "ok" },
          ], { title: "Checklist da justificativa" });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>50 faces no grafo planar conexo. Se a banca exigisse a fórmula geral com <code>c</code> " +
          "componentes, a resposta seria <code>49 + c</code>; na leitura de prova, 50.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<strong>50 faces</strong> — de 2m = 160 vem m = 80, e Euler dá 32 − 80 + f = 2.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Enunciado que dá <strong>n e o grau</strong> e pergunta faces é sempre a mesma " +
              "cadeia de três elos:</p><ol>" +
              "<li>relação das mãos → <code>m</code>;</li>" +
              "<li>Euler (declarando conexo) → <code>f</code>;</li>" +
              "<li><code>2m ≥ 3f</code> e <code>m ≤ 3n − 6</code> como conferência.</li></ol>" +
              "<p>“Justifique” significa escrever os três elos, não só o número.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-23-02-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 3 · 2023/2",
    title: "Faces de um 5-regular com 32 vértices",
    type: "conceitual",
    tags: ["euler", "faces", "planaridade"],
    hubDesc: "De 2m = 160 e Euler conexo obter 50 faces.",
    statement:
      "<p>Quantas faces existem em um grafo planar de 32 vértices em que cada vértice possui grau 5? " +
      "Justifique sua resposta (resposta sem justificativa adequada será desconsiderada).</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-23-02-q3",
      label: "3ª avaliação 2023/2 · Q3",
      exam: "p3-23-02",
      item: "q3",
    },
    answers: { faces: 50, m: 80 },
    parts: [{ label: "Resolução", build: build }],
  });
})();
