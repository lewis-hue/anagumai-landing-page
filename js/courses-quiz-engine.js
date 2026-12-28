(function () {
  "use strict";
  var BANK = window.QUIZ_BANK || [];
  var META = window.QUIZ_META || { title: "Course quiz", payUrl: "/courses", priceLabel: "See courses" };
  var root = document.getElementById("quiz-root");
  if (!root || !BANK.length) return;
  var state = { idx: 0, score: 0, order: [], answered: false };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function start() {
    state.idx = 0; state.score = 0; state.answered = false;
    state.order = BANK.map(function (q, i) { return i; })
      .sort(function () { return Math.random() - 0.5; })
      .map(function (i) { return BANK[i]; });
    render();
  }
  function render() {
    root.innerHTML = "";
    var total = state.order.length;
    if (state.idx >= total) return finish();
    var q = state.order[state.idx];
    root.appendChild(el("p", "font-mono text-xs tracking-wider text-[#84827a]",
      "Question " + (state.idx + 1) + " of " + total + " - score " + state.score));
    root.appendChild(el("h2", "text-2xl font-semibold text-[#161614] pt-3", q[0]));
    var opts = el("div", "grid gap-3 pt-6");
    q[1].forEach(function (opt, i) {
      var b = el("button", "granola-btn-outline w-full text-left", opt);
      b.addEventListener("click", function () { answer(i, opts); });
      opts.appendChild(b);
    });
    root.appendChild(opts);
  }
  function answer(i, opts) {
    if (state.answered) return;
    state.answered = true;
    var q = state.order[state.idx];
    var correct = i === q[2];
    if (correct) state.score++;
    Array.prototype.forEach.call(opts.children, function (b, j) {
      b.disabled = true;
      if (j === q[2]) b.classList.add("granola-btn-primary");
    });
    root.appendChild(el("p", "pt-4 text-sm font-medium " + (correct ? "text-[#485800]" : "text-[#b3402a]"),
      correct ? "Correct. Lesson habit locked in." : "Not quite. The correct answer is highlighted."));
    var next = el("button", "granola-btn-primary mt-4",
      state.idx + 1 >= state.order.length ? "See result" : "Next question");
    next.addEventListener("click", function () { state.idx++; state.answered = false; render(); });
    root.appendChild(next);
  }
  function finish() {
    var total = state.order.length;
    var pct = Math.round((state.score / total) * 100);
    var pass = pct >= 80;
    root.innerHTML = "";
    root.appendChild(el("h2", "text-3xl font-semibold text-[#161614]",
      pass ? "Passed: the core habits are in place." : "Not yet: revisit the missed lessons, then retry."));
    root.appendChild(el("p", "pt-3 text-base text-[#5c5b55]",
      "Score " + state.score + " of " + total + " (" + pct + "%). Pass mark 80%. " +
      (pass ? "The full course adds every produced lesson, workbook packs, templates, and lifetime updates."
            : "The full course workbook walks every concept behind these questions step by step.")));
    var wrap = el("div", "pt-6 grid gap-3");
    var name = el("input", "granola-btn-outline w-full text-left");
    name.type = "text"; name.placeholder = "Your name for the completion line";
    name.setAttribute("aria-label", "Your name for the completion line");
    wrap.appendChild(name);
    var claim = el("p", "font-mono text-sm text-[#161614] pt-2", "");
    var show = el("button", "granola-btn-primary", "Show my completion line");
    show.addEventListener("click", function () {
      claim.textContent = (name.value.trim() || "Learner") + " - " + META.title + " sample quiz: " +
        state.score + "/" + total + " (" + pct + "%), " + (pass ? "PASS (80%+)" : "retry to pass") +
        ", Anagum AI Courses.";
    });
    wrap.appendChild(show);
    wrap.appendChild(claim);
    var again = el("button", "granola-btn-outline", "Retry quiz");
    again.addEventListener("click", start);
    wrap.appendChild(again);
    var buy = el("a", "granola-btn-primary", META.priceLabel);
    buy.href = META.payUrl; buy.target = "_blank"; buy.rel = "noopener";
    wrap.appendChild(buy);
    root.appendChild(wrap);
  }
  start();
})();
