/*
 * kit.js — Namespace EX.Grafos (issue #3 / R2).
 *
 * Kit visual reutilizável: tokens, IDs, helpers puros e montagem da API.
 * O desenho SVG fica em draw.js; os painéis DOM em panels.js. Nenhum destes
 * arquivos guarda estado global — cada chamada recebe host/svg/spec/opts.
 *
 * Expõe window.EX.Grafos. Independência: cada coleção carrega o SEU
 * js/grafos/*.js. Não há import cruzado entre Guia-de-Grafos e Grafos-Provas,
 * nem fetch, nem ES modules.
 */
(function () {
  "use strict";
  var EX = (window.EX = window.EX || {});
  if (EX.Grafos && EX.Grafos.version && EX.Grafos.version !== "r1-placeholder") return;

  var PALETTE = [
    "var(--accent)",
    "var(--green)",
    "var(--purple)",
    "var(--cyan)",
    "var(--orange)",
    "var(--pink)",
    "var(--yellow)",
    "var(--red)",
  ];

  /*
   * Classes de aresta. `seen` é o estado INTERMEDIÁRIO — a aresta já foi
   * descoberta mas ainda não classificada — que faltava: sem ele os conteúdos
   * de busca escreviam kind: "seen" e caíam no fallback cinza/amarelo, o que
   * apagava a diferença entre "estou olhando" e "já decidi".
   */
  var KIND = {
    tree: "var(--green)",
    back: "var(--orange)",
    forward: "var(--cyan)",
    cross: "var(--purple)",
    cut: "var(--red)",
    path: "var(--accent)",
    seen: "var(--pink)",
    residual: "var(--ink-dim)",
    "residual-fwd": "var(--accent)",
    "residual-bwd": "var(--orange)",
  };

  // Nomes PT-BR para legenda automática e texto acessível.
  var KIND_PT = {
    tree: "árvore",
    back: "retorno",
    forward: "avanço",
    cross: "cruzamento",
    cut: "corte",
    path: "caminho",
    seen: "em exploração",
    residual: "residual",
    "residual-fwd": "residual (ida)",
    "residual-bwd": "residual (volta)",
  };

  function clone(o) {
    var n = {};
    if (!o) return n;
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) n[k] = o[k];
    return n;
  }

  function toSet(v) {
    var set = {};
    if (!v) return set;
    if (v instanceof Array || (v && typeof v.forEach === "function")) {
      v.forEach(function (k) {
        if (k == null) return;
        if (Array.isArray(k)) set[k[0] + "|" + k[1]] = true;
        else set[k] = true;
      });
    } else if (typeof v === "object") {
      for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) set[k] = true;
    }
    return set;
  }

  function paletteColor(i) {
    var n = PALETTE.length;
    var idx = ((i % n) + n) % n;
    return PALETTE[idx];
  }

  function resolveNodeColor(value) {
    if (value == null) return null;
    if (typeof value === "number") return paletteColor(value);
    var s = String(value);
    if (s.indexOf("var(") === 0) return s;
    if (s.charAt(0) === "-" && s.charAt(1) === "-") return "var(" + s + ")";
    return "var(--" + s + ")";
  }

  function edgeLabel(e) {
    if (!e) return null;
    if (e.label != null) return String(e.label);
    if (e.flow != null && (e.capacity != null || e.cap != null)) {
      return e.flow + "/" + (e.capacity != null ? e.capacity : e.cap);
    }
    if (e.weight != null) return String(e.weight);
    if (e.capacity != null) return String(e.capacity);
    if (e.cap != null) return String(e.cap);
    return null;
  }

  /*
   * Arestas da rede residual: para cada (u,v,c,f) emite (u,v,c-f) se c>f
   * e (v,u,f) se f>0. Função pura — não desenha.
   */
  function residualEdges(edges) {
    var out = [];
    (edges || []).forEach(function (e) {
      if (!e) return;
      var cap = e.capacity != null ? e.capacity : e.cap;
      var flow = e.flow != null ? e.flow : 0;
      if (cap == null) return;
      var fwd = cap - flow;
      var base = e.id != null ? String(e.id) : e.from + "-" + e.to;
      if (fwd > 0) {
        out.push({
          from: e.from,
          to: e.to,
          directed: true,
          id: base + "-fwd",
          kind: "residual-fwd",
          label: String(fwd),
          residual: fwd,
        });
      }
      if (flow > 0) {
        out.push({
          from: e.to,
          to: e.from,
          directed: true,
          id: base + "-bwd",
          kind: "residual-bwd",
          label: String(flow),
          residual: flow,
        });
      }
    });
    return out;
  }

  EX.Grafos = {
    version: "r2",
    ID: {
      concept: /^gr-[a-z0-9-]+$/,
      question: /^gp-[a-z0-9]+(?:-[a-z0-9]+)*-q[0-9]+$/,
    },
    FIXTURE_IDS: {
      guide: [
        "gr-r2-dirigido",
        "gr-r2-ponderado",
        "gr-r2-multiaresta",
        "gr-r2-busca",
        "gr-r2-caminho-minimo",
        "gr-r2-coloracao",
        "gr-r2-rede-residual",
      ],
      provas: [
        "gp-r2-q1",
        "gp-r2-q2",
        "gp-r2-q3",
        "gp-r2-q4",
        "gp-r2-q5",
        "gp-r2-q6",
        "gp-r2-q7",
      ],
    },
    PALETTE: PALETTE,
    KIND: KIND,
    KIND_PT: KIND_PT,
    clone: clone,
    toSet: toSet,
    paletteColor: paletteColor,
    resolveNodeColor: resolveNodeColor,
    edgeLabel: edgeLabel,
    residualEdges: residualEdges,
    provenanceLabel: function (q) {
      return q && q.provenance && q.provenance.label ? String(q.provenance.label) : "";
    },
    svgStep: function (title, body, view, draw) {
      return { title: title, body: body, visual: { type: "svg", view: view, draw: draw } };
    },
    domStep: function (title, body, draw) {
      return { title: title, body: body, visual: { type: "dom", draw: draw } };
    },
    noneStep: function (title, body) {
      return { title: title, body: body, visual: { type: "none" } };
    },
  };
})();
