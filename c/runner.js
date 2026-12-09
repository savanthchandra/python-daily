/* C Daily · main-thread bridge to the in-browser C compiler.
   executeC(source, challenge) returns the same shape app.js expects from executePython:
     tests  -> { results: [{ pass, expected, actual, error }], warnings? }
     raw    -> { stdout } or { error }
   Challenge kinds:
     kind "function": you write a function; tests[i] = [shownInput, expectedOutput] and
                      calls[i] = C code that calls it and prints the result (hidden harness).
     kind "program":  you write main(); tests[i] = [stdin, expectedOutput]. */

const C_PRELUDE = "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <stdbool.h>\n#include <math.h>\n#include <ctype.h>\n#line 1 \"main.c\"\n";
const C_RUN_TIMEOUT_MS = 4000;

const cState = { compiler: null, exec: null, reqId: 0, pending: new Map(), execPending: new Map() };

function cStatusChanged() {
  if (typeof pdUpdatePyUi === "function") pdUpdatePyUi();
}

function cEnsureCompiler() {
  if (cState.compiler) return cState.compiler;
  const w = new Worker("c/compiler-worker.js", { type: "module" });
  w.onmessage = (event) => {
    const d = event.data || {};
    if (d.type === "progress") {
      pyStatus.progress = d.pct;
      return;
    }
    if (d.type === "ready") {
      pyStatus.ready = true;
      pyStatus.loading = false;
      pyStatus.error = false;
      pyStatus.progress = 100;
      cStatusChanged();
      return;
    }
    if (d.type === "loaderror") {
      pyStatus.loading = false;
      pyStatus.error = true;
      cStatusChanged();
      return;
    }
    const done = cState.pending.get(d.id);
    if (done) {
      cState.pending.delete(d.id);
      done(d);
    }
  };
  w.onerror = (e) => {
    console.warn("C compiler worker error", e);
    pyStatus.error = true;
    pyStatus.loading = false;
    cState.pending.forEach((done) => done({ ok: false, diagnostics: "The C compiler could not load. Check your connection and try again." }));
    cState.pending.clear();
    cState.compiler = null;
    cStatusChanged();
  };
  cState.compiler = w;
  return w;
}

function cMarkLoading() {
  if (pyStatus.ready || pyStatus.loading) return;
  pyStatus.loading = true;
  pyStatus.error = false;
  pyStatus.loadStart = performance.now();
  cStatusChanged();
}

function warmC() {
  if (pyStatus.ready || pyStatus.loading) return;
  cEnsureCompiler();
  cMarkLoading();
  cState.compiler.postMessage({ type: "warm" });
}

function cCompile(source) {
  return new Promise((resolve) => {
    cEnsureCompiler();
    cMarkLoading();
    const id = ++cState.reqId;
    cState.pending.set(id, resolve);
    cState.compiler.postMessage({ id, type: "compile", source });
  });
}

function cRun(module, runs) {
  return new Promise((resolve) => {
    if (!cState.exec) cState.exec = new Worker("c/exec-worker.js");
    const w = cState.exec;
    const id = ++cState.reqId;
    const timer = setTimeout(() => {
      // Most likely an infinite loop: throw this worker away (the compiler stays loaded).
      w.terminate();
      if (cState.exec === w) cState.exec = null;
      resolve({ timeout: true });
    }, C_RUN_TIMEOUT_MS * Math.max(1, runs.length));
    w.onmessage = (event) => {
      if (event.data.id !== id) return;
      clearTimeout(timer);
      resolve({ results: event.data.results });
    };
    w.postMessage({ id, module, runs });
  });
}

// Keep only diagnostics about the learner's file, and tidy clang's wording a little.
function cCleanDiagnostics(text) {
  const lines = String(text || "").split("\n");
  const kept = [];
  let skipping = false;
  for (const line of lines) {
    if (/^tests\.c:\d+/.test(line)) {
      skipping = true;
      continue;
    }
    if (/^main\.c:\d+/.test(line)) skipping = false;
    if (skipping) continue;
    if (/^\d+ (warning|error)s? generated\.?$/.test(line.trim())) continue;
    if (/^clang: error: linker command failed/.test(line)) continue;
    kept.push(line);
  }
  let out = kept.join("\n").trim();
  out = out.replace(/wasm-ld: error: .*undefined symbol: (\w+)/g, (m, sym) =>
    sym === "main" ? "error: no main() function found. Programs need int main(void) { ... }" : `error: '${sym}' is used but never defined (check the function name and spelling).`,
  );
  return out;
}

// Short snippets (quiz questions, sandboxes) may be just statements with no main():
// wrap them in int main(void) { ... } and keep their #include lines at the top.
// #line keeps compiler messages pointing at the learner's own line numbers.
function cWrapSnippet(source) {
  const head = C_PRELUDE.replace('#line 1 "main.c"\n', "");
  if (/\bmain\s*\(/.test(source)) return C_PRELUDE + source;
  const lines = source.split("\n");
  const directives = lines.filter((l) => /^\s*#/.test(l));
  const body = lines.map((l) => (/^\s*#/.test(l) ? "" : l));
  return head + directives.join("\n") + "\nint main(void) {\n#line 1 \"main.c\"\n" + body.join("\n") + "\n  return 0;\n}\n";
}

function cBuildSource(source, challenge) {
  if (!challenge || challenge.kind !== "function" || !Array.isArray(challenge.calls)) return cWrapSnippet(source);
  const cases = challenge.calls.map((call, i) => `    case ${i}: { ${call} } break;`).join("\n");
  // The learner's file may have its own main() for experimenting: rename it out of the way.
  return (
    C_PRELUDE.replace('#line 1 "main.c"\n', "") +
    "#define main __learner_main\n#line 1 \"main.c\"\n" +
    source +
    "\n#line 1 \"tests.c\"\n#undef main\n" +
    (challenge.harness || "") +
    "\nint main(int argc, char **argv) {\n  int __t = argc > 1 ? atoi(argv[1]) : -1;\n  switch (__t) {\n" +
    cases +
    "\n  }\n  fflush(stdout);\n  return 0;\n}\n"
  );
}

const cNormOut = (s) =>
  String(s ?? "")
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");

async function executeC(source, challenge) {
  pyStatus.activeRuns++;
  cStatusChanged();
  try {
    return await executeCInner(source, challenge);
  } finally {
    pyStatus.activeRuns = Math.max(0, pyStatus.activeRuns - 1);
    cStatusChanged();
  }
}

async function executeCInner(source, challenge) {
  const tests = (challenge && challenge.tests) || [];
  const isTestRun = tests.length > 0;
  const compiled = await cCompile(cBuildSource(source, challenge));
  const diag = cCleanDiagnostics(compiled.diagnostics);
  if (!compiled.ok) return { error: "✗ Compile error\n" + (diag || "The program did not compile.") };
  const warnings = diag ? "⚠ Compiler warnings\n" + diag : "";

  if (!isTestRun) {
    const run = await cRun(compiled.module, [{ args: [], stdin: (challenge && challenge.stdin) || "" }]);
    if (run.timeout) return { error: "Execution took too long (over 4 seconds). Check for an infinite loop, then run again." };
    const r = run.results[0];
    let text = r.stdout + (r.stderr ? (r.stdout && !r.stdout.endsWith("\n") ? "\n" : "") + r.stderr : "");
    text = text.replace(/\n$/, "");
    if (r.truncated) text += "\n… output cut off (too much printing: is a loop running forever?)";
    if (r.runtimeError) return { error: (text ? text + "\n" : "") + r.runtimeError, warnings };
    if (r.exitCode) text += `${text ? "\n" : ""}[program exited with code ${r.exitCode}]`;
    return { stdout: (warnings ? warnings + "\n\n" : "") + text };
  }

  const runs = tests.map((t, i) =>
    challenge.kind === "function" ? { args: [String(i)], stdin: "" } : { args: [], stdin: String(t[0] ?? ""), files: t[2] || challenge.files || {} },
  );
  const run = await cRun(compiled.module, runs);
  if (run.timeout) return { error: "Execution took too long (over 4 seconds per test). Check for an infinite loop, then run again." };
  const results = run.results.map((r, i) => {
    const expected = String(tests[i][1]);
    const actual = cNormOut(r.stdout);
    if (r.runtimeError) return { pass: false, expected, actual, error: r.runtimeError, input: tests[i][0] };
    const pass = actual === cNormOut(expected);
    return { pass, expected, actual, input: tests[i][0] };
  });
  return { results, warnings };
}

function executeRawC(source, stdin = "") {
  return executeC(source, { tests: [], stdin });
}

// Test report text for C (inputs/outputs are shown as plain text, not JSON).
function cTestOutput(data) {
  if (data.error) return data.error;
  const lines = data.results.map((r, i) => {
    if (r.pass) return `✓ Test ${i + 1}: passed`;
    const inp = r.input !== undefined && r.input !== "" ? `\n    input:    ${String(r.input).replace(/\n/g, "⏎ ")}` : "";
    if (r.error) return `✗ Test ${i + 1}: ${r.error}${inp}`;
    return `✗ Test ${i + 1}: wrong output${inp}\n    expected: ${r.expected.replace(/\n/g, "⏎ ")}\n    got:      ${(r.actual || "(nothing printed)").replace(/\n/g, "⏎ ")}`;
  });
  return (data.warnings ? data.warnings + "\n\n" : "") + lines.join("\n");
}

// "Example" box text for a C challenge.
function cExampleText(c) {
  const t = c.tests && c.tests[0];
  if (!t) return "";
  if (c.kind === "program") {
    const files = t[2] || c.files;
    const fileText = files
      ? Object.entries(files)
          .map(([name, text]) => `File ${name} contains:\n${text === "" ? "(empty)" : text}\n\n`)
          .join("")
      : "";
    return `${fileText}Example input (stdin):\n${t[0] === "" ? "(none)" : t[0]}\n\nExpected output:\n${t[1]}`;
  }
  return `Example call:\n${t[0]}\n\nExpected output:\n${t[1]}`;
}
