/*
 * gr-modelagem.js — Fundamentos: modelagem e aplicações.
 * Fonte lógica: modelos-baseados-em-grafos (slides 00). ID estável.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var roads = {
    nodes: [
      { id: "BH", x: 160, y: 210, title: "Belo Horizonte — um vértice porque é um lugar onde se para" },
      { id: "SP", x: 380, y: 110, title: "São Paulo — vértice; a posição no desenho é livre" },
      { id: "RJ", x: 600, y: 210, title: "Rio de Janeiro — vértice de destino neste exemplo" },
      { id: "VT", x: 380, y: 320, title: "Vitória — vértice intermediário da rota alternativa" },
    ],
    edges: [
      { from: "BH", to: "SP", label: "rodovia", title: "existe ligação direta BH–SP: vira a aresta {BH,SP}" },
      { from: "SP", to: "RJ", label: "rodovia", title: "ligação direta SP–RJ" },
      { from: "BH", to: "VT", label: "rodovia", title: "ligação direta BH–VT" },
      { from: "VT", to: "RJ", label: "rodovia", title: "ligação direta VT–RJ" },
    ],
  };

  /*
   * Königsberg como Euler modelou: B é a ilha (Kneiphof), A e C são as duas
   * margens e D é a língua de terra a leste. As sete pontes dão graus
   * 3, 5, 3, 3 — os QUATRO ímpares, que é exatamente o que torna o passeio
   * impossível. Qualquer configuração com só dois ímpares admitiria trilha
   * aberta e destruiria o exemplo.
   */
  var konigsberg = {
    nodes: [
      { id: "A", x: 380, y: 90, title: "margem A — 3 pontes incidentes: grau ímpar" },
      { id: "B", x: 380, y: 210, title: "ilha B — 5 pontes incidentes: grau ímpar" },
      { id: "C", x: 200, y: 330, title: "margem C — 3 pontes incidentes: grau ímpar" },
      { id: "D", x: 560, y: 330, title: "região D, a leste — 3 pontes incidentes: grau ímpar" },
    ],
    edges: [
      { from: "A", to: "B", id: "p1", title: "ponte 1 entre a margem A e a ilha B" },
      { from: "A", to: "B", id: "p2", title: "ponte 2 entre A e B: aresta paralela, não é repetição do desenho" },
      { from: "B", to: "C", id: "p3", title: "ponte 3 entre a ilha B e a margem C" },
      { from: "B", to: "C", id: "p4", title: "ponte 4 entre B e C: segunda travessia possível pelo mesmo par" },
      { from: "A", to: "D", id: "p5", title: "ponte 5 entre a margem A e a região D" },
      { from: "C", to: "D", id: "p6", title: "ponte 6 entre a margem C e a região D" },
      { from: "B", to: "D", id: "p7", title: "ponte 7 entre a ilha B e a região D" },
    ],
  };

  var utilities = {
    nodes: [
      { id: "H1", x: 160, y: 110, color: 0, title: "casa 1 — liga-se aos três serviços, a nenhuma outra casa" },
      { id: "H2", x: 160, y: 210, color: 0, title: "casa 2" },
      { id: "H3", x: 160, y: 310, color: 0, title: "casa 3" },
      { id: "S1", x: 600, y: 110, color: 1, title: "serviço (água) — liga-se às três casas" },
      { id: "S2", x: 600, y: 210, color: 1, title: "serviço (luz)" },
      { id: "S3", x: 600, y: 310, color: 1, title: "serviço (esgoto)" },
    ],
    edges: [
      { from: "H1", to: "S1" }, { from: "H1", to: "S2" }, { from: "H1", to: "S3" },
      { from: "H2", to: "S1" }, { from: "H2", to: "S2" }, { from: "H2", to: "S3" },
      { from: "H3", to: "S1" }, { from: "H3", to: "S2" }, { from: "H3", to: "S3" },
    ],
  };

  function caption(svg, text) {
    svg.label(380, 32, text, { size: 14, color: "var(--ink)" });
  }

  function build() {
    return [
      G.svgStep(
        "Primeira decisão: quem é vértice",
        "<p>Modelar começa perguntando <span class='accent'>o que o problema visita</span>. " +
          "Numa malha rodoviária, quem se visita são as cidades — elas viram V. " +
          "Repare que ainda não há nenhuma aresta: sem a segunda decisão, o modelo não diz nada.</p>",
        VIEW,
        function (svg) {
          caption(svg, "V = {BH, SP, RJ, VT}   —   as relações ainda não foram escolhidas");
          G.draw(svg, roads, { view: VIEW, shown: 0, highlight: ["BH", "SP", "RJ", "VT"] });
        }
      ),
      G.svgStep(
        "Segunda decisão: quem é aresta",
        "<p>Agora a <span class='accent'>relação</span>: existe rodovia direta entre as duas cidades? " +
          "Cada “sim” vira uma aresta. O mapa deixa de ser geografia (distâncias, curvas, escala) " +
          "e passa a ser um grafo: sobra exatamente a informação de que a pergunta precisa.</p>",
        VIEW,
        function (svg) {
          caption(svg, "E = {BH–SP, SP–RJ, BH–VT, VT–RJ}   —   n = 4, m = 4");
          G.draw(svg, roads, { view: VIEW, active: ["BH"], highlight: ["SP", "VT"] });
        }
      ),
      G.svgStep(
        "A pergunta muda de domínio",
        "<p>Traduzido o modelo, “ir de BH a RJ” vira um problema de <span class='accent'>caminho</span> no grafo. " +
          "O caminho aceso é BH–VT–RJ; SP escureceu porque não participa desta resposta. " +
          "Os métodos da disciplina passam a valer porque o domínio original já foi traduzido.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, roads, {
            view: VIEW,
            focus: true,
            marked: ["BH", "VT", "RJ"],
            activeEdges: [["BH", "VT"], ["VT", "RJ"]],
          });
        }
      ),
      G.svgStep(
        "Direção é uma decisão de modelo",
        "<p>Se a rodovia for mão única, a relação deixa de ser simétrica e o mesmo conjunto de cidades vira um " +
          "<span class='accent'>dígrafo</span>: o arco (BH,SP) existe e (SP,BH) não. " +
          "Escolher errado aqui muda a resposta, não o desenho: um caminho pode existir num sentido e não no outro.</p>" +
          G.ask(
            "Orientando as quatro rodovias como as setas mostram, ainda dá para ir de <b>RJ</b> a <b>BH</b>?",
            "<p><b>Não.</b> Nenhum arco sai de RJ: os quatro apontam BH→SP, SP→RJ, BH→VT e VT→RJ. " +
              "No grafo não dirigido do passo anterior a viagem existia nos dois sentidos; " +
              "trocar a hipótese de simetria trocou a resposta sem mexer em um só vértice.</p>",
            {
              tag: "Preveja",
              hint: "<p>Olhe só as setas que <em>saem</em> de RJ.</p>",
              reveal: "Conferir",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, roads, {
            view: VIEW,
            directed: true,
            focus: true,
            active: ["SP"],
            highlight: ["BH"],
            activeEdges: [["BH", "SP"]],
          });
        }
      ),
      G.svgStep(
        "Exemplo: pontes de Königsberg",
        "<p>Euler (1736) modelou massas de terra como vértices e pontes como arestas — " +
          "a largura do rio e o comprimento das pontes não entram no modelo. " +
          "Sete pontes ligam quatro regiões (B é a ilha; A e C, as margens; D, a leste), " +
          "e a pergunta “percorrer cada ponte exatamente uma vez” " +
          "vira uma pergunta sobre <span class='accent'>graus</span>: quem entra numa região por uma ponte " +
          "precisa sair por outra, então as pontes de toda região intermediária são gastas <em>aos pares</em>.</p>" +
          G.choice(
            "Conte os graus no desenho. Quantas regiões têm grau ímpar — e o que isso decide?",
            [
              {
                text: "As <b>quatro</b> (3, 5, 3, 3) — e por isso o passeio pedido não existe",
                ok: true,
                why:
                  "<p>Só a região de partida e a de chegada podem ficar com grau ímpar; toda região do meio " +
                  "gasta suas pontes aos pares. Com quatro ímpares não há nem circuito (0 ímpares) " +
                  "nem trilha aberta (2 ímpares). Confira a soma: 3 + 5 + 3 + 3 = 14 = 2 · 7 ✓.</p>",
              },
              {
                text: "<b>Duas</b> — dá para fazer começando numa e terminando na outra",
                why:
                  "<p>Essa é a conta de um grafo com exatamente dois ímpares, onde a trilha aberta existiria. " +
                  "Não é o caso: aqui A = 3, B = 5, C = 3 e D = 3, todos ímpares.</p>",
              },
              {
                text: "<b>Nenhuma</b> — a soma dos graus é 14, que é par",
                why:
                  "<p>A soma é <em>sempre</em> par (lema do aperto de mãos: ∑ deg = 2m) e não diz nada sobre " +
                  "cada grau isoladamente. Paridade da soma ≠ paridade de cada parcela.</p>",
              },
            ],
            { tag: "Conte antes de ler" }
          ),
        VIEW,
        function (svg) {
          caption(svg, "4 regiões · 7 pontes · duas travessias A–B e duas B–C");
          G.draw(svg, konigsberg, {
            view: VIEW,
            active: ["B"],
            highlight: ["A", "C", "D"],
          });
        }
      ),
      G.svgStep(
        "Duas pontes no mesmo par são duas arestas",
        "<p>A–B tem duas pontes: são arestas <span class='accent'>paralelas</span>, e o modelo tem de guardar as duas — " +
          "cada uma precisa ser atravessada. Colapsá-las numa só aresta responderia a outra pergunta " +
          "(“dá para ir de A a B?”), não à de Euler.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, konigsberg, {
            view: VIEW,
            focus: true,
            active: ["A", "B"],
            activeEdges: ["p1", "p2"],
          });
        }
      ),
      G.domStep(
        "Armadilha: modelar o objeto visível",
        "<p>A tentação é transformar em vértice aquilo que salta aos olhos — a ponte, o cabo, o voo. " +
          "O critério não é o que é visível: é <em>o que a pergunta relaciona</em>.</p>" +
          G.choice(
            "Enunciado novo: “percorrer todas as ruas de um bairro sem repetir nenhuma”. Quem vira vértice?",
            [
              {
                text: "Os <b>cruzamentos</b>",
                ok: true,
                why:
                  "<p>A pergunta manda percorrer todas as <em>ruas</em>, então rua é o que se atravessa (aresta) " +
                  "e cruzamento é o que se visita (vértice). É Königsberg outra vez, e a pergunta vira euleriana.</p>",
              },
              {
                text: "As <b>ruas</b>",
                why:
                  "<p>É a troca clássica de V com E. Com rua como vértice o enunciado viraria “passar por cada rua " +
                  "como parada”, que é uma pergunta hamiltoniana — outro problema, e bem mais difícil.</p>",
              },
              {
                text: "Os <b>quarteirões</b>",
                why:
                  "<p>Quarteirão é área: não é nem o que se visita nem o que se atravessa aqui. " +
                  "Ele só apareceria num modelo de faces/mapa, que responde a outra família de perguntas.</p>",
              },
            ],
            { tag: "Regra de bolso: vértice = o que se visita" }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["escolha", "V", "E", "a que pergunta responde"],
            rows: [
              ["correta", "regiões", "pontes", "percorrer cada ponte uma vez"],
              [{ html: "<span class='no'>trocada</span>" }, "pontes", "vizinhança entre pontes", "outra pergunta: visitar cada ponte como parada"],
            ],
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro comum em prova",
            html:
              "Trocar V e E entre si. Regra de bolso: <b>vértice = o que se visita</b>, " +
              "<b>aresta = o que se atravessa</b>. Se a pergunta fala em “percorrer todas as X”, " +
              "então X é aresta.",
          });
        }
      ),
      G.svgStep(
        "Casas e serviços: só arestas relevantes",
        "<p>Três casas e três serviços (água, luz, esgoto). Há vértices nas duas classes, mas arestas " +
          "<span class='accent'>somente</span> casa–serviço: não existe tubo entre duas casas nem entre dois serviços. " +
          "Decidir o que <em>não</em> se liga é tão modelagem quanto decidir o que se liga.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, utilities, {
            view: VIEW,
            focus: true,
            active: ["H1"],
            highlight: ["S1", "S2", "S3"],
            activeEdges: [["H1", "S1"], ["H1", "S2"], ["H1", "S3"]],
          });
        }
      ),
      G.svgStep(
        "O modelo inteiro é K₃,₃",
        "<p>Repetindo a regra para as três casas, todo par casa–serviço existe e nenhum par interno existe: " +
          "o modelo é o bipartido completo <code>K<sub>3,3</sub></code>, com m = 3·3 = 9. " +
          "Nomear o modelo já entrega teoremas prontos — este é o grafo que a planaridade usa como obstrução.</p>",
        VIEW,
        function (svg) {
          caption(svg, "K₃,₃ · n = 6 · m = 9 · nenhuma aresta dentro de um lado");
          G.draw(svg, utilities, {
            view: VIEW,
            highlight: ["H1", "H2", "H3"],
            marked: ["S1", "S2", "S3"],
          });
        }
      ),
      G.domStep(
        "O que a modelagem já decide",
        "<p>Identificar os tipos de elementos e como eles se relacionam fixa a estrutura <em>antes</em> do algoritmo. " +
          "Cruzar tubos neste exemplo não é “desenho feio”: é a pergunta de planaridade, tratada noutro guia.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Pergunta do modelo", "Efeito no grafo"],
            rows: [
              ["Quais objetos importam?", "Define V"],
              ["Quais relações importam?", "Define E"],
              ["A relação tem sentido?", "Não dirigido vs. dígrafo"],
              ["A mesma relação pode repetir?", "Aresta paralela (multigrafo) vs. simples"],
              ["Há tipos que não se ligam?", "Partição (ex.: bipartido)"],
              ["A relação tem custo?", "Peso na aresta"],
            ],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>Um grafo representa relações entre objetos. A qualidade da solução começa na escolha de V e E, " +
          "não no algoritmo.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Em uma frase",
            html:
              "Modele objetos como vértices e relações como arestas; a direção, a repetição e o que <em>não</em> " +
              "se conecta são parte do modelo. Königsberg, malhas rodoviárias, metrô, redes e filogenia seguem a mesma receita.",
          });
          G.checklist(host, [
            { text: "o que se visita? → V", cls: "ok" },
            { text: "o que se atravessa? → E", cls: "ok" },
            { text: "a relação é simétrica? → não dirigido ou dígrafo", cls: "ok" },
            { text: "pode haver repetição ou laço? → simples ou multigrafo", cls: "ok" },
            { text: "há classes que nunca se ligam? → partição (bipartido)", cls: "ok" },
            { text: "a relação tem custo? → peso na aresta", cls: "ok" },
          ], { title: "Checklist de modelagem" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-modelagem",
    num: "01",
    subject: "Grafos",
    section: "Fundamentos",
    title: "Modelagem e aplicações",
    type: "conceitual",
    tags: ["modelagem", "aplicações", "Königsberg", "bipartido"],
    hubDesc: "Como traduzir um problema do mundo em vértices, arestas e direção.",
    statement: "Entenda como escolher vértices e arestas para que um problema do mundo vire um problema de grafos.",
    provenance: {
      kind: "conceito",
      sourceId: "modelos-baseados-em-grafos",
      label: "Modelos baseados em grafos",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
