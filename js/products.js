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
      url: "https://app.anagumai.com",
      metrics: [
        { label: "Crawl depth", value: "500 pages / scan" },
        { label: "Isolation", value: "PostgreSQL RLS" },
        { label: "Citations", value: "Passage-linked citations" }
      ],
      pillars: [
        {
          title: "Deep scans",
          body: "Web and literature crawls up to 500 pages indexed into structured evidence matrices."
        },
        {
          title: "Source Writer",
          body: "Hovering any inline citation highlights the exact supporting passage in the vault."
        },
        {
          title: "Custom Apps",
          body: "Generate internal workspace modules directly on your isolated collections."
        },
        {
          title: "Approval gates",
          body: "Role-based access, pooled credits, messaging bridges, and immutable audit trails."
        }
      ],
      privacyUrl: "/privacy"
    }
  ];

  function renderCard(product) {
    var article = document.createElement("article");
    article.className = "pb-card overflow-hidden grid lg:grid-cols-12 items-stretch";

    var left = document.createElement("div");
    left.className = "lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between gap-8";

    var top = document.createElement("div");

    var h3 = document.createElement("h3");
    h3.className = "text-2xl sm:text-3xl font-semibold tracking-tight text-[#161614]";
    var link = document.createElement("a");
    link.href = "/products/" + product.slug;
    link.className = "hover:text-[#485800] transition-colors";
    link.textContent = product.name;
    h3.appendChild(link);
    top.appendChild(h3);

    var tagline = document.createElement("p");
    tagline.className = "pt-2 text-base font-medium text-[#1f1f1d]";
    tagline.textContent = product.tagline;
    top.appendChild(tagline);

    var desc = document.createElement("p");
    desc.className = "pt-3 text-sm sm:text-base leading-relaxed text-[#5c5b55] max-w-xl";
    desc.textContent = product.description;
    top.appendChild(desc);

    var metrics = document.createElement("dl");
    metrics.className = "grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 mt-6 border-t border-[#47432a]/10";
    product.metrics.forEach(function (m) {
      var item = document.createElement("div");
      var dt = document.createElement("dt");
      dt.className = "font-mono text-[11px] uppercase tracking-wider text-[#84827a]";
      dt.textContent = m.label;
      var dd = document.createElement("dd");
      dd.className = "pt-1 font-mono text-sm font-semibold text-[#161614] stat-number";
      dd.textContent = m.value;
      item.appendChild(dt);
      item.appendChild(dd);
      metrics.appendChild(item);
    });
    top.appendChild(metrics);
    left.appendChild(top);

    var actions = document.createElement("div");
    actions.className = "flex flex-wrap items-center gap-3 pt-6 border-t border-[#47432a]/10";
    var launch = document.createElement("a");
    launch.href = product.url;
    launch.rel = "noopener";
    launch.className = "granola-btn-primary granola-btn-sm";
    launch.textContent = "Launch THE EYE";
    actions.appendChild(launch);

    var details = document.createElement("a");
    details.href = "/products/" + product.slug;
    details.className = "granola-btn-outline granola-btn-sm";
    details.textContent = "Read case file";
    actions.appendChild(details);

    var privacy = document.createElement("a");
    privacy.href = product.privacyUrl;
    privacy.className = "text-sm font-medium text-[#5c5b55] hover:text-[#161614] ml-auto";
    privacy.textContent = "Privacy & Support";
    actions.appendChild(privacy);

    left.appendChild(actions);
    article.appendChild(left);

    var right = document.createElement("div");
    right.className = "lg:col-span-5 bg-[#fbfbf8] border-t lg:border-t-0 lg:border-l border-[#47432a]/10 p-8 sm:p-10 flex flex-col justify-center";

    var list = document.createElement("dl");
    list.className = "divide-y divide-[#47432a]/10";
    product.pillars.forEach(function (pillar, index) {
      var row = document.createElement("div");
      row.className = index === 0 ? "pb-4" : index === product.pillars.length - 1 ? "pt-4" : "py-4";
      var dt = document.createElement("dt");
      dt.className = "text-base font-semibold text-[#161614]";
      dt.textContent = pillar.title;
      var dd = document.createElement("dd");
      dd.className = "pt-1 text-sm leading-relaxed text-[#5c5b55]";
      dd.textContent = pillar.body;
      row.appendChild(dt);
      row.appendChild(dd);
      list.appendChild(row);
    });
    right.appendChild(list);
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
