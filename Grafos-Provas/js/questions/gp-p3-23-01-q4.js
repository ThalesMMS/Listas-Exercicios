/*
 * gp-p3-23-01-q4.js — Número cromático do cubo Q3: χ = 2.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * Mesmas posições da figura da prova: quadrado EXTERNO a–b–d–c, quadrado
   * INTERNO e–f–h–g, ligados por quatro raios (a–e, b–f, c–g, d–h). O desenho
   * do enunciado já é plano — nenhuma aresta cruza outra —, então dá para
   * falar em faces sem redesenhar nada.
   */
  var NODES = [
    { id: "a", x: 190, y: 70 },
    { id: "b", x: 570, y: 70 },
    { id: "d", x: 570, y: 355 },
    { id: "c", x: 190, y: 355 },
    { id: "e", x: 300, y: 145 },
    { id: "f", x: 460, y: 145 },
    { id: "h", x: 460, y: 285 },
    { id: "g", x: 300, y: 285 },
  ];
  var EDGES = [
    { from: "a", to: "b" },
    { from: "b", to: "d" },
    { from: "d", to: "c" },
    { from: "c", to: "a" },
    { from: "e", to: "f" },
    { from: "f", to: "h" },
    { from: "h", to: "g" },
    { from: "g", to: "e" },
    { from: "a", to: "e" },
    { from: "b", to: "f" },
    { from: "c", to: "g" },
    { from: "d", to: "h" },
  ];

  /* Q₃ é o cubo: vértice = palavra de 3 bits, aresta = trocar 1 bit. */
  var BIN = { a: "000", b: "001", c: "010", d: "011", e: "100", f: "101", g: "110", h: "111" };
  var COLOR = { a: 0, d: 0, f: 0, g: 0, b: 1, c: 1, e: 1, h: 1 };
  var FACE_INTERNA = [["e", "f"], ["f", "h"], ["h", "g"], ["g", "e"]];

  function ones(id) {
    var s = BIN[id], n = 0, i;
    for (i = 0; i < s.length; i++) if (s.charAt(i) === "1") n++;
    return n;
  }

  function diffBit(u, v) {
    var x = BIN[u], y = BIN[v], i;
    for (i = 0; i < 3; i++) if (x.charAt(i) !== y.charAt(i)) return i + 1;
    return 0;
  }

  function nodes(opts) {
    opts = opts || {};
    return NODES.map(function (n) {
      var c = G.clone(n);
      c.title = "vértice " + n.id + " = " + BIN[n.id] + " — " + ones(n.id) +
        " bit(s) em 1, paridade " + (ones(n.id) % 2 === 0 ? "par" : "ímpar") + ", grau 3";
      if (opts.bin) c.note = BIN[n.id];
      if (opts.color) c.color = COLOR[n.id];
      return c;
    });
  }

  function edges() {
    return EDGES.map(function (e) {
      var c = G.clone(e);
      c.id = e.from + e.to;
      c.title = "{" + e.from + "," + e.to + "}: " + BIN[e.from] + " → " + BIN[e.to] +
        " muda só o bit " + diffBit(e.from, e.to) + ", então inverte a paridade";
      return c;
    });
  }

  function draw(svg, opts) {
    opts = opts || {};
    G.draw(svg, { nodes: nodes(opts), edges: edges() }, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      focus: !!opts.focus,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { corner: "top-left" });
  }

  function build() {
    return [
      G.svgStep(
        "Lê a estrutura: 3-regular, 8 vértices, 12 arestas",
        "<p>Os oito vértices têm grau 3 (Σ grau = 24 = 2m, com m = 12). Antes de qualquer teorema, note a " +
          "forma do desenho da prova: quadrado externo a–b–d–c, quadrado interno e–f–h–g e quatro raios " +
          "a–e, b–f, c–g e d–h. Essa é a assinatura do <strong>cubo Q₃</strong>, o mesmo grafo do desenho em " +
          "perspectiva, só que já <em>sem cruzamento nenhum</em>.</p>" +
          "<p>Vale insistir no detalhe porque ele autoriza o próximo passo: só num desenho plano existem faces, " +
          "e são elas que vão entregar a resposta.</p>" +
          G.ask(
            "Grau 3 em todo vértice sugere quantas cores?",
            "<p>Sugere <em>no máximo</em> 4 pelo guloso (Δ + 1) e, como G é conexo e não é completo nem ciclo " +
              "ímpar, Brooks aperta para χ ≤ 3. Nenhuma das duas é a resposta: ser 3-regular não fixa χ. " +
              "K₄ é 3-regular e gasta 4 cores (é justamente a exceção de Brooks); Q₃ vai gastar 2. " +
              "O grau sozinho nunca decide.</p>",
            {
              tag: "Preveja",
              hint: "<p>Compare dois grafos 3-regulares: K₄ e Q₃. Eles têm o mesmo grau e χ diferente.</p>",
            }
          ),
        VIEW,
        function (svg) {
          draw(svg, {});
        }
      ),
      G.domStep(
        "O que precisa ser provado: duas desigualdades",
        "<p>χ(G) é o menor número de cores numa coloração própria. Provar “χ = 2” é sempre provar duas coisas, " +
          "e a banca desconta quem entrega só uma.</p>" +
          "<p><strong>χ ≥ 2:</strong> imediato, porque existe pelo menos uma aresta — as duas pontas de {a,b} " +
          "não podem receber a mesma cor, então uma cor só não basta.</p>" +
          "<p><strong>χ ≤ 2:</strong> é o trabalho real. Basta <em>exibir</em> uma 2-coloração própria, " +
          "ou seja, provar que G é <strong>bipartido</strong>.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Alvo",
            html: "<pre class='formula'>χ = 2  ⇔  G tem aresta  e  G é bipartido</pre>",
          });
          EX.Content.table(host, {
            headers: ["Afirmação", "Como se prova", "Custo"],
            rows: [
              ["χ ≥ 2", "exibir uma aresta", "uma linha"],
              ["χ ≤ 2", "exibir a bipartição e conferir as 12 arestas", "o resto da questão"],
            ],
            activeRow: 1,
          });
        }
      ),
      G.svgStep(
        "Toda face é um C₄: não existe triângulo",
        "<p>No desenho plano as faces são: o quadrado interno e–f–h–g (em destaque), a face externa " +
          "delimitada por a–b–d–c e os quatro “trapézios” laterais (a–b–f–e, b–d–h–f, d–c–g–h, c–a–e–g) — " +
          "seis faces de grau 4 cada. Confere com Euler: 8 − 12 + 6 = 2, e com Σ grau(F) = 24 = 2m.</p>" +
          "<p>Como toda face é um C₄, o menor ciclo do grafo tem comprimento 4: não há triângulo, logo " +
          "ω(G) = 2 (a maior clique é uma aresta).</p>" +
          G.ask(
            "Não ter triângulo já garante χ = 2?",
            "<p>Não. O C₅ não tem triângulo e mesmo assim precisa de 3 cores. Falta descartar <em>todos</em> " +
              "os ciclos ímpares, não só os de comprimento 3.</p>",
            { tag: "Preveja" }
          ),
        VIEW,
        function (svg) {
          draw(svg, {
            active: ["e", "f", "h", "g"],
            activeEdges: FACE_INTERNA,
            focus: true,
            legend: [
              { label: "face interna C₄", color: "var(--yellow)" },
              { label: "resto do desenho", color: "var(--ink-dim)" },
            ],
          });
        }
      ),
      G.domStep(
        "O critério correto: bipartido ⇔ sem ciclo ímpar",
        "<p>Teorema: um grafo é bipartido se e só se não contém ciclo de comprimento ímpar. E bipartido com " +
          "pelo menos uma aresta é exatamente o caso χ = 2.</p>" +
          "<p>Verificar “nenhum ciclo ímpar” olhando ciclo por ciclo é inviável numa prova. O caminho curto é " +
          "o contrário: <em>exibir</em> a bipartição. Uma partição válida já prova que ciclo ímpar não existe, " +
          "porque num grafo bipartido todo ciclo alterna os lados e volta ao início com comprimento par.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: “sem triângulo” não é critério",
            html: "ω(G) = 2 apenas diz χ ≥ 2. O ciclo C₅ tem ω = 2 e χ = 3 — clique pequena não obriga " +
              "número cromático pequeno.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Critério usado",
            html: "<pre class='formula'>bipartido  ⇔  nenhum ciclo ímpar\nbipartido e m ≥ 1  ⇒  χ = 2</pre>",
          });
        }
      ),
      G.svgStep(
        "A estrutura escondida: Q₃ é o cubo dos 3 bits",
        "<p>Q₃ tem uma descrição fechada: cada vértice é uma palavra de três bits e dois vértices são " +
          "adjacentes quando diferem em <strong>exatamente um</strong> bit. A anotação sob cada vértice mostra " +
          "o código correspondente ao desenho.</p>" +
          "<p>Confira num raio: a = 000 e e = 100 diferem só no primeiro bit; no quadrado externo, " +
          "a = 000 e b = 001 diferem só no terceiro. Passe o mouse numa aresta para ver qual bit ela troca.</p>",
        VIEW,
        function (svg) {
          draw(svg, { bin: true, marked: ["a"], activeEdges: [["a", "b"], ["a", "c"], ["a", "e"]] });
        }
      ),
      G.svgStep(
        "A 2-coloração: cor = paridade do número de 1s",
        "<p>Pinte cada vértice com a paridade da quantidade de bits 1. Cor 0 (par): 000, 011, 101, 110 = " +
          "{a, d, f, g}. Cor 1 (ímpar): 001, 010, 100, 111 = {b, c, e, h}.</p>" +
          "<p>Por que é própria: toda aresta troca exatamente um bit, e trocar um bit muda a quantidade de 1s " +
          "em ±1 — portanto <strong>inverte a paridade</strong>. Nenhuma aresta pode ter as duas pontas na " +
          "mesma classe. Isso vale para as 12 arestas de uma vez, sem verificar caso a caso.</p>" +
          G.changed(["cada vértice recebeu a cor da paridade", "as 12 arestas ligam paridades diferentes"]),
        VIEW,
        function (svg) {
          draw(svg, {
            bin: true,
            color: true,
            marked: ["a", "d", "f", "g"],
            highlight: ["b", "c", "e", "h"],
            legend: [
              { label: "par (cor 0)", tone: 0 },
              { label: "ímpar (cor 1)", tone: 1 },
            ],
          });
        }
      ),
      G.domStep(
        "Verificação aresta a aresta",
        "<p>O argumento da paridade já fecha a prova, mas na correção manual vale mostrar a tabela: nenhuma das " +
          "12 arestas é monocromática. Cada linha traz o bit trocado e as duas cores.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["aresta", "códigos", "bit trocado", "cores", "própria?"],
            rows: EDGES.map(function (e) {
              return [
                "{" + e.from + "," + e.to + "}",
                BIN[e.from] + " – " + BIN[e.to],
                String(diffBit(e.from, e.to)),
                COLOR[e.from] + " – " + COLOR[e.to],
                { html: "<span class='ok'>sim</span>" },
              ];
            }),
          });
        }
      ),
      G.domStep(
        "Cotas: por que Δ e ω não resolvem sozinhos",
        "<p>Duas cotas clássicas aparecem aqui e nenhuma delas dá a resposta: Δ(G) = 3 fornece só χ ≤ 4 " +
          "(ou χ ≤ 3 por Brooks, já que G é conexo, não é completo nem ciclo ímpar), e ω(G) = 2 fornece só " +
          "χ ≥ 2.</p>" +
          "<p>As duas juntas deixam χ ∈ {2, 3}. Quem decide é a bipartição exibida — a cota superior 2 vem da " +
          "coloração, não de Brooks.</p>" +
          G.choice(
            "Qual argumento fecha a cota superior χ ≤ 2?",
            [
              {
                text: "a partição {a, d, f, g} / {b, c, e, h} com as 12 arestas conferidas",
                ok: true,
                why: "<p>Exibir uma coloração própria com 2 cores é a definição de χ ≤ 2. É a única das três " +
                  "que produz a cota 2.</p>",
              },
              {
                text: "Brooks, porque G é conexo, não é completo nem ciclo ímpar",
                why: "<p>Brooks entrega χ ≤ Δ = 3. Verdadeiro, porém frouxo: 3 não é 2. Citar Brooks e parar " +
                  "aí deixa a questão sem resposta.</p>",
              },
              {
                text: "ω(G) = 2, já que a maior clique é uma aresta",
                why: "<p>ω dá cota <em>inferior</em>: χ ≥ ω = 2. Usá-la como cota superior é o erro clássico " +
                  "aqui — o C₅ tem ω = 2 e χ = 3.</p>",
              },
            ],
            { tag: "Decida antes de conferir" }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Cota", "Valor", "O que ela permite concluir"],
            rows: [
              ["ω(G)", "2", "χ ≥ 2 (não prova χ = 2)"],
              ["Δ(G)", "3", "χ ≤ 4; por Brooks, χ ≤ 3"],
              ["bipartição exibida", "2 classes", "χ ≤ 2 — é esta que fecha"],
              ["χ(G)", "2", "resposta"],
            ],
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro que zera a justificativa",
            html: "“Não tem triângulo, logo χ = 2” está errado. O que prova χ ≤ 2 é a 2-coloração própria " +
              "(ou a ausência de ciclo ímpar), nunca o tamanho da maior clique.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Q₃ é bipartido e tem arestas, então precisa de duas cores e duas bastam.</p>",
        function (host) {
          G.legend(host, [
            { tone: 0, label: "cor 0 — paridade par: {a, d, f, g}" },
            { tone: 1, label: "cor 1 — paridade ímpar: {b, c, e, h}" },
          ], { title: "2-coloração exibida" });
          G.checklist(host, [
            { text: "cota inferior: existe aresta ⇒ χ ≥ 2", cls: "ok" },
            { text: "cota superior: 2-coloração própria exibida ⇒ χ ≤ 2", cls: "ok" },
            { text: "as 12 arestas ligam paridades diferentes (nenhuma monocromática)", cls: "ok" },
            { text: "bipartido ⇒ nenhum ciclo ímpar; as seis faces são C₄", cls: "ok" },
            { text: "não concluir χ = 2 a partir de ω = 2 ou de Brooks", cls: "no" },
          ], { title: "Checklist da justificativa" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<strong>χ = 2</strong>. Justificativa: há aresta, logo χ ≥ 2; e a partição " +
              "{a, d, f, g} / {b, c, e, h} é própria (toda aresta de Q₃ troca um bit e inverte a paridade), " +
              "logo χ ≤ 2.",
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Pedido “determine χ e justifique”: sempre entregue as duas cotas, ≥ e ≤.</li>" +
              "<li>Suspeite de bipartido quando o desenho só tem ciclos pares (faces C₄, grade, cubo, árvore).</li>" +
              "<li>Prove a cota superior <em>exibindo</em> a coloração — vale mais que citar teorema.</li>" +
              "<li>Se houver estrutura algébrica (bits, coordenadas, níveis), use-a: ela cobre todas as arestas de uma vez.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-23-01-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 3 · 2023/1",
    title: "Número cromático do cubo Q₃",
    type: "conceitual",
    tags: ["número cromático", "coloração", "bipartido"],
    hubDesc: "Reconhecer Q₃ bipartido e concluir χ = 2.",
    statement:
      "<p>Determine o número cromático do seguinte grafo e justifique sua resposta " +
      "(resposta sem justificativa ou cuja justificativa não seja adequada será desconsiderada).</p>" +
      "<p><strong>Grafo (cubo Q<sub>3</sub> desenhado no plano):</strong> V = {a,b,c,d,e,f,g,h}. " +
      "Arestas: {a,b}, {b,d}, {d,c}, {c,a}, {e,f}, {f,h}, {h,g}, {g,e}, {a,e}, {b,f}, {c,g}, {d,h}.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p3-23-01-q4",
      label: "3ª avaliação 2023/1 · Q4",
      exam: "p3-23-01",
      item: "q4",
    },
    answers: { chi: 2 },
    parts: [{ label: "Resolução", build: build }],
  });
})();
