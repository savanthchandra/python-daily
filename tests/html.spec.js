// HTML Daily: browser tests for the HTML language mode.
// The content checks run every solution, starter and computable answer in a real browser,
// because only a browser knows how HTML is really parsed.
const { test, expect } = require("@playwright/test");
const { openApp, savedState, startSession } = require("./helpers");

const HTML_PAGES = ["today", "practice", "ladder", "ladder/1", "concepts", "concepts/ch1", "concepts/ch6", "concepts/ch8", "concepts/ch9", "exercise/hp1", "exercise/hp24", "progress", "path", "topic/forms"];

test.describe("HTML content", () => {
  test("every solution passes cleanly and every starter fails", async ({ page }) => {
    await openApp(page, { lang: "html" });
    const bad = await page.evaluate(async () => {
      const out = [];
      for (const p of [...handbookProblems, ...codingLadder]) {
        const good = await executeHtml(p.solution, p);
        if (good.error || good.warnings || !good.results.every((r) => r.pass)) out.push(`${p.id} solution: ${htmlTestOutput(good)}`);
        const start = await executeHtml(p.starter, p);
        if (!start.error && start.results.every((r) => r.pass)) out.push(`${p.id}: the starter already passes`);
        if (!p.hints.length || !p.solutionWhy || !p.tests.length) out.push(`${p.id}: incomplete`);
      }
      return out;
    });
    expect(bad).toEqual([]);
  });

  test("every ladder step links to its freeCodeCamp or MDN source", async ({ page }) => {
    await openApp(page, { lang: "html" });
    const r = await page.evaluate(() => ({
      bad: codingLadder.filter((p) => !/^https:\/\/(www\.freecodecamp\.org\/learn|developer\.mozilla\.org\/en-US\/docs)\/\S+$/.test(p.sourceLink?.url || "") || !p.sourceLink.title).map((p) => p.id),
      titles: new Set(codingLadder.map((p) => p.title)).size,
    }));
    expect(r).toEqual({ bad: [], titles: 50 });
    await page.goto("/index.html?lang=html#ladder/1");
    await expect(page.locator(".ladder-source a")).toHaveText("freeCodeCamp: Curriculum Outline ↗");
  });

  test("every question names a real source, and its link appears only after answering", async ({ page }) => {
    await openApp(page, { lang: "html" });
    const r = await page.evaluate(() => {
      const all = getAllMcqs();
      const ids = QUESTION_DOCS.map((d) => d[0]);
      return {
        total: all.length,
        docs: ids.length,
        twice: ids.filter((id, i) => ids.indexOf(id) !== i),
        bad: all.filter((q) => !/^(MDN|HTML Standard|HTML Handbook · PDF page ([6-9]|1[0-9]))$/.test(q.source) || !/^https:\/\/(developer\.mozilla\.org\/en-US\/docs|html\.spec\.whatwg\.org\/multipage)\/\S+$/.test(q.doc?.url || "") || !q.doc.title).map((q) => q.id),
      };
    });
    expect(r).toEqual({ total: 137, docs: 137, twice: [], bad: [] });
    await page.evaluate(() => { location.hash = "topic/lists"; });
    await page.locator("[data-start-drill], #start-drill, button:has-text('drill')").first().click();
    await expect(page.locator(".options")).toBeVisible();
    await expect(page.locator(".ladder-source")).toHaveCount(0);
    await page.locator(".options button").first().click();
    await page.getByRole("button", { name: /check answer/i }).click();
    await expect(page.locator(".feedback .ladder-source a")).toHaveAttribute("href", /^https:\/\/(developer\.mozilla\.org|html\.spec\.whatwg\.org)\//);
  });

  test("question bank is well formed and its computable answers are right", async ({ page }) => {
    await openApp(page, { lang: "html" });
    const r = await page.evaluate(async () => {
      const bad = [];
      const dyn = [0, 1, 2].flatMap((l) => Array.from({ length: 30 }, (_, i) => generateParameterizedMcq(l, null, i)));
      const bank = [...curatedMcqBank, ...handbookQuestions];
      const ids = bank.map((q) => q.id);
      if (new Set(ids).size !== ids.length) bad.push("duplicate ids");
      for (const q of [...bank, ...dyn]) {
        if (q.options.length !== 4 || new Set(q.options).size !== 4 || !q.options.includes(q.answer)) bad.push(`${q.id}: options ${JSON.stringify(q.options)}`);
        if (!q.ask || !q.why || !q.hint || !TOPIC_META.some((t) => t.name === q.topic)) bad.push(`${q.id}: incomplete`);
      }
      let verified = 0;
      for (const q of bank) {
        const expr = HTML_VERIFY[q.id];
        if (!expr) continue;
        const got = await htmlWithRendered(q.code, (win) => {
          const d = htmlParse(q.code);
          const $ = (s) => d.querySelector(s);
          const $$ = (s) => [...d.querySelectorAll(s)];
          return new Function("d", "src", "shown", "$", "$$", `return (${expr});`)(d, q.code, win.document.body.innerText.trim(), $, $$);
        }).catch((e) => "threw " + e.message);
        if (String(got) !== q.answer) bad.push(`${q.id}: answer "${q.answer}" but the browser says "${got}"`);
        verified++;
      }
      return { bad, verified, bank: bank.length };
    });
    expect(r.bad).toEqual([]);
    expect(r.bank).toBeGreaterThanOrEqual(130);
    expect(r.verified).toBeGreaterThanOrEqual(60);
  });

  test("handbook: every example page is clean and every chapter is complete", async ({ page }) => {
    await openApp(page, { lang: "html" });
    const bad = await page.evaluate(() =>
      handbookLessons.flatMap((l) => {
        const lint = htmlLint(l.code);
        const out = [...lint.errors, ...lint.warnings].map((x) => `${l.id} line ${x.line}: ${x.message}`);
        if (handbookProblems.filter((p) => p.chapter === l.chapter).length !== 3) out.push(`${l.id}: labs`);
        if (handbookQuestions.filter((q) => q.chapter === l.chapter).length !== 3) out.push(`${l.id}: checks`);
        return out;
      }),
    );
    expect(bad).toEqual([]);
    expect(await page.evaluate(() => [handbookLessons.length, codingLadder.length, PD_L.chapters])).toEqual([9, 50, 9]);
  });
});

test.describe("HTML checker", () => {
  test("finds real tag mistakes with their line", async ({ page }) => {
    await openApp(page, { lang: "html" });
    const lint = (s) => page.evaluate((x) => { const l = htmlLint(x); return { e: l.errors.map((i) => `${i.line}: ${i.message}`), w: l.warnings.map((i) => i.message) }; }, s);
    expect((await lint("<h1>A</h1>\n<p><b><i>x</b></i></p>")).e[0]).toContain("2: </b> comes before <i>");
    expect((await lint("<div>\n<p>x</p>")).e).toEqual(["1: <div> is never closed. Add </div>."]);
    expect((await lint('<a href="x>y</a>')).e[0]).toContain("never closed in <a>");
    expect((await lint("<p>a<div>b</div></p>")).e[0]).toContain("can't go inside a <p>");
    expect((await lint("<hedaer>x</hedaer>")).e[0]).toContain("not an HTML tag");
    expect((await lint("<br></br>")).e[0]).toContain("not needed");
    expect((await lint('<img src="a.jpg">')).w[0]).toContain("alt");
    expect((await lint("<ul><li>a<li>b</ul>")).w).toHaveLength(2);
    // valid pages stay quiet, including the tricky cases
    for (const ok of ['<p title="a > b">x</p>', "<textarea><b></textarea>", "<!-- <div> --><p>x</p>", "<ul><li>a<ul><li>b</li></ul></li></ul>", '<input type=text name=q>', "<P>x</p>", '<style>a > b { color: red }</style>'])
      expect(await lint(ok), ok).toEqual({ e: [], w: [] });
  });

  test("can check computed CSS (for the coming CSS chapters)", async ({ page }) => {
    await openApp(page, { lang: "html" });
    const r = await page.evaluate(async () => {
      const c = { render: true, tests: [T.style("h1", "color", "rgb(0, 0, 255)", "The heading is blue")] };
      const run = async (s) => (await executeHtml(s, c)).results[0].pass;
      return [await run("<style>h1 { color: blue }</style><h1>Hi</h1>"), await run("<h1>Hi</h1>")];
    });
    expect(r).toEqual([true, false]);
  });
});

test.describe("HTML mode in the app", () => {
  test("switching languages keeps the name, the progress and the combined XP", async ({ page }) => {
    await openApp(page, { state: { xp: 120, profile: { name: "Asha" }, ladder: { passed: [1, 2], skipped: [] } } });
    await page.locator('aside [data-lang-to="html"]').click();
    await expect(page).toHaveURL(/\?lang=html#/);
    await expect(page).toHaveTitle(/HTML Daily/);
    await expect(page.locator("h1")).toHaveText("Hi, Asha.");
    expect(await page.evaluate(() => [state.ladder.passed.length, pdOtherLangXp()])).toEqual([0, 120]);
    await page.locator('aside [data-lang-to="c"]').click();
    await expect(page).toHaveTitle(/C Daily/);
    await page.locator('aside [data-lang-to="python"]').click();
    await expect(page).toHaveTitle(/Python Daily/);
    expect((await savedState(page)).ladder.passed).toEqual([1, 2]);
  });

  test("progress from the first HTML ladder is kept, but old code isn't shown under new steps", async ({ page }) => {
    await openApp(page, { lang: "html", state: { xp: 90, profile: { name: "Asha" }, ladder: { passed: [1, 2, 3], skipped: [], drafts: { 4: "<p>old answer</p>" }, hints: { 4: 1 } } }, hash: "ladder/4" });
    await expect(page.locator("h1")).toContainText("#4. Fix the made-up tags");
    await expect(page.locator("#ladder-code")).toHaveValue(/Study Bot/);
    expect(await page.evaluate(() => [state.xp, state.ladder.passed, state.ladder.oldDrafts[4]])).toEqual([90, [1, 2, 3], "<p>old answer</p>"]);
    // new drafts then survive a reload
    await page.locator("#ladder-code").fill("<h1>Study Bot</h1>");
    await page.reload();
    await expect(page.locator("#ladder-code")).toHaveValue("<h1>Study Bot</h1>");
  });

  test("typing updates the preview, and a typed solution unlocks the next step", async ({ page }) => {
    await openApp(page, { lang: "html", hash: "ladder/1" });
    const ed = page.locator("#ladder-code");
    await ed.click();
    await page.waitForTimeout(3100); // the app rejects answers typed in under 3 seconds
    await ed.pressSequentially("<h1>Hello, HTML!</h1>", { delay: 20 });
    await expect(page.frameLocator(".html-preview iframe").locator("h1")).toHaveText("Hello, HTML!");
    await page.waitForTimeout(3100);
    await page.locator("#ladder-run").click();
    await expect(page.locator("#ladder-output")).toContainText("✓ One h1 says Hello, HTML!");
    expect((await savedState(page, "html")).ladder.passed).toEqual([1]);
  });

  test("Enter after an opening tag indents; Tab adds 2 spaces", async ({ page }) => {
    await openApp(page, { lang: "html", hash: "ladder/1" });
    const ed = page.locator("#ladder-code");
    await ed.fill("<ul></ul>");
    await ed.evaluate((t) => t.setSelectionRange(4, 4));
    await ed.press("Enter");
    await ed.pressSequentially("<li>a</li>");
    await expect(ed).toHaveValue("<ul>\n  <li>a</li>\n</ul>");
    await ed.fill("");
    await ed.press("Tab");
    await expect(ed).toHaveValue("  ");
  });

  test("the preview never runs scripts and explains links and forms", async ({ page }) => {
    await openApp(page, { lang: "html", hash: "ladder/1" });
    await page.locator("#ladder-code").fill('<script>parent.hacked = 1</script><img src="nope.png" alt="x" onerror="parent.hacked = 2"><a href="about.html" onclick="parent.hacked = 3">About</a><form><input name="q" value="tea"><button>Go</button></form>');
    const frame = page.frameLocator(".html-preview iframe");
    await frame.locator("a").click();
    await expect(page.locator(".hp-note")).toContainText("This link opens about.html");
    await frame.locator("button").click();
    await expect(page.locator(".hp-note")).toContainText("Form sent: q=tea");
    expect(await page.evaluate(() => window.hacked)).toBeUndefined();
  });

  test("quiz: custom question text, live sandbox, preview after answering", async ({ page }) => {
    await openApp(page, { lang: "html" });
    await startSession(page);
    const ask = await page.evaluate(() => state.session.questions[0].ask);
    await expect(page.locator(".q-title-row h2")).toHaveText(ask);
    await expect(page.locator("[data-predict-toggle]")).toHaveCount(0);
    await page.locator("#toggle-mcq-sandbox").click();
    await page.locator("#mcq-sandbox-code").fill("<h2>Try me</h2>");
    await expect(page.frameLocator(".sandbox-box iframe").locator("h2")).toHaveText("Try me");
    await page.locator("#run-mcq-sandbox").click();
    await expect(page.locator(".sandbox-output")).toContainText("No tag mistakes");
  });
});

test.describe("HTML layout", () => {
  test("no JavaScript errors and no leftover Python wording @mobile", async ({ page }) => {
    const errors = await openApp(page, { lang: "html" });
    const wrong = [];
    for (const hash of HTML_PAGES) {
      await page.goto(`/index.html?lang=html#${hash}`);
      await page.waitForTimeout(300);
      const t = await page.locator("#app").innerText();
      const m = /.{0,30}(Python|stdin|What will this code print|\bdicts\b|[Tt]wo-pointers|Sliding window|OOP|binary search).{0,30}/.exec(t);
      if (m) wrong.push(`${hash}: ${m[0]}`);
    }
    // "Blocked script execution" comes from Playwright's trace recorder, which tries to run in the
    // script-free preview frames. With --trace off it never appears.
    expect(errors.filter((e) => !/Blocked script execution in 'about:srcdoc'/.test(e))).toEqual([]);
    expect(wrong).toEqual([]);
  });

  test("phone: no topic page or question scrolls sideways @mobile", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone-only check");
    const screen = page.viewportSize().width; // not innerWidth: on phones that grows with a page that is too wide
    for (const lang of ["python", "c", "html"]) {
      await openApp(page, { lang });
      const wide = await page.evaluate(async (max) => {
        const out = [];
        for (const m of TOPIC_META) {
          location.hash = "topic/" + m.id;
          await new Promise((r) => setTimeout(r, 50));
          for (const q of getAllMcqs().filter((x) => x.topic === m.name)) {
            state.topicDrill = { topicId: m.id, topicName: m.name, questions: [q], repeatQuestionIds: [], answers: [{ id: q.id, choice: q.options[1], correct: false }], feedback: true, hintShown: false, hintsUsedMap: {}, done: false };
            render();
            if (!document.querySelector(".options")) out.push(q.id + " not shown");
            if (document.documentElement.scrollWidth > max) out.push(q.id + " too wide");
          }
        }
        return out;
      }, screen);
      expect(wide, lang).toEqual([]);
    }
  });

  test("phone: all three languages fit and nothing scrolls sideways @mobile", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone-only check");
    await openApp(page, { lang: "html" });
    for (const l of ["python", "c", "html"]) await expect(page.locator(`.header-tools [data-lang-to="${l}"]`)).toBeInViewport({ ratio: 1 });
    // the header keeps to one row with nothing overlapping, on small and large phones
    for (const width of [320, 360, 375, 393, 430, 600]) {
      await page.setViewportSize({ width, height: 800 });
      const problems = await page.evaluate(() => {
        const items = [...document.querySelectorAll("main > header .logo, #m-title, .header-tools > *")].filter((e) => e.getBoundingClientRect().width);
        const r = items.map((e) => ({ n: e.id || e.className, ...e.getBoundingClientRect().toJSON() }));
        return r.flatMap((x, i) => [...(i && x.left < r[i - 1].right - 0.5 ? [`${x.n} covers ${r[i - 1].n}`] : []), ...(x.right > innerWidth ? [`${x.n} is cut off`] : []), ...(x.n === "m-xp" && x.height > 32 ? ["level wraps"] : [])]);
      });
      expect(problems, `${width}px`).toEqual([]);
    }
    await page.setViewportSize({ width: 375, height: 812 });
    for (const hash of ["today", "ladder/1", "concepts/ch2", "concepts/ch6", "exercise/hp21"]) {
      await page.goto(`/index.html?lang=html#${hash}`);
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= 375), hash).toBe(true);
    }
  });
});
