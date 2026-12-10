/* Python Daily · language switch (Python | C | HTML)
   Runs first, before any other script. Picks the language from ?lang=c / ?lang=html / ?lang=python,
   else the last one used (saved in prefs). Each language keeps its own progress
   (separate localStorage keys); XP is shown combined across all of them. */
(function () {
  var PREFS = "python-daily-prefs";
  var prefs = {};
  try {
    prefs = JSON.parse(localStorage.getItem(PREFS) || "{}") || {};
  } catch (e) {}
  var param = null;
  try {
    param = new URLSearchParams(location.search).get("lang");
  } catch (e) {}
  var LANGS = ["python", "c", "html"];
  var lang = LANGS.indexOf(param) >= 0 ? param : LANGS.indexOf(prefs.lang) >= 0 ? prefs.lang : "python";
  if (prefs.lang !== lang) {
    prefs.lang = lang;
    try {
      localStorage.setItem(PREFS, JSON.stringify(prefs));
    } catch (e) {}
  }

  var common = { prefsKey: PREFS };
  var configs = {
    python: {
      id: "python",
      name: "Python",
      full: "Python 3",
      site: "Python Daily",
      logo: "py",
      hljs: "python",
      storageKey: "python-daily-v1",
      backupKey: "python-daily-backup",
      chapters: 13,
      coreChapters: 8,
      handbookName: "Ultimate Python Handbook",
      bookMark: "THE PYTHON<br>HANDBOOK",
      searchHint: "Search tables, slicing, recursion, OOP, sets…",
      commentPrefix: "#",
      runtimeWord: "Python",
      printWord: "Python prints",
      ask: "What will this code print?",
    },
    c: {
      id: "c",
      name: "C",
      full: "C (C11, clang)",
      site: "C Daily",
      logo: "C",
      hljs: "c",
      storageKey: "c-daily-v1",
      backupKey: "c-daily-backup",
      chapters: 11,
      coreChapters: 7,
      handbookName: "Ultimate C Handbook",
      bookMark: "THE C<br>HANDBOOK",
      searchHint: "Search pointers, arrays, printf, structs, malloc…",
      commentPrefix: "//",
      runtimeWord: "C compiler",
      printWord: "the program prints",
      ask: "What will this code print?",
    },
    html: {
      id: "html",
      name: "HTML",
      full: "HTML (Living Standard)",
      site: "HTML Daily",
      logo: "<>",
      hljs: "xml",
      storageKey: "html-daily-v1",
      backupKey: "html-daily-backup",
      chapters: 9,
      coreChapters: 6,
      handbookName: "Ultimate HTML Handbook",
      bookMark: "THE HTML<br>HANDBOOK",
      searchHint: "Search links, images, tables, forms, semantic tags…",
      commentPrefix: "<!--",
      runtimeWord: "Live preview",
      printWord: "the page shows",
      ask: "What will this page show?",
    },
  };
  var L = configs[lang];
  for (var k in common) L[k] = common[k];
  L.others = LANGS.filter(function (id) { return id !== lang; }).map(function (id) { return configs[id]; });

  window.PD_LANG = lang;
  window.PD_L = L;
  document.documentElement.setAttribute("data-lang", lang);

  // Switch language: remember it, then reload on the same page (hash kept) so each
  // language loads only its own content and progress.
  window.pdSwitchLang = function (to) {
    if (LANGS.indexOf(to) < 0) return;
    try {
      var p = JSON.parse(localStorage.getItem(PREFS) || "{}") || {};
      p.lang = to;
      localStorage.setItem(PREFS, JSON.stringify(p));
    } catch (e) {}
    // Pages tied to one language's items (an exercise, a ladder step, a topic, a chapter
    // the other handbook may not have) fall back to that section's start page.
    var route = location.hash.replace(/^#/, "").split("/")[0] || "today";
    var map = { exercise: "concepts", practice: "today", topic: "progress" };
    var hash = "#" + (map[route] || route);
    location.href = location.pathname + "?lang=" + to + hash;
  };

  // XP earned in the other languages (read once), so the level badge shows the total.
  window.pdOtherLangXp = function () {
    if (window.__pdOtherXp !== undefined) return window.__pdOtherXp;
    var xp = 0;
    L.others.forEach(function (o) {
      try {
        var raw = localStorage.getItem(o.storageKey) || localStorage.getItem(o.backupKey);
        var s = raw ? JSON.parse(raw) : null;
        if (s && typeof s.xp === "number" && isFinite(s.xp)) xp += s.xp;
      } catch (e) {}
    });
    window.__pdOtherXp = xp;
    return xp;
  };
})();
