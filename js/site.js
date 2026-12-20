// Site motion: one orchestrated hero sequence plus quiet scroll reveals.
// Everything on the page is fully visible without JavaScript; the tweens
// below only animate FROM an offset, so a missing library, a blocked CDN
// (all scripts here are first-party anyway) or a reduced-motion preference
// degrades to the finished static page.
(function () {
  "use strict";

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function finePointer() {
    return window.matchMedia("(pointer: fine)").matches;
  }

  function initCounters(gsap, trigger) {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      if (!isFinite(target)) return;
      var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
      var state = { value: 0 };
      gsap.to(state, {
        value: target,
        duration: 1.4,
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
        y: 28,
        opacity: 0,
        duration: 0.72,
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
        var progress = (vh * 0.82 - rect.top) / (vh * 0.52);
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
    // Keep hero headline visible at opacity 1 on first paint (protects LCP & Speed Index)
    // while keeping subtle staggered entrance on the interactive trace card.
    var timeline = gsap.timeline({ defaults: { ease: "power2.out" } });
    timeline
      .from("[data-trace]", { y: 12, duration: 0.45 })
      .from("[data-trace] .trace-step", { x: -6, duration: 0.35, stagger: 0.14 }, "-=0.25");
  }

  function initMagnet() {
    if (!finePointer() || reducedMotion()) return;
    var strength = 6;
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

  function initLazyDemos() {
    var players = document.querySelectorAll("[data-demo-player]");
    if (!players.length) return;
    function hydrate(player) {
      if (player.getAttribute("data-demo-loaded") === "1") return;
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
      if (captionEl && rawCues) {
        try {
          var cues = JSON.parse(rawCues);
          video.addEventListener("timeupdate", function () {
            var t = video.currentTime || 0;
            for (var i = 0; i < cues.length; i++) {
              if (t >= cues[i].start && t < cues[i].end) {
                if (captionEl.textContent !== cues[i].text) {
                  captionEl.textContent = cues[i].text;
                }
                return;
              }
            }
          });
        } catch (_) {
          // Ignore malformed cues
        }
      }
    }
    if (typeof IntersectionObserver === "undefined") {
      players.forEach(hydrate);
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            hydrate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "300px 0px 300px 0px", threshold: 0.01 }
    );
    players.forEach(function (player) {
      observer.observe(player);
    });
  }

  function init() {
    initLazyDemos();
    initTaglineReveal();
    initMagnet();
    if (reducedMotion()) return;
    if (typeof window.gsap === "undefined") return;
    var gsap = window.gsap;
    var hasTrigger = typeof window.ScrollTrigger !== "undefined";
    if (hasTrigger) gsap.registerPlugin(window.ScrollTrigger);
    initHero(gsap);
    if (hasTrigger) {
      initReveals(gsap);
      initCounters(gsap, true);
      // Images and webfonts shift section positions after first paint;
      // re-measure once everything lands so mobile triggers cannot stick.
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
