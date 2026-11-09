// Python Daily: browser tests.
// Each test starts from an empty browser profile, so tests never affect each other.
// Run: npm test   (from this tests/ folder)
const { test, expect } = require("@playwright/test");
const { openApp, savedState, startSession, currentQuestion } = require("./helpers");

// Pages a user can reach; used for the "no errors anywhere" sweep.
const PAGES = ["today", "practice", "ladder", "ladder/1", "concepts", "concepts/ch3", "progress", "path", "topic/strings"];

test.describe("first visit and saved data", () => {
  test("welcome screen asks for a name and remembers it", async ({ page }) => {
    await openApp(page, { name: null });
    const start = page.locator("#welcome-start");
    await expect(start).toBeDisabled(); // can't start without a name
    await page.locator("#welcome-name").fill("  Asha   Rao ");
    await start.click();

    await expect(page.locator("h1")).toHaveText("Hi, Asha Rao.");
    await expect(page.locator("#profile-avatar")).toHaveText("AR");
    expect((await savedState(page)).profile.name).toBe("Asha Rao");

    await page.reload(); // no welcome screen the second time
    await expect(page.locator(".welcome")).toHaveCount(0);
  });

  test("progress saved by older versions loads without losing anything", async ({ page }) => {
    // Shape of a save from before names, XP and the activity heatmap existed.
    const oldSave = {
      history: [{ date: "2026-11-05", level: 0, score: 7, total: 10, qualified: true, codePassed: true, codes: 1, weak: [] }],
      masteredMcqs: ["mcq1", "mcq2"],
      ladder: { passed: [1, 2, 3], skipped: [] },
      topicStats: {},
    };
    await openApp(page, { state: oldSave });
    const s = await savedState(page);
    expect(s.history).toHaveLength(1);
    expect(s.ladder.passed).toEqual([1, 2, 3]);
    expect(s.masteredMcqs).toEqual(["mcq1", "mcq2"]);
    expect(s.activity["2026-11-05"]).toBe(11); // 10 questions + 1 coding challenge
    expect(s.xp).toBeGreaterThan(0); // backfilled from mastered questions and ladder
  });
});

test.describe("daily practice", () => {
  test("questions go Easy → Medium → Hard and the header matches each badge", async ({ page }) => {
    await openApp(page);
    const levels = await startSession(page);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));

    for (let i = 0; i < levels.length; i++) {
      const header = (await page.locator(".panel .eyebrow").first().innerText()).split(" ")[0];
      const badge = await page.locator(".quiz-top .diff-badge").innerText();
      expect(header.toLowerCase()).toBe(badge.toLowerCase());
      await page.locator('[data-option="0"]').click();
      await page.locator("#check").click();
      if (i < levels.length - 1) await page.locator("#next").click();
    }
  });

  test("one click on Check answer is enough", async ({ page }) => {
    await openApp(page);
    await startSession(page);
    await page.locator('[data-option="1"]').click();
    await page.locator("#check").click(); // single click
    await expect(page.locator(".feedback")).toBeVisible();
    await expect(page.locator("#next")).toBeVisible();
  });

  test("keyboard shortcuts: letter to pick, Enter to check and continue, H for hint", async ({ page }) => {
    await openApp(page);
    await startSession(page);
    if (await page.locator("#quiz-hint").count()) {
      await page.keyboard.press("h");
      await expect(page.locator(".hint-box")).toBeVisible();
    }
    await page.keyboard.press("b");
    await expect(page.locator('[data-option="1"]')).toHaveClass(/selected/);
    await page.keyboard.press("Enter");
    await expect(page.locator(".feedback")).toBeVisible();
    await page.keyboard.press("Enter"); // focus is on Continue
    await expect(page.locator("#check")).toBeVisible();
    expect(await page.evaluate(() => state.session.answers.length)).toBe(1);
  });

  test("right answer: check mark, XP and activity; other options dimmed", async ({ page }) => {
    await openApp(page);
    await startSession(page);
    const q = await currentQuestion(page);
    const idx = q.options.indexOf(q.answer);
    await page.locator(`[data-option="${idx}"]`).click();
    await page.locator("#check").click();

    await expect(page.locator(".option.correct .opt-mark")).toBeVisible();
    await expect(page.locator(".option.dim")).toHaveCount(q.options.length - 1);
    const s = await savedState(page);
    expect(s.xp).toBeGreaterThan(0);
    expect(Object.values(s.activity)).toContain(1);
  });

  test("Predict first: exact prediction counts as right, anything else as wrong", async ({ page }) => {
    await openApp(page, { prefs: { predictFirst: true } });
    await page.locator("#start").click();
    await expect(page.locator(".predict-panel")).toBeVisible();
    await expect(page.locator(".options")).toBeHidden();

    const q1 = await currentQuestion(page);
    await page.locator("#predict-input").fill(`  ${q1.answer}\n`); // surrounding whitespace is ignored
    await page.locator("[data-predict-submit]").click();
    await expect(page.locator(".predict-result.ok")).toBeVisible();
    expect(await page.evaluate(() => state.session.answers.at(-1).correct)).toBe(true);

    await page.locator("#next").click();
    await page.locator("#predict-input").fill("definitely not the output");
    await page.locator("[data-predict-submit]").click();
    await expect(page.locator(".predict-result.miss")).toBeVisible();
    await expect(page.locator(".option.correct")).toHaveCount(1); // the right answer is shown
    expect(await page.evaluate(() => state.session.answers.at(-1).correct)).toBe(false);
  });

  test("finishing a session shows the results screen and a share image", async ({ page }) => {
    await openApp(page);
    await startSession(page);
    // Answer everything correctly and mark the coding part done, then let the app finish.
    await page.evaluate(() => {
      const s = state.session;
      while (s.answers.length < s.questions.length) {
        const q = s.questions[s.answers.length];
        s.answers.push({ choice: q.answer, correct: true, topic: q.topic });
      }
      Object.assign(s, { feedback: false, phase: "code", qualified: true, doneChallenges: [...s.challengeIds] });
      save();
      render();
    });
    await expect(page.locator(".result-screen")).toBeVisible();
    await page.locator("#pd-share").click();
    await expect(page.locator(".share-img")).toBeVisible();
  });
});

test.describe("running Python", () => {
  test("sandbox prints multi-line output (regression: unterminated string literal)", async ({ page }) => {
    await openApp(page);
    await startSession(page);
    await page.locator("#toggle-mcq-sandbox").click();
    await page.locator("#mcq-sandbox-code").fill('print("a\\nb")\nprint([1, 2])');
    await page.locator("#run-mcq-sandbox").click();
    await expect(page.locator(".sandbox-output")).toHaveText("a\nb\n[1, 2]", { timeout: 20_000 });
  });

  test("sandbox shows Python errors with the output printed before them", async ({ page }) => {
    await openApp(page);
    await startSession(page);
    await page.locator("#toggle-mcq-sandbox").click();
    await page.locator("#mcq-sandbox-code").fill('print("before")\nprint(1 / 0)');
    await page.locator("#run-mcq-sandbox").click();
    await expect(page.locator(".sandbox-output")).toContainText("before", { timeout: 20_000 });
    await expect(page.locator(".sandbox-output")).toContainText("ZeroDivisionError");
  });

  test("a coding challenge passes all its test cases with the official solution", async ({ page }) => {
    await openApp(page);
    await startSession(page);
    await page.evaluate(() => {
      state.session.phase = "code";
      save();
      render();
    });
    const id = await page.evaluate(() => state.session.challengeIds.find((x) => !state.session.doneChallenges.includes(x)));
    const solution = await page.evaluate((i) => challenges[i].solution, id);
    await page.locator("#code").fill(solution);
    // The anti-paste rule would reject a filled-in solution; switch it off for this test.
    await page.evaluate(() => (window.checkInvalidFastOrPaste = () => null));
    await page.locator("#run").click();
    await expect.poll(() => page.evaluate((i) => state.session.passed.includes(i), id), { timeout: 20_000 }).toBe(true);
  });
});

test.describe("settings and sync", () => {
  test("theme choice cycles and survives a reload", async ({ page }) => {
    await openApp(page);
    const theme = () => page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    const cycle = page.locator("[data-theme-cycle]");
    await cycle.click();
    expect(await theme()).toBe("light");
    await cycle.click();
    expect(await theme()).toBe("dark");
    await page.reload();
    expect(await theme()).toBe("dark");
    await cycle.click();
    expect(await theme()).toBeNull(); // "system" = no attribute
  });

  test("a compressed sync link restores progress in another browser", async ({ page, browser }) => {
    await openApp(page, { name: null, state: { history: [], masteredMcqs: ["mcq1"], ladder: { passed: [1, 2], skipped: [] }, profile: { name: "Asha" } } });
    const code = await page.evaluate(() => pdCompressState(state));

    const other = await browser.newPage(); // fresh profile = "another device"
    await openApp(other, { name: null, hash: `syncz=${code}` });
    await expect.poll(() => other.evaluate(() => state.ladder.passed)).toEqual([1, 2]);
    expect(await other.evaluate(() => state.profile.name)).toBe("Asha");
    await other.close();
  });
});

test.describe("layout", () => {
  test("phone: bottom tab bar with 44px+ targets and no sideways scrolling @mobile", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone-only check");
    await openApp(page);
    await expect(page.locator(".tabbar")).toBeVisible();
    await expect(page.locator("aside")).toBeHidden();
    for (const box of await page.locator(".tabbar a").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()))) {
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    for (const hash of ["today", "progress", "path", "practice"]) {
      await page.goto(`/index.html#${hash}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });

  test("no JavaScript errors on any page @mobile", async ({ page }) => {
    const errors = await openApp(page);
    for (const hash of PAGES) {
      await page.goto(`/index.html#${hash}`);
      await page.waitForTimeout(300); // let charts, highlighting and timers run
    }
    expect(errors).toEqual([]);
  });
});
