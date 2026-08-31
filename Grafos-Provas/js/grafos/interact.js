/*
 * interact.js — Camada de INTERAÇÃO do kit EX.Grafos (SVG).
 *
 * Passar o mouse (ou focar pelo teclado) num vértice acende a vizinhança:
 * o vértice, suas arestas incidentes e os vizinhos ficam em destaque e o
 * resto do grafo escurece. Clicar fixa o destaque; clicar de novo solta.
 * Serve para ler grau, adjacência e alcance sem redesenhar o passo — a
 * navegação linear do walkthrough continua sendo a mesma.
 *
 * Funções PURAS de ligação: recebem o inventário de elementos que
 * EX.Diagram.graph acabou de desenhar e anexam ouvintes. Sem estado global —
 * o estado de destaque vive no fecho de cada chamada e morre com o redesenho.
 *
 * Ambiente headless (harness de teste): addEventListener é no-op e não há
 * classList/getBBox, então nada aqui altera o desenho conferido pelos testes.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var G = EX.Grafos;

  var DIM = 0.16; // opacidade de quem está fora da vizinhança em destaque

  function canListen(el) {
    return !!el && typeof el.addEventListener === "function";
  }

  function setOpacity(el, value) {
    if (!el || typeof el.setAttribute !== "function") return;
    if (value == null) {
      if (el.__exBaseOpacity == null) el.removeAttribute("opacity");
      else el.setAttribute("opacity", el.__exBaseOpacity);
      return;
    }
    if (el.__exBaseOpacity === undefined) {
      var cur = typeof el.getAttribute === "function" ? el.getAttribute("opacity") : null;
      el.__exBaseOpacity = cur == null ? null : cur;
    }
    el.setAttribute("opacity", value);
  }

  /*
   * EX.Grafos.wire(parts, opts)
   *   parts: inventário produzido por EX.Diagram.graph
   *     { nodes: [{id, label, els, hit}], edges: [{from, to, els}], adj: {} }
   *   opts : { onFocus(id|null) }  — callback opcional para sincronizar painéis
   * Retorna um objeto { focus(id), clear() } ou null quando não há como ouvir.
   */
  G.wire = function (parts, opts) {
    opts = opts || {};
    if (!parts || !parts.nodes || !parts.nodes.length) return null;

    var all = [];
    parts.nodes.forEach(function (n) {
      n.els.forEach(function (e) { all.push(e); });
    });
    parts.edges.forEach(function (e) {
      e.els.forEach(function (x) { all.push(x); });
    });
    if (!all.length) return null;

    var pinned = null;

    function apply(id) {
      if (id == null) {
        all.forEach(function (el) { setOpacity(el, null); });
        return;
      }
      var keep = {};
      keep[id] = true;
      parts.edges.forEach(function (e) {
        if (e.from === id) keep[e.to] = true;
        if (e.to === id) keep[e.from] = true;
      });
      parts.nodes.forEach(function (n) {
        var on = !!keep[n.id];
        n.els.forEach(function (el) { setOpacity(el, on ? 1 : DIM); });
      });
      parts.edges.forEach(function (e) {
        var on = e.from === id || e.to === id;
        e.els.forEach(function (el) { setOpacity(el, on ? 1 : DIM); });
      });
    }

    function focus(id) {
      apply(id);
      if (typeof opts.onFocus === "function") opts.onFocus(id);
    }
    function clear() {
      if (pinned != null) return;
      focus(null);
    }

    /*
     * TAB ROVING: um único ponto de entrada na ordem de tabulação. Marcar os
     * 12 vértices com tabindex="0" transformava o diagrama em 12 paradas de
     * Tab antes do próximo controle da página. Aqui só o primeiro vértice é
     * tabulável; dentro do grafo, as setas caminham de vértice em vértice.
     */
    var order = parts.nodes.slice();
    var cursor = 0;

    function moveTo(idx) {
      if (!order.length) return;
      cursor = ((idx % order.length) + order.length) % order.length;
      order.forEach(function (n, j) {
        if (n.hit && typeof n.hit.setAttribute === "function") {
          n.hit.setAttribute("tabindex", j === cursor ? "0" : "-1");
        }
      });
      var target = order[cursor].hit;
      if (target && typeof target.focus === "function") target.focus();
      focus(order[cursor].id);
    }

    parts.nodes.forEach(function (n, i) {
      var hit = n.hit;
      if (!canListen(hit)) return;
      if (typeof hit.setAttribute === "function") {
        hit.setAttribute("tabindex", i === 0 ? "0" : "-1");
        hit.setAttribute("role", "button");
        hit.setAttribute(
          "aria-label",
          "Vértice " + (n.label == null ? n.id : n.label) +
            ": destacar vizinhança (setas caminham entre vértices)"
        );
      }
      if (hit.style) hit.style.cursor = "pointer";
      hit.addEventListener("mouseenter", function () {
        if (pinned == null) focus(n.id);
      });
      hit.addEventListener("mouseleave", function () {
        if (pinned == null) focus(null);
      });
      hit.addEventListener("focus", function () {
        if (pinned == null) focus(n.id);
      });
      hit.addEventListener("blur", clear);
      hit.addEventListener("click", function (ev) {
        if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
        if (pinned === n.id) {
          pinned = null;
          focus(null);
        } else {
          pinned = n.id;
          focus(n.id);
        }
      });
      hit.addEventListener("keydown", function (ev) {
        if (!ev) return;
        if (ev.key === "Enter" || ev.key === " ") {
          // sem stopPropagation o mesmo Espaço também ligava o autoplay
          if (typeof ev.preventDefault === "function") ev.preventDefault();
          if (typeof ev.stopPropagation === "function") ev.stopPropagation();
          pinned = pinned === n.id ? null : n.id;
          focus(pinned);
        } else if (ev.key === "Escape") {
          if (typeof ev.stopPropagation === "function") ev.stopPropagation();
          pinned = null;
          focus(null);
        } else if (ev.key === "ArrowRight" || ev.key === "ArrowDown") {
          // não deixa a seta avançar o passo enquanto o foco está no grafo
          if (typeof ev.preventDefault === "function") ev.preventDefault();
          if (typeof ev.stopPropagation === "function") ev.stopPropagation();
          moveTo(cursor + 1);
        } else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") {
          if (typeof ev.preventDefault === "function") ev.preventDefault();
          if (typeof ev.stopPropagation === "function") ev.stopPropagation();
          moveTo(cursor - 1);
        }
      });
      hit.addEventListener("focus", function () {
        cursor = i;
      });
    });

    /*
     * A ARESTA também precisa acender: em grafo ponderado ou de fluxo a
     * pergunta do aluno costuma ser sobre o arco ("de onde para onde é este
     * 0/14?"), não sobre o vértice. O alvo é a linha transparente e grossa
     * criada em graph.js — o traço visível tem ~1,3 px na tela.
     */
    parts.edges.forEach(function (e) {
      var hit = e.hit;
      if (!canListen(hit)) return;
      if (hit.style) hit.style.cursor = "pointer";
      function pair() {
        apply(null);
        parts.nodes.forEach(function (n) {
          var on = n.id === e.from || n.id === e.to;
          n.els.forEach(function (el) { setOpacity(el, on ? 1 : DIM); });
        });
        parts.edges.forEach(function (x) {
          var on = x === e;
          x.els.forEach(function (el) { setOpacity(el, on ? 1 : DIM); });
        });
      }
      hit.addEventListener("mouseenter", function () {
        if (pinned == null) pair();
      });
      hit.addEventListener("mouseleave", function () {
        if (pinned == null) focus(null);
      });
    });

    return {
      focus: function (id) {
        pinned = id == null ? null : id;
        focus(pinned);
      },
      clear: function () {
        pinned = null;
        focus(null);
      },
    };
  };
})();
