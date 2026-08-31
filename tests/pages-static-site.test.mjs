/*
 * pages-static-site.test.mjs — GitHub Pages must publish the static portal.
 *
 * The official pages-build-deployment workflow always runs Jekyll
 * (actions/jekyll-build-pages ignores .nojekyll). Markdown in grafos-fonte
 * uses set notation {{a,c},...} which is invalid Liquid and fails the build,
 * leaving Pages in status "errored".
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";

assert.equal(
  existsSync(".nojekyll"),
  true,
  "root must have .nojekyll so Pages treats the repo as a static site",
);

assert.equal(
  existsSync("_config.yml"),
  true,
  "root must have _config.yml so the Jekyll Actions build excludes Liquid-heavy source trees",
);

const cfg = readFileSync("_config.yml", "utf8");
assert.match(
  cfg,
  /^\s*-\s+grafos-fonte\s*$/m,
  "_config.yml exclude must list grafos-fonte (set notation {{...}} is invalid Liquid)",
);

const index = readFileSync("index.html", "utf8");
assert.match(index, /href="portal\.css"/, "portal.css must be a relative URL (project Pages live under /Listas-Exercicios-dev/)");
assert.doesNotMatch(index, /href=["']\/(?:portal\.css|css\/)/, "absolute /css or /portal.css breaks GitHub project Pages");
assert.match(index, /src="portal\.js"/, "portal.js must be a relative URL");
assert.match(index, /class="card"/, "portal must ship cards in the HTML (not a SPA)");
assert.match(index, /Guia-de-Grafos/, "portal must include the Grafos guide card");
assert.match(index, /Grafos-Provas/, "portal must include the Grafos provas card");

const files = execSync("git ls-files -z", { maxBuffer: 1e8 })
  .toString("utf8")
  .split("\0")
  .filter(Boolean);

const excludedPrefixes = ["grafos-fonte/"];
const pageLike = /\.(md|markdown|html)$/i;
const liquidOpen = /\{\{/;
const hazards = [];
for (const f of files) {
  if (!pageLike.test(f)) continue;
  if (excludedPrefixes.some((p) => f.startsWith(p))) continue;
  let s;
  try {
    s = readFileSync(f, "utf8");
  } catch {
    continue;
  }
  if (liquidOpen.test(s)) hazards.push(f);
}
assert.deepEqual(
  hazards,
  [],
  "Jekyll will fail Pages if {{ appears in markdown/html outside excluded trees:\n" +
    hazards.map((p) => "  " + p).join("\n"),
);

console.log("GitHub Pages static-site guards passed.");
