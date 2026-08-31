/*
 * gp-p1-23-01-q2 — Matriz de incidência, fechos, base e antibase.
 * Mesma matriz reaparece em gp-p1-23-02-q3 (pergunta diferente).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [780, 440];
  var TRACE = {
    closures: {
      a: { fwd: "a,b,c,d,e,f,g", inv: "a,b,c,e" },
      b: { fwd: "a,b,c,d,e,f,g", inv: "a,b,c,e" },
      c: { fwd: "a,b,c,d,e,f,g", inv: "a,b,c,e" },
      d: { fwd: "d,f,g", inv: "a,b,c,d,e" },
      e: { fwd: "a,b,c,d,e,f,g", inv: "a,b,c,e" },
      f: { fwd: "f,g", inv: "a,b,c,d,e,f,g" },
      g: { fwd: "f,g", inv: "a,b,c,d,e,f,g" },
    },
    scc: [["a", "b", "c", "e"], ["d"], ["f", "g"]],
    bases: [["a"], ["b"], ["c"], ["e"]],
    antibases: [["f"], ["g"]],
  };

  // Coordenadas estáveis: o circuito a→b→e→c→a forma um retângulo à esquerda,
  // d fica embaixo (para o arco a→d não passar por cima de b) e o par f⇄g à direita.
  var NODES = [
    { id: "a", x: 100, y: 100, component: 0, title: "a — CFC fonte {a,b,c,e}" },
    { id: "b", x: 300, y: 100, component: 0, title: "b — CFC fonte {a,b,c,e}" },
    { id: "e", x: 300, y: 290, component: 0, title: "e — CFC fonte {a,b,c,e}" },
    { id: "c", x: 100, y: 290, component: 0, title: "c — CFC fonte {a,b,c,e}" },
    { id: "d", x: 500, y: 380, component: 1, title: "d — CFC intermediária {d}" },
    { id: "f", x: 690, y: 140, component: 2, title: "f — CFC sorvedouro {f,g}" },
    { id: "g", x: 690, y: 330, component: 2, title: "g — CFC sorvedouro {f,g}" },
  ];

  // id = número da coluna da matriz; o rótulo mostra de qual coluna veio o arco.
  var ARCS = [
    { from: "a", to: "b", id: "1", title: "Coluna 1: −1 em a, +1 em b ⇒ a → b" },
    { from: "b", to: "e", id: "2", title: "Coluna 2: −1 em b, +1 em e ⇒ b → e" },
    { from: "e", to: "c", id: "3", title: "Coluna 3: −1 em e, +1 em c ⇒ e → c" },
    { from: "c", to: "a", id: "4", title: "Coluna 4: −1 em c, +1 em a ⇒ c → a" },
    { from: "a", to: "d", id: "5", title: "Coluna 5: −1 em a, +1 em d ⇒ a → d" },
    { from: "d", to: "f", id: "6", title: "Coluna 6: −1 em d, +1 em f ⇒ d → f" },
    { from: "c", to: "f", id: "7", title: "Coluna 7: −1 em c, +1 em f ⇒ c → f" },
    { from: "e", to: "g", id: "8", title: "Coluna 8: −1 em e, +1 em g ⇒ e → g" },
    { from: "f", to: "g", id: "9", title: "Coluna 9: −1 em f, +1 em g ⇒ f → g" },
    { from: "g", to: "f", id: "10", title: "Coluna 10: −1 em g, +1 em f ⇒ g → f" },
  ];

  var CYCLE = ["1", "2", "3", "4"];

  function arcs(withLabels) {
    return ARCS.map(function (e) {
      var c = G.clone(e);
      if (withLabels) c.label = e.id;
      return c;
    });
  }

  /*
   * colored = true pinta cada vértice com a cor da sua CFC. Antes do passo que
   * revela os blocos os vértices ficam neutros — assim `marked` (verde) e
   * `active` (amarelo) continuam legíveis durante os fechos.
   */
  function nodes(notes, colored) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      if (!colored) delete c.component;
      if (notes && notes[n.id] != null) c.note = notes[n.id];
      return c;
    });
  }

  function build() {
    return [
      G.domStep(
        "Lê a matriz uma coluna por vez",
        "<p>Numa matriz de incidência de dígrafo, <strong>cada coluna é um arco</strong>: " +
        "a linha com −1 diz de onde ele sai, a linha com +1 diz onde ele chega. " +
        "Percorrendo as dez colunas sai a lista completa de arcos — nada mais é preciso " +
        "adivinhar sobre G.</p>" +
        G.choice(
          "A coluna 4 tem <code>+1</code> na linha a e <code>−1</code> na linha c. " +
          "Que arco é esse?",
          [
            { text: "<code>c → a</code>", ok: true,
              why: "<p>O −1 marca a origem (c) e o +1 marca o destino (a). " +
                "É este arco que fecha o circuito a → b → e → c → a.</p>" },
            { text: "<code>a → c</code>",
              why: "<p>Sentido invertido: seria ler o +1 como origem. " +
                "Trocar o sinal aqui destrói o circuito e leva a fechos errados " +
                "para os quatro vértices de cima.</p>" },
            { text: "<code>{a, c}</code>, sem sentido",
              why: "<p>Numa matriz de incidência de grafo <em>não</em> direcionado a coluna " +
                "traria dois <code>1</code>. Sinais opostos são a marca do dígrafo.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["coluna", "origem (−1)", "destino (+1)", "arco"],
            rows: [
              ["1", "a", "b", "a → b"], ["2", "b", "e", "b → e"],
              ["3", "e", "c", "e → c"], ["4", "c", "a", "c → a"],
              ["5", "a", "d", "a → d"], ["6", "d", "f", "d → f"],
              ["7", "c", "f", "c → f"], ["8", "e", "g", "e → g"],
              ["9", "f", "g", "f → g"], ["10", "g", "f", "g → f"],
            ],
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha das colunas 9 e 10",
            html: "<p>Elas repetem o par {f, g}, mas com os sinais trocados: são " +
              "<strong>dois arcos opostos</strong> (f → g e g → f), não uma aresta " +
              "não direcionada nem uma multiaresta. É esse par que torna {f, g} " +
              "fortemente conexo.</p>",
          });
        }
      ),
      G.svgStep(
        "Colunas 1 a 4 fecham um circuito",
        "<p>Os quatro primeiros arcos se encadeiam: a → b → e → c → a. Como o encadeamento " +
        "volta ao início, esses quatro vértices se alcançam mutuamente — eles já formam uma " +
        "componente fortemente conexa. Guardar essa observação agora poupa trabalho nos dois " +
        "itens.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: arcs(true) }, {
            view: VIEW, directed: true, shown: CYCLE, activeEdges: CYCLE, focus: true,
          });
        }
      ),
      G.svgStep(
        "Colunas 5 a 10 só saem do circuito",
        "<p>Os seis arcos restantes deixam o circuito e nunca voltam: a → d, d → f, c → f, " +
        "e → g, além do par f ⇄ g. Repare que <strong>nenhum</strong> arco entra em " +
        "{a, b, c, e} vindo de fora — esse é o dígrafo completo de G.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: arcs(true) }, {
            view: VIEW, directed: true,
            activeEdges: ["5", "6", "7", "8", "9", "10"],
          });
        }
      ),
      G.svgStep(
        "(a) Γ⁺(d): siga as setas a partir de d",
        "<p>O fecho transitivo direto Γ⁺(v) é o conjunto dos vértices alcançáveis por caminhos " +
        "dirigidos saindo de v — <strong>incluindo o próprio v</strong>, pelo caminho de " +
        "comprimento zero.</p>" +
        "<p>De d só existe a saída d → f, e de f chega-se a g (e de volta a f). Logo " +
        "Γ⁺(d) = {d, f, g}: d não retorna ao circuito.</p>" +
        G.ask(
          "Γ⁺(d) tem 3 elementos. Quantos tem Γ⁺(a)?",
          "<p><strong>Sete</strong> — V inteiro. De a saem a → b (entra no circuito, que devolve " +
          "a c e e) e a → d (que leva a f e g). Repare na assimetria: quem está no circuito " +
          "alcança todo mundo; quem está depois dele, não.</p>",
          { tag: "Preveja", reveal: "Conferir",
            hint: "<p>Todo vértice do circuito alcança os outros três. E de c e de e saem arcos para fora.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: arcs() }, {
            view: VIEW, directed: true,
            marked: ["d", "f", "g"], activeEdges: ["6", "9", "10"], focus: true,
          });
        }
      ),
      G.svgStep(
        "(a) Γ⁻(d): ande contra as setas",
        "<p>O fecho inverso Γ⁻(v) usa os mesmos arcos, percorridos ao contrário: quem alcança v. " +
        "Em d entra apenas a → d; e a é alcançado por todo o circuito. Portanto " +
        "Γ⁻(d) = {a, b, c, d, e}. f e g ficam de fora — não porque parem de ter arcos " +
        "(f → g e g → f existem), mas porque <strong>nenhum arco sai do bloco {f, g}</strong>: " +
        "de lá não se volta para d.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(), edges: arcs() }, {
            view: VIEW, directed: true,
            marked: ["a", "b", "c", "d", "e"], activeEdges: ["1", "2", "3", "4", "5"], focus: true,
          });
        }
      ),
      G.domStep(
        "(a) Os sete fechos de uma vez",
        "<p>Vértices do mesmo circuito têm exatamente os mesmos fechos, então basta calcular " +
        "um representante de cada bloco: a (circuito), d e f. Os demais são cópias.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "Γ⁺(v)", "Γ⁻(v)"],
            rows: [
              ["a", "{a,b,c,d,e,f,g}", "{a,b,c,e}"],
              ["b", "{a,b,c,d,e,f,g}", "{a,b,c,e}"],
              ["c", "{a,b,c,d,e,f,g}", "{a,b,c,e}"],
              ["d", "{d,f,g}", "{a,b,c,d,e}"],
              ["e", "{a,b,c,d,e,f,g}", "{a,b,c,e}"],
              ["f", "{f,g}", "{a,b,c,d,e,f,g}"],
              ["g", "{f,g}", "{a,b,c,d,e,f,g}"],
            ],
            activeRow: 3,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Dois deslizes comuns",
            html: "<p>1) Esquecer o próprio vértice: Γ⁺(f) é {f, g} e não {g}. " +
              "2) Parar no vizinho imediato: fecho é <em>transitivo</em>, então " +
              "Γ⁺(a) precisa seguir até f e g.</p>",
          });
        }
      ),
      G.svgStep(
        "Três blocos, um sentido só",
        "<p>Agrupando os fechos aparecem as componentes fortemente conexas: {a, b, c, e} " +
        "(cor 1), {d} (cor 2) e {f, g} (cor 3). Entre blocos os arcos só andam num sentido: " +
        "{a,b,c,e} → {d} → {f,g}, com o atalho {a,b,c,e} → {f,g}. Nenhum arco volta.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes(null, true), edges: arcs() }, {
            view: VIEW, directed: true,
            activeEdges: ["5", "6", "7", "8"],
          });
        }
      ),
      G.svgStep(
        "(b) Base: uma raiz no bloco fonte",
        "<p>Base é um conjunto que (i) alcança todos os vértices e (ii) não tem caminho de um " +
        "de seus elementos para outro. A condição (ii) proíbe pegar dois vértices do mesmo " +
        "bloco fortemente conexo; a condição (i) obriga a pegar alguém do bloco que ninguém " +
        "alcança — aqui, {a, b, c, e}.</p>" +
        "<p>Como Γ⁺(a) já é V inteiro, <strong>{a} é base</strong>. Pelo mesmo argumento " +
        "{b}, {c} e {e} também são.</p>" +
        G.choice("Por que <code>{a, b, c, e}</code> — o bloco inteiro — <em>não</em> é base?", [
          { text: "Porque não alcança todos os vértices.",
            why: "<p>Alcança, sim: o bloco chega a d, f e g. O problema é outro.</p>" },
          { text: "Porque há caminho de um elemento do conjunto para outro.", ok: true,
            why: "<p>a → b é caminho dentro do conjunto, e a definição de base proíbe isso. " +
              "Como quaisquer dois vértices de uma mesma CFC se alcançam, <strong>toda base " +
              "aqui é unitária</strong>.</p>" },
          { text: "Porque base tem que ter grau de entrada 0.",
            why: "<p>Não existe essa exigência — e aqui nenhum vértice tem grau de entrada 0 " +
              "(a recebe c → a). O critério é sobre alcance, não sobre grau.</p>" },
        ], { tag: "Escolha e só então confira", kind: "warn" }),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes({ a: "raiz" }, true), edges: arcs() }, {
            view: VIEW, directed: true, active: ["a"], activeEdges: ["1", "5"],
          });
        }
      ),
      G.svgStep(
        "(b) Antibase: uma antirraiz no bloco sorvedouro",
        "<p>Antibase é o espelho: todo vértice precisa alcançar o conjunto, e nenhum elemento " +
        "do conjunto alcança outro. O bloco de onde não se sai é {f, g}, e Γ⁻(f) já é V inteiro. " +
        "Logo <strong>{f} é antibase</strong>, e {g} também.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: nodes({ f: "antirraiz" }, true), edges: arcs() }, {
            view: VIEW, directed: true, active: ["f"], activeEdges: ["6", "7", "10"],
          });
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>Esta questão pede fechos e bases — não DFS nem tempos. A mesma matriz volta em " +
        "2023/2 Q3 com outra pergunta.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html:
              "<p>(a) Fechos na tabela do passo anterior (Γ sempre inclui o próprio vértice).<br>" +
              "(b) Bases: <strong>{a}</strong>, {b}, {c} ou {e}. " +
              "Antibases: <strong>{f}</strong> ou {g}.</p>",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro previsível",
            html: "<p>Procurar “o vértice sem arco de entrada”. Aqui <em>nenhum</em> vértice tem " +
              "grau de entrada 0 (a recebe c → a), e mesmo assim a base existe: o critério é " +
              "sobre o <strong>bloco</strong> fonte, não sobre um vértice isolado. " +
              "E {a, b, c, e} inteiro <strong>não</strong> é base — há caminho de a para b.</p>",
          });
          EX.Content.table(host, {
            headers: ["Passo", "O que checar"],
            rows: [
              ["Ler a matriz", "uma coluna = um arco (−1 sai, +1 chega)"],
              ["Fechos", "transitivo e contendo o próprio v"],
              ["Blocos", "circuitos ⇒ componentes fortemente conexas"],
              ["Base / antibase", "um vértice por bloco fonte / sorvedouro"],
            ],
          });
          G.checklist(host, [
            { text: "cada coluna virou UM arco, com −1 na origem e +1 no destino", cls: "ok" },
            { text: "todo Γ⁺ e todo Γ⁻ contém o próprio vértice", cls: "ok" },
            { text: "vértices da mesma CFC receberam fechos idênticos", cls: "ok" },
            { text: "base e antibase são unitárias: só há um bloco fonte e um sorvedouro", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Se o enunciado dá matriz e pede base/antibase, o caminho curto é: " +
              "arcos → circuitos → blocos → escolha uma raiz no bloco que ninguém alcança e " +
              "uma antirraiz no bloco de onde não se sai. Quando há um único bloco fonte, " +
              "a base é unitária.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-01-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 1 · 2023/1",
    title: "Incidência, fechos, base e antibase",
    type: "computacional",
    tags: ["gr-incidence-matrix", "gr-transitive-closure-fwd", "gr-transitive-closure-inv", "gr-base", "gr-antibase"],
    hubDesc: "Ler a matriz −1/+1, calcular Γ⁺/Γ⁻ e escolher raízes e antirraízes.",
    statement:
      "<p>Considere o grafo <code>G = (V, E)</code> representado pela matriz de incidência a seguir.</p>" +
      "<pre class='formula'>     1   2   3   4   5   6   7   8   9  10\na   -1   0   0  +1  -1   0   0   0   0   0\nb   +1  -1   0   0   0   0   0   0   0   0\nc    0   0  +1  -1   0   0  -1   0   0   0\nd    0   0   0   0  +1  -1   0   0   0   0\ne    0  +1  -1   0   0   0   0  -1   0   0\nf    0   0   0   0   0  +1  +1   0  -1  +1\ng    0   0   0   0   0   0   0  +1  +1  -1</pre>" +
      "<ol type='a'>" +
      "<li>Fecho transitivo direto e inverso de cada vértice.</li>" +
      "<li>Base e antibase de G.</li>" +
      "</ol>" +
      "<p>Convenção: −1 = origem, +1 = destino.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-01-q2",
      label: "1ª avaliação 2023/1 · Q2",
      exam: "p1-23-01",
      item: "q2",
    },
    trace: TRACE,
    parts: [{ label: "Resolução", build: build }],
  });
})();
