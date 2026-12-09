# In-browser C compiler

The files in this folder are the LLVM/Clang toolchain compiled to WebAssembly by the
[YoWASP](https://yowasp.org) project (`@yowasp/clang` 22.0.0-git20695-13).

- LLVM and Clang are licensed under the **Apache License 2.0 with LLVM Exceptions**:
  https://llvm.org/LICENSE.txt
- The YoWASP packaging (`bundle.js`) is distributed under the ISC license by its authors:
  https://github.com/YoWASP/clang

Changes made for C Daily:

- `llvm.core.wasm` and the resource bundle are gzip-compressed (`.gz`), and `bundle.js` was patched
  to decompress them in the browser with `DecompressionStream`.
- `llvm-resources.tar.gz` was trimmed to the C headers and the wasm32 runtime only (C++ headers
  and other targets removed) to keep the download small.
