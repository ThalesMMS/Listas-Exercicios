/* Regressões matemáticas dos modelos usados nas próprias respostas E/F.
 * Executar: node --test tests/compilers-ef-corrections.test.mjs
 * O smoke abaixo valida builders/callbacks, não layout num navegador real.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));
const specs = [];
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const C = {
  codeHtml: text => "<pre>" + escapeHtml(text) + "</pre>"
};
C.domStep = (title, body, html) => ({ title, body, html, visual: { type: "dom", draw: host => { host.innerHTML = html; } } });
C.tableStep = s => ({ ...C.domStep(s.title, s.body, ""), table: s });
C.codeStep = s => ({ ...C.domStep(s.title, s.body, C.codeHtml(s.code)), code: s.code });
C.box = (_svg, x, y, w, h) => [x, y, w, h].forEach(n => assert.ok(Number.isFinite(n)));
C.tape = (_svg, tokens) => tokens.forEach(t => assert.ok(t.lexeme && t.label));
const EX = {
  Compilers: C, util: { escapeHtml }, registry: { add: spec => specs.push(spec) },
  Diagram: { automaton: (_svg, model) => {
    const ids = new Set(model.states.map(s => s.id));
    assert.ok(ids.has(model.start));
    assert.equal(ids.size, model.states.length);
    for (const s of model.states) assert.ok(Number.isFinite(s.x) && Number.isFinite(s.y));
    for (const e of model.transitions) assert.ok(ids.has(e.from) && ids.has(e.to) && e.label);
  } }
};
const context = vm.createContext({ window: { EX } });
for (const [list, numbers] of [["E", [1, 4, 5, 6]], ["F", [1, 3]]]) {
  for (const n of numbers) {
    const path = `Compiladores-Lista-${list}/js/questions/compiladores/lista-${list.toLowerCase()}-q${String(n).padStart(2, "0")}.js`;
    vm.runInContext(readFileSync(root + path, "utf8"), context, { filename: path });
  }
}
const plain = value => JSON.parse(JSON.stringify(value));
const specById = id => specs.find(s => s.id === id);
function* words(alphabet, max) {
  let layer = [""];
  yield "";
  for (let n = 1; n <= max; n++) {
    layer = layer.flatMap(w => alphabet.map(a => w + a));
    yield* layer;
  }
}
function acceptsDiagram(model, word) {
  let active = new Set([model.start]);
  for (const a of word) active = new Set(model.transitions.filter(e => active.has(e.from) && e.label.split(/,\s*/).includes(a)).map(e => e.to));
  return model.states.some(s => s.accepting && active.has(s.id));
}
function acceptsDfa(dfa, word) {
  let q = dfa.start;
  for (const a of word) q = dfa.states[q].next[dfa.alphabet.indexOf(a)];
  return !!dfa.states[q].accepting;
}

// Implementação independente do fecho: usada tanto para verificar as tabelas
// quanto para comparar o AFN (implicitamente determinizado) ao AFD de referência.
function close(nfa, seeds) {
  const result = new Set(seeds);
  let changed = true;
  while (changed) {
    changed = false;
    for (const [from, symbol, to] of nfa.edges) {
      if (symbol === "ε" && result.has(from) && !result.has(to)) { result.add(to); changed = true; }
    }
  }
  return [...result].sort((a, b) => a - b);
}
function move(nfa, members, symbol) {
  return close(nfa, nfa.edges.filter(e => members.includes(e[0]) && e[1] === symbol).map(e => e[2]));
}
function reference(alphabet, transitions, finals) {
  return { start: 0, alphabet, states: transitions.map((next, i) => ({ next, accepting: finals.includes(i) })) };
}
const referenceDfas = [
  reference(["a", "b", "c"], [[1, 2, 2], [2, 0, 0], [2, 2, 2]], [0]),
  reference(["0", "1"], [[0, 1], [0, 2], [3, 2], [4, 1], [0, 5], [0, 6], [3, 6]], [4, 5, 6]),
  reference(["0", "1"], [[1, 2], [0, 0], [0, 3], [4, 4], [4, 4]], [3])
];
function equivalentDfas(a, b) {
  const queue = [[a.start, b.start, ""]], seen = new Set();
  for (const [x, y, witness] of queue) {
    const key = x + "," + y;
    if (seen.has(key)) continue;
    seen.add(key);
    assert.equal(!!a.states[x].accepting, !!b.states[y].accepting, "contraexemplo: " + JSON.stringify(witness));
    a.alphabet.forEach((symbol, i) => queue.push([a.states[x].next[i], b.states[y].next[i], witness + symbol]));
  }
}
function equivalentNfa(nfa, dfa) {
  const queue = [[close(nfa, [nfa.start]), dfa.start, ""]], seen = new Set();
  for (const [members, q, witness] of queue) {
    const key = members.join(",") + "/" + q;
    if (seen.has(key)) continue;
    seen.add(key);
    assert.equal(members.includes(nfa.final), !!dfa.states[q].accepting, "AFN: " + JSON.stringify(witness));
    dfa.alphabet.forEach((symbol, i) => queue.push([move(nfa, members, symbol), dfa.states[q].next[i], witness + symbol]));
  }
}
function distinguishable(dfa, first, second) {
  const queue = [[first, second]], seen = new Set();
  for (const [a, b] of queue) {
    if (dfa.states[a].accepting !== dfa.states[b].accepting) return true;
    const key = a + "," + b;
    if (seen.has(key)) continue;
    seen.add(key);
    dfa.alphabet.forEach((_, i) => queue.push([dfa.states[a].next[i], dfa.states[b].next[i]]));
  }
  return false;
}

const EPS = "ε";
function analyze(grammar, start) {
  const nts = Object.keys(grammar), first = {}, follow = {};
  for (const nt of nts) { first[nt] = new Set(); follow[nt] = new Set(); }
  follow[start].add("$");
  const add = (set, items) => { const old = set.size; for (const x of items) set.add(x); return set.size !== old; };
  function firstSequence(rhs) {
    const out = new Set();
    for (const s of rhs) {
      const f = first[s] || new Set([s]);
      for (const token of f) if (token !== EPS) out.add(token);
      if (!f.has(EPS)) return out;
    }
    out.add(EPS); return out;
  }
  let changed;
  do {
    changed = false;
    for (const nt of nts) for (const rhs of grammar[nt]) changed = add(first[nt], firstSequence(rhs)) || changed;
  } while (changed);
  do {
    changed = false;
    for (const nt of nts) for (const rhs of grammar[nt]) rhs.forEach((symbol, i) => {
      if (!follow[symbol]) return;
      const tail = firstSequence(rhs.slice(i + 1));
      changed = add(follow[symbol], [...tail].filter(t => t !== EPS)) || changed;
      if (tail.has(EPS)) changed = add(follow[symbol], follow[nt]) || changed;
    });
  } while (changed);
  const conflicts = [];
  for (const nt of nts) {
    const predictions = grammar[nt].map(rhs => {
      const f = firstSequence(rhs), result = new Set([...f].filter(t => t !== EPS));
      if (f.has(EPS)) add(result, follow[nt]);
      return result;
    });
    predictions.forEach((a, i) => predictions.forEach((b, j) => {
      if (i < j) for (const t of a) if (b.has(t)) conflicts.push([nt, i, j, t]);
    }));
  }
  return { first, follow, conflicts };
}

// Contagem de árvores limitada a 2, por ponto fixo sobre todos os intervalos.
// Suporta recursão à esquerda e ε sem reutilizar um parser das respostas.
function parseCount(grammar, start, tokens) {
  const n = tokens.length, nts = Object.keys(grammar);
  const chart = Object.fromEntries(nts.map(nt => [nt, Array.from({ length: n + 1 }, () => Array(n + 1).fill(0))]));
  let changed = true;
  for (let round = 0; changed; round++) {
    assert.ok(round < 100, "contagem não convergiu");
    changed = false;
    for (const nt of nts) for (let begin = 0; begin <= n; begin++) {
      const totals = Array(n + 1).fill(0);
      for (const rhs of grammar[nt]) {
        let ways = Array(n + 1).fill(0); ways[begin] = 1;
        for (const symbol of rhs) {
          const next = Array(n + 1).fill(0);
          for (let p = begin; p <= n; p++) if (ways[p]) {
            if (chart[symbol]) {
              for (let end = p; end <= n; end++) next[end] = Math.min(2, next[end] + ways[p] * chart[symbol][p][end]);
            } else if (tokens[p] === symbol) next[p + 1] = Math.min(2, next[p + 1] + ways[p]);
          }
          ways = next;
        }
        ways.forEach((count, end) => { totals[end] = Math.min(2, totals[end] + count); });
      }
      for (let end = begin; end <= n; end++) if (chart[nt][begin][end] !== totals[end]) {
        assert.ok(totals[end] >= chart[nt][begin][end]);
        chart[nt][begin][end] = totals[end]; changed = true;
      }
    }
  }
  return chart[start][0][n];
}

test("seis questões mantêm IDs, enunciados, builders e callbacks válidos", () => {
  assert.equal(specs.length, 6);
  assert.equal(new Set(specs.map(s => s.id)).size, 6);
  const svg = { view() {}, arrow() {} };
  let steps = 0;
  for (const spec of specs) {
    assert.ok(spec.statement.length > 100);
    for (const part of spec.parts) {
      const built = part.build(); assert.ok(built.length);
      for (const step of built) {
        assert.ok(step.title && step.body);
        step.visual.draw(step.visual.type === "svg" ? svg : {});
        if (step.table) for (const row of step.table.rows) assert.equal(row.length, step.table.headers.length);
        steps++;
      }
    }
  }
  assert.ok(steps >= 60, `passos construídos: ${steps}`);
});

test("E1: as três respostas correspondem às máquinas; b usa pares alinhados", () => {
  const machines = C.lexicalAutomata;
  assert.equal(acceptsDiagram(machines.b, "011"), false);
  assert.equal(acceptsDiagram(machines.b, "100"), false);
  assert.equal(acceptsDiagram(machines.b, "0111"), true);
  const steps = specById("e-q01-linguagens-automatos").parts[0].build();
  const rows = steps.at(-1).table.rows;
  for (const [i, key] of ["a", "b", "c"].entries()) {
    const alphabet = key === "b" ? ["0", "1"] : ["a", "b"];
    const re = new RegExp("^(?:" + rows[i][1] + ")$");
    for (const w of words(alphabet, 12)) {
      const actual = acceptsDiagram(machines[key], w);
      assert.equal(actual, re.test(w), key + ": " + w);
      if (key === "a") assert.equal(actual, !w.startsWith("b") && !w.includes("bb"));
      if (key === "b") {
        let equalPair = false;
        for (let p = 0; p + 1 < w.length; p += 2) equalPair ||= w[p] === w[p + 1];
        assert.equal(actual, equalPair, "pares: " + w);
      }
    }
  }
});

for (const [i, example] of C.thompsonExamples.entries()) {
  test(`E4: Thompson, subconjuntos e mínimo — ${example.pattern}`, () => {
    const { nfa, dfa, minimum } = plain(example), ref = referenceDfas[i];
    assert.equal(nfa.count, [12, 20, 22][i]);
    assert.equal(minimum.states.length, [3, 7, 5][i]);
    assert.ok(nfa.edges.every(([a, , b]) => a !== nfa.final && b !== nfa.start));
    for (let q = 0; q < nfa.count; q++) {
      const outgoing = nfa.edges.filter(e => e[0] === q);
      assert.ok(outgoing.length <= 2);
      if (outgoing.some(e => e[1] !== EPS)) assert.equal(outgoing.length, 1);
    }
    assert.deepEqual(dfa.states[0].members, close(nfa, [nfa.start]));
    for (const state of dfa.states) {
      assert.deepEqual(state.members, close(nfa, state.members));
      assert.equal(state.accepting, state.members.includes(nfa.final));
      ref.alphabet.forEach((a, col) => assert.deepEqual(dfa.states[state.next[col]].members, move(nfa, state.members, a)));
    }
    equivalentNfa(nfa, ref); // busca completa no produto, não limitada ao tamanho de palavras
    equivalentDfas(dfa, ref);
    equivalentDfas(minimum, ref);
    for (let a = 0; a < minimum.states.length; a++) for (let b = a + 1; b < minimum.states.length; b++) assert.ok(distinguishable(minimum, a, b));
    const regex = new RegExp("^(?:" + example.pattern + ")$");
    for (const word of words(ref.alphabet, 10)) assert.equal(acceptsDfa(minimum, word), regex.test(word), word);
    // A tabela renderizada é construída diretamente a partir do mesmo AFN.
    const rendered = specById("e-q04-thompson-subconjuntos").parts[i].build();
    assert.equal(rendered[2].table.rows.length, nfa.count);
    assert.equal(rendered[4].table.rows.length, dfa.states.length);
    assert.equal(rendered[6].table.rows.length, minimum.states.length);
  });
}

test("E5: 42 itens, 41 tokens, maximal munch e primeiro fechamento do comentário", () => {
  const { source, scan } = C.cScannerExample;
  assert.equal(scan(source, true).length, 42);
  assert.equal(scan(source, false).length, 41);
  assert.deepEqual(plain(scan("if iffy 3.5 ++ + <= <", false).map(t => [t.lexeme, t.label])), [
    ["if", "KW"], ["iffy", "ID"], ["3.5", "FLOAT"], ["++", "OP"], ["+", "OP"], ["<=", "OP"], ["<", "OP"]
  ]);
  for (const comment of ["/**/", "/***/", "/* a\nb ** c */"]) assert.equal(scan(comment, true)[0].lexeme, comment);
  assert.deepEqual(plain(scan("/* a */ int x; /* b */", true).map(t => t.label)), ["COMMENT", "KW", "ID", "SEMI", "COMMENT"]);
  assert.throws(() => scan("/* sem fim", true), /Comentário não terminado/);
  assert.equal(scan(source, false).filter(t => t.lexeme === "updateUppperBound").length, 1);
});

test("F1: as duas gramáticas têm a mesma convenção de átomos e estrelas", () => {
  const { original, predictive } = plain(C.regexSyntaxGrammars);
  assert.equal(analyze(predictive, "E").conflicts.length, 0);
  const cases = [
    ["", false], ["a", true], ["*", false], ["a*", true], ["a**", true], ["a***", true],
    ["(a*)*", true], ["a|bc*", true], ["(a|b)c**", true], ["a|", false], ["|a", false],
    ["()", false], ["a)", false], ["(a", false], ["ε", true], ["∅", true], ["a(ε|∅)", true]
  ];
  for (const [word, expected] of cases) {
    const tokens = [...word].map(c => /[a-z]/.test(c) ? "sym" : c === "ε" ? "eps" : c === "∅" ? "empty" : c);
    assert.equal(parseCount(original, "E", tokens), expected ? 1 : 0, "original: " + word);
    assert.equal(parseCount(predictive, "E", tokens), expected ? 1 : 0, "preditiva: " + word);
  }
});

test("F3: GLC não ambígua, conflito na fatorada e linguagem correta", () => {
  const { unambiguous, factored, balancedOnly } = plain(C.robotGrammars);
  const originalAnalysis = analyze(unambiguous, "S"), factoredAnalysis = analyze(factored, "S");
  assert.deepEqual([...originalAnalysis.follow.D].sort(), ["$", "↑", "↓"].sort());
  assert.ok(originalAnalysis.conflicts.length);
  assert.ok(factoredAnalysis.conflicts.some(c => c[0] === "R" && c[3] === "↑"));
  assert.equal(analyze(balancedOnly, "D").conflicts.length, 0);
  assert.equal(parseCount(factored, "S", [..."↓↓↑"]), 2);
  assert.equal(parseCount(balancedOnly, "D", [..."↓↑↓"]), 0);
  for (const w of words(["↓", "↑"], 8)) {
    let height = 0, valid = true;
    for (const token of w) { height += token === "↓" ? 1 : -1; if (height < 0) valid = false; }
    assert.equal(parseCount(unambiguous, "S", [...w]), valid ? 1 : 0, w);
    assert.equal(parseCount(factored, "S", [...w]) > 0, valid, "fatorada: " + w);
  }
  const text = specById("f-q03-robo-sacola").parts[0].build().map(s => s.title + s.body + (s.html || "")).join("\n");
  assert.ok(text.includes("Prova do lema"));
  assert.ok(text.includes("não admite outra GLC LL(1)"));
  // A prova geral está no texto; a enumeração finita acima não a substitui.
});

test("E6: contexto de escopo sem impor lexer hack a todo compilador C", () => {
  const text = specById("e-q06-typedef-scanner").parts[0].build().map(s => s.title + s.body + (s.html || "")).join("\n");
  assert.ok(text.includes("Estratégia 1: lexer hack"));
  assert.ok(text.includes("Estratégia 2: resolver no parser"));
  assert.ok(text.includes("Clang"));
  assert.ok(text.includes("mesmo escopo") && text.includes("bloco interno"));
});
