/*
 * gp-p1-22-02-q5 — Grafo conexo separável (articulações / low).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [860, 380];

  /*
   * Palco único: à esquerda o exemplo (dois triângulos colados em c), à direita
   * o contraexemplo C4. Coordenadas fixas em todos os passos — só mudam foco,
   * anotação (TD / low) e quais arestas já foram descobertas.
   */
  var EX_IDS = ["a", "b", "c", "d", "e"];
  var C4_IDS = ["w", "x", "y", "z"];

  var BASE = [
    { id: "a", x: 80, y: 90 },
    { id: "b", x: 80, y: 300 },
    { id: "c", x: 290, y: 195 },
    { id: "d", x: 510, y: 90 },
    { id: "e", x: 510, y: 300 },
    { id: "w", x: 650, y: 90 },
    { id: "x", x: 790, y: 90 },
    { id: "z", x: 650, y: 230 },
    { id: "y", x: 790, y: 230 },
  ];
  var TITLES = {
    a: "a — raiz da DFS; tem UM único filho na árvore (b), por isso não é articulação",
    b: "b — TD 2, low 1: o retorno c–a salta por cima dele",
    c: "c — articulação: remover c separa {a,b} de {d,e}",
    d: "d — TD 4, low 3: nada abaixo de d alcança acima de c",
    e: "e — TD 5, low 3 pela aresta de retorno e–c",
    w: "C₄ · w — raiz da DFS, um único filho na árvore",
    x: "C₄ · x — está num ciclo: o retorno z–w salta por cima dele",
    y: "C₄ · y — está num ciclo: nenhum filho fica preso abaixo",
    z: "C₄ · z — fecha o ciclo com a aresta de retorno z–w",
  };

  var EDGES = [
    { from: "a", to: "b", id: "ab", kind: "tree", title: "árvore: a → b (TD 1 → 2)" },
    { from: "b", to: "c", id: "bc", kind: "tree", title: "árvore: b → c (TD 2 → 3)" },
    { from: "c", to: "a", id: "ca", kind: "back", title: "retorno: c – a. TD(a)=1 ⇒ puxa low(c) para 1" },
    { from: "c", to: "d", id: "cd", kind: "tree", title: "árvore: c → d. É este par (c,d) que satisfaz low(d) ≥ TD(c)" },
    { from: "d", to: "e", id: "de", kind: "tree", title: "árvore: d → e (TD 4 → 5)" },
    { from: "e", to: "c", id: "ec", kind: "back", title: "retorno: e – c. TD(c)=3 ⇒ low(e)=3, e não passa acima de c" },
    { from: "w", to: "x", id: "wx", kind: "tree", title: "C₄ árvore: w → x" },
    { from: "x", to: "y", id: "xy", kind: "tree", title: "C₄ árvore: x → y" },
    { from: "y", to: "z", id: "yz", kind: "tree", title: "C₄ árvore: y → z" },
    { from: "z", to: "w", id: "zw", kind: "back", title: "C₄ retorno: z – w. TD(w)=1 ⇒ low de todo mundo cai para 1" },
  ];
  var TREE4 = ["ab", "bc", "cd", "de"];
  var C4E = ["wx", "xy", "yz", "zw"];

  function scene(notes) {
    notes = notes || {};
    return {
      nodes: BASE.map(function (n) {
        var c = G.clone(n);
        c.title = TITLES[n.id];
        if (notes[n.id] != null) c.note = notes[n.id];
        return c;
      }),
      edges: EDGES,
    };
  }

  function build() {
    return [
      G.domStep(
        "Traduzir «separável» para algo testável",
        "<p>A pergunta do enunciado é sobre <em>fragilidade</em> do grafo: existe um único vértice cuja remoção " +
        "já o desconecta? Esse vértice é um <strong>ponto de articulação</strong>, e a existência dele é " +
        "exatamente <code>κ(G) = 1</code>. Portanto o algoritmo pedido não precisa medir conectividade em " +
        "geral — basta procurar articulação e responder sim/não.</p>",
        function (host) {
          EX.Content.definition(host, {
            term: "vértice de articulação",
            html: "<code>v</code> é articulação de <code>G</code> conexo se <code>G − v</code> é desconexo.",
          });
          EX.Content.definition(host, {
            term: "G separável",
            html: "<code>G</code> conexo é separável ⇔ <code>κ(G) = 1</code> ⇔ existe pelo menos uma " +
              "articulação. Caso contrário <code>G</code> é 2-conexo.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Uma exceção que vale conhecer",
            html: "As duas leituras de «separável» coincidem para todo grafo conexo com <code>n ≥ 3</code>. " +
              "O único desencontro é <code>K₂</code>: a convenção dá <code>κ(K₂) = 1</code>, mas remover " +
              "qualquer um dos dois vértices deixa um vértice sozinho — que continua conexo. Por isso a " +
              "formulação segura, e a que o algoritmo implementa, é <em>«existe articulação»</em>.",
          });
        }
      ),
      G.domStep(
        "Por que não testar vértice a vértice",
        "<p>A definição sugere um algoritmo direto: remova cada vértice e teste conexidade. Ele funciona, mas " +
        "paga uma busca inteira por vértice. A observação que barateia tudo: numa DFS, um filho só «escapa» " +
        "do pai se alguma aresta de retorno saltar por cima dele — e uma única DFS já vê todos esses saltos.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Método", "Ideia", "Custo"],
            rows: [
              ["remover cada v e buscar", "n buscas independentes", "O(n(n+m))"],
              ["DFS + low", "uma busca, decide todos os v", { html: "<strong>O(n+m)</strong>" }],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "A grandeza que carrega a informação",
            html: "<code>low(v)</code> = menor <code>TD</code> alcançável a partir da subárvore de " +
              "<code>v</code> usando <strong>no máximo uma</strong> aresta de retorno.",
          });
        }
      ),
      G.domStep(
        "O algoritmo, em cinco linhas",
        "<p>Guarde a assimetria entre raiz e não-raiz: ela não é um detalhe de implementação, é onde a maioria " +
        "das respostas erra. A raiz não tem «acima» para onde escapar, então o critério dela é contar filhos.</p>",
        function (host) {
          EX.Content.code(host, {
            lang: "text",
            code:
              "1. verifique que G é conexo (senão a pergunta não se aplica)\n" +
              "2. DFS: para cada v, marque TD(v) e calcule\n" +
              "     low(v) = min( TD(v),\n" +
              "                   TD(u) para toda aresta de retorno v–u,\n" +
              "                   low(w) para todo filho w de v )\n" +
              "3. raiz r é articulação      ⇔  r tem ≥ 2 filhos na árvore DFS\n" +
              "4. v não-raiz é articulação  ⇔  existe filho w com low(w) ≥ TD(v)\n" +
              "5. G é separável             ⇔  achou alguma articulação",
            active: [6, 7],
          });
          G.legend(host, [
            { kind: "tree", label: "aresta de árvore" },
            { kind: "back", label: "aresta de retorno" },
          ], { title: "Cores no exemplo" });
        }
      ),
      G.svgStep(
        "Exemplo, descida: a → b → c → d → e",
        "<p>Dois triângulos colados em <code>c</code>: <code>V = {a,b,c,d,e}</code>, arestas " +
        "<code>ab, bc, ca, cd, de, ec</code>. A DFS parte de <code>a</code> e, escolhendo vizinhos em ordem " +
        "alfabética, desce numa única linha: a árvore é o caminho <code>a–b–c–d–e</code>. Cada vértice recebe " +
        "seu <code>TD</code> ao ser descoberto; <code>low</code> começa igual a <code>TD</code>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, scene({
            a: "TD 1 · low 1", b: "TD 2 · low 2", c: "TD 3 · low 3",
            d: "TD 4 · low 4", e: "TD 5 · low 5",
          }), {
            view: VIEW, dim: C4_IDS,
            active: ["e"], highlight: ["a", "b", "c", "d"],
            shown: TREE4.concat(C4E), activeEdges: TREE4,
          });
        }
      ),
      G.svgStep(
        "As duas arestas de retorno dizem quem escapa",
        "<p>Fora da árvore sobram <code>c–a</code> e <code>e–c</code>. Cada uma puxa o <code>low</code> da " +
        "ponta de baixo para o <code>TD</code> da ponta de cima: <code>low(c) = min(3, TD(a)=1) = 1</code> e " +
        "<code>low(e) = min(5, TD(c)=3) = 3</code>. Repare no teto: o retorno de <code>e</code> " +
        "<strong>para em c</strong> — não há nenhuma aresta ligando o triângulo da direita ao da esquerda.</p>" +
        G.choice(
          "A aresta <code>b–c</code>, vista de <code>c</code>, leva a um vértice já descoberto — mas é a " +
          "aresta do <strong>pai</strong>, e o algoritmo a ignora. Se ela contasse como retorno, o que " +
          "quebraria?",
          [
            { text: "<code>low</code> deixaria de significar o que promete — e o teste de <strong>ponte</strong> " +
                "nunca mais dispararia; as articulações, essas, continuariam saindo certas", ok: true,
              why: "<p>Contando a aresta do pai, <code>low(w)</code> vira <code>min(low(w), TD(pai))</code>: um " +
                "número que <em>por construção</em> nunca passa do pai, e que portanto não descreve mais «o " +
                "ancestral mais alto alcançável por, no máximo, um retorno». O veredito de articulação " +
                "sobrevive por acidente aritmético — a linha 4 usa <code>≥</code>, e " +
                "<code>min(a, T) ≥ T</code> é o mesmo que <code>a ≥ T</code>. Já a <em>ponte</em> se testa com " +
                "<code>&gt;</code>, e <code>min(a, T) &gt; T</code> é impossível: nenhuma ponte seria " +
                "encontrada, nunca.</p>" },
            { text: "Nenhuma articulação seria detectada: o algoritmo responderia «não separável» sempre",
              why: "<p>É a justificativa que mais circula, e este exemplo a derruba: refaça a conta contando " +
                "<code>b–c</code> e os <code>low</code> saem <strong>idênticos</strong> " +
                "(<code>a</code>1, <code>b</code>1, <code>c</code>1, <code>d</code>3, <code>e</code>3). " +
                "<code>low(d) = 3 ≥ TD(c) = 3</code> continua valendo e <code>c</code> continua articulação. " +
                "O teto <code>TD(pai)</code> nunca derruba um teste escrito com <code>≥</code>.</p>" },
            { text: "Nada: excluir a aresta do pai é só um detalhe de implementação",
              why: "<p>É detalhe de implementação decidir <em>como</em> excluí-la — e a forma correta é por " +
                "identidade de aresta, não por rótulo de vértice: num multigrafo, a <em>segunda</em> aresta " +
                "<code>b–c</code> é um retorno legítimo e faz diferença. Mas a exclusão em si está na " +
                "<strong>definição</strong> de <code>low</code>: sem ela o valor perde significado e o teste " +
                "de ponte morre.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, scene({
            a: "TD 1 · low 1", b: "TD 2 · low 2", c: "TD 3 · low 1",
            d: "TD 4 · low 4", e: "TD 5 · low 3",
          }), {
            view: VIEW, dim: C4_IDS,
            active: ["c", "e"], highlight: ["a"], marked: ["b", "d"],
            activeEdges: ["ca", "ec"],
          });
        }
      ),
      G.svgStep(
        "Subindo a árvore: low de cada filho sobe ao pai",
        "<p>No retorno da recursão, cada pai absorve o menor <code>low</code> dos filhos. " +
        "<code>low(d) = min(4, low(e)=3) = 3</code>; <code>low(c) = min(1, low(d)=3) = 1</code>; " +
        "<code>low(b) = min(2, low(c)=1) = 1</code>. Estes são os valores finais — agora o teste é uma " +
        "comparação por aresta de árvore.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, scene({
            a: "TD 1 · low 1", b: "TD 2 · low 1", c: "TD 3 · low 1",
            d: "TD 4 · low 3", e: "TD 5 · low 3",
          }), {
            view: VIEW, dim: C4_IDS,
            marked: EX_IDS,
          });
        }
      ),
      G.svgStep(
        "Teste em c: low(d) = 3 ≥ TD(c) = 3 ⇒ articulação",
        "<p>Aplique a linha 4 ao par pai–filho <code>(c, d)</code>. Como <code>low(d)</code> não desce abaixo " +
        "de <code>TD(c)</code>, nada na subárvore de <code>d</code> alcança um vértice descoberto antes de " +
        "<code>c</code>: todo caminho de <code>{d,e}</code> para <code>{a,b}</code> passa por <code>c</code>. " +
        "Remover <code>c</code> parte o grafo ⇒ <code>κ = 1</code>, <code>G</code> é " +
        "<strong>separável</strong>.</p>" +
        G.choice(
          "Agora aplique a mesma linha 4 à raiz: <code>low(b) = 1 ≥ TD(a) = 1</code>. Isso faz de " +
          "<code>a</code> uma articulação?",
          [
            { text: "Não — a raiz é julgada por outra regra: <strong>≥ 2 filhos</strong> na árvore", ok: true,
              why: "<p>A linha 4 pergunta se algum filho fica preso <em>abaixo</em> de <code>v</code>. " +
                "Para a raiz não existe «acima», então a desigualdade não significa nada — o que separa é " +
                "ter duas subárvores que só se falam através dela.</p>" },
            { text: "Sim — a desigualdade vale, e a regra é a mesma para todo vértice",
              why: "<p>Este é o erro mais caro da questão. Como <code>TD(raiz) = 1</code> é o mínimo " +
                "possível, <code>low(filho) ≥ 1</code> vale <strong>sempre</strong>: a linha 4 marcaria " +
                "toda raiz como articulação, inclusive em <code>C₄</code>.</p>" },
            { text: "Só se <code>G</code> for conexo",
              why: "<p>A conexidade já é hipótese do enunciado e não muda a regra da raiz. O que decide " +
                "é o número de filhos de <code>a</code> na árvore DFS.</p>" },
          ]
        ),
        VIEW,
        function (svg) {
          G.draw(svg, scene({
            c: "TD 3 · low 1", d: "TD 4 · low 3", e: "TD 5 · low 3",
          }), {
            view: VIEW, focus: true, dim: C4_IDS,
            active: ["c"], highlight: ["d", "e"], activeEdges: ["cd"],
          });
        }
      ),
      G.svgStep(
        "Teste na raiz a: por que a regra muda",
        "<p>Pela linha 4, <code>a</code> pareceria articulação: seu filho <code>b</code> tem " +
        "<code>low(b) = 1 ≥ TD(a) = 1</code>. Mas a raiz usa <span class='accent'>outra regra</span>: só é " +
        "articulação com <strong>dois ou mais filhos</strong> na árvore DFS. Aqui <code>a</code> tem um único " +
        "filho, e de fato <code>G − a</code> continua conexo pelo triângulo <code>b–c</code>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, scene({
            a: "TD 1 · low 1 · 1 filho", b: "TD 2 · low 1",
          }), {
            view: VIEW, focus: true, dim: C4_IDS,
            active: ["a"], highlight: ["b"], activeEdges: ["ab"],
          });
        }
      ),
      G.svgStep(
        "Contraexemplo: em C₄ nenhum teste dispara",
        "<p>Mesmo algoritmo no ciclo <code>w–x–y–z–w</code>. A árvore é o caminho <code>w→x→y→z</code> e o " +
        "único retorno, <code>z–w</code>, derruba o <code>low</code> de <strong>todos</strong> para 1. " +
        "Os únicos não-raízes com filho são <code>x</code> e <code>y</code>, e nenhum deles passa no teste " +
        "(1 não é ≥ <code>TD(x)</code>=2 nem ≥ <code>TD(y)</code>=3); a raiz <code>w</code> tem um só filho: " +
        "sem articulação ⇒ <code>C₄</code> é 2-conexo, <span class='no'>não separável</span>.</p>" +
        G.ask(
          "Apague só a aresta <code>z–w</code>. Quantas articulações <code>C₄</code> passa a ter?",
          "<p><strong>Duas</strong>: sobra o caminho <code>w–x–y–z</code>, e nele <code>x</code> e " +
          "<code>y</code> são articulações (as pontas <code>w</code> e <code>z</code> não são). Sem o " +
          "retorno, nenhum <code>low</code> desce: <code>low(y) = 3 ≥ TD(x) = 2</code> e " +
          "<code>low(z) = 4 ≥ TD(y) = 3</code>. É a aresta de retorno — e só ela — que sustenta a " +
          "2-conexidade.</p>",
          { tag: "Preveja", reveal: "Conferir" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, scene({
            w: "TD 1 · low 1", x: "TD 2 · low 1",
            y: "TD 3 · low 1", z: "TD 4 · low 1",
          }), {
            view: VIEW, focus: true,
            marked: C4_IDS, activeEdges: C4E,
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>O exemplo percorreu cada etapa do método: conexidade, DFS com <code>TD</code>/<code>low</code>, " +
        "teste da raiz, teste dos não-raízes e conclusão — mais um contraexemplo que mostra o algoritmo " +
        "respondendo «não».</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html:
              "<p><code>G</code> conexo é separável ⇔ existe articulação ⇔ <code>κ(G) = 1</code>. " +
              "Algoritmo <code>O(n+m)</code>: uma DFS calculando <code>TD</code> e <code>low</code>; a raiz é " +
              "articulação se tiver ≥ 2 filhos; um não-raiz <code>v</code> é articulação se algum filho " +
              "<code>w</code> tem <code>low(w) ≥ TD(v)</code>.</p>" +
              "<p>Exemplo: dois triângulos colados em <code>c</code> ⇒ <code>c</code> é articulação, " +
              "<code>G</code> é separável. Contraexemplo: <code>C₄</code> não é.</p>",
          });
          EX.Content.table(host, {
            headers: ["v", "TD", "low", "filhos", "articulação?"],
            rows: [
              ["a (raiz)", "1", "1", "1", { html: "<span class='no'>não</span> — regra da raiz" }],
              ["b", "2", "1", "c", { html: "<span class='no'>não</span> — low(c)=1 &lt; 2" }],
              ["c", "3", "1", "d", { html: "<span class='ok'>sim</span> — low(d)=3 ≥ 3" }],
              ["d", "4", "3", "e", { html: "<span class='no'>não</span> — low(e)=3 &lt; 4" }],
              ["e", "5", "3", "—", { html: "<span class='no'>não</span> — sem filhos" }],
            ],
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Armadilhas que custam a questão",
            html:
              "<ol>" +
              "<li><strong>Aplicar a regra dos não-raízes à raiz.</strong> A raiz quase sempre satisfaz " +
              "<code>low(filho) ≥ TD(raiz)</code> e sairia articulação sem ser.</li>" +
              "<li><strong>Usar <code>&gt;</code> em vez de <code>≥</code>.</strong> " +
              "<code>low(d) = TD(c)</code> é justamente o caso em que <code>c</code> separa; com " +
              "<code>&gt;</code>, <code>c</code> escaparia.</li>" +
              "<li><strong>Contar a aresta para o pai como retorno.</strong> Ela não conta. O estrago não " +
              "é onde se imagina: como a linha 4 usa <code>≥</code>, as articulações continuariam saindo " +
              "certas — o que morre é o significado de <code>low</code> (viraria " +
              "<code>min(low, TD(pai))</code>, sempre ≤ o pai) e, com ele, o teste de <strong>ponte</strong> " +
              "<code>low(w) &gt; TD(v)</code>, que jamais dispararia.</li>" +
              "</ol>",
          });
          G.checklist(host, [
            { text: "conexidade de G verificada antes de aplicar o método", cls: "ok" },
            { text: "TD e low definidos, e low calculado com no máximo uma aresta de retorno", cls: "ok" },
            { text: "aresta para o pai excluída do cálculo de low", cls: "ok" },
            { text: "regra da raiz (≥ 2 filhos) separada da regra dos não-raízes", cls: "ok" },
            { text: "teste dos não-raízes escrito com ≥, não com >", cls: "ok" },
            { text: "exemplo rodado etapa por etapa, com a articulação nomeada (c)", cls: "ok" },
            { text: "contraexemplo 2-conexo apresentado, mostrando o algoritmo dizendo não", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html:
              "<ul>" +
              "<li>Pediu «algoritmo passo a passo» ⇒ escreva as 5 linhas <em>e</em> rode num exemplo pequeno; " +
              "só a definição não fecha a questão.</li>" +
              "<li>Desenhe um exemplo com duas peças coladas num vértice: a articulação fica óbvia e o " +
              "<code>low</code> confirma.</li>" +
              "<li>Inclua um contraexemplo 2-conexo (<code>C₄</code>, <code>K₃</code>): mostra que o critério " +
              "também sabe dizer não.</li>" +
              "<li>Articulação é vértice; o análogo em arestas é a <em>ponte</em>, com o teste " +
              "<code>low(w) &gt; TD(v)</code> — não troque um pelo outro.</li>" +
              "</ul>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-02-q5",
    num: "5",
    subject: "Grafos",
    section: "Prova 1 · 2022/2",
    title: "Algoritmo: grafo conexo separável",
    type: "computacional",
    tags: ["gr-separability", "gr-articulation", "gr-vertex-connectivity"],
    hubDesc: "Detectar articulação por DFS/low e concluir se κ(G)=1.",
    statement:
      "<p>Forneça um algoritmo (passo a passo) para calcular se um grafo conexo é separável. " +
      "Apresente um exemplo que ilustre cada uma das etapas do método descrito.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-02-q5",
      label: "1ª avaliação 2022/2 · Q5",
      exam: "p1-22-02",
      item: "q5",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
