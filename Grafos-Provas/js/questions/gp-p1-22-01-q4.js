/*
 * gp-p1-22-01-q4 — Componentes fortemente conexos.
 *
 * A lista de arcos veio do desenho denso da prova e foi reconferida na figura
 * ampliada, arco a arco, com a farpa da flecha checada nas duas pontas.
 *
 * A cor do componente é revelada BLOCO A BLOCO: no primeiro desenho todos os
 * vértices são neutros, e cada passo só pinta o que a alcançabilidade mútua
 * já justificou. Layout refeito para que nenhum arco atravesse um vértice
 * alheio (o antigo 0 → 5 passava por cima de 1 e de 3).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [780, 480];
  var R = 18;
  var TRACE = {
    scc: [["0", "2", "3", "4", "5"], ["1"], ["6"], ["7", "8"], ["9", "10", "11", "12"]],
  };

  var POS = [
    ["0", 110, 90], ["1", 250, 40], ["2", 255, 160], ["3", 175, 250],
    ["4", 235, 375], ["5", 75, 300],
    ["6", 400, 80],
    ["7", 560, 60], ["8", 700, 120],
    ["9", 520, 240], ["10", 700, 260], ["11", 500, 400], ["12", 700, 420],
  ];

  /* Índice de componente por vértice — só entra no desenho quando revelado. */
  var COMP = {
    "0": 0, "2": 0, "3": 0, "4": 0, "5": 0,
    "1": 1,
    "6": 2,
    "7": 3, "8": 3,
    "9": 4, "10": 4, "11": 4, "12": 4,
  };
  var COMP_NAME = ["{0,2,3,4,5}", "{1}", "{6}", "{7,8}", "{9,10,11,12}"];

  var NODE_TITLE = {
    "0": "Vértice 0: sai para 1 e 5; volta pelo ciclo 0 → 5 → 4 → 2 → 0",
    "1": "Vértice 1: grau de saída 0 — nada sai, logo nada pode voltar a 1",
    "2": "Vértice 2: par antiparalelo com 3 e fecha o ciclo grande em 0",
    "3": "Vértice 3: entra no bloco pelo par 2 ↔ 3",
    "4": "Vértice 4: recebe 5 → 4, 6 → 4 e 11 → 4; devolve só para 2 e 3",
    "5": "Vértice 5: elo 0 → 5 → 4 do ciclo grande",
    "6": "Vértice 6: alcança 0, 4 e 9, e nenhum deles devolve caminho até 6",
    "7": "Vértice 7: par antiparalelo com 8",
    "8": "Vértice 8: par antiparalelo com 7",
    "9": "Vértice 9: raiz dos dois ciclos do bloco direito",
    "10": "Vértice 10: elo 9 → 10 → 12 do bloco direito",
    "11": "Vértice 11: elo 9 → 11 → 12; também tem a saída 11 → 4, que não volta",
    "12": "Vértice 12: devolve para 9 e fecha os dois ciclos do bloco direito",
  };

  /*
   * revealed: lista de índices de componente já justificados. Quem não está
   * na lista fica neutro (sem cor de componente) — anti-gabarito.
   */
  function nodes(revealed, comCarimbo) {
    var on = G.toSet(revealed);
    return POS.map(function (n) {
      var c = COMP[n[0]];
      var o = { id: n[0], x: n[1], y: n[2], title: NODE_TITLE[n[0]] };
      if (on[c]) {
        o.component = c;
        if (comCarimbo) o.note = COMP_NAME[c];
      }
      return o;
    });
  }

  var ARCS = [
    ["0", "1", "0 → 1: entra em 1 e nunca mais sai de lá"],
    ["0", "5", "0 → 5: primeiro elo do ciclo grande do bloco esquerdo"],
    ["2", "0", "2 → 0: fecha o ciclo 0 → 5 → 4 → 2 → 0"],
    ["2", "3", "2 → 3: metade do par antiparalelo 2 ↔ 3"],
    ["3", "2", "3 → 2: a outra metade do par antiparalelo"],
    ["3", "5", "3 → 5: caminho alternativo de 3 até o resto do bloco"],
    ["4", "2", "4 → 2: devolve o bloco esquerdo para dentro"],
    ["4", "3", "4 → 3: segunda volta do bloco esquerdo"],
    ["5", "4", "5 → 4: segundo elo do ciclo grande"],
    ["6", "0", "6 → 0: sai de 6 para o bloco esquerdo — sem retorno"],
    ["6", "4", "6 → 4: outra saída de 6 para o bloco esquerdo — sem retorno"],
    ["6", "9", "6 → 9: saída de 6 para o bloco direito — sem retorno"],
    ["7", "6", "7 → 6: entra em 6, mas 6 não devolve caminho até 7"],
    ["7", "8", "7 → 8: metade do par antiparalelo 7 ↔ 8"],
    ["8", "7", "8 → 7: a outra metade do par antiparalelo"],
    ["8", "9", "8 → 9: sai do par {7,8} para o bloco direito"],
    ["9", "10", "9 → 10: primeiro elo do ciclo 9 → 10 → 12 → 9"],
    ["9", "11", "9 → 11: primeiro elo do ciclo 9 → 11 → 12 → 9"],
    ["10", "12", "10 → 12: segundo elo do ciclo por 10"],
    ["11", "4", "11 → 4: única saída do bloco direito para o esquerdo — e 4 não devolve"],
    ["11", "12", "11 → 12: segundo elo do ciclo por 11"],
    ["12", "9", "12 → 9: fecha os dois ciclos do bloco direito"],
  ];
  var edges = ARCS.map(function (a) {
    return { from: a[0], to: a[1], id: a[0] + "-" + a[1], title: a[2] };
  });

  function spec(revealed, comCarimbo) {
    return { nodes: nodes(revealed, comCarimbo), edges: edges };
  }

  function base(extra) {
    var o = { view: VIEW, directed: true, nodeRadius: R };
    for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k];
    return o;
  }

  function build() {
    return [
      G.domStep(
        "O critério: alcançabilidade mútua, nos dois sentidos",
        "<p><code>u</code> e <code>v</code> estão no mesmo componente fortemente conexo " +
        "quando existe caminho dirigido de <code>u</code> a <code>v</code> " +
        "<strong>e</strong> de <code>v</code> a <code>u</code>. Isso é uma relação de " +
        "equivalência, então os CFCs <strong>particionam</strong> V: cada um dos 13 vértices " +
        "cai em exatamente um bloco.</p>" +
        "<p>Na prática não se testa par a par. Procura-se <em>ciclo dirigido</em>: todo ciclo " +
        "está inteiro dentro de um CFC, e blocos que compartilham um vértice se fundem.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Sinal no desenho", "O que dá para concluir na hora"],
            rows: [
              [{ html: "ciclo dirigido <code>v₁ → v₂ → … → v₁</code>" },
                "todos os vértices do ciclo estão no MESMO CFC"],
              [{ html: "par antiparalelo <code>u ↔ v</code>" },
                "ciclo de comprimento 2: u e v estão juntos"],
              [{ html: "grau de saída 0 (sorvedouro)" },
                "singleton: nada sai, logo nada volta"],
              [{ html: "grau de entrada 0 (fonte)" },
                "singleton: nada entra, logo nada retorna a ele"],
              [{ html: "arco entre dois blocos sem arco de volta" },
                "os blocos continuam separados"],
            ],
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Invariante de fechamento",
            html: "<p>Contraindo cada CFC num nó, o grafo resultante (a <em>condensação</em>) " +
              "tem de ser <strong>acíclico</strong>. Se sobrar ciclo entre blocos, dois deles " +
              "deveriam ter sido fundidos.</p>",
          });
        }
      ),
      G.svgStep(
        "O dígrafo da figura: 13 vértices, 22 arcos, nada colorido ainda",
        "<p>Layout refeito para que nenhuma seta passe por cima de um vértice alheio. " +
        "Os 22 arcos são exatamente os da lista do enunciado; nenhum componente foi atribuído " +
        "ainda, e por isso todos os vértices estão neutros.</p>" +
        "<p>A lista chegou até aqui como <span class='accent'>hipótese</span> de leitura, " +
        "porque o cluster 0–5 é denso no desenho original. Relida a figura ampliada, arco a " +
        "arco e com a farpa da flecha conferida em cada ponta, ela se confirma: 22 setas, " +
        "<code>2 ↔ 3</code> e <code>7 ↔ 8</code> antiparalelos, e <code>1</code> sem nenhuma " +
        "saída.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, spec([]), base({}));
        }
      ),
      G.svgStep(
        "Primeiro ciclo: 0 → 5 → 4 → 2 → 0",
        "<p>Seguindo a lista a partir de 0: <code>0 → 5</code>, <code>5 → 4</code>, " +
        "<code>4 → 2</code>, <code>2 → 0</code>. O caminho volta ao ponto de partida, então " +
        "os quatro se alcançam mutuamente — 0 chega a 4 pelo ciclo e 4 chega a 0 pelo resto " +
        "do mesmo ciclo.</p>" +
        "<p>Pela regra, <code>{0, 2, 4, 5}</code> já está obrigatoriamente num único CFC.</p>" +
        G.ask(
          "O ciclo passa por 0, 5, 4 e 2. Isso obriga <em>quantos</em> pares a ficarem juntos?",
          "<p>Todos os <code>C(4,2) = 6</code> pares. Num ciclo dirigido, qualquer vértice " +
          "alcança qualquer outro andando para a frente até dar a volta — não é preciso testar " +
          "par a par. É por isso que caçar ciclo sai muito mais barato que testar " +
          "alcançabilidade mútua vértice a vértice.</p>",
          { tag: "Preveja antes de avançar", reveal: "Conferir",
            hint: "<p>Saindo de 4 e andando só para a frente pelo ciclo, aonde se chega?</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, spec([]), base({
            activeEdges: ["0-5", "5-4", "4-2", "2-0"],
            focus: true,
          }));
        }
      ),
      G.svgStep(
        "O par 2 ↔ 3 traz o vértice 3 para dentro",
        "<p><code>2 → 3</code> e <code>3 → 2</code> formam um ciclo de comprimento 2. Como 2 " +
        "já pertence ao bloco, 3 entra junto — e o bloco esquerdo fecha em " +
        "<code>{0, 2, 3, 4, 5}</code>, com 5 vértices.</p>" +
        "<p>Os arcos <code>3 → 5</code> e <code>4 → 3</code> são consistentes com isso: ligam " +
        "vértices que já estão no mesmo bloco e não acrescentam ninguém.</p>",
        VIEW,
        function (svg) {
          /*
           * focusNodes com o bloco INTEIRO: o texto fala de 3 → 5 e 4 → 3, e o
           * foco derivado de activeEdges escureceria justamente 4 e 5.
           */
          G.draw(svg, spec([0]), base({
            activeEdges: ["2-3", "3-2"],
            highlight: ["2", "3"],
            focusNodes: ["0", "2", "3", "4", "5"],
          }));
        }
      ),
      G.svgStep(
        "{1} é sorvedouro: entra e não sai",
        "<p>A lista de 1 é vazia — grau de saída 0. Se nada sai de 1, nenhum caminho pode " +
        "levar de 1 de volta a 0, por mais que <code>0 → 1</code> exista.</p>" +
        "<p>Alcançabilidade em um sentido só não basta: <code>{1}</code> é um CFC " +
        "<strong>unitário</strong>. Esse é o teste mais barato da questão inteira, e vale " +
        "para qualquer vértice de grau de entrada ou de saída zero.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, spec([0, 1]), base({
            activeEdges: ["0-1"],
            active: ["1"],
            focus: true,
          }));
        }
      ),
      G.svgStep(
        "{7, 8}: mais um par antiparalelo",
        "<p><code>7 → 8</code> e <code>8 → 7</code>: ciclo de comprimento 2, logo os dois estão " +
        "no mesmo CFC. As outras saídas do par, <code>7 → 6</code> e <code>8 → 9</code>, " +
        "apontam para fora e não têm arco de volta.</p>" +
        "<p>Como ninguém em todo o grafo aponta para 7 ou para 8 vindo de fora, esse bloco é " +
        "uma <strong>fonte</strong> da condensação.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, spec([0, 1, 3]), base({
            activeEdges: ["7-8", "8-7"],
            highlight: ["7", "8"],
            focus: true,
          }));
        }
      ),
      G.svgStep(
        "O vértice 6: recebe de 7 e alcança três blocos",
        "<p>6 recebe de 7 e alcança 0, 4 e 9. Para 6 entrar num bloco com algum deles, algum " +
        "desses vértices precisaria alcançar 6 <em>de volta</em>.</p>" +
        "<p>Antes de decidir, percorra as listas: de 0, 4 e 9 só se chega a vértices do bloco " +
        "esquerdo, de <code>{1}</code> ou do bloco direito; o único arco de todo o dígrafo cujo " +
        "destino é 6 é <code>7 → 6</code>; e de 6 saem apenas 0, 4 e 9. Com esses três fatos a " +
        "pergunta já se decide.</p>" +
        G.choice("Em que componente fortemente conexo cai o vértice 6?", [
          { text: "<code>{6}</code>, sozinho", ok: true,
            why: "<p>6 alcança 0, 4 e 9, e nenhum deles devolve caminho até 6; 7 alcança 6, " +
              "mas 6 não alcança 7. Sem ida <em>e</em> volta, não há bloco.</p>" },
          { text: "<code>{6, 7, 8}</code>, por causa de <code>7 → 6</code>",
            why: "<p>Um arco dá alcançabilidade em <strong>um</strong> sentido só. Para juntar, " +
              "6 teria de alcançar 7 — e de 6 saem apenas 0, 4 e 9, nenhum dos quais chega a 7. " +
              "É o erro mais comum da questão.</p>" },
          { text: "<code>{0, 2, 3, 4, 5, 6}</code>, por causa de <code>6 → 0</code>",
            why: "<p>Mesmo erro no sentido inverso: 6 entra no bloco esquerdo, mas do bloco " +
              "esquerdo só se sai para 1. Nenhum arco volta a 6.</p>" },
          { text: "<code>{6, 9, 10, 11, 12}</code>, por causa de <code>6 → 9</code>",
            why: "<p>O bloco direito devolve apenas <code>11 → 4</code>, para o bloco esquerdo. " +
              "Nenhum arco dele chega a 6.</p>" },
        ], { tag: "Escolha e só então confira" }) +
        "<p>Guarde a forma do argumento: para <strong>separar</strong> dois vértices basta " +
        "exibir um sentido sem volta; para <strong>juntar</strong> é preciso exibir o ciclo " +
        "dirigido inteiro que passa pelos dois.</p>",
        VIEW,
        function (svg) {
          /*
           * spec([0, 1, 3]): o bloco de 6 continua NEUTRO enquanto a pergunta
           * está aberta. Pintá-lo aqui daria a resposta com a cor, do mesmo
           * jeito que o título antigo («{6} sozinho…») dava com o texto.
           */
          G.draw(svg, spec([0, 1, 3]), base({
            activeEdges: ["7-6", "6-0", "6-4", "6-9"],
            active: ["6"],
            focus: true,
          }));
        }
      ),
      G.svgStep(
        "Bloco direito: dois ciclos que compartilham 9 e 12",
        "<p><code>9 → 10 → 12 → 9</code> é um ciclo; <code>9 → 11 → 12 → 9</code> é outro. " +
        "Eles compartilham 9 e 12, então os dois conjuntos se fundem num único CFC: " +
        "<code>{9, 10, 11, 12}</code>.</p>" +
        "<p>É a mesma regra do bloco esquerdo — ciclos que se tocam formam um bloco só.</p>" +
        G.changed([
          "<code>6</code> ganhou cor própria: o passo anterior fechou o bloco unitário " +
          "<code>{6}</code>",
        ]),
        VIEW,
        function (svg) {
          G.draw(svg, spec([0, 1, 2, 3]), base({
            activeEdges: ["9-10", "10-12", "12-9", "9-11", "11-12"],
            highlight: ["9", "10", "11", "12"],
            focus: true,
          }));
        }
      ),
      G.svgStep(
        "A aresta 11 → 4 sai do bloco e não volta",
        "<p>Este é o único arco entre o bloco direito e o esquerdo. Se existisse caminho de 4 " +
        "de volta a 11, os dois blocos teriam de virar um só, com 9 vértices.</p>" +
        "<p>Mas de 4 só se chega a 2 e 3, e daí a 0, 5 e 1 — todos dentro do bloco esquerdo " +
        "ou no sorvedouro. Nenhum arco sai desse conjunto de volta para 9, 10, 11 ou 12. " +
        "Os blocos permanecem separados, e a condensação continua acíclica.</p>" +
        G.ask(
          "Se existisse também um arco <code>0 → 11</code>, quantos CFCs sobrariam?",
          "<p><strong>Quatro:</strong> <code>{0,2,3,4,5,9,10,11,12}</code>, <code>{1}</code>, " +
          "<code>{6}</code> e <code>{7,8}</code>. O bloco esquerdo e o " +
          "direito virariam um só, com 9 vértices, porque <code>11 → 4</code> daria a ida e " +
          "<code>0 → 11</code> daria a volta. É esse par ida-e-volta, e não a quantidade de " +
          "arcos entre os blocos, que decide a fusão.</p>",
          { tag: "Preveja o efeito", reveal: "Conferir", kind: "warn",
            hint: "<p>Um arco entre blocos nunca funde nada sozinho. Pergunte se existe " +
              "caminho de volta.</p>" }
        ),
        VIEW,
        function (svg) {
          G.draw(svg, spec([0, 1, 2, 3, 4]), base({
            activeEdges: ["11-4"],
            active: ["11"],
            highlight: ["4"],
            focus: true,
          }));
        }
      ),
      G.svgStep(
        "Cinco CFCs: a partição completa",
        "<p>Cada cor é um componente, e cada vértice aparece em exatamente um deles: " +
        "<code>5 + 1 + 1 + 2 + 4 = 13</code>. Nenhum vértice ficou de fora e nenhum entrou " +
        "em dois blocos.</p>" +
        "<p>Conferência final: todos os arcos entre blocos apontam num sentido só " +
        "(<code>{7,8} → {6} → bloco esquerdo</code>, <code>{7,8} e {6} → bloco direito</code>, " +
        "<code>bloco direito → bloco esquerdo</code>, <code>bloco esquerdo → {1}</code>). " +
        "A condensação é um DAG, como tem de ser.</p>",
        VIEW,
        function (svg) {
          G.draw(svg, spec([0, 1, 2, 3, 4], true), base({}));
        }
      ),
      G.domStep(
        "Armadilhas típicas de componente fortemente conexo",
        "<p>Todas vêm de aceitar alcançabilidade em um sentido só, ou de confiar na memória " +
        "em vez da lista da prova.</p>",
        function (host) {
          G.legend(host, [
            { tone: 0, label: "{0,2,3,4,5}" },
            { tone: 1, label: "{1}" },
            { tone: 2, label: "{6}" },
            { tone: 3, label: "{7,8}" },
            { tone: 4, label: "{9,10,11,12}" },
          ], { title: "Cores dos cinco componentes" });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 1 — juntar 6 com {7,8} por causa de 7 → 6",
            html: "<p>Um arco só dá alcançabilidade em <strong>um</strong> sentido. Para juntar, " +
              "6 teria de alcançar 7 — e de 6 saem apenas 0, 4 e 9, nenhum dos quais chega a 7.</p>",
          });
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erro 2 — usar conexidade fraca",
            html: "<p>Ignorando as setas, este grafo é uma peça só. Fortemente conexo exige " +
              "caminho dirigido nos dois sentidos: por isso a resposta tem cinco blocos, e não um.</p>",
          });
          EX.Content.callout(host, {
            kind: "warn",
            title: "Erro 3 — copiar o dígrafo de livro parecido",
            html: "<p>Em fixtures clássicos com 13 vértices, <code>{6,8}</code> costuma ser CFC e " +
              "<code>{7}</code> singleton. <strong>Aqui não</strong>: a lista desta prova dá " +
              "<code>7 ↔ 8</code>, e 6 fica sozinho. Recontar da lista custa menos que perder a questão.</p>",
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Conferência da fonte",
            html: "<p>A lista do enunciado nasceu como <strong>hipótese</strong> de leitura do " +
              "desenho denso do cluster 0–5. Ela foi reconferida arco a arco na figura ampliada " +
              "e bate: 22 setas, <code>2 ↔ 3</code> e <code>7 ↔ 8</code> como únicos pares " +
              "antiparalelos, <code>1</code> sem saída e <code>11 → 4</code> como único arco do " +
              "bloco direito para o esquerdo. A resposta abaixo não depende de nenhuma seta " +
              "duvidosa.</p>",
          });
        }
      ),
      G.domStep(
        "Resposta final e checklist",
        "<p>Sob a lista declarada, os componentes fortemente conexos são os cinco conjuntos " +
        "abaixo.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta final",
            html: "<pre class='formula'>{0, 2, 3, 4, 5},  {1},  {6},  {7, 8},  {9, 10, 11, 12}</pre>",
          });
          G.checklist(host, [
            { text: "cada bloco justificado por um ciclo dirigido exibido, não por um arco só", cls: "ok" },
            { text: "partição fecha: 5 + 1 + 1 + 2 + 4 = 13, sem vértice repetido", cls: "ok" },
            { text: "{1} sorvedouro e {7,8} fonte — os dois testes mais baratos", cls: "ok" },
            { text: "arcos entre blocos só num sentido: a condensação é um DAG", cls: "ok" },
            { text: "não confundi conexidade fraca (1 peça) com forte (5 blocos)", cls: "ok" },
          ], { title: "Checklist de prova" });
          EX.Content.callout(host, {
            kind: "tip",
            title: "Como reconhecer na prova",
            html: "<p>Sem Kosaraju no papel, a rotina rápida é esta:</p>" +
              "<pre class='formula'>1. marque os pares u ↔ v  (ciclos de comprimento 2)\n" +
              "2. marque os vértices de entrada 0 ou saída 0 (singletons)\n" +
              "3. persiga um ciclo dirigido a partir de cada vértice restante\n" +
              "4. funda blocos que compartilhem qualquer vértice\n" +
              "5. confira: soma dos tamanhos = n, e condensação sem ciclo</pre>" +
              "<p>Se a prova pedir explicitamente Kosaraju, faça DFS no grafo original " +
              "guardando os tempos de término e uma segunda DFS no grafo transposto na ordem " +
              "decrescente de término — o resultado tem de bater com esta partição.</p>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p1-22-01-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 1 · 2022/1",
    title: "Componentes fortemente conexos",
    type: "computacional",
    tags: ["gr-scc", "gr-f-conexo"],
    hubDesc: "Partir o dígrafo de 13 vértices em componentes fortemente conexos.",
    statement:
      "<p>Determine os componentes fortemente conexos do seguinte grafo.</p>" +
      "<p>Lista do desenho de 13 vértices 0–12, conferida arco a arco:</p>" +
      "<pre class='formula'>0 → 1, 5\n1 → —\n2 → 0, 3\n3 → 2, 5\n4 → 2, 3\n5 → 4\n6 → 0, 4, 9\n7 → 6, 8\n8 → 7, 9\n9 → 10, 11\n10 → 12\n11 → 4, 12\n12 → 9</pre>" +
      "<p>Layout: cluster esquerdo {0,1,2,3,4,5}; 6–8 no alto/meio; {9,10,11,12} à direita. " +
      "Pares antiparalelos: 2↔3 e 7↔8. O vértice 1 não tem nenhuma saída.</p>",
    provenance: {
      kind: "prova",
      sourceId: "p1-22-01-q4",
      label: "1ª avaliação 2022/1 · Q4",
      exam: "p1-22-01",
      item: "q4",
    },
    trace: TRACE,
    parts: [{ label: "Resolução", build: build }],
  });
})();
