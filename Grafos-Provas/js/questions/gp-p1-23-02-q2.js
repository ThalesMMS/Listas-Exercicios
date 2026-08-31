/*
 * gp-p1-23-02-q2 — Adjacência, fechos, base e antibase.
 * Mesma matriz que gp-p1-23-01-q3, pergunta diferente (não DFS).
 *
 * Layout estável em toda a sequência: e sozinha à esquerda (fonte), o triângulo
 * {a,b,d} no meio e o par {c,f} à direita. Só mudam active/marked/activeEdges e
 * o foco — a posição de cada vértice nunca se move entre passos.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [700, 430];
  var TRACE = {
    closures: {
      a: { fwd: "a,b,c,d,f", inv: "a,b,d,e" },
      b: { fwd: "a,b,c,d,f", inv: "a,b,d,e" },
      c: { fwd: "c,f", inv: "a,b,c,d,e,f" },
      d: { fwd: "a,b,c,d,f", inv: "a,b,d,e" },
      e: { fwd: "a,b,c,d,e,f", inv: "e" },
      f: { fwd: "c,f", inv: "a,b,c,d,e,f" },
    },
    scc: [["e"], ["a", "b", "d"], ["c", "f"]],
    bases: [["e"]],
    antibases: [["c"], ["f"]],
  };

  var nodes = [
    {
      id: "e", x: 70, y: 210, component: 0,
      title: "linha e: e→b, e→c, e→d · coluna e: toda zero (ninguém aponta para e)",
    },
    {
      id: "d", x: 280, y: 80, component: 1,
      title: "linha d: d→b · coluna d: a→d, e→d",
    },
    {
      id: "b", x: 310, y: 230, component: 1,
      title: "linha b: b→a, b→c · coluna b: d→b, e→b",
    },
    {
      id: "a", x: 180, y: 350, component: 1,
      title: "linha a: a→d · coluna a: b→a",
    },
    {
      id: "c", x: 580, y: 110, component: 2,
      title: "linha c: c→f · coluna c: b→c, e→c, f→c",
    },
    {
      id: "f", x: 580, y: 330, component: 2,
      title: "linha f: f→c · coluna f: c→f",
    },
  ];
  var edges = [
    { from: "a", to: "d", title: "a→d: única saída de a" },
    { from: "b", to: "a", title: "b→a: fecha o ciclo a→d→b→a" },
    { from: "b", to: "c", title: "b→c: única porta do ciclo {a,b,d} para {c,f}" },
    { from: "c", to: "f", title: "c→f: junto com f→c faz de {c,f} um ciclo" },
    { from: "d", to: "b", title: "d→b: continua o ciclo" },
    { from: "e", to: "b", title: "e→b: entrada de e no ciclo {a,b,d}" },
    { from: "e", to: "c", title: "e→c: atalho de e direto para o sorvedouro" },
    { from: "e", to: "d", title: "e→d: segunda entrada de e no ciclo" },
    { from: "f", to: "c", title: "f→c: volta do par {c,f}" },
  ];

  function draw(svg, opts) {
    var o = G.clone(opts || {});
    o.view = VIEW;
    o.directed = true;
    G.draw(svg, { nodes: nodes, edges: edges }, o);
  }

  function build() {
    return [
      G.svgStep(
        "Ler a matriz linha a linha: 9 arcos",
        "<p>Numa matriz de adjacência de dígrafo, <code>M[u][v] = 1</code> significa o arco u→v: a " +
        "<strong>linha</strong> dá as saídas, a <strong>coluna</strong> dá as entradas. Percorrendo as " +
        "seis linhas saem a→d; b→a, b→c; c→f; d→b; e→b, e→c, e→d; f→c.</p>" +
        "<p>Duas leituras de <em>coluna</em> decidem sozinhas o item (b), e dá para achá-las agora, sem " +
        "calcular fecho nenhum. Passe o mouse num vértice para ver a linha e a coluna dele.</p>" +
        G.ask(
          "Olhando só a matriz: existe alguma coluna inteiramente de zeros? E alguma <em>linha</em> cujo " +
          "único destino já esteja no mesmo par?",
          "<p>A coluna de <code>e</code> é toda zero — ninguém aponta para e, então nenhum vértice além do " +
          "próprio e o alcança. E as linhas de c e de f só levam uma à outra: quem entra em {c,f} não sai " +
          "mais. Fonte de um lado, sorvedouro do outro: são exatamente os dois extremos que o item (b) pede.</p>",
          { tag: "Ache antes de continuar", reveal: "Conferir",
            hint: "<p>Coluna zerada = vértice sem arco de entrada. Linha que só aponta para dentro de um " +
              "par = par sem arco de saída.</p>" }
        ),
        VIEW,
        function (svg) { draw(svg, {}); }
      ),
      G.svgStep(
        "Γ⁺(a): seguir as setas até parar de crescer",
        "<p>O fecho transitivo <em>direto</em> Γ⁺(v) é o conjunto dos vértices alcançáveis a partir de v, " +
        "incluindo o próprio v. Calcula-se por saturação: comece com {a} e acrescente os sucessores até " +
        "nenhuma seta nova sair do conjunto.</p>" +
        "<p>a→d, d→b, e de b saem a (já dentro) e c; de c sai f; de f volta c. O conjunto para em " +
        "{a,b,c,d,f}. Nada nunca aponta para e, então <strong>e fica de fora</strong> — está apagado no desenho.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            active: ["a"],
            marked: ["b", "c", "d", "f"],
            activeEdges: ["a|d", "d|b", "b|a", "b|c", "c|f"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "Γ⁺(e) = V: e é a única que alcança todo mundo",
        "<p>De e saem três arcos: e→d e e→b caem no ciclo {a,b,d} e e→c cai no par {c,f}. Somando o que já " +
        "sabemos de Γ⁺(a), o fecho de e é o conjunto inteiro.</p>" +
        "<p>Nenhum outro vértice consegue isso, porque nenhum outro alcança e — e o fecho de e contém e por " +
        "definição. Guarde este fato: ele é a resposta do item (b).</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            active: ["e"],
            marked: ["a", "b", "c", "d", "f"],
            activeEdges: ["e|b", "e|c", "e|d"],
          });
        }
      ),
      G.svgStep(
        "Γ⁻(e) = {e}: coluna zerada é vértice sem entrada",
        "<p>O fecho <em>inverso</em> Γ⁻(v) é o conjunto dos vértices que alcançam v — a mesma saturação, " +
        "andando nas setas ao contrário. Para e, a coluna toda zero encerra o cálculo no primeiro passo: " +
        "não há nem sequer um arco chegando.</p>" +
        "<p>Logo Γ⁻(e) = {e}. Um vértice assim é uma <strong>fonte</strong>: ninguém o alcança, então ele " +
        "precisa estar em qualquer conjunto que pretenda alcançar o grafo todo.</p>",
        VIEW,
        function (svg) {
          draw(svg, { active: ["e"], focus: true });
        }
      ),
      G.domStep(
        "(a) Os doze fechos, agrupados por componente fortemente conexo",
        "<p>Repetindo a saturação para os seis vértices sai a tabela. Repare que a, b e d têm exatamente os " +
        "mesmos dois fechos, e c e f também: vértices no mesmo componente fortemente conexo se alcançam " +
        "mutuamente, então enxergam e são enxergados pelo mesmo conjunto. Na prova isso corta o trabalho pela metade.</p>" +
        G.choice(
          "Com a tabela pronta, qual conjunto é a <strong>base</strong> de G?",
          [
            { text: "<code>{e}</code>", ok: true,
              why: "<p>Γ⁻(e) = {e}: o único vértice capaz de alcançar e é o próprio e, então e está em " +
                "<em>toda</em> base. E Γ⁺(e) = V, então ele sozinho já basta. Base existe e é única.</p>" },
            { text: "<code>{e, c}</code>",
              why: "<p>Falha a <strong>minimalidade</strong>. c já está em Γ⁺(e); acrescentá-lo não amplia " +
                "nada e o conjunto deixa de ser mínimo. Base não é “um representante por componente”, é o " +
                "menor conjunto cujo fecho direto dá V.</p>" },
            { text: "<code>{a, b, d}</code>",
              why: "<p>Troca de sentido: {a,b,d} é o ciclo do meio e Γ⁺(a) = {a,b,c,d,f} <em>não</em> contém " +
                "e. Nenhum desses três alcança a fonte, então eles nunca geram V.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "Γ⁺(v)", "Γ⁻(v)", "papel"],
            rows: [
              ["a", "{a,b,c,d,f}", "{a,b,d,e}", "ciclo do meio"],
              ["b", "{a,b,c,d,f}", "{a,b,d,e}", "ciclo do meio"],
              ["c", "{c,f}", "{a,b,c,d,e,f}", "sorvedouro"],
              ["d", "{a,b,c,d,f}", "{a,b,d,e}", "ciclo do meio"],
              ["e", "{a,b,c,d,e,f}", "{e}", "fonte"],
              ["f", "{c,f}", "{a,b,c,d,e,f}", "sorvedouro"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Convenção",
            html: "<p>Γ⁺(v) e Γ⁻(v) contêm o próprio v (fecho <em>reflexivo</em>). Se o professor usar a " +
              "versão sem o próprio vértice, basta remover v de cada conjunto — a base e a antibase não mudam.</p>",
          });
        }
      ),
      G.svgStep(
        "(b) Base: {e}, e é a única possível",
        "<p>Base é um conjunto <strong>mínimo</strong> de vértices cujo fecho direto é V. Duas observações " +
        "fecham o item: como Γ⁻(e) = {e}, o único vértice capaz de alcançar e é o próprio e — então e " +
        "pertence a toda base. E como Γ⁺(e) = V, o conjunto {e} sozinho já basta.</p>" +
        "<p>Existe, portanto, uma <strong>única</strong> base: {e}. Acrescentar qualquer outro vértice " +
        "destruiria a minimalidade.</p>" +
        G.choice(
          "A antibase é o espelho disso. Quantas antibases G tem?",
          [
            { text: "duas: <code>{c}</code> ou <code>{f}</code>", ok: true,
              why: "<p>Todo vértice alcança o par {c,f}; e como c→f e f→c, chegar em um é chegar no outro. " +
                "Um só deles já coleta o grafo inteiro, e há duas escolhas igualmente mínimas.</p>" },
            { text: "uma: <code>{c, f}</code>",
              why: "<p>O erro clássico desta questão. O conjunto <em>funciona</em>, mas não é mínimo: " +
                "retirando f, {c} continua sendo alcançado por todos. Base e antibase são conjuntos " +
                "<strong>mínimos</strong>, não componentes inteiros.</p>" },
            { text: "uma: <code>{e}</code>",
              why: "<p>Base e antibase trocadas. Para a antibase é preciso que <em>todos alcancem</em> Y, e " +
                "Γ⁻(e) = {e}: nenhum outro vértice chega em e.</p>" },
          ],
          { tag: "Preveja o próximo passo" }
        ),
        VIEW,
        function (svg) {
          draw(svg, {
            highlight: ["e"],
            marked: ["a", "b", "c", "d", "f"],
            activeEdges: ["e|b", "e|c", "e|d"],
          });
        }
      ),
      G.svgStep(
        "(b) Antibase: {c} ou {f}, uma de cada vez",
        "<p>Antibase é o espelho: conjunto mínimo Y com Γ⁻(Y) = V, isto é, todo vértice alcança alguém de Y. " +
        "O par {c,f} é o único trecho sem saída — de c e de f as setas só levam uma à outra —, então a " +
        "antibase precisa tocar esse par. As duas portas de entrada estão acesas: b→c e e→c, e todo o " +
        "resto do grafo chega em uma delas.</p>" +
        "<p>Como c→f e f→c, quem chega em c chega em f e vice-versa: <strong>um só</strong> deles já coleta " +
        "todo o grafo. Daí duas antibases válidas, ambas de tamanho 1: {c} e {f}.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            highlight: ["c", "f"],
            marked: ["a", "b", "d", "e"],
            activeEdges: ["c|f", "b|c", "e|c"],
          });
        }
      ),
      G.domStep(
        "Armadilha: minimalidade e a pergunta que não foi feita",
        "<p>Os dois erros que mais custam ponto aqui não são de cálculo: são de definição.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "warn",
            title: "{c,f} não é antibase",
            html:
              "<p>Todo vértice alcança {c,f}, mas o conjunto não é <em>mínimo</em>: retirando f, {c} ainda " +
              "funciona. Base e antibase pedem um representante por componente fortemente conexo extremo — " +
              "aqui, um único vértice do par.</p>",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Não rode DFS nem Kosaraju",
            html:
              "<p>Esta matriz é a mesma da Q3 de 2023/1, onde a tarefa era classificar arestas numa DFS. " +
              "Nesta edição o enunciado pede fechos, base e antibase — tempos de descoberta e término " +
              "não valem nada aqui e consomem o tempo da prova.</p>",
          });
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>Fechos por saturação; base e antibase lidas nos extremos do grafo dos componentes.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html:
              "<p>(a) Fechos na tabela do passo 5 (Γ inclui o próprio vértice).<br>" +
              "(b) Base: <strong>{e}</strong>, única. Antibase: <strong>{c}</strong> ou <strong>{f}</strong>.</p>",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como reconhecer na prova",
            html:
              "<p>Pediu base? Procure as colunas zeradas (vértices sem entrada) e, mais geralmente, os " +
              "componentes fortemente conexos sem arco entrando — um vértice de cada. Pediu antibase? " +
              "Mesma coisa com linhas zeradas e componentes sem arco saindo.</p>",
          });
          G.checklist(host, [
            { text: "Γ⁺(a) exclui e — a não alcança a fonte", cls: "ok" },
            { text: "único componente-fonte {e} ⇒ base única", cls: "ok" },
            { text: "único componente-sorvedouro {c,f} ⇒ duas antibases", cls: "ok" },
            { text: "base e antibase têm tamanho 1: escrever {c,f} perde a minimalidade", cls: "ok" },
            { text: "nada de DFS: o enunciado não pediu TD/TT nesta edição", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-02-q2",
    num: "2",
    subject: "Grafos",
    section: "Prova 1 · 2023/2",
    title: "Adjacência, fechos, base e antibase",
    type: "computacional",
    tags: ["gr-adjacency-matrix", "gr-transitive-closure-fwd", "gr-transitive-closure-inv", "gr-base", "gr-antibase"],
    hubDesc: "Mesma matriz da Q3 de 2023/1, mas a tarefa é Γ e bases.",
    statement:
      "<p>Considere o grafo <code>G = (V, E)</code> representado pela matriz de adjacência a seguir.</p>" +
      "<pre class='formula'>    a b c d e f\na   0 0 0 1 0 0\nb   1 0 1 0 0 0\nc   0 0 0 0 0 1\nd   0 1 0 0 0 0\ne   0 1 1 1 0 0\nf   0 0 1 0 0 0</pre>" +
      "<ol type='a'>" +
      "<li>Determine o fecho transitivo direto e o fecho transitivo inverso de cada um dos vértices.</li>" +
      "<li>Base e antibase de G.</li>" +
      "</ol>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-02-q2",
      label: "1ª avaliação 2023/2 · Q2",
      exam: "p1-23-02",
      item: "q2",
    },
    trace: TRACE,
    parts: [{ label: "Resolução", build: build }],
  });
})();
