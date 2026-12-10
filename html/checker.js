/* HTML Daily · checks the learner's page.
   executeHtml(source, challenge) returns the same shape app.js expects from executePython:
     tests -> { results: [{ pass, label, error }], warnings? }  or  { error } if the tags are broken
     raw   -> { stdout } (the sandbox's "Check" button)
   A test is [label, fn]. fn(d, src, win) gets the parsed document, the raw source and, when the
   challenge sets render: true, the window of a hidden rendered copy (for computed styles).
   It returns true to pass, or a message saying what is wrong.
   Browsers silently repair broken HTML, so htmlLint() reads the raw source to find real mistakes. */

const HTML_VOID = new Set("area base br col embed hr img input link meta param source track wbr".split(" "));
// End tags the HTML standard lets you leave out. We only warn about these.
const HTML_OPTIONAL_END = new Set("p li dt dd option optgroup tr td th thead tbody tfoot caption colgroup html head body".split(" "));
const HTML_RAW_TEXT = new Set(["script", "style", "textarea", "title"]);
const HTML_OBSOLETE = { big: "CSS font-size", center: "CSS text-align", font: "CSS", strike: "<s> or <del>", tt: "<code>", marquee: "CSS", frame: "<iframe>", frameset: "<iframe>", acronym: "<abbr>" };
const HTML_TAGS = new Set(
  ("a abbr address area article aside audio b base bdi bdo blockquote body br button canvas caption cite code col colgroup data datalist dd del details dfn dialog div dl dt em embed fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header hgroup hr html i iframe img input ins kbd label legend li link main map mark menu meta meter nav noscript object ol optgroup option output p param picture pre progress q rp rt ruby s samp script search section select slot small source span strong style sub summary sup svg table tbody td template textarea tfoot th thead time title tr track u ul var video wbr " +
    Object.keys(HTML_OBSOLETE).join(" ")).split(" "),
);
// A <p> is closed automatically by any of these, so they can't sit inside one.
const HTML_CLOSES_P = new Set("address article aside blockquote details div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr main menu nav ol p pre search section table ul".split(" "));
// Opening one of these closes an open sibling, e.g. <li> closes the previous <li>.
const HTML_SIBLING_CLOSES = { li: ["li"], dt: ["dt", "dd"], dd: ["dt", "dd"], option: ["option"], optgroup: ["option", "optgroup"], tr: ["td", "th", "tr"], td: ["td", "th"], th: ["td", "th"], thead: ["caption", "colgroup"], tbody: ["td", "th", "tr", "thead", "tbody"], tfoot: ["td", "th", "tr", "tbody", "thead"], body: ["head"] };
const HTML_SCOPE = new Set(["table", "ul", "ol", "dl", "select", "div", "section", "article", "main"]);

function htmlLint(source) {
  const errors = [], warnings = [], stack = [], ids = new Map();
  const lineAt = (i) => source.slice(0, i).split("\n").length;
  const err = (i, m) => errors.push({ line: lineAt(i), message: m });
  const warn = (i, m) => warnings.push({ line: lineAt(i), message: m });
  const unclosed = (el) =>
    HTML_OPTIONAL_END.has(el.tag) ? warn(el.at, `<${el.tag}> has no closing </${el.tag}>. Browsers allow it, but close it to keep your page clear.`) : err(el.at, `<${el.tag}> is never closed. Add </${el.tag}>.`);
  let i = 0;
  while (i < source.length) {
    const lt = source.indexOf("<", i);
    if (lt < 0) break;
    if (source.startsWith("<!--", lt)) {
      const end = source.indexOf("-->", lt + 4);
      if (end < 0) {
        err(lt, "This comment is never closed. End it with -->.");
        break;
      }
      i = end + 3;
      continue;
    }
    if (source[lt + 1] === "!") {
      const end = source.indexOf(">", lt);
      if (!/^<!doctype\s+html/i.test(source.slice(lt))) err(lt, "Unknown <! tag. The doctype is written <!doctype html>.");
      i = end < 0 ? source.length : end + 1;
      continue;
    }
    const m = /^<(\/?)([a-zA-Z][^\s/>]*)/.exec(source.slice(lt));
    if (!m) {
      warn(lt, "A plain < in text should be written &lt;.");
      i = lt + 1;
      continue;
    }
    const closing = Boolean(m[1]);
    const tag = m[2].toLowerCase();
    // Walk to the closing ">", respecting quoted attribute values.
    let j = lt + m[0].length, quote = "", quoteAt = 0;
    for (; j < source.length; j++) {
      const ch = source[j];
      if (quote) {
        if (ch === quote) quote = "";
      } else if ((ch === '"' || ch === "'") && /=\s*$/.test(source.slice(lt, j))) {
        quote = ch;
        quoteAt = j;
      } else if (ch === ">" || ch === "<") break;
    }
    if (quote) {
      err(quoteAt, `The ${quote} that starts here is never closed in <${tag}>.`);
      break;
    }
    if (source[j] !== ">") {
      err(lt, `<${m[1]}${tag} is missing its closing >.`);
      i = Math.max(j, lt + 1);
      continue;
    }
    const attrText = source.slice(lt + m[0].length, j);
    i = j + 1;
    if (!HTML_TAGS.has(tag) && !tag.includes("-") && !stack.some((e) => e.tag === "svg")) {
      err(lt, `<${tag}> is not an HTML tag. Check the spelling.`);
      if (!closing) stack.push({ tag, at: lt });
      else if (stack.at(-1)?.tag === tag) stack.pop();
      continue;
    }
    if (closing) {
      if (HTML_VOID.has(tag)) {
        err(lt, `</${tag}> is not needed: <${tag}> is an empty element and has no closing tag.`);
        continue;
      }
      const at = stack.map((e) => e.tag).lastIndexOf(tag);
      if (at < 0) {
        err(lt, `</${tag}> has no matching <${tag}> that is still open.`);
        continue;
      }
      // Anything still open inside it was closed in the wrong order, or not at all.
      const inner = stack.splice(at).slice(1).reverse();
      for (const el of inner) {
        if (HTML_OPTIONAL_END.has(el.tag)) unclosed(el);
        else err(lt, `</${tag}> comes before <${el.tag}> (line ${lineAt(el.at)}) is closed. Close the inner tag first.`);
      }
      continue;
    }
    // ----- opening tag -----
    if (HTML_OBSOLETE[tag]) warn(lt, `<${tag}> is obsolete. Use ${HTML_OBSOLETE[tag]} instead.`);
    const attrs = new Map();
    const re = /([^\s"'<>/=]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;
    let a;
    while ((a = re.exec(attrText))) {
      const name = a[1].toLowerCase();
      if (attrs.has(name)) warn(lt, `<${tag}> has ${name} twice. Only the first one counts.`);
      else attrs.set(name, a[2] ? a[2].replace(/^["']|["']$/g, "") : "");
    }
    if (attrs.has("id")) {
      const id = attrs.get("id");
      if (ids.has(id)) warn(lt, `id="${id}" is used twice (first on line ${ids.get(id)}). An id must be unique.`);
      else ids.set(id, lineAt(lt));
    }
    if (tag === "img" && !attrs.has("alt")) warn(lt, "<img> has no alt text. Describe the picture for people who can't see it.");
    if (HTML_CLOSES_P.has(tag)) {
      const p = stack.map((e) => e.tag).lastIndexOf("p");
      if (p >= 0 && !stack.slice(p).some((e) => ["button", "td", "th", "caption", "object"].includes(e.tag))) {
        if (tag === "p") warn(stack[p].at, "This <p> is not closed before the next <p> starts.");
        else err(lt, `<${tag}> can't go inside a <p>. Close the paragraph with </p> first.`);
        stack.splice(p);
      }
    }
    if (HTML_SIBLING_CLOSES[tag]) {
      while (stack.length && HTML_SIBLING_CLOSES[tag].includes(stack.at(-1).tag) && !HTML_SCOPE.has(stack.at(-1).tag)) unclosed(stack.pop());
    }
    if (HTML_VOID.has(tag)) continue;
    if (HTML_RAW_TEXT.has(tag)) {
      const close = new RegExp(`</${tag}\\s*>`, "i").exec(source.slice(i));
      if (!close) {
        err(lt, `<${tag}> is never closed. Add </${tag}>.`);
        return { errors, warnings };
      }
      i += close.index + close[0].length;
      continue;
    }
    if (/\/$/.test(attrText.trim()) && !stack.some((e) => e.tag === "svg") && tag !== "svg") warn(lt, `<${tag} /> does not close itself in HTML. Write <${tag}></${tag}>.`);
    stack.push({ tag, at: lt });
  }
  stack.reverse().forEach(unclosed);
  const byLine = (x, y) => x.line - y.line;
  return { errors: errors.sort(byLine), warnings: warnings.sort(byLine) };
}

const htmlParse = (source) => new DOMParser().parseFromString(source, "text/html");

/* Render a page in a hidden frame (no scripts) and hand its window to fn. */
async function htmlWithRendered(source, fn) {
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = "position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0";
  const loaded = new Promise((resolve) => {
    frame.onload = resolve;
    setTimeout(resolve, 3000); // a slow image must not hang the checks
  });
  frame.srcdoc = htmlPreviewDoc(source);
  document.body.appendChild(frame);
  try {
    await loaded;
    return await fn(frame.contentWindow);
  } finally {
    frame.remove();
  }
}

function htmlReport(list, icon) {
  return list.map((x) => `${icon} Line ${x.line}: ${x.message}`).join("\n");
}

async function executeHtml(source, challenge) {
  const lint = htmlLint(source);
  const warnings = htmlReport(lint.warnings, "⚠");
  const tests = (challenge && challenge.tests) || [];
  if (lint.errors.length) return { error: "Fix these tags first:\n" + htmlReport(lint.errors, "✗") + (warnings ? "\n" + warnings : "") };
  if (!tests.length) return { stdout: warnings || "✓ No tag mistakes found. Your page is shown in the preview." };
  const d = htmlParse(source);
  const runAll = (win) =>
    tests.map(([label, check]) => {
      let out;
      try {
        out = check(d, source, win);
      } catch (e) {
        out = "Could not check this: " + e.message;
      }
      return { pass: out === true, label, error: out === true ? "" : typeof out === "string" ? out : "Not found yet." };
    });
  const results = challenge.render ? await htmlWithRendered(source, runAll) : runAll(null);
  return { results, warnings };
}

function htmlTestOutput(data) {
  if (data.error) return data.error;
  const lines = data.results.map((r) => (r.pass ? `✓ ${r.label}` : `✗ ${r.label}\n    ${r.error}`));
  return lines.join("\n") + (data.warnings ? "\n\nPassing is fine, but tidy these up:\n" + data.warnings : "");
}

const htmlExampleText = (c) => c.tests.map(([label]) => "• " + label).join("\n");

/* ---------- Check builders used by html/labs.js and html/questions.js ---------- */
const htmlTidy = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const htmlMatch = (want, got) => (want instanceof RegExp ? want.test(got) : want === got);
const htmlShow = (want) => (want instanceof RegExp ? "the right value" : `"${want}"`);
const T = {
  // n: exact count; "2+" style minimum
  has(sel, label, n) {
    return [label, (d) => {
      const got = d.querySelectorAll(sel).length;
      if (n === undefined) return got > 0 || `I can't find ${sel}.`;
      const min = typeof n === "string" ? parseInt(n, 10) : null;
      return (min !== null ? got >= min : got === n) || `Found ${got}, need ${min !== null ? "at least " + min : "exactly " + n}.`;
    }];
  },
  none: (sel, label) => [label, (d) => !d.querySelector(sel) || `Remove ${sel}.`],
  text(sel, want, label) {
    return [label, (d) => {
      const els = [...d.querySelectorAll(sel)];
      if (!els.length) return `I can't find ${sel}.`;
      return els.some((e) => htmlMatch(want, htmlTidy(e.textContent))) || (want instanceof RegExp ? "The text isn't right yet." : `The text should be "${want}", but it is "${htmlTidy(els[0].textContent)}".`);
    }];
  },
  // every listed text, in order
  texts(sel, wants, label) {
    return [label, (d) => {
      const got = [...d.querySelectorAll(sel)].map((e) => htmlTidy(e.textContent));
      return (got.length === wants.length && wants.every((w, i) => htmlMatch(w, got[i]))) || `Expected ${wants.join(", ")}; got ${got.join(", ") || "nothing"}.`;
    }];
  },
  attr(sel, name, want, label) {
    return [label, (d) => {
      const els = [...d.querySelectorAll(sel)];
      if (!els.length) return `I can't find ${sel}.`;
      if (want === undefined) return els.every((e) => htmlTidy(e.getAttribute(name))) || `Every ${sel} needs a ${name} that isn't empty.`;
      const got = els.find((e) => e.hasAttribute(name));
      return els.some((e) => e.hasAttribute(name) && htmlMatch(want, e.getAttribute(name))) || (got ? `${name} should be ${htmlShow(want)}, but it is "${got.getAttribute(name)}".` : `${sel} has no ${name} attribute.`);
    }];
  },
  // the tag is really typed in the source (the browser adds <html>, <head>, <body>, <tbody> by itself)
  typed: (re, label, msg) => [label, (d, src) => re.test(src.replace(/<!--[\s\S]*?-->/g, "")) || msg || "I can't find it in your code."],
  before: (a, b, label) => [label, (d) => {
    const x = d.querySelector(a), y = d.querySelector(b);
    if (!x || !y) return `I can't find ${x ? b : a}.`;
    return Boolean(x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING) || `${a} should come before ${b}.`;
  }],
  // every control has a label: <label for>, or wrapped in <label>
  labelled: (sel, label) => [label, (d) => {
    const els = [...d.querySelectorAll(sel)];
    if (!els.length) return `I can't find ${sel}.`;
    const bad = els.find((e) => !(e.labels && [...e.labels].some((l) => htmlTidy(l.textContent))));
    return !bad || `<${bad.tagName.toLowerCase()}${bad.id ? ` id="${bad.id}"` : bad.name ? ` name="${bad.name}"` : ""}> has no label. Match the label's for with its id.`;
  }],
  // computed style (the challenge needs render: true); ready for the CSS chapters
  style: (sel, prop, want, label) => [label, (d, src, win) => {
    const el = win.document.querySelector(sel);
    if (!el) return `I can't find ${sel}.`;
    const got = win.getComputedStyle(el).getPropertyValue(prop);
    return htmlMatch(want, got) || `${prop} is ${got}, not ${htmlShow(want)}.`;
  }],
  fn: (label, f) => [label, f],
  page: () => [
    T.typed(/^\s*<!doctype html>/i, "Starts with <!doctype html>", "The first line should be <!doctype html>."),
    T.typed(/<html[\s>][\s\S]*<head[\s>][\s\S]*<\/head>[\s\S]*<body[\s>][\s\S]*<\/body>[\s\S]*<\/html>/i, "Has <html>, with <head> and then <body> inside", "Write html, head and body, and close each one."),
  ],
};
