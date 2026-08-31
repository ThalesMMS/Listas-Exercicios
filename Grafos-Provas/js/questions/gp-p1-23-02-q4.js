/*
 * gp-p1-23-02-q4 — Qual não é isomorfo (rótulos 1–5). O isolado é G3, não G1.
 *
 * Cada par isomorfo é desenhado com a MESMA forma nas duas linhas: o que muda
 * é só o rótulo em cada posição, então a bijeção fica visível sem prosa. As
 * coordenadas das cinco posições são as mesmas nos dois passos de comparação.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 400];
  var R = 20;
  var COL = [100, 240, 380, 520, 660];
  var ROW_TOP = 110;
  var ROW_BOTTOM = 290;

  /* Cadeia de 5 posições com arestas duplas nas posições indicadas por `dbl`
   * (índice do par: 0 = p1p2, 1 = p2p3, 2 = p3p4, 3 = p4p5). */
  function chainNodes(prefix, labels, y, notes) {
    return labels.map(function (lab, i) {
      var n = {
        id: prefix + i,
        label: String(lab),
        x: COL[i],
        y: y,
        title: "vértice " + lab + " na posição " + (i + 1) + " da cadeia",
      };
      if (notes && notes[i]) n.note = notes[i];
      return n;
    });
  }

  function chainEdges(prefix, dbl) {
    var out = [];
    for (var i = 0; i < 4; i++) {
      var isDouble = dbl.indexOf(i) >= 0;
      out.push({
        from: prefix + i, to: prefix + (i + 1), id: prefix + "e" + i + "a",
        title: isDouble ? "par repetido na lista ⇒ duas arestas paralelas" : "aresta simples",
      });
      if (isDouble) {
        out.push({
          from: prefix + i, to: prefix + (i + 1), id: prefix + "e" + i + "b",
          title: "segunda cópia do mesmo par",
        });
      }
    }
    return out;
  }

  /* G3: a "casa" — quadrado 2–4–5–3 com o telhado 1 sobre a aresta 2—3. */
  var HOUSE = {
    nodes: [
      { id: "h1", label: "1", x: 420, y: 70, note: "grau 2", title: "telhado: liga 2 e 3" },
      { id: "h2", label: "2", x: 340, y: 190, note: "grau 3", title: "canto do quadrado com aresta para o telhado" },
      { id: "h3", label: "3", x: 500, y: 190, note: "grau 3", title: "canto do quadrado com aresta para o telhado" },
      { id: "h4", label: "4", x: 340, y: 320, note: "grau 2", title: "base do quadrado" },
      { id: "h5", label: "5", x: 500, y: 320, note: "grau 2", title: "base do quadrado" },
    ],
    edges: [
      { from: "h1", to: "h2", id: "h12", title: "{1,2}" },
      { from: "h1", to: "h3", id: "h13", title: "{1,3}" },
      { from: "h2", to: "h3", id: "h23", title: "{2,3} — a única corda" },
      { from: "h2", to: "h4", id: "h24", title: "{2,4}" },
      { from: "h4", to: "h5", id: "h45", title: "{4,5}" },
      { from: "h3", to: "h5", id: "h35", title: "{3,5}" },
    ],
  };

  function caption(svg, x, y, text) {
    svg.label(x, y, text, { size: 16, mono: false, weight: 700, color: "var(--ink)" });
  }

  function build() {
    return [
      G.domStep(
        "Ler as cinco listas ao pé da letra: par repetido é aresta paralela",
        "<p>As listas são multiconjuntos: quando o mesmo par aparece duas vezes, são duas arestas " +
        "paralelas, não uma. Antes de desenhar qualquer coisa, vale extrair dois invariantes baratos — " +
        "a sequência de graus (cada aresta paralela conta de novo) e quantos pares aparecem repetidos.</p>" +
        "<p>Invariante é sempre uma faca de um gume só: valores diferentes <strong>provam</strong> que não " +
        "há isomorfismo; valores iguais não provam nada, apenas mantêm os candidatos na disputa.</p>" +
        G.choice(
          "Com as duas colunas de invariantes ao lado, qual alternativa fica <strong>sozinha</strong>?",
          [
            { text: "<strong>(c) G3</strong>", ok: true,
              why: "<p>É a única linha com <code>0</code> pares repetidos. Multiplicidade de aresta é " +
                "invariante por isomorfismo, então um grafo simples nunca é isomorfo a um multigrafo — " +
                "mesmo com a sequência de graus idêntica à de G2 e G5.</p>" },
            { text: "<strong>(a) G1</strong>",
              why: "<p>Foi a resposta da edição 2023/1 desta mesma questão, e é o que sai de olhar só o " +
                "grau: 3,3,3,2,1 destoa do 3,3,2,2,2 das outras três linhas. Só que destoar não é ficar " +
                "sozinho — G4 tem exatamente os mesmos invariantes de G1, e o passo 3 exibe a bijeção.</p>" },
            { text: "<strong>(b) G2</strong>",
              why: "<p>G2 divide invariantes com G3 <em>e</em> com G5. Empatar com dois candidatos é motivo " +
                "para investigar, não para acusar: contra G3 o desempate é a multiplicidade, e contra G5 " +
                "não há desempate nenhum — eles são isomorfos.</p>" },
          ],
          { tag: "Escolha e só então confira" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Item", "Arestas", "Pares repetidos", "Graus (ordem decrescente)"],
            rows: [
              ["(a) G1", "{1,2} {2,3}² {3,4} {4,5}²", "2", "3,3,3,2,1"],
              ["(b) G2", "{1,3}² {2,3} {2,5} {4,5}²", "2", "3,3,2,2,2"],
              ["(c) G3", "{1,2} {1,3} {2,3} {2,4} {3,5} {4,5}", "0", "3,3,2,2,2"],
              ["(d) G4", "{1,2}² {2,3} {3,4}² {4,5}", "2", "3,3,3,2,1"],
              ["(e) G5", "{1,3}² {2,3} {2,4} {4,5}²", "2", "3,3,2,2,2"],
            ],
          });
        }
      ),
      G.domStep(
        "O grau sozinho empata três candidatos",
        "<p>A sequência 3,3,2,2,2 aparece em G2, G3 e G5: quem parar no grau não separa nada e responde " +
        "no chute. O segundo invariante desempata na hora — <strong>G3 é o único simples</strong>, os " +
        "outros quatro têm exatamente dois pares paralelos.</p>" +
        "<p>Ser simples é invariante por isomorfismo (a bijeção preserva multiplicidade de aresta), então " +
        "G3 já não pode ser isomorfo a nenhum dos outros. Falta só confirmar que os quatro restantes se " +
        "emparelham de fato — senão a resposta poderia ser outra.</p>" +
        G.ask(
          "Contar <em>componentes</em> costuma ser o invariante mais barato de todos. Ele ajudaria aqui?",
          "<p>Não: os cinco são conexos, então a contagem devolve 1 para todo mundo e não separa nada. " +
          "É o lembrete de que invariante barato só vale quando <em>distingue</em>; escolher o invariante " +
          "certo faz parte da resposta. Aqui quem trabalha é a contagem de pares repetidos.</p>",
          { tag: "Vale a pena?", reveal: "Conferir",
            hint: "<p>Percorra cada lista e veja se dá para andar de 1 até 5 pelas arestas.</p>" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Classe (graus + paralelas)", "Membros"],
            rows: [
              ["3,3,3,2,1 · 2 paralelas", "G1, G4"],
              ["3,3,2,2,2 · 2 paralelas", "G2, G5"],
              ["3,3,2,2,2 · nenhuma paralela", "só G3"],
            ],
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha: parar na sequência de graus",
            html:
              "<p>G3 tem a mesma sequência de G2 e G5. Se o critério for só o grau, o candidato natural " +
              "vira G1 — que é justamente a resposta da edição 2023/1 desta mesma questão. Aqui as " +
              "alternativas foram reembaralhadas.</p>",
          });
        }
      ),
      G.svgStep(
        "G1 ≅ G4 pela reflexão φ(v) = 6 − v",
        "<p>As duas listas descrevem a mesma cadeia de cinco vértices com duplas alternadas; a diferença é " +
        "só de que ponta começa a contagem. Em G1 o padrão ao longo da cadeia é simples–dupla–simples–dupla; " +
        "em G4, dupla–simples–dupla–simples.</p>" +
        "<p>Ler a cadeia de trás para frente é exatamente a bijeção φ(v) = 6 − v: 1↔5, 2↔4, 3↔3. Ela leva " +
        "{1,2} em {4,5}, o par duplo {2,3}² em {3,4}², {3,4} em {2,3} e {4,5}² em {1,2}² — as seis arestas " +
        "de G1 nas seis de G4, com multiplicidade.</p>" +
        G.ask(
          "Exibir a bijeção não basta na prova: é preciso conferi-la. Aplique φ(v) = 6 − v à aresta " +
          "<code>{2,3}</code> de G1 — e diga por que a conferência tem de incluir a <em>multiplicidade</em>.",
          "<p>φ({2,3}) = {4,3} = {3,4}, que em G4 também aparece duas vezes — casa. Se a conferência " +
          "ignorasse multiplicidade, uma bijeção poderia levar uma aresta dupla numa simples e ainda assim " +
          "“fechar”: em multigrafo o isomorfismo tem de preservar <em>quantas</em> arestas ligam cada par, " +
          "não só quais pares existem.</p>",
          { tag: "Confira você", reveal: "Conferir" }
        ),
        VIEW,
        function (svg) {
          var notes = ["φ→5", "φ→4", "φ→3", "φ→2", "φ→1"];
          G.draw(svg, {
            nodes: chainNodes("u", [1, 2, 3, 4, 5], ROW_TOP, notes)
              .concat(chainNodes("v", [1, 2, 3, 4, 5], ROW_BOTTOM)),
            edges: chainEdges("u", [1, 3]).concat(chainEdges("v", [0, 2])),
          }, { view: VIEW, nodeRadius: R, highlight: ["u0", "u1", "u2", "u3", "u4"] });
          caption(svg, 48, ROW_TOP, "G1");
          caption(svg, 48, ROW_BOTTOM, "G4");
        }
      ),
      G.svgStep(
        "G2 ≅ G5 pela transposição 4 ↔ 5",
        "<p>Desenhados na mesma ordem de cadeia — dupla, simples, simples, dupla — os dois viram a mesma " +
        "figura. Percorrendo as posições, G2 traz os rótulos 1, 3, 2, 5, 4 e G5 traz 1, 3, 2, 4, 5.</p>" +
        "<p>Só as duas últimas posições trocam de nome, então a bijeção é a transposição que fixa 1, 2 e 3 " +
        "e troca 4 com 5. Ela leva {2,5} em {2,4} e {4,5}² nele mesmo — e o resto já coincidia.</p>",
        VIEW,
        function (svg) {
          var notes = [null, null, null, "φ→4", "φ→5"];
          G.draw(svg, {
            nodes: chainNodes("p", [1, 3, 2, 5, 4], ROW_TOP, notes)
              .concat(chainNodes("q", [1, 3, 2, 4, 5], ROW_BOTTOM)),
            edges: chainEdges("p", [0, 3]).concat(chainEdges("q", [0, 3])),
          }, { view: VIEW, nodeRadius: R, highlight: ["p3", "p4", "q3", "q4"] });
          caption(svg, 48, ROW_TOP, "G2");
          caption(svg, 48, ROW_BOTTOM, "G5");
        }
      ),
      G.svgStep(
        "G3 é a casa: seis pares distintos, nenhuma paralela",
        "<p>As seis arestas de G3 são seis pares diferentes. Reordenando, saem o quadrado 2—4—5—3 e o " +
        "telhado 1 apoiado na corda 2—3: o clássico grafo da casa, com 5 vértices, 6 arestas e um ciclo " +
        "de comprimento 5 mais uma corda.</p>" +
        "<p>Os graus 3,3,2,2,2 batem com G2 e G5, mas ali dois desses graus vêm de arestas repetidas entre " +
        "o mesmo par. Aqui todo grau vem de um vizinho distinto — e é isso que nenhum isomorfismo " +
        "consegue reproduzir.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, HOUSE, {
            view: VIEW, nodeRadius: R,
            marked: ["h1", "h2", "h3", "h4", "h5"],
            activeEdges: ["h23"],
          });
          caption(svg, 48, ROW_TOP, "G3");
        }
      ),
      G.domStep(
        "Resposta final e como reconhecer na prova",
        "<p>Dois isomorfismos exibidos, um invariante que sobra: a alternativa (c) fica sozinha.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<p><strong>(c) G3</strong> não é isomorfo a nenhum dos demais: é o único grafo simples " +
              "da lista, enquanto G1 ≅ G4 e G2 ≅ G5.</p>",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como reconhecer na prova",
            html:
              "<p>Questão de “qual não é isomorfo” quase nunca se resolve desenhando os cinco. Calcule a " +
              "sequência de graus, conte pares repetidos e conte componentes; o intruso costuma cair " +
              "sozinho já no segundo invariante. Só então desenhe os que empataram, para exibir a bijeção.</p>",
          });
          G.checklist(host, [
            { text: "os cinco têm 5 vértices e 6 arestas: o tamanho não separa ninguém", cls: "ok" },
            { text: "sequência de graus calculada contando aresta paralela duas vezes", cls: "ok" },
            { text: "o desempate veio da multiplicidade, não do grau: G3 é o único simples", cls: "ok" },
            { text: "as duas classes restantes foram fechadas por bijeção explícita, não por “parecem iguais”", cls: "ok" },
            { text: "G1 ≅ G4 por φ(v) = 6 − v · G2 ≅ G5 pela transposição 4 ↔ 5", cls: "ok" },
            { text: "resposta é (c) G3 — e não o G1 da edição 2023/1", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-23-02-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 1 · 2023/2",
    title: "Qual grafo não é isomorfo (rótulos 1–5)",
    type: "computacional",
    tags: ["gr-isomorphism", "gr-multigraph"],
    hubDesc: "Variante com rótulos 1–5: o isolado é G3 (casa simples).",
    statement:
      "<p>Indique qual <strong>não é isomorfo</strong> a nenhum dos demais:</p>" +
      "<ol type='a'>" +
      "<li>G1 = ({1,2,3,4,5}, {{1,2},{2,3},{2,3},{3,4},{4,5},{4,5}})</li>" +
      "<li>G2 = ({1,2,3,4,5}, {{4,5},{1,3},{1,3},{2,3},{2,5},{4,5}})</li>" +
      "<li>G3 = ({1,2,3,4,5}, {{1,3},{2,4},{1,2},{2,3},{3,5},{4,5}})</li>" +
      "<li>G4 = ({1,2,3,4,5}, {{1,2},{1,2},{2,3},{3,4},{3,4},{4,5}})</li>" +
      "<li>G5 = ({1,2,3,4,5}, {{4,5},{1,3},{1,3},{2,3},{2,4},{4,5}})</li>" +
      "</ol>" +
      "<p>Pares repetidos são multiarestas (leitura literal).</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-23-02-q4",
      label: "1ª avaliação 2023/2 · Q4",
      exam: "p1-23-02",
      item: "q4",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
