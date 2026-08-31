/*
 * gp-p1-22-01-q3 — Isomorfismo de G2 e G3.
 *
 * As duas figuras da prova foram relidas seta a seta (cada arco conferido nas
 * DUAS pontas: onde está a farpa da flecha e onde não está). O resultado:
 * G2 e G3 têm 14 arcos cada, o mesmo multiconjunto de pares (entrada, saída)
 * e dois pares antiparalelos cada — e existe UMA única bijeção φ que leva os
 * 14 arcos de G2 nos 14 arcos de G3. Logo são isomorfos.
 *
 * A leitura antiga registrava o arco de baixo como c → b; na figura as duas
 * farpas apontam PARA c (de h e de b), então o arco é b → c. Era esse único
 * arco que fabricava um vértice de entrada 3 em G2 e fazia o veredito parecer
 * "não isomorfos".
 *
 * A resolução vai de invariante em invariante: primeiro o que um isomorfismo
 * de dígrafos obriga a preservar, depois os invariantes baratos (que aqui
 * BATEM e por isso não refutam), e só então a construção forçada de φ.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  /*
   * Enquadramento mais alto que o do desenho antigo: G3 ganhou as quatro
   * cordas internas, e a corda 4 → 2 corre na horizontal logo abaixo do
   * vértice 3. Afastar 3 do par 2/4 é o que impede a pílula de anotação de
   * cair em cima da corda.
   */
  var VIEW = [760, 470];

  var G2_POS = [
    ["d", 90, 140], ["g", 280, 140], ["f", 460, 140], ["e", 650, 140],
    ["a", 90, 350], ["h", 280, 350], ["c", 460, 350], ["b", 650, 350],
  ];

  /* Os 14 arcos de G2, na ordem da lista do enunciado. */
  var G2_ARCS = [
    { from: "a", to: "d", id: "a-d" }, { from: "a", to: "h", id: "a-h" },
    { from: "b", to: "e", id: "b-e" }, { from: "b", to: "c", id: "b-c" },
    { from: "c", to: "f", id: "c-f" },
    { from: "d", to: "a", id: "d-a" }, { from: "d", to: "h", id: "d-h" },
    { from: "e", to: "b", id: "e-b" },
    { from: "f", to: "e", id: "f-e" }, { from: "f", to: "b", id: "f-b" },
    { from: "g", to: "d", id: "g-d" }, { from: "g", to: "f", id: "g-f" },
    { from: "h", to: "g", id: "h-g" }, { from: "h", to: "c", id: "h-c" },
  ];
  var ANTI2 = ["a-d", "d-a", "b-e", "e-b"];

  /* Os 14 arcos de G3, no octógono 1–8. */
  var G3_POS = [
    ["1", 110, 232], ["2", 190, 145], ["3", 380, 58], ["4", 570, 145],
    ["5", 650, 232], ["6", 570, 320], ["7", 380, 405], ["8", 190, 320],
  ];
  var G3_ARCS = [
    { from: "1", to: "6", id: "1-6" },
    { from: "2", to: "1", id: "2-1" }, { from: "2", to: "5", id: "2-5" },
    { from: "3", to: "2", id: "3-2" }, { from: "3", to: "4", id: "3-4" },
    { from: "4", to: "2", id: "4-2" }, { from: "4", to: "3", id: "4-3" },
    { from: "5", to: "4", id: "5-4" }, { from: "5", to: "6", id: "5-6" },
    { from: "6", to: "7", id: "6-7" }, { from: "6", to: "8", id: "6-8" },
    { from: "7", to: "8", id: "7-8" },
    { from: "8", to: "1", id: "8-1" }, { from: "8", to: "7", id: "8-7" },
  ];
  var ANTI3 = ["3-4", "4-3", "7-8", "8-7"];

  /* A única bijeção que preserva os 14 arcos (conferida par a par). */
  var PHI = { a: "3", b: "8", c: "1", d: "4", e: "7", f: "6", g: "5", h: "2" };
  var PHI_INV = {};
  for (var k in PHI) if (Object.prototype.hasOwnProperty.call(PHI, k)) PHI_INV[PHI[k]] = k;

  function degrees(arcs) {
    var deg = {};
    function slot(id) {
      if (!deg[id]) deg[id] = { entra: 0, sai: 0 };
      return deg[id];
    }
    arcs.forEach(function (e) {
      slot(e.from).sai += 1;
      slot(e.to).entra += 1;
    });
    return deg;
  }
  var G2_DEG = degrees(G2_ARCS);
  var G3_DEG = degrees(G3_ARCS);

  function par(deg, id) {
    var d = deg[id] || { entra: 0, sai: 0 };
    return "(" + d.entra + ", " + d.sai + ")";
  }

  function g2Nodes() {
    return G2_POS.map(function (n) {
      var d = G2_DEG[n[0]];
      return {
        id: n[0], x: n[1], y: n[2],
        title: "Vértice " + n[0] + " de G2 — grau de entrada " + d.entra +
          ", grau de saída " + d.sai,
      };
    });
  }

  function g2Edges() {
    return G2_ARCS.map(function (e) {
      var c = G.clone(e);
      c.title = ANTI2.indexOf(e.id) >= 0
        ? e.from + " → " + e.to + ": metade de um par antiparalelo (2-ciclo)"
        : e.from + " → " + e.to + ": arco simples, sem o arco de volta";
      return c;
    });
  }

  /*
   * Os quatro vértices que os pares antiparalelos JÁ fixam antes de qualquer
   * dedução: 3↔4 recebe {a, d} e 7↔8 recebe {b, e}. São os únicos que o modo
   * "phi-parcial" pode anotar — anotar 1, 2, 5 e 6 ali seria imprimir na tela
   * a resposta que o passo pede para deduzir.
   */
  var PHI_ANCORAS = { "3": true, "4": true, "7": true, "8": true };

  /*
   * modo: ""            — sem anotação
   *       "grau"        — anota (entrada, saída)
   *       "phi-parcial" — anota φ só nas quatro âncoras; o resto segue em grau
   *       "phi"         — anota a bijeção inteira (só depois de construída)
   */
  function g3Nodes(modo) {
    return G3_POS.map(function (n) {
      var d = G3_DEG[n[0]];
      var o = { id: n[0], x: n[1], y: n[2] };
      var ancora = modo === "phi-parcial" && !!PHI_ANCORAS[n[0]];
      var comPhi = modo === "phi" || ancora;
      if (comPhi) o.note = "= φ(" + PHI_INV[n[0]] + ")";
      else if (modo === "grau" || modo === "phi-parcial") o.note = "e:" + d.entra + " s:" + d.sai;
      o.title = ancora
        ? "Vértice " + n[0] + " de G3: imagem de " + PHI_INV[n[0]] +
          " já fixada pelo par antiparalelo, porque " + par(G3_DEG, n[0]) +
          " = " + par(G2_DEG, PHI_INV[n[0]])
        : modo === "phi"
          ? "Vértice " + n[0] + " de G3 = imagem de " + PHI_INV[n[0]] +
            ", e os pares batem: " + par(G3_DEG, n[0]) + " = " + par(G2_DEG, PHI_INV[n[0]])
          : "Vértice " + n[0] + " de G3 — grau de entrada " + d.entra +
            ", grau de saída " + d.sai;
      return o;
    });
  }

  /* Arestas de G3 rotuladas com o arco de G2 que cada uma realiza. */
  function g3Edges(comPhi) {
    return G3_ARCS.map(function (e) {
      var c = G.clone(e);
      var origem = PHI_INV[e.from] + " → " + PHI_INV[e.to];
      if (comPhi) c.kind = "tree";
      c.title = comPhi
        ? e.from + " → " + e.to + " realiza o arco " + origem + " de G2"
        : (ANTI3.indexOf(e.id) >= 0
          ? e.from + " → " + e.to + ": metade de um par antiparalelo (2-ciclo)"
          : e.from + " → " + e.to + ": arco simples, sem o arco de volta");
      return c;
    });
  }

  function build() {
    return [
      G.domStep(
        "O que um isomorfismo de dígrafos obriga a preservar",
        "<p>Um isomorfismo é uma bijeção <code>φ: V(G2) → V(G3)</code> tal que " +
        "<code>(u, v)</code> é arco de G2 <strong>se e só se</strong> " +
        "<code>(φ(u), φ(v))</code> é arco de G3. Tudo o que se calcula só a partir " +
        "da estrutura — e não dos nomes ou do desenho — é um <em>invariante</em>.</p>" +
        "<p>A assimetria prática decide a estratégia: para dizer " +
        "<strong>«não são isomorfos»</strong> basta <em>um</em> invariante diferente; para " +
        "dizer <strong>«são isomorfos»</strong> é preciso exibir a bijeção e conferir os " +
        "14 arcos, um a um. Invariante que <em>bate</em> nunca prova nada — só deixa de " +
        "refutar.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Invariante", "Serve para", "Custo"],
            rows: [
              [{ html: "<code>|V|</code> e <code>|A|</code>" },
                "descartar de imediato quando diferem", "trivial"],
              [{ html: "multiconjunto dos pares <code>(entrada, saída)</code>" },
                "refutar: um par sem correspondente já encerra", "baixo"],
              [{ html: "nº de pares antiparalelos (2-ciclos <code>u↔v</code>)" },
                "refutar: é visível no desenho", "baixo"],
              [{ html: "comprimentos dos ciclos dirigidos" },
                "refutar quando as listas de ciclos diferem", "médio"],
              [{ html: "a bijeção <code>φ</code> explícita" },
                "confirmar — é o único jeito", "alto"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Cuidado com o sentido das setas",
            html: "<p>Em dígrafo o grau se parte em dois, e a farpa da flecha é o único " +
              "sinal do sentido. Ler um arco ao contrário troca <code>(1, 2)</code> por " +
              "<code>(2, 1)</code> em <strong>dois</strong> vértices de uma vez — e é " +
              "exatamente assim que uma questão de isomorfismo se perde. Confira cada arco " +
              "nas duas pontas: onde a farpa está e onde ela não está.</p>",
          });
        }
      ),
      G.svgStep(
        "G2 relido arco a arco: 14 arcos",
        "<p>Layout 2×4 da prova: em cima <code>d g f e</code>, embaixo <code>a h c b</code>. " +
        "Cada seta do desenho corresponde a uma entrada da lista do enunciado — nada foi " +
        "acrescentado e nada foi invertido.</p>" +
        "<p>O arco que mais custa caro é o de baixo, entre <code>c</code> e <code>b</code>. " +
        "Na figura chegam <strong>duas</strong> farpas em <code>c</code> (uma vinda de " +
        "<code>h</code>, outra vinda de <code>b</code>) e <strong>nenhuma</strong> em " +
        "<code>b</code> desse lado: o arco é <code>b → c</code>. Passe o mouse por " +
        "<code>b</code> e por <code>c</code> para isolar a vizinhança e conferir.</p>",
        VIEW,
        function (svg) {
          /*
           * Sem anotação de grau aqui: neste layout 2×4 as arestas verticais
           * (a↔d, h→g, c→f, e↔b) passam exatamente por onde a pílula cairia.
           * Os pares (entrada, saída) de G2 vivem na tabela do passo seguinte.
           */
          G.draw(svg, { nodes: g2Nodes(), edges: g2Edges() }, {
            view: VIEW, directed: true,
          });
        }
      ),
      G.svgStep(
        "Primeiro invariante de G2: exatamente 2 pares antiparalelos",
        "<p>Um par antiparalelo é um ciclo dirigido de comprimento 2: as duas setas existem. " +
        "Em G2 só há dois — <code>a↔d</code> e <code>b↔e</code>, nas duas colunas das pontas. " +
        "Os outros 10 arcos são de mão única.</p>" +
        "<p>Esse número é invariante, e é também o <strong>gancho</strong> da construção de " +
        "<code>φ</code> mais adiante: um isomorfismo tem de levar par antiparalelo em par " +
        "antiparalelo, o que reduz brutalmente as bijeções candidatas.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: g2Nodes(), edges: g2Edges() }, {
            view: VIEW, directed: true,
            activeEdges: ANTI2,
            focus: true,
          });
        }
      ),
      G.domStep(
        "A sequência de graus dirigidos de G2",
        "<p>O invariante completo é o <strong>multiconjunto</strong> dos pares " +
        "<code>(entrada, saída)</code>. A ordem das linhas não importa; o que importa é " +
        "quantas vezes cada par aparece — aqui, dois <code>(1,2)</code>, dois " +
        "<code>(2,1)</code> e quatro <code>(2,2)</code>.</p>" +
        G.ask(
          "Confira a soma das duas colunas sem olhar a tabela. Quanto tem de dar, e por quê?",
          "<p><strong>14 em cada uma</strong>, porque cada arco é contado uma vez como saída " +
          "da origem e uma vez como entrada do destino: <code>∑ entrada = ∑ saída = |A|</code>. " +
          "É a versão dirigida do aperto de mãos e serve como conferência barata da leitura " +
          "da figura: se a soma não bater, algum arco foi lido ao contrário ou ficou de fora.</p>",
          { tag: "Confira antes de avançar", reveal: "Conferir",
            hint: "<p>Quantas vezes um mesmo arco aparece nas duas colunas somadas?</p>" }
        ),
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "entrada", "saída"],
            rows: G2_POS.map(function (n) {
              var d = G2_DEG[n[0]];
              return [n[0], String(d.entra), String(d.sai)];
            }).sort(function (x, y) { return x[0] < y[0] ? -1 : 1; }),
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Resumo do multiconjunto",
            html: "<p>entrada: <code>{1, 1, 2, 2, 2, 2, 2, 2}</code> · " +
              "saída: <code>{1, 1, 2, 2, 2, 2, 2, 2}</code> · " +
              "soma de cada um = 14 = |A|, como tem de ser.</p>" +
              "<p>Pares: <code>a</code> e <code>g</code> são <code>(1,2)</code>; " +
              "<code>c</code> e <code>e</code> são <code>(2,1)</code>; " +
              "<code>b, d, f, h</code> são <code>(2,2)</code>.</p>",
          });
        }
      ),
      G.svgStep(
        "G3 relido seta a seta: também 14 arcos",
        "<p>G3 é o mesmo octógono 1–8 da prova, agora com <strong>todas</strong> as setas " +
        "lidas — as do contorno e as quatro cordas internas (<code>4 → 2</code>, " +
        "<code>2 → 5</code>, <code>1 → 6</code>, <code>6 → 8</code>). O critério foi o mesmo " +
        "de G2: cada arco conferido nas duas pontas.</p>" +
        "<p>Uma leitura anterior desta figura tratava as cordas internas como " +
        "<strong>ambiguidade</strong> e deixava o veredito em aberto. Com a figura ampliada " +
        "elas se resolvem: são 14 arcos, e nenhum vértice tem grau de entrada 3.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: g3Nodes("grau"), edges: g3Edges(false) }, {
            view: VIEW, directed: true,
          });
        }
      ),
      G.svgStep(
        "Os invariantes baratos batem — e por isso não refutam",
        "<p><code>3↔4</code> e <code>7↔8</code> são os dois pares antiparalelos de G3, o mesmo " +
        "número de G2. E o multiconjunto de graus é idêntico: dois <code>(1,2)</code> " +
        "(<code>3</code> e <code>5</code>), dois <code>(2,1)</code> (<code>1</code> e " +
        "<code>7</code>) e quatro <code>(2,2)</code> (<code>2, 4, 6, 8</code>).</p>" +
        G.choice("Todos os invariantes baratos coincidem. O que se pode concluir daqui?", [
          { text: "Nada ainda: falta exibir <code>φ</code>", ok: true,
            why: "<p>Invariante igual é condição <strong>necessária</strong>, não suficiente. " +
              "Ele só serve para refutar; quando bate, apenas mantém a hipótese viva e diz " +
              "por onde a bijeção pode passar.</p>" },
          { text: "São isomorfos",
            why: "<p>Existem pares de dígrafos não isomorfos com o mesmo número de arcos e a " +
              "mesma sequência de graus dirigidos. Concluir aqui é o erro clássico da " +
              "questão — a justificativa cai mesmo quando o veredito acerta.</p>" },
          { text: "Não são isomorfos",
            why: "<p>Nenhum invariante diferiu, então não há nada para refutar. Este seria o " +
              "veredito se um dos dois tivesse um vértice de entrada 3 e o outro não — " +
              "exatamente o que a leitura antiga fabricava ao inverter <code>b → c</code> em " +
              "G2.</p>" },
        ], { tag: "Escolha e só então confira" }),
        VIEW,
        function (svg) {
          /*
           * Sem focus aqui: o passo compara os graus dos OITO vértices, e
           * escurecer 1, 2, 5 e 6 apagaria metade do argumento. Os pares
           * antiparalelos ficam em destaque só por activeEdges.
           */
          G.draw(svg, { nodes: g3Nodes("grau"), edges: g3Edges(false) }, {
            view: VIEW, directed: true,
            activeEdges: ANTI3,
            highlight: ["3", "4", "7", "8"],
          });
        }
      ),
      G.svgStep(
        "Construindo φ: os pares antiparalelos não deixam escolha",
        "<p>Um isomorfismo leva 2-ciclo em 2-ciclo, então <code>{a, d}</code> e " +
        "<code>{b, e}</code> têm de virar <code>{3, 4}</code> e <code>{7, 8}</code>, em alguma " +
        "ordem. Os graus decidem qual é qual: em G2, <code>a</code> é <code>(1,2)</code> e " +
        "<code>d</code> é <code>(2,2)</code>; no par <code>3↔4</code>, quem é <code>(1,2)</code> " +
        "é o <code>3</code>. Idem do outro lado: <code>e</code> é <code>(2,1)</code>, e no par " +
        "<code>7↔8</code> quem é <code>(2,1)</code> é o <code>7</code>.</p>" +
        "<p>Fixados <code>a → 3</code>, <code>d → 4</code>, <code>e → 7</code>, " +
        "<code>b → 8</code>, o resto cai por gravidade seguindo os arcos.</p>" +
        "<p>No desenho, só esses quatro trazem a etiqueta <code>φ</code>. Os outros quatro " +
        "continuam com o par <code>(entrada, saída)</code> — é com ele, e com as setas, que " +
        "a dedução continua.</p>" +
        G.ask(
          "Com <code>φ(a) = 3</code> e <code>φ(d) = 4</code> já fixos, quem é <code>φ(h)</code>?",
          "<p><code>φ(h) = 2</code>. Em G2, <code>a → d</code> e <code>a → h</code> são as duas " +
          "saídas de <code>a</code>; em G3, as duas saídas de <code>3</code> são <code>4</code> " +
          "e <code>2</code>. Como <code>d</code> já ficou com o <code>4</code>, sobra " +
          "<code>h → 2</code>. Daí <code>h → g</code> força <code>φ(g) = 5</code> e " +
          "<code>h → c</code> força <code>φ(c) = 1</code>; por fim <code>c → f</code> força " +
          "<code>φ(f) = 6</code>.</p>",
          { tag: "Deduza antes de abrir", reveal: "Conferir",
            hint: "<p>Liste as saídas de <code>a</code> em G2 e as saídas de <code>3</code> " +
              "em G3, e veja o que sobra depois de casar <code>d</code> com <code>4</code>.</p>" }
        ),
        VIEW,
        function (svg) {
          /*
           * "phi-parcial", e não "phi": a pergunta acima pede φ(h), φ(g), φ(c)
           * e φ(f). Desenhar a bijeção inteira aqui imprimiria as quatro
           * respostas na tela, ao lado da caixa que manda deduzi-las. A etiqueta
           * φ completa só entra no passo seguinte, quando já foi construída.
           */
          G.draw(svg, { nodes: g3Nodes("phi-parcial"), edges: g3Edges(false) }, {
            view: VIEW, directed: true,
            activeEdges: ANTI3,
            highlight: ["3", "4", "7", "8"],
          });
        }
      ),
      G.svgStep(
        "Conferindo os 14 arcos sob φ",
        "<p>Cada seta de G3 está rotulada, no tooltip, com o arco de G2 que ela realiza. " +
        "Percorrendo a lista de G2 na ordem: <code>a→d ⇒ 3→4</code>, <code>a→h ⇒ 3→2</code>, " +
        "<code>b→e ⇒ 8→7</code>, <code>b→c ⇒ 8→1</code>, <code>c→f ⇒ 1→6</code>, " +
        "<code>d→a ⇒ 4→3</code>, <code>d→h ⇒ 4→2</code>, <code>e→b ⇒ 7→8</code>, " +
        "<code>f→e ⇒ 6→7</code>, <code>f→b ⇒ 6→8</code>, <code>g→d ⇒ 5→4</code>, " +
        "<code>g→f ⇒ 5→6</code>, <code>h→g ⇒ 2→5</code>, <code>h→c ⇒ 2→1</code>.</p>" +
        "<p>São 14 imagens distintas dentro de um conjunto de 14 arcos: a aplicação nos arcos " +
        "é sobrejetora, logo bijetora. É isso que fecha o «se e só se» — não basta que todo " +
        "arco de G2 vire arco de G3; é preciso que sobre nada do outro lado.</p>" +
        G.changed([
          "a etiqueta <code>φ</code> saiu das 4 âncoras e passou aos <strong>8</strong> vértices",
          "as setas ganharam cor: cada uma já foi casada com um arco de G2",
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, { nodes: g3Nodes("phi"), edges: g3Edges(true) }, {
            view: VIEW, directed: true,
            marked: ["1", "2", "3", "4", "5", "6", "7", "8"],
          });
          G.svgLegend(svg, [
            { kind: "tree", label: "arco conferido sob φ" },
          ], { corner: "top-left" });
        }
      ),
      G.domStep(
        "Armadilhas de questão de isomorfismo",
        "<p>As três primeiras derrubam a justificativa mesmo quando o veredito acerta. " +
        "A quarta foi a que quase derrubou esta questão.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 1 — concluir isomorfismo de |V| e |A| iguais",
            html: "<p>Mesmo número de vértices e de arcos é condição <strong>necessária</strong>, " +
              "nunca suficiente. Existem dígrafos com 8 vértices e 14 arcos aos montes, e quase " +
              "nenhum par deles é isomorfo.</p>",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 2 — concluir isomorfismo de sequências de graus iguais",
            html: "<p>A sequência de graus também só <strong>refuta</strong>. Para confirmar é " +
              "preciso a bijeção <code>φ</code> e a verificação de que cada um dos 14 arcos " +
              "de G2 vira arco de G3 — e de que nenhum arco de G3 sobra sem pré-imagem.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro 3 — somar entrada com saída",
            html: "<p>Em dígrafo, <code>(1, 2)</code> e <code>(2, 1)</code> dão o mesmo grau " +
              "total 3 e são invariantes <strong>diferentes</strong>. Foi essa distinção que " +
              "decidiu <code>φ(a) = 3</code> em vez de <code>φ(a) = 4</code>.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro 4 — ler uma farpa de flecha errada",
            html: "<p>Inverter um único arco muda o par <code>(entrada, saída)</code> de dois " +
              "vértices e pode fabricar um invariante falso — foi o que aconteceu ao ler " +
              "<code>c → b</code> no lugar de <code>b → c</code>, o que criava um vértice de " +
              "entrada 3 em G2 e apontava para «não isomorfos». Confira cada arco nas duas " +
              "pontas e valide com <code>∑ entrada = ∑ saída = |A|</code> antes de comparar " +
              "qualquer coisa.</p>",
          });
        }
      ),
      G.domStep(
        "Resposta final e checklist",
        "<p><strong>Sim, G2 e G3 são isomorfos</strong>, e a justificativa é a bijeção abaixo " +
        "com os 14 arcos conferidos. Ela é, aliás, a <em>única</em>: os dois pares " +
        "antiparalelos e os graus dirigidos não deixam nenhuma outra escolha.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "<pre class='formula'>φ:  a→3   b→8   c→1   d→4   e→7   f→6   g→5   h→2</pre>" +
              "<p>Sob <code>φ</code>, os 14 arcos de G2 viram exatamente os 14 arcos de G3, e " +
              "os pares antiparalelos <code>a↔d</code> e <code>b↔e</code> viram " +
              "<code>3↔4</code> e <code>8↔7</code>. Como a correspondência de arcos é " +
              "bijetora, vale o «se e só se» — os dígrafos são isomorfos.</p>",
          });
          EX.Content.table(host, {
            headers: ["v de G2", "(entrada, saída)", "φ(v) em G3", "(entrada, saída)"],
            rows: ["a", "b", "c", "d", "e", "f", "g", "h"].map(function (v) {
              return [v, par(G2_DEG, v), PHI[v], par(G3_DEG, PHI[v])];
            }),
          });
          G.checklist(host, [
            { text: "conferi cada arco nas DUAS pontas antes de listar", cls: "ok" },
            { text: "∑ entrada = ∑ saída = |A| = 14 nos dois dígrafos", cls: "ok" },
            { text: "2 pares antiparalelos de cada lado, e φ leva par em par", cls: "ok" },
            { text: "multiconjunto (entrada, saída) idêntico: 2×(1,2), 2×(2,1), 4×(2,2)", cls: "ok" },
            { text: "os 14 arcos de G2 conferidos um a um, sem sobrar arco em G3", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Toda questão de isomorfismo se resolve na mesma ordem, do mais barato ao " +
              "mais caro:</p>" +
              "<pre class='formula'>|V| → |A| → multiconjunto (entrada, saída) → 2-ciclos\n→ ciclos maiores → bijeção φ explícita</pre>" +
              "<p>Pare no primeiro invariante que diferir e escreva-o como justificativa. Se " +
              "todos baterem, o único fecho válido é exibir <code>φ</code> e verificar os arcos " +
              "— e a construção não é tentativa e erro: use os invariantes <em>raros</em> " +
              "(aqui, os 2-ciclos e os pares de grau que aparecem só duas vezes) como âncoras " +
              "e deixe o resto ser forçado pelos arcos.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-01-q3",
    num: "3",
    subject: "Grafos",
    section: "Prova 1 · 2022/1",
    title: "Isomorfismo de G2 e G3",
    type: "computacional",
    tags: ["gr-isomorphism", "gr-digraph"],
    hubDesc: "Comparar dois dígrafos por graus dirigidos e fechar com a bijeção explícita.",
    statement:
      "<p>Determine se os seguintes grafos são ou não isomorfos, justificando sua resposta.</p>" +
      "<p><strong>G2</strong> (layout 2×4 — em cima <code>d g f e</code>, embaixo " +
      "<code>a h c b</code>; 14 arcos):</p>" +
      "<pre class='formula'>a → d, h\nb → e, c\nc → f\nd → a, h\ne → b\nf → e, b\ng → d, f\nh → g, c</pre>" +
      "<p>Pares antiparalelos de G2: <code>a↔d</code> e <code>b↔e</code>.</p>" +
      "<p><strong>G3</strong> (octógono <code>1 2 3 4 5 6 7 8</code> no sentido horário a partir " +
      "da esquerda; 14 arcos):</p>" +
      "<pre class='formula'>1 → 6\n2 → 1, 5\n3 → 2, 4\n4 → 2, 3\n5 → 4, 6\n6 → 7, 8\n7 → 8\n8 → 1, 7</pre>" +
      "<p>Pares antiparalelos de G3: <code>3↔4</code> e <code>7↔8</code>. As duas listas saem da " +
      "releitura das figuras da prova, arco a arco e conferido nas duas pontas.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-01-q3",
      label: "1ª avaliação 2022/1 · Q3",
      exam: "p1-22-01",
      item: "q3",
    },
    answers: {
      isomorfos: true,
      phi: PHI,
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
