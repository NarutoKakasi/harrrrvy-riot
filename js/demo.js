/* ============================================================
   demo.js : the interactive roast flow
   ============================================================ */
(function () {
  "use strict";

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));
  const HRV = window.HRV || {};

  const SAMPLE = [
    "ALEX SHARMA",
    "Aspiring Data Scientist | Python · SQL · Team Player",
    "",
    "EXPERIENCE",
    "Data Intern — Nimbus Labs (3 months)",
    "• Worked on dashboards and helped the analytics team with reporting",
    "• Familiar with machine learning and cloud tools",
    "",
    "SKILLS",
    "Python, SQL, Excel, PowerPoint, hardworking, passionate, fast learner",
    "",
    "PROJECTS",
    "• Built a chatbot using AI. Made a website. Used data."
  ].join("\n");

  const textarea = $("#resumeText");
  const charCount = $("#charCount");
  const roastBtn = $("#roastBtn");
  const stage = $("#demoStage") || HRV.demoStage;
  const scoreNum = $("#scoreNum");
  const verdictEl = $("#verdict");
  const stampEl = $("#stamp");
  const fixesEl = $("#fixes");
  const resultMode = $("#resultMode");
  const arc = $(".gauge-arc");
  const bars = $$(".rbar", stage);
  const modeButtons = $$(".mode");

  const R = 68;
  const C = 2 * Math.PI * R;
  if (arc) {
    arc.style.strokeDasharray = C + " " + C;
    arc.style.strokeDashoffset = String(C);
  }

  const LOADING = [
    "Reading the damage…",
    "Counting red flags…",
    "Consulting the recruiter…",
    "Sharpening the verdict…"
  ];

  const VERDICTS = {
    low: [
      "You listed Python. Impressive. Now show me what you've actually built.",
      "Your resume says you're passionate. So does half the internet.",
      "Recruiters give you six seconds. Yours gives them four reasons to leave.",
      "This isn't a resume, it's a list of aspirations with formatting."
    ],
    mid: [
      "There's potential here. Unfortunately, potential doesn't get interviews.",
      "You've done things. Now say what changed because you did them.",
      "Half of this is evidence. The other half is vibes. Guess which half gets read.",
      "Competent — but camouflaged as everyone else. That's the problem."
    ],
    high: [
      "Genuinely solid. Now stop hiding the numbers in paragraph three.",
      "Close. Cut the adjectives, keep the outcomes, and this gets read.",
      "This gets an interview — if a human ever gets past line one."
    ]
  };

  const FIXES = [
    "Replace “familiar with” with a shipped project and a number.",
    "Add a metric to every bullet: %, $, users, latency, hours saved.",
    "Cut the skills list in half. Keep only what you can defend live.",
    "Lead with the outcome, not the responsibility.",
    "Move your strongest project above your coursework. Nobody reads that far.",
    "Delete “hardworking” and “passionate”. Show, don't testify.",
    "Name the tools, the scale and the result — in that order."
  ];

  let mode = "quick";
  let roasting = false;

  function setHint(text) {
    const hint = $(".glass-hint", stage);
    if (hint) hint.textContent = text;
  }

  function updateCount() {
    const n = textarea.value.length;
    charCount.textContent = n.toLocaleString("en-US") + " / 15,000";
  }

  function analyse(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h >>>= 0;

    const base = 16 + (h % 20);
    const dims = [];
    for (let i = 0; i < 6; i++) {
      let v = base + ((h >>> (i * 4)) % 19) - 6;
      if (i === 3) v += 15;
      if (i === 4) v += 7;
      dims.push(Math.max(7, Math.min(94, v)));
    }
    const score = Math.round(dims.reduce((a, b) => a + b, 0) / dims.length);
    return { score: score, dims: dims, seed: h };
  }

  function pick(list, seed) {
    return list[seed % list.length];
  }

  function animateScore(to) {
    const start = performance.now();
    const dur = 950;
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      scoreNum.textContent = String(Math.round(to * eased));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function resetOutput() {
    if (arc) {
      arc.style.transition = "none";
      arc.style.strokeDashoffset = String(C);
      void arc.getBoundingClientRect();
      arc.style.transition = "";
    }
    scoreNum.textContent = "??";
    verdictEl.textContent = "Reading the damage…";
    stampEl.textContent = "Awaiting";
    fixesEl.innerHTML = '<li class="fixes-empty">Your top fixes appear after the roast.</li>';
    bars.forEach((row) => {
      const fill = $(".fill", row);
      const val = $("[data-val]", row);
      if (fill) { fill.style.transitionDelay = "0ms"; fill.style.width = "0%"; }
      if (val) val.textContent = "—";
    });
  }

  function showResult(result) {
    const { score, dims, seed } = result;

    if (arc) {
      const offset = C * (1 - score / 100);
      arc.style.transition = "stroke-dashoffset 1.35s cubic-bezier(0.22,1,0.36,1)";
      arc.style.strokeDashoffset = String(offset);
    }
    animateScore(score);

    const band = score < 32 ? "low" : score < 58 ? "mid" : "high";
    verdictEl.textContent = "“" + pick(VERDICTS[band], seed) + "”";

    stampEl.textContent = score < 30 ? "Needs work" : score < 50 ? "Red flags" : score < 65 ? "Salvageable" : "Interview-ready?";

    stage.dataset.rxScore = String(score);
    stage.dataset.rxVerdict = stampEl.textContent;
    stage.dataset.rxMode = mode === "full" ? "FULL ASSESSMENT" : "QUICK ROAST";

    bars.forEach((row, i) => {
      const fill = $(".fill", row);
      const val = $("[data-val]", row);
      if (!fill || !val) return;
      fill.style.transitionDelay = (80 + i * 70) + "ms";
      fill.style.width = dims[i] + "%";
      val.textContent = String(dims[i]);
    });

    const order = [0, 1, 2, 3, 4, 5, 6].slice(0);
    const picks = [];
    for (let i = 0; i < (mode === "full" ? 3 : 2); i++) {
      picks.push(FIXES[(seed + i * 3) % FIXES.length]);
    }
    fixesEl.innerHTML = picks.map((f, i) => '<li><span>0' + (i + 1) + '</span>' + f + "</li>").join("");
  }

  function finish(result) {
    showResult(result);
    window.setTimeout(() => {
      if (HRV.shatter) HRV.shatter(stage);
    }, 140);
    window.setTimeout(() => {
      roasting = false;
      roastBtn.disabled = false;
      roastBtn.classList.remove("is-loading");
      roastBtn.innerHTML = 'Roast again <span aria-hidden="true">&rarr;</span>';
    }, 1600);
  }

  function roast() {
    if (roasting) return;
    const text = textarea.value.trim();

    if (text.length < 40) {
      textarea.classList.remove("shake");
      void textarea.offsetWidth;
      textarea.classList.add("shake");
      textarea.focus();
      setHint("Add a few lines first");
      return;
    }

    roasting = true;
    roastBtn.disabled = true;
    roastBtn.classList.add("is-loading");
    resultMode.textContent = mode === "full" ? "Full assessment" : "Quick roast";

    // fresh glass if the previous one was already shattered
    let glass = $(".glass", stage);
    if (glass && glass.dataset.gone === "1") {
      glass.remove();
      glass = null;
    }
    if (!glass) HRV.ensureGlass(stage, LOADING[0]);
    glass = $(".glass", stage);
    if (glass) { glass.style.display = ""; glass.dataset.gone = ""; }
    stage.classList.remove("is-shattered");

    resetOutput();

    let step = 0;
    setHint(LOADING[0]);
    const ticker = window.setInterval(() => {
      step = (step + 1) % LOADING.length;
      setHint(LOADING[step]);
    }, 620);

    const delay = mode === "full" ? 3000 : 2200;

    window.setTimeout(() => {
      window.clearInterval(ticker);
      const result = analyse(text);
      finish(result);
    }, delay);
  }

  /* ---------------- wiring ---------------- */
  if (textarea) {
    textarea.addEventListener("input", updateCount);
    textarea.value = SAMPLE;
    updateCount();
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      mode = btn.dataset.mode === "full" ? "full" : "quick";
      modeButtons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });
  });

  if (roastBtn) roastBtn.addEventListener("click", roast);

  const useSample = $("#useSample");
  if (useSample) {
    useSample.addEventListener("click", () => {
      textarea.value = SAMPLE;
      updateCount();
      textarea.focus();
    });
  }

  const heroSample = $("#heroSample");
  if (heroSample) {
    heroSample.addEventListener("click", () => {
      textarea.value = SAMPLE;
      updateCount();
      const demo = document.getElementById("demo");
      if (demo) demo.scrollIntoView({ behavior: HRV.reduce ? "auto" : "smooth", block: "start" });
      window.setTimeout(roast, 650);
    });
  }

  if (stage) {
    stage.addEventListener("click", (e) => {
      if (e.target.closest(".glass")) roast();
    });
  }
})();
