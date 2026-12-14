/*
 * lista-d.js - Compiladores, Lista D.
 *
 * Resolução passo a passo de:
 *   Q1 - Cool: despacho dinâmico e SELF_TYPE (preenchimento de lacunas).
 *   Q2 - Gerenciamento de memória: contagem de referências na heap.
 *   Q3 - Geração de código: máquina de pilha sem frame pointer (offsets de $sp).
 *   Q4 - Alocação de registradores: vivacidade, CFG, RIG e coloração.
 *   Q5 - Alocação de registradores: sequência de eliminação (simplify) com k = 3.
 *
 * Reaproveita o kit visual em kit.js (EX.Compilers) e acrescenta helpers locais
 * para a pilha (Q3) e para o RIG com vértices removidos/coloridos (Q4/Q5).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;

  function register(spec) {
    EX.registry.add({
      id: spec.id,
      num: spec.num,
      subject: "Compiladores - Lista D",
      section: spec.section,
      title: spec.title,
      type: spec.type || "computacional",
      tags: spec.tags || [],
      hubDesc: spec.hubDesc,
      statement: spec.statement,
      parts: [{ label: "Resolução", build: spec.build }],
    });
  }

  // --- helper: passo só de conceito (callout no painel visual) ------------
  function noteStep(title, body, html) {
    return C.domStep(title, body, html);
  }

  // --- helper: visão de pilha (cresce para baixo; ($sp) é o topo livre) ----
  // slots[d] => offset 4*d ($sp).  slots[0] é o topo (offset 0 => "($sp)").
  // Cada slot: { val, note, free }.  spec.highlight: lista de offsets a realçar.
  function stackView(svg, spec) {
    spec = spec || {};
    var slots = spec.slots || [];
    var n = slots.length;
    var cw = spec.cellW || 150;
    var ch = spec.cellH || 40;
    var x = spec.x || 250;
    var top = (spec.y || 22) + (spec.deeper ? 24 : 0);
    var hi = {};
    (spec.highlight || []).forEach(function (o) { hi[o] = true; });
    var W = spec.w || 640;
    svg.view(W, top + n * ch + 18);
    for (var d = n - 1; d >= 0; d--) {
      var rowIdx = (n - 1) - d;            // topo do desenho = maior offset
      var y = top + rowIdx * ch;
      var off = d * 4;
      var slot = slots[d] || {};
      var on = hi[off];
      var fill = on ? "var(--yellow-soft)" : (slot.free ? "var(--bg)" : "var(--bg-soft)");
      var stroke = on ? "var(--yellow)" : (slot.free ? "var(--border)" : "var(--ink)");
      svg.rect(x, y, cw, ch, { fill: fill, stroke: stroke, strokeWidth: on ? 3 : 2, dashed: slot.free });
      svg.text(x + cw / 2, y + ch / 2, slot.free ? "(livre)" : (slot.val != null ? slot.val : ""), {
        mono: true, weight: slot.free ? 500 : 700, size: 14,
        color: slot.free ? "var(--ink-mute)" : "var(--ink)",
      });
      var offLabel = off === 0 ? "($sp)" : off + "($sp)";
      svg.text(x - 16, y + ch / 2, offLabel, {
        anchor: "end", mono: true, size: 13,
        color: on ? "var(--yellow)" : (off === 0 ? "var(--accent)" : "var(--ink-dim)"),
        weight: on || off === 0 ? 700 : 500,
      });
      if (slot.note) svg.text(x + cw + 16, y + ch / 2, slot.note, {
        anchor: "start", size: 12, color: on ? "var(--ink)" : "var(--ink-mute)",
      });
    }
    // continuação para baixo (offsets maiores, área salva): só um aviso textual,
    // desenhado na folga reservada acima da primeira célula.
    if (spec.deeper) {
      svg.text(x + cw / 2, top - 12, "⋮  " + spec.deeper, { size: 12, color: "var(--ink-mute)" });
    }
    // marcador do $sp apontando para o topo livre (offset 0 => linha de baixo),
    // à esquerda dos rótulos de offset para não sobrepor "($sp)".
    var spY = top + (n - 1) * ch + ch / 2;
    svg.text(x - 108, spY, "$sp", { anchor: "end", mono: true, size: 13, color: "var(--accent)", weight: 700 });
    svg.arrow(x - 100, spY, x - 66, spY, { color: "var(--accent)", head: 7, strokeWidth: 2 });
  }

  // O assembly da Q3 fica fixo acima da pilha (rolado até a linha ativa) em vez
  // de ser substituído pelos passos: o código continua sempre visível enquanto a
  // pilha avança. spec.codeActive = linhas do assembly a realçar neste passo.
  function stackStep(spec) {
    return {
      title: spec.title,
      body: spec.body,
      visual: { type: "dom", draw: function (host) {
        var U = EX.util;
        host.innerHTML = "";
        var box = U.el("div", "q3-codestack");
        var codeWrap = U.el("div", "q3-code-pane");
        EX.Content.code(codeWrap, { code: Q3_ASM_BLANK, lang: "text", active: spec.codeActive || [] });
        box.appendChild(codeWrap);
        var svgEl = U.svgEl("svg", { class: "q3-stack-svg" });
        box.appendChild(svgEl);
        host.appendChild(box);
        stackView(new EX.SvgSurface(svgEl), { slots: spec.slots, highlight: spec.highlight, deeper: spec.deeper, w: spec.w });
        var act = codeWrap.querySelector(".ex-code-line.active");
        if (act) codeWrap.scrollTop = Math.max(0, act.offsetTop - codeWrap.clientHeight / 2 + act.offsetHeight / 2);
      } },
    };
  }

  // --- helper: RIG com vértices removidos / coloridos / realçados ----------
  function drawRig(svg, spec) {
    spec = spec || {};
    var W = spec.w || 720, H = spec.h || 330;
    svg.view(W, H);
    var nodes = spec.nodes || {};
    var removed = {};
    (spec.removed || []).forEach(function (id) { removed[id] = true; });
    var colors = spec.colors || {};
    var hi = {};
    (spec.highlight || []).forEach(function (id) { hi[id] = true; });
    (spec.edges || []).forEach(function (e) {
      var a = nodes[e[0]], b = nodes[e[1]];
      if (!a || !b) return;
      var faded = removed[e[0]] || removed[e[1]];
      svg.line(a.x, a.y, b.x, b.y, {
        stroke: faded ? "var(--border)" : "var(--ink)",
        strokeWidth: faded ? 1.5 : 3,
        dashed: faded,
      });
    });
    Object.keys(nodes).forEach(function (id) {
      var n = nodes[id];
      var isOut = removed[id];
      var fill = isOut ? "var(--bg)" : (colors[id] || "var(--bg-soft)");
      var stroke = hi[id] ? "var(--yellow)" : (isOut ? "var(--border)" : "var(--ink)");
      svg.circle(n.x, n.y, n.r || 16, { fill: fill, stroke: stroke, strokeWidth: hi[id] ? 4 : (isOut ? 1.5 : 2) });
      svg.text(n.x, n.y - 29, id, {
        color: hi[id] ? "var(--yellow)" : (isOut ? "var(--ink-mute)" : "var(--red)"),
        weight: 700, size: 17,
      });
      if (spec.degrees && spec.degrees[id] != null && !isOut) {
        svg.text(n.x, n.y + 1, String(spec.degrees[id]), { color: "var(--ink)", weight: 700, size: 13, mono: true });
      }
    });
    if (spec.note) svg.text(W / 2, H - 12, spec.note, { size: 13, color: "var(--ink-dim)" });
  }

  function degreesOf(nodeIds, edges, removed) {
    var rem = {};
    (removed || []).forEach(function (id) { rem[id] = true; });
    var deg = {};
    nodeIds.forEach(function (id) { if (!rem[id]) deg[id] = 0; });
    edges.forEach(function (e) {
      if (rem[e[0]] || rem[e[1]]) return;
      if (deg[e[0]] != null) deg[e[0]]++;
      if (deg[e[1]] != null) deg[e[1]]++;
    });
    return deg;
  }

  /* ===================================================================== *
   * Q1 - Cool: despacho dinâmico e SELF_TYPE                               *
   * ===================================================================== */
  var COOL_SKELETON =
    "class A {\n" +
    "    a: A;\n" +
    "    one(): A { a <- _________ };\n" +
    "    two(): A { a };\n" +
    "    three(): String { _________ };\n" +
    "};\n" +
    "class B inherits A {\n" +
    "    three(): String { _________ };\n" +
    "};\n" +
    "class C inherits A {\n" +
    "    two(): A { new A };\n" +
    "    three(): String { _________ };\n" +
    "};";

  var COOL_FILLED =
    "class A {\n" +
    "    a: A;\n" +
    "    one(): A { a <- new SELF_TYPE };\n" +
    "    two(): A { a };\n" +
    "    three(): String { \"Cool\" };\n" +
    "};\n" +
    "class B inherits A {\n" +
    "    three(): String { \"are\" };\n" +
    "};\n" +
    "class C inherits A {\n" +
    "    two(): A { new A };\n" +
    "    three(): String { \"compilers\" };\n" +
    "};";

  var COOL_MAIN =
    "class Main {\n" +
    "  main(): Object {\n" +
    "    let io: IO <- new IO,\n" +
    "        b: B <- new B,\n" +
    "        c: C <- new C\n" +
    "    in {\n" +
    "      io.out_string(c.two().three());\n" +
    "      io.out_string(\" \");\n" +
    "      io.out_string(c.one().three());\n" +
    "      io.out_string(\" \");\n" +
    "      io.out_string(b.one().three());\n" +
    "      io.out_string(\" \");\n" +
    "      io.out_string(c.one().two().one().three());\n" +
    "    }\n" +
    "  };\n" +
    "};";

  var COOL_SKELETON_COMPLETE = COOL_SKELETON + "\n\n" + COOL_MAIN;
  var COOL_FILLED_COMPLETE = COOL_FILLED + "\n\n" + COOL_MAIN;

  register({
    id: "d-q01-self-type-dispatch",
    num: "1",
    section: "Despacho Dinâmico e SELF_TYPE",
    title: "Cool: preenchimento de lacunas com SELF_TYPE",
    tags: ["self_type", "heranca", "dispatch", "subtipo"],
    hubDesc: "Preencher 4 lacunas em Cool usando despacho dinâmico e new SELF_TYPE para imprimir a frase certa.",
    statement:
      "Preencha as lacunas das linhas <b>3, 5, 8 e 12</b> (e somente elas), cada uma com " +
      "uma única expressão Cool sem blocos, de modo que o programa imprima " +
      "<code>Cool compilers are Cool</code>.",
    build: function () {
      return [
        C.codeStep({
          title: "O esqueleto e o objetivo",
          body:
            "<p>Temos três classes: <code>A</code> (raiz) e <code>B</code>, <code>C</code> que " +
            "<b>herdam</b> de <code>A</code>. O código completo da questão está abaixo; as quatro " +
            "lacunas estão nas linhas <b>3, 5, 8 e 12</b>.</p>" +
            "<p>O <code>main</code> encadeia chamadas a <code>one()</code>, <code>two()</code> e " +
            "<code>three()</code> sobre objetos <code>b: B</code> e <code>c: C</code>. " +
            "Precisamos que a saída seja exatamente <code>Cool compilers are Cool</code>.</p>",
          code: COOL_SKELETON_COMPLETE,
          lang: "text",
          active: [3, 5, 8, 12],
        }),
        C.codeStep({
          title: "O programa principal (main)",
          body:
            "<p>Este é o <b>driver</b> da questão: cria <code>b: B</code> e <code>c: C</code> e imprime " +
            "quatro chamadas encadeadas separadas por espaços. A saída é a <b>concatenação</b> dessas " +
            "quatro impressões &mdash; e precisa dar exatamente <code>Cool compilers are Cool</code>.</p>" +
            "<p><code>b</code> e <code>c</code> chamam o mesmo <code>one()</code> (herdado de " +
            "<code>A</code>), mas o resultado muda conforme a <b>classe real</b> do receptor &mdash; é o " +
            "que os próximos passos exploram.</p>",
          code: COOL_SKELETON_COMPLETE,
          lang: "text",
          active: [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
        }),
        {
          title: "Conceito: herança e despacho dinâmico",
          body:
            "<p>Em Cool, a chamada <code>obj.metodo()</code> usa <b>despacho dinâmico</b>: o método " +
            "executado é escolhido pelo <b>tipo dinâmico</b> (o tipo real do objeto em tempo de " +
            "execução), não pelo tipo declarado.</p>" +
            "<p>Como <code>B</code> e <code>C</code> <b>sobrescrevem</b> <code>three()</code>, " +
            "<code>x.three()</code> chama a versão da classe real de <code>x</code>. Os métodos não " +
            "sobrescritos (como <code>one()</code>) são <b>herdados</b> de <code>A</code>.</p>",
          visual: { type: "svg", draw: function (svg) {
            EX.Diagram.uml(svg, {
              classes: [
                { name: "A", attributes: ["a : A"], methods: ["one() : A", "two() : A", "three() : String"], x: 250, y: 22, w: 210 },
                { name: "B", attributes: [], methods: ["three() : String"], x: 60, y: 250, w: 180 },
                { name: "C", attributes: [], methods: ["two() : A", "three() : String"], x: 460, y: 250, w: 220 },
              ],
              relations: [
                { from: "B", to: "A", kind: "inherit" },
                { from: "C", to: "A", kind: "inherit" },
              ],
            }, { view: [740, 380] });
          } },
        },
        noteStep(
          "Conceito: new SELF_TYPE",
          "<p><code>SELF_TYPE</code> quer dizer: “o próprio tipo de <code>self</code>”. Na checagem, ele " +
            "preserva o tipo do receptor da chamada em vez de jogar tudo para a classe-base.</p>" +
            "<p>No caso especial <code>new SELF_TYPE</code>, a criação em runtime usa a <b>classe real</b> " +
            "do objeto <code>self</code>. Assim, o mesmo código herdado de <code>A</code> cria um " +
            "<code>B</code> quando roda sobre <code>B</code>, e um <code>C</code> quando roda sobre " +
            "<code>C</code>.</p>" +
            "<p>Essa separação é a chave: <code>SELF_TYPE</code> é uma ferramenta do sistema de tipos; " +
            "<code>new SELF_TYPE</code> usa a classe real para alocar o objeto certo.</p>",
          "<div class='ex-callout tip'><div class='ex-callout-title'>A chave da questão</div>" +
            "<p><code>a &lt;- new SELF_TYPE</code> em <code>A.one()</code>:</p>" +
            "<pre class='formula'>receptor é B  =>  new SELF_TYPE cria um B\n" +
            "receptor é C  =>  new SELF_TYPE cria um C\n" +
            "receptor é A  =>  new SELF_TYPE cria um A</pre>" +
            "<p>Depois, <code>.three()</code> sobre esse objeto imprime a palavra da classe certa.</p></div>"
        ),
        C.codeStep({
          title: "Comando 1: io.out_string(c.two().three())",
          body:
            "<p>Antes de ver a resposta, acompanhe a linha destacada do <code>main</code> junto com " +
            "as definições de método destacadas nas classes.</p>" +
            "<p>Em <code>io.out_string(c.two().three())</code>, primeiro avaliamos o argumento de " +
            "<code>out_string</code>. O receptor inicial é <code>c</code>, um objeto de classe " +
            "<code>C</code>.</p>" +
            "<p>Passo a passo: <code>c.two()</code> faz despacho dinâmico e procura <code>two</code> " +
            "em <b>C</b>; encontra <code>C.two()</code>, que executa <code>new A</code>. O próximo " +
            "receptor passa a ser um objeto <code>A</code>. Então <code>.three()</code> procura " +
            "<code>three</code> em <b>A</b> e encontra <code>A.three()</code>. Por isso esse comando " +
            "imprime <b>Cool</b>.</p>",
          code: COOL_SKELETON_COMPLETE,
          lang: "text",
          active: [5, 11, 21],
        }),
        C.codeStep({
          title: "Comando 2: io.out_string(c.one().three())",
          body:
            "<p>Agora a linha destacada chama <code>one()</code>. Esse método não aparece em " +
            "<code>C</code>, então a busca usa a herança.</p>" +
            "<p>Em <code>c.one()</code>, o despacho dinâmico procura <code>one</code> em <b>C</b>; " +
            "não acha; sobe para <b>A</b> e executa <code>A.one()</code>. Mesmo executando o corpo de " +
            "<code>A.one()</code>, o <code>self</code> ainda é o objeto <code>C</code> que recebeu a " +
            "chamada.</p>" +
            "<p>Por isso <code>new SELF_TYPE</code> cria um <b>objeto C</b>. O <code>.three()</code> " +
            "seguinte procura <code>three</code> em <b>C</b>, encontra <code>C.three()</code> e " +
            "imprime <b>compilers</b>.</p>",
          code: COOL_SKELETON_COMPLETE,
          lang: "text",
          active: [3, 12, 23],
        }),
        C.codeStep({
          title: "Comando 3: io.out_string(b.one().three())",
          body:
            "<p>Este comando é igual ao anterior na forma, mas o receptor inicial agora é " +
            "<code>b</code>, um objeto de classe <code>B</code>.</p>" +
            "<p>Em <code>b.one()</code>, o despacho dinâmico procura <code>one</code> em <b>B</b>; " +
            "não acha; sobe para <b>A</b> e executa <code>A.one()</code>. Dentro desse método, " +
            "<code>self</code> é o objeto <code>B</code>.</p>" +
            "<p>Então <code>new SELF_TYPE</code> cria um <b>objeto B</b>. O <code>.three()</code> " +
            "seguinte procura <code>three</code> em <b>B</b>, encontra <code>B.three()</code> e " +
            "imprime <b>are</b>.</p>",
          code: COOL_SKELETON_COMPLETE,
          lang: "text",
          active: [3, 8, 25],
        }),
        C.codeStep({
          title: "Comando 4: io.out_string(c.one().two().one().three())",
          body:
            "<p>Este é o encadeamento que costuma confundir: o receptor muda de classe no meio da " +
            "expressão. Acompanhe a linha do <code>main</code> e as três definições destacadas.</p>" +
            "<p><code>c.one()</code> procura <code>one</code> em C, sobe para <code>A.one()</code>; " +
            "como <code>self</code> é C, <code>new SELF_TYPE</code> cria um C. Em seguida, " +
            "<code>.two()</code> roda sobre esse C e executa <code>C.two()</code>, que retorna " +
            "<code>new A</code>.</p>" +
            "<p>A partir daí o receptor é A: <code>.one()</code> executa <code>A.one()</code> e cria " +
            "um A; <code>.three()</code> executa <code>A.three()</code>. Portanto o último " +
            "<code>out_string</code> imprime <b>Cool</b>.</p>",
          code: COOL_SKELETON_COMPLETE,
          lang: "text",
          active: [3, 5, 11, 27],
        }),
        C.codeStep({
          title: "As lacunas preenchidas",
          body:
            "<p>Agora cada lacuna tem um papel claro.</p>" +
            "<p>Linha 3: <code>new SELF_TYPE</code> cria um objeto da classe real do receptor de " +
            "<code>one()</code>.</p>" +
            "<p>Linha 5: <code>\"Cool\"</code>, palavra de <code>A</code>. Linha 8: <code>\"are\"</code>, " +
            "palavra de <code>B</code>. Linha 12: <code>\"compilers\"</code>, palavra de <code>C</code>.</p>" +
            "<p>Note que <code>one()</code> faz a atribuição <code>a &lt;- new SELF_TYPE</code>; em Cool " +
            "uma atribuição <b>devolve o valor atribuído</b>, então <code>one()</code> retorna o novo " +
            "objeto recém-criado.</p>",
          code: COOL_FILLED_COMPLETE,
          lang: "text",
          active: [3, 5, 8, 12],
        }),
        C.tableStep({
          title: "O que cada classe responde",
          body:
            "<p>Resumo dos métodos depois de preencher. <code>B</code> e <code>C</code> herdam " +
            "<code>one()</code> de <code>A</code>; <code>C</code> também sobrescreve <code>two()</code>.</p>",
          headers: ["classe", "one()", "two()", "three()"],
          rows: [
            ["A", { html: "<code>a &lt;- new SELF_TYPE</code>" }, { html: "<code>a</code>" }, { html: "<code>\"Cool\"</code>" }],
            ["B : A", { html: "<span class='muted'>herda de A</span>" }, { html: "<span class='muted'>herda de A</span>" }, { html: "<code>\"are\"</code>" }],
            ["C : A", { html: "<span class='muted'>herda de A</span>" }, { html: "<code>new A</code>" }, { html: "<code>\"compilers\"</code>" }],
          ],
        }),
        C.tableStep({
          title: "Rastreando as quatro saídas",
          body:
            "<p>Cada <code>out_string</code> avalia a cadeia da esquerda para a direita. O " +
            "<code>three()</code> final imprime a palavra da classe do objeto que chegou ali.</p>",
          headers: ["expressão", "avaliação", "imprime"],
          rows: [
            [{ html: "<code>c.two().three()</code>" }, { html: "<code>C.two()</code> = <code>new A</code>; <code>A.three()</code>" }, { html: "<b>Cool</b>" }],
            [{ html: "<code>c.one().three()</code>" }, { html: "<code>one()</code> herdado; receptor <code>C</code> &rarr; <code>new SELF_TYPE</code> = um <code>C</code>; <code>C.three()</code>" }, { html: "<b>compilers</b>" }],
            [{ html: "<code>b.one().three()</code>" }, { html: "receptor <code>B</code> &rarr; <code>new SELF_TYPE</code> = um <code>B</code>; <code>B.three()</code>" }, { html: "<b>are</b>" }],
            [{ html: "<code>c.one().two().one().three()</code>" }, { html: "ver detalhe no próximo passo" }, { html: "<b>Cool</b>" }],
          ],
        }),
        C.tableStep({
          title: "Detalhe: a cadeia c.one().two().one().three()",
          body:
            "<p>O caso mais sutil é seguir quem será o receptor do próximo método.</p>" +
            "<p><code>new SELF_TYPE</code> acompanha a classe real de quem chamou <code>one()</code>. " +
            "<code>new A</code>, por outro lado, força um objeto <code>A</code>. Depois disso, o " +
            "<code>three()</code> final cai em <code>A</code> e imprime <code>Cool</code>.</p>",
          headers: ["#", "sub-expressão", "tipo do receptor", "método executado", "resultado"],
          rows: [
            ["1", { html: "<code>c.one()</code>" }, "C", { html: "<code>A.one()</code> &rarr; <code>new SELF_TYPE</code>" }, { html: "um <b>C</b>" }],
            ["2", { html: "<code>.two()</code>" }, "C", { html: "<code>C.two()</code> &rarr; <code>new A</code>" }, { html: "um <b>A</b>" }],
            ["3", { html: "<code>.one()</code>" }, "A", { html: "<code>A.one()</code> &rarr; <code>new SELF_TYPE</code>" }, { html: "um <b>A</b>" }],
            ["4", { html: "<code>.three()</code>" }, "A", { html: "<code>A.three()</code>" }, { html: "<b>\"Cool\"</b>" }],
          ],
        }),
        noteStep(
          "Saída final",
          "<p>Juntando as quatro impressões, separadas por espaços:</p>" +
            "<p><code>Cool</code> + <code>\" \"</code> + <code>compilers</code> + <code>\" \"</code> + " +
            "<code>are</code> + <code>\" \"</code> + <code>Cool</code>.</p>",
          "<div class='ex-callout tip'><div class='ex-callout-title'>Resultado</div>" +
            "<pre class='formula'>Cool compilers are Cool</pre>" +
            "<p>As lacunas (linhas 3, 5, 8, 12) são, respectivamente:</p>" +
            "<pre class='formula'>new SELF_TYPE\n\"Cool\"\n\"are\"\n\"compilers\"</pre></div>"
        ),
      ];
    },
  });

  /* ===================================================================== *
   * Q2 - Contagem de referências na heap                                   *
   * ===================================================================== */
  var HEAP_CELLS_INIT = ["A", "B", "C", "D", "E", "F", "free"];
  // ponteiros (índices): 0=A 1=B 2=C 3=D 4=E 5=F 6=free
  var PTRS_INIT = [
    { from: 0, to: 1, side: "bottom" }, // A -> B
    { from: 0, to: 4, side: "top" },    // A -> E
    { from: 1, to: 2, side: "top" },    // B -> C
    { from: 2, to: 1, side: "bottom" }, // C -> B
    { from: 3, to: 4, side: "bottom" }, // D -> E
    { from: 3, to: 5, side: "top" },    // D -> F
    { from: 5, to: 3, side: "bottom" }, // F -> D
  ];
  var PTRS_AFTER1 = [
    { from: 0, to: 1, side: "bottom" }, // A -> B
    { from: 0, to: 4, side: "top" },    // A -> E
    { from: 1, to: 2, side: "top" },    // B -> C
    { from: 2, to: 3, side: "bottom" }, // C -> D  (mudou)
    { from: 3, to: 4, side: "bottom" }, // D -> E
    { from: 3, to: 5, side: "top" },    // D -> F
    { from: 5, to: 3, side: "bottom" }, // F -> D
  ];
  var PTRS_FINAL = [
    { from: 0, to: 4, side: "top" },    // A -> E
    { from: 3, to: 4, side: "bottom" }, // D -> E
    { from: 3, to: 5, side: "top" },    // D -> F
    { from: 5, to: 3, side: "bottom" }, // F -> D
  ];

  register({
    id: "d-q02-contagem-referencias",
    num: "2",
    section: "Gerenciamento de Memória",
    title: "Heap e contagem de referências",
    tags: ["reference-counting", "gc", "contagem de referencias"],
    hubDesc: "Atualizar contagens, liberar em cascata e observar que ciclos vazam na contagem de referências.",
    statement:
      "Na heap <code>root &rarr; A | B | C | D | E | F | free</code>, aplique " +
      "<code>C.ptrParaB = D</code> e depois <code>A.ptrParaB = NULL</code> usando " +
      "<b>contagem de referências</b>. Apresente a heap final, com <code>root</code>, contagens " +
      "atualizadas e áreas livres.",
    build: function () {
      return [
        {
          title: "Estado inicial e a ideia do método",
          body:
            "<p>A regra começa contando setas que <b>chegam</b> em cada objeto.</p>" +
            "<p>Na <b>contagem de referências</b>, cada objeto guarda quantos ponteiros apontam para ele. " +
            "Quando essa contagem chega a <b>0</b>, o objeto é liberado.</p>" +
            "<p>Ao liberar um objeto, removemos também as setas que saíam dele. Isso decrementa outros " +
            "contadores e pode gerar uma cascata.</p>" +
            "<p>Esta é a leitura das setas da figura original (mantida como referência visual).</p>",
          visual: { type: "svg", draw: function (svg) {
            C.heap(svg, { cells: HEAP_CELLS_INIT, root: 0, free: [6], pointers: PTRS_INIT, note: "estado inicial da heap" });
          } },
        },
        C.tableStep({
          title: "Contagens iniciais",
          body:
            "<p>Basta contar quantas setas <b>chegam</b> em cada objeto. <code>A</code> é apontado só " +
            "pela <code>root</code>; <code>B</code> por <code>A</code> e <code>C</code>; e assim por diante.</p>",
          headers: ["objeto", "referências recebidas", "contagem"],
          rows: [
            ["A", { html: "<code>root</code>" }, "1"],
            ["B", { html: "<code>A</code>, <code>C</code>" }, "2"],
            ["C", { html: "<code>B</code>" }, "1"],
            ["D", { html: "<code>F</code>" }, "1"],
            ["E", { html: "<code>A</code>, <code>D</code>" }, "2"],
            ["F", { html: "<code>D</code>" }, "1"],
          ],
        }),
        {
          title: "Atribuição 1: C.ptrParaB = D",
          body:
            "<p>Uma atribuição de ponteiro tem dois efeitos: o alvo antigo perde uma referência; o alvo " +
            "novo ganha uma.</p>" +
            "<p><code>C</code> deixava de apontar para <code>B</code> e passa a apontar para " +
            "<code>D</code>. Atualizamos só essas duas contagens:</p>" +
            "<pre class='formula'>B: 2 -> 1   (perdeu a referência de C)\nD: 1 -> 2   (ganhou a referência de C)</pre>" +
            "<p>Ninguém zerou ainda, então nada é liberado neste passo.</p>",
          visual: { type: "svg", draw: function (svg) {
            C.heap(svg, { cells: HEAP_CELLS_INIT, root: 0, free: [6], pointers: PTRS_AFTER1, note: "após C.ptrParaB = D" });
          } },
        },
        {
          title: "Atribuição 2: A.ptrParaB = NULL",
          body:
            "<p>Remove a referência de <code>A</code> para <code>B</code>:</p>" +
            "<pre class='formula'>B: 1 -> 0   ==> B é liberado</pre>" +
            "<p>A contagem de <code>B</code> chega a zero, então <code>B</code> vira área livre. " +
            "Mas a história não acaba aqui: liberar <code>B</code> dispara uma cascata.</p>",
          visual: { type: "svg", draw: function (svg) {
            C.heap(svg, {
              cells: ["A", "free", "C", "D", "E", "F", "free"],
              root: 0, free: [1, 6],
              pointers: [
                { from: 0, to: 4, side: "top" },
                { from: 1, to: 2, side: "top", free: true },
                { from: 2, to: 3, side: "bottom" },
                { from: 3, to: 4, side: "bottom" },
                { from: 3, to: 5, side: "top" },
                { from: 5, to: 3, side: "bottom" },
              ],
              note: "B foi liberado (sua seta B->C será desfeita na cascata)",
            });
          } },
        },
        {
          title: "Liberação em cascata",
          body:
            "<p>A cascata acontece porque liberar um objeto também remove as setas que saíam dele.</p>" +
            "<p>Ao liberar <code>B</code>, desfazemos a seta <code>B &rarr; C</code>:</p>" +
            "<pre class='formula'>C: 1 -> 0   ==> C é liberado</pre>" +
            "<p>Como (após a atribuição 1) <code>C</code> apontava para <code>D</code>, liberar " +
            "<code>C</code> desfaz <code>C &rarr; D</code>:</p>" +
            "<pre class='formula'>D: 2 -> 1   (continua &gt; 0, sobrevive)</pre>" +
            "<p>A cascata para aqui: nenhuma outra contagem zerou.</p>",
          visual: { type: "svg", draw: function (svg) {
            C.heap(svg, { cells: ["A", "free", "free", "D", "E", "F", "free"], root: 0, free: [1, 2, 6], pointers: PTRS_FINAL, note: "C também liberado; D volta à contagem 1" });
          } },
        },
        {
          title: "Heap final, contagens e a limitação dos ciclos",
          body:
            "<p>Continuam alocados <code>A</code>, <code>D</code>, <code>E</code> e <code>F</code>; " +
            "<code>B</code> e <code>C</code> foram para a lista livre (junto da célula <code>free</code> " +
            "já existente).</p>" +
            "<p>Uma lista livre válida é <code>free &rarr; B &rarr; C &rarr; ...</code> (a ordem " +
            "<code>B</code>/<code>C</code> pode inverter conforme a implementação insira no início da " +
            "lista durante a recursão).</p>",
          visual: { type: "svg", draw: function (svg) {
            C.heap(svg, { cells: ["A", "free", "free", "D", "E", "F", "free"], root: 0, free: [1, 2, 6], pointers: PTRS_FINAL, note: "heap final: A, D, E, F alocados" });
          } },
        },
        C.tableStep({
          title: "Contagens finais",
          body:
            "<div class='ex-callout warn'><div class='ex-callout-title'>Por que D e F sobrevivem?</div>" +
            "<p><code>D</code> e <code>F</code> formam um <b>ciclo</b> (<code>D &rarr; F</code> e " +
            "<code>F &rarr; D</code>) e <b>não são alcançáveis pela <code>root</code></b>. Ainda assim, " +
            "a contagem de referências <b>não os libera</b>, porque cada um mantém a contagem do outro " +
            "em 1. Esta é a limitação clássica do método: <b>ciclos vazam</b>.</p></div>",
          headers: ["objeto", "estado", "contagem final"],
          rows: [
            ["A", { html: "<span class='ok'>alocado</span>" }, "1"],
            ["B", { html: "<span class='no'>livre</span>" }, "0"],
            ["C", { html: "<span class='no'>livre</span>" }, "0"],
            ["D", { html: "<span class='ok'>alocado</span>" }, "1"],
            ["E", { html: "<span class='ok'>alocado</span>" }, "2"],
            ["F", { html: "<span class='ok'>alocado</span>" }, "1"],
          ],
        }),
      ];
    },
  });

  /* ===================================================================== *
   * Q3 - Máquina de pilha sem frame pointer                                *
   * ===================================================================== */
  var Q3_COOL =
    "class Main {\n" +
    "  f(x: Object): Int {\n" +
    "    1 + case x of\n" +
    "      i: Int    => let y: Int <- 1 in y + i;\n" +
    "      s: String => { s <- \"hello\"; 1 + s.length() };\n" +
    "    esac\n" +
    "  };\n" +
    "};";

  var Q3_ASM_FILLED =
    "Main.f:\n" +
    "    addiu $sp $sp -8\n" +
    "    sw    $s0 8($sp)\n" +
    "    sw    $ra 4($sp)\n" +
    "    lw    $a0 int_const1\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    lw    $a0 16($sp)        # (1) carrega x\n" +
    "    lw    $t0 ($a0)          # get type tag\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    bne   $t0 INT_TAG label0\n" +
    "    lw    $a0 int_const1\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    lw    $a0 4($sp)         # (2) carrega y\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    lw    $a0 12($sp)        # (3) carrega i\n" +
    "    lw    $t0 4($sp)         # (4) carrega 1o operando (y)\n" +
    "    add($a0, $t0)\n" +
    "    addiu $sp $sp 4\n" +
    "    addiu $sp $sp 4\n" +
    "    b label2\n" +
    "label0:\n" +
    "    bne   $t0 STR_TAG label1\n" +
    "    lw    $a0 str_const0\n" +
    "    sw    $a0 4($sp)         # (5) s <- \"hello\"\n" +
    "    lw    $a0 int_const1\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    lw    $a0 8($sp)         # (6) carrega s\n" +
    "    jal   String.length\n" +
    "    lw    $t0 4($sp)         # (7) carrega 1o operando (1)\n" +
    "    add($a0, $t0)\n" +
    "    addiu $sp $sp 4\n" +
    "    b label2\n" +
    "label1:\n" +
    "    jal case_abort\n" +
    "label2:\n" +
    "    addiu $sp $sp 4\n" +
    "    lw    $t0 4($sp)         # (8) carrega 1 externo\n" +
    "    add($a0, $t0)\n" +
    "    addiu $sp $sp 4\n" +
    "    lw    $ra 4($sp)\n" +
    "    lw    $s0 8($sp)\n" +
    "    addiu $sp $sp 8";

  // Mesmo assembly, porém com as 8 lacunas (o enunciado a resolver).
  var Q3_ASM_BLANK =
    "Main.f:\n" +
    "    addiu $sp $sp -8\n" +
    "    sw    $s0 8($sp)\n" +
    "    sw    $ra 4($sp)\n" +
    "    lw    $a0 int_const1\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    lw    $a0 ____($sp)      # (1)\n" +
    "    lw    $t0 ($a0)          # get type tag\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    bne   $t0 INT_TAG label0\n" +
    "    lw    $a0 int_const1\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    lw    $a0 ____($sp)      # (2)\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    lw    $a0 ____($sp)      # (3)\n" +
    "    lw    $t0 ____($sp)      # (4)\n" +
    "    add($a0, $t0)\n" +
    "    addiu $sp $sp 4\n" +
    "    addiu $sp $sp 4\n" +
    "    b label2\n" +
    "label0:\n" +
    "    bne   $t0 STR_TAG label1\n" +
    "    lw    $a0 str_const0\n" +
    "    sw    $a0 ____($sp)      # (5)\n" +
    "    lw    $a0 int_const1\n" +
    "    sw    $a0 ($sp)\n" +
    "    addiu $sp $sp -4\n" +
    "    lw    $a0 ____($sp)      # (6)\n" +
    "    jal   String.length\n" +
    "    lw    $t0 ____($sp)      # (7)\n" +
    "    add($a0, $t0)\n" +
    "    addiu $sp $sp 4\n" +
    "    b label2\n" +
    "label1:\n" +
    "    jal case_abort\n" +
    "label2:\n" +
    "    addiu $sp $sp 4\n" +
    "    lw    $t0 ____($sp)      # (8)\n" +
    "    add($a0, $t0)\n" +
    "    addiu $sp $sp 4\n" +
    "    lw    $ra 4($sp)\n" +
    "    lw    $s0 8($sp)\n" +
    "    addiu $sp $sp 8";

  register({
    id: "d-q03-maquina-pilha-offsets",
    num: "3",
    section: "Geração de Código",
    title: "Máquina de pilha sem frame pointer",
    tags: ["assembly", "pilha", "geracao de codigo", "activation-record"],
    hubDesc: "Preencher offsets de $sp acompanhando a pilha crescer a cada push da máquina de pilha.",
    statement:
      "Sem <b>frame pointer</b>, referenciamos temporários por <b>offsets de <code>$sp</code></b>, " +
      "que são estaticamente conhecidos. Preencha as 8 lacunas de <code>load</code>/<code>store</code> " +
      "do assembly gerado para a função <code>f</code> abaixo.",
    build: function () {
      return [
        C.codeStep({
          title: "O código Cool e a estratégia",
          body:
            "<p>Sem frame pointer, não há um endereço fixo para o frame. O ponto de referência é sempre " +
            "<code>$sp</code>, que muda quando empilhamos ou desempilhamos.</p>" +
            "<p>Por isso, a pergunta de cada lacuna é: quantos bytes separam o <code>$sp</code> atual " +
            "do valor que quero acessar?</p>" +
            "<p>A função avalia <code>1 + case x of ...</code>. Vamos seguir a pilha passo a passo.</p>",
          code: Q3_COOL,
          lang: "text",
        }),
        C.codeStep({
          title: "O assembly a completar (as 8 lacunas)",
          body:
            "<p>Este é o assembly gerado para <code>f</code>, com as <b>8 lacunas</b> de " +
            "<code>load</code>/<code>store</code> marcadas de <code>(1)</code> a <code>(8)</code>. Cada " +
            "lacuna é um offset <code>N($sp)</code> que precisamos descobrir.</p>" +
            "<p>A estratégia é acompanhar a pilha crescendo a cada push e ler o offset de cada valor no " +
            "momento em que ele é usado &mdash; o que fazemos nos próximos passos.</p>",
          code: Q3_ASM_BLANK,
          lang: "text",
          active: [8, 16, 19, 20, 28, 32, 34, 42],
        }),
        stackStep({
          codeActive: [6, 7],
          title: "Convenção de push da máquina de pilha",
          body:
            "<p>Antes de preencher offsets, fixe a convenção da pilha. Esta máquina empilha um valor com " +
            "o par:</p>" +
            "<pre class='formula'>sw    $a0 ($sp)     ; grava no topo livre\naddiu $sp $sp -4    ; desce o $sp 4 bytes</pre>" +
            "<p>A pilha <b>cresce para baixo</b>. Logo após um push, o valor recém-empilhado fica em " +
            "<code>4($sp)</code>, e <code>($sp)</code> volta a ser o <b>topo livre</b>. Valores mais " +
            "antigos ficam em <code>8($sp)</code>, <code>12($sp)</code>, ...</p>",
          slots: [
            { free: true, note: "topo livre (próximo push)" },
            { val: "ultimo empilhado", note: "fica em 4($sp)" },
            { val: "anterior", note: "8($sp)" },
          ],
          highlight: [4],
        }),
        stackStep({
          codeActive: [8],
          title: "Prólogo + push do 1 externo  ->  lacuna (1) = 16",
          body:
            "<p>O prólogo reserva 8 bytes e salva <code>$s0</code> e <code>$ra</code>; depois empilha o " +
            "<code>1</code> da expressão <code>1 + case ...</code>. Com isso <code>$sp</code> desceu 12 " +
            "bytes desde a entrada.</p>" +
            "<p>O parâmetro <code>x</code>, que o chamador deixou logo acima do frame, fica agora em " +
            "<code>16($sp)</code>. Por isso a 1a lacuna carrega <code>x</code> de <code>16($sp)</code>.</p>",
          slots: [
            { free: true, note: "topo livre" },
            { val: "1", note: "1 externo (de 1 + case)" },
            { val: "$ra", note: "endereço de retorno" },
            { val: "$s0", note: "registrador salvo" },
            { val: "x", note: "parâmetro x  <- lacuna (1)" },
          ],
          highlight: [16],
        }),
        stackStep({
          codeActive: [10, 11],
          title: "Empilha o objeto do case  ->  fica em 4($sp)",
          body:
            "<p>Carregamos <code>x</code>, lemos seu <i>type tag</i> e <b>empilhamos o objeto do " +
            "<code>case</code></b> (será tratado como <code>i</code> no ramo Int ou <code>s</code> no " +
            "ramo String). Recém-empilhado, ele fica em <code>4($sp)</code>.</p>" +
            "<p>Tudo o que estava na pilha \"desceu\" 4 bytes: o <code>1</code> externo agora está em " +
            "<code>8($sp)</code>, e <code>x</code> (parâmetro) em <code>20($sp)</code>.</p>",
          slots: [
            { free: true, note: "topo livre" },
            { val: "x", note: "objeto do case (i / s)" },
            { val: "1", note: "1 externo" },
            { val: "$ra" },
            { val: "$s0" },
            { val: "x", note: "parâmetro x" },
          ],
          highlight: [4],
        }),
        stackStep({
          codeActive: [16],
          title: "Ramo Int: empilha y  ->  lacuna (2) = 4",
          body:
            "<p>No ramo <code>i: Int =&gt; let y: Int &lt;- 1 in y + i</code>, primeiro materializamos " +
            "<code>y = 1</code> e o empilhamos. Recém-empilhado, <code>y</code> fica em " +
            "<code>4($sp)</code> &mdash; é dali que a lacuna (2) o carrega.</p>" +
            "<p>O objeto do <code>case</code> (aqui chamado <code>i</code>) ficou em <code>8($sp)</code>.</p>",
          slots: [
            { free: true, note: "topo livre" },
            { val: "y = 1", note: "local y  <- lacuna (2)" },
            { val: "i", note: "objeto do case" },
          ],
          highlight: [4],
          deeper: "abaixo: 1 externo, $ra, $s0, x",
        }),
        stackStep({
          codeActive: [19, 20],
          title: "Ramo Int: y + i  ->  lacunas (3) = 12 e (4) = 4",
          body:
            "<p>Para a soma <code>y + i</code>, a máquina de pilha: (1) carrega <code>y</code>, " +
            "(2) <b>empilha</b> esse 1o operando, (3) carrega <code>i</code> em <code>$a0</code>, " +
            "(4) recarrega o 1o operando em <code>$t0</code>, (5) soma.</p>" +
            "<p>Após empilhar o 1o operando, tudo desce 4: o 1o operando fica em <code>4($sp)</code>, " +
            "a local <code>y</code> em <code>8($sp)</code> e <code>i</code> em <code>12($sp)</code>. " +
            "Logo: carrega <code>i</code> de <code>12($sp)</code> (3) e o 1o operando de " +
            "<code>4($sp)</code> (4).</p>",
          slots: [
            { free: true, note: "topo livre" },
            { val: "y", note: "1o operando  <- lacuna (4)" },
            { val: "y = 1", note: "local y" },
            { val: "i", note: "objeto do case  <- lacuna (3)" },
          ],
          highlight: [12, 4],
          deeper: "abaixo: 1 externo, $ra, $s0, x",
        }),
        stackStep({
          codeActive: [28],
          title: "Ramo String: s <- \"hello\"  ->  lacuna (5) = 4",
          body:
            "<p>No ramo <code>s: String</code>, o objeto do <code>case</code> é <code>s</code>, que está " +
            "em <code>4($sp)</code>. A atribuição <code>s &lt;- \"hello\"</code> carrega o " +
            "<code>str_const0</code> e o <b>grava de volta</b> no slot de <code>s</code>: " +
            "<code>sw $a0 4($sp)</code>.</p>",
          slots: [
            { free: true, note: "topo livre" },
            { val: "s", note: "= \"hello\"  <- lacuna (5)" },
            { val: "1", note: "1 externo" },
          ],
          highlight: [4],
          deeper: "abaixo: $ra, $s0, x",
        }),
        stackStep({
          codeActive: [32, 34],
          title: "Ramo String: 1 + s.length()  ->  lacunas (6) = 8 e (7) = 4",
          body:
            "<p>Para <code>1 + s.length()</code>, empilha-se o <code>1</code> (1o operando). Depois disso, " +
            "o 1o operando fica em <code>4($sp)</code> e <code>s</code> desce para <code>8($sp)</code>.</p>" +
            "<p>Antes de <code>jal String.length</code>, carrega-se <code>s</code> de <code>8($sp)</code> " +
            "(6). Após a chamada, recarrega-se o 1o operando <code>1</code> de <code>4($sp)</code> (7) " +
            "para a soma.</p>",
          slots: [
            { free: true, note: "topo livre" },
            { val: "1", note: "1o operando  <- lacuna (7)" },
            { val: "s", note: "objeto do case  <- lacuna (6)" },
          ],
          highlight: [8, 4],
          deeper: "abaixo: $ra, $s0, x",
        }),
        stackStep({
          codeActive: [42],
          title: "Soma externa 1 + case  ->  lacuna (8) = 4",
          body:
            "<p>Em <code>label2</code>, o resultado do <code>case</code> já está em <code>$a0</code>. O " +
            "<code>addiu $sp $sp 4</code> <b>desempilha o objeto do case</b>. Com isso, o <code>1</code> " +
            "externo (empilhado lá no início) volta a estar em <code>4($sp)</code> &mdash; é dali que a " +
            "lacuna (8) o carrega para somar com o resultado do <code>case</code>.</p>",
          slots: [
            { free: true, note: "topo livre" },
            { val: "1", note: "1 externo  <- lacuna (8)" },
            { val: "$ra" },
            { val: "$s0" },
            { val: "x" },
          ],
          highlight: [4],
        }),
        C.codeStep({
          title: "Assembly completo preenchido",
          body:
            "<p>As 8 lacunas, na ordem em que aparecem:</p>" +
            "<pre class='formula'>(1) 16   (2) 4   (3) 12   (4) 4\n(5) 4    (6) 8   (7) 4    (8) 4</pre>" +
            "<p>As linhas destacadas são exatamente os <code>load</code>/<code>store</code> preenchidos.</p>",
          code: Q3_ASM_FILLED,
          lang: "text",
          active: [8, 16, 19, 20, 28, 32, 34, 42],
        }),
      ];
    },
  });

  /* ===================================================================== *
   * Q4 - Vivacidade, CFG, RIG e coloração                                  *
   * ===================================================================== */
  var Q4_IR =
    "a := b + d\n" +
    "b := a + d\n" +
    "d := a - b\n" +
    "c := d + d\n" +
    "if c > 100:\n" +
    "    c := c + d\n" +
    "else:\n" +
    "    d := 1\n" +
    "e := d - c\n" +
    "f := e - c";

  var Q4_RIG_NODES = {
    a: { x: 250, y: 70 },
    b: { x: 430, y: 70 },
    d: { x: 340, y: 188 },
    c: { x: 520, y: 256 },
    e: { x: 638, y: 176 },
    f: { x: 150, y: 250 },
  };
  var Q4_RIG_EDGES = [["a", "b"], ["a", "d"], ["b", "d"], ["c", "d"], ["c", "e"]];

  register({
    id: "d-q04-vivacidade-rig-coloracao",
    num: "4",
    section: "Alocação de Registradores",
    title: "Vivacidade, RIG e coloração",
    tags: ["vivacidade", "dataflow", "rig", "coloracao"],
    hubDesc: "Da análise de vivacidade ao RIG e a uma coloração com o menor número de registradores.",
    statement:
      "Para o código intermediário com 6 temporários (<code>a</code>..<code>f</code>), sendo " +
      "<code>b</code> e <code>d</code> entradas e <code>f</code> o único valor vivo na saída: " +
      "(a) CFG e variáveis vivas; (b) o RIG; (c) o menor número de registradores; (d) uma coloração válida.",
    build: function () {
      return [
        C.codeStep({
          title: "(a) O código e o que é vivacidade",
          body:
            "<p>Uma variável está <b>viva</b> num ponto se seu valor atual ainda <b>será lido</b> antes " +
            "de ser sobrescrito. É um problema de fluxo de dados <b>para trás</b>: começa da saída e " +
            "volta.</p>" +
            "<p>Condições de contorno: <code>b</code> e <code>d</code> são <b>entradas</b>; " +
            "<code>f</code> é o <b>único vivo na saída</b>.</p>",
          code: Q4_IR,
          lang: "text",
        }),
        {
          title: "(a) Grafo de controle de fluxo (CFG)",
          body:
            "<p>As linhas 1&ndash;4 são sequenciais. A linha 5 ramifica: <code>then</code> (linha 6) ou " +
            "<code>else</code> (linha 8). Os dois ramos se reencontram na linha 9, que segue até a 10 e " +
            "a saída (onde <code>f</code> está vivo).</p>",
          visual: { type: "svg", draw: function (svg) {
            C.flow(svg, { w: 710, h: 532, nodes: [
              { id: "n1", x: 255, y: 10, w: 200, h: 38, lines: ["1:  a := b + d"] },
              { id: "n2", x: 255, y: 66, w: 200, h: 38, lines: ["2:  b := a + d"] },
              { id: "n3", x: 255, y: 122, w: 200, h: 38, lines: ["3:  d := a - b"] },
              { id: "n4", x: 255, y: 178, w: 200, h: 38, lines: ["4:  c := d + d"] },
              { id: "n5", x: 255, y: 234, w: 200, h: 40, lines: ["5:  if c > 100"], fill: "var(--accent-soft)", stroke: "var(--accent)" },
              { id: "n6", x: 95, y: 302, w: 190, h: 38, lines: ["6:  c := c + d"] },
              { id: "n8", x: 425, y: 302, w: 190, h: 38, lines: ["8:  d := 1"] },
              { id: "n9", x: 255, y: 368, w: 200, h: 38, lines: ["9:  e := d - c"] },
              { id: "n10", x: 255, y: 424, w: 200, h: 38, lines: ["10: f := e - c"] },
              { id: "out", x: 255, y: 480, w: 200, h: 34, lines: ["saída: f vivo"], fill: "var(--green-soft)", stroke: "var(--green)" },
            ], edges: [
              { from: "n1", to: "n2" }, { from: "n2", to: "n3" }, { from: "n3", to: "n4" }, { from: "n4", to: "n5" },
              { from: "n5", to: "n6", label: "então" }, { from: "n5", to: "n8", label: "senão" },
              { from: "n6", to: "n9" }, { from: "n8", to: "n9" },
              { from: "n9", to: "n10" }, { from: "n10", to: "out" },
            ] });
          } },
        },
        C.tableStep({
          title: "(a) Conjuntos USE e DEF",
          body:
            "<p><b>USE</b> = variáveis lidas pela instrução; <b>DEF</b> = variável escrita. São a " +
            "matéria-prima das equações de vivacidade.</p>",
          headers: ["linha", "instrução", "USE", "DEF"],
          rows: [
            ["1", { html: "<code>a := b + d</code>" }, "{b, d}", "{a}"],
            ["2", { html: "<code>b := a + d</code>" }, "{a, d}", "{b}"],
            ["3", { html: "<code>d := a - b</code>" }, "{a, b}", "{d}"],
            ["4", { html: "<code>c := d + d</code>" }, "{d}", "{c}"],
            ["5", { html: "<code>if c &gt; 100</code>" }, "{c}", "{ }"],
            ["6", { html: "<code>c := c + d</code>" }, "{c, d}", "{c}"],
            ["8", { html: "<code>d := 1</code>" }, "{ }", "{d}"],
            ["9", { html: "<code>e := d - c</code>" }, "{d, c}", "{e}"],
            ["10", { html: "<code>f := e - c</code>" }, "{e, c}", "{f}"],
          ],
        }),
        noteStep(
          "(a) As equações de vivacidade",
          "<p>A leitura é de trás para frente: primeiro pergunte o que precisa estar vivo depois da " +
            "instrução; depois volte para o que precisa estar vivo antes.</p>" +
            "<p><code>IN</code> são os vivos <b>antes</b> da instrução; <code>OUT</code>, os vivos " +
            "<b>depois</b>. A condição de contorno é <code>OUT[10] = {f}</code>, pois só " +
            "<code>f</code> vive na saída.</p>",
          "<div class='ex-callout note'><div class='ex-callout-title'>Fluxo de dados (para trás)</div>" +
            "<pre class='formula'>IN[n]  = USE[n]  U  (OUT[n] - DEF[n])\nOUT[n] = U  IN[s],  s em sucessores(n)\n\nOUT[10] = { f }</pre></div>"
        ),
        C.tableStep({
          title: "(a) Tabela de vivacidade (IN / OUT)",
          body:
            "<p>Aplicando as equações. Repare na linha 8 (<code>d := 1</code>): mesmo no ramo " +
            "<code>else</code>, <code>c</code> já está vivo porque será usado em <code>e := d - c</code>.</p>",
          headers: ["linha", "instrução", "IN (vivos antes)", "OUT (vivos depois)"],
          rows: [
            ["1", { html: "<code>a := b + d</code>" }, "{b, d}", "{a, d}"],
            ["2", { html: "<code>b := a + d</code>" }, "{a, d}", "{a, b}"],
            ["3", { html: "<code>d := a - b</code>" }, "{a, b}", "{d}"],
            ["4", { html: "<code>c := d + d</code>" }, "{d}", "{c, d}"],
            ["5", { html: "<code>if c &gt; 100</code>" }, "{c, d}", "{c, d}"],
            ["6", { html: "<code>c := c + d</code>" }, "{c, d}", "{c, d}"],
            ["8", { html: "<code>d := 1</code>" }, "{c}", "{c, d}"],
            ["9", { html: "<code>e := d - c</code>" }, "{c, d}", "{c, e}"],
            ["10", { html: "<code>f := e - c</code>" }, "{c, e}", "{f}"],
          ],
        }),
        {
          title: "(b) Grafo de interferência (RIG)",
          body:
            "<p>Agora transforme vivacidade em restrição de registradores.</p>" +
            "<p>Dois temporários <b>interferem</b> quando estão vivos ao mesmo tempo. No RIG, isso vira " +
            "uma aresta: as duas pontas precisam de registradores diferentes.</p>" +
            "<p>Lendo os conjuntos vivos:</p>" +
            "<pre class='formula'>{b,d} {a,d} {a,b} {c,d} {c,e}</pre>" +
            "<p>Daí saem as arestas: <code>(a,b) (a,d) (b,d) (c,d) (c,e)</code>. O temporário " +
            "<code>f</code> nunca convive com outro (só ele vive na saída), então fica <b>isolado</b>.</p>",
          visual: { type: "svg", draw: function (svg) {
            drawRig(svg, { nodes: Q4_RIG_NODES, edges: Q4_RIG_EDGES, note: "f não tem arestas: não interfere com ninguém" });
          } },
        },
        {
          title: "(c) Menor número de registradores",
          body:
            "<p>Os vértices <code>a</code>, <code>b</code> e <code>d</code> formam um <b>triângulo</b> " +
            "(<code>K3</code>): todos interferem entre si. Um <code>K3</code> exige <b>3 cores</b> " +
            "distintas &mdash; logo, no mínimo <b>3 registradores</b>.</p>" +
            "<p>O resto do grafo (<code>c</code>, <code>e</code>, <code>f</code>) é colorível com essas " +
            "mesmas 3 cores, então 3 bastam.</p>" +
            "<div class='ex-callout tip'><div class='ex-callout-title'>Resposta (c)</div>" +
            "<pre class='formula'>mínimo = 3 registradores</pre></div>",
          visual: { type: "svg", draw: function (svg) {
            drawRig(svg, {
              nodes: Q4_RIG_NODES, edges: Q4_RIG_EDGES,
              highlight: ["a", "b", "d"],
              colors: { a: "var(--purple)", b: "var(--orange)", d: "var(--green)" },
              note: "triângulo a-b-d = K3  ->  exige 3 cores",
            });
          } },
        },
        {
          title: "(d) Coloração: simplify e atribuição",
          body:
            "<p>No <b>simplify</b>, removemos os vértices que serão fáceis de colorir depois: grau " +
            "<code>&lt; 3</code>, pois temos 3 registradores.</p>" +
            "<p>Cada removido vai para uma pilha. Uma ordem possível:</p>" +
            "<pre class='formula'>empilha: f, e, c, a, b, d</pre>" +
            "<p>Desempilhando na ordem inversa e dando a cada vértice a 1a cor livre, chega-se a uma " +
            "atribuição válida com 3 registradores (<code>R1</code>, <code>R2</code>, <code>R3</code>).</p>",
          visual: { type: "svg", draw: function (svg) {
            drawRig(svg, {
              nodes: Q4_RIG_NODES, edges: Q4_RIG_EDGES,
              colors: {
                a: "var(--purple)", b: "var(--orange)", c: "var(--orange)",
                d: "var(--green)", e: "var(--green)", f: "var(--green)",
              },
              note: "R1 = verde   R2 = laranja   R3 = roxo",
            });
          } },
        },
        C.tableStep({
          title: "(d) Mapeamento final e verificação",
          body:
            "<p>O mapeamento dos temporários para registradores de máquina e a checagem de que nenhuma " +
            "aresta liga duas variáveis no mesmo registrador:</p>" +
            "<pre class='formula'>a->R3   b->R2   c->R2   d->R1   e->R1   f->R1</pre>",
          headers: ["aresta", "registradores", "ok?"],
          rows: [
            [{ html: "<code>(a, b)</code>" }, "R3 e R2", { html: "<span class='ok'>sim</span>" }],
            [{ html: "<code>(a, d)</code>" }, "R3 e R1", { html: "<span class='ok'>sim</span>" }],
            [{ html: "<code>(b, d)</code>" }, "R2 e R1", { html: "<span class='ok'>sim</span>" }],
            [{ html: "<code>(c, d)</code>" }, "R2 e R1", { html: "<span class='ok'>sim</span>" }],
            [{ html: "<code>(c, e)</code>" }, "R2 e R1", { html: "<span class='ok'>sim</span>" }],
          ],
        }),
      ];
    },
  });

  /* ===================================================================== *
   * Q5 - Sequência de eliminação (simplify) com k = 3                      *
   * ===================================================================== */
  var Q5_NODES = {
    a: { x: 280, y: 55 },
    b: { x: 395, y: 115 },
    c: { x: 395, y: 245 },
    d: { x: 280, y: 310 },
    e: { x: 165, y: 245 },
    f: { x: 165, y: 115 },
  };
  var Q5_EDGES = [["a", "f"], ["a", "b"], ["a", "c"], ["f", "b"], ["f", "e"], ["f", "d"], ["b", "c"], ["c", "e"], ["c", "d"]];
  var Q5_IDS = ["a", "b", "c", "d", "e", "f"];

  function q5Step(title, body, removed, highlight, note) {
    return {
      title: title,
      body: body,
      visual: { type: "svg", draw: function (svg) {
        drawRig(svg, {
          w: 560, h: 360, nodes: Q5_NODES, edges: Q5_EDGES,
          removed: removed, highlight: highlight ? [highlight] : [],
          degrees: degreesOf(Q5_IDS, Q5_EDGES, removed),
          note: note,
        });
      } },
    };
  }

  register({
    id: "d-q05-eliminacao-simplify-k3",
    num: "5",
    section: "Alocação de Registradores",
    title: "Sequência de eliminação (simplify) com k = 3",
    tags: ["rig", "coloracao", "simplify", "spill"],
    hubDesc: "Remover repetidamente um vértice de grau < 3 até esvaziar o grafo, sem precisar de spill.",
    statement:
      "Para o RIG dado (vértices <code>a</code>..<code>f</code>) e uma heurística de coloração com " +
      "<code>k = 3</code>, forneça uma <b>sequência de eliminações válida</b> para a etapa de " +
      "<i>simplify</i> da alocação por coloração.",
    build: function () {
      return [
        {
          title: "O RIG e a etapa de simplify",
          body:
            "<p>Simplify é a parte em que tiramos do grafo os vértices fáceis e guardamos a ordem numa " +
            "pilha.</p>" +
            "<p>Um vértice com grau <b>menor que <code>k</code></b> tem menos vizinhos do que cores. " +
            "Quando ele voltar, alguma cor estará livre. Aqui <code>k = 3</code>, então grau 0, 1 ou 2 " +
            "pode sair.</p>" +
            "<p>Se todos tiverem grau <code>&ge; k</code>, aí sim seria preciso escolher um <b>spill</b>. " +
            "O número dentro de cada vértice é o grau atual.</p>",
          visual: { type: "svg", draw: function (svg) {
            drawRig(svg, { w: 560, h: 360, nodes: Q5_NODES, edges: Q5_EDGES, degrees: degreesOf(Q5_IDS, Q5_EDGES, []) });
          } },
        },
        C.tableStep({
          title: "Graus iniciais",
          body:
            "<p>Só <code>d</code> e <code>e</code> já têm grau <code>&lt; 3</code>. Eles são os " +
            "candidatos naturais para começar.</p>",
          headers: ["vértice", "vizinhos", "grau", "removível (grau < 3)?"],
          rows: [
            ["a", "f, b, c", "3", { html: "<span class='no'>não</span>" }],
            ["b", "a, f, c", "3", { html: "<span class='no'>não</span>" }],
            ["c", "a, b, e, d", "4", { html: "<span class='no'>não</span>" }],
            ["d", "f, c", "2", { html: "<span class='ok'>sim</span>" }],
            ["e", "f, c", "2", { html: "<span class='ok'>sim</span>" }],
            ["f", "a, b, e, d", "4", { html: "<span class='no'>não</span>" }],
          ],
        }),
        q5Step(
          "1) Elimina d  (grau 2)",
          "<p><code>grau(d) = 2 &lt; 3</code>, então <code>d</code> pode ser removido e empilhado. Ao " +
            "sair, <code>d</code> reduz o grau de seus vizinhos <code>f</code> e <code>c</code>.</p>",
          [], "d", "remover d (grau 2 < 3)"
        ),
        q5Step(
          "2) Elimina e  (grau 2)",
          "<p>Com <code>d</code> fora, <code>e</code> continua com <code>grau(e) = 2 &lt; 3</code> " +
            "(vizinhos <code>f</code> e <code>c</code>). Removemos <code>e</code>.</p>",
          ["d"], "e", "remover e (grau 2 < 3)"
        ),
        q5Step(
          "3) Elimina c  (agora grau 2)",
          "<p>Sem <code>d</code> e <code>e</code>, o vértice <code>c</code> perdeu duas arestas e agora " +
            "tem <code>grau(c) = 2</code> (só restam <code>a</code> e <code>b</code>). Fica removível.</p>",
          ["d", "e"], "c", "remover c (grau caiu para 2)"
        ),
        q5Step(
          "4) Elimina a  (triângulo a-b-f restante)",
          "<p>Restam <code>a</code>, <code>b</code> e <code>f</code> formando um triângulo. Cada um tem " +
            "<code>grau 2 &lt; 3</code>, então todos são removíveis &mdash; escolhemos <code>a</code>.</p>",
          ["d", "e", "c"], "a", "restou o triângulo a-b-f (todos grau 2)"
        ),
        q5Step(
          "5) Elimina b  (grau 1)",
          "<p>Sem <code>a</code>, sobra a aresta <code>b&ndash;f</code>. Então <code>grau(b) = 1 &lt; 3</code> " +
            "e removemos <code>b</code>.</p>",
          ["d", "e", "c", "a"], "b", "remover b (grau 1)"
        ),
        q5Step(
          "6) Elimina f  (grau 0)",
          "<p>Por fim, <code>f</code> fica isolado (<code>grau 0</code>) e é removido, esvaziando o grafo.</p>",
          ["d", "e", "c", "a", "b"], "f", "remover f (grau 0) -> grafo vazio"
        ),
        noteStep(
          "Resultado",
          "<p>O grafo foi totalmente simplificado sem nunca travar, então <b>não houve spill</b>: em " +
            "todo passo existia um vértice de grau menor que <code>k = 3</code>.</p>" +
            "<p>Na coloração real, as cores seriam atribuídas desempilhando nesta ordem inversa " +
            "(<code>f, b, a, c, e, d</code>).</p>",
          "<div class='ex-callout tip'><div class='ex-callout-title'>Sequência de eliminação válida</div>" +
            "<pre class='formula'>d, e, c, a, b, f</pre>" +
            "<p>(outras ordens também valem, desde que cada vértice removido tenha grau &lt; 3 no " +
            "grafo restante.)</p></div>"
        ),
      ];
    },
  });
})();
