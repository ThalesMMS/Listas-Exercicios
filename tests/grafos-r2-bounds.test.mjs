/*
 * grafos-r2-bounds.test.mjs — Layout: nós, arestas e rótulos das coleções de
 * Grafos ficam dentro do viewBox declarado (issue #3 / R2).
 */
import assert from "node:assert/strict";
import {
  GRAFOS_COLLECTIONS,
  loadGrafosCollection,
  collectBoundIssues,
  makeEl,
} from "./_grafos-harness.mjs";

let total = 0;

for (const col of GRAFOS_COLLECTIONS) {
  const { specs, SvgSurface } = loadGrafosCollection(col.dir);
  const { problems, checked } = collectBoundIssues(specs, { SvgSurface, makeEl });
  assert.equal(problems.length, 0, `${col.dir} SVG overflow/empty:\n` + problems.join("\n"));
  assert.ok(checked > 0, `${col.dir} should render at least one SVG step`);
  total += checked;
}

console.log(`Grafos R2 bounds checks passed (${total} svg renders within viewBox).`);
