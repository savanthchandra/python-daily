const KEY = "python-daily-v1";
const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const day = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

// 50-Question Difficulty Ratio Tiers
// Tier 0 (Easy):   40 Easy · 7 Med · 3 Hard  (Total 50)
// Tier 1 (Medium): 20 Easy · 20 Med · 10 Hard (Total 50)
// Tier 2 (Hard):   10 Easy · 18 Med · 22 Hard (Total 50)
// Tier 3 (Expert):  5 Easy · 15 Med · 30 Hard (Total 50)
const DIFFICULTY_TIERS = [
  {
    id: 0,
    name: "Easy · Foundation",
    short: "Easy",
    mcqsPerDay: 10,
    codesPerDay: 1,
    quota: { 0: 40, 1: 7, 2: 3 },
    desc: "40 Easy · 7 Medium · 3 Hard per 50 questions (80% / 14% / 6%)",
  },
  {
    id: 1,
    name: "Medium · Builder",
    short: "Medium",
    mcqsPerDay: 7,
    codesPerDay: 2,
    quota: { 0: 20, 1: 20, 2: 10 },
    desc: "20 Easy · 20 Medium · 10 Hard per 50 questions (40% / 40% / 20%)",
  },
  {
    id: 2,
    name: "Hard · Problem Solver",
    short: "Hard",
    mcqsPerDay: 5,
    codesPerDay: 3,
    quota: { 0: 10, 1: 18, 2: 22 },
    desc: "10 Easy · 18 Medium · 22 Hard per 50 questions (20% / 36% / 44%)",
  },
  {
    id: 3,
    name: "Expert · Master",
    short: "Expert",
    mcqsPerDay: 5,
    codesPerDay: 3,
    quota: { 0: 5, 1: 15, 2: 30 },
    desc: "5 Easy · 15 Medium · 30 Hard per 50 questions (10% / 30% / 60%)",
  },
];

const levels = DIFFICULTY_TIERS.map((t) => t.name);
const diffLabels = ["Easy", "Medium", "Hard"];

const BACKUP_KEY = "python-daily-backup";

// Robust state migration across website updates
function migrateState(loaded) {
  const s = loaded && typeof loaded === "object" ? loaded : {};
  s.history = Array.isArray(s.history) ? s.history : [];
  s.session = s.session && typeof s.session === "object" ? s.session : null;
  s.masteredMcqs = Array.isArray(s.masteredMcqs) ? [...new Set(s.masteredMcqs)] : [];
  s.masteredCodes = Array.isArray(s.masteredCodes) ? [...new Set(s.masteredCodes)] : [];
  s.hintUsedQuestions = Array.isArray(s.hintUsedQuestions) ? [...new Set(s.hintUsedQuestions)] : [];
  s.hintUsedCodes = Array.isArray(s.hintUsedCodes) ? [...new Set(s.hintUsedCodes)] : [];

  // Questions with hints used must repeat in future sessions -> remove from mastered arrays
  if (s.hintUsedQuestions.length > 0) {
    const hintSet = new Set(s.hintUsedQuestions);
    s.masteredMcqs = s.masteredMcqs.filter((id) => !hintSet.has(id));
  }
  if (s.hintUsedCodes.length > 0) {
    const hintSet = new Set(s.hintUsedCodes);
    s.masteredCodes = s.masteredCodes.filter((id) => !hintSet.has(id));
  }
  s.difficultyTier =
    typeof s.difficultyTier === "number"
      ? Math.max(0, Math.min(3, s.difficultyTier))
      : 0;
  s.cycleCounts =
    s.cycleCounts && typeof s.cycleCounts === "object"
      ? s.cycleCounts
      : { 0: 0, 1: 0, 2: 0 };
  s.topicStats = s.topicStats && typeof s.topicStats === "object" ? s.topicStats : {};
  s.topicDrill = s.topicDrill && typeof s.topicDrill === "object" ? s.topicDrill : null;
  s.lastRoute = typeof s.lastRoute === "string" ? s.lastRoute : "";
  s.updatedAt = typeof s.updatedAt === "number" ? s.updatedAt : Date.now();

  s.handbook = s.handbook && typeof s.handbook === "object" ? s.handbook : {};
  s.handbook.reviewed = Array.isArray(s.handbook.reviewed) ? s.handbook.reviewed : [];
  s.handbook.checks = s.handbook.checks && typeof s.handbook.checks === "object" ? s.handbook.checks : {};
  s.handbook.drafts = s.handbook.drafts && typeof s.handbook.drafts === "object" ? s.handbook.drafts : {};
  s.handbook.passed = Array.isArray(s.handbook.passed) ? s.handbook.passed : [];
  s.handbook.skipped = Array.isArray(s.handbook.skipped) ? s.handbook.skipped : [];

  s.ladder = s.ladder && typeof s.ladder === "object" ? s.ladder : {};
  s.ladder.passed = Array.isArray(s.ladder.passed) ? s.ladder.passed : [];
  s.ladder.skipped = Array.isArray(s.ladder.skipped) ? s.ladder.skipped : [];
  // Strict progression: only genuinely passed challenges count toward unlock & completion
  s.ladder.completed = [
    ...new Set(s.ladder.passed || []),
  ];
  s.ladder.drafts = s.ladder.drafts && typeof s.ladder.drafts === "object" ? s.ladder.drafts : {};
  s.ladder.hints = s.ladder.hints && typeof s.ladder.hints === "object" ? s.ladder.hints : {};
  s.ladder.filter = typeof s.ladder.filter === "string" ? s.ladder.filter : "all";

  if (s.session) {
    s.session.skipped = Array.isArray(s.session.skipped) ? s.session.skipped : [];
    s.session.passed = Array.isArray(s.session.passed) ? s.session.passed : [];
    s.session.doneChallenges = [
      ...new Set([
        ...(Array.isArray(s.session.doneChallenges) ? s.session.doneChallenges : []),
        ...s.session.passed,
      ]),
    ];
    s.session.codeHints =
      s.session.codeHints && typeof s.session.codeHints === "object"
        ? s.session.codeHints
        : {};
    s.session.drafts =
      s.session.drafts && typeof s.session.drafts === "object"
        ? s.session.drafts
        : {};
  }
  return s;
}

function loadState() {
  let loaded = null;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) loaded = JSON.parse(raw);
  } catch (e) {}

  if (!loaded) {
    try {
      const rawBackup = localStorage.getItem(BACKUP_KEY);
      if (rawBackup) loaded = JSON.parse(rawBackup);
    } catch (e) {}
  }

  return migrateState(loaded);
}

let state = loadState();

function stateToBase64(obj) {
  const text = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64ToState(b64) {
  const normalized = b64.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const text = new TextDecoder().decode(bytes);
  return JSON.parse(text);
}

function checkUrlSyncImport() {
  const hash = location.hash;
  const match = hash.match(/^#(?:sync|import)=([A-Za-z0-9_-]+)/);
  if (!match) return false;
  try {
    const importedData = base64ToState(match[1]);
    if (
      importedData &&
      (Array.isArray(importedData.history) ||
        Array.isArray(importedData.masteredMcqs) ||
        importedData.ladder)
    ) {
      state = migrateState(importedData);
      save();
      const targetRoute = state.lastRoute || "#today";
      history.replaceState(
        null,
        document.title,
        window.location.pathname + window.location.search + targetRoute,
      );
      toast("🎉 Progress restored successfully from sync link!");
      return true;
    }
  } catch (err) {
    console.error("Failed to parse sync payload:", err);
  }
  return false;
}

let selected = null,
  busy = false,
  lastTestOutput = {},
  ladderBusy = false,
  ladderTestOutput = {},
  mcqSandboxOpen = {},
  mcqSandboxDraft = {},
  mcqSandboxOutput = {},
  mcqSandboxBusy = false,
  qbankFilter = {
    source: "all",
    level: "all",
    status: "all",
    search: "",
    limit: 18,
  };

function getSourceCategory(src) {
  const s = String(src || "");
  if (s.includes("LeetCode")) return "leetcode";
  if (s.includes("Python 3 Docs") || s.includes("Standard Library")) return "pydocs";
  if (s.includes("CPython") || s.includes("Gotcha")) return "gotcha";
  return "handbook";
}

function getSourceBadgeHtml(src) {
  const label = src || "Python 3 Core Reference";
  const cat = getSourceCategory(label);
  const icon =
    cat === "leetcode"
      ? "⚡"
      : cat === "pydocs"
        ? "🐍"
        : cat === "gotcha"
          ? "🧠"
          : "📖";
  return `<span class="source-badge ${cat}" title="Verified Question Source">${icon} ${escapeHtml(label)}</span>`;
}

function renderMcqSandbox(q) {
  if (!q) return "";
  const isOpen = Boolean(mcqSandboxOpen[q.id]);
  const draft = mcqSandboxDraft[q.id] ?? q.code;
  const out = mcqSandboxOutput[q.id];

  return `<div style="margin-top:12px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <button type="button" class="sandbox-toggle-btn" id="toggle-mcq-sandbox" data-qid="${escapeHtml(q.id)}">
        ${isOpen ? "▾ Hide Live Python Sandbox" : "⚡ Try & Tweak Snippet in Live Python"}
      </button>
      <button type="button" class="copy-snippet-btn" id="copy-mcq-snippet" data-qid="${escapeHtml(q.id)}">
        📋 Copy Snippet
      </button>
    </div>
    ${
      isOpen
        ? `<div class="sandbox-box">
            <div class="sandbox-head">
              <strong>⚡ INTERACTIVE PYTHON 3 SANDBOX · EDIT &amp; RUN</strong>
              <div style="display:flex;gap:8px;align-items:center">
                <button type="button" class="secondary" id="reset-mcq-sandbox" data-qid="${escapeHtml(q.id)}" style="padding:4px 10px;font-size:11px;background:#23382c;color:#d6ebd0;border-color:#385745">↺ Reset</button>
                <button type="button" class="primary" id="run-mcq-sandbox" data-qid="${escapeHtml(q.id)}" style="padding:5px 12px;font-size:11.5px" ${mcqSandboxBusy ? "disabled" : ""}>
                  ${mcqSandboxBusy ? "Running…" : "▷ Run Output (⌘↵)"}
                </button>
              </div>
            </div>
            <textarea id="mcq-sandbox-code" class="sandbox-editor" data-qid="${escapeHtml(q.id)}" spellcheck="false">${escapeHtml(draft)}</textarea>
            <div class="sandbox-output">${escapeHtml(
              mcqSandboxBusy
                ? "Running Python 3 in browser…"
                : out !== undefined
                  ? out
                  : "Click '▷ Run Output' (or press Cmd/Ctrl+Enter) to execute this snippet and experiment with values!",
            )}</div>
          </div>`
        : ""
    }
  </div>`;
}

// Anti-copy-paste & 3-second speed check tracker for all coding questions
const codeTimingTracker = {};

function ensureCodeTimer(key, currentCode) {
  if (!codeTimingTracker[key]) {
    codeTimingTracker[key] = {
      openedAt: Date.now(),
      firstTypedAt: null,
      pasted: false,
      lastLen: (currentCode || "").length,
    };
  }
  return codeTimingTracker[key];
}

function recordCodeEdit(key, newCode, isPaste = false) {
  const t = ensureCodeTimer(key, newCode);
  if (!t.firstTypedAt) {
    t.firstTypedAt = Date.now();
  }
  const delta = (newCode || "").length - (t.lastLen || 0);
  if (isPaste || delta > 25) {
    t.pasted = true;
  }
  t.lastLen = (newCode || "").length;
}

function checkInvalidFastOrPaste(key, isSkipped = false) {
  if (isSkipped) return null;
  const now = Date.now();
  const t = codeTimingTracker[key];
  const sinceOpen = t ? now - t.openedAt : 0;
  const sinceType = t && t.firstTypedAt ? now - t.firstTypedAt : 0;

  if (!t || sinceOpen <= 3000 || sinceType <= 3000 || t.pasted) {
    // Reset timer so user must genuinely type the code over >3 seconds
    codeTimingTracker[key] = {
      openedAt: Date.now(),
      firstTypedAt: null,
      pasted: false,
      lastLen: 0,
    };
    return "✗ Invalid because it got copy-pasted. Please type out the code yourself!";
  }
  return null;
}

function save() {
  try {
    state.updatedAt = Date.now();
    const serialized = JSON.stringify(state);
    localStorage.setItem(KEY, serialized);
    localStorage.setItem(BACKUP_KEY, serialized);
  } catch (e) {
    toast("Storage is unavailable. Export your progress before leaving.");
  }
}

function toast(message) {
  const t = document.querySelector("#toast");
  if (!t) return;
  t.textContent = message;
  t.style.display = "block";
  setTimeout(() => (t.style.display = "none"), 4500);
}

// Compute current difficulty tier (0..3) from either 50-question threshold milestones or qualifying sessions
function level() {
  const bySessions = Math.floor(
    state.history.filter((x) => x.qualified && x.codePassed).length / 3,
  );
  const byMastered = Math.floor((state.masteredMcqs || []).length / 50);
  const computed = Math.min(
    DIFFICULTY_TIERS.length - 1,
    Math.max(state.difficultyTier || 0, bySessions, byMastered),
  );
  if (computed > (state.difficultyTier || 0)) {
    state.difficultyTier = computed;
    state.cycleCounts = { 0: 0, 1: 0, 2: 0 };
    save();
  }
  return computed;
}

function shuffle(a) {
  const copy = [...a];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Record a question attempt in topicStats and manage Weak -> Became Good (Mastered) transitions
function recordTopicAttempt(rawTopic, isCorrect, chapter) {
  const topic = normalizeTopic(rawTopic, chapter);
  state.topicStats[topic] ??= {
    correct: 0,
    total: 0,
    weak: false,
    mastered: false,
    recoveryCorrect: 0,
  };
  const st = state.topicStats[topic];
  st.total += 1;
  if (isCorrect) {
    st.correct += 1;
    if (st.weak) {
      st.recoveryCorrect = (st.recoveryCorrect || 0) + 1;
      if (st.recoveryCorrect >= 3) {
        st.weak = false;
        st.mastered = true;
        toast(`🎉 You became good at "${topic}"! Topic marked as Mastered.`);
      }
    } else if (st.correct >= 4 && st.correct / st.total >= 0.75) {
      st.mastered = true;
    }
  } else {
    // Missed question -> flag topic as weak so user can explore & recover it
    st.weak = true;
    st.mastered = false;
    st.recoveryCorrect = 0;
  }
}

// 4-Color Performance Spectrum based on performance level:
// Red (<40%), Orange (40-64%), Yellow (65-79%), Green (80-100% or Mastered), Grey (Unseen)
function getPerformanceTier(st) {
  if (!st || !st.total) {
    return {
      tier: "grey",
      colorClass: "perf-grey",
      barClass: "perf-grey",
      label: "○ Not tested yet",
      pct: null,
    };
  }

  const pct = Math.round((st.correct / st.total) * 100);

  if (st.mastered || pct >= 80) {
    return {
      tier: "green",
      colorClass: "perf-green",
      barClass: "perf-green",
      label: st.mastered ? `✓ Mastered (${pct}%)` : `✓ Strong (${pct}%)`,
      pct,
    };
  }

  if (pct >= 65) {
    return {
      tier: "yellow",
      colorClass: "perf-yellow",
      barClass: "perf-yellow",
      label: st.weak
        ? `↗ In Progress (${st.recoveryCorrect || 0}/3 recovery · ${pct}%)`
        : `↗ In Progress (${pct}%)`,
      pct,
    };
  }

  if (pct >= 40) {
    return {
      tier: "orange",
      colorClass: "perf-orange",
      barClass: "perf-orange",
      label: st.weak
        ? `⚠ Weak (${st.recoveryCorrect || 0}/3 recovery · ${pct}%)`
        : `⚠ Needs Work (${pct}%)`,
      pct,
    };
  }

  // < 40% (e.g. 0% - 39%)
  return {
    tier: "red",
    colorClass: "perf-red",
    barClass: "perf-red",
    label: st.weak
      ? `⚠ Critical (${st.recoveryCorrect || 0}/3 recovery · ${pct}%)`
      : `⚠ Critical (${pct}%)`,
    pct,
  };
}

function getRecoveryBarClass(rec) {
  if (rec >= 3) return "perf-green";
  if (rec === 2) return "perf-yellow";
  if (rec === 1) return "perf-orange";
  return "perf-red";
}

// Record a correctly answered MCQ so it is NEVER repeated, and advance the 50-question ratio cycle
function recordMasteredMcq(q) {
  if (!q || !q.id) return;
  // If hint was used on this question, do NOT master it — let it repeat!
  if ((state.hintUsedQuestions || []).includes(q.id)) return;
  if (!state.masteredMcqs.includes(q.id)) {
    state.masteredMcqs.push(q.id);
    const diff = q.level ?? 0;
    state.cycleCounts ??= { 0: 0, 1: 0, 2: 0 };
    state.cycleCounts[diff] = (state.cycleCounts[diff] || 0) + 1;
    const cycleTotal =
      (state.cycleCounts[0] || 0) +
      (state.cycleCounts[1] || 0) +
      (state.cycleCounts[2] || 0);
    if (cycleTotal >= 50) {
      if ((state.difficultyTier || 0) < DIFFICULTY_TIERS.length - 1) {
        state.difficultyTier = (state.difficultyTier || 0) + 1;
        toast(
          `🚀 50-Question Threshold Reached! Difficulty upgraded to ${DIFFICULTY_TIERS[state.difficultyTier].name}.`,
        );
      } else {
        toast("🏆 Completed another 50-Question Mastery Cycle!");
      }
      state.cycleCounts = { 0: 0, 1: 0, 2: 0 };
    }
  }
}

// Build unified pool of all static + handbook MCQs
function getAllMcqs() {
  const hbNormalized = (typeof handbookQuestions !== "undefined" ? handbookQuestions : []).map(
    (q) => ({
      ...q,
      level: q.level ?? 0,
      topic: normalizeTopic(q.topic, q.chapter),
      source:
        q.source ||
        `Python Handbook · Ch ${String(q.chapter || 1).padStart(2, "0")}`,
    }),
  );
  return [...curatedMcqBank, ...hbNormalized];
}

// Select non-repeating daily MCQs respecting the current 50-question Easy:Med:Hard ratio
// and prioritizing weak topics!
function dailyQuestions(tierIdx) {
  const tier = DIFFICULTY_TIERS[tierIdx] || DIFFICULTY_TIERS[0];
  const count = tier.mcqsPerDay;
  const mastered = new Set(state.masteredMcqs || []);
  const allPool = getAllMcqs().filter((q) => !mastered.has(q.id));

  // Weak topics get priority within each difficulty bucket
  const weakTopics = new Set(
    Object.entries(state.topicStats || {})
      .filter(([, st]) => st.weak)
      .map(([name]) => name),
  );

  // Compute remaining quota in the current 50-question cycle (e.g. 40 Easy, 7 Med, 3 Hard)
  const c0 = state.cycleCounts?.[0] || 0;
  const c1 = state.cycleCounts?.[1] || 0;
  const c2 = state.cycleCounts?.[2] || 0;
  const rem0 = Math.max(0, tier.quota[0] - c0);
  const rem1 = Math.max(0, tier.quota[1] - c1);
  const rem2 = Math.max(0, tier.quota[2] - c2);
  const remTotal = rem0 + rem1 + rem2 || 50;

  // Calculate how many Easy, Medium, Hard to include in today's session
  let wantEasy = Math.round((count * (rem0 || tier.quota[0])) / remTotal);
  let wantHard = Math.max(
    tier.quota[2] > 0 && count >= 5 ? 1 : 0,
    Math.round((count * (rem2 || tier.quota[2])) / remTotal),
  );
  let wantMed = Math.max(
    tier.quota[1] > 0 && count >= 5 ? 1 : 0,
    count - wantEasy - wantHard,
  );
  while (wantEasy + wantMed + wantHard > count) {
    if (wantEasy >= wantMed && wantEasy > 0) wantEasy--;
    else if (wantMed > 0) wantMed--;
    else wantHard--;
  }
  while (wantEasy + wantMed + wantHard < count) {
    wantEasy++;
  }

  const repeatQuestions = new Set(state.hintUsedQuestions || []);
  const pickByLevel = (lvl, needed, excludeIds) => {
    const candidates = shuffle(
      allPool.filter((q) => q.level === lvl && !excludeIds.has(q.id)),
    ).sort((a, b) => {
      // Prioritize questions where hint was previously used (repeat challenges), then weak topics
      const scoreA = (repeatQuestions.has(a.id) ? 3 : 0) + (weakTopics.has(a.topic) ? 1 : 0);
      const scoreB = (repeatQuestions.has(b.id) ? 3 : 0) + (weakTopics.has(b.topic) ? 1 : 0);
      return scoreB - scoreA;
    });
    const chosen = candidates.slice(0, needed);
    chosen.forEach((q) => excludeIds.add(q.id));
    while (chosen.length < needed) {
      const seed = mastered.size + excludeIds.size + chosen.length + 1;
      const dyn = generateParameterizedMcq(lvl, [...weakTopics][0], seed);
      excludeIds.add(dyn.id);
      chosen.push(dyn);
    }
    return chosen;
  };

  const usedIds = new Set();
  const selectedQuestions = [
    ...pickByLevel(0, wantEasy, usedIds),
    ...pickByLevel(1, wantMed, usedIds),
    ...pickByLevel(2, wantHard, usedIds),
  ];

  return shuffle(selectedQuestions).map((q) => ({
    ...q,
    options: shuffle([...q.options]),
  }));
}

const challenges = [
  {
    id: "core1",
    level: 0,
    title: "Add only the even numbers",
    topic: "Loops & Iteration",
    desc: "Write sum_even(numbers). Return the sum of the even integers in a list. An empty list should return 0.",
    name: "sum_even",
    params: "numbers",
    tests: [
      [[[1, 2, 3, 4]], 6],
      [[[]], 0],
      [[[-4, 3, 6]], 2],
      [[[1, 3]], 0],
    ],
    hints: [
      "An integer n is even if n % 2 == 0.",
      "Loop through numbers and add n to a running total when n % 2 == 0 (or use sum(n for n in numbers if n % 2 == 0)).",
    ],
    solution:
      "def sum_even(numbers):\n    total = 0\n    for n in numbers:\n        if n % 2 == 0:\n            total += n\n    return total\n",
    solutionWhy:
      "We check each number with n % 2 == 0 (which works for negative even numbers too) and accumulate matching values in total.",
  },
  {
    id: "core2",
    level: 0,
    title: "Count the vowels",
    topic: "Strings & Slicing",
    desc: "Write count_vowels(text). Count a, e, i, o, and u, ignoring letter case.",
    name: "count_vowels",
    params: "text",
    tests: [
      [["Python"], 1],
      [["AEIOU"], 5],
      [[""], 0],
      [["Hello world"], 3],
    ],
    hints: [
      'Convert text to lowercase first with text.lower() so you only need to check against "aeiou".',
      'Loop over each character ch in text.lower() and increment a counter whenever ch in "aeiou".',
    ],
    solution:
      'def count_vowels(text):\n    count = 0\n    for ch in text.lower():\n        if ch in "aeiou":\n            count += 1\n    return count\n',
    solutionWhy:
      'Converting text to lowercase with text.lower() handles uppercase vowels automatically, and ch in "aeiou" tests if each character is a vowel.',
  },
  {
    id: "core3",
    level: 0,
    title: "Find the largest number",
    topic: "Lists & Tuples",
    desc: "Write largest(numbers). Return the largest integer, or None for an empty list.",
    name: "largest",
    params: "numbers",
    tests: [
      [[[3, 1, 9]], 9],
      [[[-7, -2, -9]], -2],
      [[[]], null],
      [[[4]], 4],
    ],
    hints: [
      "First handle the edge case: if not numbers: return None.",
      "Initialize best = numbers[0] (not 0, because all numbers might be negative!) and update best whenever n > best, or use max(numbers).",
    ],
    solution:
      "def largest(numbers):\n    if not numbers:\n        return None\n    best = numbers[0]\n    for n in numbers:\n        if n > best:\n            best = n\n    return best\n",
    solutionWhy:
      "Checking if not numbers handles the empty list first. Starting best at numbers[0] ensures negative-only lists like [-7, -2, -9] work properly.",
  },
  {
    id: "core4",
    level: 1,
    title: "Keep the first occurrence",
    topic: "Lists & Tuples",
    desc: "Write unique_ordered(values). Remove repeated integers while preserving their original order.",
    name: "unique_ordered",
    params: "values",
    tests: [
      [[[3, 1, 3, 2, 1]], [3, 1, 2]],
      [[[]], []],
      [[[2, 2, 2]], [2]],
      [[[-1, 0, -1]], [-1, 0]],
    ],
    hints: [
      "Keep a result list [] for order and a seen = set() for fast lookup.",
      "For each item in values, if item not in seen, append item to result and add item to seen.",
    ],
    solution:
      "def unique_ordered(values):\n    result = []\n    seen = set()\n    for item in values:\n        if item not in seen:\n            seen.add(item)\n            result.append(item)\n    return result\n",
    solutionWhy:
      "A set tracks which values have already appeared in O(1) time while the list preserves the exact first-seen order.",
  },
  {
    id: "core5",
    level: 1,
    title: "Build a word counter",
    topic: "Dictionaries & Sets",
    desc: "Write word_counts(text). Split on whitespace, ignore case, and return a dictionary of word frequencies. Keep punctuation as part of the word.",
    name: "word_counts",
    params: "text",
    tests: [
      [["Hi hi Python"], { hi: 2, python: 1 }],
      [[""], {}],
      [["one\ntwo one"], { one: 2, two: 1 }],
      [["a! A!"], { "a!": 2 }],
    ],
    hints: [
      "Use text.lower().split() with no arguments—it automatically splits on any whitespace (spaces, newlines) and returns [] for an empty string.",
      "For each word in text.lower().split(), update counts[word] = counts.get(word, 0) + 1.",
    ],
    solution:
      "def word_counts(text):\n    counts = {}\n    for word in text.lower().split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts\n",
    solutionWhy:
      "text.lower().split() normalizes case and splits on any run of whitespace; counts.get(word, 0) + 1 increments each word's count.",
  },
  {
    id: "core6",
    level: 1,
    title: "Find the second distinct largest",
    topic: "Dictionaries & Sets",
    desc: "Write second_largest(numbers). Return the second-largest distinct integer. Return None if fewer than two distinct values exist.",
    name: "second_largest",
    params: "numbers",
    tests: [
      [[[4, 4, 2, 1]], 2],
      [[[5, 5]], null],
      [[[]], null],
      [[[-1, -4, -2]], -2],
    ],
    hints: [
      "Convert numbers to a set first (unique = set(numbers)) to remove duplicates.",
      "If len(unique) < 2, return None. Otherwise sort unique in ascending order (sorted(unique)) and return index -2!",
    ],
    solution:
      "def second_largest(numbers):\n    unique = sorted(set(numbers))\n    if len(unique) < 2:\n        return None\n    return unique[-2]\n",
    solutionWhy:
      "set(numbers) removes duplicate values, and sorted(...) orders them from smallest to largest so unique[-2] is the second-largest distinct value.",
  },
  {
    id: "core7",
    level: 2,
    title: "Find a target pair",
    topic: "Dictionaries & Sets",
    desc: "Write pair_indices(numbers, target). Return [i, j] where i < j and the values sum to target. Each test has at most one solution. Return [] if none exists.",
    name: "pair_indices",
    params: "numbers, target",
    tests: [
      [
        [[2, 7, 11], 9],
        [0, 1],
      ],
      [
        [[3, 3], 6],
        [0, 1],
      ],
      [[[1, 2], 8], []],
      [[[], 0], []],
    ],
    hints: [
      "As you iterate with for i, num in enumerate(numbers), compute the needed partner: needed = target - num.",
      "Store previously seen numbers in a dictionary seen[num] = i. If needed in seen, return [seen[needed], i].",
    ],
    solution:
      "def pair_indices(numbers, target):\n    seen = {}\n    for i, num in enumerate(numbers):\n        needed = target - num\n        if needed in seen:\n            return [seen[needed], i]\n        seen[num] = i\n    return []\n",
    solutionWhy:
      "A dictionary maps each seen number to its index, allowing us to check in O(1) time whether target - num was already seen at an earlier index.",
  },
  {
    id: "core8",
    level: 2,
    title: "Longest unique substring",
    topic: "Strings & Slicing",
    desc: "Write longest_unique(text). Return the length of the longest contiguous substring with no repeated characters. Comparison is case-sensitive.",
    name: "longest_unique",
    params: "text",
    tests: [
      [["abcabcbb"], 3],
      [["bbbbb"], 1],
      [[""], 0],
      [["pwwkew"], 3],
      [["Aa"], 2],
    ],
    hints: [
      "Maintain a sliding window starting at index start = 0 and a dictionary last_seen = {} mapping each character to its most recent index.",
      "For each index i, ch in enumerate(text): if ch in last_seen and last_seen[ch] >= start, move start = last_seen[ch] + 1. Update best = max(best, i - start + 1).",
    ],
    solution:
      "def longest_unique(text):\n    last_seen = {}\n    start = 0\n    best = 0\n    for i, ch in enumerate(text):\n        if ch in last_seen and last_seen[ch] >= start:\n            start = last_seen[ch] + 1\n        last_seen[ch] = i\n        best = max(best, i - start + 1)\n    return best\n",
    solutionWhy:
      "A sliding window [start..i] advances start past the previous index of ch whenever a duplicate character appears inside the current window.",
  },
  {
    id: "core9",
    level: 2,
    title: "Group matching words",
    topic: "Dictionaries & Sets",
    desc: "Write anagram_groups(words). Group words that contain the same letters, ignoring case. Preserve original spelling and input order within groups. Return groups in order of their first appearance.",
    name: "anagram_groups",
    params: "words",
    tests: [
      [[["eat", "Tea", "tan", "ate"]], [["eat", "Tea", "ate"], ["tan"]]],
      [[[]], []],
      [[["a", "b", "A"]], [["a", "A"], ["b"]]],
      [[["", ""]], [["", ""]]],
    ],
    hints: [
      'Two words are case-insensitive anagrams if "".join(sorted(word.lower())) produces the exact same canonical key!',
      'Use a dictionary groups = {}. For each word, compute key = "".join(sorted(word.lower())), append word to groups.setdefault(key, []), and finally return list(groups.values()).',
    ],
    solution:
      'def anagram_groups(words):\n    groups = {}\n    for word in words:\n        key = "".join(sorted(word.lower()))\n        if key not in groups:\n            groups[key] = []\n        groups[key].append(word)\n    return list(groups.values())\n',
    solutionWhy:
      "Sorting the lowercase letters of each word gives an identical key for anagrams, and Python dictionaries preserve the first-seen order of each group.",
  },
];
challenges.push(...handbookProblems);

function eligibleChapter(chapter) {
  return chapter <= 8 || state.handbook.reviewed.includes(chapter);
}

function dailyChallenges(l) {
  const tier = DIFFICULTY_TIERS[l] || DIFFICULTY_TIERS[0];
  const masteredSet = new Set(state.masteredCodes || []);
  const maxLvl = Math.min(2, l);
  let pool = challenges
    .map((challenge, id) => ({ challenge, id }))
    .filter(
      ({ challenge, id }) =>
        !masteredSet.has(challenge.id || id) &&
        (challenge.chapter
          ? challenge.level <= maxLvl && eligibleChapter(challenge.chapter)
          : (challenge.level ?? Math.floor(id / 3)) <= maxLvl),
    );
  if (pool.length < tier.codesPerDay) {
    pool = challenges
      .map((challenge, id) => ({ challenge, id }))
      .filter(({ challenge, id }) =>
        challenge.chapter
          ? challenge.level <= maxLvl && eligibleChapter(challenge.chapter)
          : (challenge.level ?? Math.floor(id / 3)) <= maxLvl,
      );
  }
  const hintUsedCodes = new Set(state.hintUsedCodes || []);
  pool.sort((a, b) => {
    const aCid = a.challenge.id || a.id;
    const bCid = b.challenge.id || b.id;
    return Number(hintUsedCodes.has(bCid)) - Number(hintUsedCodes.has(aCid));
  });
  return pool
    .slice(0, tier.codesPerDay)
    .map((item) => item.id);
}

function start() {
  if (state.session && state.session.date === day()) {
    location.hash = "practice";
    render();
    return;
  }
  const l = level();
  state.session = {
    date: day(),
    level: l,
    questions: dailyQuestions(l),
    answers: [],
    hintShown: false,
    hintsUsedMap: {},
    drafts: {},
    passed: [],
    skipped: [],
    doneChallenges: [],
    codeHints: {},
    codingAttempts: 0,
    phase: "quiz",
    challengeIds: dailyChallenges(l),
  };
  lastTestOutput = {};
  save();
  location.hash = "practice";
  render();
}

function streak() {
  const dates = new Set(state.history.map((x) => x.date));
  let d = new Date(day() + "T12:00:00Z"),
    n = 0;
  if (!dates.has(day())) d.setUTCDate(d.getUTCDate() - 1);
  while (dates.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}

// Reusable 50-Question Difficulty Ratio & Threshold Widget
function renderRatioWidget(l) {
  const tier = DIFFICULTY_TIERS[l] || DIFFICULTY_TIERS[0];
  const c0 = state.cycleCounts?.[0] || 0;
  const c1 = state.cycleCounts?.[1] || 0;
  const c2 = state.cycleCounts?.[2] || 0;
  const cycleDone = c0 + c1 + c2;
  const nextTier = DIFFICULTY_TIERS[Math.min(DIFFICULTY_TIERS.length - 1, l + 1)];
  const allMcqs = getAllMcqs();

  return `<section class="ratio-card">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap">
      <div>
        <div class="eyebrow">ADAPTIVE 50-QUESTION DIFFICULTY RATIO · NO REPEATED CORRECT QUESTIONS</div>
        <h3 style="margin:6px 0 4px">Current Tier: ${tier.name}</h3>
        <p class="muted" style="margin:0">Active 50-Question Mix: <strong>${tier.quota[0]} Easy · ${tier.quota[1]} Medium · ${tier.quota[2]} Hard</strong> · Correct questions are permanently marked mastered (${state.masteredMcqs.length} / ${allMcqs.length} mastered).</p>
      </div>
      <span class="pill">${cycleDone} / 50 toward next ratio shift</span>
    </div>
    <div class="stacked-bar" title="Target 50-Question Ratio: ${tier.quota[0]} Easy / ${tier.quota[1]} Medium / ${tier.quota[2]} Hard">
      <div class="stacked-seg-easy" style="width:${(tier.quota[0] / 50) * 100}%"></div>
      <div class="stacked-seg-med" style="width:${(tier.quota[1] / 50) * 100}%"></div>
      <div class="stacked-seg-hard" style="width:${(tier.quota[2] / 50) * 100}%"></div>
    </div>
    <div class="ratio-legend">
      <div class="ratio-box">
        <span class="diff-badge diff-0">● Easy Quota</span>
        <strong>${c0} / ${tier.quota[0]} <span style="font-size:12px;font-weight:500;color:var(--muted)">in current 50</span></strong>
        <small>${Math.round((tier.quota[0] / 50) * 100)}% of cycle · Foundation</small>
      </div>
      <div class="ratio-box">
        <span class="diff-badge diff-1">● Medium Quota</span>
        <strong>${c1} / ${tier.quota[1]} <span style="font-size:12px;font-weight:500;color:var(--muted)">in current 50</span></strong>
        <small>${Math.round((tier.quota[1] / 50) * 100)}% of cycle · Builder</small>
      </div>
      <div class="ratio-box">
        <span class="diff-badge diff-2">● Hard Quota</span>
        <strong>${c2} / ${tier.quota[2]} <span style="font-size:12px;font-weight:500;color:var(--muted)">in current 50</span></strong>
        <small>${Math.round((tier.quota[2] / 50) * 100)}% of cycle · Problem Solver</small>
      </div>
    </div>
    <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--muted)">
      <span>Threshold rule: Reaching <strong>50 correct questions</strong> (or 3 qualifying sessions) shifts ratio to <strong>${nextTier.quota[0]} Easy · ${nextTier.quota[1]} Med · ${nextTier.quota[2]} Hard</strong>.</span>
      <a href="#progress" style="color:var(--green);font-weight:600">View full performance graphs →</a>
    </div>
  </section>`;
}

function dashboard() {
  const l = level(),
    tier = DIFFICULTY_TIERS[l] || DIFFICULTY_TIERS[0],
    s = state.session,
    done = state.history.find((x) => x.date === day());

  const weakEntries = Object.entries(state.topicStats || {}).filter(
    ([, st]) => st.weak,
  );
  const ladderDone = (state.ladder?.passed || []).length;
  const nextLadderStep = Math.min(50, ladderDone + 1);
  const nextLadderProb = codingLadder.find((p) => p.step === nextLadderStep);
  const hasAnyProgress =
    state.history.length > 0 ||
    state.masteredMcqs.length > 0 ||
    ladderDone > 0 ||
    Boolean(s && s.answers && s.answers.length > 0);

  const resumeHeroCardHtml = hasAnyProgress
    ? `<section class="resume-hero-card">
        <div class="resume-hero-main">
          <div class="eyebrow" style="color:var(--green)">⚡ RESUME WHERE YOU LEFT OFF</div>
          <h2 style="margin:6px 0 8px">Your Progress is Saved</h2>
          <div class="resume-badges">
            <span class="status-pill good">⌗ Ladder: #${nextLadderStep} of 50 ${ladderDone ? `(${ladderDone} passed)` : ""}</span>
            <span class="status-pill ${s && s.date === day() && s.phase !== "done" ? "weak" : "learning"}">
              ◈ Daily Round: ${done ? "Completed today ✓" : s && s.date === day() ? `In progress (${s.answers.length}/${s.questions.length} answered)` : "Ready to start"}
            </span>
            <span class="status-pill learning">✓ ${state.masteredMcqs.length} MCQs Mastered</span>
            ${weakEntries.length ? `<span class="status-pill weak">🎯 ${weakEntries.length} Weak Topics</span>` : ""}
          </div>
          <p class="muted" style="margin:10px 0 0">
            ${
              s && s.date === day() && s.phase !== "done"
                ? `You have an active session from today (${s.answers.length}/${s.questions.length} questions answered). Click below to jump straight back in!`
                : nextLadderProb
                  ? `Next up in the 50-Code Ladder: <strong>#${nextLadderStep}. ${escapeHtml(nextLadderProb.title)}</strong> (${diffLabels[nextLadderProb.level]}).`
                  : "All daily questions and ladder challenges are up to date."
            }
          </p>
        </div>
        <div class="resume-hero-action">
          ${
            s && s.date === day() && s.phase !== "done"
              ? `<a class="primary" href="#practice" style="padding:12px 20px;font-size:14px">Resume Today's Session →</a>`
              : `<a class="primary" href="#ladder/${nextLadderStep}" style="padding:12px 20px;font-size:14px">Continue Ladder #${nextLadderStep} →</a>`
          }
          <button class="secondary" id="dash-open-sync" style="padding:9px 16px;font-size:12px">🔄 Sync / Backup</button>
        </div>
      </section>`
    : `<section class="resume-hero-card" style="border-style:dashed">
        <div class="resume-hero-main">
          <div class="eyebrow">FIRST TIME ON THIS BROWSER / DOMAIN?</div>
          <h3 style="margin:6px 0 6px">Welcome to Python Daily</h3>
          <p class="muted" style="margin:0">If you already have progress from localhost, another tab, or your phone, you can restore it in 1 click!</p>
        </div>
        <div class="resume-hero-action">
          <button class="primary" id="dash-open-sync" style="padding:10px 18px">🔄 Sync / Import Existing Progress</button>
        </div>
      </section>`;

  return `<div class="heading">
    <div>
      <div class="eyebrow">YOUR DAILY DOSE OF PYTHON</div>
      <h1>Small steps. Real progress.</h1>
      <p class="sub">Welcome back, Savanth. Correctly answered questions never repeat, and your difficulty mix adapts as you grow.</p>
    </div>
    <span class="pill">↗ ${tier.name}</span>
  </div>
  <div class="stats">
    <div class="stat">
      <label>◷ Practice streak</label>
      <strong>${streak()} <span style="font-size:14px">days</span></strong>
      <small>${state.masteredMcqs.length} unique MCQs mastered</small>
    </div>
    <div class="stat">
      <label>⌗ 50-Code Ladder</label>
      <strong>${ladderDone} <span style="font-size:14px">/ 50</span></strong>
      <small><a href="#ladder" style="color:var(--green);font-weight:600">Open sequential ladder →</a></small>
    </div>
    <div class="stat">
      <label>🎯 Weak topics</label>
      <strong>${weakEntries.length}</strong>
      <small><a href="#progress" style="color:var(--green);font-weight:600">${weakEntries.length ? "Explore & practice weak topics →" : "All tested topics on track →"}</a></small>
    </div>
  </div>
  ${resumeHeroCardHtml}
  ${renderRatioWidget(l)}
  <div class="grid">
    <section class="hero">
      <div class="eyebrow">${done ? "TODAY, COMPLETED" : "TODAY’S PRACTICE"} <span style="float:right">01 / MANDATORY DAILY</span></div>
      <div class="decoration">{ py }</div>
      <h2>${done ? "Another step forward." : "Think it through.\nThen write it out."}</h2>
      <p>${done ? "Your session is saved. Come back tomorrow for your next round, or climb the 50-Code Ladder anytime." : "Unseen questions tailored to your current Easy/Medium/Hard ratio and weak topics."}</p>
      <div class="tags">
        <span>${tier.mcqsPerDay} non-repeating MCQs</span>
        <span>${tier.codesPerDay} coding challenge${tier.codesPerDay > 1 ? "s" : ""}</span>
        <span>${tier.quota[0]}E : ${tier.quota[1]}M : ${tier.quota[2]}H ratio</span>
      </div>
      <button id="start" class="primary">${done ? "View today’s results" : s && s.date === day() ? "Continue practice →" : "Start today’s practice →"}</button>
    </section>
    <section class="panel">
      <h3>50-Question Sequential Coding Ladder</h3>
      <p class="muted" style="margin-top:4px">Separate from your daily round—50 level-wise Python coding problems where genuinely passing Question #k unlocks Question #(k+1). Strict progression: no solutions or skips.</p>
      <div class="steps" style="margin-top:16px">
        <div class="step">
          <b>L1</b>
          <div>
            <strong>Easy · Questions #1–#20</strong>
            <p>${state.ladder.passed.filter((n) => n <= 20).length} / 20 passed · Core syntax, strings, lists &amp; loops</p>
          </div>
        </div>
        <div class="step">
          <b>L2</b>
          <div>
            <strong>Medium · Questions #21–#38</strong>
            <p>${state.ladder.passed.filter((n) => n >= 21 && n <= 38).length} / 18 passed · Dicts, recursion, files &amp; OOP</p>
          </div>
        </div>
        <div class="step">
          <b>L3</b>
          <div>
            <strong>Hard · Questions #39–#50</strong>
            <p>${state.ladder.passed.filter((n) => n >= 39).length} / 12 passed · Sliding window, stacks, DP &amp; matrices</p>
          </div>
        </div>
      </div>
      <a href="#ladder/${Math.min(50, ladderDone + 1)}" class="secondary" style="display:inline-block;margin-top:16px">Continue Ladder at Question #${Math.min(50, ladderDone + 1)} →</a>
    </section>
  </div>
  ${
    weakEntries.length
      ? `<div class="section-head"><h3>Weak topics needing your attention</h3><a href="#progress">View all topic bars ↗</a></div>
         <div class="weak-grid">
           ${weakEntries
             .slice(0, 4)
             .map(([tName, st]) => {
               const meta = TOPIC_META.find((m) => m.name === tName) || TOPIC_META[0];
               const perf = getPerformanceTier(st);
               const rec = st.recoveryCorrect || 0;
               const recBarClass = getRecoveryBarClass(rec);
               return `<div class="weak-card">
                 <div style="display:flex;justify-content:space-between;align-items:center">
                   <span class="status-pill ${perf.colorClass}">${perf.label}</span>
                   <span class="muted">Recovery: ${rec} / 3 correct</span>
                 </div>
                 <h4>${escapeHtml(tName)}</h4>
                 <div class="hbar-track"><div class="hbar-fill ${recBarClass}" style="width:${Math.max(8, (rec / 3) * 100)}%"></div></div>
                 <p>Answer ${3 - rec} more question${3 - rec === 1 ? "" : "s"} in this topic correctly to mark it as <strong>Good / Mastered</strong>.</p>
                 <div class="action-group" style="margin-top:4px">
                   <a class="primary" href="#topic/${meta.id}" style="padding:8px 13px;font-size:12px">🎯 Explore &amp; practice topic →</a>
                   <a class="secondary" href="#concepts/ch${meta.chapter}" style="padding:8px 13px;font-size:12px">📖 Read Ch ${meta.chapter}</a>
                 </div>
               </div>`;
             })
             .join("")}
         </div>`
      : ""
  }`;
}

function finish() {
  const s = state.session;
  if (state.history.some((x) => x.date === s.date)) return;
  state.history.push({
    date: s.date,
    level: s.level,
    score: s.answers.filter((x) => x.correct).length,
    total: s.questions.length,
    qualified: s.qualified,
    codePassed: s.qualified && s.passed.length === s.challengeIds.length,
    codes: s.passed.length,
    skippedCodes: (s.skipped || []).length,
    weak: s.answers.filter((x) => !x.correct).map((x) => x.topic),
  });
  s.phase = "done";
  level(); // Check if session count triggered a tier upgrade
  save();
  render();
}

function quiz() {
  const s = state.session;
  if (!s) {
    location.hash = "today";
    return "";
  }
  if (s.phase === "done") return result();
  if (s.phase === "code") {
    s.doneChallenges ??= [...s.passed];
    if (s.doneChallenges.length === s.challengeIds.length) {
      finish();
      return result();
    }
    return coding();
  }
  const index = s.answers.length - (s.feedback ? 1 : 0),
    q = s.questions[index],
    a = s.feedback ? s.answers.at(-1) : null,
    qDiff = q.level ?? 0;
  const isRepeatQ = (state.hintUsedQuestions || []).includes(q.id);

  return `<div class="quiz">
    <a href="#today" class="muted">← Back to workspace</a>
    <div class="quiz-top">
      <span>DAILY PRACTICE · ${escapeHtml(q.topic)}</span>
      <span style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap">
        ${(state.currentStreak || 0) >= 2 ? `<span class="streak-combo-pill">🔥 ${state.currentStreak} in a row!</span>` : ""}
        ${isRepeatQ ? `<span class="repeat-hint-disabled">↺ Repeat Question · Hint Disabled</span>` : ""}
        <span class="diff-badge diff-${qDiff}">${diffLabels[qDiff]}</span>
        <span>Question ${index + 1} of ${s.questions.length}</span>
      </span>
    </div>
    <div class="bar"><div style="width:${(index / s.questions.length) * 100}%"></div></div>
    <div class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div class="eyebrow">${isRepeatQ ? "↺ REPEAT QUESTION · INDEPENDENT ATTEMPT (HINT DISABLED)" : `${levels[s.level]} · PREDICT THE OUTPUT · 250-QUESTION BANK`}</div>
        ${getSourceBadgeHtml(q.source)}
      </div>
      <h2 style="margin-top:14px">What will this code print?</h2>
      <pre>${escapeHtml(q.code)}</pre>
      ${renderMcqSandbox(q)}
      ${
        !isRepeatQ && s.hintShown && q.hint
          ? `<div class="hint-box"><strong>💡 Hint</strong>${escapeHtml(q.hint)}</div>`
          : ""
      }
      <div class="options">${q.options
        .map(
          (o, i) =>
            `<button class="option ${a ? (o === q.answer ? "correct" : o === a.choice ? "wrong" : "") : selected === o ? "selected" : ""}" data-option="${i}" ${a ? "disabled" : ""}><b>${"ABCD"[i]}</b><span>${escapeHtml(o)}</span></button>`,
        )
        .join("")}</div>
      ${
        a
          ? `<div class="feedback">
              <div style="font-weight:700;margin-bottom:6px">
                ${
                  a.correct
                    ? a.usedHint
                      ? "✓ Correct (Hint used) — This question will repeat in a future round without hints."
                      : a.wasRepeat
                        ? "✓ Correct (Independent recall!) — Mastered and permanently retired."
                        : "✓ Correct — marked as mastered (won’t repeat)."
                    : a.wasRepeat
                      ? "↻ Missed on repeat — review the reason below and try again in future practice."
                      : "↻ Missed — added to your weak-topic review."
                }
              </div>
              <div class="feedback-reason">
                <span class="feedback-reason-title">💡 Reason &amp; Explanation</span>
                <div>${escapeHtml(q.why || "Code executes sequentially following Python operator precedence and scoping rules.")}</div>
              </div>
            </div>`
          : ""
      }
      <div class="actions">
        <div class="action-group">
          <span class="muted">${s.answers.filter((x) => x.correct).length} correct so far</span>
          ${
            !a && q.hint && !s.hintShown && !isRepeatQ
              ? `<button class="hint-btn" id="quiz-hint">💡 Hint</button>`
              : isRepeatQ && !a
                ? `<span class="repeat-hint-disabled">↺ Repeat attempt (Hint disabled)</span>`
                : ""
          }
        </div>
        <button class="primary" id="${a ? "next" : "check"}" ${!a && selected === null ? "disabled" : ""}>${a ? "Continue →" : "Check answer"}</button>
      </div>
      <div class="kbd-bar">
        <div class="kbd-group">
          <span><kbd class="kbd-key">1–4</kbd> or <kbd class="kbd-key">A–D</kbd> Select</span>
          <span><kbd class="kbd-key">Enter ↵</kbd> ${a ? "Continue" : "Check"}</span>
          ${!a && q.hint && !isRepeatQ ? `<span><kbd class="kbd-key">H</kbd> Hint</span>` : ""}
        </div>
        <span>Source: <strong>${escapeHtml(q.source || "Python 3 Core")}</strong></span>
      </div>
    </div>
  </div>`;
}

function result() {
  const s = state.session,
    r = state.history.find((x) => x.date === s.date);
  const skippedCount = r.skippedCodes || 0;
  const uniqueWeak = [...new Set(r.weak)];
  return `<div class="quiz panel">
    <div class="eyebrow">SESSION COMPLETE · ${s.date}</div>
    <h1>${r.score} / ${r.total}</h1>
    <h2>${r.codePassed ? "You put your knowledge to work." : r.qualified ? "Your quiz checkpoint is passed." : "A clearer picture of what to practise."}</h2>
    <p class="sub">${
      r.codePassed
        ? `${r.codes} coding challenge${r.codes > 1 ? "s" : ""} passed. Correctly answered MCQs have been permanently retired from future rounds.`
        : r.qualified
          ? `${r.codes} coding challenge${r.codes === 1 ? "" : "s"} passed${skippedCount ? ` · ${skippedCount} skipped (solution viewed, total correct unchanged)` : ""}.`
          : "Today’s missed topics have been flagged in your Profile so you can explore and master them."
    }</p>
    ${
      uniqueWeak.length
        ? `<div class="feedback">
            <strong>Weak topics detected today (click to explore &amp; practice):</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              ${uniqueWeak
                .map((tName) => {
                  const meta = TOPIC_META.find((m) => m.name === normalizeTopic(tName)) || TOPIC_META[0];
                  return `<a class="secondary" href="#topic/${meta.id}" style="padding:7px 12px;font-size:12px">🎯 Explore ${escapeHtml(meta.name)} →</a>`;
                })
                .join("")}
            </div>
          </div>`
        : ""
    }
    <div class="action-group">
      <a class="primary" href="#progress">See Profile, Graphs &amp; Weak Topics →</a>
      <a class="secondary" href="#ladder">Open 50-Code Ladder →</a>
    </div>
  </div>`;
}

function coding() {
  const s = state.session;
  s.doneChallenges ??= [...s.passed];
  s.skipped ??= [];
  s.codeHints ??= {};

  const id = s.challengeIds.find((i) => !s.doneChallenges.includes(i));
  const c = challenges[id];
  const cid = c.id || id;
  const hints = c.hints || [];
  const hintCount = s.codeHints[id] || 0;
  const isPassed = s.passed.includes(id);
  const isSkipped = s.skipped.includes(id);
  const canContinue = isPassed || isSkipped;
  const isRepeatCode = (state.hintUsedCodes || []).includes(cid);

  return `<div class="quiz">
    <a href="#today" class="muted">← Save and return to workspace</a>
    <div class="quiz-top">
      <span>DAILY CODE CHALLENGE · ${escapeHtml(c.topic)}</span>
      <span>
        ${isRepeatCode ? `<span class="repeat-hint-disabled" style="margin-right:8px">↺ Repeat Code · Hints Disabled</span>` : ""}
        Challenge ${s.doneChallenges.length + 1} of ${s.challengeIds.length}
      </span>
    </div>
    <div class="panel">
      <div class="eyebrow">${isRepeatCode ? "↺ REPEAT CODE CHALLENGE · INDEPENDENT ATTEMPT (HINTS DISABLED)" : `UNLOCKED · ${s.answers.filter((x) => x.correct).length}/${s.questions.length} MCQS CORRECT`}</div>
      <h2 style="margin-top:16px">${c.title}</h2>
      <p class="sub">${c.desc}</p>
      <pre>Input arguments: ${escapeHtml(JSON.stringify(c.tests[0][0]))}\nExpected return: ${escapeHtml(JSON.stringify(c.tests[0][1]))}</pre>

      ${
        !isRepeatCode && hintCount > 0 && hints.length
          ? `<div class="hint-box">
              ${hints
                .slice(0, hintCount)
                .map(
                  (h, i) =>
                    `<div class="hint-item"><strong>💡 Hint ${i + 1} of ${hints.length}</strong>${escapeHtml(h)}</div>`,
                )
                .join("")}
            </div>`
          : ""
      }

      ${
        isSkipped && c.solution
          ? `<div class="solution-box">
              <div class="solution-head">
                <strong>Solution &amp; Explanation</strong>
                <span class="skipped-badge">↷ Marked Skipped · Total correct count unchanged (${s.answers.filter((x) => x.correct).length}/${s.questions.length} MCQs, ${s.passed.length} code passed)</span>
              </div>
              <pre>${escapeHtml(c.solution)}</pre>
              ${c.solutionWhy ? `<p style="margin:8px 0 12px">${escapeHtml(c.solutionWhy)}</p>` : ""}
              <button class="secondary" id="load-code-solution">Copy solution into editor to test</button>
            </div>`
          : ""
      }

      <label class="muted" for="code">YOUR SOLUTION · PYTHON 3</label>
      <textarea class="editor" id="code" spellcheck="false" aria-label="Python code editor">${escapeHtml(s.drafts[id] ?? c.starter ?? `def ${c.name}(${c.params}):\n    # Write your solution here\n    pass\n`)}</textarea>
      <div id="output" class="test" role="status">${escapeHtml(busy ? "Running Python…" : lastTestOutput[id] || "Test cases cover normal inputs and edge cases.")}</div>
      ${
        lastTestOutput[id] && c.solutionWhy
          ? `<div class="feedback-reason" style="margin-top:14px;padding:12px 14px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid var(--border)">
              <span class="feedback-reason-title">💡 Approach &amp; Explanation</span>
              <div style="line-height:1.55;font-size:13px">${escapeHtml(c.solutionWhy)}</div>
            </div>`
          : ""
      }

      <div class="actions">
        <div class="action-group">
          ${
            !isRepeatCode && hints.length && hintCount < hints.length
              ? `<button class="hint-btn" id="code-hint">💡 ${hintCount === 0 ? `Hint (1/${hints.length})` : `Next hint (${hintCount + 1}/${hints.length})`}</button>`
              : isRepeatCode
                ? `<span class="repeat-hint-disabled">↺ Repeat code challenge (Hints disabled)</span>`
                : ""
          }
          ${
            !isPassed && !isSkipped && c.solution
              ? `<button class="skip-btn" id="skip-code">Show solution &amp; skip</button>`
              : ""
          }
        </div>
        <div class="action-group">
          <button id="run" class="primary" ${busy ? "disabled" : ""}>${busy ? "Running…" : "Run tests ▷ (⌘↵)"}</button>
          ${
            canContinue
              ? `<button class="primary" id="continue-code">${s.doneChallenges.length + 1 === s.challengeIds.length ? "Finish session →" : "Next challenge →"}</button>`
              : ""
          }
        </div>
      </div>
      <div class="kbd-bar">
        <div class="kbd-group">
          <span><kbd class="kbd-key">⌘/Ctrl + Enter ↵</kbd> Run Python Tests</span>
          <span><kbd class="kbd-key">Tab</kbd> Indent 4 spaces</span>
        </div>
        <span>Anti-copy-paste active</span>
      </div>
    </div>
  </div>`;
}

// ============================================================================
// 50-QUESTION SEQUENTIAL CODING LADDER VIEW (#ladder and #ladder/1..50)
// ============================================================================
function isLadderUnlocked(stepNum) {
  if (stepNum <= 1) return true;
  return (state.ladder?.passed || []).includes(stepNum - 1);
}

function ladderPage(stepParam) {
  if (stepParam) {
    const stepNum = Number(stepParam);
    const problem = codingLadder.find((p) => p.step === stepNum);
    if (!problem) {
      return '<p>Coding challenge not found.</p><a href="#ladder">← Back to 50-Code Ladder</a>';
    }
    if (!isLadderUnlocked(stepNum)) {
      const currentUnlocked = (state.ladder.passed?.length || 0) + 1;
      return `<div class="quiz panel">
        <span class="eyebrow">🔒 LOCKED CHALLENGE · STEP #${stepNum}</span>
        <h2>Pass Question #${stepNum - 1} to unlock Question #${stepNum}</h2>
        <p class="sub">The 50-Code Ladder requires strict sequential progression. You must pass all test cases on Question #${stepNum - 1} before Question #${stepNum} unlocks.</p>
        <a class="primary" href="#ladder/${Math.min(50, currentUnlocked)}">Go to current unlocked question (#${Math.min(50, currentUnlocked)}) →</a>
      </div>`;
    }
    return ladderProblemPage(problem);
  }

  const passed = state.ladder.passed || [];
  const nextStep = Math.min(50, passed.length + 1);
  const filter = state.ladder.filter || "all";

  const easyDone = passed.filter((s) => s <= 20).length;
  const medDone = passed.filter((s) => s >= 21 && s <= 38).length;
  const hardDone = passed.filter((s) => s >= 39).length;

  const filteredLadder = codingLadder.filter((item) => {
    if (filter === "easy") return item.level === 0;
    if (filter === "medium") return item.level === 1;
    if (filter === "hard") return item.level === 2;
    if (filter === "unlocked") return isLadderUnlocked(item.step);
    return true;
  });

  return `<div class="heading">
    <div>
      <div class="eyebrow">LEVEL-WISE SEQUENTIAL CODING PROGRESSION</div>
      <h1>The 50-Question Coding Ladder</h1>
      <p class="sub">Strict progression: each new coding question unlocks only when you pass all test cases on the preceding question. Build from Easy (#1–#20) to Medium (#21–#38) to Hard (#39–#50).</p>
    </div>
    <a class="primary" href="#ladder/${nextStep}">Continue at #${nextStep} →</a>
  </div>

  <div class="ladder-summary">
    <div class="ladder-tier-card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span class="diff-badge diff-0">Level 1 · Easy (#1–#20)</span>
        <strong>${easyDone} / 20</strong>
      </div>
      <div class="hbar-track" style="margin-top:12px"><div class="hbar-fill" style="width:${(easyDone / 20) * 100}%"></div></div>
      <small class="muted" style="display:block;margin-top:8px">Strings, arithmetic, lists, dicts, sets &amp; loops</small>
    </div>
    <div class="ladder-tier-card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span class="diff-badge diff-1">Level 2 · Medium (#21–#38)</span>
        <strong>${medDone} / 18</strong>
      </div>
      <div class="hbar-track" style="margin-top:12px"><div class="hbar-fill" style="width:${(medDone / 18) * 100}%"></div></div>
      <small class="muted" style="display:block;margin-top:8px">Two-pointers, recursion, files, OOP &amp; inheritance</small>
    </div>
    <div class="ladder-tier-card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span class="diff-badge diff-2">Level 3 · Hard (#39–#50)</span>
        <strong>${hardDone} / 12</strong>
      </div>
      <div class="hbar-track" style="margin-top:12px"><div class="hbar-fill" style="width:${(hardDone / 12) * 100}%"></div></div>
      <small class="muted" style="display:block;margin-top:8px">Sliding window, stacks, binary search, DP &amp; matrices</small>
    </div>
  </div>

  <div class="ladder-filter-bar">
    ${[
      ["all", `All 50 Questions (${passed.length}/50 passed)`],
      ["easy", "Level 1: Easy (#1–#20)"],
      ["medium", "Level 2: Medium (#21–#38)"],
      ["hard", "Level 3: Hard (#39–#50)"],
      ["unlocked", "Unlocked Only"],
    ]
      .map(
        ([key, label]) =>
          `<button class="${filter === key ? "primary" : "secondary"}" data-ladder-filter="${key}" style="padding:8px 14px;font-size:12px">${label}</button>`,
      )
      .join("")}
  </div>

  <div class="ladder-grid">
    ${filteredLadder
      .map((item) => {
        const unlocked = isLadderUnlocked(item.step);
        const isPassed = passed.includes(item.step);
        const isCurrent = unlocked && !isPassed;
        const statusText = isPassed
          ? "✓ Passed"
          : isCurrent
            ? "🔓 Unlocked · Up Next"
            : `🔒 Pass #${item.step - 1} to unlock`;

        return `<a class="ladder-card ${isPassed ? "passed" : ""} ${isCurrent ? "current-unlock" : ""} ${!unlocked ? "locked" : ""}" href="${unlocked ? `#ladder/${item.step}` : "#ladder"}" data-locked-step="${!unlocked ? item.step : ""}">
          <div style="display:flex;align-items:center;gap:14px">
            <div class="ladder-step-num">#${item.step}</div>
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span class="diff-badge diff-${item.level}">${diffLabels[item.level]}</span>
                <span class="muted">${escapeHtml(item.topic)}</span>
              </div>
              <h3 style="margin:6px 0 3px;font-size:16px">${escapeHtml(item.title)}</h3>
              <small class="muted">${statusText}</small>
            </div>
          </div>
          <span style="font-weight:700;color:${unlocked ? "var(--green)" : "var(--muted)"}">${unlocked ? "Solve →" : "🔒"}</span>
        </a>`;
      })
      .join("")}
  </div>`;
}

function ladderProblemPage(problem) {
  const step = problem.step;
  const isPassed = state.ladder.passed.includes(step);
  const hintCount = state.ladder.hints[step] || 0;
  const hints = problem.hints || [];
  const draft =
    state.ladder.drafts[step] ??
    `def ${problem.name}(${problem.params}):\n    # Write your solution here\n    pass\n`;

  return `<div class="quiz">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <a class="muted" href="#ladder">← Back to 50-Code Ladder</a>
      <span class="muted">Passed: ${state.ladder.passed.length} / 50 · Strict Progression</span>
    </div>
    <div class="lesson-heading" style="margin:18px 0">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <span class="eyebrow">50-CODE LADDER · QUESTION #${step} OF 50</span>
        <span class="diff-badge diff-${problem.level}">${diffLabels[problem.level]}</span>
        <span class="status-pill learning">${escapeHtml(problem.topic)}</span>
      </div>
      <h1 style="margin:10px 0 8px">#${step}. ${escapeHtml(problem.title)}</h1>
      <p class="sub">${escapeHtml(problem.desc)}</p>
    </div>

    <section class="panel">
      <h3>Example Test Case</h3>
      <pre>Input arguments: ${escapeHtml(JSON.stringify(problem.tests[0][0]))}\nExpected return: ${escapeHtml(JSON.stringify(problem.tests[0][1]))}</pre>

      ${
        hintCount > 0 && hints.length
          ? `<div class="hint-box">
              ${hints
                .slice(0, hintCount)
                .map(
                  (h, i) =>
                    `<div class="hint-item"><strong>💡 Hint ${i + 1} of ${hints.length}</strong>${escapeHtml(h)}</div>`,
                )
                .join("")}
            </div>`
          : ""
      }

      <label class="muted" for="ladder-code">YOUR SOLUTION · PYTHON 3</label>
      <textarea id="ladder-code" class="editor" spellcheck="false">${escapeHtml(draft)}</textarea>
      <div id="ladder-output" class="test" role="status">${escapeHtml(
        ladderBusy
          ? "Running Python tests…"
          : ladderTestOutput[step] ||
              (isPassed
                ? "✓ Passed! Question #" + Math.min(50, step + 1) + " is unlocked."
                : "Pass all test cases to finish #" + step + " and unlock #" + Math.min(50, step + 1) + ". (Strict ladder — solutions and skipping are disabled)"),
      )}</div>

      <div class="actions">
        <div class="action-group">
          ${
            hints.length && hintCount < hints.length
              ? `<button class="hint-btn" id="ladder-hint" data-step="${step}">💡 ${hintCount === 0 ? `Hint (1/${hints.length})` : `Next hint (${hintCount + 1}/${hints.length})`}</button>`
              : ""
          }
        </div>
        <div class="action-group">
          <button id="ladder-run" data-step="${step}" class="primary" ${ladderBusy ? "disabled" : ""}>${ladderBusy ? "Running…" : "Run tests ▷ (⌘↵)"}</button>
          ${
            isPassed && step < 50
              ? `<a class="primary" href="#ladder/${step + 1}">Next Question (#${step + 1}) →</a>`
              : isPassed && step === 50
                ? `<a class="primary" href="#ladder">🎉 All 50 Passed! Back to Ladder</a>`
                : ""
          }
        </div>
      </div>
      <div class="kbd-bar">
        <div class="kbd-group">
          <span><kbd class="kbd-key">⌘/Ctrl + Enter ↵</kbd> Run Python Tests</span>
          <span><kbd class="kbd-key">Tab</kbd> Indent 4 spaces</span>
        </div>
        <span>Strict Ladder · Anti-copy-paste active</span>
      </div>
    </section>
  </div>`;
}

// ============================================================================
// TOPIC EXPLORER & MASTERY DRILL VIEW (#topic/<id>)
// Allows exploring any weak topic and answering topic-specific questions to mark it "Good / Mastered"!
// ============================================================================
function startTopicDrill(topicMeta) {
  const mastered = new Set(state.masteredMcqs || []);
  const allPool = getAllMcqs().filter((q) => q.topic === topicMeta.name);
  let unmastered = allPool.filter((q) => !mastered.has(q.id));
  if (unmastered.length < 5) {
    unmastered = [...unmastered, ...allPool.filter((q) => mastered.has(q.id))];
  }
  const hintUsedSet = new Set(state.hintUsedQuestions || []);
  unmastered.sort((a, b) => Number(hintUsedSet.has(b.id)) - Number(hintUsedSet.has(a.id)));
  const questions = shuffle(unmastered.slice(0, 8))
    .slice(0, 5)
    .map((q) => ({ ...q, options: shuffle([...q.options]) }));

  state.topicDrill = {
    topicId: topicMeta.id,
    topicName: topicMeta.name,
    chapter: topicMeta.chapter,
    questions,
    answers: [],
    feedback: false,
    hintShown: false,
    hintsUsedMap: {},
    done: false,
  };
  selected = null;
  save();
  render();
}

function topicPage(topicId) {
  const meta =
    TOPIC_META.find((t) => t.id === topicId) ||
    TOPIC_META.find((t) => t.name.toLowerCase() === String(topicId).toLowerCase()) ||
    TOPIC_META[0];
  const lesson = handbookLessons.find((l) => l.chapter === meta.chapter);
  const st = state.topicStats?.[meta.name] || {
    correct: 0,
    total: 0,
    weak: false,
    mastered: false,
    recoveryCorrect: 0,
  };
  const acc = st.total ? Math.round((st.correct / st.total) * 100) : 0;
  const drill =
    state.topicDrill && state.topicDrill.topicId === meta.id
      ? state.topicDrill
      : null;

  const topicLadderProblems = codingLadder.filter((p) => p.topic === meta.name);

  let drillHtml = "";
  if (drill && !drill.done) {
    const idx = drill.answers.length - (drill.feedback ? 1 : 0);
    const q = drill.questions[idx];
    const a = drill.feedback ? drill.answers.at(-1) : null;
    const isRepeatQ = (state.hintUsedQuestions || []).includes(q.id);

    drillHtml = `<section class="panel" style="border:2px solid var(--green)">
      <div class="quiz-top" style="margin-top:0">
        <span>🎯 TOPIC MASTERY DRILL · ${escapeHtml(meta.name.toUpperCase())}</span>
        <span style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${(state.currentStreak || 0) >= 2 ? `<span class="streak-combo-pill">🔥 ${state.currentStreak} in a row!</span>` : ""}
          ${isRepeatQ ? `<span class="repeat-hint-disabled">↺ Repeat · Hint Disabled</span>` : ""}
          ${getSourceBadgeHtml(q.source)}
          <span>Question ${idx + 1} of ${drill.questions.length}</span>
        </span>
      </div>
      <div class="bar"><div style="width:${(idx / drill.questions.length) * 100}%"></div></div>
      <h3>What will this code print?</h3>
      <pre>${escapeHtml(q.code)}</pre>
      ${renderMcqSandbox(q)}
      ${
        !isRepeatQ && drill.hintShown && q.hint
          ? `<div class="hint-box"><strong>💡 Hint</strong>${escapeHtml(q.hint)}</div>`
          : ""
      }
      <div class="options">
        ${q.options
          .map(
            (o, i) =>
              `<button class="option ${a ? (o === q.answer ? "correct" : o === a.choice ? "wrong" : "") : selected === o ? "selected" : ""}" data-drill-option="${i}" ${a ? "disabled" : ""}><b>${"ABCD"[i]}</b><span>${escapeHtml(o)}</span></button>`,
          )
          .join("")}
      </div>
      ${
        a
          ? `<div class="feedback">
              <div style="font-weight:700;margin-bottom:6px">
                ${
                  a.correct
                    ? a.usedHint
                      ? "✓ Correct (Hint used) — Will repeat in future drills without hints."
                      : a.wasRepeat
                        ? "✓ Correct independently! Topic recovery updated."
                        : "✓ Correct! Topic recovery updated."
                    : a.wasRepeat
                      ? "↻ Missed on repeat — review the reason below:"
                      : "↻ Missed — review the reason below:"
                }
              </div>
              <div class="feedback-reason">
                <span class="feedback-reason-title">💡 Reason &amp; Explanation</span>
                <div>${escapeHtml(q.why || "Code executes sequentially following Python operator precedence and scoping rules.")}</div>
              </div>
            </div>`
          : ""
      }
      <div class="actions">
        <div class="action-group">
          <span class="muted">Recovery toward Good/Mastered: ${Math.min(3, st.recoveryCorrect || 0)} / 3 correct</span>
          ${
            !a && q.hint && !drill.hintShown && !isRepeatQ
              ? `<button class="hint-btn" id="drill-hint">💡 Hint</button>`
              : isRepeatQ && !a
                ? `<span class="repeat-hint-disabled">↺ Repeat attempt (Hint disabled)</span>`
                : ""
          }
        </div>
        <button class="primary" id="${a ? "drill-next" : "drill-check"}" ${!a && selected === null ? "disabled" : ""}>${a ? "Continue →" : "Check answer"}</button>
      </div>
    </section>`;
  } else if (drill && drill.done) {
    const score = drill.answers.filter((a) => a.correct).length;
    drillHtml = `<section class="panel">
      <div class="eyebrow">TOPIC DRILL COMPLETE · ${escapeHtml(meta.name)}</div>
      <h2>You scored ${score} / ${drill.questions.length} in ${escapeHtml(meta.name)}</h2>
      <p class="sub">${
        st.mastered || !st.weak
          ? `🎉 Awesome work! "${meta.name}" is now marked as Good / Mastered on your Profile.`
          : `You have ${st.recoveryCorrect || 0} / 3 consecutive recovery points. Do one more round to mark this topic as Good!`
      }</p>
      <div class="action-group">
        <button class="primary" id="start-topic-drill" data-topic="${meta.id}">Practice another 5 questions in ${escapeHtml(meta.name)} →</button>
        <a class="secondary" href="#progress">Back to Profile &amp; Analytics →</a>
      </div>
    </section>`;
  }

  return `<div class="lesson">
    <a class="muted" href="#progress">← Back to Profile &amp; Weak Topics</a>
    <div class="heading" style="margin-top:14px">
      <div>
        <div class="eyebrow">TOPIC EXPLORER &amp; MASTERY LAB · CHAPTER ${meta.chapter}</div>
        <h1>${escapeHtml(meta.name)}</h1>
        <p class="sub">${lesson ? escapeHtml(lesson.summary) : ""}</p>
      </div>
      <span class="status-pill ${getPerformanceTier(st).colorClass}" style="font-size:12px;padding:7px 14px">
        ${getPerformanceTier(st).label}
      </span>
    </div>

    <div class="stats">
      <div class="stat">
        <label>Topic Accuracy</label>
        <strong>${st.total ? acc + "%" : "—"}</strong>
        <small>${st.correct} / ${st.total} questions correct</small>
      </div>
      <div class="stat">
        <label>Mastery Status</label>
        <strong>${st.weak ? `${st.recoveryCorrect || 0} / 3` : st.mastered ? "Good ✓" : `${st.correct} / 4`}</strong>
        <small>${st.weak ? "Correct answers needed to clear Weak status" : st.mastered ? "Marked as Good in your Profile" : "Get 4+ correct (≥75%) or pass a drill"}</small>
      </div>
      <div class="stat">
        <label>Handbook Reference</label>
        <strong>Ch ${String(meta.chapter).padStart(2, "0")}</strong>
        <small><a href="#concepts/ch${meta.chapter}" style="color:var(--green);font-weight:600">Open full chapter &amp; tables →</a></small>
      </div>
    </div>

    ${
      !drill
        ? `<section class="panel" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;background:#edf4e8">
            <div>
              <div class="eyebrow">PROVE YOUR MASTERY</div>
              <h3 style="margin:6px 0">Practice ${escapeHtml(meta.name)} Questions</h3>
              <p class="muted" style="margin:0;max-width:560px">Answer topic-specific questions correctly to turn this topic from <strong>Weak</strong> to <strong>Good / Mastered</strong> and retire those questions from your pool.</p>
            </div>
            <button class="primary" id="start-topic-drill" data-topic="${meta.id}">🎯 Start 5-Question Topic Drill →</button>
          </section>`
        : drillHtml
    }

    ${
      lesson
        ? `<section class="panel lesson-block">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
              <div>
                <div class="eyebrow">CONCEPT SUMMARY · CHAPTER ${lesson.chapter}</div>
                <h2 style="margin:6px 0 0">${escapeHtml(lesson.title)}</h2>
              </div>
              <a class="secondary" href="#concepts/ch${lesson.chapter}">Open full lesson &amp; all tables ↗</a>
            </div>
            <div class="analogy" style="margin-top:16px">
              <span class="eyebrow">MENTAL MODEL</span>
              <p>${lesson.analogy}</p>
            </div>
            ${renderTables((lesson.tables || []).slice(0, 1))}
          </section>`
        : ""
    }

    <section class="lesson-block">
      <h3>Coding Problems in ${escapeHtml(meta.name)}</h3>
      <div class="problem-list">
        ${topicLadderProblems
          .map((p) => {
            const unlocked = isLadderUnlocked(p.step);
            const passed = state.ladder.passed.includes(p.step);
            return `<a class="problem-card" href="${unlocked ? `#ladder/${p.step}` : "#ladder"}">
              <div>
                <span class="eyebrow">LADDER #${p.step} · ${diffLabels[p.level].toUpperCase()} · ${passed ? "✓ PASSED" : unlocked ? "UNLOCKED" : "🔒 LOCKED"}</span>
                <h3>${escapeHtml(p.title)}</h3>
                <p>${escapeHtml(p.desc)}</p>
              </div>
              <span>${unlocked ? "Solve →" : `Finish #${p.step - 1} first`}</span>
            </a>`;
          })
          .join("")}
      </div>
    </section>
  </div>`;
}

// ============================================================================
// PROFILE & PERFORMANCE ANALYTICS VIEW (#progress)
// Features:
// 1. Summary KPIs
// 2. Daily Session Accuracy Bar Chart (with 70% threshold line)
// 3. 50-Question Difficulty Ratio & Mastered Breakdown Bars
// 4. Weak Topics Explorer & "Topics You Became Good At" Showcase
// 5. 13-Topic Horizontal Performance Bar Graph
// ============================================================================
function renderQuestionBankExplorer(allMcqs, masteredSet) {
  const repeatSet = new Set(state.hintUsedQuestions || []);
  const countsBySource = {
    all: allMcqs.length,
    leetcode: allMcqs.filter((q) => getSourceCategory(q.source) === "leetcode").length,
    pydocs: allMcqs.filter((q) => getSourceCategory(q.source) === "pydocs").length,
    gotcha: allMcqs.filter((q) => getSourceCategory(q.source) === "gotcha").length,
    handbook: allMcqs.filter((q) => getSourceCategory(q.source) === "handbook").length,
  };

  const query = (qbankFilter.search || "").trim().toLowerCase();
  const filtered = allMcqs.filter((q) => {
    if (qbankFilter.source !== "all" && getSourceCategory(q.source) !== qbankFilter.source) {
      return false;
    }
    if (qbankFilter.level !== "all" && Number(q.level ?? 0) !== Number(qbankFilter.level)) {
      return false;
    }
    if (qbankFilter.status === "mastered" && !masteredSet.has(q.id)) return false;
    if (qbankFilter.status === "unseen" && (masteredSet.has(q.id) || repeatSet.has(q.id))) return false;
    if (qbankFilter.status === "repeat" && !repeatSet.has(q.id)) return false;
    if (query) {
      const hay = `${q.id} ${q.topic} ${q.source || ""} ${q.code} ${q.why || ""}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const shown = filtered.slice(0, qbankFilter.limit || 18);

  return `<section class="chart-card" id="question-bank-explorer" style="margin:22px 0">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
      <div>
        <div class="eyebrow">INTERACTIVE 250-QUESTION BANK EXPLORER · LEETCODE &amp; PYTHON 3 DOCS</div>
        <h2 style="margin:6px 0 4px">Explore All ${allMcqs.length} Curated Questions by Source</h2>
        <p class="muted" style="margin:0">Search by LeetCode problem number, Python module/method, difficulty, or mastery status—and run any snippet live in Python!</p>
      </div>
      <span class="pill">${filtered.length} matching questions</span>
    </div>

    <div class="qbank-controls">
      <input
        type="search"
        id="qbank-search-input"
        class="qbank-search"
        placeholder="Search 250 questions (e.g. 'LeetCode #42', 'bisect', 'heapq', 'Two Sum', 'decorator')..."
        value="${escapeHtml(qbankFilter.search || "")}"
      />
      <button type="button" class="secondary" id="qbank-reset-btn" style="padding:8px 14px;font-size:12px">Reset Filters</button>
    </div>

    <div class="qbank-filter-row">
      ${[
        ["all", `All Sources (${countsBySource.all})`],
        ["leetcode", `⚡ LeetCode Patterns (${countsBySource.leetcode})`],
        ["pydocs", `🐍 Python 3 Docs & Stdlib (${countsBySource.pydocs})`],
        ["gotcha", `🧠 CPython & Gotchas (${countsBySource.gotcha})`],
        ["handbook", `📖 Python Handbook (${countsBySource.handbook})`],
      ]
        .map(
          ([key, label]) =>
            `<button type="button" class="qbank-pill ${qbankFilter.source === key ? "active" : ""}" data-qbank-source="${key}">${label}</button>`,
        )
        .join("")}
    </div>

    <div class="qbank-filter-row" style="margin-bottom:8px">
      ${[
        ["all", "All Levels"],
        ["0", "Easy (100)"],
        ["1", "Medium (90)"],
        ["2", "Hard (60)"],
      ]
        .map(
          ([key, label]) =>
            `<button type="button" class="qbank-pill ${String(qbankFilter.level) === key ? "active" : ""}" data-qbank-level="${key}">${label}</button>`,
        )
        .join("")}
      <span style="margin:0 4px;color:var(--line)">|</span>
      ${[
        ["all", "All Status"],
        ["mastered", `✓ Mastered (${masteredSet.size})`],
        ["unseen", `○ Unseen (${allMcqs.length - masteredSet.size - repeatSet.size})`],
        ["repeat", `↺ Repeat Queue (${repeatSet.size})`],
      ]
        .map(
          ([key, label]) =>
            `<button type="button" class="qbank-pill ${qbankFilter.status === key ? "active" : ""}" data-qbank-status="${key}">${label}</button>`,
        )
        .join("")}
    </div>

    <div class="qbank-grid">
      ${shown
        .map((q) => {
          const isMastered = masteredSet.has(q.id);
          const isRepeat = repeatSet.has(q.id);
          const meta = TOPIC_META.find((m) => m.name === q.topic) || TOPIC_META[0];
          const sandboxOpen = Boolean(mcqSandboxOpen[q.id]);
          return `<div class="qbank-item">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <span class="diff-badge diff-${q.level ?? 0}">${diffLabels[q.level ?? 0]}</span>
                  <span class="muted" style="font-weight:700">${escapeHtml(q.id.toUpperCase())}</span>
                </div>
                <span class="status-pill ${isMastered ? "perf-green" : isRepeat ? "perf-orange" : "perf-grey"}">
                  ${isMastered ? "✓ Mastered" : isRepeat ? "↺ Repeat" : "○ Unseen"}
                </span>
              </div>
              <div style="margin-bottom:8px">${getSourceBadgeHtml(q.source)}</div>
              <pre>${escapeHtml(q.code)}</pre>
              ${
                sandboxOpen
                  ? `<div class="sandbox-box" style="margin-top:8px">
                      <div class="sandbox-head">
                        <strong>⚡ LIVE PYTHON 3 SANDBOX</strong>
                        <button type="button" class="primary" data-qbank-run="${escapeHtml(q.id)}" style="padding:4px 10px;font-size:11px" ${mcqSandboxBusy ? "disabled" : ""}>
                          ${mcqSandboxBusy ? "Running…" : "▷ Run"}
                        </button>
                      </div>
                      <textarea class="sandbox-editor" data-qbank-editor="${escapeHtml(q.id)}" spellcheck="false" style="min-height:80px">${escapeHtml(mcqSandboxDraft[q.id] ?? q.code)}</textarea>
                      <div class="sandbox-output">${escapeHtml(mcqSandboxOutput[q.id] ?? "Click '▷ Run' to execute in Python 3!")}</div>
                    </div>`
                  : ""
              }
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--line)">
              <button type="button" class="sandbox-toggle-btn" data-qbank-toggle-sandbox="${escapeHtml(q.id)}" style="padding:5px 10px;font-size:11px">
                ${sandboxOpen ? "▾ Close Sandbox" : "⚡ Run in Python"}
              </button>
              <a class="secondary" href="#topic/${meta.id}" style="padding:5px 10px;font-size:11px">🎯 Practice ${escapeHtml(meta.name)} →</a>
            </div>
          </div>`;
        })
        .join("")}
    </div>

    ${
      filtered.length > shown.length
        ? `<div style="text-align:center;margin-top:16px">
            <button type="button" class="secondary" id="qbank-load-more" style="padding:9px 20px;font-size:12.5px">
              Show More Questions (${shown.length} of ${filtered.length} shown) ↓
            </button>
          </div>`
        : ""
    }
  </section>`;
}

function progress() {
  const l = level();
  const allMcqs = getAllMcqs();
  const masteredSet = new Set(state.masteredMcqs || []);
  const masteredEasy = allMcqs.filter((q) => q.level === 0 && masteredSet.has(q.id)).length;
  const masteredMed = allMcqs.filter((q) => q.level === 1 && masteredSet.has(q.id)).length;
  const masteredHard = allMcqs.filter((q) => q.level === 2 && masteredSet.has(q.id)).length;
  const totalEasy = allMcqs.filter((q) => q.level === 0).length;
  const totalMed = allMcqs.filter((q) => q.level === 1).length;
  const totalHard = allMcqs.filter((q) => q.level === 2).length;

  const avg = state.history.length
    ? Math.round(
        (state.history.reduce((a, x) => a + x.score / x.total, 0) /
          state.history.length) *
          100,
      )
    : null;

  const weakTopics = TOPIC_META.filter((m) => state.topicStats?.[m.name]?.weak);
  const masteredTopics = TOPIC_META.filter(
    (m) => state.topicStats?.[m.name]?.mastered && !state.topicStats?.[m.name]?.weak,
  );

  // Recent sessions for vertical bar chart (up to last 10)
  const recentSessions = state.history.slice(-10);

  return `<div class="heading">
    <div>
      <div class="eyebrow">SAVANTH’S PYTHON PROFILE &amp; PERFORMANCE ANALYTICS</div>
      <h1>Your progress, visualized.</h1>
      <p class="sub">Track your session accuracy graph, 50-question difficulty ratio, 50-code ladder progress, and topic-by-topic mastery.</p>
    </div>
    <span class="pill">↗ ${levels[l]}</span>
  </div>

  <div class="stats">
    <div class="stat">
      <label>◎ Average Accuracy</label>
      <strong>${avg === null ? "—" : avg + "%"}</strong>
      <small>${state.history.length} daily session${state.history.length === 1 ? "" : "s"} completed</small>
    </div>
    <div class="stat">
      <label>✓ Non-Repeating MCQs Mastered</label>
      <strong>${state.masteredMcqs.length} <span style="font-size:14px">/ ${allMcqs.length}</span></strong>
      <small>Retired from future daily quizzes</small>
    </div>
    <div class="stat">
      <label>⌗ 50-Code Ladder Passed</label>
      <strong>${state.ladder.passed.length} <span style="font-size:14px">/ 50</span></strong>
      <small>Strict sequential unlock (${50 - state.ladder.passed.length} remaining)</small>
    </div>
  </div>

  ${renderRatioWidget(l)}

  <div class="analytics-grid">
    <div class="chart-card">
      <div class="eyebrow">PERFORMANCE GRAPH · SESSION ACCURACY TREND</div>
      <h3 style="margin:6px 0 4px">Daily Quiz Accuracy (%)</h3>
      <p class="muted" style="margin:0">Dashed line shows the 70% threshold required to unlock daily coding challenges.</p>
      ${
        recentSessions.length
          ? `<div class="vchart-wrap">
              <div class="vchart-threshold"><span>70% pass cutoff</span></div>
              ${recentSessions
                .map((r) => {
                  const pct = Math.round((r.score / r.total) * 100);
                  const heightPx = Math.max(6, Math.round((pct / 100) * 138));
                  const shortDate = r.date.slice(5);
                  const vbarClass =
                    pct < 40
                      ? "perf-red"
                      : pct < 65
                        ? "perf-orange"
                        : pct < 80
                          ? "perf-yellow"
                          : "perf-green";
                  return `<div class="vbar-col" title="${r.date}: ${r.score}/${r.total} (${pct}%)">
                    <span class="vbar-val">${pct}%</span>
                    <div class="vbar-fill ${vbarClass}" style="height:${heightPx}px"></div>
                    <span class="vbar-label">${shortDate}</span>
                  </div>`;
                })
                .join("")}
            </div>`
          : `<div class="empty" style="padding:36px 16px">Complete your first practice session or topic drill to see your accuracy bar graph here.</div>`
      }
    </div>

    <div class="chart-card">
      <div class="eyebrow">QUESTION BANK &amp; LADDER BARS</div>
      <h3 style="margin:6px 0 12px">Mastery by Difficulty Level</h3>
      <div class="hbar-list">
        <div class="hbar-row">
          <div class="hbar-head">
            <span><span class="diff-badge diff-0">Easy MCQs</span></span>
            <strong>${masteredEasy} / ${totalEasy} mastered (${Math.round((masteredEasy / totalEasy) * 100)}%)</strong>
          </div>
          <div class="hbar-track"><div class="hbar-fill" style="width:${(masteredEasy / totalEasy) * 100}%"></div></div>
        </div>
        <div class="hbar-row">
          <div class="hbar-head">
            <span><span class="diff-badge diff-1">Medium MCQs</span></span>
            <strong>${masteredMed} / ${totalMed} mastered (${Math.round((masteredMed / totalMed) * 100)}%)</strong>
          </div>
          <div class="hbar-track"><div class="hbar-fill" style="width:${(masteredMed / totalMed) * 100}%"></div></div>
        </div>
        <div class="hbar-row">
          <div class="hbar-head">
            <span><span class="diff-badge diff-2">Hard MCQs</span></span>
            <strong>${masteredHard} / ${totalHard} mastered (${Math.round((masteredHard / totalHard) * 100)}%)</strong>
          </div>
          <div class="hbar-track"><div class="hbar-fill" style="width:${(masteredHard / totalHard) * 100}%"></div></div>
        </div>
        <div class="hbar-row">
          <div class="hbar-head">
            <span><strong>⌗ 50-Question Coding Ladder</strong></span>
            <strong>${state.ladder.passed.length} / 50 passed (Strict sequential)</strong>
          </div>
          <div class="hbar-track"><div class="hbar-fill good" style="width:${(state.ladder.passed.length / 50) * 100}%"></div></div>
        </div>
      </div>
    </div>
  </div>

  <section class="panel" style="margin:22px 0">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <div>
        <div class="eyebrow">WEAK TOPICS &amp; RECOVERY TRACKER</div>
        <h2 style="margin:6px 0 4px">Topics to Explore &amp; Turn into Strengths</h2>
        <p class="muted" style="margin:0">Whenever you miss a question in a topic, it appears here. Click <strong>Explore &amp; Practice Topic</strong> and answer 3 questions right to mark that you <strong>Became Good</strong>!</p>
      </div>
      <span class="pill">${weakTopics.length} weak · ${masteredTopics.length} became good</span>
    </div>

    ${
      weakTopics.length
        ? `<div class="weak-grid" style="margin-top:18px">
            ${weakTopics
              .map((meta) => {
                const st = state.topicStats[meta.name];
                const perf = getPerformanceTier(st);
                const rec = st.recoveryCorrect || 0;
                const recBarClass = getRecoveryBarClass(rec);
                return `<div class="weak-card">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <span class="status-pill ${perf.colorClass}">${perf.label}</span>
                    <span class="muted">Recovery: ${rec} / 3 correct</span>
                  </div>
                  <h4>${escapeHtml(meta.name)}</h4>
                  <div class="hbar-track"><div class="hbar-fill ${recBarClass}" style="width:${Math.max(8, (rec / 3) * 100)}%"></div></div>
                  <p>Get <strong>${3 - rec} more</strong> correct answer${3 - rec === 1 ? "" : "s"} in ${escapeHtml(meta.name)} to mark it as <strong>Good / Mastered</strong>.</p>
                  <div class="action-group">
                    <a class="primary" href="#topic/${meta.id}" style="padding:8px 14px;font-size:12px">🎯 Explore &amp; practice topic →</a>
                    <a class="secondary" href="#concepts/ch${meta.chapter}" style="padding:8px 14px;font-size:12px">📖 Chapter ${meta.chapter}</a>
                  </div>
                </div>`;
              })
              .join("")}
          </div>`
        : `<div class="feedback" style="margin-top:16px;margin-bottom:0">
            <strong>✓ No active weak topics right now!</strong> You can click any topic below to explore its lesson or run a 5-question mastery drill anytime.
          </div>`
    }

    ${
      masteredTopics.length
        ? `<div style="margin-top:18px">
            <span class="eyebrow">TOPICS YOU BECAME GOOD AT (MASTERED)</span>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              ${masteredTopics
                .map(
                  (meta) =>
                    `<a class="status-pill perf-green" href="#topic/${meta.id}" style="padding:6px 12px;font-size:12px">✓ ${escapeHtml(meta.name)} · Mastered</a>`,
                )
                .join("")}
            </div>
          </div>`
        : ""
    }
  </section>

  <section class="chart-card" style="margin:22px 0">
    <div class="eyebrow">TOPIC-BY-TOPIC PERFORMANCE BARS</div>
    <h2 style="margin:6px 0 4px">All 13 Python Topics · Accuracy &amp; Mastery</h2>
    <p class="muted" style="margin:0">Click <strong>Explore &amp; Practice</strong> on any topic to review its reference tables and take a targeted quiz.</p>

    <div class="perf-legend" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 0 12px;font-size:11.5px">
      <span style="font-weight:600;color:var(--muted);margin-right:2px">Performance Levels:</span>
      <span class="status-pill perf-red">● Critical (&lt;40%)</span>
      <span class="status-pill perf-orange">● Needs Work (40–64%)</span>
      <span class="status-pill perf-yellow">● In Progress (65–79%)</span>
      <span class="status-pill perf-green">● Strong / Mastered (80–100%)</span>
      <span class="status-pill perf-grey">○ Not Tested</span>
    </div>

    <div class="hbar-list" style="margin-top:14px">
      ${TOPIC_META.map((meta) => {
        const st = state.topicStats?.[meta.name] || {
          correct: 0,
          total: 0,
          weak: false,
          mastered: false,
          recoveryCorrect: 0,
        };
        const perf = getPerformanceTier(st);
        const fillWidth = st.total ? Math.max(5, perf.pct) : 0;

        return `<div class="hbar-row">
          <div class="hbar-head">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <strong>Ch ${String(meta.chapter).padStart(2, "0")} · ${escapeHtml(meta.name)}</strong>
              <span class="status-pill ${perf.colorClass}">${perf.label}</span>
            </div>
            <div style="display:flex;align-items:center;gap:12px">
              <span class="muted">${st.correct} / ${st.total} correct (${st.total ? perf.pct + "%" : "—"})</span>
              <a class="secondary" href="#topic/${meta.id}" style="padding:5px 11px;font-size:11.5px">Explore &amp; Practice →</a>
            </div>
          </div>
          <div class="hbar-track">
            <div class="hbar-fill ${perf.barClass}" style="width:${fillWidth}%"></div>
          </div>
        </div>`;
      }).join("")}
    </div>
  </section>

  ${renderQuestionBankExplorer(allMcqs, masteredSet)}

  <div class="panel">
    <h3>Daily Session History</h3>
    ${
      state.history.length
        ? state.history
            .slice()
            .reverse()
            .map(
              (r) =>
                `<div class="history"><span>${r.date}</span><span>${levels[r.level] || levels[0]}</span><strong>${r.score}/${r.total} correct (${Math.round((r.score / r.total) * 100)}%)</strong><span>${r.codes} code challenge${r.codes === 1 ? "" : "s"} passed${r.skippedCodes ? ` · ${r.skippedCodes} skipped` : ""}</span></div>`,
            )
            .join("")
        : '<div class="empty">Your story starts with one session.<br>Complete today’s practice to see your first checkpoint.</div>'
    }
  </div>`;
}

function path() {
  const l = level();
  return `<div class="eyebrow">UNDERSTAND → APPLY → BUILD</div>
  <h1>Adaptive Difficulty &amp; Ratio Progression</h1>
  <p class="sub">Every correct question is retired so you never repeat it. Reaching <strong>50 correct questions</strong> (or 3 qualifying sessions) advances your difficulty tier and shifts the Easy : Medium : Hard ratio.</p>
  ${DIFFICULTY_TIERS.map(
    (t, i) => `<div class="panel level-card ${i === l ? "current" : ""}">
      <span class="level-no">0${i + 1}</span>
      <div>
        <h3>${t.name} ${i === l ? "· Current Tier" : ""}</h3>
        <p><strong>50-Question Ratio:</strong> ${t.quota[0]} Easy · ${t.quota[1]} Medium · ${t.quota[2]} Hard<br>
        <strong>Daily Round:</strong> ${t.mcqsPerDay} MCQs (pass with ${Math.ceil(t.mcqsPerDay * 0.7)}+) → ${t.codesPerDay} coding challenge${t.codesPerDay > 1 ? "s" : ""}</p>
      </div>
    </div>`,
  ).join("")}`;
}

function render() {
  const page = location.hash.slice(1) || "today";
  if (
    location.hash &&
    !location.hash.startsWith("#sync=") &&
    !location.hash.startsWith("#import=")
  ) {
    state.lastRoute = location.hash;
    save();
  }
  document
    .querySelectorAll("[data-nav]")
    .forEach((a) =>
      a.classList.toggle(
        "active",
        a.dataset.nav ===
          (page.startsWith("concepts") || page.startsWith("exercise/")
            ? "concepts"
            : page.startsWith("ladder")
              ? "ladder"
              : page.startsWith("topic/") || page === "progress"
                ? "progress"
                : page === "practice"
                  ? "today"
                  : page),
      ),
    );
  document.querySelector("#breadcrumb").textContent =
    "Workspace / " +
    ({
      progress: "Profile & Analytics",
      path: "Learning path",
      practice: "Practice session",
    }[page] ||
      (page.startsWith("concepts") || page.startsWith("exercise/")
        ? "Concepts & handbook"
        : page.startsWith("ladder")
          ? "50-Code Ladder"
          : page.startsWith("topic/")
            ? "Topic Explorer & Mastery"
            : "Today’s practice"));

  document.querySelector("#app").innerHTML = page.startsWith("concepts")
    ? conceptsPage(page.split("/")[1])
    : page.startsWith("exercise/")
      ? exercisePage(page.split("/")[1])
      : page.startsWith("ladder")
        ? ladderPage(page.split("/")[1])
        : page.startsWith("topic/")
          ? topicPage(page.split("/")[1])
          : page === "progress"
            ? progress()
            : page === "path"
              ? path()
              : page === "practice"
                ? quiz()
                : dashboard();
  bind();
  bindConcepts();
}

function bind() {
  document.querySelector("#start")?.addEventListener("click", start);
  document.querySelectorAll("[data-option]").forEach(
    (el) =>
      (el.onclick = () => {
        const s = state.session;
        selected =
          s.questions[s.answers.length].options[Number(el.dataset.option)];
        render();
      }),
  );
  document.querySelector("#quiz-hint")?.addEventListener("click", () => {
    state.session.hintShown = true;
    state.session.hintsUsedMap ??= {};
    const s = state.session;
    const q = s.questions[s.answers.length];
    if (q) {
      state.session.hintsUsedMap[q.id] = true;
      state.hintUsedQuestions ??= [];
      if (!state.hintUsedQuestions.includes(q.id)) {
        state.hintUsedQuestions.push(q.id);
      }
      state.masteredMcqs = (state.masteredMcqs || []).filter((id) => id !== q.id);
    }
    save();
    render();
  });
  document.querySelector("#check")?.addEventListener("click", () => {
    const s = state.session,
      q = s.questions[s.answers.length],
      isCorrect = selected === q.answer;
    const usedHintThisTurn = Boolean(s.hintShown || s.hintsUsedMap?.[q.id]);
    const wasRepeatQuestion = (state.hintUsedQuestions || []).includes(q.id);

    s.answers.push({
      choice: selected,
      correct: isCorrect,
      topic: q.topic,
      usedHint: usedHintThisTurn,
      wasRepeat: wasRepeatQuestion,
    });
    if (isCorrect) {
      if (usedHintThisTurn) {
        state.currentStreak = 0;
        state.hintUsedQuestions ??= [];
        if (!state.hintUsedQuestions.includes(q.id)) {
          state.hintUsedQuestions.push(q.id);
        }
        state.masteredMcqs = (state.masteredMcqs || []).filter((id) => id !== q.id);
        toast("💡 Hint used: question scheduled to repeat in future practice without hints.");
      } else {
        state.currentStreak = (state.currentStreak || 0) + 1;
        state.bestAnswerStreak = Math.max(state.bestAnswerStreak || 0, state.currentStreak);
        recordMasteredMcq(q);
        if (wasRepeatQuestion) {
          state.hintUsedQuestions = (state.hintUsedQuestions || []).filter((id) => id !== q.id);
          toast("🌟 Repeat solved independently! Question is now mastered.");
        }
      }
    } else {
      state.currentStreak = 0;
      if (usedHintThisTurn) {
        state.hintUsedQuestions ??= [];
        if (!state.hintUsedQuestions.includes(q.id)) {
          state.hintUsedQuestions.push(q.id);
        }
      }
    }
    recordTopicAttempt(q.topic, isCorrect, q.chapter);
    s.feedback = true;
    selected = null;
    save();
    render();
  });
  document.querySelector("#next")?.addEventListener("click", () => {
    const s = state.session;
    s.feedback = false;
    s.hintShown = false;
    if (s.answers.length === s.questions.length) {
      s.qualified =
        s.answers.filter((a) => a.correct).length >=
        Math.ceil(s.questions.length * 0.7);
      if (s.qualified) s.phase = "code";
      else {
        finish();
        return;
      }
    }
    save();
    render();
  });

  // Topic Mastery Drill bindings
  document.querySelector("#start-topic-drill")?.addEventListener("click", (e) => {
    const topicId = e.currentTarget.dataset.topic;
    const meta = TOPIC_META.find((t) => t.id === topicId) || TOPIC_META[0];
    startTopicDrill(meta);
  });
  document.querySelectorAll("[data-drill-option]").forEach(
    (el) =>
      (el.onclick = () => {
        const d = state.topicDrill;
        selected =
          d.questions[d.answers.length].options[Number(el.dataset.drillOption)];
        render();
      }),
  );
  document.querySelector("#drill-hint")?.addEventListener("click", () => {
    if (state.topicDrill) {
      state.topicDrill.hintShown = true;
      state.topicDrill.hintsUsedMap ??= {};
      const d = state.topicDrill;
      const q = d.questions[d.answers.length];
      if (q) {
        d.hintsUsedMap[q.id] = true;
        state.hintUsedQuestions ??= [];
        if (!state.hintUsedQuestions.includes(q.id)) {
          state.hintUsedQuestions.push(q.id);
        }
        state.masteredMcqs = (state.masteredMcqs || []).filter((id) => id !== q.id);
      }
      save();
      render();
    }
  });
  document.querySelector("#drill-check")?.addEventListener("click", () => {
    const d = state.topicDrill;
    if (!d) return;
    const q = d.questions[d.answers.length];
    const isCorrect = selected === q.answer;
    const usedHintThisTurn = Boolean(d.hintShown || d.hintsUsedMap?.[q.id]);
    const wasRepeatQuestion = (state.hintUsedQuestions || []).includes(q.id);

    d.answers.push({
      choice: selected,
      correct: isCorrect,
      usedHint: usedHintThisTurn,
      wasRepeat: wasRepeatQuestion,
    });
    if (isCorrect) {
      if (usedHintThisTurn) {
        state.currentStreak = 0;
        state.hintUsedQuestions ??= [];
        if (!state.hintUsedQuestions.includes(q.id)) {
          state.hintUsedQuestions.push(q.id);
        }
        state.masteredMcqs = (state.masteredMcqs || []).filter((id) => id !== q.id);
        toast("💡 Hint used: question scheduled to repeat in future practice without hints.");
      } else {
        state.currentStreak = (state.currentStreak || 0) + 1;
        state.bestAnswerStreak = Math.max(state.bestAnswerStreak || 0, state.currentStreak);
        recordMasteredMcq(q);
        if (wasRepeatQuestion) {
          state.hintUsedQuestions = (state.hintUsedQuestions || []).filter((id) => id !== q.id);
          toast("🌟 Repeat solved independently! Recovery updated.");
        }
      }
    } else {
      state.currentStreak = 0;
      if (usedHintThisTurn) {
        state.hintUsedQuestions ??= [];
        if (!state.hintUsedQuestions.includes(q.id)) {
          state.hintUsedQuestions.push(q.id);
        }
      }
    }
    recordTopicAttempt(d.topicName, isCorrect, d.chapter);
    d.feedback = true;
    selected = null;
    save();
    render();
  });
  document.querySelector("#drill-next")?.addEventListener("click", () => {
    const d = state.topicDrill;
    if (!d) return;
    d.feedback = false;
    d.hintShown = false;
    if (d.answers.length === d.questions.length) {
      d.done = true;
    }
    save();
    render();
  });

  // 50-Code Ladder bindings
  document.querySelectorAll("[data-ladder-filter]").forEach(
    (btn) =>
      (btn.onclick = () => {
        state.ladder.filter = btn.dataset.ladderFilter;
        save();
        render();
      }),
  );
  document.querySelectorAll("[data-locked-step]").forEach((card) => {
    if (card.dataset.lockedStep) {
      card.onclick = (e) => {
        e.preventDefault();
        const stNum = Number(card.dataset.lockedStep);
        toast(`🔒 Pass Question #${stNum - 1} first to unlock Question #${stNum}!`);
      };
    }
  });

  const ladderEditor = document.querySelector("#ladder-code");
  const ladderRunBtn = document.querySelector("#ladder-run");
  if (ladderEditor && ladderRunBtn) {
    const step = Number(ladderRunBtn.dataset.step);
    const timerKey = `ladder_${step}`;
    ensureCodeTimer(timerKey, ladderEditor.value);
    ladderEditor.onpaste = () => {
      recordCodeEdit(timerKey, ladderEditor.value, true);
    };
    ladderEditor.oninput = () => {
      recordCodeEdit(timerKey, ladderEditor.value, false);
      state.ladder.drafts[step] = ladderEditor.value;
      save();
    };
    ladderEditor.onkeydown = (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        ladderEditor.setRangeText(
          "    ",
          ladderEditor.selectionStart,
          ladderEditor.selectionEnd,
          "end",
        );
        ladderEditor.oninput();
      }
    };
    ladderRunBtn.onclick = async () => {
      if (ladderBusy) return;
      const problem = codingLadder.find((p) => p.step === step);
      const source = ladderEditor.value;
      state.ladder.drafts[step] = source;
      save();

      const invalidMsg = checkInvalidFastOrPaste(timerKey, false);
      if (invalidMsg) {
        ladderTestOutput[step] = invalidMsg;
        toast("⚠ Invalid because it got copy-pasted!");
        render();
        return;
      }

      ladderBusy = true;
      render();
      const data = await executePython(source, problem);
      ladderBusy = false;
      ladderTestOutput[step] = testOutput(data);
      const allPassed =
        data.results?.length === problem.tests.length &&
        data.results.every((r) => r.pass);

      if (allPassed) {
        if (!state.ladder.passed.includes(step)) {
          state.ladder.passed.push(step);
          recordTopicAttempt(problem.topic, true);
        }
        if (!state.ladder.completed.includes(step)) {
          state.ladder.completed.push(step);
        }
        toast(
          step < 50
            ? `🎉 Question #${step} passed! Question #${step + 1} is now unlocked.`
            : "🏆 Congratulations! You finished all 50 Coding Ladder challenges!",
        );
        save();
      }
      if (location.hash.startsWith("#ladder/")) render();
    };
  }

  document.querySelector("#ladder-hint")?.addEventListener("click", (e) => {
    const step = Number(e.currentTarget.dataset.step);
    state.ladder.hints[step] = (state.ladder.hints[step] || 0) + 1;
    save();
    render();
  });

  // Daily Code Challenge editor bindings
  const editor = document.querySelector("#code");
  if (editor) {
    const s = state.session;
    s.doneChallenges ??= [...s.passed];
    const activeId = s.challengeIds.find((i) => !s.doneChallenges.includes(i));
    const timerKey = `daily_${activeId}`;
    ensureCodeTimer(timerKey, editor.value);
    editor.onpaste = () => {
      recordCodeEdit(timerKey, editor.value, true);
    };
    editor.oninput = () => {
      const s = state.session;
      s.doneChallenges ??= [...s.passed];
      const id = s.challengeIds.find((i) => !s.doneChallenges.includes(i));
      recordCodeEdit(`daily_${id}`, editor.value, false);
      s.drafts[id] = editor.value;
      save();
    };
    editor.onkeydown = (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        editor.setRangeText(
          "    ",
          editor.selectionStart,
          editor.selectionEnd,
          "end",
        );
        editor.oninput();
      }
    };
  }

  document.querySelector("#code-hint")?.addEventListener("click", () => {
    const s = state.session;
    s.doneChallenges ??= [...s.passed];
    s.codeHints ??= {};
    const id = s.challengeIds.find((i) => !s.doneChallenges.includes(i));
    s.codeHints[id] = (s.codeHints[id] || 0) + 1;
    const c = challenges[id];
    const cid = c.id || id;
    state.hintUsedCodes ??= [];
    if (!state.hintUsedCodes.includes(cid)) {
      state.hintUsedCodes.push(cid);
    }
    state.masteredCodes = (state.masteredCodes || []).filter((x) => x !== cid);
    save();
    render();
  });

  document.querySelector("#skip-code")?.addEventListener("click", () => {
    const s = state.session;
    s.doneChallenges ??= [...s.passed];
    s.skipped ??= [];
    const id = s.challengeIds.find((i) => !s.doneChallenges.includes(i));
    if (!s.skipped.includes(id)) {
      s.skipped.push(id);
    }
    save();
    toast("Solution shown & marked skipped. Total correct count remains unchanged.");
    render();
  });

  document
    .querySelector("#load-code-solution")
    ?.addEventListener("click", () => {
      const s = state.session;
      s.doneChallenges ??= [...s.passed];
      const id = s.challengeIds.find((i) => !s.doneChallenges.includes(i));
      const c = challenges[id];
      if (c && c.solution) {
        s.drafts[id] = c.solution;
        save();
        render();
      }
    });

  document.querySelector("#continue-code")?.addEventListener("click", () => {
    const s = state.session;
    s.doneChallenges ??= [...s.passed];
    const id = s.challengeIds.find((i) => !s.doneChallenges.includes(i));
    if (id !== undefined && !s.doneChallenges.includes(id)) {
      s.doneChallenges.push(id);
    }
    save();
    if (s.doneChallenges.length === s.challengeIds.length) {
      finish();
    } else {
      render();
    }
  });

  document.querySelector("#run")?.addEventListener("click", run);

  // Sync & Backup Modal Bindings
  const syncModal = document.querySelector("#sync-modal-overlay");
  const openSync = () => {
    if (syncModal) syncModal.style.display = "flex";
  };
  const closeSync = () => {
    if (syncModal) syncModal.style.display = "none";
  };

  document.querySelector("#open-sync-btn")?.addEventListener("click", openSync);
  document.querySelector("#dash-open-sync")?.addEventListener("click", openSync);
  document.querySelector("#sync-modal-close")?.addEventListener("click", closeSync);
  syncModal?.addEventListener("click", (e) => {
    if (e.target === syncModal) closeSync();
  });

  // Copy 1-Click Sync Link
  document.querySelector("#btn-copy-sync-link")?.addEventListener("click", async () => {
    const payload = stateToBase64(state);
    const link = `${window.location.origin}${window.location.pathname}#sync=${payload}`;
    try {
      await navigator.clipboard.writeText(link);
      const pill = document.querySelector("#sync-link-copied");
      if (pill) {
        pill.style.display = "inline-flex";
        setTimeout(() => (pill.style.display = "none"), 4000);
      }
      toast("✓ 1-Click Sync Link copied! Open it anywhere to restore your progress.");
    } catch (e) {
      prompt("Copy your 1-Click Sync Link below:", link);
    }
  });

  // Copy Raw JSON
  document.querySelector("#btn-copy-raw-json")?.addEventListener("click", async () => {
    const jsonStr = JSON.stringify(state, null, 2);
    try {
      await navigator.clipboard.writeText(jsonStr);
      toast("✓ Progress JSON copied to clipboard!");
    } catch (e) {
      prompt("Copy your progress JSON below:", jsonStr);
    }
  });

  // Download JSON
  document.querySelector("#btn-download-json")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `python-daily-progress-${day()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("✓ Progress JSON file downloaded!");
  });

  // Perform Import from textarea
  document.querySelector("#btn-perform-import")?.addEventListener("click", () => {
    const txt = document.querySelector("#sync-import-textarea")?.value?.trim();
    if (!txt) {
      toast("Please paste your progress JSON or sync code first.");
      return;
    }
    let data = null;
    try {
      if (txt.startsWith("{")) {
        data = JSON.parse(txt);
      } else {
        data = base64ToState(txt);
      }
    } catch (e) {
      toast("Invalid format. Please verify the JSON or sync code.");
      return;
    }
    if (data && typeof data === "object") {
      state = migrateState(data);
      save();
      closeSync();
      toast("🎉 Progress restored successfully!");
      render();
    }
  });

  // Upload JSON file
  const fileInput = document.querySelector("#sync-file-input");
  document.querySelector("#btn-trigger-file-upload")?.addEventListener("click", () => fileInput?.click());
  fileInput?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        state = migrateState(data);
        save();
        closeSync();
        toast("🎉 Progress restored from file successfully!");
        render();
      } catch (err) {
        toast("Failed to read JSON file. Please verify file content.");
      }
    };
    reader.readAsText(file);
  });

  // Interactive MCQ Live Python Sandbox Bindings
  document.querySelector("#toggle-mcq-sandbox")?.addEventListener("click", (e) => {
    const qid = e.currentTarget.dataset.qid;
    if (qid) {
      mcqSandboxOpen[qid] = !mcqSandboxOpen[qid];
      render();
    }
  });
  document.querySelector("#copy-mcq-snippet")?.addEventListener("click", async (e) => {
    const qid = e.currentTarget.dataset.qid;
    const q = getAllMcqs().find((item) => item.id === qid);
    if (q) {
      try {
        await navigator.clipboard.writeText(q.code);
        toast("📋 Code snippet copied to clipboard!");
      } catch (err) {
        toast("Could not copy automatically.");
      }
    }
  });
  document.querySelector("#reset-mcq-sandbox")?.addEventListener("click", (e) => {
    const qid = e.currentTarget.dataset.qid;
    const q = getAllMcqs().find((item) => item.id === qid);
    if (q) {
      mcqSandboxDraft[qid] = q.code;
      delete mcqSandboxOutput[qid];
      render();
    }
  });
  const sandboxEditor = document.querySelector("#mcq-sandbox-code");
  if (sandboxEditor) {
    const qid = sandboxEditor.dataset.qid;
    sandboxEditor.oninput = () => {
      mcqSandboxDraft[qid] = sandboxEditor.value;
    };
    sandboxEditor.onkeydown = (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        sandboxEditor.setRangeText(
          "    ",
          sandboxEditor.selectionStart,
          sandboxEditor.selectionEnd,
          "end",
        );
        sandboxEditor.oninput();
      } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        document.querySelector("#run-mcq-sandbox")?.click();
      }
    };
  }
  document.querySelector("#run-mcq-sandbox")?.addEventListener("click", async (e) => {
    if (mcqSandboxBusy) return;
    const qid = e.currentTarget.dataset.qid;
    const q = getAllMcqs().find((item) => item.id === qid);
    const code = document.querySelector("#mcq-sandbox-code")?.value ?? mcqSandboxDraft[qid] ?? q?.code ?? "";
    mcqSandboxDraft[qid] = code;
    mcqSandboxBusy = true;
    render();
    const res = await executeRawPython(code);
    mcqSandboxBusy = false;
    mcqSandboxOutput[qid] = res.error ? `✗ ${res.error}` : res.stdout || "(No output printed)";
    render();
  });

  // 250-Question Bank Explorer Bindings
  document.querySelectorAll("[data-qbank-source]").forEach((btn) => {
    btn.onclick = () => {
      qbankFilter.source = btn.dataset.qbankSource;
      qbankFilter.limit = 18;
      render();
    };
  });
  document.querySelectorAll("[data-qbank-level]").forEach((btn) => {
    btn.onclick = () => {
      qbankFilter.level = btn.dataset.qbankLevel;
      qbankFilter.limit = 18;
      render();
    };
  });
  document.querySelectorAll("[data-qbank-status]").forEach((btn) => {
    btn.onclick = () => {
      qbankFilter.status = btn.dataset.qbankStatus;
      qbankFilter.limit = 18;
      render();
    };
  });
  const qbankSearch = document.querySelector("#qbank-search-input");
  if (qbankSearch) {
    qbankSearch.oninput = (e) => {
      const pos = e.target.selectionStart;
      qbankFilter.search = e.target.value;
      qbankFilter.limit = 18;
      render();
      const restored = document.querySelector("#qbank-search-input");
      if (restored) {
        restored.focus();
        try {
          restored.setSelectionRange(pos, pos);
        } catch (_) {}
      }
    };
  }
  document.querySelector("#qbank-reset-btn")?.addEventListener("click", () => {
    qbankFilter = { source: "all", level: "all", status: "all", search: "", limit: 18 };
    render();
  });
  document.querySelector("#qbank-load-more")?.addEventListener("click", () => {
    qbankFilter.limit = (qbankFilter.limit || 18) + 24;
    render();
  });
  document.querySelectorAll("[data-qbank-toggle-sandbox]").forEach((btn) => {
    btn.onclick = () => {
      const qid = btn.dataset.qbankToggleSandbox;
      mcqSandboxOpen[qid] = !mcqSandboxOpen[qid];
      render();
    };
  });
  document.querySelectorAll("[data-qbank-editor]").forEach((ed) => {
    const qid = ed.dataset.qbankEditor;
    ed.oninput = () => {
      mcqSandboxDraft[qid] = ed.value;
    };
  });
  document.querySelectorAll("[data-qbank-run]").forEach((btn) => {
    btn.onclick = async () => {
      if (mcqSandboxBusy) return;
      const qid = btn.dataset.qbankRun;
      const q = getAllMcqs().find((item) => item.id === qid);
      const code = mcqSandboxDraft[qid] ?? q?.code ?? "";
      mcqSandboxBusy = true;
      render();
      const res = await executeRawPython(code);
      mcqSandboxBusy = false;
      mcqSandboxOutput[qid] = res.error ? `✗ ${res.error}` : res.stdout || "(No output printed)";
      render();
    };
  });
}

const WORKER_SOURCE = `
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
let pyodideReadyPromise = null;
async function getPyodide() {
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/",
    });
  }
  return pyodideReadyPromise;
}
self.onmessage = async (event) => {
  const { source, name, tests } = event.data;
  try {
    const pyodide = await getPyodide();
    const payload = JSON.stringify({ source, name, tests });
    pyodide.globals.set("__payload_json", payload);
    const rawResult = await pyodide.runPythonAsync(\`
import json, os, sys, io

def __run_suite():
    data = json.loads(__payload_json)
    source = data["source"]
    func_name = data.get("name")
    tests = data.get("tests") or []

    for fname in ("practice.txt", "notes.txt", "quiz.txt"):
        if os.path.exists(fname):
            try:
                os.remove(fname)
            except Exception:
                pass

    if not func_name:
        buf = io.StringIO()
        old_out, old_err = sys.stdout, sys.stderr
        sys.stdout = buf
        sys.stderr = buf
        env = {}
        try:
            exec(source, env)
            return json.dumps({"stdout": buf.getvalue().rstrip("\\n")})
        except Exception as exc:
            out_so_far = buf.getvalue()
            err_msg = f"{type(exc).__name__}: {exc}"
            return json.dumps({"error": (out_so_far + "\\n" + err_msg).strip() if out_so_far else err_msg})
        finally:
            sys.stdout = old_out
            sys.stderr = old_err

    env = {}
    try:
        exec(source, env)
    except Exception as exc:
        return json.dumps({"error": f"{type(exc).__name__}: {exc}"})

    if func_name not in env or not callable(env[func_name]):
        return json.dumps({"error": f"Function '{func_name}' was not found or is not callable. Check your function name and indentation."})

    fn = env[func_name]
    results = []
    for args, expected in tests:
        for fname in ("practice.txt", "notes.txt", "quiz.txt"):
            if os.path.exists(fname):
                try:
                    os.remove(fname)
                except Exception:
                    pass
        try:
            call_args = json.loads(json.dumps(args))
            actual = fn(*call_args)
            passed = (actual == expected) and (type(actual) is type(expected) or (isinstance(actual, (int, float)) and isinstance(expected, (int, float)) and not isinstance(actual, bool) and not isinstance(expected, bool)))
            results.append({"pass": bool(passed), "expected": expected, "actual": repr(actual)})
        except Exception as exc:
            results.append({"pass": False, "expected": expected, "actual": None, "error": f"{type(exc).__name__}: {exc}"})
    return json.dumps({"results": results})

__run_suite()
\`);
    self.postMessage(JSON.parse(rawResult));
  } catch (err) {
    self.postMessage({ error: "Python runtime error: " + (err && err.message ? err.message : String(err)) });
  }
};
`;

function executeRawPython(source) {
  return executePython(source, { name: null, tests: [] });
}

function executePython(source, challenge) {
  return new Promise((resolve) => {
    const blobUrl = URL.createObjectURL(
      new Blob([WORKER_SOURCE], { type: "application/javascript" }),
    );
    const runner = new Worker(blobUrl);
    const timeout = setTimeout(
      () =>
        complete({
          error:
            "Execution took too long. Check for an infinite loop or retry after Python finishes downloading.",
        }),
      60000,
    );
    function complete(data) {
      clearTimeout(timeout);
      runner.terminate();
      URL.revokeObjectURL(blobUrl);
      resolve(data);
    }
    runner.onmessage = (event) => complete(event.data);
    runner.onerror = () =>
      complete({
        error: "Python could not load. Check your connection and try again.",
      });
    runner.postMessage({
      source,
      name: challenge.name,
      tests: challenge.tests,
    });
  });
}

function testOutput(data) {
  return (
    data.error ||
    data.results
      .map(
        (result, index) =>
          `${result.pass ? "✓" : "✗"} Test ${index + 1}: ${result.pass ? "passed" : result.error || "expected " + JSON.stringify(result.expected) + ", got " + result.actual}`,
      )
      .join("\n")
  );
}

async function run() {
  if (busy) return;
  const session = state.session;
  session.doneChallenges ??= [...session.passed];
  session.skipped ??= [];
  const id = session.challengeIds.find(
    (id) => !session.doneChallenges.includes(id),
  );
  const challenge = challenges[id];
  const source = document.querySelector("#code").value;
  session.drafts[id] = source;
  session.codingAttempts++;
  save();

  const isAlreadySkipped = session.skipped.includes(id);
  const invalidMsg = checkInvalidFastOrPaste(`daily_${id}`, isAlreadySkipped);
  if (invalidMsg) {
    lastTestOutput[id] = invalidMsg;
    toast("⚠ Invalid because it got copy-pasted!");
    render();
    return;
  }

  busy = true;
  render();
  const data = await executePython(source, challenge);
  busy = false;
  lastTestOutput[id] = testOutput(data);
  const passed =
    data.results?.length === challenge.tests.length &&
    data.results.every((result) => result.pass);

  // Only credit as passed if the user has NOT revealed/skipped the solution
  if (passed && !session.passed.includes(id) && !session.skipped.includes(id)) {
    session.passed.push(id);
    const cid = challenge.id || id;
    const hadHint = (session.codeHints[id] || 0) > 0;
    if (hadHint) {
      // Hint used: do NOT master, must repeat in future daily challenges without hints
      state.hintUsedCodes ??= [];
      if (!state.hintUsedCodes.includes(cid)) {
        state.hintUsedCodes.push(cid);
      }
      state.masteredCodes = (state.masteredCodes || []).filter((x) => x !== cid);
      toast("💡 Hint used on code challenge: will repeat in future rounds without hints.");
    } else {
      // Solved independently without hints!
      state.masteredCodes ??= [];
      if (!state.masteredCodes.includes(cid)) {
        state.masteredCodes.push(cid);
      }
      state.hintUsedCodes = (state.hintUsedCodes || []).filter((x) => x !== cid);
      toast("🌟 Code challenge solved independently! Mastered & completed.");
    }
    recordTopicAttempt(challenge.topic, true, challenge.chapter);
    save();
  }
  if (location.hash !== "#practice" || state.session !== session) return;
  render();
}

document.querySelector("#export").onclick = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "python-daily-progress-" + day() + ".json";
  a.click();
  URL.revokeObjectURL(url);
};

document.querySelector("#date").textContent = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  weekday: "short",
  day: "numeric",
  month: "long",
}).format(new Date());

window.onhashchange = () => {
  if (checkUrlSyncImport()) return;
  selected = null;
  render();
};

// Global interactive keyboard shortcuts for MCQs and Code Editors
window.addEventListener("keydown", (e) => {
  const tag = (e.target && e.target.tagName ? e.target.tagName : "").toLowerCase();

  // Cmd/Ctrl + Enter inside code editors runs Python tests immediately
  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
    if (e.target?.id === "code") {
      e.preventDefault();
      document.querySelector("#run")?.click();
      return;
    }
    if (e.target?.id === "ladder-code") {
      e.preventDefault();
      document.querySelector("#ladder-run")?.click();
      return;
    }
  }

  // Ignore regular single-key hotkeys while typing in inputs/textareas
  if (tag === "textarea" || tag === "input" || e.metaKey || e.ctrlKey || e.altKey) {
    return;
  }

  const key = e.key.toLowerCase();
  const optMap = { "1": 0, a: 0, "2": 1, b: 1, "3": 2, c: 2, "4": 3, d: 3 };
  if (key in optMap) {
    const idx = optMap[key];
    const optBtn =
      document.querySelector(`[data-option="${idx}"]`) ||
      document.querySelector(`[data-drill-option="${idx}"]`);
    if (optBtn && !optBtn.disabled) {
      e.preventDefault();
      optBtn.click();
    }
    return;
  }

  if (e.key === "Enter") {
    const actionBtn =
      document.querySelector("#check") ||
      document.querySelector("#next") ||
      document.querySelector("#drill-check") ||
      document.querySelector("#drill-next");
    if (actionBtn && !actionBtn.disabled) {
      e.preventDefault();
      actionBtn.click();
    }
    return;
  }

  if (key === "h") {
    const hintBtn =
      document.querySelector("#quiz-hint") ||
      document.querySelector("#drill-hint");
    if (hintBtn && !hintBtn.disabled) {
      e.preventDefault();
      hintBtn.click();
    }
  }
});

function init() {
  const synced = checkUrlSyncImport();
  if (!synced) {
    const rawHash = location.hash.replace(/^#/, "");
    if (!rawHash || rawHash === "today") {
      // If today's practice session is active, resume directly into it
      if (
        state.session &&
        state.session.date === day() &&
        state.session.phase !== "done"
      ) {
        location.hash = "practice";
        return;
      }
      // If user had a previously visited specific route (e.g. ladder, concepts, topic, progress)
      if (
        state.lastRoute &&
        state.lastRoute !== "#today" &&
        state.lastRoute !== "#" &&
        state.lastRoute !== ""
      ) {
        location.hash = state.lastRoute.replace(/^#/, "");
        return;
      }
    }
  }
  render();
}

init();
