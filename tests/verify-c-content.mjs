// Verifies every piece of C content against the real compiler (same clang build and flags as the site).
//   node tests/verify-c-content.mjs [path/to/@yowasp/clang/gen/bundle.js]
// Checks: worked examples print their stated output; every MCQ's answer is what the code prints;
// every code lab / ladder solution passes all its tests; every starter compiles and does NOT pass.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bundle = process.argv[2] || path.join(root, "c/compiler/bundle.js");
const only = process.env.ONLY || ""; // e.g. ONLY=lad12 or ONLY=ch3

// Node can't fetch file URLs in the patched bundle, so prefer an unpatched @yowasp/clang if given.
const { runClang } = await import(path.resolve(bundle));

const ctx = vm.createContext({ console, TextEncoder, TextDecoder, WebAssembly, performance, crypto: globalThis.crypto, self: {}, PD_LANG: "c" });
const load = (f, extra = "") => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8") + extra, ctx, { filename: f });
load("c/handbook.js");
load("c/labs.js");
load("c/questions.js");
load("c/runner.js", "\nthis.cBuildSource = cBuildSource; this.cNormOut = cNormOut; this.cCleanDiagnostics = cCleanDiagnostics;");
load("c/exec-worker.js", "\nthis.runOnce = runOnce;");
const G = vm.runInContext("({handbookLessons, handbookQuestions, handbookProblems, curatedMcqBank, codingLadder, TOPIC_META})", ctx);

const FLAGS = ["-std=c11", "-O1", "-Wall", "-Wno-unused-variable", "-Wno-unused-but-set-variable", "-fno-color-diagnostics", "-fmessage-length=0", "-Wl,-z,stack-size=1048576", "-Wl,--stack-first"];
async function compile(src) {
  let err = "";
  const dec = new TextDecoder();
  try {
    const out = await runClang(["clang", ...FLAGS, "main.c", "-o", "main.wasm", "-lm"], { "main.c": src }, { stdout: (b) => b && (err += dec.decode(b)), stderr: (b) => b && (err += dec.decode(b)), fetchProgress: () => {} });
    return { ok: true, module: await WebAssembly.compile(out["main.wasm"]), diag: err };
  } catch (e) {
    return { ok: false, diag: err || String(e) };
  }
}

let fails = 0,
  checked = 0;
const fail = (id, msg) => {
  fails++;
  console.log(`✗ ${id}: ${msg}`);
};
const norm = (s) => ctx.cNormOut(s);

async function runRaw(src, stdin = "") {
  const c = await compile(ctx.cBuildSource(src, null));
  if (!c.ok) return { compileError: ctx.cCleanDiagnostics(c.diag) };
  const r = ctx.runOnce(c.module, { args: [], stdin, files: {} });
  return { out: r.stdout, err: r.runtimeError, warn: ctx.cCleanDiagnostics(c.diag) };
}

async function checkMcq(q) {
  if (only && !q.id.startsWith(only)) return;
  checked++;
  if (!q.options.includes(q.answer)) fail(q.id, "answer not among options");
  if (new Set(q.options).size !== q.options.length) fail(q.id, "duplicate options");
  const r = await runRaw(q.code);
  if (/^Compile error/.test(q.answer)) {
    if (!r.compileError) fail(q.id, `expected a compile error but it compiled; printed ${JSON.stringify(r.out)}`);
    return;
  }
  if (r.compileError) return fail(q.id, "compile error:\n" + r.compileError);
  if (r.err) return fail(q.id, "runtime error: " + r.err);
  if (norm(r.out) !== norm(q.answer)) fail(q.id, `answer ${JSON.stringify(q.answer)} but code prints ${JSON.stringify(r.out)}`);
  if (r.warn && !q.allowWarning) console.log(`  (warning in ${q.id}) ${r.warn.split("\n")[0]}`);
  for (const o of q.options) if (o !== q.answer && norm(o) === norm(q.answer)) fail(q.id, "a wrong option equals the answer after trimming");
}

async function checkProblem(p) {
  if (only && !p.id.startsWith(only)) return;
  checked++;
  if (!p.starter) fail(p.id, "missing starter");
  if (!p.solution) fail(p.id, "missing solution");
  if (p.kind === "function" && (!p.calls || p.calls.length !== p.tests.length)) fail(p.id, "calls and tests differ in length");
  const runAll = async (src) => {
    const c = await compile(ctx.cBuildSource(src, p));
    if (!c.ok) return { compileError: ctx.cCleanDiagnostics(c.diag) || c.diag };
    const res = p.tests.map((t, i) => {
      const r = ctx.runOnce(c.module, p.kind === "function" ? { args: [String(i)], stdin: "" } : { args: [], stdin: String(t[0] ?? ""), files: t[2] || p.files || {} });
      return { pass: !r.runtimeError && norm(r.stdout) === norm(t[1]), out: r.stdout, err: r.runtimeError };
    });
    return { res, warn: ctx.cCleanDiagnostics(c.diag) };
  };
  const sol = await runAll(p.solution);
  if (sol.compileError) return fail(p.id, "solution does not compile:\n" + sol.compileError);
  sol.res.forEach((r, i) => {
    if (!r.pass) fail(p.id, `solution fails test ${i + 1}: expected ${JSON.stringify(p.tests[i][1])}, got ${JSON.stringify(r.out)} ${r.err || ""}`);
  });
  if (sol.warn) console.log(`  (warning in ${p.id} solution) ${sol.warn.split("\n")[0]}`);
  const st = await runAll(p.starter);
  if (st.compileError) fail(p.id, "starter does not compile:\n" + st.compileError);
  else if (st.res.every((r) => r.pass)) fail(p.id, "starter already passes every test");
}

async function checkLesson(l) {
  if (only && l.id !== only) return;
  checked++;
  const r = await runRaw(l.code, l.stdin || "");
  if (r.compileError) return fail(l.id, "example does not compile:\n" + r.compileError);
  if (r.err) return fail(l.id, "example runtime error: " + r.err);
  if (norm(r.out) !== norm(l.output)) fail(l.id, `example output differs.\n  stated: ${JSON.stringify(l.output)}\n  actual: ${JSON.stringify(r.out)}`);
  if (r.warn) console.log(`  (warning in ${l.id}) ${r.warn.split("\n")[0]}`);
}

const allMcqs = [...G.handbookQuestions, ...G.curatedMcqBank];
const ids = new Set();
for (const x of [...allMcqs, ...G.handbookProblems, ...G.codingLadder]) {
  if (ids.has(x.id)) fail(x.id, "duplicate id");
  ids.add(x.id);
}
G.codingLadder.forEach((p, i) => {
  if (p.step !== i + 1) fail(p.id, `step ${p.step} at position ${i + 1}`);
});
for (const l of G.handbookLessons) await checkLesson(l);
for (const q of allMcqs) await checkMcq(q);
for (const p of [...G.handbookProblems, ...G.codingLadder]) await checkProblem(p);

const lv = [0, 1, 2].map((l) => G.curatedMcqBank.filter((q) => q.level === l).length);
console.log(`\nLessons ${G.handbookLessons.length} · checks ${G.handbookQuestions.length} · MCQs ${G.curatedMcqBank.length} (easy ${lv[0]}, medium ${lv[1]}, hard ${lv[2]}) · labs ${G.handbookProblems.length} · ladder ${G.codingLadder.length}`);
console.log(fails ? `\n${fails} problem(s) found in ${checked} items.` : `\nAll ${checked} items verified ✓`);
process.exit(fails ? 1 : 0);
