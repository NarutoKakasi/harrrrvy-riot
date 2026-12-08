/* ============================================================
   download.js : shareable poster (PNG) + full dossier (PDF)
   -------------------------------------------
   Quick roast  -> 1080x1350 poster image
   Full dossier -> multi-page A4 PDF report
   No data leaves the browser.
   ============================================================ */
(function () {
  "use strict";

  const DIMS = ["impact", "technical", "projects", "ats", "readability", "originality"];
  const LABELS = {
    impact: "Impact",
    technical: "Technical",
    projects: "Projects",
    ats: "ATS",
    readability: "Readability",
    originality: "Originality"
  };

  const INK = "#12100e";
  const CREAM = "#fff3df";
  const PANEL = "#fffdf7";
  const PINK = "#ff2e88";
  const YELLOW = "#ffd400";
  const LIME = "#c6ff3d";
  const MUTED = "#6f5e52";
  const BAR_COLORS = [PINK, YELLOW, LIME, INK, YELLOW, LIME];

  function stampFor(score) {
    return score < 30 ? "Needs work" : score < 50 ? "Red flags" : score < 65 ? "Salvageable" : "Interview-ready?";
  }

  function today() {
    return new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  function dims(result) {
    const out = {};
    const src = (result && result.dimensions) || {};
    DIMS.forEach(function (key) {
      const n = Math.round(Number(src[key]));
      out[key] = Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
    });
    return out;
  }

  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function canvasBlob(canvas) {
    return new Promise(function (resolve, reject) {
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (blob) resolve(blob);
          else reject(new Error("render failed"));
        }, "image/png");
        return;
      }
      try {
        const parts = canvas.toDataURL("image/png").split(",");
        const bin = window.atob(parts[1]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
        resolve(new Blob([bytes], { type: "image/png" }));
      } catch (err) {
        reject(err);
      }
    });
  }

  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('400 120px "Archivo Black"'),
      document.fonts.load('700 120px "Space Grotesk"'),
      document.fonts.load('700 120px "JetBrains Mono"')
    ])
      .catch(function () {})
      .then(function () { return document.fonts.ready; })
      .catch(function () {});
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    words.forEach(function (word) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  /* ---------------- poster ---------------- */

  async function posterFile(result) {
    await fontsReady();

    const W = 1080;
    const H = 1350;
    const S = 2;
    const score = Math.max(0, Math.min(100, Math.round(Number(result && result.score) || 0)));
    const d = dims(result);
    const verdict = String((result && result.verdict) || "").trim();
    const fixes = Array.isArray(result && result.fixes) ? result.fixes : [];

    const canvas = document.createElement("canvas");
    canvas.width = W * S;
    canvas.height = H * S;
    const ctx = canvas.getContext("2d");
    ctx.scale(S, S);

    /* paper + halftone */
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(18, 16, 14, 0.10)";
    for (let y = 16; y < H; y += 22) {
      for (let x = 16; x < W; x += 22) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    /* header */
    ctx.fillStyle = INK;
    roundRect(ctx, 52, 48, 64, 64, 9);
    ctx.fill();
    ctx.fillStyle = PINK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '400 36px "Archivo Black", sans-serif';
    ctx.fillText("H", 84, 82);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = INK;
    ctx.font = '400 44px "Archivo Black", sans-serif';
    ctx.fillText("HARRRRVY", 132, 95);

    ctx.textAlign = "right";
    ctx.fillStyle = INK;
    ctx.font = '700 18px "JetBrains Mono", monospace';
    if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
    ctx.fillText("QUICK ROAST", W - 52, 78);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.fillStyle = MUTED;
    ctx.font = '400 14px "JetBrains Mono", monospace';
    ctx.fillText("ROASTED " + today().toUpperCase(), W - 52, 102);

    /* score */
    ctx.textAlign = "left";
    ctx.fillStyle = MUTED;
    ctx.font = '700 16px "JetBrains Mono", monospace';
    if ("letterSpacing" in ctx) ctx.letterSpacing = "3px";
    ctx.fillText("THE VERDICT", 56, 186);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

    ctx.fillStyle = PINK;
    ctx.font = '400 230px "Archivo Black", sans-serif';
    ctx.fillText(String(score), 52, 400);
    const scoreWidth = ctx.measureText(String(score)).width;
    ctx.fillStyle = MUTED;
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillText("/100", 52 + scoreWidth + 16, 396);

    /* stamp */
    const stamp = stampFor(score).toUpperCase();
    ctx.save();
    ctx.translate(W - 208, 318);
    ctx.rotate(-8 * Math.PI / 180);
    ctx.font = '700 21px "JetBrains Mono", monospace';
    const stampWidth = ctx.measureText(stamp).width;
    ctx.strokeStyle = PINK;
    ctx.lineWidth = 5;
    roundRect(ctx, -stampWidth / 2 - 18, -28, stampWidth + 36, 56, 6);
    ctx.stroke();
    ctx.fillStyle = PINK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(stamp, 0, 1);
    ctx.restore();

    /* verdict */
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = INK;
    let size = 38;
    let lines = [];
    do {
      ctx.font = '700 ' + size + 'px "Space Grotesk", sans-serif';
      lines = wrapLines(ctx, verdict, W - 112);
      if (lines.length <= 3) break;
      size -= 3;
    } while (size >= 26);
    if (lines.length > 3) {
      lines = lines.slice(0, 3);
      lines[2] = lines[2].replace(/\s+\S*$/, "") + "…";
    }
    const lineHeight = Math.round(size * 1.24);
    lines.forEach(function (line, i) {
      ctx.fillText(line, 56, 478 + i * lineHeight);
    });

    /* dimension bars */
    const rowHeight = 62;
    let top = 648;
    DIMS.forEach(function (key, i) {
      const value = d[key];
      ctx.fillStyle = INK;
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      if ("letterSpacing" in ctx) ctx.letterSpacing = "1px";
      ctx.fillText(LABELS[key].toUpperCase(), 56, top + 15);
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

      const tx = 300;
      const tw = 622;
      const th = 20;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.fillStyle = PANEL;
      ctx.fillRect(tx, top, tw, th);
      ctx.strokeRect(tx, top, tw, th);
      ctx.fillStyle = BAR_COLORS[i];
      const fillWidth = Math.max(0, (tw - 8) * value / 100);
      if (fillWidth > 0) ctx.fillRect(tx + 4, top + 4, fillWidth, th - 8);

      ctx.fillStyle = INK;
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.textAlign = "right";
      ctx.fillText(String(value), W - 56, top + 16);

      top += rowHeight;
    });

    /* top fix */
    if (fixes.length) {
      ctx.textAlign = "left";
      ctx.fillStyle = PINK;
      ctx.font = '700 15px "JetBrains Mono", monospace';
      if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
      ctx.fillText("TOP FIX", 56, 1046);
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

      ctx.fillStyle = INK;
      ctx.font = '700 26px "Space Grotesk", sans-serif';
      const fixLines = wrapLines(ctx, String(fixes[0]), W - 112).slice(0, 2);
      fixLines.forEach(function (line, i) {
        ctx.fillText(line, 56, 1082 + i * 32);
      });
    }

    /* footer */
    ctx.strokeStyle = "rgba(18, 16, 14, 0.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 7]);
    ctx.beginPath();
    ctx.moveTo(56, 1160);
    ctx.lineTo(W - 56, 1160);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = "left";
    ctx.fillStyle = MUTED;
    ctx.font = '400 14px "JetBrains Mono", monospace';
    ctx.fillText("ROASTED " + today().toUpperCase(), 56, 1196);

    ctx.textAlign = "right";
    ctx.fillStyle = INK;
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText("HARRRRVY.VERCEL.APP", W - 56, 1196);

    ctx.fillStyle = PINK;
    roundRect(ctx, 56, 1230, W - 112, 58, 8);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    roundRect(ctx, 56, 1230, W - 112, 58, 8);
    ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 20px "JetBrains Mono", monospace';
    if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
    ctx.fillText("ROAST YOUR OWN RESUME", W / 2, 1260);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

    const blob = await canvasBlob(canvas);
    return { blob: blob, name: "harrrrvy-poster-" + score + ".png", score: score };
  }

  async function poster(result) {
    const file = await posterFile(result);
    saveBlob(file.blob, file.name);
    return true;
  }

  /* ---------------- report ---------------- */

  function plain(text) {
    return String(text == null ? "" : text)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
      .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
      .replace(/[\u2010-\u2015\u2212]/g, "-")
      .replace(/\u2026/g, "...")
      .replace(/[\u00a0\u2007\u202f]/g, " ")
      .replace(/[^\t\n\r\x20-\xFF]/g, "");
  }

  function htmlReport(result) {
    const score = Math.max(0, Math.min(100, Math.round(Number(result.score) || 0)));
    const d = dims(result);
    const dossier = result.dossier || {};
    const fixes = Array.isArray(result.fixes) ? result.fixes : [];
    const esc = function (s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
      });
    };
    const list = function (items) {
      return (items || []).map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("");
    };
    const bars = DIMS.map(function (key, i) {
      return '<div class="bar"><span>' + LABELS[key] + "</span>" +
        '<i><b style="width:' + d[key] + "%;background:" + BAR_COLORS[i] + '"></b></i>' +
        "<em>" + d[key] + "</em></div>";
    }).join("");
    const html =
      '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      "<title>Harrrrvy - Full dossier</title><style>" +
      'body{margin:0;padding:48px;background:#fff3df;color:#12100e;font-family:"Helvetica Neue",Arial,sans-serif;line-height:1.5}' +
      "main{max-width:720px;margin:0 auto}h1{font-size:40px;margin:0 0 4px}h2{font-size:15px;letter-spacing:.12em;text-transform:uppercase;border-bottom:2px solid #12100e;padding-bottom:6px;margin:32px 0 12px}" +
      ".score{font-size:72px;font-weight:800;color:#ff2e88;line-height:1}.score small{font-size:18px;color:#6f5e52}" +
      ".verdict{font-size:18px;font-weight:600;margin:12px 0 0}.stamp{display:inline-block;margin-top:12px;padding:6px 10px;border:2px solid #ff2e88;color:#ff2e88;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}" +
      ".bar{display:grid;grid-template-columns:110px 1fr 34px;gap:10px;align-items:center;font-size:11px;text-transform:uppercase;letter-spacing:.06em}.bar i{display:block;height:10px;border:2px solid #12100e;background:#fffdf7}.bar i b{display:block;height:100%}.bar em{font-style:normal;text-align:right;font-weight:700}" +
      "ol,ul{margin:0;padding-left:20px}li{margin:4px 0}.muted{color:#6f5e52}footer{margin-top:36px;border-top:2px dashed #12100e;padding-top:10px;font-size:11px;color:#6f5e52}" +
      ".site-link{display:inline-block;margin-top:14px;padding:10px 18px;border-radius:999px;border:2px solid #12100e;background:#ff2e88;color:#fff3df;text-decoration:none;font:700 12px/1 \"Helvetica Neue\",Arial,sans-serif}" +
      "</style></head><body><main>" +
      "<h1>Harrrrvy</h1><p class=\"muted\">Full dossier - roasted " + esc(today()) + "</p>" +
      '<div class="score">' + score + "<small>/100</small></div>" +
      '<span class="stamp">' + esc(stampFor(score)) + "</span>" +
      '<p class="verdict">' + esc(result.verdict || "") + "</p>" +
      "<h2>Six dimensions</h2>" + bars +
      "<h2>Top fixes</h2><ol>" + list(fixes) + "</ol>" +
      "<h2>The dossier</h2>" +
      "<h3>" + esc(dossier.title || "The resume under review") + "</h3>" +
      (dossier.firstGlance ? "<h4>At first glance</h4><p>" + esc(dossier.firstGlance) + "</p>" : "") +
      (dossier.interviewReason ? "<h4>Why</h4><p>" + esc(dossier.interviewReason) + "</p>" : "") +
      (typeof dossier.interview === "boolean"
        ? "<p><strong>Would I interview you?</strong> " + (dossier.interview ? "Yes" : "No") + "</p>"
        : "") +
      (dossier.roast ? "<h4>The roast</h4><p>" + esc(dossier.roast) + "</p>" : "") +
      (dossier.strengths && dossier.strengths.length ? "<h4>What's saving them</h4><ul>" + list(dossier.strengths) + "</ul>" : "") +
      (dossier.weaknesses && dossier.weaknesses.length ? "<h4>What's hurting them</h4><ul>" + list(dossier.weaknesses) + "</ul>" : "") +
      "<footer>harrrrvy.vercel.app - I don't reject people. I reject weak evidence.<br>" +
      '<a class="site-link" href="https://harrrrvy.vercel.app" target="_blank" rel="noopener">Tap here to visit our website</a></footer>' +
      "</main></body></html>";

    saveBlob(new Blob([html], { type: "text/html;charset=utf-8" }), "harrrrvy-dossier-" + score + ".html");
    return true;
  }

  function report(result) {
    const jsPDF = window.jspdf && window.jspdf.jsPDF;
    if (!jsPDF) return Promise.resolve(htmlReport(result));

    const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const M = 44;
    const CW = W - M * 2;
    const score = Math.max(0, Math.min(100, Math.round(Number(result.score) || 0)));
    const d = dims(result);
    const dossier = result.dossier || {};
    const fixes = Array.isArray(result.fixes) ? result.fixes : [];
    const bottom = H - 64;
    let y = 0;

    function bg() {
      doc.setFillColor(CREAM);
      doc.rect(0, 0, W, H, "F");
    }

    function space(need) {
      if (y + need > bottom) {
        doc.addPage();
        bg();
        y = 58;
        return true;
      }
      return false;
    }

    function heading(text, gap) {
      if (gap) y += gap;
      space(40);
      doc.setFont("courier", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(MUTED);
      doc.setCharSpace(1.2);
      doc.text(String(text).toUpperCase(), M, y + 8);
      doc.setCharSpace(0);
      y += 16;
    }

    function body(text, size, color, indent, accent) {
      const s = size || 10.5;
      const lh = s * 1.5;
      const pad = indent || 0;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(s);
      doc.setTextColor(color || INK);
      doc.splitTextToSize(plain(text), CW - pad).forEach(function (line) {
        space(lh);
        doc.text(line, M + pad, y + s);
        if (accent) {
          doc.setDrawColor(PINK);
          doc.setLineWidth(3);
          doc.line(M + 3, y, M + 3, y + lh);
        }
        y += lh;
      });
      y += 2;
    }

    function bullets(items, color) {
      (items || []).forEach(function (item) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(INK);
        const lines = doc.splitTextToSize(plain(item), CW - 16);
        space(lines.length * 14.5 + 2);
        doc.setFillColor(color);
        doc.circle(M + 3, y + 5.5, 1.7, "F");
        lines.forEach(function (line) {
          doc.text(line, M + 13, y + 8);
          y += 14.5;
        });
      });
      y += 3;
    }

    function numbered(items) {
      (items || []).forEach(function (item, i) {
        doc.setFont("courier", "bold");
        doc.setFontSize(8);
        doc.setTextColor(PINK);
        const lines = doc.splitTextToSize(plain(item), CW - 26);
        space(lines.length * 14.5 + 4);
        doc.text(("0" + (i + 1)).slice(-2), M, y + 8);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10.5);
        doc.setTextColor(INK);
        lines.forEach(function (line) {
          doc.text(line, M + 24, y + 8);
          y += 14.5;
        });
        y += 3;
      });
      y += 2;
    }

    bg();

    /* header band */
    doc.setFillColor(INK);
    doc.rect(0, 0, W, 84, "F");
    doc.setTextColor(CREAM);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("HARRRRVY", M, 52);
    doc.setFont("courier", "bold");
    doc.setFontSize(8);
    doc.setCharSpace(1.2);
    doc.text("FULL DOSSIER", W - M, 42, { align: "right" });
    doc.setFont("courier", "normal");
    doc.setFontSize(7);
    doc.setTextColor("#e8ddc9");
    doc.text("ROASTED " + plain(today()).toUpperCase(), W - M, 60, { align: "right" });
    doc.setCharSpace(0);
    y = 118;

    /* score */
    doc.setFont("helvetica", "bold");
    doc.setFontSize(56);
    doc.setTextColor(PINK);
    doc.text(String(score), M, y + 48);
    const scoreWidth = doc.getTextWidth(String(score));
    doc.setFont("courier", "bold");
    doc.setFontSize(11);
    doc.setTextColor(MUTED);
    doc.text("/100", M + scoreWidth + 6, y + 46);

    const stamp = plain(stampFor(score)).toUpperCase();
    doc.setFont("courier", "bold");
    doc.setFontSize(8.5);
    const stampWidth = doc.getTextWidth(stamp) + 20;
    doc.setDrawColor(PINK);
    doc.setLineWidth(1.6);
    doc.rect(W - M - stampWidth, y + 14, stampWidth, 26, "S");
    doc.setTextColor(PINK);
    doc.text(stamp, W - M - stampWidth / 2, y + 30.5, { align: "center" });
    y += 66;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(INK);
    doc.splitTextToSize(plain(result.verdict || ""), CW).forEach(function (line) {
      space(19);
      doc.text(line, M, y + 13);
      y += 19;
    });
    y += 8;

    /* dimensions */
    heading("The six dimensions", 6);
    space(6 * 19 + 8);
    DIMS.forEach(function (key, i) {
      const value = d[key];
      doc.setFont("courier", "bold");
      doc.setFontSize(7);
      doc.setTextColor(MUTED);
      doc.text(LABELS[key].toUpperCase(), M, y + 7);

      const bx = M + 88;
      const bw = CW - 88 - 38;
      doc.setDrawColor(INK);
      doc.setLineWidth(0.9);
      doc.setFillColor(PANEL);
      doc.rect(bx, y, bw, 9, "FD");
      doc.setFillColor(BAR_COLORS[i]);
      if (value > 0) {
        doc.rect(bx + 1, y + 1, Math.max(0.6, (bw - 2) * value / 100), 7, "F");
      }
      doc.setFont("courier", "bold");
      doc.setFontSize(8);
      doc.setTextColor(INK);
      doc.text(String(value), W - M, y + 7, { align: "right" });
      y += 19;
    });
    y += 6;

    /* fixes */
    if (fixes.length) {
      heading("Top fixes", 8);
      numbered(fixes.slice(0, 3));
    }

    /* dossier */
    if (dossier && (dossier.title || dossier.roast || dossier.firstGlance)) {
      y += 10;
      doc.setDrawColor(INK);
      doc.setLineWidth(1);
      doc.setLineDashPattern([3, 3], 0);
      doc.line(M, y, W - M, y);
      doc.setLineDashPattern([], 0);
      y += 22;

      doc.setFont("courier", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(PINK);
      doc.setCharSpace(1.2);
      doc.text("THE FULL DOSSIER", M, y + 8);
      doc.setCharSpace(0);
      y += 22;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(19);
      doc.setTextColor(INK);
      doc.splitTextToSize(plain(dossier.title || "The resume under review"), CW).forEach(function (line) {
        space(24);
        doc.text(line, M, y + 18);
        y += 24;
      });
      y += 4;

      if (typeof dossier.interview === "boolean") {
        const label = dossier.interview ? "YES - I WOULD INTERVIEW" : "NO - I WOULD NOT INTERVIEW";
        doc.setFont("courier", "bold");
        doc.setFontSize(8);
        const w = doc.getTextWidth(label) + 24;
        space(30);
        doc.setDrawColor(INK);
        doc.setLineWidth(1.4);
        doc.setFillColor(dossier.interview ? LIME : PINK);
        doc.rect(M, y, w, 24, "FD");
        doc.setTextColor(INK);
        doc.text(label, M + 12, y + 16);
        y += 36;
      }

      if (dossier.firstGlance) {
        heading("At first glance", 2);
        body(dossier.firstGlance);
      }
      if (dossier.interviewReason) {
        heading("The reasoning", 2);
        body(dossier.interviewReason);
      }
      if (dossier.roast) {
        heading("The roast", 2);
        body(dossier.roast, 10.5, null, 16, true);
      }
      if (dossier.strengths && dossier.strengths.length) {
        heading("What's saving them", 4);
        bullets(dossier.strengths, LIME);
      }
      if (dossier.weaknesses && dossier.weaknesses.length) {
        heading("What's hurting them", 4);
        bullets(dossier.weaknesses, PINK);
      }
      if (fixes.length) {
        heading("The fix list", 4);
        numbered(fixes.slice(0, 6));
      }

      y += 10;
      space(56);
      doc.setDrawColor(INK);
      doc.setLineWidth(1);
      doc.setLineDashPattern([3, 3], 0);
      doc.line(M, y, W - M, y);
      doc.setLineDashPattern([], 0);
      y += 16;
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(MUTED);
      doc.text("I don't reject people. I reject weak evidence.", M, y + 8);
      doc.setFont("courier", "normal");
      doc.setFontSize(7.5);
      doc.text("- HARRRRVY", W - M, y + 8, { align: "right" });
    }

    /* footers */
    const total = doc.getNumberOfPages();
    for (let p = 1; p <= total; p += 1) {
      doc.setPage(p);
      doc.setDrawColor(INK);
      doc.setLineWidth(0.6);
      doc.line(M, H - 46, W - M, H - 46);
      doc.setFont("courier", "normal");
      doc.setFontSize(7);
      doc.setTextColor(MUTED);
      doc.text("harrrrvy.vercel.app", M, H - 33);
      doc.text("Page " + p + " of " + total, W - M, H - 33, { align: "right" });

      /* clickable website button */
      const linkLabel = "Tap here to visit our website";
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      const linkW = Math.max(150, doc.getTextWidth(linkLabel) + 34);
      const linkH = 20;
      const linkX = (W - linkW) / 2;
      const linkY = H - linkH - 8;
      doc.setFillColor(PINK);
      doc.setDrawColor(INK);
      doc.setLineWidth(1);
      doc.roundedRect(linkX, linkY, linkW, linkH, 6, 6, "FD");
      doc.setTextColor(CREAM);
      doc.text(linkLabel, W / 2, linkY + linkH / 2 + 2.8, { align: "center" });
      doc.link(linkX, linkY, linkW, linkH, { url: "https://harrrrvy.vercel.app" });
    }

    doc.setProperties({
      title: "Harrrrvy - Full dossier (" + score + "/100)",
      subject: "Resume roast report",
      creator: "Harrrrvy"
    });

    doc.save("harrrrvy-dossier-" + score + ".pdf");
    return true;
  }

  window.HRVDownload = { poster: poster, posterFile: posterFile, report: report, save: saveBlob };
})();
