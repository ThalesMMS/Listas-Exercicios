/*
 * gp-p1-22-01-q1 — Limites de arestas com 10 vértices e 5 componentes.
 *
 * A resolução constrói os dois extremos do intervalo antes de julgar (a),
 * (b) e (c): primeiro a regra "cada aresta funde no máximo dois componentes"
 * (mínimo), depois a regra "concentre tudo num bloco completo" (máximo).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 380];

  /* Floresta de 5 cópias de K2 — realiza o MÍNIMO (|E| = n − k = 5). */
  var FOREST_POS = [
    ["a", 90, 120], ["b", 200, 120],
    ["c", 330, 120], ["d", 440, 120],
    ["e", 570, 120], ["f", 680, 120],
    ["g", 200, 290], ["h", 310, 290],
    ["i", 470, 290], ["j", 580, 290],
  ];
  var COMP_OF = { a: 1, b: 1, c: 2, d: 2, e: 3, f: 3, g: 4, h: 4, i: 5, j: 5 };

  var FOREST_EDGES = [
    { from: "a", to: "b", id: "a-b", title: "Aresta obrigatória do componente C1" },
    { from: "c", to: "d", id: "c-d", title: "Aresta obrigatória do componente C2" },
    { from: "e", to: "f", id: "e-f", title: "Aresta obrigatória do componente C3" },
    { from: "g", to: "h", id: "g-h", title: "Aresta obrigatória do componente C4" },
    { from: "i", to: "j", id: "i-j", title: "Aresta obrigatória do componente C5" },
  ];

  /*
   * mode: "solto"  — ainda sem arestas (cada vértice é um componente)
   *       "comp"   — anota C1…C5
   *       "grau"   — anota o grau (1 em cada vértice do K2)
   *       "quatro" — só 4 arestas desenhadas: a…h com grau 1, i e j soltos
   */
  /* Com apenas 4 das 5 arestas desenhadas, só i e j ficam sem par. */
  var SOLTO_COM_4 = { i: true, j: true };

  function forestNodes(mode) {
    return FOREST_POS.map(function (n) {
      var comp = COMP_OF[n[0]];
      var o = { id: n[0], x: n[1], y: n[2] };
      if (mode === "comp") o.note = "C" + comp;
      if (mode === "grau") o.note = "g=1";
      if (mode === "quatro") o.note = SOLTO_COM_4[n[0]] ? "g=0" : "g=1";
      /*
       * O tooltip descreve o estado DESTE passo. Reaproveitar a lista do
       * passo anterior é o bug clássico: com 4 arestas desenhadas, a…h
       * continuam emparelhados e apenas i e j ficam soltos.
       */
      if (mode === "quatro") {
        o.title = SOLTO_COM_4[n[0]]
          ? "Vértice " + n[0] + ": perdeu o par, grau 0 — vira um componente sozinho"
          : "Vértice " + n[0] + ": continua emparelhado, grau 1 — componente C" + comp;
      } else if (mode === "solto") {
        o.title = "Vértice " + n[0] + " sem aresta: ele sozinho já é um componente";
      } else {
        o.title = "Vértice " + n[0] + " — componente C" + comp + ", grau 1";
      }
      return o;
    });
  }

  /* K6 + 4 isolados — realiza o MÁXIMO (|E| = C(6,2) = 15). */
  var BLOCK = ["1", "2", "3", "4", "5", "6"];
  var CLIQUE_POS = [
    ["1", 260, 80], ["2", 355, 135], ["3", 355, 245],
    ["4", 260, 300], ["5", 165, 245], ["6", 165, 135],
    ["7", 520, 110], ["8", 640, 110],
    ["9", 520, 270], ["10", 640, 270],
  ];

  function inBlock(id) {
    return BLOCK.indexOf(id) >= 0;
  }

  /*
   * mode: ""      — bloco completo desenhado, sem anotação
   *       "grau"  — anota g=5 / g=0
   *       "solto" — ainda SEM aresta e SEM repartição escolhida. Nem nota nem
   *                 tooltip podem falar em "bloco" ou "isolado" aqui: seria
   *                 imprimir na tela a resposta que o passo manda prever.
   */
  function cliqueNodes(mode) {
    return CLIQUE_POS.map(function (n) {
      var bloco = inBlock(n[0]);
      var o = { id: n[0], x: n[1], y: n[2] };
      if (mode === "solto") {
        o.title = "Vértice " + n[0] + ": ainda sem aresta e sem componente atribuído — " +
          "a repartição é o que este passo decide";
        return o;
      }
      if (mode === "grau") o.note = bloco ? "g=5" : "g=0";
      o.title = bloco
        ? "Vértice " + n[0] + ": está no bloco completo, ligado aos outros 5 (grau 5)"
        : "Vértice " + n[0] + ": componente trivial, grau 0 — não gasta aresta nenhuma";
      return o;
    });
  }

  function cliqueEdges() {
    var out = [];
    for (var i = 0; i < BLOCK.length; i++) {
      for (var j = i + 1; j < BLOCK.length; j++) {
        out.push({
          from: BLOCK[i], to: BLOCK[j], id: BLOCK[i] + "-" + BLOCK[j],
          title: "Uma das C(6,2) = 15 arestas possíveis dentro do bloco",
        });
      }
    }
    return out;
  }

  function build() {
    var CLIQUE_E = cliqueEdges();

    return [
      G.svgStep(
        "Regra do mínimo: cada aresta funde no máximo 2 componentes",
        "<p>Comece pelo grafo sem arestas: 10 vértices, 10 componentes. Toda vez que você " +
        "acrescenta <strong>uma</strong> aresta, o número de componentes cai <strong>no máximo</strong> " +
        "1 — cai 1 se ela liga dois componentes distintos, e cai 0 se ela fecha um ciclo dentro " +
        "de um componente que já existia.</p>" +
        "<p>Daí a desigualdade que governa todo o exercício: " +
        "<code>c(G) ≥ n − |E|</code>, ou seja <code>|E| ≥ n − c(G)</code>.</p>" +
        G.ask(
          "Partindo de 10 componentes, quantas arestas <em>no mínimo</em> para chegar a 5?",
          "<p><strong>5.</strong> Cada aresta derruba no máximo um componente, então para " +
          "cair de 10 para 5 são precisas pelo menos <code>10 − 5</code> arestas. " +
          "Repare que isso é um <em>piso</em>: ainda falta exibir um grafo que o atinja.</p>",
          { tag: "Preveja antes de avançar", reveal: "Conferir",
            hint: "<p>Quanto cada aresta nova consegue baixar o contador de componentes, " +
              "no melhor caso?</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: forestNodes("solto"), edges: FOREST_EDGES }, {
            view: VIEW, shown: 0,
          });
        }
      ),
      G.svgStep(
        "Mínimo com k = 5: |E| ≥ n − k = 5",
        "<p>Substituindo <code>n = 10</code> e <code>c(G) = k = 5</code> na desigualdade: " +
        "<code>|E| ≥ 10 − 5 = 5</code>. É só um limite inferior — falta mostrar que ele é " +
        "<em>atingível</em>.</p>" +
        "<p>Cinco cópias de <code>K<sub>2</sub></code> atingem: 10 vértices, 5 componentes, " +
        "5 arestas. Cada componente aqui é uma árvore geradora mínima de si mesmo " +
        "(<code>|Ci| − 1</code> arestas), e <code>∑(|Ci| − 1) = n − k</code>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: forestNodes("comp"), edges: FOREST_EDGES }, {
            view: VIEW, marked: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"],
          });
        }
      ),
      G.svgStep(
        "Regra do máximo: qual repartição em 5 componentes cabe mais aresta?",
        "<p>O piso saiu de <em>espalhar</em>; o teto vai sair de <em>concentrar</em>. Nenhuma " +
        "aresta pode cruzar de um componente para outro — se cruzasse, os dois seriam um só. " +
        "Logo o total é <code>∑ C(xᵢ, 2)</code>, com <code>x₁ + … + x₅ = 10</code>, e maximizar " +
        "arestas é escolher a <strong>repartição</strong>.</p>" +
        "<p>A escolha não é neutra, porque <code>C(x,2) = x(x−1)/2</code> cresce mais rápido " +
        "que <code>x</code>. Antes de aceitar isso de graça, compare quatro repartições e faça " +
        "a conta de cada uma.</p>" +
        G.choice("Qual repartição dos 10 vértices em 5 componentes admite MAIS arestas?", [
          { text: "<code>6+1+1+1+1</code>", ok: true,
            why: "<p><code>C(6,2) = 15</code>. Concentrar ao máximo é sempre o ótimo: " +
              "<code>C(x,2)</code> cresce mais rápido que linearmente, então juntar vértices " +
              "num bloco só rende mais que espalhá-los.</p>" },
          { text: "<code>5+2+1+1+1</code>",
            why: "<p><code>C(5,2) + C(2,2) = 10 + 1 = 11</code>. Mover um único vértice para " +
              "fora do bloco já custa 4 arestas líquidas.</p>" },
          { text: "<code>2+2+2+2+2</code>",
            why: "<p>Cinco <code>K₂</code>: <code>5·C(2,2) = 5</code> arestas. É a repartição " +
              "mais equilibrada — e por isso a <em>pior</em> para o teto. Ela realiza o " +
              "<strong>piso</strong>, não o teto.</p>" },
          { text: "<code>10</code> num componente só",
            why: "<p><code>C(10,2) = 45</code>, mas aí <code>k = 1</code>: viola a exigência " +
              "de exatamente 5 componentes. É o erro de esquecer a restrição do enunciado.</p>" },
        ], { tag: "Escolha e só então confira" }) +
        "<p>Fica a regra geral: deixe <code>k − 1 = 4</code> componentes triviais — vértices " +
        "isolados não gastam aresta nenhuma — e ponha os <code>n − k + 1 = 6</code> restantes " +
        "num bloco só. O passo seguinte preenche esse bloco e lê o teto.</p>",
        VIEW,
        function (svg) {
          /*
           * Sem arestas e sem highlight: enquanto a pergunta está aberta, o
           * desenho não pode exibir a repartição vencedora nem no traço nem
           * no tooltip. O bloco só aparece completo no passo seguinte.
           */
          G.draw(svg, { nodes: cliqueNodes("solto"), edges: CLIQUE_E }, {
            view: VIEW, shown: 0,
          });
        }
      ),
      G.svgStep(
        "Máximo com k = 5: |E| ≤ C(6,2) = 15",
        "<p>O bloco vira um grafo completo <code>K<sub>6</sub></code>: como o grafo é " +
        "<strong>simples</strong> (sem laços nem arestas paralelas), o teto é o número de pares " +
        "de vértices, <code>C(6,2) = 6·5/2 = 15</code>.</p>" +
        "<p>Junto com o passo anterior, fica fechado o intervalo: " +
        "<code>5 ≤ |E| ≤ 15</code> para qualquer grafo simples com n = 10 e k = 5.</p>" +
        G.changed([
          "as <strong>15</strong> arestas do bloco entraram no desenho",
          "<code>7, 8, 9, 10</code> continuam isolados — são 4 dos 5 componentes",
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: cliqueNodes(), edges: CLIQUE_E }, {
            view: VIEW, highlight: BLOCK, focus: true,
          });
        }
      ),
      G.svgStep(
        "(a) Com 4 arestas sobram 6 componentes, não 5",
        "<p>Aplique a regra do mínimo diretamente: <code>c(G) ≥ n − |E| = 10 − 4 = 6</code>. " +
        "Com quatro arestas o grafo tem <strong>pelo menos</strong> 6 componentes, então nunca " +
        "pode ter exatamente 5.</p>" +
        "<p>No desenho, a quinta aresta foi retirada: sobram 4 pares e mais <code>i</code> e " +
        "<code>j</code> soltos — conte os blocos e dará <code>4 + 2 = 6</code>, não 5. " +
        "<span class='no'>Impossível</span>.</p>",
        VIEW,
        function (svg) {
          /*
           * Sem focus: o passo precisa que os SEIS blocos fiquem visíveis para
           * serem contados; escurecer os quatro pares apagaria justamente a
           * conta que o texto pede.
           */
          G.draw(svg, { nodes: forestNodes("quatro"), edges: FOREST_EDGES }, {
            view: VIEW, shown: 4, active: ["i", "j"],
          });
        }
      ),
      G.svgStep(
        "(b) Soma 10 cai exatamente no mínimo",
        "<p>Lema do aperto de mãos: <code>∑ deg(v) = 2|E|</code>, porque cada aresta é contada " +
        "uma vez em cada ponta. Logo <code>∑ deg = 10 ⇒ |E| = 5</code>.</p>" +
        "<p>E 5 está dentro de <code>[5, 15]</code> — é a borda inferior. A floresta de cinco " +
        "<code>K<sub>2</sub></code> realiza: 10 vértices de grau 1, soma 10, 5 componentes. " +
        "<span class='ok'>Possível</span>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: forestNodes("grau"), edges: FOREST_EDGES }, {
            view: VIEW, marked: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"],
          });
        }
      ),
      G.svgStep(
        "(c) Soma &gt; 100 pediria mais que o triplo do máximo",
        "<p>Pelo mesmo lema, <code>∑ deg &gt; 100 ⇒ |E| &gt; 50</code>. Mas o teto é 15.</p>" +
        "<p>O desenho mostra o caso mais generoso possível: os seis do bloco têm grau 5, os quatro " +
        "isolados têm grau 0, e a soma bate no máximo <code>∑ deg = 6·5 = 30 = 2·15</code>. " +
        "Nem 31 é alcançável. <span class='no'>Impossível</span>.</p>" +
        G.ask(
          "Some os graus do desenho sem usar o lema. O que dá — e por que não pode dar 31?",
          "<p><code>6·5 + 4·0 = 30</code>. E 31 é <strong>ímpar</strong>: a soma de graus " +
          "conta cada aresta duas vezes, logo é sempre par. Aqui ela só pode ser um número " +
          "par entre 10 e 30.</p>",
          { tag: "Confira a conta", reveal: "Conferir",
            hint: "<p>Quantos vértices têm grau 5? E quanto vale <code>2|E|</code> quando " +
              "<code>|E| = 15</code>?</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: cliqueNodes("grau"), edges: CLIQUE_E }, {
            view: VIEW, highlight: BLOCK,
          });
        }
      ),
      G.domStep(
        "Armadilhas que derrubam esta questão",
        "<p>Os três erros abaixo aparecem quase sempre juntos: todos vêm de tratar o grafo como " +
        "se fosse conexo ou de esquecer que ele é simples.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 1 — usar n − 1 no lugar de n − k",
            html: "<p>Com 5 componentes o mínimo é <code>n − k = 5</code>, e não <code>n − 1 = 9</code>. " +
              "A fórmula <code>n − 1</code> só vale para <strong>um</strong> componente.</p>",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 2 — usar C(10,2) = 45 como máximo",
            html: "<p><code>C(n,2)</code> é o máximo de um grafo simples <em>sem</em> restrição de " +
              "componentes. Exigir k = 5 obriga a isolar 4 vértices, e o teto cai para " +
              "<code>C(n − k + 1, 2) = C(6,2) = 15</code>.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro 3 — responder (b) e (c) sem o aperto de mãos",
            html: "<p>Os itens (b) e (c) falam de <strong>soma de graus</strong>, não de arestas. " +
              "Converta sempre com <code>∑ deg = 2|E|</code> antes de comparar com o intervalo — " +
              "e lembre que a soma é obrigatoriamente <strong>par</strong>.</p>",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>Os três itens se decidem pelo mesmo par de fatos: o intervalo <code>5 ≤ |E| ≤ 15</code> " +
        "e a conversão <code>∑ deg = 2|E|</code>.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html:
              "<p><strong>(a) Não.</strong> 4 arestas forçam <code>c(G) ≥ 10 − 4 = 6</code> componentes.<br>" +
              "<strong>(b) Sim.</strong> <code>∑ deg = 10 ⇒ |E| = 5</code>, exatamente o mínimo; " +
              "cinco <code>K<sub>2</sub></code> realizam.<br>" +
              "<strong>(c) Não.</strong> <code>∑ deg = 2|E| ≤ 2·15 = 30 &lt; 100</code>.</p>",
          });
          EX.Content.table(host, {
            headers: ["Checagem", "Valor"],
            rows: [
              ["n, k", "10, 5"],
              [{ html: "mín |E| = <code>n − k</code>" }, "5"],
              [{ html: "máx |E| = <code>C(n − k + 1, 2)</code>" }, "15"],
              [{ html: "∑ deg = <code>2|E|</code>" }, "par, entre 10 e 30"],
            ],
          });
          G.checklist(host, [
            { text: "escrevi o intervalo |E| ∈ [5, 15] antes de ler os itens", cls: "ok" },
            { text: "usei n − k, e não n − 1, para o piso", cls: "ok" },
            { text: "usei C(n − k + 1, 2), e não C(n, 2), para o teto", cls: "ok" },
            { text: "converti toda soma de graus em arestas por ∑ deg = 2|E|", cls: "ok" },
            { text: "justifiquei o \u201csim\u201d exibindo uma construção, não só a desigualdade", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html:
              "<p>Sempre que o enunciado fixar <code>n</code> e o <strong>número de componentes " +
              "k</strong>, escreva as duas bordas antes de ler os itens:</p>" +
              "<pre class='formula'>n − k  ≤  |E|  ≤  C(n − k + 1, 2)</pre>" +
              "<p>Depois traduza tudo o que o item disser para <code>|E|</code> — graus viram " +
              "arestas por <code>∑ deg = 2|E|</code> — e compare com as bordas. Justificar " +
              "o «sim» exige <strong>exibir uma construção</strong>; justificar o «não» exige " +
              "apenas a desigualdade violada.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-01-q1",
    num: "1",
    subject: "Grafos",
    section: "Prova 1 · 2022/1",
    title: "Limites com 10 vértices e 5 componentes",
    type: "computacional",
    tags: ["gr-simple-graph", "gr-components", "gr-edge-bounds", "gr-handshaking"],
    hubDesc: "Intervalo de arestas e lema do aperto de mãos com k componentes.",
    statement:
      "<p>Considerando um grafo não direcionado simples <code>G = (V, E)</code> com 10 vértices e 5 componentes, responda e justifique:</p>" +
      "<ol type='a'><li>É possível que esse grafo possua 04 arestas?</li>" +
      "<li>É possível que a soma de graus de todos os vértices seja igual a 10?</li>" +
      "<li>É possível que a soma de graus de todos os vértices seja maior que 100?</li></ol>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-01-q1",
      label: "1ª avaliação 2022/1 · Q1",
      exam: "p1-22-01",
      item: "q1",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
