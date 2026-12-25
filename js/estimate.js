// Interactive 60-Second AI & Software Cost Estimator for /estimate.
// Pure vanilla JS kept in an external file to satisfy the site's enforcing CSP.
(function () {
  "use strict";

  var PROJECT_TYPES = {
    "web-saas": {
      label: "Custom Web Platform / SaaS MVP",
      minUsd: 12000,
      maxUsd: 18000,
      minWeeks: 4,
      maxWeeks: 6,
      stack: [
        "Next.js & TypeScript",
        "Python FastAPI",
        "PostgreSQL",
        "Redis",
        "Docker & Automated QA"
      ],
      note: "Built for multi-user B2B operations, customer portals, and SaaS launches with weekly staging releases."
    },
    "mobile-app": {
      label: "iOS & Android Mobile App",
      minUsd: 18000,
      maxUsd: 26000,
      minWeeks: 5,
      maxWeeks: 8,
      stack: [
        "React Native / Swift & Kotlin",
        "Offline-First Sync",
        "Python FastAPI",
        "PostgreSQL",
        "App Store & Play Console"
      ],
      note: "Includes biometric sign-in, resilient offline sync, push notifications, and managed store review submission."
    },
    "verifiable-ai": {
      label: "Verifiable AI / RAG / Agent System",
      minUsd: 14000,
      maxUsd: 22000,
      minWeeks: 4,
      maxWeeks: 6,
      stack: [
        "Python FastAPI",
        "Hybrid Vector + Full-Text RAG",
        "Page-Level Citations",
        "Human Approval Gates",
        "Eval Harness & Audit Logs"
      ],
      note: "Grounded in private workspace documents with verifiable source receipts, permission filtering, and zero model training on client files."
    },
    "ngo-me-portal": {
      label: "NGO / Grant / M&E Data Portal",
      minUsd: 10000,
      maxUsd: 16000,
      minWeeks: 4,
      maxWeeks: 6,
      stack: [
        "Next.js & TypeScript",
        "PostgreSQL Row-Level Security",
        "Offline Field Capture",
        "Grant & Indicator Ledger",
        "Donor PDF/DOCX/CSV Exports"
      ],
      note: "Designed for program teams, field enumerators, and grant compliance across low-connectivity regions."
    },
    "legacy-modernization": {
      label: "Legacy Modernization & API Integrations",
      minUsd: 11000,
      maxUsd: 17000,
      minWeeks: 4,
      maxWeeks: 6,
      stack: [
        "TypeScript & Python FastAPI",
        "PostgreSQL",
        "Idempotent Sync Workers",
        "CRM / ERP Connectors",
        "Zero-Downtime Migration Scripts"
      ],
      note: "Replaces fragile spreadsheets and aging systems with feature parity first and automated migration checks."
    }
  };

  var COMPLEXITY_LEVELS = {
    "mvp": {
      label: "Focused v1 MVP (3-5 weeks)",
      multiplier: 0.78,
      minWeeks: 3,
      maxWeeks: 5,
      extraStack: []
    },
    "multi-tenant": {
      label: "Full Multi-Tenant Platform (6-10 weeks)",
      multiplier: 1.18,
      minWeeks: 6,
      maxWeeks: 10,
      extraStack: ["Multi-Tenant Isolation", "Weekly Live Staging"]
    },
    "enterprise": {
      label: "Enterprise / High-Compliance Rollout (10-16 weeks)",
      multiplier: 1.68,
      minWeeks: 10,
      maxWeeks: 16,
      extraStack: ["Immutable Audit Trail", "Security & Load Verification"]
    }
  };

  var ADDONS = {
    "rbac": {
      label: "Multi-Tenant Auth & RBAC",
      minUsd: 2500,
      maxUsd: 4000,
      weeks: 1,
      stack: "SSO/2FA & Postgres RLS"
    },
    "rag": {
      label: "Source-Cited AI / Document RAG",
      minUsd: 3500,
      maxUsd: 5500,
      weeks: 1.5,
      stack: "Cited Document Vault & Eval Suite"
    },
    "billing": {
      label: "Payment & Billing Integration",
      minUsd: 2000,
      maxUsd: 3500,
      weeks: 1,
      stack: "USD Subscriptions & Invoice Ledger"
    },
    "connectors": {
      label: "WhatsApp / Slack / CRM Connectors",
      minUsd: 2000,
      maxUsd: 3500,
      weeks: 1,
      stack: "WhatsApp, Slack & CRM Bridges"
    },
    "cicd": {
      label: "Cloud Deployment & CI/CD",
      minUsd: 1500,
      maxUsd: 2500,
      weeks: 0.5,
      stack: "GCP Cloud Run / AWS & CI/CD"
    }
  };

  function round500(value) {
    return Math.round(value / 500) * 500;
  }

  function formatUsd(value) {
    return "$" + value.toLocaleString("en-US");
  }

  function init() {
    var form = document.getElementById("cost-estimator-form");
    if (!form) return;

    var rangeEl = document.getElementById("est-usd-range");
    var weeksEl = document.getElementById("est-weeks");
    var summaryTypeEl = document.getElementById("est-summary-type");
    var summaryScopeEl = document.getElementById("est-summary-scope");
    var summaryAddonsEl = document.getElementById("est-summary-addons");
    var noteEl = document.getElementById("est-note");
    var stackEl = document.getElementById("est-stack");
    var mailtoEl = document.getElementById("est-mailto");
    var copyBtn = document.getElementById("est-copy");
    var liveEl = document.getElementById("est-live-region");
    var copyStatusEl = document.getElementById("est-copy-status");
    var announceTimer = null;

    function getState() {
      var typeInput = form.querySelector('input[name="projectType"]:checked');
      var scopeInput = form.querySelector('input[name="complexity"]:checked');
      var addonInputs = Array.prototype.slice.call(
        form.querySelectorAll('input[name="addons"]:checked')
      );

      var typeKey = typeInput ? typeInput.value : "web-saas";
      var scopeKey = scopeInput ? scopeInput.value : "multi-tenant";
      var typeData = PROJECT_TYPES[typeKey] || PROJECT_TYPES["web-saas"];
      var scopeData = COMPLEXITY_LEVELS[scopeKey] || COMPLEXITY_LEVELS["multi-tenant"];

      var minUsd = typeData.minUsd * scopeData.multiplier;
      var maxUsd = typeData.maxUsd * scopeData.multiplier;
      var extraWeeks = 0;
      var selectedAddons = [];
      var stackSet = [];

      function pushUnique(item) {
        if (stackSet.indexOf(item) === -1) stackSet.push(item);
      }

      typeData.stack.forEach(pushUnique);
      scopeData.extraStack.forEach(pushUnique);

      addonInputs.forEach(function (el) {
        var addon = ADDONS[el.value];
        if (!addon) return;
        minUsd += addon.minUsd;
        maxUsd += addon.maxUsd;
        extraWeeks += addon.weeks;
        selectedAddons.push(addon.label);
        pushUnique(addon.stack);
      });

      var finalMinUsd = round500(minUsd);
      var finalMaxUsd = round500(maxUsd);
      var finalMinWeeks = Math.round(scopeData.minWeeks + Math.floor(extraWeeks * 0.5));
      var finalMaxWeeks = Math.round(scopeData.maxWeeks + Math.ceil(extraWeeks));

      return {
        typeLabel: typeData.label,
        scopeLabel: scopeData.label,
        note: typeData.note,
        addons: selectedAddons,
        stack: stackSet,
        minUsd: finalMinUsd,
        maxUsd: finalMaxUsd,
        minWeeks: finalMinWeeks,
        maxWeeks: finalMaxWeeks
      };
    }

    function buildPlainSummary(state) {
      var addonLine = state.addons.length ? state.addons.join(", ") : "None selected";
      return [
        "Hi Lewis and Anagum AI team,",
        "",
        "I used the 60-Second AI & Software Cost Estimator on www.anagumai.com and would like a fixed 48-hour written USD quote for this scope:",
        "",
        "Project Type: " + state.typeLabel,
        "Complexity / Scope: " + state.scopeLabel,
        "Optional Add-Ons: " + addonLine,
        "Estimated Range: " + formatUsd(state.minUsd) + " to " + formatUsd(state.maxUsd) + " USD",
        "Estimated Timeline: " + state.minWeeks + " to " + state.maxWeeks + " weeks",
        "Recommended Stack: " + state.stack.join(", "),
        "",
        "Project context & target launch date:",
        "[Share 2-3 lines about what you are building and when you want to launch]"
      ].join("\n");
    }

    function render(shouldAnnounce) {
      var state = getState();
      var usdText = formatUsd(state.minUsd) + " - " + formatUsd(state.maxUsd);
      var weeksText = state.minWeeks + " - " + state.maxWeeks + " weeks";

      if (rangeEl) rangeEl.textContent = usdText;
      if (weeksEl) weeksEl.textContent = weeksText;
      if (summaryTypeEl) summaryTypeEl.textContent = state.typeLabel;
      if (summaryScopeEl) summaryScopeEl.textContent = state.scopeLabel;
      if (summaryAddonsEl) {
        summaryAddonsEl.textContent = state.addons.length
          ? state.addons.join(", ")
          : "None selected";
      }
      if (noteEl) noteEl.textContent = state.note;

      if (stackEl) {
        while (stackEl.firstChild) stackEl.removeChild(stackEl.firstChild);
        state.stack.forEach(function (item) {
          var chip = document.createElement("span");
          chip.className = "est-stack-chip";
          chip.textContent = item;
          stackEl.appendChild(chip);
        });
      }

      if (mailtoEl) {
        var subject = "48-Hour Fixed USD Quote Request: " + state.typeLabel + " (" + usdText + ")";
        var body = buildPlainSummary(state);
        mailtoEl.setAttribute(
          "href",
          "mailto:sales@anagumai.com?subject=" +
            encodeURIComponent(subject) +
            "&body=" +
            encodeURIComponent(body)
        );
      }

      if (shouldAnnounce && liveEl) {
        if (announceTimer) window.clearTimeout(announceTimer);
        announceTimer = window.setTimeout(function () {
          liveEl.textContent =
            "Updated estimate: " +
            formatUsd(state.minUsd) +
            " to " +
            formatUsd(state.maxUsd) +
            " USD, estimated " +
            state.minWeeks +
            " to " +
            state.maxWeeks +
            " weeks for " +
            state.typeLabel +
            ".";
        }, 160);
      }
    }

    form.addEventListener("change", function () {
      render(true);
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var summary = buildPlainSummary(getState());
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summary).then(
            function () {
              if (copyStatusEl) copyStatusEl.textContent = "Scope summary copied to clipboard.";
            },
            function () {
              if (copyStatusEl) copyStatusEl.textContent = "Use the Email button above to send this scope directly.";
            }
          );
        } else if (copyStatusEl) {
          copyStatusEl.textContent = "Use the Email button above to send this scope directly.";
        }
      });
    }

    render(false);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
