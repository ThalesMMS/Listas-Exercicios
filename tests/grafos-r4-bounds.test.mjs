/*
 * grafos-r4-bounds.test.mjs — viewBox dos SVGs das sessões R4 (issue #5).
 * Carrega o fragmento r4.json sobre Guia-de-Grafos e acusa overflow/vazio.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {
  loadGrafosCollection,
  collectBoundIssues,
  makeEl,
  injectFragmentIfAbsent,
} from "./_grafos-harness.mjs";

const FRAGMENT = "Guia-de-Grafos/js/manifest-fragments/r4.json";
const R4_IDS = new Set([
  "gr-modelagem",
  "gr-definicao",
  "gr-isomorfismo",
  "gr-representacao",
  "gr-passeio-conectividade",
  "gr-arvores",
  "gr-planaridade",
]);

const { specs, SvgSurface } = loadGrafosCollection("Guia-de-Grafos");
const frag = JSON.parse(readFileSync(FRAGMENT, "utf8"));
injectFragmentIfAbsent("Guia-de-Grafos", frag);

const r4 = specs.filter((s) => R4_IDS.has(s.id));
assert.equal(r4.length, R4_IDS.size, "all R4 sessions should be loaded via fragment");

const { problems, checked } = collectBoundIssues(r4, { SvgSurface, makeEl });
assert.equal(problems.length, 0, "R4 SVG overflow/empty:\n" + problems.join("\n"));
assert.ok(checked > 0, "R4 should render at least one SVG step");

console.log(`Grafos R4 bounds checks passed (${checked} svg renders within viewBox).`);
