// Shared setup for the Python Daily tests.
//
// The app loads Pyodide, Chart.js, highlight.js and canvas-confetti from CDNs. Tests must
// not depend on the network (slow, flaky, a 10 MB download), so each library is replaced by
// a small stand-in:
//   - Pyodide: the stand-in sends the exact Python code the app generates to this test
//     process, which runs it with your real `python3`. So escaping bugs in the generated
//     Python (like the old "unterminated string literal") are still caught.
//   - Chart.js / highlight.js / confetti: tiny fakes that record that they were used.
const { spawnSync } = require("node:child_process");
const { expect } = require("@playwright/test");

const PYTHON = process.env.PYTHON || "python3";
const STORE_KEY = "python-daily-v1";
const PREFS_KEY = "python-daily-prefs";
const C_STORE_KEY = "c-daily-v1"; // C mode keeps its own progress

const STUBS = {
  pyodide: `self.loadPyodide = async () => {
    const globals = {};
    return {
      globals: { set: (k, v) => (globals[k] = v) },
      runPythonAsync: async (code) => {
        const r = await fetch(new URL("/__py", self.location.origin === "null" ? "http://localhost" : self.location.origin).href, {
          method: "POST",
          body: JSON.stringify({ code, payload: globals.__payload_json }),
        });
        return r.text();
      },
    };
  };`,
  chart: `window.__charts = []; window.Chart = class { constructor(el, cfg) { window.__charts.push(cfg.type); } destroy() {} };
          window.Chart.defaults = { font: {}, animation: {} };`,
  hljs: `window.hljs = { highlight(t) {
           const esc = t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
           return { value: esc.replace(/\\b(def|return|for|in|if|else|import|print|True|False|None)\\b/g, '<span class="hljs-keyword">$1</span>') };
         } };`,
  confetti: `window.confetti = () => (window.__confetti = (window.__confetti || 0) + 1);`,
};

// Run the Python the worker generated. Its last line is the expression whose value
// Pyodide would return; we print that value with a marker so we can find it.
function runGeneratedPython(code, payload) {
  const lines = code.trimEnd().split("\n");
  const last = lines.pop().trim();
  const program = `__payload_json = ${JSON.stringify(payload)}\n${lines.join("\n")}\nimport sys\nsys.__stdout__.write("@@RESULT@@" + ${last})\n`;
  const p = spawnSync(PYTHON, ["-I", "-c", program], { encoding: "utf8", timeout: 20_000 });
  if (p.error) throw new Error(`Could not run ${PYTHON}: ${p.error.message}. Set PYTHON=/path/to/python3.`);
  if (p.status !== 0) return { status: 500, body: p.stderr };
  return { status: 200, body: p.stdout.split("@@RESULT@@").pop() };
}

/** Route CDN requests to the stand-ins and collect page errors. Call before page.goto. */
async function prepare(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.location().url || "")) errors.push(`console: ${m.text()}`);
  });
  const js = (body) => (route) => route.fulfill({ body, contentType: "application/javascript" });
  await page.context().route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.context().route(/pyodide\.js$/, js(STUBS.pyodide));
  await page.context().route(/chart\.umd\.min\.js$/, js(STUBS.chart));
  await page.context().route(/highlight\.min\.js$/, js(STUBS.hljs));
  await page.context().route(/confetti\.browser\.min\.js$/, js(STUBS.confetti));
  await page.context().route("**/__py", async (route) => {
    const { code, payload } = JSON.parse(route.request().postData());
    await route.fulfill(runGeneratedPython(code, payload));
  });
  return errors;
}

/**
 * Open the app with a clean slate.
 * @param {object} opts
 * @param {string|null} opts.name   fill in the welcome screen with this name (null = leave it open)
 * @param {object} [opts.state]     saved progress to start from (as stored in localStorage)
 * @param {object} [opts.prefs]     device preferences (theme, predictFirst, ...)
 * @param {string} [opts.hash]      route to open, e.g. "progress"
 * @param {string} [opts.lang]      "python" (default) or "c": which language the site opens in
 */
async function openApp(page, { name = "Tester", state, prefs, hash = "today", lang = "python" } = {}) {
  const errors = await prepare(page);
  // Seed storage BEFORE the app's scripts run. (Seeding a page that is already running
  // doesn't work: the app saves its in-memory state on the next render and overwrites it.)
  // The sessionStorage flag makes this happen only on the first load, so reloads inside a
  // test keep whatever the app saved.
  await page.addInitScript(
    ([k, s, pk, p]) => {
      if (sessionStorage.getItem("__seeded")) return;
      sessionStorage.setItem("__seeded", "1");
      localStorage.clear();
      if (s) localStorage.setItem(k, JSON.stringify(s));
      if (p) localStorage.setItem(pk, JSON.stringify(p));
    },
    [lang === "c" ? C_STORE_KEY : STORE_KEY, state || null, PREFS_KEY, { ...(prefs || {}), lang }],
  );
  await page.goto(`/index.html#${hash}`);
  // The app currently doesn't show its welcome screen (showWelcome() has no caller, and a fresh
  // Python visit loads the built-in sample progress), so only fill it in when it's actually there.
  await page.waitForFunction(() => typeof state !== "undefined");
  if (name !== null && (await page.locator("#welcome-name").count())) {
    await page.locator("#welcome-name").fill(name);
    await page.locator("#welcome-start").click();
    await expect(page.locator(".welcome")).toHaveCount(0);
  }
  // A seeded save can qualify for a higher tier, which opens the celebration dialog.
  await page.evaluate(() => document.querySelector("#pd-celebrate")?.remove());
  return errors;
}

/** Read the saved progress object straight from localStorage. */
const savedState = (page, lang = "python") => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), lang === "c" ? C_STORE_KEY : STORE_KEY);

/** Start today's session and return the questions' difficulty levels. */
async function startSession(page) {
  await page.goto("/index.html#today");
  await page.locator("#start").click();
  await expect(page.locator(".options")).toBeVisible();
  return page.evaluate(() => state.session.questions.map((q) => q.level ?? 0));
}

/** The question currently on screen (from app state). */
const currentQuestion = (page) => page.evaluate(() => state.session.questions[state.session.answers.length]);

module.exports = { openApp, prepare, savedState, startSession, currentQuestion, STORE_KEY };
