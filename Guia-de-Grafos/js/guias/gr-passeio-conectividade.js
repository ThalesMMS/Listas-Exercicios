/*
 * gr-passeio-conectividade.js — Passeio, trajeto, caminho, ciclo, distância,
 * raio, diâmetro, componentes e fechos. Fonte: caminho-conectividade + fecho.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  /* Layout fixo em toda a sequência: só mudam realce, foco e anotações. */
  var g = {
    nodes: [
      { id: "A", x: 100, y: 210, title: "A — grau 2 (B, C). Origem das distâncias; ecc(A)=3" },
      { id: "B", x: 250, y: 100, title: "B — grau 3 (A, C, D). ecc(B)=2, logo B é central" },
      { id: "C", x: 250, y: 320, title: "C — grau 3 (A, B, D). ecc(C)=2, logo C é central" },
      { id: "D", x: 430, y: 210, title: "D — grau 4 (B, C, E, F). Todo caminho até E ou F passa por D" },
      { id: "E", x: 580, y: 100, title: "E — grau 1 (D). Folha: só se chega por D" },
      { id: "F", x: 580, y: 320, title: "F — grau 1 (D). Folha: só se chega por D" },
    ],
    edges: [
      { from: "A", to: "B", id: "ab" },
      { from: "A", to: "C", id: "ac" },
      { from: "B", to: "C", id: "bc" },
      { from: "B", to: "D", id: "bd" },
      { from: "C", to: "D", id: "cd" },
      { from: "D", to: "E", id: "de" },
      { from: "D", to: "F", id: "df" },
    ],
  };

  var split = {
    nodes: [
      { id: "A", x: 120, y: 140, color: 0, title: "A — componente 1: {A, B, C}" },
      { id: "B", x: 280, y: 140, color: 0, title: "B — componente 1: {A, B, C}" },
      { id: "C", x: 200, y: 300, color: 0, title: "C — componente 1: {A, B, C}" },
      { id: "D", x: 500, y: 140, color: 1, title: "D — componente 2: {D, E, F}" },
      { id: "E", x: 640, y: 140, color: 1, title: "E — componente 2: {D, E, F}" },
      { id: "F", x: 570, y: 300, color: 1, title: "F — componente 2: {D, E, F}" },
    ],
    edges: [
      { from: "A", to: "B" }, { from: "B", to: "C" }, { from: "A", to: "C" },
      { from: "D", to: "E" }, { from: "E", to: "F" },
    ],
  };

  var reach = {
    nodes: [
      { id: "1", x: 120, y: 210, title: "1 — fonte: 1̂⁺ = V, 1̂⁻ = {1}" },
      { id: "2", x: 280, y: 110, title: "2 — 2̂⁺ = {2,4,5,6}; 2̂⁻ = {1,2}" },
      { id: "3", x: 280, y: 310, title: "3 — 3̂⁺ = {3,4,5,6}; 3̂⁻ = {1,3}" },
      { id: "4", x: 460, y: 210, title: "4 — gargalo: tudo que sai de 1 passa por 4" },
      { id: "5", x: 620, y: 110, title: "5 — poço: 5̂⁺ = {5}" },
      { id: "6", x: 620, y: 310, title: "6 — poço: 6̂⁺ = {6}" },
    ],
    edges: [
      { from: "1", to: "2" }, { from: "2", to: "4" }, { from: "1", to: "3" },
      { from: "3", to: "4" }, { from: "4", to: "5" }, { from: "4", to: "6" },
    ],
  };

  function withDist(nodes, dists) {
    return nodes.map(function (n) {
      var c = G.clone(n);
      if (dists[n.id] != null) c.dist = dists[n.id];
      return c;
    });
  }

  function build() {
    return [
      G.svgStep(
        "Passeio: vértices e arestas alternados",
        "<p>Um <span class='accent'>passeio</span> é uma sequência v<sub>0</sub>e<sub>1</sub>v<sub>1</sub>…e<sub>k</sub>v<sub>k</sub> em que cada aresta incide nos dois vértices que a cercam. Em grafo simples basta a sequência de vértices. Aberto se v<sub>0</sub>≠v<sub>k</sub>; fechado se coincidem.</p>" +
          "<p>Em foco, o passeio A-B-C-D. Nada proíbe repetir: A-B-A-B-D também é passeio. A restrição vem só nos nomes seguintes.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, g, {
            view: VIEW,
            focus: true,
            active: ["D"],
            highlight: ["A", "B", "C"],
            activeEdges: ["ab", "bc", "cd"],
          });
        }
      ),
      G.svgStep(
        "Trajeto não repete aresta; caminho não repete vértice",
        "<p><span class='accent'>Trajeto</span> (cadeia): passeio sem aresta repetida. <span class='accent'>Caminho</span>: trajeto sem vértice repetido (logo também sem aresta repetida). Tamanho = número de arestas. A-B-C-D-B <span class='no'>não</span> é caminho: B volta.</p>" +
          "<p>A-B-C-D em foco satisfaz os três níveis: é passeio, é trajeto e é caminho, de tamanho 3.</p>" +
          G.choice(
            "E a sequência A-B-C-D-B: em que nível ela para?",
            [
              {
                text: "Só passeio: já repete aresta",
                why: "<p>Confira as arestas usadas: AB, BC, CD, DB. São quatro arestas <em>distintas</em> — nenhuma se repete, então ela passa no teste de trajeto.</p>",
              },
              {
                text: "Trajeto, mas não caminho",
                ok: true,
                why: "<p>Nenhuma aresta se repete (AB, BC, CD, DB), mas o vértice B aparece duas vezes. Passa no teste de aresta e falha no de vértice: é exatamente o degrau entre trajeto e caminho.</p>",
              },
              {
                text: "Caminho de tamanho 4",
                why: "<p>O tamanho 4 está certo — o nome é que não. Caminho exige vértices distintos, e B volta.</p>",
              },
            ],
            { tag: "Decida antes de conferir" }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, g, {
            view: VIEW,
            focus: true,
            marked: ["A", "C", "D"],
            active: ["B"],
            activeEdges: ["ab", "bc", "cd"],
          });
        }
      ),
      G.svgStep(
        "Ciclo é caminho fechado",
        "<p>Ciclo: caminho com v<sub>0</sub>=v<sub>k</sub> e sem outros vértices repetidos. Em dígrafo fala-se em circuito. Grafo ciclo C<sub>n</sub> é um único ciclo que cobre V; todo grau é 2. Grafo caminho P<sub>n</sub> tem duas pontas de grau 1.</p>" +
          "<p>O triângulo A-B-C-A em foco é um ciclo de tamanho 3. Note que ele não cobre V — logo este G <em>contém</em> um ciclo, mas não <em>é</em> um C<sub>n</sub>.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, g, {
            view: VIEW,
            focus: true,
            marked: ["A", "B", "C"],
            activeEdges: ["ab", "bc", "ac"],
          });
        }
      ),
      G.svgStep(
        "A distância se constrói por camadas",
        "<p>Antes de afirmar qualquer d(A,·), construa. Camada 0 = {A}. Camada 1 = vizinhos de A: B e C, ambos a distância <span class='accent'>1</span>, porque existe caminho de tamanho 1 e nenhum de tamanho 0.</p>" +
          "<p>Nenhum vértice ganha rótulo antes de a camada anterior fechar: é isso que garante que o valor gravado é o <em>menor</em>, não um qualquer.</p>" +
          G.ask(
            "Continue as camadas de cabeça: qual será d(A,E)?",
            "<p>Camada 2 = {D}, porque D é o único vizinho novo de B e de C. Camada 3 = {E, F}. Logo <b>d(A,E) = 3</b>.</p>" +
              "<p>E o argumento de que não dá para melhorar: E tem grau 1, então todo caminho até E termina em D-E; nenhum pode ser mais curto que d(A,D)+1 = 3.</p>",
            {
              tag: "Preveja",
              reveal: "Conferir",
              hint: "<p>E tem grau 1. Quem é o único vizinho de E, e em que camada ele cai?</p>",
            }
          ),
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: withDist(g.nodes, { A: 0, B: 1, C: 1 }),
            edges: g.edges,
          }, {
            view: VIEW,
            focus: true,
            marked: ["A"],
            active: ["B", "C"],
            activeEdges: ["ab", "ac"],
          });
        }
      ),
      G.svgStep(
        "Exemplo: d(A,E) é o menor caminho",
        "<p>Fechadas as camadas 2 (D) e 3 (E, F), todo vértice tem rótulo. d(A,E) não é o tamanho de um passeio qualquer: é o tamanho do <span class='accent'>menor</span> caminho (geodésica). A-B-D-E tem tamanho 3.</p>" +
          "<p>A geodésica em foco não é única: A-C-D-E, pelo desvio de baixo, também tem tamanho 3 — C ficou aceso justamente para você conferir. A distância é o número, não o caminho.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, {
            nodes: withDist(g.nodes, { A: 0, B: 1, C: 1, D: 2, E: 3, F: 3 }),
            edges: g.edges,
          }, {
            view: VIEW,
            focus: true,
            active: ["A"],
            marked: ["E"],
            highlight: ["B", "C", "D"],
            activeEdges: ["ab", "bd", "de"],
          });
        }
      ),
      G.domStep(
        "Excentricidade, raio e diâmetro",
        "<p>ecc(v) = maior distância de v a qualquer outro vértice. A coluna d(A,v) mostra que o mais longe de A está a 3: ecc(A)=3.</p>" +
          "<p>Raio = menor excentricidade; diâmetro = maior. Ambos exigem <span class='accent'>todas</span> as excentricidades, não só a de um vértice. Aqui raio 2, diâmetro 3, centro {B,C,D}.</p>" +
          "<p>Vale em <em>qualquer</em> grafo conexo: raio ≤ diâmetro ≤ 2·raio. A segunda desigualdade sai da desigualdade triangular passando por um centro c — d(u,v) ≤ d(u,c) + d(c,v) ≤ 2·ecc(c) = 2·raio. Aqui 2 ≤ 3 ≤ 4.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["v", "d(A,v)", "ecc(v)", "papel"],
            rows: [
              ["A", "0", "3", "origem das distâncias"],
              ["B", "1", "2", "centro"],
              ["C", "1", "2", "centro"],
              ["D", "2", "2", "centro"],
              ["E", "3", "3", "realiza ecc(A) e o diâmetro"],
              ["F", "3", "3", "realiza ecc(A) e o diâmetro"],
            ],
            activeRow: 4,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha",
            html: "Raio <em>não</em> é “metade do diâmetro”, e o centro não é “o vértice de maior grau” — é o de menor excentricidade. Aqui coincidem em D, mas B e C também são centrais com grau 3.",
          });
        }
      ),
      G.svgStep(
        "Conexo, desconexo, componentes",
        "<p>Conexo: existe caminho entre todo par. Senão, <span class='accent'>componentes</span> são os subgrafos conexos maximais — incluir qualquer vértice de fora quebraria a conexão. Aqui K=2.</p>" +
          "<p>Maximal é o ponto: {A,B} é conexo, mas não é componente, porque ainda cabe C. Passe o mouse num vértice para ver que a vizinhança nunca cruza o vão.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, split, { view: VIEW });
        }
      ),
      G.domStep(
        "Quantas arestas cabem com N vértices e K componentes",
        "<p>Mínimo para não criar mais componentes: cada um precisa ser árvore, daí <span class='formula'>N − K</span> arestas. Máximo: um componente absorve quase todos os vértices como K<sub>n</sub> e os outros são isolados — <span class='formula'>(N − K)(N − K + 1) / 2</span>.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "note",
            title: "Fórmulas (grafo simples)",
            html:
              "<p class='formula'>mínimo: N − K</p>" +
              "<p class='formula'>máximo: (N − K)(N − K + 1) / 2</p>" +
              "<p>No desenho, N=6 e K=2 ⇒ mínimo 4, máximo 10. Temos 5 arestas: entre os dois extremos.</p>",
          });
          if (typeof G.selfCheck === "function") {
            G.selfCheck(host, {
              pergunta: "Com N=6 e K=2, quantas arestas no máximo? E por que o máximo não é 15?",
              dica: "15 = C(6,2) exigiria K=1: um K6 é conexo.",
              resposta:
                "<p>Máximo = (6−2)(6−2+1)/2 = 4·5/2 = <b>10</b>: um K<sub>5</sub> junto com um vértice isolado.</p>" +
                "<p>Passar de 10 obrigaria a ligar o vértice isolado, e aí K cairia para 1.</p>",
            });
          }
        }
      ),
      G.svgStep(
        "Fecho transitivo: quem v alcança",
        "<p>v alcança w se existe caminho de v a w (relação transitiva). O <span class='accent'>fecho</span> <code>v̂</code> é o conjunto dos alcançáveis a partir de v — e <code>v ∈ v̂</code> sempre, porque v alcança a si.</p>" +
          "<p>Aqui 1̂ = V: todo vértice é alcançável a partir de 1. Isso não diz nada sobre o sentido contrário — nenhum vértice alcança 1.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, reach, {
            view: VIEW,
            directed: true,
            active: ["1"],
            marked: ["2", "3", "4", "5", "6"],
          });
        }
      ),
      G.domStep(
        "Dígrafo: fecho direto e inverso",
        "<p>Com setas, <code>v̂⁺</code> são os alcançáveis no sentido das flechas; <code>v̂⁻</code> são os que alcançam v. Ambos incluem v. Conexo no não dirigido vira “v̂ = V para todo v”.</p>" +
          "<p>Leia a tabela de trás para a frente: 5 e 6 são poços (v̂⁺ só tem eles) e 1 é fonte (v̂⁻ só tem ele).</p>" +
          "<p>Cuidado com a soma. A identidade exata é |v̂⁺| + |v̂⁻| = |v̂⁺ ∪ v̂⁻| + |v̂⁺ ∩ v̂⁻|: quem manda é a interseção. <em>Como este dígrafo não tem circuito</em>, v̂⁺ ∩ v̂⁻ = {v} e só v é contado <span class='accent'>duas vezes</span> — nesse caso a soma chega a |V|+1 exatamente quando todo vértice é comparável com v (1 dá 6+1=7; 4 dá 3+4=7) e cada incomparável derruba 1 (2 dá 4+2=6, porque 3 não está em nenhum dos dois fechos).</p>" +
          G.ask(
            "E se houvesse circuito: a regra “soma = |V|+1 ⇒ todo vértice é comparável” continuaria valendo?",
            "<p>Não. Com circuito, <code>v̂⁺ ∩ v̂⁻</code> é o CFC inteiro de v, e <em>todo</em> ele é contado duas vezes. Tome V={u,v,w} com u→v, v→u e w isolado: û⁺ = û⁻ = {u,v}, a soma dá 4 = |V|+1 — e mesmo assim w é incomparável com u.</p>" +
              "<p>A versão que vale sempre: |v̂⁺| + |v̂⁻| − |CFC(v)| = quantos vértices são comparáveis com v. O “conta v duas vezes” é só o caso particular CFC(v) = {v}. Guarde isto para o guia de conectividade forte, onde os dígrafos têm circuito.</p>",
            {
              tag: "Antes de generalizar",
              reveal: "Conferir",
              hint: "<p>Releia o que <code>v̂⁺ ∩ v̂⁻</code> contém quando v está dentro de um circuito.</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["vértice", "v̂⁺ (direto)", "v̂⁻ (inverso)"],
            rows: [
              ["1", "1,2,3,4,5,6", "1"],
              ["2", "2,4,5,6", "1,2"],
              ["3", "3,4,5,6", "1,3"],
              ["4", "4,5,6", "1,2,3,4"],
              ["5", "5", "1,2,3,4,5"],
              ["6", "6", "1,2,3,4,6"],
            ],
            activeRow: 1,
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Armadilha",
            html: "<code>v̂⁻</code> não é “o complemento de <code>v̂⁺</code>”. Os dois se cruzam em v, e um vértice pode não estar em nenhum dos dois — aqui 3 não está nem em <code>2̂⁺</code> nem em <code>2̂⁻</code>. Esquecer o próprio v é o erro mais cobrado.",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "A interseção tem nome",
            html: "<code>v̂⁺ ∩ v̂⁻</code> é exatamente a componente fortemente conexa de v: os vértices que v alcança <em>e</em> que alcançam v. Neste dígrafo ela é sempre <code>{v}</code>, porque não há nenhum circuito.",
          });
        }
      ),
      G.svgStep(
        "Armadilha: passeio comprido não é distância",
        "<p>A-B-C-D-E tem tamanho 4 e todos os vértices distintos: é um caminho legítimo. Mesmo assim d(A,E)=3, pelo atalho B-D. Ser caminho e ser <em>o menor</em> caminho são duas exigências diferentes, e só a segunda define distância.</p>" +
          "<p>Em foco, o caminho longo: válido, mas <span class='no'>não</span> geodésico. Exibir um caminho de tamanho k prova apenas d ≤ k; para fechar d = k ainda falta mostrar que nenhum menor existe — é aí que a construção por camadas do passo 4 vale mais que qualquer exemplo. E note que fecho de vértice isolado é {ele mesmo}, nunca o vazio.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, g, {
            view: VIEW,
            focus: true,
            highlight: ["B", "C", "D"],
            activeEdges: ["ab", "bc", "cd", "de"],
            marked: ["A", "E"],
          });
        }
      ),
      G.domStep(
        "Síntese",
        "<p>A hierarquia passeio ⊃ trajeto ⊃ caminho organiza o vocabulário; conectividade e fecho organizam o alcance.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Checklist",
            html:
              "<ul>" +
              "<li>Passeio pode repetir; trajeto não repete aresta; caminho não repete vértice.</li>" +
              "<li>d(u,v) = tamanho do menor caminho; raio/diâmetro vêm das excentricidades de <em>todos</em> os vértices.</li>" +
              "<li>Com N vértices e K componentes: N−K ≤ M ≤ (N−K)(N−K+1)/2.</li>" +
              "<li>v̂ inclui v; em dígrafo separe v̂⁺ e v̂⁻.</li>" +
              "</ul>",
          });
          EX.Content.table(host, {
            headers: ["Se a questão pede…", "Confira…"],
            rows: [
              ["“é caminho?”", "nenhum vértice repetido na sequência"],
              ["“qual a distância?”", "não existe caminho mais curto, não só que este existe"],
              ["“quantos componentes?”", "subgrafos conexos maximais, não “blocos que parecem separados”"],
              ["“qual o fecho?”", "inclua o próprio vértice; em dígrafo, diga se é ⁺ ou ⁻"],
            ],
          });
          G.checklist(host, [
            { text: "a sequência foi classificada pelo teste que ela falha primeiro (aresta? vértice?)", cls: "ok" },
            { text: "a distância veio de camadas fechadas, não de um caminho exibido", cls: "ok" },
            { text: "raio e diâmetro saíram de todas as excentricidades; raio ≤ diâmetro ≤ 2·raio", cls: "ok" },
            { text: "cada componente é conexo e maximal — nenhum vértice de fora poderia entrar", cls: "ok" },
            { text: "N − K ≤ M ≤ (N − K)(N − K + 1)/2 confere com o desenho", cls: "ok" },
            { text: "todo fecho contém o próprio vértice, e em dígrafo o sinal ⁺/⁻ está dito", cls: "ok" },
          ], { title: "Antes de entregar, confira" });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gr-passeio-conectividade",
    num: "05",
    subject: "Grafos",
    section: "Caminhos e conectividade",
    title: "Passeio, distância e fechos",
    type: "conceitual",
    tags: ["passeio", "caminho", "ciclo", "distância", "raio", "diâmetro", "componentes", "fecho"],
    hubDesc: "Passeio versus caminho, distância, componentes e fecho transitivo.",
    statement: "Entenda a hierarquia passeio/trajeto/caminho/ciclo, as métricas de distância e o fecho transitivo de um vértice.",
    provenance: {
      kind: "conceito",
      sourceId: "caminho-conectividade",
      label: "Caminho, conectividade e fecho transitivo",
      exam: null,
      item: null,
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
