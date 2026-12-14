/*
 * tp1-tp2-render.test.mjs — Headless build/draw of every TP1/TP2 step.
 */
import assert from "node:assert/strict";
import { loadCompilersGuides, makeEl } from "./_compilers-harness.mjs";

const ROOTS = [
  { root: "TP1-Compiladores", min: 8 },
  { root: "TP2-Compiladores", min: 8 },
];

const failures = [];
let totalSteps = 0;

for (const { root, min } of ROOTS) {
  const { specs, SvgSurface } = loadCompilersGuides(root);
  assert.ok(specs.length >= min, `${root}: expected >= ${min} sessions, got ${specs.length}`);
  for (const spec of specs) {
    assert.ok(spec.statement, `${root}/${spec.id} needs a statement`);
    for (const part of spec.parts) {
      let steps;
      try {
        steps = part.build();
      } catch (e) {
        failures.push(`BUILD ${root}/${spec.id} [${part.label}]: ${e.message}`);
        continue;
      }
      assert.ok(Array.isArray(steps) && steps.length, `${root}/${spec.id} ${part.label} must return steps`);
      for (const st of steps) {
        totalSteps++;
        const v = st.visual;
        if (!v || typeof v.draw !== "function") continue;
        try {
          if (v.type === "svg") {
            const s = new SvgSurface(makeEl("svg"));
            if (v.view) s.view(v.view[0], v.view[1]);
            v.draw(s);
          } else if (v.type === "dom") {
            v.draw(makeEl("div"));
          }
        } catch (e) {
          failures.push(`DRAW ${root}/${spec.id} "${st.title}": ${e.message}`);
        }
      }
    }
  }
}

assert.equal(failures.length, 0, "TP1/TP2 render failures:\n" + failures.join("\n"));
assert.equal(totalSteps, 111, `expected 111 steps, got ${totalSteps}`);
console.log(`TP1/TP2 render checks passed (${totalSteps} steps).`);
