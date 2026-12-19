// Central product catalog for anagumai.com. Single source of truth for
// #products mounts when JS is active; static HTML mirrors this structure so
// first paint and crawlers see the exact same concrete product showcase.
(function () {
  "use strict";

  var PRODUCTS = [
    {
      slug: "the-eye",
      name: "THE EYE",
      tagline: "Verifiable AI research and team operations worksuite",
      description:
        "Isolated multi-tenant workspaces for live 500-page web research scans, passage-linked citation drafting, evidence matrices, custom workspace apps, and role-based human approval gates.",
      platforms: ["Web Platform", "Multi-Tenant SaaS"],
      status: "Live",
      url: "https://app.anagumai.com",
      metrics: [
        { label: "Crawl depth", value: "500 pages / scan" },
        { label: "Isolation", value: "PostgreSQL RLS" },
        { label: "Citations", value: "Exact passage map" }
      ],
      privacyUrl: "/privacy"
    }
  ];

  function createPill(text, live) {
    var span = document.createElement("span");
    span.className = live
      ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-medium text-emerald-800"
      : "inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-xs text-slate-600";
    if (live) {
      var dot = document.createElement("span");
      dot.className = "h-1.5 w-1.5 rounded-full bg-emerald-600";
      dot.setAttribute("aria-hidden", "true");
      span.appendChild(dot);
    }
    span.appendChild(document.createTextNode(text));
    return span;
  }

  function renderCard(product) {
    var article = document.createElement("article");
    article.className = "pb-card overflow-hidden grid lg:grid-cols-12 items-stretch";

    var left = document.createElement("div");
    left.className = "lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between gap-8";

    var top = document.createElement("div");
    var badges = document.createElement("div");
    badges.className = "flex flex-wrap items-center gap-2";
    badges.appendChild(createPill(product.status, product.status === "Live"));
    product.platforms.forEach(function (p) {
      badges.appendChild(createPill(p, false));
    });
    top.appendChild(badges);

    var h3 = document.createElement("h3");
    h3.className = "pt-5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-950";
    var link = document.createElement("a");
    link.href = "/products/" + product.slug;
    link.className = "hover:text-secondary transition-colors";
    link.textContent = product.name;
    h3.appendChild(link);
    top.appendChild(h3);

    var tagline = document.createElement("p");
    tagline.className = "pt-2 text-base font-medium text-slate-800";
    tagline.textContent = product.tagline;
    top.appendChild(tagline);

    var desc = document.createElement("p");
    desc.className = "pt-3 text-sm sm:text-base leading-relaxed text-slate-600 max-w-xl";
    desc.textContent = product.description;
    top.appendChild(desc);

    var metrics = document.createElement("dl");
    metrics.className = "grid grid-cols-3 gap-4 pt-6 mt-6 border-t border-slate-200";
    product.metrics.forEach(function (m) {
      var item = document.createElement("div");
      var dt = document.createElement("dt");
      dt.className = "font-mono text-[11px] uppercase tracking-wider text-slate-500";
      dt.textContent = m.label;
      var dd = document.createElement("dd");
      dd.className = "pt-1 text-sm font-semibold text-slate-900 stat-number";
      dd.textContent = m.value;
      item.appendChild(dt);
      item.appendChild(dd);
      metrics.appendChild(item);
    });
    top.appendChild(metrics);
    left.appendChild(top);

    var actions = document.createElement("div");
    actions.className = "flex flex-wrap items-center gap-3 pt-6 border-t border-slate-200";
    var launch = document.createElement("a");
    launch.href = product.url;
    launch.rel = "noopener";
    launch.className = "inline-flex items-center rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors";
    launch.textContent = "Launch THE EYE";
    actions.appendChild(launch);

    var details = document.createElement("a");
    details.href = "/products/" + product.slug;
    details.className = "inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 transition-colors";
    details.textContent = "Read case file";
    actions.appendChild(details);

    var privacy = document.createElement("a");
    privacy.href = product.privacyUrl;
    privacy.className = "text-sm font-medium text-slate-600 hover:text-slate-950 ml-auto";
    privacy.textContent = "Privacy & Support";
    actions.appendChild(privacy);

    left.appendChild(actions);
    article.appendChild(left);

    var right = document.createElement("div");
    right.className = "lg:col-span-5 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 p-6 sm:p-8 flex flex-col justify-center";

    var slice = document.createElement("div");
    slice.className = "vignette-light";
    var bar = document.createElement("div");
    bar.className = "vignette-bar";
    bar.innerHTML = "<span>source-writer · draft.md</span><span>2 verified passages</span>";
    slice.appendChild(bar);

    var body = document.createElement("div");
    body.className = "p-5 space-y-4 text-xs sm:text-[13px] leading-relaxed";
    body.innerHTML =
      '<div class="space-y-2">' +
      '<p class="font-mono text-[10px] uppercase tracking-wider text-slate-400">Draft Canvas</p>' +
      '<p class="text-slate-800">Retention terms must not exceed 90 days for personal workspace exports <span class="vignette-cite">[1] Policy §4.2</span> and require workspace admin sign-off before external dispatch <span class="vignette-cite">[2] Audit R-09</span>.</p>' +
      '</div>' +
      '<div class="rounded-md border border-amber-200 bg-amber-50/80 p-3 space-y-1">' +
      '<p class="font-mono text-[10px] uppercase tracking-wider text-amber-800">Literature Vault · Matched Passage</p>' +
      '<p class="text-amber-950">"Section 4.2: Workspace exports remain isolated by tenant prefix and expire within 90 calendar days."</p>' +
      '</div>';
    slice.appendChild(body);
    right.appendChild(slice);
    article.appendChild(right);

    return article;
  }

  function renderAll() {
    document.querySelectorAll("[data-products]").forEach(function (mount) {
      if (mount.getAttribute("data-products-hydrated") === "static") return;
      mount.textContent = "";
      var grid = document.createElement("div");
      grid.className = "grid gap-6 pt-10";
      PRODUCTS.forEach(function (product) {
        grid.appendChild(renderCard(product));
      });
      mount.appendChild(grid);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAll, { once: true });
  } else {
    renderAll();
  }
})();
