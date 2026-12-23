/* ============================================================
   fx.js : theme, particles, cursor liquid, scroll, reveal,
           tilt, magnetic buttons, receipt reveal
   ============================================================ */
(function () {
  "use strict";

  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));

  /* ---------------- palette + theme ---------------- */
  const THEMES = ["ember", "autopsy", "roast"];
  const fixedTheme = root.getAttribute("data-fixed-theme");
  const isRiot = root.getAttribute("data-style") === "riot";

  function readPalette() {
    const cs = getComputedStyle(root);
    return {
      accent: cs.getPropertyValue("--accent").trim() || "#ff4d00",
      accent2: cs.getPropertyValue("--accent2").trim() || "#ffb020",
      accent3: cs.getPropertyValue("--accent3").trim() || cs.getPropertyValue("--accent2").trim() || "#ffd400",
      ink: cs.getPropertyValue("--ink").trim() || "#f7f2e8"
    };
  }

  function toRGBA(hex, a) {
    let h = String(hex).replace("#", "").trim();
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    if (!isFinite(n)) return "rgba(255,255,255," + a + ")";
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  let palette = readPalette();
  let spriteA = null;
  let spriteB = null;

  function makeSprite(color) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, toRGBA(color, 0.95));
    grad.addColorStop(0.28, toRGBA(color, 0.5));
    grad.addColorStop(1, toRGBA(color, 0));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(32, 32, 32, 0, Math.PI * 2);
    g.fill();
    return c;
  }

  const themeButtons = $$("[data-set-theme]");

  function setTheme(name) {
    if (THEMES.indexOf(name) === -1) name = "ember";
    if (fixedTheme) name = fixedTheme;
    root.dataset.theme = name;
    themeButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.setTheme === name));
    palette = readPalette();
    spriteA = makeSprite(palette.accent);
    spriteB = makeSprite(palette.accent2);
    if (!fixedTheme) {
      try { localStorage.setItem("hrv-theme", name); } catch (e) { /* private mode */ }
    }
  }

  themeButtons.forEach((b) => {
    b.addEventListener("click", () => setTheme(b.dataset.setTheme));
  });

  // Light/dark toggle (js/theme.js) asks fx.js to rebuild particle sprites.
  window.__refreshFxPalette = function () {
    palette = readPalette();
    spriteA = makeSprite(palette.accent);
    spriteB = makeSprite(palette.accent2);
  };

  /* ---------------- ember particle field ---------------- */
  const canvas = $("#fx");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let W = 0, H = 0, DPR = 1;
  let spot = 0;
  const particles = [];
  const pointer = {
    x: window.innerWidth * 0.62,
    y: window.innerHeight * 0.42,
    tx: window.innerWidth * 0.62,
    ty: window.innerHeight * 0.42,
    active: false
  };
  const glow = $("#cursorGlow");

  function newParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.6 + Math.random() * 2.3,
      a: 0.1 + Math.random() * 0.42,
      vy: isRiot ? 0.14 + Math.random() * 0.4 : -(0.12 + Math.random() * 0.42),
      sway: 0.25 + Math.random() * 0.9,
      seed: Math.random() * 90,
      alt: Math.random() < 0.3
    };
  }

  function resize() {
    if (!canvas) return;
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    if (ctx) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const target = isRiot ? 0 : coarse ? 26 : Math.max(34, Math.min(96, Math.round(W / 17)));
    while (particles.length < target) particles.push(newParticle());
    while (particles.length > target) particles.pop();
    particles.forEach((p) => {
      if (p.x > W) p.x = Math.random() * W;
      if (p.y > H) p.y = Math.random() * H;
    });
  }

  /* ---------------- riot: cursor-reactive halftone field ---------------- */
  function drawDotField() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    if (reduce) return;

    spot += ((pointer.active ? 1 : 0) - spot) * 0.14;
    if (spot < 0.004) {
      spot = 0;
      return;
    }

    const R = Math.max(150, Math.min(240, W * 0.17));
    const R2 = R * R;
    const GAP = 18;
    const OFF = 9;
    const HALF = Math.ceil(R / GAP) + 1;
    const ix0 = Math.round((pointer.x - OFF) / GAP);
    const iy0 = Math.round((pointer.y - OFF) / GAP);
    const ink = palette.ink;
    const hot = palette.accent;
    const TAU = Math.PI * 2;

    ctx.save();
    for (let iy = iy0 - HALF; iy <= iy0 + HALF; iy++) {
      const y = iy * GAP + OFF;
      const dy = y - pointer.y;
      if (dy > R || dy < -R) continue;
      for (let ix = ix0 - HALF; ix <= ix0 + HALF; ix++) {
        const x = ix * GAP + OFF;
        const dx = x - pointer.x;
        const d2 = dx * dx + dy * dy;
        if (d2 > R2) continue;

        const d = Math.sqrt(d2);
        const t = 1 - d / R;
        const e = t * t * (3 - 2 * t);
        const push = Math.sin(t * Math.PI) * 6 * spot;
        const px = x + (dx / (d || 1)) * push;
        const py = y + (dy / (d || 1)) * push;
        const r = (0.85 + e * 3.5) * (0.4 + 0.6 * spot);

        ctx.fillStyle = e > 0.92 ? hot : ink;
        ctx.globalAlpha = Math.min(1, (0.1 + e * 0.9) * spot);
        ctx.beginPath();
        ctx.arc(px, py, r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  let last = performance.now();

  function frame(now) {
    const dt = Math.min(2.4, Math.max(0.2, (now - last) / 16.67));
    last = now;

    if (!reduce) {
      pointer.x += (pointer.tx - pointer.x) * 0.075;
      pointer.y += (pointer.ty - pointer.y) * 0.075;
    } else {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }

    if (glow && pointer.active) {
      glow.style.transform = "translate3d(" + pointer.x + "px," + pointer.y + "px,0) translate(-50%,-50%)";
    }

    if (isRiot) drawDotField();

    if (ctx && !reduce && particles.length) {
      ctx.clearRect(0, 0, W, H);
      const rad = 180 * 180;
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.vy * dt;
        p.x += Math.sin(now * 0.0004 + p.seed) * p.sway * 0.45 * dt;

        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < rad) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d2 / rad) * 3.4 * dt;
          p.x += (dx / d) * f;
          p.y += (dy / d) * f;
        }

        if (p.y < -30) {
          p.y = H + 30;
          p.x = Math.random() * W;
        }
        if (p.x < -30) p.x = W + 30;
        if (p.x > W + 30) p.x = -30;

        const flicker = 0.72 + 0.28 * Math.sin(now * 0.001 + p.seed);

        if (spriteA) {
          const sp = p.alt ? spriteB : spriteA;
          const size = p.r * 10;
          ctx.globalAlpha = p.a * flicker;
          ctx.drawImage(sp, p.x - size / 2, p.y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    requestAnimationFrame(frame);
  }

  /* ---------------- pointer ---------------- */
  window.addEventListener("pointermove", (e) => {
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
    if (!pointer.active) {
      pointer.active = true;
      document.body.classList.add("has-pointer");
    }
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    pointer.active = false;
    document.body.classList.remove("has-pointer");
  });

  /* ---------------- scroll: progress, nav, parallax ---------------- */
  const progress = $("#scrollProgress");
  const nav = $("#nav");
  const heroCopy = $(".hero-copy");
  const heroVisual = $(".hero-visual");

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || window.pageYOffset;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
      if (nav) nav.classList.toggle("is-stuck", y > 34);
      if (!reduce && window.innerWidth > 980) {
        const p = Math.min(y, window.innerHeight);
        if (heroCopy) heroCopy.style.transform = "translate3d(0," + (p * 0.07) + "px,0)";
        if (heroVisual) heroVisual.style.transform = "translate3d(0," + (p * -0.045) + "px,0)";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- reveal + counters ---------------- */
  function countUp(el) {
    const to = parseFloat(el.dataset.count || "0");
    if (!isFinite(to)) return;
    if (reduce) { el.textContent = String(to); return; }
    const start = performance.now();
    const dur = 1200;
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(to * eased));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        if (entry.target.hasAttribute("data-count")) countUp(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -6% 0px" });

    $$("[data-reveal], [data-count]").forEach((el) => io.observe(el));
  } else {
    $$("[data-reveal]").forEach((el) => el.classList.add("in"));
    $$("[data-count]").forEach(countUp);
  }

  /* ---------------- tilt + spotlight ---------------- */
  if (!coarse) {
    $$(".tilt").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (reduce) return;
        el.style.transform = "perspective(900px) rotateX(" + ((py - 0.5) * -5).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * 6).toFixed(2) + "deg)";
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------------- magnetic buttons ---------------- */
  if (!coarse) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = "translate(" + (x * 7).toFixed(1) + "px," + (y * 5).toFixed(1) + "px)";
        el.style.setProperty("--bx", (((e.clientX - r.left) / r.width) * 100).toFixed(0) + "%");
        el.style.setProperty("--by", (((e.clientY - r.top) / r.height) * 100).toFixed(0) + "%");
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------------- receipt reveal ---------------- */
  const OVERLAY = ".rx-mouth,.rx-slot,.rx-paper";
  const RX = { feed: 540, hold: 520, drop: 400, lift: 240, gap: 140 };

  function glassHTML(label) {
    return '<div class="glass" role="button" tabindex="0" aria-label="' + label + '">' +
      '<span class="glass-hint">' + label + '</span></div>';
  }

  function ensureGlass(stage, label) {
    if (!stage) return null;
    $$(OVERLAY, stage).forEach((n) => n.remove());
    stage.classList.remove("is-hit");
    let glass = $(".glass", stage);
    if (!glass) {
      stage.classList.remove("is-shattered");
      stage.insertAdjacentHTML("beforeend", glassHTML(label || "Tap to print"));
      glass = $(".glass", stage);
    } else if (label) {
      const hint = $(".glass-hint", glass);
      if (hint) hint.textContent = label;
      glass.setAttribute("aria-label", label);
    }
    return glass;
  }

  function finishBreak(stage, glass) {
    $$(OVERLAY, stage).forEach((n) => n.remove());
    if (glass && glass.parentNode) glass.remove();
    stage.classList.remove("is-hit");
    stage.classList.add("is-shattered");
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function rxText(sel, ctx) {
    const el = $(sel, ctx);
    if (!el) return "";
    const copy = el.cloneNode(true);
    copy.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    return copy.textContent.replace(/\s+/g, " ").trim();
  }

  function receiptData(stage) {
    const now = new Date();
    const date = now.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }).toUpperCase();
    const time = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });

    let score = "";
    let verdict = "";
    let quote = "";
    let mode = "QUICK ROAST";
    const rows = [];

    if (stage.id === "demoStage") {
      score = stage.dataset.rxScore || rxText("#scoreNum");
      verdict = stage.dataset.rxVerdict || rxText("#stamp");
      if (!verdict || verdict === "Awaiting") verdict = "Roasted";
      mode = stage.dataset.rxMode || (rxText("#resultMode") || "Quick roast").toUpperCase();
      quote = rxText("#verdict");
      $$("#fixes li").filter((li) => !li.classList.contains("fixes-empty")).slice(0, 2).forEach((li, i) => {
        const copy = li.cloneNode(true);
        const num = copy.querySelector("span");
        if (num) num.remove();
        rows.push('<p class="rx-fix"><b>0' + (i + 1) + "</b><span>" + esc(copy.textContent.trim()) + "</span></p>");
      });
    } else {
      score = rxText(".rc-score b", stage) || rxText(".sc-num", stage);
      verdict = rxText(".rc-stamp", stage) || "Rejected";
      mode = "SAMPLE ROAST";
      quote = rxText(".rc-quote", stage) || rxText(".sc-verdict", stage);
      let lines = $$(".rc-line", stage);
      if (!lines.length) lines = $$(".sc-bar", stage);
      lines.slice(0, 6).forEach((row) => {
        rows.push('<p class="rx-line"><span>' + esc(rxText("span", row)) + "</span><i></i><b>" + esc(rxText("b", row)) + "</b></p>");
      });
    }

    if (!rows.length) {
      rows.push('<p class="rx-line"><span>Verdict</span><i></i><b>' + esc(verdict) + "</b></p>");
      rows.push('<p class="rx-line"><span>Mercy</span><i></i><b>0</b></p>');
    }

    return { date: date, time: time, mode: mode, score: score, verdict: verdict, quote: quote, rows: rows.join("") };
  }

  function receiptHTML(stage) {
    const d = receiptData(stage);
    return '<div class="rx-mouth" aria-hidden="true">' +
      '<div class="rx-slot"><i></i><i></i><span>HRV-9000 &middot; printing</span></div>' +
      '<div class="rx-paper">' +
        '<div class="rx-head" style="--pd:.10s"><span>HARRRRVY<sup>TM</sup></span><em>Roast co.</em></div>' +
        '<div class="rx-meta" style="--pd:.16s"><span>' + esc(d.mode) + '</span><span>' + esc(d.date) + " &middot; " + esc(d.time) + '</span></div>' +
        '<div class="rx-dash" style="--pd:.20s"></div>' +
        '<div class="rx-main" style="--pd:.26s"><div class="rx-score"><b>' + esc(d.score || "??") + '</b><i>/100</i></div><div class="rx-verdict">' + esc(d.verdict) + '</div></div>' +
        '<div class="rx-dash" style="--pd:.30s"></div>' +
        '<div class="rx-rows" style="--pd:.34s">' + d.rows + '</div>' +
        (d.quote ? '<div class="rx-dash" style="--pd:.37s"></div><p class="rx-quote" style="--pd:.40s">' + esc(d.quote) + "</p>" : "") +
        '<div class="rx-dash" style="--pd:.42s"></div>' +
        '<div class="rx-bar" style="--pd:.44s"></div>' +
        '<div class="rx-foot" style="--pd:.48s"><span>No refunds</span><span>Keep applying</span></div>' +
      '</div></div>';
  }

  function receiptReveal(stage, glass) {
    const token = stage._fxToken;
    stage.insertAdjacentHTML("beforeend", receiptHTML(stage));

    const paper = $(".rx-paper", stage);
    const slot = $(".rx-slot", stage);

    glass.style.pointerEvents = "none";
    glass.animate(
      [{ transform: "translate3d(0,0,0)", opacity: 1 }, { transform: "translate3d(0,-14%,0)", opacity: 0 }],
      { duration: RX.lift, easing: "cubic-bezier(.5,0,.9,.4)", fill: "forwards" }
    );

    paper.animate([
      { transform: "translate3d(0,-104%,0) rotate(.6deg)", offset: 0 },
      { transform: "translate3d(0,2%,0) rotate(-.25deg)", offset: 0.7 },
      { transform: "translate3d(0,-1.2%,0) rotate(.12deg)", offset: 0.84 },
      { transform: "translate3d(0,0,0) rotate(0)", offset: 1 }
    ], { duration: RX.feed, delay: RX.gap, easing: "cubic-bezier(.22,.9,.24,1)", fill: "forwards" });

    const dropAt = RX.gap + RX.feed + RX.hold;
    window.setTimeout(() => {
      if (stage._fxToken !== token) return;
      if (slot) slot.classList.add("is-off");
      paper.animate([
        { transform: "translate3d(0,0,0) rotate(0)", offset: 0 },
        { transform: "translate3d(0,118%,0) rotate(2.2deg)", offset: 1 }
      ], { duration: RX.drop, easing: "cubic-bezier(.6,.02,.78,.4)", fill: "forwards" });
    }, dropAt);

    window.setTimeout(() => {
      if (stage._fxToken === token) finishBreak(stage, glass);
    }, dropAt + RX.drop + 60);
  }

  function shatter(stage) {
    if (!stage) return;
    const glass = $(".glass", stage);
    if (!glass || glass.dataset.gone === "1") return;
    glass.dataset.gone = "1";
    stage._fxToken = (stage._fxToken || 0) + 1;

    if (reduce) {
      finishBreak(stage, glass);
      return;
    }
    receiptReveal(stage, glass);
  }

  /* keyboard support for glass panes */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const target = e.target instanceof Element ? e.target.closest(".glass") : null;
    if (target) { e.preventDefault(); target.click(); }
  });

  const heroStage = $("#heroStage");
  const demoStage = $("#demoStage");

  if (heroStage) {
    heroStage.addEventListener("click", (e) => {
      if (e.target.closest(".glass")) shatter(heroStage);
    });
  }

  /* ---------------- smooth scroll buttons ---------------- */
  $$("[data-scroll-to]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.scrollTo;
      const target = id ? document.getElementById(id) : null;
      if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  });

  /* ---------------- boot ---------------- */
  let saved = fixedTheme || "ember";
  if (!fixedTheme) {
    try { saved = localStorage.getItem("hrv-theme") || "ember"; } catch (e) { /* noop */ }
  }
  resize();
  setTheme(saved);
  ensureGlass(heroStage, "Tap to print a sample");
  ensureGlass(demoStage, "Roast to print the verdict");

  window.addEventListener("resize", resize, { passive: true });
  onScroll();
  requestAnimationFrame(frame);

  /* expose to demo.js */
  window.HRV = {
    shatter: shatter,
    ensureGlass: ensureGlass,
    heroStage: heroStage,
    demoStage: demoStage,
    reduce: reduce
  };
})();
