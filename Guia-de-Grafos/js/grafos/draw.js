/*
 * draw.js — EX.Grafos.draw e overlays semânticos (busca, caminho, fluxo, corte).
 *
 * Funções PURAS: recebem svg + spec + opts, desenham, devolvem posições.
 * Reutiliza EX.Diagram.graph para a geometria (laços, paralelas, flags).
 * Layout estável entre passos: mesmas coordenadas; só mudam active/shown/
 * highlight/marked e anotações (pred, dist, tempos, cores, residual).
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;

  function nodeShown(n, i, shownNodes) {
    if (shownNodes == null || shownNodes === Infinity) return true;
    if (typeof shownNodes === "number") return i < shownNodes;
    return !!G.toSet(shownNodes)[n.id];
  }

  function markCutEdges(edges, cutNodes) {
    var side = G.toSet(cutNodes);
    return edges.map(function (e) {
      var c = G.clone(e);
      var a = !!side[c.from], b = !!side[c.to];
      if (a !== b) {
        c.kind = c.kind || "cut";
        c.dashed = true;
      }
      return c;
    });
  }

  function decorateNodes(nodes, opts) {
    opts = opts || {};
    return nodes.map(function (n, i) {
      if (!nodeShown(n, i, opts.shownNodes)) return null;
      var c = G.clone(n);
      var tone = n.color != null ? n.color : n.component != null ? n.component : null;
      var resolved = G.resolveNodeColor(tone);
      if (resolved) {
        c.stroke = n.stroke || resolved;
        c.fill = n.fill || "var(--bg-soft)";
      }
      if (n.role === "source" || n.role === "sink") {
        c.stroke = n.stroke || (n.role === "source" ? "var(--green)" : "var(--red)");
        c.fill = n.fill || (n.role === "source" ? "var(--green-soft)" : "var(--red-soft)");
      }
      return c;
    }).filter(Boolean);
  }

  function decorateEdges(edges, opts) {
    opts = opts || {};
    var list = (edges || []).map(function (e) {
      var c = G.clone(e);
      var lab = G.edgeLabel(c);
      if (lab != null) c.label = lab;
      return c;
    });
    if (opts.residual) list = G.residualEdges(edges);
    if (opts.cut && opts.cut.nodes) list = markCutEdges(list, opts.cut.nodes);
    return list;
  }

  /*
   * Anotações por vértice (π, d, ℓ, [disc/fin], nota). Vão numa "pilula"
   * com fundo, abaixo do vertice, para nao se misturarem com as arestas que
   * passam por baixo. svg.label grampeia a pilula dentro do viewBox.
   */
  function annotate(svg, spec, pos, opts) {
    opts = opts || {};
    var R = opts.nodeRadius || 26;
    var active = G.toSet(opts.active);
    var made = {};
    (spec.nodes || []).forEach(function (n) {
      var p = pos[n.id];
      if (!p) return;
      var bits = [];
      var pred = n.pred != null ? n.pred : n.pi;
      if (pred != null) bits.push("π=" + pred);
      if (n.dist != null) bits.push("d=" + n.dist);
      if (n.level != null) bits.push("ℓ=" + n.level);
      if (n.disc != null || n.fin != null) {
        bits.push("[" + (n.disc != null ? n.disc : "—") + "/" + (n.fin != null ? n.fin : "—") + "]");
      }
      if (n.note != null) bits.push(String(n.note));
      if (!bits.length) return;
      var r = n.r || R;
      var text = bits.join("  ");
      var on = !!active[n.id];
      if (!svg.label) {
        made[n.id] = svg.text(p.x, p.y + r + 16, text, {
          size: 13, color: "var(--ink-dim)", mono: true,
        });
        return;
      }
      made[n.id] = svg.label(p.x, p.y + r + 16, text, {
        size: 13,
        mono: true,
        color: on ? "var(--ink)" : "var(--ink-dim)",
        weight: on ? 700 : null,
        haloStroke: on ? "var(--yellow)" : "var(--border-soft)",
      });
    });
    return made;
  }

  /*
   * EX.Grafos.draw(svg, spec, opts)
   *   spec.nodes: {id, label, x, y, r?, color?, component?, pred?, dist?,
   *                level?, disc?, fin?, role?}
   *   spec.edges: {from, to, id?, label?, directed?, weight?, capacity?,
   *                cap?, flow?, kind?, dashed?}
   *   opts: view, directed, nodeRadius, active, highlight, marked, shown,
   *         shownNodes, activeEdges, residual, cut: {nodes: [...]},
   *         kindColors
   */
  G.draw = function (svg, spec, opts) {
    opts = opts || {};
    spec = spec || {};
    var view = opts.view || spec.view || [760, 420];
    var nodes = decorateNodes(spec.nodes || [], opts);
    var edges = decorateEdges(spec.edges || [], opts);
    var parts = null;
    var pos = EX.Diagram.graph(svg, { nodes: nodes, edges: edges }, {
      view: view,
      directed: opts.directed,
      nodeRadius: opts.nodeRadius,
      highlight: opts.highlight,
      active: opts.active,
      marked: opts.marked,
      activeEdges: opts.activeEdges,
      shown: opts.residual ? undefined : opts.shown,
      kindColors: opts.kindColors || G.KIND,
      focus: opts.focus,
      focusNodes: opts.focusNodes,
      focusEdges: opts.focusEdges,
      dim: opts.dim,
      plainLabels: opts.plainLabels,
      onParts: function (p) { parts = p; },
    });
    /*
     * opts.delta: { nodes: [...] } (ou uma lista solta) marca com Δ os
     * vértices que mudaram neste passo. Estava sendo passado por vários
     * conteúdos sem nunca ser lido — as marcas prometidas no texto não
     * apareciam no desenho.
     */
    if (opts.delta && typeof G.deltaMarks === "function") {
      var deltaIds = opts.delta.nodes || opts.delta;
      if (deltaIds && deltaIds.length) {
        G.deltaMarks(svg, pos, deltaIds, { nodeRadius: opts.nodeRadius });
      }
    }
    var annots = annotate(svg, { nodes: nodes, edges: edges }, pos, opts) || {};
    if (parts) {
      parts.nodes.forEach(function (n) {
        if (annots[n.id]) n.els.push(annots[n.id]);
      });
      // Explorar a vizinhança com o mouse/teclado. Passe interactive: false
      // num passo em que o destaque atrapalharia a leitura.
      if (typeof G.wire === "function" && opts.interactive !== false) {
        G.wire(parts, { onFocus: opts.onFocus });
      }
    }
    return pos;
  };

  G.drawSearch = function (svg, spec, opts) {
    opts = opts || {};
    return G.draw(svg, spec, opts);
  };

  G.drawShortest = function (svg, spec, opts) {
    opts = opts || {};
    return G.draw(svg, spec, opts);
  };

  G.drawColoring = function (svg, spec, opts) {
    opts = opts || {};
    return G.draw(svg, spec, opts);
  };

  G.drawFlow = function (svg, spec, opts) {
    opts = opts || {};
    return G.draw(svg, spec, opts);
  };

  G.drawTree = function (svg, spec, opts) {
    opts = opts || {};
    var edges = (spec.edges || []).map(function (e) {
      var c = G.clone(e);
      if (c.tree || c.kind === "tree") c.kind = "tree";
      return c;
    });
    return G.draw(svg, { nodes: spec.nodes, edges: edges, view: spec.view }, opts);
  };
})();
