/*
 * _grafos-harness.mjs — Harness headless das coleções Guia-de-Grafos e
 * Grafos-Provas (issue #3 / R2).
 *
 * Reusa o shim DOM de _compilers-harness.mjs: carrega o manifesto, executa
 * cada build() e desenha SVG/DOM sem navegador. Acusa IDs duplicados,
 * build() vazio, tipo de visual inválido e exceções de desenho.
 *
 * Não é um *.test.mjs (underscore) para runners não o executarem sozinhos.
 */
import fs from "node:fs";
import path from "node:path";
import { loadCompilersGuides, makeEl, nums } from "./_compilers-harness.mjs";

export { makeEl, nums };

export const GRAFOS_COLLECTIONS = [
  {
    dir: "Guia-de-Grafos",
    title: "Guia de Grafos",
    prefix: "gr-",
    r2Ids: [
      "gr-r2-dirigido",
      "gr-r2-ponderado",
      "gr-r2-multiaresta",
      "gr-r2-busca",
      "gr-r2-caminho-minimo",
      "gr-r2-coloracao",
      "gr-r2-rede-residual",
    ],
    covers: {
      dirigido: "gr-r2-dirigido",
      ponderado: "gr-r2-ponderado",
      multiaresta: "gr-r2-multiaresta",
      busca: "gr-r2-busca",
      "caminho-minimo": "gr-r2-caminho-minimo",
      coloracao: "gr-r2-coloracao",
      "rede-residual": "gr-r2-rede-residual",
    },
  },
  {
    dir: "Grafos-Provas",
    title: "Grafos — Provas",
    prefix: "gp-",
    r2Ids: ["gp-r2-q1", "gp-r2-q2", "gp-r2-q3", "gp-r2-q4", "gp-r2-q5", "gp-r2-q6", "gp-r2-q7"],
    covers: {
      dirigido: "gp-r2-q1",
      ponderado: "gp-r2-q2",
      multiaresta: "gp-r2-q3",
      busca: "gp-r2-q4",
      "caminho-minimo": "gp-r2-q5",
      coloracao: "gp-r2-q6",
      "rede-residual": "gp-r2-q7",
    },
  },
];

export const ALLOWED_VISUALS = new Set(["svg", "dom", "none", "plane"]);

const PLANE_STUB = {
  point() {},
  line() {},
  text() {},
  base() {},
  setBounds() {},
  fit() {},
  rect() {},
  circle() {},
};

export function loadGrafosCollection(dir) {
  return loadCompilersGuides(dir);
}

export function auditSpecs(specs, ctx) {
  const SvgSurface = ctx.SvgSurface;
  const make = ctx.makeEl || makeEl;
  const report = {
    duplicates: [],
    emptyBuilds: [],
    badTypes: [],
    drawErrors: [],
    failures: [],
    stepCount: 0,
  };

  const ids = specs.map((s) => s.id);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) report.duplicates.push(id);
    seen.add(id);
  }

  for (const spec of specs) {
    if (!spec.id) {
      report.failures.push("spec without id");
      continue;
    }
    if (!Array.isArray(spec.parts) || !spec.parts.length) {
      report.failures.push(`${spec.id} has no parts`);
      continue;
    }
    spec.parts.forEach((part, pi) => {
      let steps;
      try {
        steps = part.build();
      } catch (e) {
        report.drawErrors.push(`BUILD ${spec.id} part ${pi}: ${e.message}`);
        return;
      }
      if (!Array.isArray(steps) || !steps.length) {
        report.emptyBuilds.push(`${spec.id} part ${pi}`);
        return;
      }
      steps.forEach((st, i) => {
        report.stepCount++;
        if (typeof st.title !== "string") {
          report.failures.push(`${spec.id} part ${pi} step ${i} needs a string title`);
        }
        const v = st.visual;
        if (!v) return;
        if (v.type && !ALLOWED_VISUALS.has(v.type)) {
          report.badTypes.push(`${spec.id}#${i} type "${v.type}"`);
          return;
        }
        if (v.type === "none") return;
        if (typeof v.draw !== "function") {
          report.failures.push(`${spec.id}#${i} "${st.title}" missing draw()`);
          return;
        }
        try {
          if (v.type === "svg") {
            const s = new SvgSurface(make("svg"));
            if (v.view) s.view(v.view[0], v.view[1]);
            v.draw(s);
          } else if (v.type === "dom") {
            v.draw(make("div"));
          } else if (v.type === "plane") {
            v.draw(PLANE_STUB);
          }
        } catch (e) {
          report.drawErrors.push(`DRAW ${spec.id} part ${pi} step ${i} "${st.title}": ${e.message}`);
        }
      });
    });
  }

  report.failures = report.failures.concat(
    report.duplicates.map((id) => `duplicate id ${id}`),
    report.emptyBuilds.map((x) => `empty build() ${x}`),
    report.badTypes.map((x) => `invalid visual type ${x}`),
    report.drawErrors,
  );
  return report;
}

export function accumulate(el, bb) {
  const a = el.attrs || {};
  const push = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < bb.minX) bb.minX = x;
    if (x > bb.maxX) bb.maxX = x;
    if (y < bb.minY) bb.minY = y;
    if (y > bb.maxY) bb.maxY = y;
  };
  switch (el.tagName) {
    case "rect":
      push(+a.x, +a.y);
      push(+a.x + +a.width, +a.y + +a.height);
      break;
    case "circle":
      push(+a.cx - +a.r, +a.cy - +a.r);
      push(+a.cx + +a.r, +a.cy + +a.r);
      break;
    case "ellipse":
      push(+a.cx - +a.rx, +a.cy - +a.ry);
      push(+a.cx + +a.rx, +a.cy + +a.ry);
      break;
    case "line":
      push(+a.x1, +a.y1);
      push(+a.x2, +a.y2);
      break;
    case "text":
      push(+a.x, +a.y);
      break;
    case "polygon":
    case "polyline": {
      const ns = nums(a.points);
      for (let i = 0; i + 1 < ns.length; i += 2) push(ns[i], ns[i + 1]);
      break;
    }
    case "path": {
      const ns = nums(a.d);
      for (let i = 0; i + 1 < ns.length; i += 2) push(ns[i], ns[i + 1]);
      break;
    }
  }
  (el.childNodes || []).forEach((c) => accumulate(c, bb));
}

export function collectBoundIssues(specs, ctx, margin) {
  const MARGIN = margin == null ? 6 : margin;
  const SvgSurface = ctx.SvgSurface;
  const make = ctx.makeEl || makeEl;
  const problems = [];
  let checked = 0;

  for (const spec of specs) {
    (spec.parts || []).forEach((part) => {
      let steps;
      try {
        steps = part.build();
      } catch (e) {
        problems.push(`${spec.id} BUILD ${e.message}`);
        return;
      }
      (steps || []).forEach((st, i) => {
        const v = st.visual;
        if (!v || v.type !== "svg" || typeof v.draw !== "function") return;
        const svgEl = make("svg");
        const s = new SvgSurface(svgEl);
        if (v.view) s.view(v.view[0], v.view[1]);
        v.draw(s);
        checked++;
        const vb = nums(svgEl.attrs.viewBox || "0 0 1000 700");
        const W = vb[2], H = vb[3];
        const bb = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
        accumulate(svgEl, bb);
        if (bb.minX === Infinity) {
          problems.push(`${spec.id}#${i} "${st.title}" — EMPTY svg`);
          return;
        }
        const over = [];
        if (bb.minX < -MARGIN) over.push(`left ${bb.minX.toFixed(0)}`);
        if (bb.minY < -MARGIN) over.push(`top ${bb.minY.toFixed(0)}`);
        if (bb.maxX > W + MARGIN) over.push(`right ${bb.maxX.toFixed(0)}>${W}`);
        if (bb.maxY > H + MARGIN) over.push(`bottom ${bb.maxY.toFixed(0)}>${H}`);
        if (over.length) problems.push(`${spec.id}#${i} "${st.title}" [${W}x${H}]: ${over.join(", ")}`);
      });
    });
  }
  return { problems, checked };
}

export function walkFiles(dir, acc) {
  acc = acc || [];
  for (const name of fs.readdirSync(dir)) {
    if (name === ".DS_Store") continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

export const HEX_COLOR = /#[0-9a-fA-F]{3,8}\b/;

export function fragmentScriptPaths(fragment) {
  return (fragment.scripts || []).map((s) => (typeof s === "string" ? s : s.path));
}

/** Carrega scripts do fragmento só se ainda não estiverem no manifesto. */
export function injectFragmentIfAbsent(root, fragment) {
  const manifest = fs.readFileSync(path.join(root, "js/manifest.js"), "utf8");
  const scripts = fragmentScriptPaths(fragment);
  for (const rel of scripts) {
    if (manifest.includes('"' + rel + '"')) continue;
    vm.runInThisContext(fs.readFileSync(path.join(root, rel), "utf8"), { filename: rel });
  }
  return scripts;
}
