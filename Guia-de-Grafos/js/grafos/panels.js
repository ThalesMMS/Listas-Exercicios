/*
 * panels.js — Painéis DOM progressivos do kit EX.Grafos.
 *
 * Fila, pilha, visitados, distâncias, prioridade, fluxo/capacidade e arestas
 * classificadas. Funções PURAS: recebem host + dados, anexam DOM, sem estado.
 * Texto dinâmico é escapado via EX.Content.table / chips.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;
  var U = EX.util;

  function titleEl(text) {
    return U.el("div", "ex-callout-title", U.escapeHtml(text));
  }

  function asItems(items) {
    return (items || []).map(function (it) {
      if (it && typeof it === "object") return it;
      return { text: it };
    });
  }

  G.queue = function (host, items, opts) {
    opts = opts || {};
    host.appendChild(titleEl(opts.title || "Fila (frente → fundo)"));
    var list = asItems(items);
    if (!list.length) {
      EX.Content.chips(host, [{ text: "∅" }]);
      return host;
    }
    EX.Content.chips(host, list.map(function (it, i) {
      var cls = it.cls || "";
      if (opts.active === i || (opts.active == null && i === 0)) cls = (cls ? cls + " " : "") + "yellow";
      return { text: String(it.text != null ? it.text : it.v != null ? it.v : ""), cls: cls };
    }));
    return host;
  };

  G.stack = function (host, items, opts) {
    opts = opts || {};
    host.appendChild(titleEl(opts.title || "Pilha (topo em cima)"));
    var list = asItems(items).slice().reverse();
    if (!items || !items.length) {
      EX.Content.chips(host, [{ text: "∅" }]);
      return host;
    }
    EX.Content.chips(host, list.map(function (it, i) {
      var cls = it.cls || "";
      if (i === 0) cls = (cls ? cls + " " : "") + "yellow";
      return { text: String(it.text != null ? it.text : it.v != null ? it.v : ""), cls: cls };
    }));
    return host;
  };

  G.visited = function (host, items, opts) {
    opts = opts || {};
    host.appendChild(titleEl(opts.title || "Visitados"));
    var list = asItems(items);
    if (!list.length) {
      EX.Content.chips(host, [{ text: "∅" }]);
      return host;
    }
    EX.Content.chips(host, list.map(function (it) {
      return {
        text: String(it.text != null ? it.text : it.v != null ? it.v : it),
        cls: it.cls || "green",
      };
    }));
    return host;
  };

  G.distances = function (host, rows, opts) {
    opts = opts || {};
    host.appendChild(titleEl(opts.title || "Distâncias"));
    var data = (rows || []).map(function (r) {
      if (Array.isArray(r)) return r;
      return [
        r.v != null ? r.v : r.id,
        r.d != null ? r.d : r.dist != null ? r.dist : "∞",
        r.pred != null ? r.pred : r.pi != null ? r.pi : "—",
        r.state || "",
      ];
    });
    EX.Content.table(host, {
      headers: opts.headers || ["v", "d(v)", "π(v)", "estado"],
      rows: data,
      activeRow: opts.activeRow,
    });
    return host;
  };

  G.priority = function (host, items, opts) {
    opts = opts || {};
    host.appendChild(titleEl(opts.title || "Prioridade (menor chave)"));
    var data = (items || []).map(function (it) {
      if (Array.isArray(it)) return it;
      return [
        it.v != null ? it.v : it.id,
        it.key != null ? it.key : it.d != null ? it.d : "∞",
      ];
    });
    EX.Content.table(host, {
      headers: opts.headers || ["vértice", "chave"],
      rows: data,
      activeRow: opts.activeRow,
    });
    return host;
  };

  G.flowTable = function (host, rows, opts) {
    opts = opts || {};
    host.appendChild(titleEl(opts.title || "Fluxo / capacidade"));
    var data = (rows || []).map(function (r) {
      if (Array.isArray(r)) return r;
      var cap = r.capacity != null ? r.capacity : r.cap;
      var flow = r.flow != null ? r.flow : 0;
      var res = cap != null ? cap - flow : "";
      return [r.from, r.to, flow, cap != null ? cap : "", res];
    });
    EX.Content.table(host, {
      headers: opts.headers || ["de", "para", "fluxo", "cap", "residual"],
      rows: data,
      activeRow: opts.activeRow,
    });
    return host;
  };

  G.classifiedEdges = function (host, rows, opts) {
    opts = opts || {};
    host.appendChild(titleEl(opts.title || "Arestas classificadas"));
    var data = (rows || []).map(function (r) {
      if (Array.isArray(r)) return r;
      return [r.from, r.to, r.kind || r.type || ""];
    });
    EX.Content.table(host, {
      headers: opts.headers || ["de", "para", "classe"],
      rows: data,
      activeRow: opts.activeRow,
    });
    return host;
  };

  /*
   * Autoverificação: pergunta ANTES de revelar. Sem isto todo passo afirma-e-
   * ilustra, e o passo a passo vale o mesmo que ler o gabarito. A resposta
   * fica escondida até o aluno pedir, sem quebrar a navegação linear — quem
   * só avança continua vendo a explicação lateral de sempre.
   *
   *   G.selfCheck(host, { pergunta, resposta, dica? })
   *
   * `pergunta` e `dica` são texto (escapados); `resposta` é HTML autoral.
   * Em ambiente sem eventos (harness headless) a resposta é renderizada de
   * qualquer forma, então o conteúdo continua auditável pelos testes.
   */
  G.selfCheck = function (host, spec) {
    spec = spec || {};
    var box = U.el("div", "ex-callout ex-selfcheck");
    box.appendChild(titleEl(spec.title || "Antes de avançar"));
    if (spec.pergunta != null) {
      box.appendChild(U.el("div", "ex-callout-body", U.escapeHtml(spec.pergunta)));
    }
    if (spec.dica != null) {
      box.appendChild(U.el("div", "ex-selfcheck-hint", U.escapeHtml(spec.dica)));
    }
    var answer = U.el("div", "ex-selfcheck-answer", spec.resposta == null ? "" : spec.resposta);
    var btn = U.el("button", "ex-btn ex-selfcheck-btn", "Mostrar resposta");
    btn.setAttribute("type", "button");
    if (typeof btn.addEventListener === "function") {
      // fechado por padrão só onde há interação; no harness fica aberto
      answer.style.display = "none";
      btn.addEventListener("click", function () {
        var open = answer.style.display !== "none";
        answer.style.display = open ? "none" : "";
        btn.textContent = open ? "Mostrar resposta" : "Esconder resposta";
      });
      box.appendChild(btn);
    }
    box.appendChild(answer);
    host.appendChild(box);
    return box;
  };

  G.legend = function (host, items, opts) {
    opts = opts || {};
    if (opts.title) host.appendChild(titleEl(opts.title));
    var mapped = (items || []).map(function (it) {
      var color = it.color;
      if (typeof it.kind === "string" && !color) color = G.KIND[it.kind];
      if (typeof it.tone === "number" && !color) color = G.paletteColor(it.tone);
      return { color: color || "var(--ink-mute)", label: it.label };
    });
    EX.Content.legend(host, mapped);
    return host;
  };
})();
