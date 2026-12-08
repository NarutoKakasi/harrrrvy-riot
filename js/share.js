/* ============================================================
   share.js : share the result poster with a link-backed message
   -------------------------------------------
   Uses the native Web Share API when the browser can attach a
   file. Falls back to a text/link share, then to the clipboard.
   Resume text is never included in the payload.
   ============================================================ */
(function () {
  "use strict";

  const SITE = "https://harrrrvy.vercel.app/";
  let cached = null;

  function scoreOf(result) {
    const n = Math.round(Number(result && result.score));
    return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
  }

  function message(score) {
    return "I got " + scoreOf({ score: score }) + "/100 on Harrrrvy. Think you can beat it? " + SITE;
  }

  /* Render the poster ahead of the click so navigator.share still
     sees the user gesture when it is called. */
  function prepare(result) {
    if (!result) return null;
    if (cached && cached.result === result) return cached;
    const dl = window.HRVDownload;
    if (!dl || typeof dl.posterFile !== "function") return null;
    cached = {
      result: result,
      pending: Promise.resolve()
        .then(function () { return dl.posterFile(result); })
        .catch(function () { return null; })
    };
    return cached;
  }

  function makeFile(poster) {
    if (!poster || typeof File !== "function") return null;
    try {
      return new File([poster.blob], poster.name, { type: "image/png" });
    } catch (err) {
      return null;
    }
  }

  async function savePoster(poster) {
    const dl = window.HRVDownload;
    if (poster && dl && typeof dl.save === "function") {
      try {
        dl.save(poster.blob, poster.name);
        return true;
      } catch (err) {}
    }
    return false;
  }

  async function share(result) {
    const text = message(scoreOf(result));
    const base = { title: "Harrrrvy", text: text, url: SITE };
    const entry = prepare(result);
    const poster = entry ? await entry.pending : null;
    const nav = window.navigator || {};
    const file = makeFile(poster);

    if (file && typeof nav.canShare === "function" && typeof nav.share === "function") {
      let can = false;
      try {
        can = !!nav.canShare({ files: [file] });
      } catch (err) {
        can = false;
      }
      if (can) {
        try {
          await nav.share(Object.assign({ files: [file] }, base));
          return "Shared with poster.";
        } catch (err) {
          if (err && err.name === "AbortError") return "Share cancelled.";
        }
      }
    }

    if (typeof nav.share === "function") {
      try {
        await nav.share(base);
        await savePoster(poster);
        return "Link shared. Poster downloaded to attach.";
      } catch (err) {
        if (err && err.name === "AbortError") return "Share cancelled.";
      }
    }

    if (nav.clipboard && typeof nav.clipboard.writeText === "function") {
      try {
        await nav.clipboard.writeText(text);
        await savePoster(poster);
        return "Link copied. Poster downloaded to attach.";
      } catch (err) {}
    }

    await savePoster(poster);
    return "Sharing unavailable. Poster downloaded — send the link yourself.";
  }

  window.HRVShare = {
    SITE: SITE,
    message: message,
    prepare: prepare,
    share: share
  };
})();
