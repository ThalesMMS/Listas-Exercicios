/*
 * layout.js — Monta a página de uma questão (question.html?q=<id>) e conecta
 * Stage + Stepper + controles + teclado. (window.EX.QuestionPage)
 */
(function () {
  "use strict";
  var EX = (window.EX = window.EX || {});
  var U = EX.util;
  var el = U.el;

  function queryId() {
    var m = /[?&]q=([^&]+)/.exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }

  function renderRelatedGuides(host, q) {
    var api = window.RelatedGuides;
    var links = api && api.forQuestion ? api.forQuestion(q) : [];
    host.innerHTML = "";
    host.style.display = links.length ? "" : "none";
    links.forEach(function (item) {
      var link = el("a", "ex-btn ex-related-guide", "Ver mais: " + U.escapeHtml(item.title));
      link.href = item.href;
      host.appendChild(link);
    });
  }

  var QuestionPage = {
    mount: function (root) {
      var id = queryId();
      var q = EX.registry.get(id);
      var cfg = window.EX_CONFIG || {};
      document.title = q ? "Q" + (q.num || q.id) + " — " + q.title : "Questão não encontrada";

      if (!q) {
        root.appendChild(
          el(
            "div",
            "ex-missing",
            "<h1>Questão não encontrada.</h1><p><a href='index.html'>← Voltar</a></p>"
          )
        );
        return;
      }

      // ---- Cabeçalho ----
      var header = el("header", "ex-header");
      var nav = el("div", "ex-nav");
      var back = el("a", "ex-back", U.escapeHtml(cfg.backLabel || "← Todas as questões"));
      back.href = "index.html";
      nav.appendChild(back);
      header.appendChild(nav);
      header.appendChild(
        el(
          "div",
          "ex-crumb",
          U.escapeHtml(q.subject || "") + (q.section ? " · " + U.escapeHtml(q.section) : "")
        )
      );
      var titlerow = el("div", "ex-titlerow");
      if (q.num != null) titlerow.appendChild(el("span", "ex-badge", U.escapeHtml(q.num)));
      titlerow.appendChild(el("h1", "ex-h1", U.escapeHtml(q.title)));
      titlerow.appendChild(
        el("span", "ex-type " + (q.type || ""), U.escapeHtml(q.type || ""))
      );
      header.appendChild(titlerow);
      this._questionBar(header, q);
      root.appendChild(header);

      if (q.statement) {
        var stmtLabel = U.escapeHtml(cfg.statementLabel || "Enunciado.");
        root.appendChild(el("section", "ex-statement", "<strong>" + stmtLabel + "</strong> " + q.statement));
      }

      var provLabel = q.provenance && q.provenance.label;
      if (provLabel) {
        root.appendChild(el("p", "ex-provenance", U.escapeHtml(provLabel)));
      }

      // ---- Abas ----
      var parts = q.parts || [];
      var tabsBar = el("div", "ex-tabs");
      if (parts.length > 1) root.appendChild(tabsBar);

      // ---- Palco ----
      var stage = el("div", "ex-stage");
      var visCol = el("div", "ex-visual-col");
      var visHost = el("div", "ex-stage-visual");

      var controls = el("div", "ex-controls");
      var bReset = el("button", "ex-btn", "⏮");
      var bPrev = el("button", "ex-btn", "◀");
      var bPlay = el("button", "ex-btn ex-btn-play", "▶ Reproduzir");
      var bNext = el("button", "ex-btn", "▶▶");
      var counter = el("span", "ex-counter", "");
      var bZoomOut = el("button", "ex-btn ex-btn-icon", "−");
      var bZoomIn = el("button", "ex-btn ex-btn-icon", "+");
      var bWide = el("button", "ex-btn ex-btn-icon", "⤢");
      bReset.title = "Reiniciar (Home)";
      bPrev.title = "Anterior (←)";
      bNext.title = "Próximo (→)";
      bPlay.title = "Reproduzir/pausar (espaço)";
      bZoomOut.title = "Afastar o diagrama";
      bZoomIn.title = "Aproximar o diagrama";
      bWide.title = "Ampliar o palco para a largura toda";
      bReset.setAttribute("aria-label", "Reiniciar no primeiro passo");
      bPrev.setAttribute("aria-label", "Passo anterior");
      bNext.setAttribute("aria-label", "Próximo passo");
      bZoomOut.setAttribute("aria-label", "Afastar o diagrama");
      bZoomIn.setAttribute("aria-label", "Aproximar o diagrama");
      bWide.setAttribute("aria-label", "Alternar palco largo");
      [bReset, bPrev, bPlay, bNext, bZoomOut, bZoomIn, bWide, counter].forEach(function (n) {
        controls.appendChild(n);
      });
      visCol.appendChild(controls);
      var progress = el("div", "ex-progress");
      progress.title = "Clique para ir direto a um passo";
      progress.setAttribute("role", "presentation");
      var bar = el("div", "ex-progress-bar");
      progress.appendChild(bar);
      visCol.appendChild(progress);
      visCol.appendChild(visHost);

      // Roteiro: um botão por passo, com o título no tooltip. Deixa a
      // sequência inteira visível e permite revisar um passo específico sem
      // percorrer todos de novo.
      var roadmap = el("nav", "ex-roadmap");
      roadmap.setAttribute("aria-label", "Ir para um passo");
      visCol.appendChild(roadmap);

      var explain = el("aside", "ex-explain");
      var stepTitle = el("div", "ex-step-title", "");
      var stepBody = el("div", "ex-step-body", "");
      var relatedGuides = el("div", "ex-related-guides", "");
      explain.setAttribute("aria-live", "polite");
      explain.appendChild(stepTitle);
      explain.appendChild(stepBody);
      explain.appendChild(relatedGuides);
      renderRelatedGuides(relatedGuides, q);

      stage.appendChild(visCol);
      stage.appendChild(explain);
      root.appendChild(stage);

      // ---- Stage + Stepper ----
      var theStage = new EX.Stage(visHost);
      var stepper = new EX.Stepper(theStage);
      var roadButtons = [];
      function buildRoadmap(steps) {
        U.clear(roadmap);
        roadButtons = [];
        if (!steps || steps.length < 2) return;
        steps.forEach(function (s, j) {
          var b = el("button", "ex-road", String(j + 1));
          b.title = (j + 1) + ". " + (s.title || "");
          b.setAttribute("aria-label", "Passo " + (j + 1) + ": " + (s.title || ""));
          b.addEventListener("click", function () {
            stepper.pause();
            stepper.goto(j);
          });
          roadmap.appendChild(b);
          roadButtons.push(b);
        });
      }

      stepper.onRender = function (step, i, total) {
        stepTitle.innerHTML = step ? U.escapeHtml(step.title || "") : "";
        stepBody.innerHTML = step ? step.body || "" : "";
        counter.textContent = total ? "passo " + (i + 1) + " / " + total : "";
        bar.style.width = (total > 1 ? (i / (total - 1)) * 100 : 100) + "%";
        bPrev.disabled = stepper.atStart();
        bNext.disabled = stepper.atEnd();
        roadButtons.forEach(function (b, j) {
          b.classList.toggle("active", j === i);
          b.classList.toggle("done", j < i);
          if (j === i) b.setAttribute("aria-current", "step");
          else b.removeAttribute("aria-current");
        });
      };
      stepper.onPlayState = function (playing) {
        bPlay.innerHTML = playing ? "⏸ Pausar" : "▶ Reproduzir";
        bPlay.classList.toggle("playing", playing);
      };

      var tabButtons = [];
      function activate(idx) {
        theStage.resize();
        var part = parts[idx];
        var steps = (part.build && part.build({})) || [];
        var hasVisual = steps.some(function (s) {
          return s.visual && s.visual.type && s.visual.type !== "none";
        });
        stage.classList.toggle("no-visual", !hasVisual);
        theStage.resize();
        buildRoadmap(steps);
        resetZoom();
        stepper.setSteps(steps);
        tabButtons.forEach(function (b, j) {
          b.classList.toggle("active", j === idx);
        });
      }
      parts.forEach(function (part, idx) {
        if (parts.length > 1) {
          var tab = el("button", "ex-tab", U.escapeHtml(part.label || "Parte " + (idx + 1)));
          tab.addEventListener("click", function () {
            activate(idx);
          });
          tabsBar.appendChild(tab);
          tabButtons.push(tab);
        }
      });

      // ---- Zoom e deslocamento do diagrama ----
      // Transform em CSS sobre a superfície: sobrevive ao redesenho de cada
      // passo (que reescreve o viewBox) e não exige recalcular coordenadas.
      // Ponteiros unificados (mouse + toque) porque o material também roda
      // empacotado em app móvel, onde não existe mousedown.
      var zoom = 1, panX = 0, panY = 0;
      var drag = null;
      var pointers = {};
      var pinchFrom = 0, pinchZoom = 1;

      function applyZoom() {
        var t = zoom === 1 && !panX && !panY
          ? ""
          : "translate(" + panX + "px," + panY + "px) scale(" + zoom + ")";
        visHost.style.transform = t;
        visHost.style.cursor = zoom > 1 ? "grab" : "";
        visHost.style.touchAction = zoom > 1 ? "none" : "";
        bZoomOut.disabled = zoom <= 0.75;
        bZoomIn.disabled = zoom >= 3;
      }
      function resetZoom() {
        zoom = 1; panX = 0; panY = 0;
        drag = null; pointers = {};
        applyZoom();
      }
      function setZoom(next) {
        zoom = Math.max(0.75, Math.min(3, next));
        if (zoom === 1) { panX = 0; panY = 0; }
        applyZoom();
      }
      bZoomIn.addEventListener("click", function () { setZoom(zoom * 1.25); });
      bZoomOut.addEventListener("click", function () { setZoom(zoom / 1.25); });
      bWide.addEventListener("click", function () {
        stage.classList.toggle("wide");
        bWide.classList.toggle("active");
        theStage.resize();
        stepper.render();
      });

      function pointerList() {
        var out = [];
        for (var k in pointers) if (pointers.hasOwnProperty(k)) out.push(pointers[k]);
        return out;
      }
      function spread(list) {
        var dx = list[0].x - list[1].x, dy = list[0].y - list[1].y;
        return Math.sqrt(dx * dx + dy * dy) || 1;
      }
      if (typeof window.PointerEvent === "function") {
        visHost.addEventListener("pointerdown", function (e) {
          pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
          var list = pointerList();
          if (list.length === 2) {
            pinchFrom = spread(list);
            pinchZoom = zoom;
            drag = null;
          } else if (zoom > 1) {
            drag = { x: e.clientX - panX, y: e.clientY - panY };
            visHost.style.cursor = "grabbing";
          }
        });
        visHost.addEventListener("pointermove", function (e) {
          if (!pointers[e.pointerId]) return;
          pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
          var list = pointerList();
          if (list.length === 2) {
            // pinça: dois dedos ampliam sem precisar acertar os botões
            setZoom(pinchZoom * (spread(list) / pinchFrom));
            if (e.preventDefault) e.preventDefault();
            return;
          }
          if (!drag) return;
          panX = e.clientX - drag.x;
          panY = e.clientY - drag.y;
          applyZoom();
          visHost.style.cursor = "grabbing";
          if (e.preventDefault) e.preventDefault();
        });
        function releasePointer(e) {
          delete pointers[e.pointerId];
          if (pointerList().length < 2) pinchFrom = 0;
          if (!pointerList().length) drag = null;
          applyZoom();
        }
        visHost.addEventListener("pointerup", releasePointer);
        visHost.addEventListener("pointercancel", releasePointer);
        visHost.addEventListener("pointerleave", releasePointer);
      } else {
        visHost.addEventListener("mousedown", function (e) {
          if (zoom <= 1) return;
          drag = { x: e.clientX - panX, y: e.clientY - panY };
          visHost.style.cursor = "grabbing";
          e.preventDefault();
        });
        document.addEventListener("mousemove", function (e) {
          if (!drag) return;
          panX = e.clientX - drag.x;
          panY = e.clientY - drag.y;
          applyZoom();
        });
        document.addEventListener("mouseup", function () {
          if (!drag) return;
          drag = null;
          applyZoom();
        });
      }

      progress.addEventListener("click", function (e) {
        var total = stepper.steps.length;
        if (total < 2) return;
        var box = progress.getBoundingClientRect();
        var ratio = box.width ? (e.clientX - box.left) / box.width : 0;
        stepper.pause();
        stepper.goto(Math.round(ratio * (total - 1)));
      });

      bReset.addEventListener("click", function () {
        stepper.reset();
      });
      bPrev.addEventListener("click", function () {
        stepper.pause();
        stepper.prev();
      });
      bNext.addEventListener("click", function () {
        stepper.pause();
        stepper.next();
      });
      bPlay.addEventListener("click", function () {
        stepper.toggle();
      });
      document.addEventListener("keydown", function (e) {
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        /*
         * Espaço e Enter já têm dono quando o foco está num controle que os
         * usa nativamente: <button> aciona, <summary> abre a revelação de
         * G.ask (usado em 30 arquivos de conteúdo), <a> segue o link. Sem
         * esta guarda, Espaço num summary reproduzia o passo a passo em vez
         * de mostrar a resposta, e Espaço num botão disparava duas vezes.
         * defaultPrevented cobre quem já tratou o evento (ex.: o caminhar
         * por setas entre vértices, em js/grafos/interact.js).
         */
        if (e.defaultPrevented) return;
        if (
          (e.key === " " || e.key === "Enter") &&
          e.target && /^(BUTTON|SUMMARY|A|DETAILS)$/.test(e.target.tagName)
        ) {
          return;
        }
        if (e.key === "ArrowRight") {
          stepper.pause();
          stepper.next();
          e.preventDefault();
        } else if (e.key === "ArrowLeft") {
          stepper.pause();
          stepper.prev();
          e.preventDefault();
        } else if (e.key === " ") {
          stepper.toggle();
          e.preventDefault();
        } else if (e.key === "Home") {
          stepper.reset();
          e.preventDefault();
        } else if (e.key === "End") {
          stepper.pause();
          stepper.goto(stepper.steps.length - 1);
          e.preventDefault();
        }
      });
      var rt = null;
      window.addEventListener("resize", function () {
        clearTimeout(rt);
        rt = setTimeout(function () {
          theStage.resize();
          stepper.render();
        }, 120);
      });
      window.addEventListener("themechange", function () {
        stepper.render();
      });

      requestAnimationFrame(function () {
        activate(0);
      });
    },

    _questionBar: function (header, q) {
      var all = EX.registry.all();
      var bar = el("nav", "ex-questionbar");
      bar.setAttribute("aria-label", "Navegação entre questões");
      all.forEach(function (item) {
        var label = item.num || item.id;
        var active = item.id === q.id;
        var link = el("a", "ex-jump" + (active ? " active" : ""), U.escapeHtml(label));
        link.href = "question.html?q=" + encodeURIComponent(item.id);
        link.title = "Ir para Q" + label + " — " + item.title;
        link.setAttribute("aria-label", "Ir para Q" + label + ": " + item.title);
        if (active) link.setAttribute("aria-current", "page");
        bar.appendChild(link);
      });
      header.appendChild(bar);
    },
  };

  EX.QuestionPage = QuestionPage;
})();
