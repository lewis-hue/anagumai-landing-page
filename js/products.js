// Central product catalog for anagumai.com. Single source of truth for the
// homepage #products section and /products. To add a product, append an
// entry; no markup changes needed. Statuses: Live | Private Beta | Launching Soon.
(function () {
  "use strict";

  var PRODUCTS = [
    {
      slug: "the-eye",
      name: "THE EYE",
      tagline: "Verifiable AI research and team operations workspace",
      description:
        "Live web research up to 500 pages per scan, citation-backed synthesis, structured evidence matrices, custom workspace apps, and role-based human approval gates in one isolated worksuite.",
      platforms: ["Web Platform", "Multi-Tenant SaaS"],
      status: "Live",
      url: "https://app.anagumai.com",
      image: "/images/studio-product-review.jpg",
      imageAlt: "Anagum AI engineers reviewing THE EYE workspace and citation outputs",
      highlights: [
        "Source-linked citations mapped to exact passages",
        "Role-based workspaces with human approval gates",
        "Custom apps built directly on your workspace data spine"
      ],
      supportEmail: "support@anagumai.com",
      privacyUrl: "/privacy",
    },
  ];

  function pill(text, tone) {
    var span = document.createElement("span");
    var base =
      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold";
    if (tone === "live") {
      span.className = base + " border-emerald-200 bg-emerald-50 text-emerald-800";
      var dot = document.createElement("span");
      dot.className = "h-1.5 w-1.5 rounded-full bg-emerald-600";
      dot.setAttribute("aria-hidden", "true");
      span.appendChild(dot);
      span.appendChild(document.createTextNode(text));
    } else {
      span.className = base + " border-slate-200 bg-slate-50 text-slate-700";
      span.textContent = text;
    }
    return span;
  }

  function card(product) {
    var article = document.createElement("article");
    article.className =
      "pb-card overflow-hidden grid lg:grid-cols-12 items-stretch";

    var media = document.createElement("div");
    media.className = "lg:col-span-5 bg-slate-100 border-b lg:border-b-0 lg:border-r border-slate-200";
    var img = document.createElement("img");
    img.src = product.image;
    img.alt = product.imageAlt;
    img.loading = "lazy";
    img.className = "h-full w-full object-cover aspect-[16/10] lg:aspect-auto";
    media.appendChild(img);
    article.appendChild(media);

    var body = document.createElement("div");
    body.className = "lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5";

    var top = document.createElement("div");
    var badges = document.createElement("div");
    badges.className = "flex flex-wrap items-center gap-2";
    badges.appendChild(pill(product.status, product.status === "Live" ? "live" : ""));
    product.platforms.forEach(function (platform) {
      badges.appendChild(pill(platform, ""));
    });
    top.appendChild(badges);

    var title = document.createElement("h3");
    title.className = "pt-4 text-2xl font-extrabold tracking-tight text-slate-900";
    var name = document.createElement("a");
    name.href = "/products/" + product.slug;
    name.className = "hover:text-secondary transition-colors";
    name.textContent = product.name;
    title.appendChild(name);
    top.appendChild(title);

    var tagline = document.createElement("p");
    tagline.className = "pt-1 text-base font-semibold text-slate-800";
    tagline.textContent = product.tagline;
    top.appendChild(tagline);

    var description = document.createElement("p");
    description.className = "pt-3 text-sm sm:text-base leading-relaxed text-slate-600";
    description.textContent = product.description;
    top.appendChild(description);

    if (product.highlights && product.highlights.length) {
      var list = document.createElement("ul");
      list.className = "pt-4 grid gap-2 text-sm text-slate-700";
      product.highlights.forEach(function (item) {
        var li = document.createElement("li");
        li.className = "flex items-start gap-2";
        var mark = document.createElement("span");
        mark.className = "mt-1.5 h-1.5 w-1.5 rounded-full bg-secondary shrink-0";
        mark.setAttribute("aria-hidden", "true");
        li.appendChild(mark);
        li.appendChild(document.createTextNode(item));
        list.appendChild(li);
      });
      top.appendChild(list);
    }

    body.appendChild(top);

    var actions = document.createElement("div");
    actions.className = "flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200";
    var visit = document.createElement("a");
    visit.className = "btn btn-primary btn-sm";
    visit.href = product.url;
    visit.textContent = product.status === "Live" ? "Open THE EYE" : "Request access";
    if (/^https?:/.test(product.url)) visit.rel = "noopener";
    actions.appendChild(visit);

    var details = document.createElement("a");
    details.className = "btn btn-outline btn-sm border-slate-300";
    details.href = "/products/" + product.slug;
    details.textContent = "Read case file";
    actions.appendChild(details);

    var privacy = document.createElement("a");
    privacy.className = "text-sm font-semibold text-slate-600 hover:text-slate-900 ml-auto";
    privacy.href = product.privacyUrl;
    privacy.textContent = "Privacy & Support";
    actions.appendChild(privacy);

    body.appendChild(actions);
    article.appendChild(body);
    return article;
  }

  function renderAll() {
    document.querySelectorAll("[data-products]").forEach(function (mount) {
      mount.textContent = "";
      var grid = document.createElement("div");
      grid.className = mount.getAttribute("data-products") || "grid gap-6 pt-8";
      PRODUCTS.forEach(function (product) {
        grid.appendChild(card(product));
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
