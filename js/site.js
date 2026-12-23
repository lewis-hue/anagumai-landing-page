// Site motion: calm spring reveals, scroll-elevated pill header,
// word-by-word tagline illumination, lazy demo players, and tabbed walkthroughs.
// Fully visible without JS or under reduced motion.
(function () {
  "use strict";

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function finePointer() {
    return window.matchMedia("(pointer: fine)").matches;
  }

  function initHeaderScroll() {
    var header = document.querySelector(".granola-header");
    if (!header) return;
    function sync() {
      if (window.scrollY > 18) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    }
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  function initCounters(gsap, trigger) {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      if (!isFinite(target)) return;
      var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
      var state = { value: 0 };
      gsap.to(state, {
        value: target,
        duration: 1.35,
        ease: "power2.out",
        scrollTrigger: trigger
          ? { trigger: el, start: "top 88%", once: true }
          : undefined,
        onUpdate: function () {
          el.textContent = state.value.toFixed(decimals);
        }
      });
    });
  }

  function initReveals(gsap) {
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      gsap.from(el, {
        y: 22,
        opacity: 0,
        duration: 0.78,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });
  }

  function initTaglineReveal() {
    var containers = document.querySelectorAll("[data-tagline-reveal]");
    if (!containers.length) return;
    if (reducedMotion()) {
      containers.forEach(function (c) {
        c.querySelectorAll(".tagline-word").forEach(function (w) { w.classList.add("is-lit"); });
      });
      return;
    }
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight || 800;
      containers.forEach(function (container) {
        var rect = container.getBoundingClientRect();
        var words = container.querySelectorAll(".tagline-word");
        if (!words.length) return;
        var progress = (vh * 0.84 - rect.top) / (vh * 0.50);
        var clamped = Math.max(0, Math.min(1, progress));
        var litCount = Math.round(clamped * words.length);
        for (var i = 0; i < words.length; i++) {
          if (i < litCount) words[i].classList.add("is-lit");
          else words[i].classList.remove("is-lit");
        }
      });
    }
    function schedule() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    update();
  }

  function initHero(gsap) {
    var hero = document.querySelector("[data-hero]");
    if (!hero) return;
    var trace = hero.querySelector("[data-trace]");
    if (!trace) return;
    var timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    timeline
      .from(trace, { y: 14, duration: 0.6 })
      .from("[data-trace] .trace-step", { y: 8, opacity: 0, duration: 0.42, stagger: 0.12 }, "-=0.35");
  }

  function initMagnet() {
    if (!finePointer() || reducedMotion()) return;
    var strength = 4.5;
    document.querySelectorAll("[data-magnet]").forEach(function (el) {
      el.addEventListener("pointermove", function (event) {
        var box = el.getBoundingClientRect();
        var dx = event.clientX - (box.left + box.width / 2);
        var dy = event.clientY - (box.top + box.height / 2);
        var pull = strength / Math.max(box.width, box.height);
        el.style.transform = "translate(" + (dx * pull * 2).toFixed(1) + "px," + (dy * pull * 2).toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "";
      });
    });
  }

  function syncActiveMilestone(player, currentTime) {
    var milestones = Array.prototype.slice.call(
      player.querySelectorAll(".walkthrough-milestone[data-seek]")
    );
    if (!milestones.length) return;
    var activeIndex = 0;
    for (var i = 0; i < milestones.length; i++) {
      var seekAt = parseFloat(milestones[i].getAttribute("data-seek"));
      if (isFinite(seekAt) && currentTime + 0.25 >= seekAt) {
        activeIndex = i;
      }
    }
    for (var j = 0; j < milestones.length; j++) {
      var isCurrent = j === activeIndex;
      if (isCurrent) {
        milestones[j].classList.add("is-active");
        milestones[j].setAttribute("aria-current", "true");
      } else {
        milestones[j].classList.remove("is-active");
        milestones[j].removeAttribute("aria-current");
      }
    }
  }

  function hydrateDemoPlayer(player) {
    if (!player || player.getAttribute("data-demo-loaded") === "1") return;
    player.setAttribute("data-demo-loaded", "1");
    var video = player.querySelector("video[data-demo-video]");
    if (!video) return;
    video.querySelectorAll("source[data-src]").forEach(function (src) {
      src.setAttribute("src", src.getAttribute("data-src"));
      src.removeAttribute("data-src");
    });
    video.load();
    var captionEl = player.querySelector("[data-demo-caption]");
    var rawCues = player.getAttribute("data-cues");
    var cues = null;
    if (captionEl && rawCues) {
      try {
        cues = JSON.parse(rawCues);
      } catch (_) {
        cues = null;
      }
    }
    video.addEventListener("timeupdate", function () {
      var t = video.currentTime || 0;
      syncActiveMilestone(player, t);
      if (!cues || !captionEl) return;
      for (var i = 0; i < cues.length; i++) {
        if (t >= cues[i].start && t < cues[i].end) {
          if (captionEl.textContent !== cues[i].text) {
            captionEl.textContent = cues[i].text;
          }
          return;
        }
      }
    });
  }

  function bindDemoSeekButtons(player) {
    if (!player || player.getAttribute("data-seek-bound") === "1") return;
    player.setAttribute("data-seek-bound", "1");
    var video = player.querySelector("video[data-demo-video]");
    if (!video) return;
    var pendingSeek = null;

    video.addEventListener("loadedmetadata", function () {
      if (pendingSeek !== null) {
        var target = pendingSeek;
        pendingSeek = null;
        video.currentTime = target;
        var p = video.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
      }
    });

    player.querySelectorAll("[data-seek]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var seconds = parseFloat(btn.getAttribute("data-seek"));
        if (!isFinite(seconds)) return;
        hydrateDemoPlayer(player);
        syncActiveMilestone(player, seconds);
        if (video.readyState >= 1) {
          pendingSeek = null;
          video.currentTime = seconds;
          var p = video.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        } else {
          pendingSeek = seconds;
        }
      });
    });
  }

  function initLazyDemos() {
    var players = document.querySelectorAll("[data-demo-player]");
    if (!players.length) return;
    players.forEach(bindDemoSeekButtons);

    function isHiddenPanel(el) {
      return Boolean(el.closest("[hidden]"));
    }

    if (typeof IntersectionObserver === "undefined") {
      players.forEach(function (player) {
        if (!isHiddenPanel(player)) hydrateDemoPlayer(player);
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !isHiddenPanel(entry.target)) {
            hydrateDemoPlayer(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "300px 0px 300px 0px", threshold: 0.01 }
    );
    players.forEach(function (player) {
      if (!isHiddenPanel(player)) observer.observe(player);
    });
  }

  function initWalkthroughTabs() {
    var tabs = Array.prototype.slice.call(
      document.querySelectorAll("[data-walkthrough-tab]")
    );
    if (!tabs.length) return;

    function activate(tabId, focusTab) {
      tabs.forEach(function (tab) {
        var selected = tab.getAttribute("data-walkthrough-tab") === tabId;
        tab.setAttribute("aria-selected", selected ? "true" : "false");
        tab.setAttribute("tabindex", selected ? "0" : "-1");
        if (selected && focusTab) tab.focus();
      });

      document.querySelectorAll("[data-walkthrough-panel]").forEach(function (panel) {
        var isMatch = panel.getAttribute("data-walkthrough-panel") === tabId;
        if (isMatch) {
          panel.hidden = false;
          var player = panel.querySelector("[data-demo-player]");
          if (player) {
            bindDemoSeekButtons(player);
            hydrateDemoPlayer(player);
          }
        } else {
          panel.querySelectorAll("video").forEach(function (v) {
            if (!v.paused) v.pause();
          });
          panel.hidden = true;
        }
      });

      if (typeof window.ScrollTrigger !== "undefined") {
        window.ScrollTrigger.refresh();
      }
    }

    tabs.forEach(function (tab, index) {
      var isSelected = tab.getAttribute("aria-selected") === "true";
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");

      tab.addEventListener("click", function () {
        activate(tab.getAttribute("data-walkthrough-tab"), false);
      });

      tab.addEventListener("keydown", function (event) {
        var nextIndex = null;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;
        if (nextIndex !== null) {
          event.preventDefault();
          activate(tabs[nextIndex].getAttribute("data-walkthrough-tab"), true);
        }
      });
    });
  }

  function initPostHog() {
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
    var script = document.createElement("script");
    script.src = "/js/posthog-config.js";
    script.async = true;
    script.onload = function () {
      var cfg = window.__ANAGUM_POSTHOG__;
      if (!cfg || !cfg.key) return;
      var host = (cfg.host || "https://us.i.posthog.com").replace(/\/+$/, "");
      var did = "";
      try {
        did = localStorage.getItem("anagum_ph_id") || "";
        if (!did) {
          did = (window.crypto && crypto.randomUUID)
            ? crypto.randomUUID()
            : ("anon-" + Math.random().toString(36).slice(2) + Date.now().toString(36));
          localStorage.setItem("anagum_ph_id", did);
        }
      } catch (_) {
        did = "anon-" + Math.random().toString(36).slice(2);
      }
      function send(eventName, extra) {
        var props = Object.assign(
          {
            $current_url: window.location.href,
            $host: window.location.host,
            $pathname: window.location.pathname,
            $referrer: document.referrer || "",
            $lib: "anagum-web",
          },
          extra || {}
        );
        try {
          fetch(host + "/capture/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              api_key: cfg.key,
              event: eventName,
              distinct_id: did,
              properties: props,
            }),
            keepalive: true,
          }).catch(function () {});
        } catch (_) {}
      }
      send("$pageview");
      document.addEventListener("click", function (ev) {
        var link = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
        if (!link) return;
        var href = link.getAttribute("href") || "";
        if (href.indexOf("app.anagumai.com") !== -1 || href.indexOf("/contact") !== -1 || href.indexOf("mailto:") === 0) {
          send("marketing_cta_clicked", {
            cta_href: href,
            cta_text: (link.textContent || "").trim().slice(0, 80),
          });
        }
      }, { passive: true });
    };
    document.head.appendChild(script);
  }

  function init() {
    initHeaderScroll();
    initLazyDemos();
    initWalkthroughTabs();
    initTaglineReveal();
    initMagnet();
    initPostHog();
    if (reducedMotion()) return;
    if (typeof window.gsap === "undefined") return;
    var gsap = window.gsap;
    var hasTrigger = typeof window.ScrollTrigger !== "undefined";
    if (hasTrigger) gsap.registerPlugin(window.ScrollTrigger);
    initHero(gsap);
    if (hasTrigger) {
      initReveals(gsap);
      initCounters(gsap, true);
      window.addEventListener("load", function () {
        window.ScrollTrigger.refresh();
      });
    } else {
      initCounters(gsap, false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
