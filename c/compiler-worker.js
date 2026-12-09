/* C Daily · compiles C to WebAssembly in the browser with clang (YoWASP build, see compiler/NOTICE.md).
   Loaded as a module worker. First use downloads ~23 MB once; the browser caches it after that. */
import { runClang } from "./compiler/bundle.js";

const FLAGS = [
  "-std=c11",
  "-O1",
  "-Wall",
  "-Wno-unused-variable",
  "-Wno-unused-but-set-variable",
  "-fno-color-diagnostics",
  "-fmessage-length=0",
  // Bigger stack for recursion, placed first so an overflow crashes instead of corrupting data.
  "-Wl,-z,stack-size=1048576",
  "-Wl,--stack-first",
];

let warmed = null;
const progress = (e) => {
  if (e && e.totalLength) self.postMessage({ type: "progress", pct: (100 * e.doneLength) / e.totalLength });
};

function warm() {
  // Running clang once forces the toolchain download + compile; later runs are fast.
  warmed ??= runClang(["clang", "--version"], {}, { stdout: () => {}, stderr: () => {}, fetchProgress: progress })
    .then(() => self.postMessage({ type: "ready" }))
    .catch((e) => {
      warmed = null;
      self.postMessage({ type: "loaderror", error: String((e && e.message) || e) });
      throw e;
    });
  return warmed;
}

async function compile(source) {
  let stderr = "";
  const dec = new TextDecoder();
  const collect = (b) => {
    if (b) stderr += dec.decode(b, { stream: true });
  };
  try {
    const out = await runClang(["clang", ...FLAGS, "main.c", "-o", "main.wasm", "-lm"], { "main.c": source }, { stdout: collect, stderr: collect, fetchProgress: progress });
    return { ok: true, wasm: out["main.wasm"], diagnostics: stderr };
  } catch (e) {
    if (e && typeof e.code === "number") return { ok: false, diagnostics: stderr || `clang exited with code ${e.code}` };
    return { ok: false, diagnostics: "Compiler error: " + String((e && e.message) || e) };
  }
}

self.onmessage = async (event) => {
  const { id, type, source } = event.data || {};
  if (type === "warm") {
    warm().catch(() => {});
    return;
  }
  try {
    await warm();
  } catch (e) {
    self.postMessage({ id, ok: false, diagnostics: "The C compiler could not load. Check your connection and try again." });
    return;
  }
  const res = await compile(source);
  let module = null;
  if (res.ok) {
    try {
      module = await WebAssembly.compile(res.wasm);
    } catch (e) {
      self.postMessage({ id, ok: false, diagnostics: "Could not load the compiled program: " + e.message });
      return;
    }
  }
  self.postMessage({ id, ok: res.ok, module, diagnostics: res.diagnostics });
};
