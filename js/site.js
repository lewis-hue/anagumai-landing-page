// Site motion: Granola-inspired calm spring reveals, scroll-elevated pill header,
// and word-by-word tagline illumination. Fully visible without JS or under reduced motion.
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
    initHeaderScroll();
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
