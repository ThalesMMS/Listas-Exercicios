/*
 * gp-p3-22-01-q4.js — Horários: grafo de conflito K_{4,4} e χ = 2.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var VIEW = [760, 420];

  var FULL = {
    Mat: "Matemática",
    Por: "Português",
    Ing: "Inglês",
    Geo: "Geografia",
    His: "História",
    Fis: "Física",
    Qui: "Química",
    Bio: "Biologia",
  };

  /*
   * Octógono: as oito disciplinas ficam num anel, sem sugerir bipartição
   * nenhuma. A partição só aparece quando as cores entram — que é justamente
   * o que a questão pede para descobrir, não para supor.
   */
  var POS = {
    Mat: [380, 55],
    Por: [557, 100],
    Geo: [630, 210],
    Ing: [557, 320],
    His: [380, 365],
    Fis: [203, 320],
    Bio: [130, 210],
    Qui: [203, 100],
  };

  var ORDER = ["Mat", "Por", "Geo", "Ing", "His", "Fis", "Bio", "Qui"];
  var PART_A = ["Mat", "Geo", "His", "Bio"];
  var PART_B = ["Por", "Ing", "Fis", "Qui"];

  // Uma linha da tabela do enunciado = um aluno = uma aresta de conflito.
  var STUDENTS = [
    [1, "Mat", "Por"],
    [2, "Qui", "Bio"],
    [3, "His", "Fis"],
    [4, "Por", "Geo"],
    [5, "Geo", "Fis"],
    [6, "Ing", "Bio"],
    [7, "Ing", "Geo"],
    [8, "Mat", "Qui"],
    [9, "Geo", "Qui"],
    [10, "Ing", "His"],
    [11, "Por", "Bio"],
    [12, "Mat", "Fis"],
    [13, "Fis", "Bio"],
    [14, "His", "Qui"],
    [15, "Mat", "Ing"],
    [16, "Por", "His"],
  ];

  var EDGES = STUDENTS.map(function (s) {
    return {
      id: "a" + s[0],
      from: s[1],
      to: s[2],
      title: "aluno " + s[0] + " cursa " + FULL[s[1]] + " e " + FULL[s[2]] +
        " · as duas não podem cair no mesmo horário",
    };
  });

  function neighborsOf(id, subset) {
    var only = subset ? G.toSet(subset) : null;
    var out = [];
    EDGES.forEach(function (e) {
      if (only && !only[e.id]) return;
      if (e.from === id) out.push(e.to);
      else if (e.to === id) out.push(e.from);
    });
    return out;
  }

  function nodes(opts) {
    opts = opts || {};
    return ORDER.map(function (id) {
      var nb = neighborsOf(id, opts.subset);
      var names = nb.map(function (k) { return FULL[k]; }).join(", ");
      var n = {
        id: id,
        label: id,
        x: POS[id][0],
        y: POS[id][1],
        title: opts.subset
          ? FULL[id] + " · " + nb.length + " conflito(s) traduzido(s) até aqui" +
            (nb.length ? " · " + names : "")
          : FULL[id] + " · grau " + nb.length + " · conflita com " + names,
      };
      if (opts.colored) n.color = PART_A.indexOf(id) >= 0 ? 0 : 1;
      if (opts.degrees) n.note = "grau " + nb.length;
      return n;
    });
  }

  function draw(svg, opts) {
    opts = opts || {};
    var spec = { nodes: nodes(opts), edges: EDGES };
    if (opts.labelEdges) {
      spec.edges = EDGES.map(function (e) {
        var c = G.clone(e);
        if (opts.labelEdges.indexOf(c.id) >= 0) c.label = c.id.slice(1);
        return c;
      });
    }
    G.drawColoring(svg, spec, {
      view: VIEW,
      active: opts.active || [],
      marked: opts.marked || [],
      highlight: opts.highlight || [],
      activeEdges: opts.activeEdges || [],
      shown: opts.shown,
      dim: opts.dim,
      focus: !!opts.focus,
    });
    if (opts.legend) G.svgLegend(svg, opts.legend, { x: 12, y: 16 });
  }

  function build() {
    return [
      G.domStep(
        "(a) Modelo: grafo de conflito",
        "<p>O que impede duas disciplinas de dividirem o mesmo slot é existir <em>pelo menos um</em> " +
          "aluno matriculado nas duas. Essa relação é simétrica e sem intensidade — ou há conflito, " +
          "ou não há —, então o modelo é um grafo <span class='accent'>não direcionado e não " +
          "ponderado</span>.</p>" +
          "<p>Atribuir horários é atribuir rótulos a vértices de modo que vizinhos recebam rótulos " +
          "diferentes: é exatamente <strong>coloração de vértices</strong>. Minimizar horários é " +
          "minimizar cores, ou seja, calcular χ(G).</p>" +
          G.ask(
            "Duas disciplinas podem compartilhar 1 aluno ou 4. Por que, mesmo assim, o modelo " +
              "correto é um grafo <em>não ponderado</em>?",
            "<p>Porque a restrição é binária: 1 aluno em comum já proíbe o mesmo slot tanto quanto " +
              "4 proíbem. Um peso só faria diferença se o problema permitisse violar conflitos " +
              "pagando um custo — não é o caso aqui. Modelar peso que o objetivo não usa é " +
              "trabalho perdido e induz a resolver o problema errado (fluxo/AGM no lugar de " +
              "coloração).</p>",
            {
              tag: "Justifique antes de conferir",
              hint: "<p>Pergunte o que mudaria na resposta se um par passasse de 1 para 4 " +
                "alunos em comum.</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Peça do modelo", "No problema de horários"],
            rows: [
              ["Vértice", "uma disciplina"],
              ["Aresta {u,v}", "existe aluno matriculado em u e em v"],
              ["Tipo do grafo", "não direcionado, não ponderado, simples"],
              ["Cor de um vértice", "o slot em que a disciplina é oferecida"],
              ["Restrição", "vizinhos com cores distintas (o aluno não se divide)"],
              ["Problema", "coloração própria mínima de vértices"],
              ["Resposta", "número mínimo de slots = χ(G)"],
              ["Métodos", "teste de bipartição (BFS/DFS), guloso, Welsh–Powell"],
            ],
          });
        }
      ),
      G.domStep(
        "Da tabela de matrículas para as arestas",
        "<p>Cada coluna do quadro tem exatamente dois X: todo aluno cursa duas disciplinas. " +
          "Logo cada aluno produz <strong>uma única</strong> aresta, e 16 alunos produzem " +
          "no máximo 16 arestas — aqui todas distintas, então m = 16.</p>" +
          "<p>Traduzir a tabela é a parte mecânica da questão, e é onde se perde ponto por descuido. " +
          "Vale conferir lendo por linha (a disciplina) e por coluna (o aluno).</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Aluno", "Disciplinas", "Aresta de conflito"],
            rows: STUDENTS.map(function (s) {
              return [String(s[0]), FULL[s[1]] + " + " + FULL[s[2]], "{" + s[1] + ", " + s[2] + "}"];
            }),
            activeRow: 0,
          });
        }
      ),
      G.svgStep(
        "Um aluno, uma aresta",
        "<p>Concretamente: o aluno 1 está em Matemática e Português, então as duas disciplinas " +
          "não podem compartilhar horário — nasce a aresta <code>{Mat, Por}</code>, rotulada aqui " +
          "com o número do aluno que a criou.</p>" +
          "<p>As oito disciplinas estão dispostas em anel de propósito: o desenho ainda não sugere " +
          "agrupamento nenhum. Quem decide o agrupamento é o algoritmo, no passo seguinte.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            shown: ["a1"],
            subset: ["a1"],
            labelEdges: ["a1"],
            active: ["Mat", "Por"],
            activeEdges: ["a1"],
            focus: true,
          });
        }
      ),
      G.svgStep(
        "As 16 arestas e os graus",
        "<p>Com a tabela toda traduzida, o grafo fica <strong>4-regular</strong>: cada disciplina " +
          "conflita com exatamente quatro outras. Confere pelo aperto de mãos — " +
          "Σ grau = 8 × 4 = 32 = 2m, com m = 16.</p>" +
          G.choice(
            "O grafo é 4-regular, então Δ = 4. O que <em>exatamente</em> isso permite afirmar sobre χ?",
            [
              {
                text: "Só que χ ≤ 5, e χ ≤ 4 se as hipóteses de Brooks valerem",
                ok: true,
                why: "<p>O guloso garante χ ≤ Δ + 1 = 5 em qualquer grafo. O teorema de " +
                  "<strong>Brooks</strong> baixa para χ ≤ Δ = 4, mas só para grafo conexo que " +
                  "<em>não</em> seja completo nem ciclo ímpar — é o caso aqui. " +
                  "Os dois são <em>tetos</em>: nada impede o valor real de ser muito menor.</p>",
              },
              {
                text: "Que χ = 4, porque todo vértice tem grau 4",
                why: "<p>Regularidade não fixa χ. O ciclo C<sub>4</sub> é 2-regular e tem χ = 2; " +
                  "K<sub>4</sub> é 3-regular e tem χ = 4. O grau sozinho não decide.</p>",
              },
              {
                text: "Que χ ≥ 4, porque existe vértice com 4 vizinhos",
                why: "<p>Grau não é limite inferior. A estrela K<sub>1,4</sub> tem Δ = 4 e χ = 2: " +
                  "os quatro vizinhos podem compartilhar a mesma cor. Quem força cor é " +
                  "<strong>clique</strong> e <strong>ciclo ímpar</strong>, não grau.</p>",
              },
            ],
            { tag: "Decida antes de conferir" }
          ),
        VIEW,
        function (svg) { draw(svg, { degrees: true }); }
      ),
      G.domStep(
        "Teste de bipartição: BFS colorindo por nível",
        "<p>O método barato antes de qualquer heurística: rodar uma busca em largura a partir de " +
          "um vértice qualquer e dar a cor 0 aos níveis pares e a cor 1 aos ímpares. " +
          "O grafo é bipartido (χ ≤ 2) <strong>se e somente se</strong> nenhuma aresta ligar dois " +
          "vértices do mesmo nível — o que equivale a não haver ciclo de comprimento ímpar.</p>" +
          "<p>Partindo de Matemática, os quatro vizinhos caem no nível 1; os vizinhos deles são " +
          "as três disciplinas restantes, no nível 2. Nenhuma aresta liga vértices de mesma paridade.</p>" +
          G.ask(
            "Suponha que um aluno a mais cursasse Português e Inglês. O que a BFS acusaria, " +
              "e o que aconteceria com o número de horários?",
            "<p>Português e Inglês estão os dois no nível 1: a aresta nova ligaria vértices de " +
              "mesma paridade. Isso fecha um <strong>ciclo ímpar</strong> " +
              "(Mat – Por – Ing – Mat, comprimento 3), o grafo deixa de ser bipartido e " +
              "χ sobe para pelo menos 3 — ou seja, três horários.</p>",
            {
              tag: "Preveja",
              hint: "<p>Olhe a coluna “Nível” das duas disciplinas antes de pensar em cor.</p>",
            }
          ),
        function (host) {
          EX.Content.table(host, {
            headers: ["Disciplina", "Nível na BFS", "Cor", "Vizinhos"],
            rows: ORDER.map(function (id) {
              var lvl = PART_A.indexOf(id) >= 0 ? (id === "Mat" ? 0 : 2) : 1;
              return [FULL[id], String(lvl), lvl % 2 === 0 ? "0" : "1", neighborsOf(id).join(", ")];
            }),
            activeRow: 0,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Critério aplicado",
            html: "Cada linha tem vizinhos só do outro nível de paridade. Sem aresta intra-nível ⇒ " +
              "sem ciclo ímpar ⇒ grafo bipartido ⇒ duas cores bastam.",
          });
        }
      ),
      G.svgStep(
        "A 2-coloração que a BFS devolve",
        "<p>Pintando o nível par de uma cor e o nível ímpar de outra, o anel revela a estrutura: " +
          "as cores se alternam e <strong>nenhuma aresta liga dois vértices da mesma cor</strong>. " +
          "Essa é a definição de coloração própria — a 2-coloração existe, logo χ ≤ 2.</p>",
        VIEW,
        function (svg) {
          draw(svg, {
            colored: true,
            legend: [
              { tone: 0, label: "cor 0 / slot 1" },
              { tone: 1, label: "cor 1 / slot 2" },
            ],
          });
        }
      ),
      G.domStep(
        "A bipartição é completa: o grafo é K4,4",
        "<p>Vale olhar um passo além do necessário, porque o enunciado pede o modelo: cada uma das " +
          "quatro disciplinas de um lado é vizinha das <em>quatro</em> do outro lado. " +
          "Isto é, além de bipartido, o grafo é o <strong>completo bipartido K<sub>4,4</sub></strong> — " +
          "e 4 × 4 = 16 confirma o número de arestas.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Parte", "Disciplina", "Vizinhança"],
            rows: PART_A.map(function (id) {
              return ["A", FULL[id], neighborsOf(id).join(", ")];
            }).concat(PART_B.map(function (id) {
              return ["B", FULL[id], neighborsOf(id).join(", ")];
            })),
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Consequência",
            html: "Em K<sub>4,4</sub> não há triângulo (nem ciclo ímpar algum), então a maior clique " +
              "tem tamanho 2 — e o limite inferior ω(G) ≤ χ(G) já dá χ ≥ 2.",
          });
        }
      ),
      G.domStep(
        "Fecha o valor por cima e por baixo",
        "<p>Achar uma coloração só prova um limite <em>superior</em>. Para dizer que 2 é o " +
          "<strong>mínimo</strong>, é preciso também o limite inferior — e ele é imediato aqui: " +
          "existe pelo menos uma aresta, e as duas pontas de qualquer aresta exigem cores diferentes.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Limite", "Argumento", "Conclusão"],
            rows: [
              ["inferior", "há aresta {Mat, Por}; suas pontas não podem repetir cor", "χ ≥ 2"],
              ["superior", "a 2-coloração exibida é própria", "χ ≤ 2"],
              ["juntos", "2 ≤ χ ≤ 2", "χ = 2"],
            ],
            activeRow: 2,
          });
          EX.Content.callout(host, {
            kind: "note",
            title: "Métodos que chegam ao mesmo 2",
            html: "Teste de bipartição por BFS/DFS (o mais direto), guloso numa ordem que alterne as " +
              "partes, ou Welsh–Powell ordenando por grau. Como o ótimo é 2 e o grafo é bipartido, " +
              "qualquer 2-coloração própria serve como resposta.",
          });
        }
      ),
      G.domStep(
        "Armadilha: grau alto não pede muitas cores",
        "<p>O grafo é 4-regular e tem 16 arestas em 8 vértices — parece “cheio”, e a tentação é " +
          "responder 4 ou 5. Mas densidade não é o que força cor: o que força é <strong>clique " +
          "grande</strong> e <strong>ciclo ímpar</strong>. Em K<sub>4,4</sub> a maior clique é uma " +
          "aresta (ω = 2) e não existe ciclo ímpar algum — nada empurra χ acima de 2.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "danger",
            title: "Erros previsíveis nesta questão",
            html: "<ul>" +
              "<li>Responder Δ = 4 ou Δ + 1 = 5 tratando o limite superior como se fosse a resposta.</li>" +
              "<li>Contar mal a tabela: cada coluna tem exatamente dois X, e cada X mal lido inventa " +
              "ou apaga uma aresta.</li>" +
              "<li>Achar que um slot comporta uma só disciplina. Cor é <em>classe</em>: todas as " +
              "disciplinas de uma cor são oferecidas simultaneamente.</li>" +
              "<li>Parar na 2-coloração sem justificar o limite inferior — sem ele não se provou " +
              "que é o mínimo.</li>" +
              "</ul>",
          });
        }
      ),
      G.domStep(
        "(b) Os dois slots",
        "<p>Cada classe de cor vira um horário. Trocar as cores entre si dá outra solução igualmente " +
          "válida; o que não muda é a <em>quantidade</em> de classes.</p>",
        function (host) {
          EX.Content.table(host, {
            headers: ["Slot", "Cor", "Disciplinas oferecidas juntas"],
            rows: [
              ["1", "0", PART_A.map(function (id) { return FULL[id]; }).join(", ")],
              ["2", "1", PART_B.map(function (id) { return FULL[id]; }).join(", ")],
            ],
          });
          G.legend(host, [
            { tone: 0, label: "slot 1" },
            { tone: 1, label: "slot 2" },
          ], { title: "Cores = horários" });
          EX.Content.callout(host, {
            kind: "note",
            title: "Verificação final",
            html: "Nenhum aluno da tabela tem as duas disciplinas no mesmo slot: por construção " +
              "toda aresta liga um vértice do slot 1 a um do slot 2.",
          });
        }
      ),
      G.domStep(
        "Resposta final",
        "<p>O grafo de conflito é bipartido, então dois horários bastam — e, como existe conflito, " +
          "um horário não basta.</p>",
        function (host) {
          EX.Content.callout(host, {
            kind: "tip",
            title: "Resposta",
            html: "<p><strong>a)</strong> Grafo não direcionado e não ponderado; vértice = disciplina; " +
              "aresta = existe aluno em comum; problema = coloração própria mínima de vértices; " +
              "métodos = teste de bipartição, guloso, Welsh–Powell. O grafo obtido é K<sub>4,4</sub>.</p>" +
              "<p><strong>b)</strong> número mínimo de horários: <strong>χ = 2</strong> — " +
              "{Matemática, Geografia, História, Biologia} e {Português, Inglês, Física, Química}.</p>",
          });
          G.checklist(host, [
            { text: "cada uma das 16 colunas da tabela virou exatamente uma aresta", cls: "ok" },
            { text: "Σ grau = 8 × 4 = 32 = 2m confere m = 16", cls: "ok" },
            { text: "nenhuma aresta liga dois vértices do mesmo nível na BFS: bipartido", cls: "ok" },
            { text: "limite inferior escrito: existe aresta, logo χ ≥ 2", cls: "ok" },
            { text: "os dois slots cobrem as 8 disciplinas e nenhum aluno tem as duas no mesmo slot", cls: "ok" },
          ], { title: "Checklist antes de entregar" });
          EX.Content.callout(host, {
            kind: "note",
            title: "Como reconhecer na prova",
            html: "<ol>" +
              "<li>Traduza a tabela em arestas antes de qualquer conta.</li>" +
              "<li>Teste bipartição primeiro: se passa, χ = 2 (havendo aresta) e acabou.</li>" +
              "<li>Se falhar, procure o ciclo ímpar ou a clique — é ele que dá o limite inferior.</li>" +
              "<li>Sempre feche com os dois limites; exibir uma coloração só prova χ ≤ k.</li>" +
              "</ol>",
          });
        }
      ),
    ];
  }

  EX.registry.add({
    id: "gp-p3-22-01-q4",
    num: "4",
    subject: "Grafos",
    section: "Prova 3 · 2022/1",
    title: "Horários por coloração (K₄,₄)",
    type: "computacional",
    tags: ["coloração", "número cromático", "horários", "bipartido"],
    hubDesc: "Modelar conflito de disciplinas e obter χ = 2 via K_{4,4}.",
    statement:
      "<p>No problema de programação de horários de disciplinas, dadas as matrículas dos alunos em disciplinas, " +
      "é necessário determinar os horários para as disciplinas de forma que os alunos assistam às aulas sem que haja " +
      "conflito de horários e que a quantidade de horários (slots) seja a menor possível. Considerando o quadro abaixo " +
      "indicando os alunos matriculados por disciplina e que cada disciplina necessita de apenas um horário (isto é, um único slot), pede-se:</p>" +
      "<ol>" +
      "<li>Forneça um modelo para o problema utilizando grafos (tipo, vértices, arestas, problema a resolver e métodos).</li>" +
      "<li>Determine o número mínimo de horários para o cenário descrito na tabela.</li>" +
      "</ol>" +
      "<p>Tabela (X = matrícula):</p>" +
      "<table class='ex-table'><thead><tr>" +
      "<th>Disciplina</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th>" +
      "<th>9</th><th>10</th><th>11</th><th>12</th><th>13</th><th>14</th><th>15</th><th>16</th>" +
      "</tr></thead><tbody>" +
      "<tr><td>Matemática</td><td>X</td><td></td><td></td><td></td><td></td><td></td><td></td><td>X</td><td></td><td></td><td></td><td>X</td><td></td><td></td><td>X</td><td></td></tr>" +
      "<tr><td>Português</td><td>X</td><td></td><td></td><td>X</td><td></td><td></td><td></td><td></td><td></td><td></td><td>X</td><td></td><td></td><td></td><td></td><td>X</td></tr>" +
      "<tr><td>Inglês</td><td></td><td></td><td></td><td></td><td></td><td>X</td><td>X</td><td></td><td></td><td>X</td><td></td><td></td><td></td><td></td><td>X</td><td></td></tr>" +
      "<tr><td>Geografia</td><td></td><td></td><td></td><td>X</td><td>X</td><td></td><td>X</td><td></td><td>X</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>" +
      "<tr><td>História</td><td></td><td></td><td>X</td><td></td><td></td><td></td><td></td><td></td><td></td><td>X</td><td></td><td></td><td></td><td>X</td><td></td><td>X</td></tr>" +
      "<tr><td>Física</td><td></td><td></td><td>X</td><td></td><td>X</td><td></td><td></td><td></td><td></td><td></td><td></td><td>X</td><td>X</td><td></td><td></td><td></td></tr>" +
      "<tr><td>Química</td><td></td><td>X</td><td></td><td></td><td></td><td></td><td></td><td>X</td><td>X</td><td></td><td></td><td></td><td></td><td>X</td><td></td><td></td></tr>" +
      "<tr><td>Biologia</td><td></td><td>X</td><td></td><td></td><td></td><td>X</td><td></td><td></td><td></td><td></td><td>X</td><td></td><td>X</td><td></td><td></td><td></td></tr>" +
      "</tbody></table>",
    provenance: {
      kind: "prova",
      sourceId: "p3-22-01-q4",
      label: "3ª avaliação 2022/1 · Q4",
      exam: "p3-22-01",
      item: "q4",
    },
    answers: { chi: 2, slots: 2 },
    parts: [{ label: "Resolução", build: build }],
  });
})();
