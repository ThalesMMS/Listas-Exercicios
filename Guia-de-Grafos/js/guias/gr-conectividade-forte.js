/*
 * gr-conectividade-forte.js — S-conexo, SF-conexo, F-conexo; fechos, base e antibase.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /* Cadeia 1→2→3→4: SF mas não F. */
  var chainNodes = [
    { id: "1", x: 110, y: 210, title: "1 — alcança 2, 3 e 4; ninguém alcança 1 (fonte)" },
    { id: "2", x: 290, y: 210, title: "2 — alcança 3 e 4; é alcançado por 1" },
    { id: "3", x: 470, y: 210, title: "3 — alcança 4; é alcançado por 1 e 2" },
    { id: "4", x: 650, y: 210, title: "4 — não alcança ninguém (poço); é alcançado por todos" },
  ];
  var chainEdges = [
    { from: "1", to: "2", directed: true, title: "único sentido: 1→2. Não existe 2→1" },
    { from: "2", to: "3", directed: true, title: "único sentido: 2→3" },
    { from: "3", to: "4", directed: true, title: "único sentido: 3→4" },
  ];

  /* Diamante: 1 alcança todos; 2 e 3 incomparáveis → S mas não SF. */
  var diamondNodes = [
    { id: "1", x: 160, y: 210, title: "1 — alcança 2, 3 e 4: o dígrafo é S-conexo" },
    { id: "2", x: 380, y: 100, title: "2 — alcança só 4. NÃO alcança 3" },
    { id: "3", x: 380, y: 320, title: "3 — alcança só 4. NÃO alcança 2" },
    { id: "4", x: 600, y: 210, title: "4 — poço: não alcança ninguém" },
  ];
  var diamondEdges = [
    { from: "1", to: "2", directed: true },
    { from: "1", to: "3", directed: true },
    { from: "2", to: "4", directed: true },
    { from: "3", to: "4", directed: true },
  ];

  /* Ciclo: F-conexo. */
  var cycleNodes = [
    { id: "1", x: 260, y: 120, title: "1 — no ciclo: alcança e é alcançado por 2 e 3" },
    { id: "2", x: 500, y: 120, title: "2 — no ciclo: alcança e é alcançado por 1 e 3" },
    { id: "3", x: 380, y: 310, title: "3 — no ciclo: alcança e é alcançado por 1 e 2" },
  ];
  var cycleEdges = [
    { from: "1", to: "2", directed: true },
    { from: "2", to: "3", directed: true },
    { from: "3", to: "1", directed: true, title: "o arco de volta: sem ele o dígrafo seria só SF" },
  ];

  /*
   * Dígrafo de prova (adjacência 23-02 Q2 / 23-01 Q3):
   * e → {a,b,d} → {c,f}. Base {e}; antibase {c} ou {f}.
   */
  var examNodes = [
    { id: "e", x: 90, y: 210, title: "e — CFC {e}. Grau de entrada 0: CFC fonte, logo a base" },
    { id: "a", x: 280, y: 90, title: "a — CFC {a,b,d}, o ciclo a→d→b→a" },
    { id: "d", x: 280, y: 330, title: "d — CFC {a,b,d}, o ciclo a→d→b→a" },
    { id: "b", x: 420, y: 210, title: "b — CFC {a,b,d}; é por b que o ciclo sai para c" },
    { id: "c", x: 620, y: 90, title: "c — CFC {c,f}, o ciclo c↔f. Sem arco de saída para fora: CFC poço" },
    { id: "f", x: 620, y: 330, title: "f — CFC {c,f}, o ciclo c↔f. CFC poço, junto com c" },
  ];
  var examEdges = [
    { from: "e", to: "b", directed: true },
    { from: "e", to: "c", directed: true },
    { from: "e", to: "d", directed: true },
    { from: "a", to: "d", directed: true },
    { from: "b", to: "a", directed: true },
    { from: "d", to: "b", directed: true },
    { from: "b", to: "c", directed: true, title: "único arco que sai do CFC {a,b,d}: leva ao CFC poço" },
    { from: "c", to: "f", directed: true, title: "c→f e f→c: os dois arcos fecham o CFC {c,f}" },
    { from: "f", to: "c", directed: true, title: "f→c e c→f: os dois arcos fecham o CFC {c,f}" },
  ];

  var EXAM_SCC = { e: 0, a: 1, b: 1, d: 1, c: 2, f: 2 };

  function paint(nodes, extra) {
    extra = extra || {};
    return nodes.map(function (n) {
      var c = G.clone(n);
      if (extra.component && extra.component[n.id] != null) c.component = extra.component[n.id];
      if (extra.color && extra.color[n.id] != null) c.color = extra.color[n.id];
      if (extra.note && extra.note[n.id] != null) c.note = extra.note[n.id];
      return c;
    });
  }

  function drawDigraph(svg, nodes, edges, opts) {
    var o = { view: VIEW, directed: true };
    if (opts) {
      for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
    }
    G.draw(svg, { nodes: nodes, edges: edges }, o);
  }

  function build() {
    return [
      G.svgStep(
        "Direção quebra o “conexo” usual",
        "<p>No não dirigido, “conexo” basta. No dígrafo, o <span class='accent'>grafo subjacente</span> pode ser conexo e mesmo assim um vértice não alcançar o outro. A classificação S / SF / F mede exatamente isso.</p>" +
          "<p>Aqui 1 alcança 4 percorrendo a cadeia; 4 não tem por onde voltar. Uma única palavra (“conexo”) não distingue os dois fatos — por isso existem três níveis.</p>",
        VIEW,
        function (svg) {
          drawDigraph(svg, chainNodes, chainEdges, { active: ["1"], marked: ["4"] });
        }
      ),
      G.svgStep(
        "S-conexo: o subjacente é conexo",
        "<p>Um dígrafo é <span class='accent'>simplesmente conexo</span> (S-conexo) quando o grafo obtido ao esquecer as direções é conexo. Esta cadeia é S-conexo: ignorando as setas, 1–2–3–4 é um caminho.</p>" +
          "<p>Este é o teste mais fraco: ele só olha se o desenho está em uma peça só. Nenhuma seta é lida.</p>",
        VIEW,
        function (svg) {
          drawDigraph(svg, chainNodes, chainEdges, { marked: ["1", "2", "3", "4"] });
        }
      ),
      G.svgStep(
        "SF-conexo: pelo menos um sentido",
        "<p><span class='accent'>Semifortemente conexo</span>: para todo par {u,v}, u alcança v <em>ou</em> v alcança u. Na cadeia, 1 alcança 4, mas 4 não volta — ainda é SF, porque um dos dois alcança o outro.</p>" +
          "<p>O teste é sobre <em>pares</em>: basta um par em que nenhum alcança o outro para o dígrafo deixar de ser SF.</p>",
        VIEW,
        function (svg) {
          drawDigraph(svg, chainNodes, chainEdges, {
            active: ["1", "4"],
            activeEdges: ["1|2", "2|3", "3|4"],
          });
        }
      ),
      G.svgStep(
        "F-conexo: alcançabilidade mútua",
        "<p><span class='ok'>Fortemente conexo</span>: todo par é mutuamente alcançável. O ciclo 1→2→3→1 é F-conexo. Vale a cadeia F ⊂ SF ⊂ S: todo F é SF, todo SF é S, e as inclusões são estritas.</p>" +
          "<p>Compare com a cadeia anterior: o que mudou foi um único arco de volta, e ele promoveu o dígrafo de SF para F.</p>",
        VIEW,
        function (svg) {
          drawDigraph(svg, cycleNodes, cycleEdges, {
            marked: ["1", "2", "3"],
            activeEdges: ["1|2", "2|3", "3|1"],
          });
        }
      ),
      G.svgStep(
        "Terceiro exemplo: o diamante alcança tudo a partir de 1",
        "<p>Novo dígrafo, mesma pergunta. A partir de 1 chega-se a 2, a 3 e a 4, e o subjacente é conexo: o diamante é <span class='accent'>S-conexo</span>, sem dúvida.</p>" +
          "<p>Tentador parar aqui e responder “SF também”. Antes disso, é preciso testar <em>todos</em> os pares — inclusive os que não envolvem 1.</p>" +
          G.choice(
            "Este diamante é SF?",
            [
              {
                text: "Sim: 1 alcança 2, 3 e 4",
                why: "<p>Isso diz que 1 é uma <em>raiz</em>, não que o dígrafo é SF. SF é uma condição sobre <b>todo par</b>, e o par {2,3} nem envolve 1.</p>",
              },
              {
                text: "Não: o par {2,3} é incomparável",
                ok: true,
                why: "<p>De 2 só se sai para 4, de 3 só se sai para 4, e não há arco entre eles. Um único par incomparável já derruba SF — e, por consequência, F.</p>",
              },
              {
                text: "Não: falta o arco 4→1",
                why: "<p>A falta desse arco derruba F, não SF. A cadeia 1→2→3→4 do início do guia também não tem volta e mesmo assim é SF.</p>",
              },
            ],
            { tag: "Decida antes de virar o passo" }
          ),
        VIEW,
        function (svg) {
          drawDigraph(svg, diamondNodes, diamondEdges, {
            active: ["1"],
            marked: ["2", "3", "4"],
            activeEdges: ["1|2", "1|3", "2|4", "3|4"],
          });
        }
      ),
      G.svgStep(
        "Armadilha: S que não é SF",
        "<p>Isole o par {2,3}: não há arco entre eles e nenhum caminho dirigido os liga — as duas únicas saídas, acesas no desenho, descem para o mesmo 4. Quem desce nunca sobe: nenhum alcança o outro.</p>" +
          "<p>O subjacente continua conexo (S-conexo), mas o par {2,3} viola SF, e portanto também F. Em prova, um único par incomparável já derruba os dois — e é por isso que testar “existe um vértice que alcança todos?” não serve como teste de SF.</p>",
        VIEW,
        function (svg) {
          drawDigraph(svg, diamondNodes, diamondEdges, {
            focus: true,
            active: ["2", "3"],
            highlight: ["4"],
            activeEdges: ["2|4", "3|4"],
          });
        }
      ),
      G.svgStep(
        "Fecho direto Γ⁺(v)",
        "<p>Γ⁺(v) é o conjunto dos vértices <span class='accent'>alcançáveis a partir de v</span>, incluindo v. Neste dígrafo (ciclo a→d→b→a, fonte e, poço c↔f) partimos de e.</p>" +
          "<p>De e saem arcos para b, c e d; de lá o ciclo dá acesso a a, e b→c leva ao par c↔f. Logo Γ⁺(e)=V: e alcança todo mundo.</p>",
        VIEW,
        function (svg) {
          drawDigraph(svg, paint(examNodes, { component: EXAM_SCC }), examEdges, {
            active: ["e"],
            highlight: ["a", "b", "c", "d", "f"],
          });
        }
      ),
      G.svgStep(
        "O mesmo fecho a partir de c encolhe",
        "<p>Trocar o ponto de partida muda tudo. De c só sai o arco c→f, e de f só sai f→c: o fecho fecha em si mesmo. Γ⁺(c)={c,f}.</p>" +
          "<p>Os quatro vértices escurecidos não são alcançáveis a partir de c — nenhum arco sai do par {c,f} para fora. É essa ausência de saída que define um CFC <span class='accent'>poço</span>.</p>",
        VIEW,
        function (svg) {
          drawDigraph(svg, paint(examNodes, { component: EXAM_SCC }), examEdges, {
            focus: true,
            active: ["c"],
            highlight: ["f"],
            activeEdges: ["c|f", "f|c"],
          });
        }
      ),
      G.domStep(
        "Tabela dos dois fechos",
        "<p>Γ⁻(v) é o dual: quem alcança v, incluindo v. Repare no padrão da tabela: três linhas idênticas (a, b, d) e duas idênticas (c, f). Coincidir nos <em>dois</em> fechos é exatamente o sinal de estarem no mesmo componente fortemente conexo — e o CFC de v é, formalmente, Γ⁺(v) ∩ Γ⁻(v).</p>" +
          G.ask(
            "e alcança a. Por que, então, e e a <em>não</em> caem no mesmo CFC?",
            "<p>Porque CFC exige os <b>dois</b> sentidos, e Γ⁺(a) = {a,b,c,d,f} não contém e: nenhum arco volta para e. Alcançar é uma via de mão única; estar no mesmo CFC é mão dupla.</p>" +
              "<p>O teste operacional é a interseção: Γ⁺(e) ∩ Γ⁻(e) = V ∩ {e} = {e}. Por isso {e} é um CFC de um vértice só, mesmo alcançando o dígrafo inteiro.</p>",
            {
              tag: "Responda antes de ler a última coluna",
              reveal: "Conferir",
              hint: "<p>Escreva Γ⁺(a) e procure a letra e ali dentro.</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "Γ⁺(v)", "Γ⁻(v)", "CFC"],
            rows: [
              ["e", "{a,b,c,d,e,f}", "{e}", "{e} — fonte"],
              ["a", "{a,b,c,d,f}", "{a,b,d,e}", "{a,b,d}"],
              ["b", "{a,b,c,d,f}", "{a,b,d,e}", "{a,b,d}"],
              ["d", "{a,b,c,d,f}", "{a,b,d,e}", "{a,b,d}"],
              ["c", "{c,f}", "{a,b,c,d,e,f}", "{c,f} — poço"],
              ["f", "{c,f}", "{a,b,c,d,e,f}", "{c,f} — poço"],
            ],
            activeRow: 0,
          });
          G.legend(host, [
            { tone: 0, label: "CFC {e} — fonte" },
            { tone: 1, label: "CFC {a,b,d} — ciclo intermediário" },
            { tone: 2, label: "CFC {c,f} — poço" },
          ], { title: "Cores do desenho" });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha",
            html: "Γ⁻(v) <em>não</em> é o complemento de Γ⁺(v): os dois sempre contêm v, e um vértice pode faltar nos dois. E note que Γ⁺(a) não contém e — logo este dígrafo não é F-conexo, apesar de ter dois ciclos.",
          });
          if (typeof G.selfCheck === "function") {
            G.selfCheck(host, {
              pergunta: "Este dígrafo é S, SF ou F?",
              dica: "Procure um par incomparável; depois procure um par sem volta.",
              resposta:
                "<p>É <b>SF</b>, e não F. O argumento curto: contraia cada CFC num ponto e sobra a cadeia {e} → {a,b,d} → {c,f}. Quando os CFCs se enfileiram assim, em ordem total, todo par fica comparável — dentro de um CFC vale nos dois sentidos, entre CFCs vale no sentido da cadeia.</p>" +
                "<p>Mas c não alcança e (nenhum arco sai de {c,f}), então falta a alcançabilidade mútua exigida por F. Repare que “e alcança todo mundo” sozinho não provaria SF: faltaria justificar pares como {a,b}, que se resolvem pelo ciclo interno.</p>",
            });
          }
        }
      ),
      G.svgStep(
        "Base: de onde o resto é alcançável",
        "<p>Uma <span class='accent'>base</span> B não tem caminhos internos e todo vértice fora de B é alcançável a partir de algum vértice de B. Procure os CFCs sem arco de entrada: só {e} qualifica.</p>" +
          "<p>Como {e} tem um único vértice e Γ⁺(e)=V, a única base é {e} — uma <em>raiz</em>. Se houvesse dois CFCs fonte, a base teria um representante de cada.</p>" +
          G.ask(
            "Quantas bases <em>distintas</em> este dígrafo admite?",
            "<p>Uma só: <code>{e}</code>. A base pega exatamente um vértice de cada CFC fonte; aqui há um único CFC fonte e ele tem um único vértice, então não sobra escolha nenhuma.</p>" +
              "<p>Base de um elemento só tem nome: o dígrafo é <em>quase fortemente conexo</em>, e esse elemento é a raiz. Compare com a antibase, que já admite duas respostas, porque o CFC poço tem dois vértices.</p>",
            {
              tag: "Responda antes de avançar",
              hint: "<p>Não conte vértices sem arco de entrada: conte CFCs sem arco de entrada, e depois o tamanho de cada um.</p>",
            }
          ),
        VIEW,
        function (svg) {
          drawDigraph(svg, paint(examNodes, {
            component: EXAM_SCC,
            note: { e: "entrada 0" },
          }), examEdges, {
            active: ["e"],
            marked: ["a", "b", "d", "c", "f"],
          });
        }
      ),
      G.svgStep(
        "Antibase: para onde todos chegam",
        "<p>A <span class='accent'>antibase</span> é o dual via Γ⁻: sem caminhos internos, e todo vértice de fora alcança algum de A. O CFC poço é {c,f}; cada singleton {c} ou {f} é uma antibase (antirraiz).</p>" +
          "<p>Por que só um dos dois? Dois vértices do mesmo CFC nunca coexistem numa base ou antibase: haveria caminho entre eles, e a definição proíbe caminhos internos.</p>",
        VIEW,
        function (svg) {
          drawDigraph(svg, paint(examNodes, {
            component: EXAM_SCC,
            note: { c: "saída 0 p/ fora", f: "mesmo CFC" },
          }), examEdges, {
            active: ["c"],
            highlight: ["f"],
            marked: ["e", "a", "b", "d"],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Classifique o dígrafo na cadeia F ⊂ SF ⊂ S; depois leia os CFCs fonte e poço para base e antibase. Fechos incluem o próprio vértice.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html:
              "S = subjacente conexo; SF = para todo par, um alcança o outro; F = alcançabilidade mútua. " +
              "Base = representantes dos CFCs fonte; antibase = dos CFCs poço.",
          });
          EX.Content.table(host, {
            headers: ["Pergunta", "Teste", "Neste dígrafo"],
            rows: [
              ["É S?", "O não dirigido subjacente é conexo?", "sim"],
              ["É SF?", "Existe par incomparável?", "não existe ⇒ é SF"],
              ["É F?", "Todo par é mutuamente alcançável?", "c não alcança e ⇒ não é F"],
              ["Base?", "CFCs sem arco de entrada; um vértice de cada", "{e}"],
              ["Antibase?", "CFCs sem arco de saída; um vértice de cada", "{c} ou {f}"],
            ],
          });
          G.checklist(host, [
            { text: "S, SF e F foram testados nessa ordem — o mais fraco primeiro", cls: "ok" },
            { text: "para negar SF, foi exibido um par incomparável concreto", cls: "ok" },
            { text: "para negar F, foi exibido um par sem volta concreto", cls: "ok" },
            { text: "os CFCs saíram de Γ⁺(v) ∩ Γ⁻(v), e todo fecho contém o próprio v", cls: "ok" },
            { text: "base e antibase pegam um vértice por CFC fonte / poço, nunca dois do mesmo CFC", cls: "ok" },
            { text: "se a condensação vira uma cadeia, o dígrafo é SF", cls: "ok" },
          ], { title: "Antes de entregar, confira" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-conectividade-forte",
    num: "10",
    subject: "Grafos",
    section: "Caminhos e conectividade",
    title: "Conectividade forte, fechos, base e antibase",
    type: "conceitual",
    tags: ["s-conexo", "sf-conexo", "f-conexo", "fecho", "base", "antibase", "scc"],
    hubDesc: "Distingue S, SF e F; calcula Γ⁺/Γ⁻ e lê base e antibase nos SCCs fonte e poço.",
    statement:
      "Entenda quando um dígrafo é simplesmente, semifortemente ou fortemente conexo, e como fechos transitivos definem base e antibase.",
    provenance: {
      kind: "conceito",
      sourceId: "conectividade-dirigida",
      label: "Slides 09 — conectividade dirigida, fechos, base e antibase",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
