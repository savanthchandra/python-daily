/* HTML Daily · live preview.
   Shows the learner's page in a sandboxed frame. The frame gets NO script permission, so nothing
   typed here can run code or reach the saved progress. */

// Pictures, sound and video used in the exercises live in html/samples/.
const HTML_SAMPLES = new URL("html/samples/", document.baseURI).href;

function htmlPreviewDoc(source) {
  const d = htmlParse(source);
  d.querySelectorAll("script, base, meta[http-equiv]").forEach((e) => e.remove());
  // Embedded sites need scripts, which the preview never allows: show where they would be.
  d.querySelectorAll("iframe, object, embed").forEach((e) => {
    const box = d.createElement("div");
    const h = /^\d+$/.test(e.getAttribute("height") || "") ? e.getAttribute("height") : "150";
    const w = /^\d+$/.test(e.getAttribute("width") || "") ? e.getAttribute("width") : "300";
    box.setAttribute("style", `display:inline-flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;max-width:100%;width:${w}px;height:${h}px;background:#e8ece6;color:#33413a;border:1px dashed #7c8b82;font:13px sans-serif;padding:8px`);
    box.textContent = `Embedded page: ${e.getAttribute("title") || e.getAttribute("src") || "no src yet"} (works on a real page, not in this preview)`;
    e.replaceWith(box);
  });
  const base = d.createElement("base");
  base.href = HTML_SAMPLES;
  d.head.prepend(base);
  return "<!doctype html>\n" + d.documentElement.outerHTML;
}

function htmlMakePreview(getSource, { label = "Live preview", height } = {}) {
  const box = document.createElement("div");
  box.className = "html-preview";
  box.innerHTML = `<div class="hp-bar"><span class="hp-dots" aria-hidden="true"><i></i><i></i><i></i></span><b class="hp-title"></b><span class="hp-label"></span></div>
    <iframe sandbox="allow-same-origin allow-forms" title=""></iframe><div class="hp-note" role="status" hidden></div>`;
  box.querySelector(".hp-label").textContent = label;
  const frame = box.querySelector("iframe");
  const note = box.querySelector(".hp-note");
  frame.title = label;
  if (height) frame.style.height = height + "px";
  const say = (t) => {
    note.hidden = !t;
    note.textContent = t;
  };
  let last = null;
  const update = (force) => {
    const source = getSource();
    if (source === last && !force) return;
    last = source;
    say("");
    box.querySelector(".hp-title").textContent = htmlTidy(htmlParse(source).title) || "Untitled page";
    frame.srcdoc = htmlPreviewDoc(source);
  };
  frame.addEventListener("load", () => {
    const d = frame.contentDocument;
    // If something did navigate the frame away, go back to the learner's page.
    if (!d || !/^about:(srcdoc|blank)/.test(d.URL)) return update(true);
    d.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      e.preventDefault();
      const href = a.getAttribute("href");
      if (href.startsWith("#")) {
        const to = href === "#" ? d.documentElement : d.getElementById(decodeURIComponent(href.slice(1)));
        if (to) to.scrollIntoView();
        say(to ? "" : `No element has id="${href.slice(1)}" yet.`);
      } else say(`This link opens ${href}${a.target === "_blank" ? " in a new tab" : ""}.`);
    });
    d.addEventListener("submit", (e) => {
      e.preventDefault();
      const pairs = [...new FormData(e.target)].map(([k, v]) => `${k}=${typeof v === "string" ? v : v.name || "(no file)"}`);
      say(pairs.length ? `Form sent: ${pairs.join(" & ")}` : "Form sent, but empty: inputs need a name attribute to be included.");
    });
  });
  update();
  return { box, update };
}

/* Called after every render (see pdMountInspectors in enhance.js). */
function htmlMountPreviews(app) {
  // Next to each editor: updates while typing.
  app.querySelectorAll(PD_EDITORS).forEach((ta) => {
    if (ta.dataset.preview) return;
    ta.dataset.preview = "1";
    const small = ta.matches("#mcq-sandbox-code, [data-qbank-editor]");
    const p = htmlMakePreview(() => ta.value, small ? { height: 130 } : {});
    ta.after(p.box);
    let timer;
    ta.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => p.box.isConnected && p.update(), 250);
    });
    // "Load solution" buttons set the value without an input event.
    ta.addEventListener("change", () => p.update());
  });
  app.querySelectorAll("[data-html-lesson]").forEach((el) => {
    if (el.firstChild) return;
    const lesson = handbookLessons.find((l) => l.id === el.dataset.htmlLesson);
    if (lesson) el.append(htmlMakePreview(() => lesson.code, { label: "index.html", height: 260 }).box);
  });
  // After answering a question, show what its markup really does.
  app.querySelectorAll(".quiz .feedback").forEach((fb) => {
    const pre = app.querySelector(".quiz .panel > pre");
    if (!pre || fb.querySelector(".html-preview") || !/<[a-z!]|&\w+;/i.test(pre.textContent)) return;
    fb.append(htmlMakePreview(() => pre.textContent, { label: "How the browser shows it", height: 130 }).box);
  });
}

// Nothing to download: the browser itself is the runtime.
function warmHtml() {
  pyStatus.ready = true;
  pyStatus.loading = false;
  pyStatusChanged();
}
