/*
 * tp1-tp2-sessions.test.mjs — Smoke + correctness locks for the PA1/PA2 sessions.
 */
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");

const portal = read("index.html");
assert.ok(portal.includes('href="TP1-Compiladores/index.html"'), "portal must link TP1");
assert.ok(portal.includes('href="TP2-Compiladores/index.html"'), "portal must link TP2");
assert.ok(
  portal.indexOf("TP1-Compiladores") < portal.indexOf("TP2-Compiladores") &&
    portal.indexOf("TP2-Compiladores") < portal.indexOf("TP4-Compiladores"),
  "portal cards must be TP1, TP2, then TP4",
);

const bundle = read("scripts/build-app-web.mjs");
assert.ok(bundle.includes('"TP1-Compiladores"') && bundle.includes('"TP2-Compiladores"'));

function assertSession(root, kitNs, files) {
  const manifest = read(`${root}/js/manifest.js`);
  const index = read(`${root}/index.html`);
  const question = read(`${root}/question.html`);
  assert.ok(index.includes("css/sessao.css"));
  assert.ok(question.includes("css/sessao.css"));
  assert.ok(!manifest.includes("fetch(") && !manifest.includes("import "));
  for (const f of files) {
    const path = `${root}/${f}`;
    assert.ok(existsSync(path), `missing ${path}`);
    const src = read(path);
    if (f.endsWith(".js")) {
      assert.ok(!/\bfetch\s*\(/.test(src), `${path} must not fetch`);
      assert.ok(!/^import /m.test(src), `${path} must not use ES modules`);
    }
    if (f.endsWith(".js") && /\/t\d/.test(f)) {
      assert.ok(src.includes("EX.registry.add"), `${path} must register a session`);
      assert.ok(src.includes('"use strict"'));
    }
  }
  const kit = read(`${root}/js/${kitNs}/kit.js`);
  assert.ok(kit.includes("escapeHtml") || kit.includes("U.escapeHtml"));
}

assertSession("TP1-Compiladores", "tp1", [
  "README.md",
  "js/tp1/kit.js",
  "js/tp1/t00-overview.js",
  "js/tp1/t01-stack-machine.js",
  "js/tp1/t02-cool-io-main.js",
  "js/tp1/t03-push-eval-ops.js",
  "js/tp1/t04-atoi-stack-cl.js",
  "js/tp1/t05-common-bugs.js",
  "js/tp1/t06-spim-workflow.js",
  "js/tp1/t07-exam-qa.js",
  "tp1-compiladores-ground-truth/00-overview.md",
  "tp1-compiladores-ground-truth/07-exam-qa.md",
]);

assertSession("TP2-Compiladores", "tp2", [
  "README.md",
  "js/tp2/kit.js",
  "js/tp2/t00-overview.js",
  "js/tp2/t01-flex-states.js",
  "js/tp2/t02-tokens-keywords.js",
  "js/tp2/t03-comments.js",
  "js/tp2/t04-strings.js",
  "js/tp2/t05-errors-recovery.js",
  "js/tp2/t06-testing-reference.js",
  "js/tp2/t07-exam-qa.js",
  "tp2-compiladores-ground-truth/00-overview.md",
  "tp2-compiladores-ground-truth/07-exam-qa.md",
]);

const tp1Ops = read("TP1-Compiladores/js/tp1/t03-push-eval-ops.js");
const tp1Overview = read("TP1-Compiladores/js/tp1/t00-overview.js");
const tp1Gt = read("TP1-Compiladores/tp1-compiladores-ground-truth/00-overview.md");
assert.ok(tp1Overview.includes("não é um compilador") || tp1Overview.includes("não é fase"));
assert.ok(tp1Ops.includes("[s, 2, +, 1]") || tp1Ops.includes("[s, 2, +, 1]".replace(/ /g, "")));
assert.ok(tp1Gt.includes("do not call abort") || tp1Gt.includes("abort()"));
assert.ok(
  /empilha o comando/.test(tp1Overview) || /push the command/.test(tp1Gt),
  "PA1 must treat + and s as pushed items",
);

const tp2Err = read("TP2-Compiladores/js/tp2/t05-errors-recovery.js");
const tp2Str = read("TP2-Compiladores/js/tp2/t04-strings.js");
const tp2Tok = read("TP2-Compiladores/js/tp2/t02-tokens-keywords.js");
const official = [
  "Unmatched *)",
  "EOF in comment",
  "EOF in string constant",
  "Unterminated string constant",
  "String contains null character",
  "String constant too long",
];
for (const msg of official) {
  assert.ok(tp2Err.includes(msg), `TP2 errors must include ${msg}`);
}
assert.ok(!tp2Err.includes("EOF in a comment"), "must use official EOF in comment string");
assert.ok(tp2Str.includes("1024") && tp2Str.includes("MAX_STR_CONST"));
assert.ok(tp2Tok.includes("BOOL_CONST") && tp2Tok.includes("TYPEID") && tp2Tok.includes("self"));
assert.ok(tp2Tok.includes("não são keywords") || tp2Tok.includes("não</b> são keywords"));

console.log("TP1/TP2 session checks passed.");
