// Opens a page of this site in a dialog above the current page (dashboard, legal notice).
// Without JavaScript or <dialog> support the links stay plain links to the page.
// The framed page is loaded with ?embed, hides its own header and footer, and posts
// "binsho:close" when Esc is pressed inside it.
//
// opt.page   file name, e.g. "impressum.html"; every link to it outside a dialog opens the dialog
// opt.hash   address hash while the dialog is open, e.g. "impressum" (also opens it on page load)
// opt.wide   wide dialog (dashboard) instead of the reading width
// opt.text() current wording: { label, newTab, close }
// opt.key()  current settings (language, colour mode, text size); the frame reloads when they changed
function frameBox(opt) {
  const host = document.querySelector("main");
  const d = document.createElement("dialog");
  d.className = "framebox" + (opt.wide ? " wide" : "");
  d.innerHTML = '<div class="framebox-bar"><a target="_blank" rel="noopener"></a>'
    + '<button type="button" class="framebox-close" autofocus>✕</button></div><iframe></iframe>';
  host.appendChild(d);
  const tab = d.querySelector("a"), btn = d.querySelector("button"), frame = d.querySelector("iframe");
  let loaded = "";

  function open(anchor) {
    anchor = anchor || "";
    if (!d.showModal) { location.href = opt.page + anchor; return; }
    const src = opt.page + "?embed" + anchor;
    if (loaded !== opt.key() + src) { frame.src = src; loaded = opt.key() + src; }
    const t = opt.text();
    d.setAttribute("aria-label", t.label); frame.title = t.label;
    tab.textContent = t.newTab; tab.href = opt.page + anchor;
    btn.setAttribute("aria-label", t.close); btn.title = t.close;
    document.documentElement.classList.add("framebox-open");
    d.showModal();
    if (location.hash !== "#" + opt.hash) history.replaceState(null, "", "#" + opt.hash);
  }
  function close() { if (d.open) d.close(); }

  d.addEventListener("close", () => {
    if (!document.querySelector("dialog.framebox[open]")) document.documentElement.classList.remove("framebox-open");
    if (location.hash === "#" + opt.hash) history.replaceState(null, "", location.pathname + location.search);
  });
  d.addEventListener("click", e => { if (e.target === d) close(); });   // click on the dark backdrop
  btn.addEventListener("click", close);
  addEventListener("message", e => { if (e.data === "binsho:close" && e.source === frame.contentWindow) close(); });
  document.querySelectorAll('a[href^="' + opt.page + '"]').forEach(a => {
    if (a.closest("dialog")) return;
    a.addEventListener("click", e => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;   // new tab etc. stays a normal link
      e.preventDefault(); open(a.hash);
    });
  });
  if (location.hash === "#" + opt.hash) open();
  return { open, close };
}

// in the framed page (call in <head>): mark it as embedded and let Esc close the dialog around it
function frameBoxEmbedded() {
  if (!new URLSearchParams(location.search).has("embed")) return false;
  document.documentElement.classList.add("embed");
  addEventListener("keydown", e => { if (e.key === "Escape") parent.postMessage("binsho:close", "*"); });
  return true;
}
