/*
 * gr-kosaraju.js — CFCs pelo método de Kosaraju: duas DFS, reverso, TT decrescente.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /*
   * Dígrafo da Prova 1 (22-02 Q2). Sucessores em ordem lex.
   * f→e,a; e→b,d; a→b,d; b→d; d→c; c→b.
   * Layout fixo: nenhum passo move um vértice.
   *
   * Título base = estrutura do dígrafo (Γ⁺ e Γ⁻), não os tempos: no passo 1
   * nenhuma DFS rodou ainda, e um tooltip anunciando TT=12 descreveria um
   * passo que ainda não aconteceu. Os títulos com TT entram em `timed`/
   * `colored`, exatamente quando o vértice recebe [TD/TT] no desenho.
   *
   * E o papel na SEGUNDA DFS (quem vira raiz em G_R, quem já chega preto) só
   * entra quando o vértice recebe cor de componente, em `colored`. Enquanto
   * ele estiver sem componente, o título fala apenas da primeira DFS: dizer
   * "primeira raiz em G_R" no passo dos tempos entregaria de graça a escolha
   * múltipla do passo seguinte, que é justamente sobre isso.
   */
  var nodes = [
    { id: "f", x: 80, y: 210, title: "f — Γ⁺(f)={e,a}, Γ⁻(f)=∅: nenhum arco chega a f" },
    { id: "e", x: 250, y: 90, title: "e — Γ⁺(e)={b,d}, Γ⁻(e)={f}" },
    { id: "a", x: 250, y: 330, title: "a — Γ⁺(a)={b,d}, Γ⁻(a)={f}" },
    { id: "d", x: 440, y: 90, title: "d — Γ⁺(d)={c}, Γ⁻(d)={e,a,b}" },
    { id: "b", x: 440, y: 330, title: "b — Γ⁺(b)={d}, Γ⁻(b)={e,a,c}" },
    { id: "c", x: 640, y: 210, title: "c — Γ⁺(c)={b}, Γ⁻(c)={d}" },
  ];
  /* Fatos da PRIMEIRA DFS — é tudo que se sabe até a segunda começar. */
  var TT_TITLE = {
    f: "f — TT=12, o maior de todos: último a abrir e a fechar na DFS em G",
    e: "e — TT=10; na primeira DFS foi raiz de uma árvore de um vértice só",
    a: "a — TT=8; foi a primeira raiz da DFS em G",
    d: "d — TT=6; está no ciclo b→d→c→b de G",
    b: "b — TT=7; está no ciclo b→d→c→b de G",
    c: "c — TT=5, o menor: desceu até o fim sem abrir ramo (b já estava cinza)",
  };
  /* Papel na SEGUNDA DFS — só depois de o vértice entrar num componente. */
  var GR_TITLE = {
    f: "f — TT=12, o maior: primeira raiz em G_R, e lá não tem sucessor nenhum",
    e: "e — TT=10: segunda raiz em G_R; só sai para f, já preto",
    a: "a — TT=8: terceira raiz em G_R; só sai para f, já preto",
    d: "d — TT=6: não virou raiz — já estava preto pela árvore de b",
    b: "b — TT=7: quarta e última raiz; em G_R alcança c e, por c, d",
    c: "c — TT=5, o menor: não virou raiz — já estava preto pela árvore de b",
  };
  var edgesG = [
    { from: "f", to: "e", directed: true },
    { from: "f", to: "a", directed: true },
    { from: "e", to: "d", directed: true },
    { from: "e", to: "b", directed: true },
    { from: "a", to: "d", directed: true },
    { from: "a", to: "b", directed: true },
    { from: "b", to: "d", directed: true, title: "b→d: primeiro arco do ciclo b→d→c→b" },
    { from: "d", to: "c", directed: true, title: "d→c: segundo arco do ciclo b→d→c→b" },
    { from: "c", to: "b", directed: true, title: "c→b: o arco de volta que fecha o ciclo — daqui sai o alcance mútuo" },
  ];
  var edgesR = edgesG.map(function (e) {
    return { from: e.to, to: e.from, directed: true };
  });

  var TIMES = {
    a: [1, 8],
    b: [2, 7],
    d: [3, 6],
    c: [4, 5],
    e: [9, 10],
    f: [11, 12],
  };

  var SCC = { f: 0, e: 1, a: 2, b: 3, c: 3, d: 3 };

  function timed(ids) {
    return nodes.map(function (n) {
      var c = G.clone(n);
      if (!ids || ids[n.id]) {
        c.disc = TIMES[n.id][0];
        c.fin = TIMES[n.id][1];
        c.title = TT_TITLE[n.id];
      }
      if (ids && ids[n.id] && ids[n.id].component != null) c.component = ids[n.id].component;
      return c;
    });
  }

  function colored(map, notes) {
    return nodes.map(function (n) {
      var c = G.clone(n);
      var decided = map[n.id] != null;
      if (decided) c.component = map[n.id];
      c.disc = TIMES[n.id][0];
      c.fin = TIMES[n.id][1];
      c.title = decided ? GR_TITLE[n.id] : TT_TITLE[n.id];
      if (notes && notes[n.id] != null) c.note = notes[n.id];
      return c;
    });
  }

  function draw(svg, specEdges, opts) {
    var o = { view: VIEW, directed: true, nodes: opts.nodes || nodes };
    for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
    G.drawSearch(svg, { nodes: o.nodes, edges: specEdges }, o);
  }

  function build() {
    return [
      G.svgStep(
        "CFC é o átomo da conectividade forte",
        "<p>Um <span class='accent'>componente fortemente conexo</span> é um subgrafo maximal F-conexo. Kosaraju encontra os CFCs com duas DFS: a primeira só grava tempos de término; a segunda corre no <em>reverso</em>, em ordem decrescente de TT.</p>" +
          "<p>Olhando o desenho, b, d e c formam um ciclo — já são candidatos a um CFC. Nada disso é conclusão ainda: o algoritmo existe justamente para não depender de enxergar ciclos a olho.</p>",
        VIEW,
        function (svg) {
          draw(svg, edgesG, { marked: ["b", "c", "d"], active: ["a", "e", "f"] });
        }
      ),
      G.svgStep(
        "Primeira DFS: a árvore que nasce em a",
        "<p>Primeira raiz: <span class='accent'>a</span>. Vizinhos em ordem lex: a:{b,d}, b:{d}, d:{c}, c:{b}. A busca desce a→b→d→c e para: o único sucessor de c é b, já cinza.</p>" +
          "<p>Os tempos aparecem como [TD/TT]. Ainda não estamos classificando arestas — só precisamos do segundo número.</p>" +
          G.ask(
            "Sem olhar os rótulos: qual vértice desta árvore recebe o <em>menor</em> TT?",
            "<p><code>c</code>, com TT=5. A recursão desce a→b→d→c e c não abre ramo nenhum (seu único sucessor, b, está cinza), então é o primeiro a fechar.</p>" +
              "<p>Menor TT = mais fundo na recursão sem ramificar. É o oposto do menor TD, que é sempre a raiz (a, TD=1) — e confundir os dois é o que estraga a ordem da segunda DFS.</p>",
            { tag: "Preveja", reveal: "Conferir", hint: "<p>Quem fecha primeiro é quem não tem mais para onde descer.</p>" }
          ),
        VIEW,
        function (svg) {
          draw(svg, edgesG, {
            nodes: timed({ a: 1, b: 1, d: 1, c: 1 }),
            focus: true,
            active: ["c"],
            marked: ["a", "b", "d"],
            activeEdges: ["a|b", "b|d", "d|c"],
          });
        }
      ),
      G.svgStep(
        "As raízes e e f fecham a floresta em G",
        "<p>Fechada a árvore de a, sobram e e f não visitados. Cada um vira <span class='accent'>raiz nova</span>: e (TD 9) só vê b e d, já pretos, e termina em 10; f (TD 11) só vê a e e, também prontos, e termina em 12.</p>" +
          "<p>Duas árvores de um vértice só. Cuidado: <em>árvore da primeira DFS não é CFC</em> — a árvore de a juntou a com b, d e c, que são de componentes diferentes.</p>",
        VIEW,
        function (svg) {
          draw(svg, edgesG, {
            nodes: timed(null),
            active: ["e", "f"],
            marked: ["a", "b", "d", "c"],
          });
        }
      ),
      G.domStep(
        "Tempos de término da primeira DFS",
        "<p>TT decrescente dá a ordem em que a segunda DFS <em>considera</em> os vértices: <span class='accent'>f, e, a, b, d, c</span>. Considerar não é virar raiz: só abre árvore nova quem ainda estiver branco na sua vez. Quem termina tarde em G “aponta para” componentes fonte no reverso.</p>" +
          "<p>Repare que a ordem por TT (f, e, a, b, d, c) é diferente da ordem por TD (a, b, d, c, e, f). Trocar uma pela outra é o erro mais comum do método.</p>" +
          G.choice(
            "A segunda DFS vai rodar em G_R. Qual vértice abre a <em>primeira</em> árvore?",
            [
              { text: "<code>f</code>", ok: true, why: "<p>maior TT (12), e a ordem é TT decrescente. Em G ninguém alcança f; em G_R f não alcança ninguém, então a árvore fecha nele mesmo.</p>" },
              { text: "<code>a</code>", why: "<p>a foi a primeira raiz da <em>primeira</em> DFS porque tem o menor TD (1). TD não manda aqui: usar a ordem de descoberta faria a segunda DFS começar pelo vértice errado e misturar componentes.</p>" },
              { text: "<code>c</code>", why: "<p>c tem o <em>menor</em> TT (5): é o último da fila, não o primeiro. Ler a ordem em TT crescente inverte o algoritmo.</p>" },
            ]
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "TD", "TT", "pai", "papel na segunda DFS (G_R)"],
            rows: [
              ["a", "1", "8", "—", "3ª raiz"],
              ["b", "2", "7", "a", "4ª raiz"],
              ["d", "3", "6", "b", "não é raiz: já preto pela árvore de b"],
              ["c", "4", "5", "d", "não é raiz: já preto pela árvore de b"],
              ["e", "9", "10", "—", "2ª raiz"],
              ["f", "11", "12", "—", "1ª raiz"],
            ],
            activeRow: 5,
          });
          G.legend(host, [
            { tone: 0, label: "maior TT ainda branco = próxima raiz em G_R" },
          ], { title: "Ordem" });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Seis vértices, quatro raízes",
            html: "A ordem por TT tem os seis vértices, mas a segunda DFS só abre <b>quatro</b> árvores: quando chega a vez de d e de c, os dois já foram pintados pela árvore de b. Contar seis raízes é contar seis CFCs — e aqui os CFCs são {f}, {e}, {a} e {b,c,d}.",
          });
        }
      ),
      G.svgStep(
        "Reverso G_R: todas as setas viram",
        "<p>Se (v,w) ∈ E(G), então (w,v) ∈ E(G_R). O layout dos nós <span class='accent'>não muda</span> — só o sentido. Compare com o desenho da primeira DFS: mesmos círculos, mesmas posições, setas trocadas.</p>" +
          "<p>Em G nada entra em f (Γ⁻(f)=∅); em G_R, portanto, nada sai dele: f vira poço. Alcançar em G_R é <em>ser alcançado</em> em G, e é essa troca de papéis que faz o método funcionar.</p>" +
          G.changed([
            "cada um dos 9 arcos inverteu o sentido",
            "f: grau de saída 2 → 0 (virou poço)",
            "c: grau de saída 1 → 1, mas agora c→d em vez de c→b",
          ]),
        VIEW,
        function (svg) {
          draw(svg, edgesR, {
            nodes: timed(null),
            active: ["f"],
            highlight: ["e", "a"],
          });
        }
      ),
      G.svgStep(
        "Segunda DFS: a raiz f fecha sozinha",
        "<p>Em G_R, partimos de <span class='accent'>f</span> (TT=12, o maior). Em G_R f não tem nenhum sucessor, então a árvore é {f} e o primeiro CFC está pronto.</p>" +
          "<p>Nada mais é alcançável a partir de f no reverso — logo nada mais alcança f em G. É exatamente o que caracteriza um CFC isolado no topo.</p>",
        VIEW,
        function (svg) {
          draw(svg, edgesR, {
            nodes: colored({ f: 0 }),
            focus: true,
            active: ["f"],
          });
        }
      ),
      G.svgStep(
        "Depois e, depois a: mais dois CFCs unitários",
        "<p>Próxima raiz por TT: <span class='accent'>e</span> (10). Em G_R, e só sai para f, já preto → árvore {e}. Em seguida a (8): em G_R, a só sai para f, também preto → árvore {a}.</p>" +
          "<p>Três árvores, três CFCs unitários. Um vértice sozinho é sempre um CFC válido: ele alcança a si mesmo por um caminho de comprimento 0.</p>" +
          G.ask(
            "Fechados {f}, {e} e {a}, sobram b, d e c na lista de TT. Quantas árvores ainda faltam?",
            "<p>Uma só. A próxima raiz é b (TT=7) e, a partir dela, G_R alcança c e depois d — quando chegar a vez de d (TT=6) e de c (TT=5), os dois já estarão pretos.</p>" +
              "<p>Conferência que sempre vale: a soma dos tamanhos das árvores tem de dar |V|. Aqui 1+1+1+3 = 6. Se der 5 ou 7, algum vértice foi visitado duas vezes ou nenhuma.</p>",
            { tag: "Preveja", reveal: "Conferir", hint: "<p>Em G_R existe b→c? E c→d?</p>" }
          ),
        VIEW,
        function (svg) {
          draw(svg, edgesR, {
            nodes: colored({ f: 0, e: 1, a: 2 }),
            focus: true,
            marked: ["f"],
            active: ["e", "a"],
          });
        }
      ),
      G.svgStep(
        "De b nasce o ciclo {b,c,d}",
        "<p>Próximo TT não visitado: <span class='accent'>b</span> (7). Em G_R, b→c (porque c→b em G), c→d (d→c em G) e d→b (b→d em G). A árvore fecha o ciclo e engloba os três.</p>" +
          "<p>Cada árvore da floresta em G_R é um CFC de G. Aqui a quarta árvore tem três vértices: {b,c,d}.</p>",
        VIEW,
        function (svg) {
          draw(svg, edgesR, {
            nodes: colored(SCC),
            focus: true,
            active: ["b", "c", "d"],
            dim: ["f", "e", "a"],
            activeEdges: ["b|c", "c|d", "d|b"],
          });
        }
      ),
      G.svgStep(
        "CFCs sincronizados com a condensação",
        "<p>De volta a G, com as cores da segunda floresta: os quatro componentes são {f}, {e}, {a} e {b,c,d}. O layout não se moveu desde o passo 1 — só as cores.</p>" +
          "<p>A condensação (um vértice por CFC) é um DAG: f→e→{b,c,d} e f→a→{b,c,d}. Se a condensação tivesse ciclo, os CFCs envolvidos seriam na verdade um só — por isso ela é sempre acíclica.</p>",
        VIEW,
        function (svg) {
          draw(svg, edgesG, {
            nodes: colored(SCC, { f: "CFC 1", e: "CFC 2", a: "CFC 3", b: "CFC 4", c: "CFC 4", d: "CFC 4" }),
            marked: ["f", "e", "a", "b", "c", "d"],
          });
          G.svgLegend(svg, [
            { tone: 0, label: "CFC 1 = {f}" },
            { tone: 1, label: "CFC 2 = {e}" },
            { tone: 2, label: "CFC 3 = {a}" },
            { tone: 3, label: "CFC 4 = {b,c,d}" },
          ], { corner: "top-left" });
        }
      ),
      G.domStep(
        "Armadilha: grafo ou ordem errados",
        "<p>A segunda DFS <span class='no'>não</span> corre em G, nem em TT crescente. Se inverter qualquer um dos dois, as árvores misturam componentes. Os TT da primeira DFS e o reverso têm de aparecer juntos.</p>",
        function (host) {
          EX.Content.prosCons(host, {
            pros: [
              "DFS em G só para gravar TT",
              "Segunda DFS em G_R, raízes em TT decrescente",
              "Cada árvore = um CFC",
            ],
            cons: [
              "Rodar a segunda DFS em G",
              "Usar TD (descoberta) no lugar de TT",
              "Esquecer de inverter as arestas",
            ],
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Contraexemplo do atalho",
            html: "Se a segunda DFS rodasse em G a partir de f, ela alcançaria <b>todos</b> os vértices e devolveria um único “componente” {a,b,c,d,e,f} — resposta errada, porque f não é alcançável a partir de ninguém. É o reverso que impede a árvore de vazar para fora do CFC.",
          });
          if (typeof G.selfCheck === "function") {
            G.selfCheck(host, {
              pergunta: "Por que a árvore de a na PRIMEIRA DFS não é um CFC?",
              dica: "Compare Γ⁺ e Γ⁻ de a e de b.",
              resposta:
                "<p>A árvore da primeira DFS foi {a,b,d,c}, mas a não é alcançável a partir de b: em G não existe arco saindo do ciclo {b,c,d} de volta para a.</p>" +
                "<p>Alcançar não basta — CFC exige alcance <b>mútuo</b>, e é a segunda DFS, no reverso, que verifica a volta.</p>",
            });
          }
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Kosaraju é três linhas: tempos em G, reverso, DFS no reverso pela ordem inversa de término. Neste exemplo: {f}, {e}, {a}, {b,c,d}.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html: "TT em G + G_R + DFS em ordem decrescente de TT; cada árvore da segunda floresta é um componente fortemente conexo.",
          });
          EX.Content.table(host, {
            headers: ["Etapa", "Neste exemplo", "Confira"],
            rows: [
              ["1. DFS em G", "TT: c 5, d 6, b 7, a 8, e 10, f 12", "todo vértice recebeu TD e TT"],
              ["2. G_R", "Setas invertidas; mesmos vértices", "nenhum vértice mudou de lugar"],
              ["3. DFS em G_R", "f; e; a; depois b–c–d", "raízes em TT decrescente, sem exceção"],
              ["4. Resposta", "{f}, {e}, {a}, {b,c,d}", "os CFCs particionam V: 1+1+1+3 = 6"],
            ],
          });
          G.checklist(host, [
            { text: "Toda árvore da segunda floresta virou um CFC — e só ela", cls: "ok" },
            { text: "As raízes saíram em TT decrescente (f 12, e 10, a 8, b 7)", cls: "ok" },
            { text: "Os CFCs particionam V: nenhum vértice ficou de fora nem em dois", cls: "ok" },
            { text: "A condensação f→e, f→a, e→C, a→C não tem ciclo", cls: "ok" },
            { text: "Usar TD no lugar de TT, ou esquecer de inverter G", cls: "no" },
          ], { title: "Checklist de prova" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-kosaraju",
    num: "11",
    subject: "Grafos",
    section: "Caminhos e conectividade",
    title: "Kosaraju: duas DFS e o grafo reverso",
    type: "conceitual",
    tags: ["kosaraju", "scc", "dfs", "reverso", "tempo de término"],
    hubDesc: "Encontra CFCs com DFS em G, reverso e segunda DFS em ordem decrescente de TT.",
    statement:
      "Execute Kosaraju passo a passo: grave tempos de término, construa o reverso e extraia cada CFC da segunda floresta DFS.",
    provenance: {
      kind: "conceito",
      sourceId: "kosaraju",
      label: "Slides 09 — método de Kosaraju",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
