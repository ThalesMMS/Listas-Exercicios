/*
 * registry.js — Registro global de itens (window.EX.registry).
 *
 * Cada módulo de conteúdo chama EX.registry.add({...}).
 * As páginas (index.html / question.html) leem o registro para montar o hub e
 * renderizar um item.
 *
 * Formato:
 *   {
 *     id: "gr-definicao",        // slug único usado em ?q=<id>
 *     num: "01",                 // rótulo curto opcional (badge)
 *     subject: "Grafos",         // agrupa no hub (1º nível)
 *     section: "Fundamentos",    // agrupa no hub (2º nível, opcional)
 *     title: "Definição de grafo",
 *     type: "conceitual" | "computacional",
 *     tags: ["grau", "adjacência"],
 *     hubDesc: "texto curto para o card (texto puro; o hub escapa HTML)",
 *     statement: "HTML do objetivo/enunciado",
 *     provenance: {              // contrato de fonte, sem caminhos locais
 *       kind: "conceito" | "prova" | "fixture",
 *       sourceId: "id-logico",   // nunca um path de disco
 *       label: "texto seguro para UI",
 *       exam: "p1-22-01" | null,
 *       item: "q1" | null
 *     },
 *     parts: [ { label, build: (ctx) => Step[] } ]
 *   }
 *
 * IDs duplicados são rejeitados (o primeiro registro permanece).
 */
(function () {
  "use strict";
  var EX = (window.EX = window.EX || {});
  if (EX.registry) return;

  var PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;

  function warnIfPathLeak(q) {
    if (!q) return;
    var fields = [q.id, q.title, q.hubDesc, q.statement];
    if (q.provenance) {
      fields.push(q.provenance.sourceId, q.provenance.label, q.provenance.exam, q.provenance.item);
    }
    fields.forEach(function (v) {
      if (v && PATH_LEAK.test(String(v))) {
        console.error("EX.registry.add: campo expõe caminho local; remova-o da UI", q.id, v);
      }
    });
  }

  var registry = {
    questions: {},
    _order: [],

    add: function (q) {
      if (!q || q.id == null) {
        console.error("EX.registry.add: item sem id", q);
        return;
      }
      if (this.questions[q.id]) {
        console.error("EX.registry.add: id duplicado, mantendo o primeiro", q.id);
        return this.questions[q.id];
      }
      var cfg = window.EX_CONFIG || {};
      if (cfg.idPattern) {
        try {
          var re = new RegExp(cfg.idPattern);
          if (!re.test(String(q.id))) {
            console.error("EX.registry.add: id fora do contrato", q.id, cfg.idPattern);
          }
        } catch (e) {
          console.error("EX.registry.add: idPattern inválido", cfg.idPattern, e);
        }
      }
      warnIfPathLeak(q);
      this.questions[q.id] = q;
      this._order.push(q.id);
      return q;
    },

    get: function (id) {
      return this.questions[id] || null;
    },

    all: function () {
      var self = this;
      return this._order.map(function (id) {
        return self.questions[id];
      });
    },

    grouped: function () {
      var subjects = [];
      var sIndex = {};
      this.all().forEach(function (q) {
        var sub = q.subject || "Outros";
        if (!(sub in sIndex)) {
          sIndex[sub] = subjects.length;
          subjects.push({ subject: sub, sections: [], _secIndex: {} });
        }
        var grp = subjects[sIndex[sub]];
        var sec = q.section || "";
        if (!(sec in grp._secIndex)) {
          grp._secIndex[sec] = grp.sections.length;
          grp.sections.push({ section: sec, items: [] });
        }
        grp.sections[grp._secIndex[sec]].items.push(q);
      });
      return subjects;
    },

    subjects: function () {
      var seen = {};
      var out = [];
      this.all().forEach(function (q) {
        var s = q.subject || "Outros";
        if (!seen[s]) {
          seen[s] = true;
          out.push(s);
        }
      });
      return out;
    },
  };

  EX.registry = registry;
})();
