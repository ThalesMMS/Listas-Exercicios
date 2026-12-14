/* Lista E, Q4 — Thompson completo, subconjuntos e refinamento de partições. */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;

  // Árvore sintática explícita: a construção não simplifica a regex de entrada.
  var inputs = [
    { pattern: "(ab|ac)*", alphabet: ["a", "b", "c"],
      ast: ["star", ["or", ["cat", "a", "b"], ["cat", "a", "c"]]],
      note: "ab e ac são ramos distintos no Thompson. Só na minimização os comportamentos equivalentes são fundidos.",
      examples: "Aceita ε, ab, ac e abac. Rejeita a, aab e abc." },
    { pattern: "(0|1)*11001*", alphabet: ["0", "1"],
      ast: ["cat", ["star", ["or", "0", "1"]], "1", "1", "0", "0", ["star", "1"]],
      note: "O trecho fixo é 1100, seguido apenas de 1s. Um novo 1100 pode substituir o anterior como testemunha; por isso os três estados finais guardam progressos diferentes.",
      examples: "Aceita 1100, 11001 e 110011100. Rejeita 1101 e 11000." },
    { pattern: "(01|10|00)*11", alphabet: ["0", "1"],
      ast: ["cat", ["star", ["or", ["or", ["cat", "0", "1"], ["cat", "1", "0"]], ["cat", "0", "0"]]], "1", "1"],
      note: "A união de três ramos é construída como duas uniões binárias. Os pares anteriores ao 11 final devem ser 01, 10 ou 00, alinhados desde o início.",
      examples: "Aceita 11, 0011, 0111 e 1011. Rejeita 111, 1111 e 1100." }
  ];
  function thompson(ast) {
    var nfa = { count: 0, start: null, final: null, edges: [], fragments: [] };
    function state() { return nfa.count++; }
    function edge(a, symbol, b) { nfa.edges.push([a, symbol, b]); }
    function build(node) {
      var start, end, children, i, op = typeof node === "string" ? "literal" : node[0];
      var epsilonBefore;
      if (op === "literal") {
        start = state(); end = state(); edge(start, node, end); children = [];
      } else {
        children = node.slice(1).map(build);
        epsilonBefore = nfa.edges.length;
        if (op === "cat") {
          start = children[0].start; end = children[children.length - 1].end;
          for (i = 1; i < children.length; i++) edge(children[i - 1].end, "ε", children[i].start);
        } else if (op === "or") {
          start = state(); end = state();
          children.forEach(function (c) { edge(start, "ε", c.start); edge(c.end, "ε", end); });
        } else if (op === "star") {
          start = state(); end = state();
          edge(start, "ε", children[0].start); edge(start, "ε", end);
          edge(children[0].end, "ε", children[0].start); edge(children[0].end, "ε", end);
        } else { throw new Error("Operador de Thompson desconhecido: " + op); }
      }
      var name = op === "literal" ? node : op + "(" + children.map(function (c) { return c.name; }).join(", ") + ")";
      nfa.fragments.push({ name: name, start: start, end: end,
        added: op === "literal" ? [[start, node, end]] : nfa.edges.slice(epsilonBefore) });
      return { start: start, end: end, name: name };
    }
    var root = build(ast); nfa.start = root.start; nfa.final = root.end;
    return nfa;
  }
  function closure(nfa, seeds) {
    var seen = new Set(seeds), queue = Array.from(seen);
    for (var i = 0; i < queue.length; i++) {
      nfa.edges.forEach(function (e) {
        if (e[0] === queue[i] && e[1] === "ε" && !seen.has(e[2])) {
          seen.add(e[2]); queue.push(e[2]);
        }
      });
    }
    return Array.from(seen).sort(function (a, b) { return a - b; });
  }
  function determinize(nfa, alphabet) {
    var states = [], index = new Map();
    function intern(members) {
      var key = members.join(",");
      if (!index.has(key)) {
        index.set(key, states.length);
        states.push({ members: members, accepting: members.indexOf(nfa.final) !== -1, next: [] });
      }
      return index.get(key);
    }
    intern(closure(nfa, [nfa.start]));
    for (var i = 0; i < states.length; i++) {
      var current = states[i];
      current.next = alphabet.map(function (symbol) {
        var moved = nfa.edges.filter(function (e) { return e[1] === symbol && current.members.indexOf(e[0]) !== -1; })
          .map(function (e) { return e[2]; });
        return intern(closure(nfa, moved));
      });
    }
    return { start: 0, states: states, alphabet: alphabet };
  }
  // Refinamento de Moore: separam-se os blocos pela assinatura dos destinos.
  function minimize(dfa) {
    var ids = dfa.states.map(function (_, i) { return i; });
    var groups = [ids.filter(function (i) { return !dfa.states[i].accepting; }), ids.filter(function (i) { return dfa.states[i].accepting; })]
      .filter(function (g) { return g.length; });
    var history = [groups];
    function membership(partition) {
      var result = []; partition.forEach(function (g, i) { g.forEach(function (q) { result[q] = i; }); });
      return result;
    }
    while (true) {
      var block = membership(groups), next = [];
      groups.forEach(function (group) {
        var buckets = new Map();
        group.forEach(function (q) {
          var key = dfa.states[q].next.map(function (target) { return block[target]; }).join(",");
          if (!buckets.has(key)) buckets.set(key, []);
          buckets.get(key).push(q);
        });
        buckets.forEach(function (g) { next.push(g); });
      });
      if (next.length === groups.length) break;
      groups = next; history.push(groups);
    }
    var owner = membership(groups), order = [owner[dfa.start]], renumber = new Map([[order[0], 0]]);
    for (var p = 0; p < order.length; p++) {
      dfa.states[groups[order[p]][0]].next.forEach(function (q) {
        var g = owner[q];
        if (!renumber.has(g)) { renumber.set(g, order.length); order.push(g); }
      });
    }
    return { start: 0, alphabet: dfa.alphabet, history: history,
      states: order.map(function (g) {
        var representative = dfa.states[groups[g][0]];
        return { members: groups[g], accepting: representative.accepting,
          next: representative.next.map(function (q) { return renumber.get(owner[q]); }) };
      }) };
  }
  C.thompsonExamples = inputs.map(function (input) {
    var nfa = thompson(input.ast), dfa = determinize(nfa, input.alphabet);
    return { pattern: input.pattern, alphabet: input.alphabet, note: input.note, examples: input.examples,
      nfa: nfa, dfa: dfa, minimum: minimize(dfa) };
  });
  function setText(values, prefix) {
    return values.length ? "{" + values.map(function (x) { return (prefix || "") + x; }).join(", ") + "}" : "∅";
  }
  function edgeText(e) { return "q" + e[0] + " —" + e[1] + "→ q" + e[2]; }
  function buildSteps(example) {
    var nfa = example.nfa, dfa = example.dfa, minimum = example.minimum, alphabet = example.alphabet;
    return [
      C.tableStep({ title: "Thompson: regras e convenção", body: "<p>Aplicamos Thompson à expressão original, sem compactar estados. Cada fragmento tem uma entrada e uma saída; a concatenação é ligada por ε (não fundimos as extremidades).</p>",
        headers: ["operação", "construção"], rows: [
          ["símbolo x", "dois estados: entrada —x→ saída"],
          ["concatenação rs", "saída de r —ε→ entrada de s"],
          ["união r|s", "nova entrada e saída; quatro arestas ε"],
          ["fecho r*", "nova entrada e saída; ε para entrar, pular, repetir e sair"]
        ] }),
      C.tableStep({ title: "(a) Fragmentos: " + example.pattern, body: "<p>Os fragmentos são montados de dentro para fora. <code>cat</code> é concatenação, <code>or</code> é união e <code>star</code> é fecho. Cada linha mostra somente as arestas adicionadas naquele passo.</p>",
        headers: ["fragmento", "entrada / saída", "arestas novas"],
        rows: nfa.fragments.map(function (f) { return [f.name, "q" + f.start + " / q" + f.end, f.added.map(edgeText).join("; ")]; }) }),
      C.tableStep({ title: "(a) AFN completo, incluindo ε", body: "<p>São " + nfa.count + " estados. Inicial: q" + nfa.start + ". Único final: q" + nfa.final + ". Transições ausentes significam conjunto vazio; o final não tem saída.</p>",
        headers: ["estado"].concat(alphabet, ["ε"]),
        rows: Array.from({ length: nfa.count }, function (_, q) {
          return [(q === nfa.start ? "→ " : "") + (q === nfa.final ? "* " : "") + "q" + q].concat(alphabet.concat(["ε"]).map(function (a) {
            return setText(nfa.edges.filter(function (e) { return e[0] === q && e[1] === a; }).map(function (e) { return e[2]; }), "q");
          }));
        }) }),
      C.domStep("(b) Fecho inicial e regra dos subconjuntos", "<p>O fecho segue zero ou mais arestas ε. Cada conjunto distinto vira um estado novo; só conjuntos idênticos podem ser reaproveitados nesta etapa.</p>",
        C.codeHtml("Q0 = ε-fecho({q" + nfa.start + "}) = " + setText(dfa.states[0].members, "q") +
          "\nδ(Q, x) = ε-fecho(move(Q, x))\nQ é final ⇔ q" + nfa.final + " ∈ Q") +
        "<p>Exploramos os conjuntos em largura, na ordem dos símbolos da tabela. ∅, quando alcançado, é o estado morto.</p>"),
      C.tableStep({ title: "(b) Todos os subconjuntos alcançáveis", body: "<p>Esta é a determinização do AFN de Thompson acima, antes de qualquer minimização. → marca o inicial; * marca aceitação.</p>",
        headers: ["estado", "conjunto"].concat(alphabet),
        rows: dfa.states.map(function (s, i) { return [(i === 0 ? "→ " : "") + (s.accepting ? "* " : "") + "Q" + i, setText(s.members, "q")]
          .concat(s.next.map(function (q) { return "Q" + q; })); }) }),
      C.tableStep({ title: "(c) Refinamento das partições", body: "<p>Começamos separando finais e não finais. Em cada rodada, estados do mesmo bloco se separam quando algum símbolo leva a blocos diferentes. A última partição é estável: nenhum par restante é distinguível por sufixo.</p><p>Esta implementação usa refinamento de Moore, não a estratégia otimizada de Hopcroft.</p>",
        headers: ["rodada", "blocos de estados do AFD"],
        rows: minimum.history.map(function (groups, i) { return ["P" + i, groups.map(function (g) { return setText(g, "Q"); }).join(" | ")]; }) }),
      C.tableStep({ title: "(c) AFD mínimo total", body: "<p>Cada M representa um bloco da última partição. São " + minimum.states.length + " estados, contando o morto quando ele existe. Todos são alcançáveis.</p>",
        headers: ["estado", "bloco"].concat(alphabet),
        rows: minimum.states.map(function (s, i) { return [(i === 0 ? "→ " : "") + (s.accepting ? "* " : "") + "M" + i, setText(s.members, "Q")]
          .concat(s.next.map(function (q) { return "M" + q; })); }) }),
      { title: "Diagrama do mínimo", body: "<p>" + EX.util.escapeHtml(example.note) + "</p>", visual: {
        type: "svg", view: [760, 420], draw: function (svg) {
          var states = minimum.states.map(function (s, i) {
            var angle = Math.PI + 2 * Math.PI * i / minimum.states.length;
            return { id: "M" + i, accepting: s.accepting, x: 380 + 260 * Math.cos(angle), y: 210 + 145 * Math.sin(angle) };
          });
          var transitions = [];
          minimum.states.forEach(function (s, i) {
            var labels = {};
            s.next.forEach(function (q, a) { labels[q] = (labels[q] || []).concat(alphabet[a]); });
            Object.keys(labels).forEach(function (q) { transitions.push({ from: "M" + i, to: "M" + q, label: labels[q].join(", ") }); });
          });
          EX.Diagram.automaton(svg, { start: "M0", states: states, transitions: transitions }, { view: [760, 420] });
        }
      } },
      C.domStep("Resposta: " + example.pattern, "<p>" + EX.util.escapeHtml(example.examples) + "</p>",
        C.codeHtml("Thompson: " + nfa.count + " estados\nSubconjuntos: " + dfa.states.length + " estados\nAFD mínimo total: " + minimum.states.length + " estados") +
        "<p>Thompson, subconjuntos e minimização são etapas distintas. As tabelas documentam cada transformação, sem substituir o AFN solicitado por um autômato compacto sem derivação.</p>")
    ];
  }
  EX.registry.add({
    id: "e-q04-thompson-subconjuntos", num: "4", subject: "Compiladores - Lista E",
    section: "Regex → AFD", title: "Thompson, subconjuntos e mínimo",
    type: "computacional", tags: ["lexico", "thompson", "subconjuntos", "afd"],
    hubDesc: "Construir os três AFNs de Thompson completos, determinizar e minimizar com tabelas verificáveis.",
    statement: "<p>(Cooper and Torczon 2ed, cap. 2, ex. 7) Considere as três expressões regulares:</p>" +
      "<pre class='formula'>(ab | ac)*     (0 | 1)* 1100 1*     (01 | 10 | 00)* 11</pre>" +
      "<ol type='a'><li>Usando o algoritmo de Thompson, construa um AFN para cada expressão.</li><li>Usando a construção por subconjuntos, converta os AFNs em AFDs.</li><li>Minimize os AFDs.</li></ol>",
    parts: C.thompsonExamples.map(function (example) {
      return { label: example.pattern, build: function () { return buildSteps(example); } };
    })
  });
})();
