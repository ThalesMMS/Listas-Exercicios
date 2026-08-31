/*
 * gp-p1-23-02-q3 — Incidência, DFS lex, conectividade, Kosaraju.
 * Mesma matriz que gp-p1-23-01-q2, pergunta diferente (DFS, não só fechos).
 *
 * Layout estável nas três abas: as coordenadas dos 7 vértices nunca mudam.
 * Entre passos mudam apenas os tempos anotados, o vértice ativo, as arestas
 * acesas, o foco e QUAIS arestas já foram classificadas — a cor da classe só
 * aparece depois que o passo justifica a classificação.
 *
 * O kit NÃO conhece nenhuma opção de revelação de classe: quem filtra é
 * edgesUpTo() aqui embaixo, apagando `kind` das arestas ainda não justificadas.
 * Passar a lista completa colorida em todo passo entregaria a resposta do item
 * (a) já no primeiro desenho — e contradiria o texto de cada passo.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];
  var TRACE = {
    times: { a: [1, 14], b: [2, 11], e: [3, 10], c: [4, 9], f: [5, 8], g: [6, 7], d: [12, 13] },
    parent: { a: null, b: "a", e: "b", c: "e", f: "c", g: "f", d: "a" },
    edges: {
      tree: ["a→b", "b→e", "e→c", "c→f", "f→g", "a→d"],
      back: ["c→a", "g→f"],
      forward: ["e→g"],
      cross: ["d→f"],
    },
    kosaraju: {
      ttDesc: ["a", "d", "b", "e", "c", "f", "g"],
      scc: [["a", "b", "c", "e"], ["d"], ["f", "g"]],
    },
  };

  var SCC_OF = { a: 0, b: 0, c: 0, e: 0, d: 1, f: 2, g: 2 };

  var NODES = [
    { id: "a", x: 400, y: 60, title: "raiz da DFS (menor rótulo); sucessores lex: b, d" },
    { id: "b", x: 230, y: 160, title: "sucessor lex: e" },
    { id: "e", x: 150, y: 290, title: "sucessores lex: c, g" },
    { id: "c", x: 330, y: 360, title: "sucessores lex: a, f" },
    { id: "f", x: 520, y: 300, title: "sucessor lex: g" },
    { id: "g", x: 640, y: 180, title: "sucessor lex: f" },
    { id: "d", x: 640, y: 60, title: "sucessor lex: f" },
  ];

  var EDGES = [
    { from: "a", to: "b", id: "ab", kind: "tree", title: "coluna 1: a = −1 (origem), b = +1 (destino) ⇒ a→b" },
    { from: "b", to: "e", id: "be", kind: "tree", title: "coluna 2: b = −1, e = +1 ⇒ b→e" },
    { from: "e", to: "c", id: "ec", kind: "tree", title: "coluna 3: e = −1, c = +1 ⇒ e→c" },
    { from: "c", to: "a", id: "ca", kind: "back", title: "coluna 4: c = −1, a = +1 ⇒ c→a" },
    { from: "a", to: "d", id: "ad", kind: "tree", title: "coluna 5: a = −1, d = +1 ⇒ a→d" },
    { from: "d", to: "f", id: "df", kind: "cross", title: "coluna 6: d = −1, f = +1 ⇒ d→f" },
    { from: "c", to: "f", id: "cf", kind: "tree", title: "coluna 7: c = −1, f = +1 ⇒ c→f" },
    { from: "e", to: "g", id: "eg", kind: "forward", title: "coluna 8: e = −1, g = +1 ⇒ e→g" },
    { from: "f", to: "g", id: "fg", kind: "tree", title: "coluna 9: f = −1, g = +1 ⇒ f→g" },
    { from: "g", to: "f", id: "gf", kind: "back", title: "coluna 10: g = −1, f = +1 ⇒ g→f" },
  ];

  var KIND_PT = { tree: "árvore", back: "retorno", forward: "avanço", cross: "cruzamento" };

  /* Arestas com a cor da CLASSE apenas nas já justificadas. `true` revela tudo;
   * `[]` deixa o grafo inteiro neutro. Devolve cópias — EDGES nunca é mutado. */
  function edgesUpTo(revealed) {
    return EDGES.map(function (e) {
      var c = G.clone(e);
      if (revealed !== true && (!revealed || revealed.indexOf(e.id) < 0)) delete c.kind;
      return c;
    });
  }

  /* Legenda das classes já reveladas: cor sem legenda não ensina, e a legenda
   * cresce junto com a revelação em vez de antecipar as quatro classes. */
  function classLegend(svg, revealed) {
    var items = [];
    EDGES.forEach(function (e) {
      if (revealed !== true && (!revealed || revealed.indexOf(e.id) < 0)) return;
      for (var i = 0; i < items.length; i++) if (items[i].kind === e.kind) return;
      items.push({ kind: e.kind, label: KIND_PT[e.kind] || e.kind });
    });
    if (items.length) G.svgLegend(svg, items, { corner: "top-left" });
  }

  /* Nós com os tempos já conhecidos NAQUELE instante: { id: [TD, TT|null] }. */
  function at(times) {
    return NODES.map(function (n) {
      var c = G.clone(n);
      var t = times && times[n.id];
      if (t) {
        c.disc = t[0];
        if (t[1] != null) c.fin = t[1];
      }
      return c;
    });
  }

  function colored(times) {
    return at(times).map(function (n) {
      var c = G.clone(n);
      c.component = SCC_OF[n.id];
      return c;
    });
  }

  var ALL_TIMES = TRACE.times;

  function reversed() {
    return EDGES.map(function (e) {
      return {
        from: e.to,
        to: e.from,
        id: e.id,
        title: "arco invertido de " + e.from + "→" + e.to,
      };
    });
  }

  /* Condensação contraída: um vértice por componente fortemente conexo. Serve
   * ao passo de (b) que troca "checar 21 pares" por "checar uma fila". */
  var COND = {
    nodes: [
      { id: "K1", label: "K₁", x: 150, y: 300, note: "{a,b,c,e}",
        title: "componente fortemente conexo {a,b,c,e} — o bloco fonte" },
      { id: "K2", label: "K₂", x: 400, y: 130, note: "{d}",
        title: "componente fortemente conexo {d}, unitário" },
      { id: "K3", label: "K₃", x: 650, y: 300, note: "{f,g}",
        title: "componente fortemente conexo {f,g} — o bloco sorvedouro" },
    ],
    edges: [
      { from: "K1", to: "K2", id: "k12", label: "a→d", title: "vem do arco a→d de G" },
      { from: "K2", to: "K3", id: "k23", label: "d→f", title: "vem do arco d→f de G" },
      { from: "K1", to: "K3", id: "k13", label: "c→f", title: "vem do arco c→f de G: atalho que pula K₂" },
    ],
  };

  function dfsStep(title, body, times, opts) {
    return G.svgStep(title, body, VIEW, function (svg) {
      var o = G.clone(opts || {});
      var revealed = o.revealKinds;
      delete o.revealKinds;
      o.view = VIEW;
      o.directed = true;
      G.draw(svg, { nodes: at(times), edges: edgesUpTo(revealed) }, o);
      classLegend(svg, revealed);
    });
  }

  var T1 = { a: [1, null], b: [2, null], e: [3, null], c: [4, null] };
  var T2 = { a: [1, null], b: [2, null], e: [3, null], c: [4, null], f: [5, null], g: [6, null] };
  var T3 = {
    a: [1, null], b: [2, null], e: [3, null],
    c: [4, 9], f: [5, 8], g: [6, 7],
  };
  var T4 = {
    a: [1, null], b: [2, 11], e: [3, 10],
    c: [4, 9], f: [5, 8], g: [6, 7],
  };

  function buildA() {
    return [
      G.domStep(
        "Decodificar a incidência: cada coluna é um arco",
        "<p>Numa matriz de incidência de dígrafo, cada <strong>coluna</strong> é uma aresta e tem exatamente " +
        "dois valores não nulos: −1 na origem e +1 no destino. Dez colunas, dez arcos — e nenhuma leitura " +
        "de linha é necessária nesta etapa.</p>" +
        "<p>Confirmado o arco a arco, a lista de sucessores dada no enunciado é a mesma informação " +
        "reorganizada por origem; ela só serve para fixar a <em>ordem</em> de visita.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["coluna", "−1 (origem)", "+1 (destino)", "arco"],
            rows: [
              ["1", "a", "b", "a→b"],
              ["2", "b", "e", "b→e"],
              ["3", "e", "c", "e→c"],
              ["4", "c", "a", "c→a"],
              ["5", "a", "d", "a→d"],
              ["6", "d", "f", "d→f"],
              ["7", "c", "f", "c→f"],
              ["8", "e", "g", "e→g"],
              ["9", "f", "g", "f→g"],
              ["10", "g", "f", "g→f"],
            ],
          });
        }
      ),
      G.svgStep(
        "As quatro regras de classificação, antes de começar",
        "<p>A DFS parte da menor raiz não visitada e, em cada vértice, tenta o menor sucessor ainda não " +
        "visitado. O relógio marca TD ao <em>entrar</em> e TT ao <em>sair</em>, de 1 a 2n = 14.</p>" +
        "<p>A classe de um arco u→v depende da cor de v <strong>no instante em que o arco é examinado</strong>: " +
        "branco (nunca visto) ⇒ <em>árvore</em>; cinza (aberto, ainda na pilha) ⇒ <em>retorno</em>; preto " +
        "(já fechado) ⇒ <em>avanço</em> se v é descendente de u, <em>cruzamento</em> caso contrário. " +
        "Todas as arestas ainda estão neutras no desenho.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: NODES, edges: edgesUpTo([]) }, {
            view: VIEW, directed: true,
          });
        }
      ),
      dfsStep(
        "Descida a → b → e → c: três arestas de árvore",
        "<p>a é a menor raiz: TD(a) = 1. De a os sucessores lex são b e d, e b vem antes; b está branco, " +
        "então a→b é de <strong>árvore</strong> e TD(b) = 2. De b só sai e (TD 3); de e o menor sucessor é " +
        "c (TD 4).</p>" +
        "<p>Enquanto o destino nunca foi visto, a DFS só faz uma coisa: desce e cria aresta de árvore. " +
        "Os quatro vértices abertos estão cinzas — todos com TT ainda indefinido.</p>",
        T1,
        { active: ["c"], marked: ["a", "b", "e"], activeEdges: ["ab", "be", "ec"], revealKinds: ["ab", "be", "ec"], focus: true }
      ),
      dfsStep(
        "c→a: destino cinza ⇒ aresta de retorno",
        "<p>Em c, o primeiro sucessor lex é a. E a está <strong>cinza</strong>: já foi aberto (TD 1) e ainda " +
        "não fechou, ou seja, continua na pilha da recursão — é um ancestral de c.</p>" +
        "<p>Arco para ancestral é sempre de <strong>retorno</strong>, e retorno é a assinatura de um ciclo " +
        "orientado: a→b→e→c→a. Nada é empilhado; a DFS só marca a classe e continua em c.</p>",
        T1,
        { active: ["c"], marked: ["a"], activeEdges: ["ca"], revealKinds: ["ab", "be", "ec", "ca"], focus: true }
      ),
      dfsStep(
        "c→f e f→g: a descida continua",
        "<p>Esgotado o a, o próximo sucessor de c é f, branco ⇒ árvore, TD(f) = 5. De f só sai g, também " +
        "branco ⇒ árvore, TD(g) = 6.</p>" +
        "<p>Repare que f foi alcançado por c, e não por d: a ordem lexicográfica decide quem chega primeiro, " +
        "e isso vai mudar a classe do arco d→f mais adiante.</p>",
        T2,
        { active: ["g"], marked: ["c", "f"], activeEdges: ["cf", "fg"], revealKinds: ["ab", "be", "ec", "ca", "cf", "fg"], focus: true }
      ),
      dfsStep(
        "g→f e o desempilhamento 7, 8, 9",
        "<p>De g sai apenas f, que está cinza (aberto em 5, ainda na pilha) ⇒ segundo arco de " +
        "<strong>retorno</strong>, testemunha do ciclo f→g→f.</p>" +
        "<p>Sem mais sucessores, g fecha: TT(g) = 7. Volta a f, também sem sucessores novos: TT(f) = 8. " +
        "Volta a c, idem: TT(c) = 9. Os intervalos [6,7] ⊂ [5,8] ⊂ [4,9] ficam encaixados, como sempre " +
        "acontece entre descendente e ancestral.</p>" +
        G.choice(
          "A recursão volta agora a <code>e</code>, que ainda tem o sucessor <code>g</code> por examinar. " +
          "Que classe terá o arco <code>e→g</code>?",
          [
            { text: "<strong>avanço</strong>", ok: true,
              why: "<p>g já fechou (TT = 7), então não é árvore nem retorno. E [6,7] ⊂ [3,10]: g foi " +
                "descoberto depois de e e fechou antes, ou seja, é <em>descendente</em> de e. Preto e " +
                "encaixado ⇒ avanço.</p>" },
            { text: "<strong>retorno</strong>",
              why: "<p>Retorno exige destino <strong>cinza</strong> — aberto e ainda na pilha. g fechou em " +
                "7, está preto. É o erro de olhar a seta “para trás” no desenho em vez da cor do destino.</p>" },
            { text: "<strong>cruzamento</strong>",
              why: "<p>Cruzamento é preto <em>e</em> fora da descendência. Aqui e é ancestral de g (a " +
                "descida foi e→c→f→g), então os intervalos se encaixam. Quem decide é o encaixe, não a " +
                "posição no papel.</p>" },
          ],
          { tag: "Escolha e só então avance" }
        ),
        T3,
        { active: ["g"], marked: ["f", "c"], activeEdges: ["gf"], revealKinds: ["ab", "be", "ec", "ca", "cf", "fg", "gf"], focus: true }
      ),
      dfsStep(
        "e→g: destino preto e encaixado ⇒ avanço",
        "<p>De volta a e, ainda falta o sucessor g. Agora g está <strong>preto</strong> (TT = 7 já definido), " +
        "então a aresta não é de árvore nem de retorno. Resta decidir entre avanço e cruzamento.</p>" +
        "<p>O critério é o encaixe dos intervalos: [6,7] de g está contido em [3,10] de e, isto é, g foi " +
        "descoberto <em>depois</em> de e e fechado <em>antes</em> — é descendente de e. Logo e→g é de " +
        "<strong>avanço</strong>. Fechados os sucessores, TT(e) = 10 e TT(b) = 11.</p>" +
        G.ask(
          "Falta um único sucessor no grafo todo: <code>d→f</code>, que só será examinado depois de " +
          "TD(d) = 12. Preveja a classe — e escreva o critério que você usou.",
          "<p>Cruzamento. f estará preto (TT = 8 desde muito antes) e <strong>disjunto</strong>: [5,8] " +
          "terminou antes de [12,13] começar, então d não é ancestral de f. Preto + disjunto = cruzamento. " +
          "Note que o critério é o mesmo do arco anterior; o que mudou foi só o encaixe.</p>",
          { tag: "Preveja", reveal: "Conferir",
            hint: "<p>Escreva [TD(d), TT(d)] e [TD(f), TT(f)] lado a lado e veja se um contém o outro.</p>" }
        ),
        T4,
        { active: ["e"], marked: ["g"], activeEdges: ["eg"], revealKinds: ["ab", "be", "ec", "ca", "cf", "fg", "gf", "eg"], focus: true }
      ),
      dfsStep(
        "a→d e d→f: intervalos disjuntos ⇒ cruzamento",
        "<p>De volta à raiz, sobra o sucessor d: branco ⇒ árvore, TD(d) = 12. De d sai f, preto.</p>" +
        "<p>Desta vez os intervalos <strong>não</strong> se encaixam: [5,8] de f terminou antes de [12,13] de d " +
        "começar. Sem relação de ancestralidade, o arco é de <strong>cruzamento</strong>. Depois disso " +
        "TT(d) = 13 e TT(a) = 14, encerrando o relógio.</p>",
        ALL_TIMES,
        { active: ["d"], marked: ["f"], activeEdges: ["ad", "df"], revealKinds: true, focus: true }
      ),
      G.domStep(
        "(a) Intervalos, classes e a regra que separa avanço de cruzamento",
        "<p>Uma única árvore de raiz a cobre os 7 vértices. Os intervalos [TD, TT] nunca se cruzam " +
        "parcialmente: ou são disjuntos, ou um contém o outro — é esse encaixe que classifica as arestas.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "[TD, TT]", "pai"],
            rows: [
              ["a", "[1, 14]", "—"], ["b", "[2, 11]", "a"], ["e", "[3, 10]", "b"],
              ["c", "[4, 9]", "e"], ["f", "[5, 8]", "c"], ["g", "[6, 7]", "f"],
              ["d", "[12, 13]", "a"],
            ],
          });
          G.legend(host, [
            { kind: "tree", label: "árvore (destino branco)" },
            { kind: "back", label: "retorno (destino cinza)" },
            { kind: "forward", label: "avanço (preto, encaixado)" },
            { kind: "cross", label: "cruzamento (preto, disjunto)" },
          ], { title: "Cores das classes" });
          G.classifiedEdges(host, [
            { from: "a", to: "b", kind: "tree" }, { from: "b", to: "e", kind: "tree" },
            { from: "e", to: "c", kind: "tree" }, { from: "c", to: "f", kind: "tree" },
            { from: "f", to: "g", kind: "tree" }, { from: "a", to: "d", kind: "tree" },
            { from: "c", to: "a", kind: "back" }, { from: "g", to: "f", kind: "back" },
            { from: "e", to: "g", kind: "forward" }, { from: "d", to: "f", kind: "cross" },
          ]);
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: avanço e cruzamento parecem iguais no desenho",
            html:
              "<p>e→g e d→f apontam ambos para um vértice já fechado. O que decide não é a posição no " +
              "desenho nem “apontar para frente”: é o encaixe dos intervalos. [6,7] ⊂ [3,10] ⇒ avanço; " +
              "[5,8] e [12,13] disjuntos ⇒ cruzamento. Trocar a ordem lex das raízes muda essa resposta.</p>",
          });
        }
      ),
    ];
  }

  function buildB() {
    return [
      G.svgStep(
        "S-conexo: apague as setas e olhe o esqueleto",
        "<p>S-conexo (simplesmente conexo) é a condição mais fraca: o grafo <em>subjacente</em> — o mesmo " +
        "grafo com as orientações apagadas — precisa ser conexo.</p>" +
        "<p>O item (a) já provou isso de graça: uma única DFS, a partir de uma única raiz, deu tempo a " +
        "todos os 7 vértices. Se o subjacente fosse desconexo, teria sobrado vértice branco no fim.</p>" +
        G.ask(
          "Antes de testar os outros dois níveis: em qual deles você aposta que G para — S, SF ou F?",
          "<p>Em <strong>SF</strong>. F cai por um motivo local e barato de exibir: de f e de g nenhuma seta " +
          "sai do par, então f não tem caminho de volta até a. Já SF sobrevive porque todo par acaba " +
          "comparável em <em>algum</em> sentido — é o que os dois próximos passos mostram.</p>",
          { tag: "Aposte", reveal: "Conferir",
            hint: "<p>Procure um vértice (ou par de vértices) de onde nenhuma seta sai. Ele derruba qual " +
              "dos três níveis?</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: NODES, edges: edgesUpTo([]) }, {
            view: VIEW, directed: false, marked: ["a", "b", "c", "d", "e", "f", "g"],
          });
        }
      ),
      G.svgStep(
        "Não é F-conexo: {f,g} não tem arco de saída",
        "<p>F-conexo (fortemente conexo) exige ida e volta entre todos os pares. Basta um contraexemplo: " +
        "de f só sai g e de g só sai f — nenhuma seta deixa o par.</p>" +
        "<p>Então f não alcança a, embora a alcance f. O mesmo argumento derruba d, que também não tem " +
        "caminho de volta até a. Um único vértice-sorvedouro já basta para responder “não” ao item.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: NODES, edges: edgesUpTo([]) }, {
            view: VIEW, directed: true,
            highlight: ["f", "g"], activeEdges: ["fg", "gf"], focus: true,
          });
        }
      ),
      G.svgStep(
        "SF-conexo: os blocos de alcance mútuo formam uma fila",
        "<p>SF-conexo (semifortemente, ou unilateralmente, conexo) pede menos: para <strong>todo</strong> par " +
        "u, v, basta que u alcance v <em>ou</em> v alcance u.</p>" +
        "<p>Agrupando os vértices que se alcançam mutuamente saem três blocos: {a,b,c,e}, {d} e {f,g}. " +
        "O primeiro alcança os outros dois (por a→d e por c→f) e {d} alcança {f,g} por d→f. Os blocos " +
        "ficam totalmente ordenados, e dentro de um bloco todo par se alcança nos dois sentidos — logo " +
        "nenhum par fica incomparável.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: colored(), edges: edgesUpTo([]) }, {
            view: VIEW, directed: true, activeEdges: ["ad", "df", "cf"],
          });
        }
      ),
      G.svgStep(
        "O teste barato: a condensação tem de formar uma fila",
        "<p>Conferir SF-conexo par a par custa C(7,2) = 21 comparações. Contrair cada componente " +
        "fortemente conexo num único vértice corta quase tudo: dentro de um bloco todo par já se alcança " +
        "nos dois sentidos, então só sobram os pares que caem em blocos <em>diferentes</em>.</p>" +
        "<p>Na condensação — que é sempre acíclica — dois blocos são comparáveis quando há caminho de um " +
        "ao outro. Logo <strong>G é SF-conexo exatamente quando a condensação tem um caminho dirigido que " +
        "passa por todos os blocos</strong>. Aqui K₁ → K₂ → K₃ existe e o arco K₁ → K₃ é só um atalho. " +
        "Repare que essa é literalmente a pergunta da Q5(b) desta prova: caminho hamiltoniano num DAG.</p>" +
        G.ask(
          "Teste a ideia: se o arco <code>d→f</code> sumisse de G, ele continuaria SF-conexo?",
          "<p>Não. Sem d→f o vértice d fica sem nenhuma saída, e o único arco que chega nele é a→d. Então " +
          "d não alcança f nem g, e nenhum dos dois alcança d: os pares {d,f} e {d,g} ficam " +
          "<strong>incomparáveis</strong> e a condensação vira uma bifurcação K₁→K₂, K₁→K₃ em vez de uma " +
          "fila. O grafo continuaria S-conexo — o subjacente não se parte —, mas perderia o SF. " +
          "Um único arco decide o item inteiro.</p>",
          { tag: "Teste a ideia", reveal: "Conferir" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, COND, {
            view: VIEW, directed: true,
            marked: ["K1", "K2", "K3"],
            activeEdges: ["k12", "k23"],
          });
        }
      ),
      G.domStep(
        "(b) Onde G para na escala S / SF / F",
        "<p>Para dígrafos, “conexo” sozinho é ambíguo: responda sempre na escala de três níveis, dizendo " +
        "onde o grafo para e por quê.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Nível", "Exigência", "G satisfaz?", "Testemunha"],
            rows: [
              ["S-conexo", "subjacente conexo", "sim", "uma só DFS cobriu os 7"],
              ["SF-conexo", "todo par comparável", "sim", "{a,b,c,e} → {d} → {f,g}"],
              ["F-conexo", "todo par nos dois sentidos", "não", "f não alcança a"],
            ],
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta de (b)",
            html: "<p>G é <strong>S-conexo e SF-conexo</strong>, mas <strong>não é F-conexo</strong>.</p>",
          });
        }
      ),
    ];
  }

  function buildC() {
    return [
      G.domStep(
        "Kosaraju, etapa 1: ordenar por TT decrescente",
        "<p>A DFS do item (a) já entregou os TT; a primeira etapa de Kosaraju é só lê-los de trás para " +
        "frente. A ordem não é arbitrária: o vértice de maior TT está sempre num componente " +
        "<em>fonte</em> da condensação, e é por isso que a segunda etapa não vaza de um componente para outro.</p>" +
        G.choice(
          "Qual vértice é a primeira raiz da segunda DFS, feita em G<sub>R</sub>?",
          [
            { text: "<code>a</code>", ok: true,
              why: "<p>Maior <strong>TT</strong>: 14. É o único critério de Kosaraju na segunda etapa.</p>" },
            { text: "<code>d</code>",
              why: "<p>Aqui mora o erro clássico: d tem o maior <strong>TD</strong> (12), não o maior TT. " +
                "Ordenar por descoberta em vez de término embaralha a lista inteira — o TT de d é 13, o " +
                "segundo, então d só vira raiz depois que {a,b,c,e} fechar.</p>" },
            { text: "<code>g</code>",
              why: "<p>g tem o <em>menor</em> TT (7): é o último da lista, não o primeiro. Trocar " +
                "crescente por decrescente costuma fundir componentes numa DFS só.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["ordem", "v", "TT"],
            rows: [
              ["1º", "a", "14"], ["2º", "d", "13"], ["3º", "b", "11"], ["4º", "e", "10"],
              ["5º", "c", "9"], ["6º", "f", "8"], ["7º", "g", "7"],
            ],
            activeRow: 0,
          });
        }
      ),
      G.svgStep(
        "Etapa 2: inverter todos os arcos",
        "<p>Em G<sub>R</sub> cada arco troca de sentido. Alcançar-se mutuamente é uma propriedade simétrica, " +
        "então os componentes fortemente conexos de G<sub>R</sub> são <strong>os mesmos</strong> de G — " +
        "o que muda é a direção do fluxo entre eles.</p>" +
        "<p>Essa é a peça-chave: o componente que era fonte vira sorvedouro. Uma DFS iniciada nele em " +
        "G<sub>R</sub> não consegue sair, e por isso descobre exatamente um componente por vez.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: NODES, edges: reversed() }, { view: VIEW, directed: true });
        }
      ),
      G.svgStep(
        "Primeira raiz a: a DFS em G_R fecha {a,b,c,e}",
        "<p>Começando por a (maior TT) em G<sub>R</sub>: a→c (era c→a), c→e (era e→c), e→b (era b→e), e de " +
        "b volta-se a a, já visitado.</p>" +
        "<p>A busca para com quatro vértices — o primeiro componente fortemente conexo é " +
        "<strong>{a,b,c,e}</strong>. Em G esses quatro formam justamente o ciclo a→b→e→c→a detectado pela " +
        "aresta de retorno no item (a).</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: NODES, edges: reversed() }, {
            view: VIEW, directed: true,
            marked: ["a", "b", "c", "e"], activeEdges: ["ca", "ec", "be"], focus: true,
          });
        }
      ),
      G.svgStep(
        "Segunda raiz d: componente unitário",
        "<p>Próximo na lista ainda não visitado: d. Em G<sub>R</sub> o único arco que sai de d é d→a (era " +
        "a→d), e a já está visitado.</p>" +
        "<p>A busca morre imediatamente: <strong>{d}</strong> é um componente sozinho. Isso confirma o que o " +
        "item (b) tinha observado — d não tem caminho de volta para o ciclo.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: NODES, edges: reversed() }, {
            view: VIEW, directed: true,
            active: ["d"], dim: ["a", "b", "c", "e"], activeEdges: ["ad"],
          });
        }
      ),
      G.svgStep(
        "Terceira raiz f: {f,g} fecha a lista",
        "<p>b, e e c já estão visitados, então a próxima raiz é f. Em G<sub>R</sub> saem de f três arcos: " +
        "f→c e f→d morrem em visitados, e f→g (era g→f) alcança g. De g os arcos levam a e (visitado) e " +
        "de volta a f.</p>" +
        "<p>Terceiro componente: <strong>{f,g}</strong>. Somando 4 + 1 + 2 = 7 vértices, a partição está " +
        "completa — todo vértice pertence a exatamente um componente.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: NODES, edges: reversed() }, {
            view: VIEW, directed: true,
            marked: ["f", "g"], activeEdges: ["fg", "gf"], focus: true,
          });
        }
      ),
      G.svgStep(
        "Condensação: três blocos numa fila",
        "<p>Cor por componente, de volta em G: {a,b,c,e}, {d} e {f,g}. Contraindo cada bloco num único " +
        "vértice sobram os arcos a→d, c→f e d→f, isto é, a cadeia {a,b,c,e} → {d} → {f,g} mais o atalho " +
        "do primeiro bloco direto para o último.</p>" +
        "<p>A condensação é sempre acíclica: um ciclo entre blocos significaria alcance mútuo, e os dois " +
        "blocos seriam um só. É exatamente essa fila que sustentou a resposta SF-conexo do item (b).</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: colored(ALL_TIMES), edges: edgesUpTo([]) }, {
            view: VIEW, directed: true, activeEdges: ["ad", "df", "cf"],
          });
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>Um mesmo passeio em profundidade resolveu os três itens: tempos e classes em (a), níveis de " +
        "conexidade em (b) e os componentes em (c).</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html:
              "<p>(a) a[1,14], b[2,11], e[3,10], c[4,9], f[5,8], g[6,7], d[12,13]. Árvore: a→b, b→e, e→c, " +
              "c→f, f→g, a→d. Retorno: c→a e g→f. Avanço: e→g. Cruzamento: d→f.<br>" +
              "(b) S-conexo e SF-conexo; <strong>não</strong> F-conexo.<br>" +
              "(c) CFCs: <strong>{a,b,c,e}</strong>, <strong>{d}</strong>, <strong>{f,g}</strong>.</p>",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como reconhecer na prova",
            html:
              "<p>Enunciado que dá a ordem lexicográfica está pedindo um traçado determinístico: escreva a " +
              "lista de sucessores antes de começar e nunca improvise a ordem. Depois, uma aresta de " +
              "retorno = ciclo, e todo CFC do gabarito tem que conter pelo menos uma delas.</p>",
          });
          G.checklist(host, [
            { text: "relógio termina em 2n = 14 e nenhum tempo se repete", cls: "ok" },
            { text: "6 arestas de árvore = 7 vértices − 1 árvore da floresta DFS", cls: "ok" },
            { text: "avanço x cruzamento decididos pelo encaixe [TD,TT], não pelo desenho", cls: "ok" },
            { text: "cada CFC com ≥ 2 vértices contém uma aresta de retorno (c→a e g→f)", cls: "ok" },
            { text: "segunda DFS ordenada por TT decrescente — nunca por TD", cls: "ok" },
            { text: "os 3 CFCs particionam V: 4 + 1 + 2 = 7", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-02-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 1 · 2023/2",
    title: "Incidência, DFS lex, Kosaraju",
    type: "computacional",
    tags: ["gr-incidence-matrix", "gr-dfs", "gr-dfs-intervals", "gr-dfs-edge-class", "gr-s-conexo", "gr-sf-conexo", "gr-f-conexo", "gr-kosaraju", "gr-scc"],
    hubDesc: "Mesma incidência da Q2 de 2023/1, agora com DFS lex e Kosaraju.",
    statement:
      "<p>Considere o grafo <code>G = (V, E)</code> representado pela matriz de incidência a seguir.</p>" +
      "<pre class='formula'>     1   2   3   4   5   6   7   8   9  10\na   -1   0   0  +1  -1   0   0   0   0   0\nb   +1  -1   0   0   0   0   0   0   0   0\nc    0   0  +1  -1   0   0  -1   0   0   0\nd    0   0   0   0  +1  -1   0   0   0   0\ne    0  +1  -1   0   0   0   0  -1   0   0\nf    0   0   0   0   0  +1  +1   0  -1  +1\ng    0   0   0   0   0   0   0  +1  +1  -1</pre>" +
      "<p>Pede-se:</p>" +
      "<ol type='a'>" +
      "<li>Determine o intervalo de vida de cada um dos vértices <strong>e</strong> a classificação de cada aresta a partir da realização de uma busca em profundidade em que tanto as raízes da busca quanto os sucessores dos vértices são selecionados em ordem lexicográfica.</li>" +
      "<li>Determine, justificando sua resposta, se o grafo G é conexo ou não. Caso ele seja conexo, estabelecer, também justificando: (i) se ele é simplesmente conexo, mas não semifortemente conexo; (ii) se ele é semifortemente conexo, mas não fortemente conexo; ou (iii) se ele é fortemente conexo.</li>" +
      "<li>Determine os componentes fortemente conexos de G utilizando o método de Kosaraju (é obrigatório demonstrar o método passo a passo).</li>" +
      "</ol>" +
      "<p>Sucessores lex: a→b,d; b→e; c→a,f; d→f; e→c,g; f→g; g→f. Convenção −1 origem, +1 destino.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-02-q3",
      label: "1ª avaliação 2023/2 · Q3",
      exam: "p1-23-02",
      item: "q3",
    },
    trace: TRACE,
    parts: [
      { label: "(a) DFS lex", build: buildA },
      { label: "(b) Conexidade", build: buildB },
      { label: "(c) Kosaraju", build: buildC },
    ],
  });
})();
