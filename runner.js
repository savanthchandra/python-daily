/* Web Worker for executing Python 3 test cases via Pyodide */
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

    const rawResult = await pyodide.runPythonAsync(`
import json, os, traceback

def __run_suite():
    data = json.loads(__payload_json)
    source = data["source"]
    func_name = data["name"]
    tests = data["tests"]

    # Clean up temporary practice files before run
    for fname in ("practice.txt", "notes.txt", "quiz.txt"):
        if os.path.exists(fname):
            try:
                os.remove(fname)
            except Exception:
                pass

    env = {}
    try:
        exec(source, env)
    except Exception as exc:
        return json.dumps({
            "error": f"{type(exc).__name__}: {exc}"
        })

    if func_name not in env or not callable(env[func_name]):
        return json.dumps({
            "error": f"Function '{func_name}' was not found or is not callable. Check your function name and indentation."
        })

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
            # Copy list/dict args so in-place mutation doesn't corrupt display
            call_args = json.loads(json.dumps(args))
            actual = fn(*call_args)
            passed = (actual == expected) and (type(actual) is type(expected) or (isinstance(actual, (int, float)) and isinstance(expected, (int, float)) and not isinstance(actual, bool) and not isinstance(expected, bool)))
            results.append({
                "pass": bool(passed),
                "expected": expected,
                "actual": repr(actual)
            })
        except Exception as exc:
            results.append({
                "pass": False,
                "expected": expected,
                "actual": None,
                "error": f"{type(exc).__name__}: {exc}"
            })
    return json.dumps({"results": results})

__run_suite()
`);

    self.postMessage(JSON.parse(rawResult));
  } catch (err) {
    self.postMessage({
      error:
        "Python runtime error: " +
        (err && err.message ? err.message : String(err)),
    });
  }
};
