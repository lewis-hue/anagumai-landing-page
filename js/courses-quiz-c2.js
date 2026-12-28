(function () {
  "use strict";
  // Course 2 question bank: 3 per lesson, derived from founder/courses/course-2-complete.md
  var BANK = [
    ["L1: Why does one fabricated reference hurt the whole chapter?", ["It wastes examiner time", "It destroys trust in the true entries too", "It changes the word count"], 1],
    ["L1: What is the total defence against fabricated references?", ["Write faster", "Verify every reference live", "Use fewer references"], 1],
    ["L1: What do examiners do to references now?", ["Ignore them", "Spot-check them in minutes", "Only count them"], 1],
    ["L2: Which two databases does the verifier check against?", ["Google and Bing", "Crossref and OpenAlex", "Scopus and Web of Science"], 1],
    ["L2: Does the free Citation and DOI Verifier need signup?", ["Yes, always", "No, it runs with no signup", "Only on weekends"], 1],
    ["L2: What does the verifier flag?", ["Missing DOIs, mismatches, retracted papers", "Long titles", "Old books"], 0],
    ["L3: An amber result means what?", ["DOI does not exist", "DOI resolves but metadata differs", "Perfect match"], 1],
    ["L3: Correct order of work when triaging results?", ["Green, amber, red", "Red, amber, green", "Random order"], 1],
    ["L3: A red result means what?", ["DOI resolves to a different paper", "DOI does not resolve at all", "Title too long"], 1],
    ["L4: Which is a fake-journal smell?", ["Peer review in 7 days promised", "Indexed in Crossref", "Print ISSN exists"], 0],
    ["L4: Rule for retracted papers?", ["Cite them quietly", "Never cite silently", "Cite them first"], 1],
    ["L4: When in doubt, a source must do what to enter your list?", ["Exist in Crossref or OpenAlex with matching metadata", "Have a nice PDF", "Be cited by friends"], 0],
    ["L5: Fix broken citations from where?", ["Memory", "The database record", "Another AI chat"], 1],
    ["L5: When do you re-run the verifier after fixes?", ["After every batch", "Only at submission", "Never"], 0],
    ["L5: Most citation breaks are what kind?", ["Mechanical: wrong year, swapped authors, DOI typos", "Philosophical", "Unfixable"], 0],
    ["L6: Evidence matrix columns are?", ["Citation, method, sample, finding, limitation, relevance", "Colour, length, price", "Author age, city, publisher logo"], 0],
    ["L6: Ten honest matrix rows beat what?", ["Forty skimmed ones", "One perfect source", "Zero sources"], 0],
    ["L6: Your matrix becomes all of these except?", ["Chapter outline", "Viva defence rehearsal", "Exam timetable"], 2],
    ["L7: What travels with every extracted claim?", ["Its source page number", "Your opinion of it", "The author's photo"], 0],
    ["L7: If you cannot find the claim's page, what happens?", ["Claim enters anyway", "Claim stays out of the matrix", "Cite the abstract"], 1],
    ["L7: Extract claims from what?", ["PDFs you have opened", "Other people's reviews", "Search snippets"], 0],
    ["L8: Contradictions between studies are what?", ["Embarrassments to hide", "Findings to explain", "Errors to delete"], 1],
    ["L8: Which paragraph do you write first?", ["Summary", "Comparison", "Acknowledgements"], 1],
    ["L8: Explaining disagreement means naming differences in?", ["Font and margins", "Country, year, sample, tool", "Word count"], 1],
    ["L9: Strong review chapter structure is?", ["Theme, evidence, tension, gap", "Chronology only", "Alphabetical by author"], 0],
    ["L9: Chapter themes come from where?", ["Grouping matrix rows", "Guessing", "Copying another thesis"], 0],
    ["L9: Each theme section opens with what?", ["The claim landscape", "Your biography", "The title page"], 0],
    ["L10: Switching citation styles means you retype references?", ["Yes, always", "Never: export from the verified list", "Only DOIs"], 1],
    ["L10: Verification and style are which two different jobs?", ["Truth versus formatting", "Speed versus cost", "Length versus width"], 0],
    ["L10: Before formatting week, check what?", ["Your phone battery", "Department guide for the house variant", "Printer ink"], 1],
    ["L11: Draft your thesis edits in which file?", ["The exported master", "A copy, keeping the master clean", "Screenshots"], 1],
    ["L11: Final export check happens on what device?", ["A printer only", "Your phone, scrolling it", "A smartwatch"], 1],
    ["L11: Paste into your thesis template how?", ["All at once, unchecked", "In sections, checking after each paste", "By retyping"], 1],
    ["L12: Share progress with supervisors how?", ["Screenshots in chat", "The shared workspace itself", "Verbal summaries"], 1],
    ["L12: Share access by what so it ends cleanly?", ["Personal Gmail", "Institutional email", "Public links"], 1],
    ["L12: One shared matrix prevents what?", ["Five diverging reference lists", "All disagreements", "Long chapters"], 0],
    ["L13: Supervisor progress export includes which four numbers?", ["Verified refs, matrix rows, themes, open gaps", "Words, pages, fonts, colours", "Citations per hour"], 0],
    ["L13: Attach what report to the export?", ["Zero-red verifier report", "Weather forecast", "Old draft"], 0],
    ["L13: Ask your supervisor how many questions?", ["Ten vague ones", "One specific question", "None ever"], 1],
    ["L14: Why re-check retractions at the final pass?", ["Papers retract between draft and submission", "For fun", "To lengthen the list"], 0],
    ["L14: Final read-aloud catches what eyes miss?", ["Swapped authors and errors", "Nothing", "Only typos"], 0],
    ["L14: Final pass runs on which list?", ["An old draft", "The exact submission list in submission style", "Your memory"], 1],
    ["L15: Which is an examiner trap?", ["Orphan reference never cited", "Verified DOI", "Page-linked claim"], 0],
    ["L15: Secondary citation presented as primary reading is?", ["Good practice", "A trap: fake primary reading", "Required style"], 1],
    ["L15: Your defence against all five traps is?", ["Matrix plus audit trail", "Longer chapters", "More references"], 0],
    ["L16: Submission master file rule?", ["Export from verified list, draft in copies", "Edit the master directly", "No backups needed"], 0],
    ["L16: After submitting, you should what?", ["Keep tinkering", "Stop editing", "Resubmit weekly"], 1],
    ["L16: Backup copy lives where?", ["Only on your laptop", "Outside your laptop too", "Nowhere"], 1]
  ];

  var root = document.getElementById("quiz-root");
  if (!root) return;
  var state = { idx: 0, score: 0, order: BANK.slice(), answered: false };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function start() {
    state.idx = 0; state.score = 0; state.answered = false;
    // shuffle copy, keep answers attached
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
    var head = el("p", "font-mono text-xs tracking-wider text-[#84827a]",
      "Question " + (state.idx + 1) + " of " + total + " - score " + state.score);
    root.appendChild(head);
    root.appendChild(el("h2", "text-2xl font-semibold text-[#161614] pt-3", q[0]));
    var opts = el("div", "grid gap-3 pt-6");
    q[1].forEach(function (opt, i) {
      var b = el("button", "granola-btn-outline w-full text-left", opt);
      b.addEventListener("click", function () { answer(i, b, opts); });
      opts.appendChild(b);
    });
    root.appendChild(opts);
  }

  function answer(i, btn, opts) {
    if (state.answered) return;
    state.answered = true;
    var q = state.order[state.idx];
    var correct = i === q[2];
    if (correct) state.score++;
    Array.prototype.forEach.call(opts.children, function (b, j) {
      b.disabled = true;
      if (j === q[2]) b.classList.add("granola-btn-primary");
    });
    var fb = el("p", "pt-4 text-sm font-medium " + (correct ? "text-[#485800]" : "text-[#b3402a]"),
      correct ? "Correct. Lesson habit locked in." : "Not quite. The correct answer is highlighted. Revisit this lesson in the workbook.");
    root.appendChild(fb);
    var next = el("button", "granola-btn-primary mt-4", state.idx + 1 >= state.order.length ? "See result" : "Next question");
    next.addEventListener("click", function () { state.idx++; state.answered = false; render(); });
    root.appendChild(next);
  }

  function finish() {
    var total = state.order.length;
    var pct = Math.round((state.score / total) * 100);
    var pass = pct >= 80;
    root.innerHTML = "";
    root.appendChild(el("h2", "text-3xl font-semibold text-[#161614]",
      pass ? "Passed: you think like a verifier." : "Not yet: revisit the missed lessons, then retry."));
    root.appendChild(el("p", "pt-3 text-base text-[#5c5b55]",
      "Score " + state.score + " of " + total + " (" + pct + "%). " +
      (pass ? "This sample quiz covers all 16 lessons of AI-Verified Research for Postgraduates. The full course adds the workbook, evidence-matrix templates, and supervisor-ready exports."
            : "The pass mark is 80%. The full course workbook walks every concept behind these questions step by step.")));
    var wrap = el("div", "pt-6 grid gap-3");
    var name = el("input", "granola-btn-outline w-full text-left");
    name.type = "text"; name.placeholder = "Your name for the completion line";
    name.setAttribute("aria-label", "Your name for the completion line");
    wrap.appendChild(name);
    var claim = el("p", "font-mono text-sm text-[#161614] pt-2", "");
    var show = el("button", "granola-btn-primary", "Show my completion line");
    show.addEventListener("click", function () {
      claim.textContent = (name.value.trim() || "Learner") + " - AI-Verified Research for Postgraduates sample quiz: " +
        state.score + "/" + total + " (" + pct + "%), " + (pass ? "PASS (80%+)" : "retry to pass") +
        ", Anagum AI Courses.";
    });
    wrap.appendChild(show);
    wrap.appendChild(claim);
    var again = el("button", "granola-btn-outline", "Retry quiz");
    again.addEventListener("click", start);
    wrap.appendChild(again);
    var buy = el("a", "granola-btn-primary", "Get Course 2 founding price $49");
    buy.href = "https://paystack.com/pay/-h3iwvwmv2";
    buy.target = "_blank"; buy.rel = "noopener";
    wrap.appendChild(buy);
    root.appendChild(wrap);
  }

  start();
})();
