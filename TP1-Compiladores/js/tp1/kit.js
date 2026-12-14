/*
 * kit.js — helpers didáticos do TP1 Compiladores (máquina de pilha Cool).
 */
(function () {
  "use strict";
  var EX = (window.EX = window.EX || {});
  var U = EX.util;
  var T = (EX.TP1 = EX.TP1 || {});

  function esc(s) {
    return U.escapeHtml(String(s == null ? "" : s));
  }

  T.esc = esc;

  T.code = function (text, title) {
    return (
      (title ? "<div class='sess-code-title'>" + esc(title) + "</div>" : "") +
      "<pre class='sess-pre'>" + esc(text) + "</pre>"
    );
  };

  T.formula = function (text) {
    return "<pre class='formula'>" + esc(text) + "</pre>";
  };

  T.chips = function (items) {
    return (
      "<div class='sess-chipline'>" +
      items
        .map(function (it) {
          var cls = it.cls ? " " + it.cls : "";
          return "<span class='sess-chip" + cls + "'>" + esc(it.text || it) + "</span>";
        })
        .join("") +
      "</div>"
    );
  };

  T.panels = function (items, cols) {
    return (
      "<div class='" + (cols === 3 ? "sess-grid-3" : "sess-grid-2") + "'>" +
      items
        .map(function (p) {
          return (
            "<section class='sess-panel'><h4>" + esc(p.title) + "</h4>" +
            (p.html || "<p>" + esc(p.text || "") + "</p>") +
            "</section>"
          );
        })
        .join("") +
      "</div>"
    );
  };

  T.table = function (headers, rows, active) {
    return (
      "<table class='ex-table'><tr>" +
      headers.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") +
      "</tr>" +
      rows
        .map(function (r, i) {
          return (
            "<tr" + (i === active ? " class='active'" : "") + ">" +
            r.map(function (c) { return "<td>" + c + "</td>"; }).join("") +
            "</tr>"
          );
        })
        .join("") +
      "</table>"
    );
  };

  T.domVisual = function (html) {
    return {
      type: "dom",
      draw: function (host) {
        host.innerHTML = html;
      },
    };
  };

  T.domStep = function (title, body, html) {
    return { title: title, body: body, visual: T.domVisual(html) };
  };

  T.svgStep = function (title, body, view, draw) {
    return { title: title, body: body, visual: { type: "svg", view: view, draw: draw } };
  };

  T.box = function (svg, x, y, w, h, title, lines, opts) {
    opts = opts || {};
    svg.rect(x, y, w, h, {
      fill: opts.fill || "var(--bg-soft)",
      stroke: opts.stroke || "var(--border)",
      strokeWidth: opts.strokeWidth || 2,
      rx: opts.rx == null ? 12 : opts.rx,
      dashed: opts.dashed,
      opacity: opts.opacity,
    });
    if (title) {
      svg.text(x + w / 2, y + 21, title, {
        size: opts.titleSize || 14,
        weight: 800,
        color: opts.titleColor || "var(--ink)",
        mono: opts.monoTitle,
      });
    }
    (lines || []).forEach(function (line, i) {
      svg.text(x + w / 2, y + (title ? 46 : 25) + i * 18, line, {
        size: opts.lineSize || 12,
        color: opts.lineColor || "var(--ink-dim)",
        mono: opts.mono,
      });
    });
  };

  T.pill = function (svg, x, y, text, opts) {
    opts = opts || {};
    var w = opts.w || Math.max(72, String(text).length * 8 + 26);
    var h = opts.h || 32;
    svg.rect(x, y, w, h, {
      fill: opts.fill || "var(--accent-soft)",
      stroke: opts.stroke || "var(--accent)",
      strokeWidth: 1.7,
      rx: h / 2,
    });
    svg.text(x + w / 2, y + h / 2 + 1, text, {
      size: opts.size || 12,
      weight: 800,
      color: opts.color || "var(--ink)",
      mono: opts.mono,
    });
    return { x: x, y: y, w: w, h: h };
  };

  T.pipeline = function (svg, labels, active) {
    var x = 28, y = 105, w = 138, h = 72, gap = 24;
    labels.forEach(function (b, i) {
      var on = i === active;
      T.box(svg, x + i * (w + gap), y, w, h, b.title, b.lines || [], {
        fill: on ? "var(--accent-soft)" : "var(--bg-soft)",
        stroke: on ? "var(--accent)" : "var(--border)",
        titleColor: on ? "var(--accent)" : "var(--ink)",
        lineSize: 11,
      });
      if (i < labels.length - 1) {
        svg.arrow(x + i * (w + gap) + w + 4, y + h / 2, x + (i + 1) * (w + gap) - 4, y + h / 2, {
          color: "var(--ink-mute)",
          head: 10,
        });
      }
    });
  };

  T.note = function (kind, title, body) {
    var cls = kind === "warn" ? "warn" : kind === "bad" ? "danger" : "tip";
    return "<div class='ex-callout " + cls + "'><div class='ex-callout-title'>" + esc(title) + "</div>" + body + "</div>";
  };

  T.qa = function (cards) {
    return (
      "<div class='sess-qa'>" +
      cards
        .map(function (c) {
          return "<section class='sess-qa-card'><strong>" + T.esc(c.q) + "</strong><p>" + c.a + "</p></section>";
        })
        .join("") +
      "</div>"
    );
  };

  /**
   * Desenha a pilha da linguagem PA1.
   * items[0] é o TOPO (o que `d` imprime primeiro).
   */
  T.stack = function (svg, items, opts) {
    opts = opts || {};
    var x = opts.x == null ? 280 : opts.x;
    var y = opts.y == null ? 58 : opts.y;
    var w = opts.w || 220;
    var rowH = opts.rowH || 40;
    svg.text(x + w / 2, y - 22, opts.title || "pilha (topo em cima = o que d imprime primeiro)", {
      size: 13,
      weight: 800,
      color: "var(--ink-dim)",
    });
    if (!items || !items.length) {
      T.box(svg, x, y, w, 56, "vazia", ["nada a avaliar / exibir"], {
        fill: "var(--bg-soft)",
        stroke: "var(--border)",
        mono: true,
      });
      return;
    }
    items.forEach(function (it, i) {
      var top = y + i * rowH;
      var hot = i === 0 && opts.hotTop !== false;
      var fill = it.warn ? "var(--yellow-soft)" : hot ? "var(--accent-soft)" : "var(--bg-soft)";
      var stroke = it.warn ? "var(--yellow)" : hot ? "var(--accent)" : "var(--border)";
      svg.rect(x, top, w, rowH - 4, { fill: fill, stroke: stroke, strokeWidth: 1.6, rx: 8 });
      svg.text(x + w / 2, top + (rowH - 4) / 2, it.label != null ? it.label : it, {
        mono: true,
        size: 15,
        weight: 800,
        color: it.color || "var(--ink)",
      });
    });
    svg.arrow(x - 36, y + (rowH - 4) / 2, x - 6, y + (rowH - 4) / 2, { color: "var(--green)", head: 8 });
    svg.text(x - 42, y + (rowH - 4) / 2, "topo", {
      anchor: "end",
      size: 12,
      weight: 800,
      color: "var(--green)",
    });
  };

  T.cmdFlow = function (svg, cmd, kind) {
    var colors = {
      push: ["var(--accent-soft)", "var(--accent)"],
      eval: ["var(--yellow-soft)", "var(--yellow)"],
      io: ["var(--purple-soft)", "var(--purple)"],
      exit: ["var(--green-soft)", "var(--green)"],
    };
    var c = colors[kind] || colors.push;
    T.box(svg, 40, 40, 160, 78, "comando", [cmd], {
      fill: c[0],
      stroke: c[1],
      mono: true,
      titleSize: 13,
      lineSize: 18,
    });
    svg.arrow(210, 79, 268, 79, { color: "var(--ink-mute)" });
  };

  T.listNodes = function (svg, labels, opts) {
    opts = opts || {};
    var x = opts.x == null ? 80 : opts.x;
    var y = opts.y == null ? 120 : opts.y;
    labels.forEach(function (lab, i) {
      var left = x + i * 150;
      T.box(svg, left, y, 110, 70, i === 0 ? "Cons" : "Cons", [lab, "cdr →"], {
        fill: i === 0 ? "var(--accent-soft)" : "var(--bg-soft)",
        stroke: i === 0 ? "var(--accent)" : "var(--border)",
        mono: true,
      });
      if (i < labels.length - 1) {
        svg.arrow(left + 114, y + 35, left + 146, y + 35, { color: "var(--ink-mute)" });
      }
    });
    var end = x + labels.length * 150;
    T.box(svg, end, y, 90, 70, "Empty", ["void"], {
      fill: "var(--bg-soft)",
      stroke: "var(--border)",
      dashed: true,
    });
    if (labels.length) svg.arrow(end - 36, y + 35, end - 4, y + 35, { color: "var(--ink-mute)" });
  };
})();
