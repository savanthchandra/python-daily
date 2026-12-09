// C Daily: browser tests for the C language mode.
// These use the REAL in-browser C compiler (c/compiler/, served from this folder), so they
// check the whole chain: clang in WebAssembly → test harness → output comparison.
// The first compile in each test downloads and starts clang (~23 MB from localhost), so the
// tests that compile get a longer timeout.
const { test, expect } = require("@playwright/test");
const { openApp, savedState, startSession } = require("./helpers");

const C_PAGES = ["today", "practice", "ladder", "ladder/1", "concepts", "concepts/ch1", "concepts/ch6", "concepts/ch11", "exercise/cp28", "progress", "path", "topic/pointers"];

test.describe("language switch", () => {
  test("Python → C → Python keeps each language's progress separate", async ({ page }) => {
    await openApp(page, { state: { xp: 120, ladder: { passed: [1, 2], skipped: [] } } });
    await expect(page.locator(".brand-name").first()).toHaveText("Python Daily");

    await page.locator('aside [data-lang-to="c"]').click();
    await expect(page).toHaveURL(/\?lang=c#/);
    await expect(page).toHaveTitle(/C Daily/);
    await expect(page.locator(".brand-name").first()).toHaveText("C Daily");
    const c = await page.evaluate(() => ({ lang: PD_LANG, ladder: codingLadder.length, lessons: handbookLessons.length, topics: TOPIC_META.length, other: pdOtherLangXp() }));
    expect(c).toEqual({ lang: "c", ladder: 50, lessons: 11, topics: 11, other: 120 });
    expect(await page.evaluate(() => state.ladder.passed)).toEqual([]); // C starts fresh

    await page.locator('aside [data-lang-to="python"]').click();
    await expect(page).toHaveTitle(/Python Daily/);
    expect((await savedState(page)).ladder.passed).toEqual([1, 2]); // Python untouched
  });

  test("a new visitor gets the welcome screen, and the name carries over to C", async ({ page }) => {
    await openApp(page, { name: null });
    await expect(page.locator("#welcome-name")).toBeVisible(); // no built-in sample progress
    await page.locator("#welcome-name").fill("Asha");
    await page.locator("#welcome-start").click();
    await page.locator('aside [data-lang-to="c"]').click();
    await expect(page).toHaveTitle(/C Daily/);
    await expect(page.locator(".welcome")).toHaveCount(0); // not asked again
    await expect(page.locator("h1")).toHaveText("Hi, Asha.");
  });

  test("C questions, checks and labs are all C", async ({ page }) => {
    await openApp(page, { lang: "c" });
    const s = await page.evaluate(() => ({
      mcqs: curatedMcqBank.length,
      pythonish: [...curatedMcqBank, ...handbookQuestions].filter((q) => /\bprint\(|\bdef |\bimport /.test(q.code)).map((q) => q.id),
      labs: handbookProblems.length,
    }));
    expect(s.mcqs).toBeGreaterThanOrEqual(100);
    expect(s.pythonish).toEqual([]);
    expect(s.labs).toBeGreaterThanOrEqual(30);
  });
});

test.describe("running C", () => {
  test.setTimeout(120_000);

  test("sandbox compiles and runs a snippet", async ({ page }) => {
    await openApp(page, { lang: "c" });
    await startSession(page);
    await page.locator("#toggle-mcq-sandbox").click();
    await page.locator("#mcq-sandbox-code").fill('for (int i = 1; i <= 3; i++)\n    printf("%d\\n", i * i);');
    await page.locator("#run-mcq-sandbox").click();
    await expect(page.locator(".sandbox-output")).toHaveText("1\n4\n9", { timeout: 90_000 });
  });

  test("compile errors are shown with the line and a caret", async ({ page }) => {
    await openApp(page, { lang: "c" });
    await startSession(page);
    await page.locator("#toggle-mcq-sandbox").click();
    await page.locator("#mcq-sandbox-code").fill('int x = 5\nprintf("%d", x);');
    await page.locator("#run-mcq-sandbox").click();
    await expect(page.locator(".sandbox-output")).toContainText("expected ';'", { timeout: 90_000 });
    await expect(page.locator(".sandbox-output")).toContainText("main.c:1");
  });

  test("ladder step passes with the official solution and fails with the starter", async ({ page }) => {
    await openApp(page, { lang: "c", hash: "ladder/1" });
    const result = await page.evaluate(async () => {
      const p = codingLadder[0];
      const good = await executeC(p.solution, p);
      const bad = await executeC(p.starter, p);
      return { good: good.results.every((r) => r.pass), bad: bad.results.every((r) => r.pass) };
    });
    expect(result).toEqual({ good: true, bad: false });
  });

  test("function tests, file labs and runtime errors", async ({ page }) => {
    await openApp(page, { lang: "c" });
    const r = await page.evaluate(async () => {
      const lab = (id) => handbookProblems.find((p) => p.id === id);
      const swap = await executeC(lab("cp18").solution, lab("cp18")); // pointers, kind "function"
      const files = await executeC(lab("cp28").solution, lab("cp28")); // reads numbers.txt
      const crash = await executeC("int last_digit(int n) { volatile int z = 0; return n / z; }", codingLadder[2]);
      const loop = await executeC("int last_digit(int n) { while (1) {} return 0; }", codingLadder[2]);
      return {
        swap: swap.results.every((x) => x.pass),
        files: files.results.map((x) => x.pass),
        crash: crash.results[0].error || "",
        loop: loop.error || "",
      };
    });
    expect(r.swap).toBe(true);
    expect(r.files).toEqual([true, true, true]);
    expect(r.crash).toContain("division by zero");
    expect(r.loop).toContain("too long");
  });
});

test.describe("C layout", () => {
  test("no JavaScript errors on any C page @mobile", async ({ page }) => {
    const errors = await openApp(page, { lang: "c" });
    for (const hash of C_PAGES) {
      await page.goto(`/index.html?lang=c#${hash}`);
      await page.waitForTimeout(300);
    }
    expect(errors).toEqual([]);
  });

  test("phone: language switch is reachable and nothing scrolls sideways @mobile", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone-only check");
    await openApp(page, { lang: "c" });
    await expect(page.locator('.header-tools [data-lang-to="python"]')).toBeVisible();
    for (const hash of ["today", "ladder/1", "concepts/ch2", "exercise/cp21"]) {
      await page.goto(`/index.html?lang=c#${hash}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
});
