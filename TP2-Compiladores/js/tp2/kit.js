/*
 * kit.js — helpers didáticos do TP2 Compiladores (lexer Cool / Flex).
 */
(function () {
  "use strict";
  var EX = (window.EX = window.EX || {});
  var U = EX.util;
  var T = (EX.TP2 = EX.TP2 || {});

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

  T.tape = function (svg, cells, opts) {
    opts = opts || {};
    var x = opts.x == null ? 40 : opts.x;
    var y = opts.y == null ? 90 : opts.y;
    var cw = opts.cw || 46;
    var ch = opts.ch || 46;
    cells.forEach(function (c, i) {
      var hot = opts.cursor === i;
      var mark = opts.marked && opts.marked.indexOf(i) !== -1;
      svg.rect(x + i * cw, y, cw - 3, ch, {
        fill: hot ? "var(--yellow-soft)" : mark ? "var(--accent-soft)" : "var(--bg-soft)",
        stroke: hot ? "var(--yellow)" : mark ? "var(--accent)" : "var(--border)",
        strokeWidth: 1.5,
        rx: 7,
      });
      svg.text(x + i * cw + (cw - 3) / 2, y + ch / 2, c, {
        mono: true,
        size: 13,
        weight: 800,
        color: "var(--ink)",
      });
    });
    if (opts.cursor != null) {
      svg.text(x + opts.cursor * cw + (cw - 3) / 2, y + ch + 22, "lê", {
        size: 12,
        weight: 800,
        color: "var(--yellow)",
      });
    }
    if (opts.caption) {
      svg.text(x + (cells.length * cw) / 2, y - 24, opts.caption, {
        size: 14,
        weight: 800,
        color: "var(--ink-dim)",
      });
    }
  };

  T.states = function (svg, nodes, edges, active) {
    edges.forEach(function (e) {
      var a = nodes[e[0]], b = nodes[e[1]];
      svg.arrow(a.x + 50, a.y + 28, b.x - 50, b.y + 28, { color: "var(--ink-mute)", head: 8 });
      if (e[2]) {
        svg.text((a.x + b.x) / 2, (a.y + b.y) / 2 - 8, e[2], {
          size: 11,
          color: "var(--ink-mute)",
          weight: 700,
        });
      }
    });
    Object.keys(nodes).forEach(function (id) {
      var n = nodes[id];
      var on = id === active;
      T.box(svg, n.x - 54, n.y, 108, 56, n.label || id, n.lines || [], {
        fill: on ? "var(--accent-soft)" : "var(--bg-soft)",
        stroke: on ? "var(--accent)" : "var(--border)",
        titleColor: on ? "var(--accent)" : "var(--ink)",
        titleSize: 13,
        lineSize: 11,
        mono: n.mono,
      });
    });
  };

  T.tokenStream = function (svg, tokens, active) {
    var x = 30;
    var y = 80;
    tokens.forEach(function (tok, i) {
      var w = Math.max(88, String(tok.name).length * 8 + 36);
      var on = i === active;
      svg.rect(x, y, w, 54, {
        fill: on ? "var(--green-soft)" : tok.err ? "var(--red-soft)" : "var(--bg-soft)",
        stroke: on ? "var(--green)" : tok.err ? "var(--red)" : "var(--border)",
        strokeWidth: 1.6,
        rx: 10,
      });
      svg.text(x + w / 2, y + 20, tok.name, {
        size: 12,
        weight: 800,
        color: tok.err ? "var(--red)" : "var(--ink)",
        mono: true,
      });
      svg.text(x + w / 2, y + 40, tok.lex || "", {
        size: 11,
        color: "var(--ink-dim)",
        mono: true,
      });
      x += w + 12;
    });
  };

  T.nestMeter = function (svg, depth, opts) {
    opts = opts || {};
    var x = opts.x == null ? 80 : opts.x;
    var y = opts.y == null ? 70 : opts.y;
    svg.text(x + 200, y - 18, opts.title || "profundidade do comentário (* *)", {
      size: 13,
      weight: 800,
      color: "var(--ink-dim)",
    });
    for (var i = 0; i < 4; i++) {
      var on = i < depth;
      svg.rect(x + i * 110, y, 96, 70, {
        fill: on ? "var(--purple-soft)" : "var(--bg-soft)",
        stroke: on ? "var(--purple)" : "var(--border)",
        strokeWidth: 1.6,
        rx: 10,
      });
      svg.text(x + i * 110 + 48, y + 38, "nível " + (i + 1), {
        size: 13,
        weight: 800,
        color: on ? "var(--purple)" : "var(--ink-mute)",
      });
    }
    svg.text(x + 200, y + 100, "depth = " + depth + (depth === 0 ? " → INITIAL" : " → COMMENT"), {
      size: 14,
      weight: 800,
      color: depth ? "var(--purple)" : "var(--green)",
      mono: true,
    });
  };
})();
