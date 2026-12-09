/* C Daily · runs one compiled C program (wasm32-wasi) per request.
   A tiny WASI preview1 runtime: argv, stdin from a string, stdout/stderr captured,
   clocks, random, and an in-memory folder so fopen/fprintf/fgets work (File I/O chapter).
   The main thread kills this worker if a run takes too long (infinite loop). */

const ERR = { SUCCESS: 0, BADF: 8, EXIST: 20, INVAL: 28, ISDIR: 31, NOENT: 44, NOSYS: 52, NOTDIR: 54 };
const FT = { CHAR: 2, DIR: 3, FILE: 4 };
const OUT_LIMIT = 200000; // bytes; stops runaway printf loops from eating memory

class ProcExit extends Error {
  constructor(code) {
    super("exit " + code);
    this.code = code;
  }
}

function runOnce(module, { args = [], stdin = "", files = {} }) {
  const enc = new TextEncoder();
  const stdinBytes = enc.encode(stdin);
  let stdinPos = 0;
  const out = { stdout: [], stderr: [], outBytes: 0, truncated: false };
  // In-memory files: name -> Uint8Array
  const fsFiles = new Map(Object.entries(files).map(([k, v]) => [k, enc.encode(v)]));
  // fd table: 0,1,2 stdio, 3 = preopened "/" directory
  const fds = new Map([
    [0, { kind: "stdin" }],
    [1, { kind: "stdout" }],
    [2, { kind: "stderr" }],
    [3, { kind: "dir" }],
  ]);
  let nextFd = 4;
  let mem = null;
  const view = () => new DataView(mem.buffer);
  const bytes = () => new Uint8Array(mem.buffer);
  const readStr = (ptr, len) => new TextDecoder().decode(bytes().slice(ptr, ptr + len));
  const normPath = (p) =>
    p
      .split("/")
      .filter((s) => s && s !== ".")
      .join("/");

  const argv = ["main", ...args.map(String)];

  const wasi = {
    args_sizes_get(argcPtr, sizePtr) {
      const v = view();
      v.setUint32(argcPtr, argv.length, true);
      v.setUint32(sizePtr, argv.reduce((n, a) => n + enc.encode(a).length + 1, 0), true);
      return 0;
    },
    args_get(argvPtr, bufPtr) {
      const v = view();
      const b = bytes();
      argv.forEach((a, i) => {
        v.setUint32(argvPtr + i * 4, bufPtr, true);
        const e = enc.encode(a);
        b.set(e, bufPtr);
        b[bufPtr + e.length] = 0;
        bufPtr += e.length + 1;
      });
      return 0;
    },
    environ_sizes_get(cPtr, sPtr) {
      const v = view();
      v.setUint32(cPtr, 0, true);
      v.setUint32(sPtr, 0, true);
      return 0;
    },
    environ_get() {
      return 0;
    },
    clock_res_get(id, ptr) {
      view().setBigUint64(ptr, 1000n, true);
      return 0;
    },
    clock_time_get(id, precision, ptr) {
      const ns = id === 0 ? BigInt(Date.now()) * 1000000n : BigInt(Math.round(performance.now() * 1e6));
      view().setBigUint64(ptr, ns, true);
      return 0;
    },
    random_get(ptr, len) {
      crypto.getRandomValues(bytes().subarray(ptr, ptr + len));
      return 0;
    },
    sched_yield() {
      return 0;
    },
    proc_exit(code) {
      throw new ProcExit(code);
    },
    fd_prestat_get(fd, ptr) {
      if (fd !== 3) return ERR.BADF;
      const v = view();
      v.setUint8(ptr, 0);
      v.setUint32(ptr + 4, 1, true);
      return 0;
    },
    fd_prestat_dir_name(fd, ptr, len) {
      if (fd !== 3) return ERR.BADF;
      bytes()[ptr] = 47; // "/"
      return 0;
    },
    fd_fdstat_get(fd, ptr) {
      const f = fds.get(fd);
      if (!f) return ERR.BADF;
      const v = view();
      v.setUint8(ptr, f.kind === "dir" ? FT.DIR : f.kind === "file" ? FT.FILE : FT.CHAR);
      v.setUint16(ptr + 2, f.append ? 1 : 0, true);
      v.setBigUint64(ptr + 8, 0xffffffffffffffffn, true);
      v.setBigUint64(ptr + 16, 0xffffffffffffffffn, true);
      return 0;
    },
    fd_fdstat_set_flags() {
      return 0;
    },
    fd_write(fd, iovs, iovsLen, nPtr) {
      const f = fds.get(fd);
      if (!f) return ERR.BADF;
      const v = view();
      const b = bytes();
      let total = 0;
      const chunks = [];
      for (let i = 0; i < iovsLen; i++) {
        const p = v.getUint32(iovs + i * 8, true);
        const l = v.getUint32(iovs + i * 8 + 4, true);
        chunks.push(b.slice(p, p + l));
        total += l;
      }
      if (f.kind === "stdout" || f.kind === "stderr") {
        for (const c of chunks) {
          if (out.outBytes + c.length > OUT_LIMIT) {
            out.truncated = true;
            throw new ProcExit("output-limit");
          }
          out.outBytes += c.length;
          out[f.kind].push(c);
        }
      } else if (f.kind === "file") {
        let data = fsFiles.get(f.name) || new Uint8Array(0);
        for (const c of chunks) {
          const pos = f.append ? data.length : f.pos;
          if (pos + c.length > data.length) {
            const grown = new Uint8Array(pos + c.length);
            grown.set(data);
            data = grown;
          }
          data.set(c, pos);
          f.pos = pos + c.length;
        }
        fsFiles.set(f.name, data);
      } else return ERR.BADF;
      v.setUint32(nPtr, total, true);
      return 0;
    },
    fd_read(fd, iovs, iovsLen, nPtr) {
      const f = fds.get(fd);
      if (!f) return ERR.BADF;
      const v = view();
      const b = bytes();
      let total = 0;
      let src, pos;
      if (f.kind === "stdin") {
        src = stdinBytes;
        pos = stdinPos;
      } else if (f.kind === "file") {
        src = fsFiles.get(f.name) || new Uint8Array(0);
        pos = f.pos;
      } else return ERR.BADF;
      for (let i = 0; i < iovsLen; i++) {
        const p = v.getUint32(iovs + i * 8, true);
        const l = v.getUint32(iovs + i * 8 + 4, true);
        const n = Math.max(0, Math.min(l, src.length - pos));
        b.set(src.subarray(pos, pos + n), p);
        pos += n;
        total += n;
        if (n < l) break;
      }
      if (f.kind === "stdin") stdinPos = pos;
      else f.pos = pos;
      v.setUint32(nPtr, total, true);
      return 0;
    },
    fd_seek(fd, offset, whence, ptr) {
      const f = fds.get(fd);
      if (!f) return ERR.BADF;
      if (f.kind !== "file") return 70; // ESPIPE
      const size = (fsFiles.get(f.name) || []).length;
      const off = Number(offset);
      const base = whence === 0 ? 0 : whence === 1 ? f.pos : size;
      const np = base + off;
      if (np < 0) return ERR.INVAL;
      f.pos = np;
      view().setBigUint64(ptr, BigInt(np), true);
      return 0;
    },
    fd_tell(fd, ptr) {
      const f = fds.get(fd);
      if (!f || f.kind !== "file") return ERR.BADF;
      view().setBigUint64(ptr, BigInt(f.pos), true);
      return 0;
    },
    fd_close(fd) {
      if (!fds.has(fd)) return ERR.BADF;
      if (fd > 3) fds.delete(fd);
      return 0;
    },
    fd_sync() {
      return 0;
    },
    fd_datasync() {
      return 0;
    },
    fd_filestat_get(fd, ptr) {
      const f = fds.get(fd);
      if (!f) return ERR.BADF;
      writeStat(ptr, f.kind === "dir" ? FT.DIR : f.kind === "file" ? FT.FILE : FT.CHAR, f.kind === "file" ? (fsFiles.get(f.name) || []).length : 0);
      return 0;
    },
    path_filestat_get(fd, flags, pathPtr, pathLen, ptr) {
      const name = normPath(readStr(pathPtr, pathLen));
      if (!name) {
        writeStat(ptr, FT.DIR, 0);
        return 0;
      }
      if (!fsFiles.has(name)) return ERR.NOENT;
      writeStat(ptr, FT.FILE, fsFiles.get(name).length);
      return 0;
    },
    path_open(dirfd, dirflags, pathPtr, pathLen, oflags, rightsBase, rightsInh, fdflags, fdPtr) {
      const name = normPath(readStr(pathPtr, pathLen));
      if (!name) {
        const fd = nextFd++;
        fds.set(fd, { kind: "dir" });
        view().setUint32(fdPtr, fd, true);
        return 0;
      }
      const CREAT = 1,
        DIRECTORY = 2,
        EXCL = 4,
        TRUNC = 8;
      if (oflags & DIRECTORY) return ERR.NOTDIR;
      const exists = fsFiles.has(name);
      if (!exists && !(oflags & CREAT)) return ERR.NOENT;
      if (exists && oflags & CREAT && oflags & EXCL) return ERR.EXIST;
      if (!exists || oflags & TRUNC) fsFiles.set(name, new Uint8Array(0));
      const fd = nextFd++;
      fds.set(fd, { kind: "file", name, pos: 0, append: Boolean(fdflags & 1) });
      view().setUint32(fdPtr, fd, true);
      return 0;
    },
    path_unlink_file(fd, pathPtr, pathLen) {
      const name = normPath(readStr(pathPtr, pathLen));
      if (!fsFiles.has(name)) return ERR.NOENT;
      fsFiles.delete(name);
      return 0;
    },
    path_rename(fd, oldPtr, oldLen, fd2, newPtr, newLen) {
      const a = normPath(readStr(oldPtr, oldLen));
      const b = normPath(readStr(newPtr, newLen));
      if (!fsFiles.has(a)) return ERR.NOENT;
      fsFiles.set(b, fsFiles.get(a));
      fsFiles.delete(a);
      return 0;
    },
    poll_oneoff() {
      return ERR.NOSYS;
    },
  };
  function writeStat(ptr, type, size) {
    const v = view();
    for (let i = 0; i < 64; i += 8) v.setBigUint64(ptr + i, 0n, true);
    v.setUint8(ptr + 16, type);
    v.setBigUint64(ptr + 24, 1n, true);
    v.setBigUint64(ptr + 32, BigInt(size), true);
  }
  // Anything a program imports that we did not write answers "not supported".
  const imports = {
    wasi_snapshot_preview1: new Proxy(wasi, {
      get: (t, k) => (k in t ? t[k] : () => ERR.NOSYS),
    }),
  };

  let exitCode = 0;
  let runtimeError = null;
  const instance = new WebAssembly.Instance(module, imports);
  mem = instance.exports.memory;
  try {
    instance.exports._start();
  } catch (e) {
    if (e instanceof ProcExit) exitCode = e.code;
    else runtimeError = friendlyTrap(e);
  }
  const dec = (parts) => {
    const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0;
    for (const p of parts) {
      all.set(p, o);
      o += p.length;
    }
    return new TextDecoder().decode(all);
  };
  const filesOut = {};
  fsFiles.forEach((v, k) => (filesOut[k] = new TextDecoder().decode(v)));
  return {
    stdout: dec(out.stdout),
    stderr: dec(out.stderr),
    exitCode: exitCode === "output-limit" ? 0 : exitCode,
    truncated: out.truncated,
    runtimeError,
    files: filesOut,
  };
}

function friendlyTrap(e) {
  const m = String((e && e.message) || e);
  if (/out of bounds|memory access/i.test(m))
    return "Runtime error: memory access out of bounds (a crash, like a segmentation fault). Check array indexes and pointers.";
  if (/divide by zero|division by zero/i.test(m)) return "Runtime error: integer division by zero.";
  if (/call stack|stack overflow|too much recursion/i.test(m))
    return "Runtime error: stack overflow. Is a recursive function missing its base case?";
  if (/unreachable/i.test(m)) return "Runtime error: the program aborted (abort(), a failed assert, or a crash).";
  if (/integer overflow/i.test(m)) return "Runtime error: integer overflow while converting a number.";
  return "Runtime error: " + m;
}

self.onmessage = (event) => {
  const { id, module, runs } = event.data;
  const results = [];
  for (const r of runs) {
    try {
      results.push(runOnce(module, r));
    } catch (e) {
      results.push({ stdout: "", stderr: "", exitCode: 1, runtimeError: friendlyTrap(e), files: {} });
    }
  }
  self.postMessage({ id, results });
};
