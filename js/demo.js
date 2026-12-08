/* ============================================================
   demo.js : PDF upload + real AI roast flow
   ============================================================ */
(function () {
  "use strict";

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));
  const HRV = window.HRV || {};

  const API = "/api/analyze";
  const DIMS = ["impact", "technical", "projects", "ats", "readability", "originality"];
  const MIN_CHARS = 40;
  const MAX_RESUME = 15000;
  const PDF_MAX_BYTES = 10 * 1024 * 1024;
  const PDF_LIB = "/vendor/pdfjs/pdf.min.mjs";
  const PDF_WORKER = "/vendor/pdfjs/pdf.worker.min.mjs";
  const MAX_PDF_PAGES = 20;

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
  const resultEl = $(".result", stage);
  const dossierEl = $("#dossier");
  const dossierTitle = $("#dossierTitle");
  const dossierQuote = $("#dossierQuote");
  const dossierInterviewBox = $("#dossierInterviewBox");
  const dossierInterview = $("#dossierInterview");
  const dossierGlanceBlock = $("#dossierGlanceBlock");
  const dossierGlance = $("#dossierGlance");
  const dossierReasonBlock = $("#dossierReasonBlock");
  const dossierReason = $("#dossierReason");
  const dossierRoastBlock = $("#dossierRoastBlock");
  const dossierRoast = $("#dossierRoast");
  const dossierStrengthBlock = $("#dossierStrengthBlock");
  const dossierStrengths = $("#dossierStrengths");
  const dossierWeakBlock = $("#dossierWeakBlock");
  const dossierWeaknesses = $("#dossierWeaknesses");
  const dossierFixesBlock = $("#dossierFixesBlock");
  const dossierFixes = $("#dossierFixes");
  const dossierEmpty = $("#dossierEmpty");
  const arc = $(".gauge-arc");
  const bars = $$(".rbar", stage);
  const modeButtons = $$(".mode");
  const pdfBtn = $("#pdfBtn");
  const pdfFile = $("#pdfFile");
  const fileHint = $("#fileHint");
  const resultActions = $("#resultActions");
  const downloadBtn = $("#downloadBtn");
  const downloadLabel = $("#downloadLabel");
  const downloadNote = $("#downloadNote");
  const shareBtn = $("#shareBtn");
  const shareNote = $("#shareNote");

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

  let mode = "quick";
  let roasting = false;
  let pdfBusy = false;
  let lastResult = null;
  let lastRunMode = "quick";

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));

  const clamp = (n) => {
    const v = Math.round(Number(n));
    return Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : null;
  };

  const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const CACHE_PREFIX = "hrv:roast:v1:";
  const CACHE_TTL = 30 * 24 * 60 * 60 * 1000;

  function textHash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36) + "-" + text.length.toString(36);
  }

  function cacheKey(text, runMode) {
    return CACHE_PREFIX + runMode + ":" + textHash(text);
  }

  function readCache(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      const item = JSON.parse(raw);
      if (!item || !item.saved || Date.now() - item.saved > CACHE_TTL) {
        window.localStorage.removeItem(key);
        return null;
      }
      return item.result || null;
    } catch (err) {
      return null;
    }
  }

  function writeCache(key, result) {
    try {
      window.localStorage.setItem(key, JSON.stringify({ saved: Date.now(), result: result }));
    } catch (err) {
      // Storage can be full or blocked; caching is optional.
    }
  }

  function hasDossierData(result) {
    const d = result && result.dossier;
    return !!(
      d &&
      typeof d === "object" &&
      (d.title ||
        d.firstGlance ||
        d.roast ||
        d.interviewReason ||
        (d.strengths && d.strengths.length) ||
        (d.weaknesses && d.weaknesses.length) ||
        typeof d.interview === "boolean")
    );
  }

  function setHint(text) {
    const hint = $(".glass-hint", stage);
    if (hint) hint.textContent = text;
  }

  function setFileHint(text, isError) {
    if (!fileHint) return;
    fileHint.textContent = text;
    fileHint.classList.toggle("is-error", !!isError);
  }

  function updateCount() {
    if (!textarea || !charCount) return;
    const n = textarea.value.length;
    charCount.textContent = n.toLocaleString("en-US") + " / " + MAX_RESUME.toLocaleString("en-US");
  }

  function setBusy(on) {
    roasting = on;
    if (!roastBtn) return;
    if (on) {
      roastBtn.disabled = true;
      roastBtn.classList.add("is-loading");
    } else {
      roastBtn.disabled = false;
      roastBtn.classList.remove("is-loading");
      roastBtn.innerHTML = 'Roast again <span aria-hidden="true">&rarr;</span>';
    }
    if (pdfBtn) pdfBtn.disabled = on;
  }

  function animateScore(to) {
    if (!scoreNum) return;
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
    lastResult = null;
    if (resultActions) resultActions.hidden = true;
    if (downloadNote) downloadNote.textContent = "";
    if (downloadBtn) downloadBtn.disabled = false;
    if (shareNote) shareNote.textContent = "";
    if (shareBtn) shareBtn.disabled = false;
    if (arc) {
      arc.style.transition = "none";
      arc.style.strokeDashoffset = String(C);
      void arc.getBoundingClientRect();
      arc.style.transition = "";
    }
    if (scoreNum) scoreNum.textContent = "??";
    if (scoreNum) {
      const scoreWrap = scoreNum.closest(".gauge-score");
      if (scoreWrap) scoreWrap.classList.remove("is-max");
    }
    if (verdictEl) verdictEl.textContent = "Reading the damage…";
    if (stampEl) stampEl.textContent = "Awaiting";
    if (fixesEl) fixesEl.innerHTML = '<li class="fixes-empty">Your top fixes appear after the roast.</li>';
    if (dossierEl) {
      if (dossierEl._timer) {
        window.clearTimeout(dossierEl._timer);
        dossierEl._timer = null;
      }
      dossierEl.hidden = true;
      dossierEl.classList.remove("is-open");
    }
    bars.forEach((row) => {
      const fill = $(".fill", row);
      const val = $("[data-val]", row);
      if (fill) { fill.style.transitionDelay = "0ms"; fill.style.width = "0%"; }
      if (val) val.textContent = "—";
    });
  }

  function normalise(raw) {
    const source = raw && raw.dimensions ? raw.dimensions : {};
    const dims = {};
    DIMS.forEach((key) => { dims[key] = clamp(source[key]) ?? 0; });

    let score = clamp(raw && raw.score);
    if (score === null) {
      score = Math.round(DIMS.reduce((sum, key) => sum + dims[key], 0) / DIMS.length);
    }

    const verdict =
      String((raw && raw.verdict) || "")
        .replace(/^["'“”]+|["'“”]+$/g, "")
        .trim() || "The machine has spoken. It wasn't kind.";

    const fixes = Array.isArray(raw && raw.fixes)
      ? raw.fixes.map((f) => String(f).trim()).filter(Boolean).slice(0, 3)
      : [];

    const dossier =
      raw && raw.dossier && typeof raw.dossier === "object" ? raw.dossier : null;

    return { score: score, dimensions: dims, verdict: verdict, fixes: fixes, dossier: dossier };
  }

  function listHTML(items) {
    return (items || [])
      .map((item) => "<li>" + esc(String(item)) + "</li>")
      .join("");
  }

  function renderDossier(result, runMode) {
    if (!dossierEl) return;
    if (dossierEl._timer) {
      window.clearTimeout(dossierEl._timer);
      dossierEl._timer = null;
    }

    if (runMode !== "full") {
      dossierEl.hidden = true;
      dossierEl.classList.remove("is-open");
      return;
    }

    const d =
      result && result.dossier && typeof result.dossier === "object" ? result.dossier : {};
    const has = hasDossierData(result);

    if (dossierTitle) dossierTitle.textContent = d.title || "The resume under review";
    if (dossierQuote) dossierQuote.textContent = result.verdict || "";
    if (dossierGlance) dossierGlance.textContent = d.firstGlance || "";
    if (dossierReason) dossierReason.textContent = d.interviewReason || "";
    if (dossierRoast) dossierRoast.textContent = d.roast || "";

    if (dossierInterviewBox) {
      const known = typeof d.interview === "boolean";
      dossierInterviewBox.hidden = !known;
      dossierInterviewBox.classList.toggle("is-no", known && !d.interview);
      if (known && dossierInterview) dossierInterview.textContent = d.interview ? "Yes" : "No";
    }

    if (dossierGlanceBlock) dossierGlanceBlock.hidden = !d.firstGlance;
    if (dossierReasonBlock) dossierReasonBlock.hidden = !d.interviewReason;
    if (dossierRoastBlock) dossierRoastBlock.hidden = !d.roast;
    if (dossierStrengthBlock) dossierStrengthBlock.hidden = !(d.strengths && d.strengths.length);
    if (dossierWeakBlock) dossierWeakBlock.hidden = !(d.weaknesses && d.weaknesses.length);
    if (dossierFixesBlock) dossierFixesBlock.hidden = !result.fixes.length;

    if (dossierStrengths) dossierStrengths.innerHTML = listHTML(d.strengths);
    if (dossierWeaknesses) dossierWeaknesses.innerHTML = listHTML(d.weaknesses);
    if (dossierFixes) dossierFixes.innerHTML = listHTML(result.fixes.slice(0, 3));
    if (dossierEmpty) dossierEmpty.hidden = has;

    dossierEl.hidden = false;
    dossierEl.classList.add("is-open");
  }

  function showResult(result, runMode) {
    const score = result.score;
    const dims = DIMS.map((key) => result.dimensions[key]);

    if (resultEl) resultEl.classList.toggle("is-full", runMode === "full");

    if (arc) {
      const offset = C * (1 - score / 100);
      arc.style.transition = "stroke-dashoffset 1.35s cubic-bezier(0.22,1,0.36,1)";
      arc.style.strokeDashoffset = String(offset);
    }
    animateScore(score);

    if (scoreNum) {
      const scoreWrap = scoreNum.closest(".gauge-score");
      if (scoreWrap) scoreWrap.classList.toggle("is-max", score >= 100);
    }

    if (verdictEl) verdictEl.textContent = result.verdict;
    if (stampEl) {
      stampEl.textContent =
        score < 30 ? "Needs work" : score < 50 ? "Red flags" : score < 65 ? "Salvageable" : "Interview-ready?";
    }

    if (stage) {
      stage.dataset.rxScore = String(score);
      stage.dataset.rxVerdict = stampEl ? stampEl.textContent : "Roasted";
      stage.dataset.rxMode = runMode === "full" ? "FULL DOSSIER" : "QUICK ROAST";
    }

    bars.forEach((row, i) => {
      const fill = $(".fill", row);
      const val = $("[data-val]", row);
      if (!fill || !val) return;
      fill.style.transitionDelay = (80 + i * 70) + "ms";
      fill.style.width = dims[i] + "%";
      val.textContent = String(dims[i]);
    });

    if (fixesEl) {
      const picks = result.fixes.slice(0, runMode === "full" ? 3 : 2);
      if (!picks.length) picks.push("Add a number to the outcomes you already claim.");
      fixesEl.innerHTML = picks
        .map((fix, i) => "<li><span>0" + (i + 1) + "</span>" + esc(fix) + "</li>")
        .join("");
    }

    renderDossier(result, runMode);

    lastResult = result;
    lastRunMode = runMode;
    if (window.HRVShare && typeof window.HRVShare.prepare === "function") {
      window.HRVShare.prepare(result);
    }
    if (shareNote) shareNote.textContent = "";
    if (shareBtn) shareBtn.disabled = false;
    if (downloadLabel) {
      downloadLabel.textContent = runMode === "full" ? "Download report (PDF)" : "Download poster (PNG)";
    }
    if (downloadNote) downloadNote.textContent = "";
    if (downloadBtn) downloadBtn.disabled = false;
    if (resultActions) resultActions.hidden = false;
  }

  function finish(result, runMode) {
    showResult(result, runMode);
    window.setTimeout(() => {
      if (HRV.shatter) HRV.shatter(stage);
    }, 140);
    window.setTimeout(() => setBusy(false), 1600);
  }

  function apiError(status, payload) {
    const err = new Error((payload && payload.message) || "Request failed");
    err.status = status;
    err.code = payload && payload.error;
    return err;
  }

  function fail(err) {
    lastResult = null;
    if (resultActions) resultActions.hidden = true;
    if (downloadNote) downloadNote.textContent = "";
    if (downloadBtn) downloadBtn.disabled = false;
    if (shareNote) shareNote.textContent = "";
    if (shareBtn) shareBtn.disabled = false;
    let msg = "The machine jammed. Try again in a moment.";
    if (err && (err.name === "AbortError" || err.name === "TimeoutError")) {
      msg = "The machine took too long. Try again.";
    } else if (err && err.status === 429) {
      msg = "Slow down. The machine needs a minute.";
    } else if (err && err.status === 503) {
      msg = "The roast machine isn't configured yet. Missing API key.";
    } else if (err && err.status === 504) {
      msg = "That roast took too long. Try Quick roast or try again.";
    } else if (err && err.status === 400) {
      msg = "That resume didn't make it through. Try pasting the text.";
    } else if (err && err.status === 502 && err.message) {
      msg = err.message;
    }

    if (/Failed to fetch|NetworkError|Load failed/i.test(String(msg))) {
      msg = "The machine jammed. Try again in a moment.";
    }

    if (scoreNum) scoreNum.textContent = "—";
    if (verdictEl) verdictEl.textContent = msg;
    if (stampEl) stampEl.textContent = "Jammed";
    if (stage) {
      stage.dataset.rxScore = "—";
      stage.dataset.rxVerdict = "JAMMED";
      stage.dataset.rxMode = mode === "full" ? "FULL ASSESSMENT" : "QUICK ROAST";
    }
    if (fixesEl) {
      fixesEl.innerHTML =
        "<li><span>01</span>Check your connection and try again.</li>" +
        "<li><span>02</span>If it keeps failing, the machine may be out of tokens.</li>";
    }

    window.setTimeout(() => {
      if (HRV.shatter) HRV.shatter(stage);
    }, 140);
    window.setTimeout(() => setBusy(false), 1600);
  }

  function prepareRoast(runMode) {
    setBusy(true);
    if (resultMode) resultMode.textContent = runMode === "full" ? "Full dossier" : "Quick roast";

    // fresh glass if the previous one was already shattered
    let glass = $(".glass", stage);
    if (glass && glass.dataset.gone === "1") {
      glass.remove();
      glass = null;
    }
    if (!glass && HRV.ensureGlass) HRV.ensureGlass(stage, LOADING[0]);
    glass = $(".glass", stage);
    if (glass) { glass.style.display = ""; glass.dataset.gone = ""; }
    if (stage) stage.classList.remove("is-shattered");

    resetOutput();
  }

  async function roast() {
    if (roasting || pdfBusy) return;
    const text = textarea ? textarea.value.trim() : "";

    if (text.length < MIN_CHARS) {
      if (textarea) {
        textarea.classList.remove("shake");
        void textarea.offsetWidth;
        textarea.classList.add("shake");
        textarea.focus();
      }
      setHint("Add a few lines first");
      setFileHint("Need at least " + MIN_CHARS + " characters", true);
      return;
    }

    const runMode = mode;
    const payloadText = text.length > MAX_RESUME ? text.slice(0, MAX_RESUME) : text;
    const key = cacheKey(payloadText, runMode);
    const cached = readCache(key);

    prepareRoast(runMode);

    if (cached && !(runMode === "full" && !hasDossierData(cached))) {
      setHint("Saved verdict — same resume, same score.");
      if (resultMode) {
        resultMode.textContent =
          (runMode === "full" ? "Full dossier" : "Quick roast") + " · saved";
      }
      await sleep(550);
      finish(cached, runMode);
      return;
    }

    let step = 0;
    setHint(LOADING[0]);
    const ticker = window.setInterval(() => {
      step = (step + 1) % LOADING.length;
      setHint(LOADING[step]);
    }, 1400);

    const started = performance.now();
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 45000);

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: payloadText, mode: runMode }),
        signal: controller.signal
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw apiError(res.status, data);
      if (!data || typeof data.score === "undefined") throw new Error("Malformed response");

      const wait = Math.max(0, 800 - (performance.now() - started));
      if (wait) await sleep(wait);

      window.clearTimeout(timeout);
      window.clearInterval(ticker);
      const result = normalise(data);
      if (!(runMode === "full" && !hasDossierData(result))) writeCache(key, result);
      finish(result, runMode);
    } catch (err) {
      window.clearTimeout(timeout);
      window.clearInterval(ticker);
      fail(err);
    }
  }

  /* ---------------- PDF ---------------- */

  let pdfLibPromise = null;

  function loadPdfLib() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (!pdfLibPromise) {
      pdfLibPromise = import(PDF_LIB)
        .then((mod) => {
          window.pdfjsLib = mod;
          return mod;
        })
        .catch(() => {
          pdfLibPromise = null;
          throw new Error("PDF reader couldn't load. Paste the text instead.");
        });
    }
    return pdfLibPromise;
  }

  async function extractPdfText(file) {
    const lib = await loadPdfLib();
    if (lib.GlobalWorkerOptions) lib.GlobalWorkerOptions.workerSrc = PDF_WORKER;

    const data = await file.arrayBuffer();
    let pdf;
    try {
      pdf = await lib.getDocument({ data: data, isEvalSupported: false }).promise;
    } catch (err) {
      if (err && err.name === "PasswordException") {
        throw new Error("That PDF is password-protected. Paste the text instead.");
      }
      throw new Error("Couldn't read that PDF. Try pasting the text.");
    }
    const pages = [];
    const pageCount = Math.min(pdf.numPages, MAX_PDF_PAGES);
    let extracted = 0;

    for (let p = 1; p <= pageCount; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const parts = [];
      content.items.forEach((item) => {
        if (!item || typeof item.str !== "string") return;
        parts.push(item.str);
        if (item.hasEOL) parts.push("\n");
      });
      const pageText = parts.join(" ");
      pages.push(pageText);
      extracted += pageText.length;
      if (extracted > MAX_RESUME * 4) break;
    }

    const text = pages
      .join("\n\n")
      .replace(/[ \t]+/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (text.replace(/\s+/g, "").length < MIN_CHARS) {
      throw new Error("No readable text found — scanned PDF? Paste the text instead.");
    }
    return text;
  }

  async function handlePdf(file) {
    if (!file || roasting || pdfBusy) return;

    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    if (!isPdf) {
      setFileHint("That isn't a PDF", true);
      return;
    }
    if (file.size > PDF_MAX_BYTES) {
      setFileHint("PDF is over 10MB", true);
      return;
    }

    pdfBusy = true;
    if (roastBtn) roastBtn.disabled = true;
    if (pdfBtn) pdfBtn.disabled = true;
    setFileHint("Reading PDF…");

    try {
      const text = await extractPdfText(file);
      const limited = text.length > MAX_RESUME ? text.slice(0, MAX_RESUME) : text;
      if (textarea) textarea.value = limited;
      updateCount();
      setFileHint(
        file.name + " · " + limited.length.toLocaleString("en-US") + " chars" +
          (text.length > MAX_RESUME ? " · trimmed" : "")
      );
    } catch (err) {
      setFileHint(err && err.message ? err.message : "Couldn't read that PDF", true);
    } finally {
      pdfBusy = false;
      if (pdfBtn) pdfBtn.disabled = false;
      if (roastBtn && !roasting) roastBtn.disabled = false;
      if (pdfFile) pdfFile.value = "";
    }
  }

  /* ---------------- wiring ---------------- */
  if (textarea) {
    textarea.addEventListener("input", updateCount);
    updateCount();

    ["dragenter", "dragover"].forEach((type) => {
      textarea.addEventListener(type, (e) => {
        if (!e.dataTransfer) return;
        e.preventDefault();
        textarea.classList.add("is-drop");
      });
    });
    textarea.addEventListener("dragleave", () => textarea.classList.remove("is-drop"));
    textarea.addEventListener("drop", (e) => {
      textarea.classList.remove("is-drop");
      if (!e.dataTransfer) return;
      const file = Array.prototype.slice.call(e.dataTransfer.files || []).find(
        (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name)
      );
      if (!file) return;
      e.preventDefault();
      handlePdf(file);
    });
  }

  if (pdfBtn && pdfFile) {
    pdfBtn.addEventListener("click", () => pdfFile.click());
    pdfFile.addEventListener("change", () => handlePdf(pdfFile.files && pdfFile.files[0]));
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

  if (downloadBtn) {
    downloadBtn.addEventListener("click", async () => {
      if (!lastResult || !window.HRVDownload || downloadBtn.disabled) return;
      const target = lastResult;
      const full = lastRunMode === "full";
      downloadBtn.disabled = true;
      if (downloadNote) downloadNote.textContent = full ? "Building your PDF…" : "Rendering your poster…";
      try {
        if (full) await window.HRVDownload.report(target);
        else await window.HRVDownload.poster(target);
        if (lastResult !== target) return;
        if (downloadNote) {
          downloadNote.textContent = full ? "Report downloaded." : "Poster downloaded.";
          window.setTimeout(() => { if (downloadNote) downloadNote.textContent = ""; }, 4000);
        }
      } catch (err) {
        if (lastResult === target && downloadNote) downloadNote.textContent = "Download failed. Try again.";
      } finally {
        if (lastResult === target) downloadBtn.disabled = false;
      }
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      if (!lastResult || !window.HRVShare || shareBtn.disabled) return;
      const target = lastResult;
      shareBtn.disabled = true;
      if (shareNote) shareNote.textContent = "Preparing poster…";
      try {
        const status = await window.HRVShare.share(target);
        if (lastResult === target && shareNote) shareNote.textContent = status || "Shared.";
      } catch (err) {
        if (lastResult === target && shareNote) shareNote.textContent = "Share failed. Try again.";
      } finally {
        if (lastResult === target) {
          shareBtn.disabled = false;
          window.setTimeout(() => {
            if (lastResult === target && shareNote) shareNote.textContent = "";
          }, 6000);
        }
      }
    });
  }

  const useSample = $("#useSample");
  if (useSample) {
    useSample.addEventListener("click", () => {
      if (!textarea) return;
      textarea.value = SAMPLE;
      updateCount();
      setFileHint("Sample loaded");
      textarea.focus();
    });
  }

  const heroSample = $("#heroSample");
  if (heroSample) {
    heroSample.addEventListener("click", () => {
      if (!textarea) return;
      textarea.value = SAMPLE;
      updateCount();
      setFileHint("Sample loaded");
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
