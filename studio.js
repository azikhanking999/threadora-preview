/* Threadora design studio: a full-screen workspace, separate from the order page.
   Tools on the left rail (Product, Text, Upload, Art, Decoration, Label and packing, Notes) open a panel next to it.
   The panels are built from the SAME state object as the order page (config.js create(), cfg.mount): one source of truth.
   Every garment colour is its own "colourway design" (st.cw[colourId] = { items: { viewId: [layers] }, from }); a design can be copied to other colours.
   A decoration place counts as chosen exactly when artwork sits on its view, so the places are worked out from the artwork (syncPlacements).
   The drawing is SVG, built on the shared artwork code in site.js (ThrArt). Test mode: nothing is uploaded; artwork stays in this browser.
   Sizes shown in cm are approximate (1 unit = 0.25 cm). Layout in the manner of the Inkfold studio, written fresh for Threadora. */
(function () {
  "use strict";
  var D = window.THR, F = window.Flats, Q = window.ThrQuote, C = window.ThrConfig, Art = window.ThrArt, Draft = window.ThrDraft, U = window.ThrUI;
  var CM = F.CM, LAST = "thr.studio.sku", HMAX = 80;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return C.esc(s); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function uid() { return "i" + Math.random().toString(36).slice(2, 9); }
  function cm(u) { return (u * CM).toFixed(1).replace(/\.0$/, ""); }
  function skipTmp(k, v) { return k.charAt(0) === "_" ? undefined : v; }
  function clone(o) { return JSON.parse(JSON.stringify(o, skipTmp)); }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = function () { return window.matchMedia("(max-width:860px)").matches; };

  var FONTS = Art.FONTS, FG = Art.FONTGROUPS, LIB = Art.LIB, LIBCATS = Art.LIBCATS, SHAPES = Art.SHAPES, fontOf = Art.fontOf;
  /* ink palette: our garment colours, so every ink has a Pantone reference to print under it */
  var PAL = ["black", "white", "charcoal", "grey", "navy", "royal", "sky", "teal", "forest", "kelly", "lime", "red", "burgundy", "coral", "pink", "orange", "gold", "yellow", "sand", "purple"].map(function (id) { return D.colour(id); }).filter(Boolean);

  var ICO = {
    garment: '<path d="M8 3 3 6l2 4 2-1v11h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0Z"/>',
    text: '<path d="M5 7V4h14v3M12 4v16M9 20h6"/>',
    upload: '<path d="M12 16V4m0 0L8 8m4-4 4 4M4 16v4h16v-4"/>',
    art: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
    deco: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    note: '<path d="M6 3h9l4 4v14H6Z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    save: '<path d="M5 3h12l3 3v15H5Z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
    undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
    redo: '<path d="m15 14 5-5-5-5m5 5H10a6 6 0 0 0 0 12h3"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',
    center: '<path d="M12 3v18M7 8h10v3H7zM9 14h6v3H9z"/>',
    flip: '<path d="M12 3v18M8 7 3 12l5 5V7Zm8 0 5 5-5 5V7Z"/>',
    up: '<path d="m6 14 6-6 6 6"/>', down: '<path d="m6 10 6 6 6-6"/>',
    copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 0 1 1-1h9"/>',
    trash: '<path d="M5 7h14M10 7V4h4v3m-7 0 1 13h8l1-13"/>',
    zin: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6M11 8v6"/>',
    zout: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12 5 5 9-10"/>'
  };
  function ico(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[n] + '</svg>'; }

  /* ---------- state ---------- */
  var st = { sku: "", view: "front", sel: null, cw: {}, tool: "deco", step: 1, zoom: 1, from: "direct", back: "", fg: "Bold", lc: "shapes", pc: "", ok: { spelling: false, colours: false, placement: false }, offerOff: false, hadArt: false, added: false, vp: false, inkx: [], pmsNote: "" };
  var IMG = {};              // ref -> { src, asp, name, bytes }
  var hist = [], at = -1, cfg = null, ctx = null, sumEl = null, justAdded = null, guides = { x: false, y: false }, ptr = null, popOpen = false, fontReady = {};

  function cat() { return cfg.cat; }
  function kind() { return cfg.state.kind; }
  function dsku() { return cfg.drawSku; }
  function cur() { return cfg.shown() || "_"; }
  function hex() { return cfg.shownHex(); }
  function hexOf(c) { return c && c !== "_" ? U.colourInfo(c).hex : "#F6F5F1"; }
  function views() { return F.views(kind(), dsku()); }
  function viewDef(id) { var v = views(); for (var i = 0; i < v.length; i++) if (v[i].id === id) return v[i]; return v[0]; }
  function ent(c) { c = c || cur(); return st.cw[c] || (st.cw[c] = { items: {}, from: "" }); }
  function list(vid, c) { var e = ent(c); vid = vid || st.view; return e.items[vid] || (e.items[vid] = []); }
  function find(id) { var l = list(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function sel() { return st.sel ? find(st.sel) : null; }
  function artCount(c) { var n = 0, e = st.cw[c]; if (e) Object.keys(e.items).forEach(function (v) { n += (e.items[v] || []).length; }); return n; }
  function totalItems() { return artCount(cur()); }
  function allArt() { return cfg.state.colours.some(function (c) { return artCount(c) > 0; }) || (!cfg.state.colours.length && artCount("_") > 0); }
  function sigOf(c) { return Art.sig((st.cw[c] || {}).items); }
  function colourName(c) { return U.colourInfo(c).name; }
  function inkDefault() { return F.lum(hex()) < .36 ? D.colour("white").hex : D.colour("black").hex; }
  function measure(it) { return Art.measure(it, IMG); }
  function corners(it) { return Art.corners(it, IMG); }
  function area() { return viewDef(st.view).area; }
  function overflows(vid, c) {
    var a = viewDef(vid).area, over = false;
    list(vid, c).forEach(function (it) { Art.corners(it, IMG).forEach(function (p) { if (Math.abs(p[0]) > a.w / 2 + 2 || Math.abs(p[1]) > a.h / 2 + 2) over = true; }); });
    return over;
  }
  function usedImgs() { var u = {}; Object.keys(st.cw).forEach(function (c) { var it = st.cw[c].items; Object.keys(it).forEach(function (k) { it[k].forEach(function (x) { if (x.ref && IMG[x.ref]) u[x.ref] = IMG[x.ref]; }); }); }); return u; }
  function chosenCw() { var o = {}, cs = cfg.state.colours.length ? cfg.state.colours : ["_"]; cs.forEach(function (c) { o[c] = ent(c); }); return o; }
  function design() { var d = { v: 2, cw: st.cw, imgs: usedImgs(), cur: cur(), ok: st.ok, inkx: st.inkx, pmsNote: st.pmsNote }; if (st.vp) { d.view = st.view; d.vp = 1; } return d; }
  /* nothing can be placed until a method is chosen: decoration comes first */
  function gated() { return cfg.state.deco === "none"; }

  /* a view the chosen method cannot decorate, with the reason (empty when it can) */
  function limit(v) {
    var s = cfg.state;
    if (!C.placementFor(cat(), v, F.isBottom(kind()))) return "No decoration place on this view.";
    if (s.deco === "screen" && s.cat === "caps" && v.id !== "front") return "Screen print on a cap is limited to the front panel. Use embroidery.";
    return "";
  }

  /* ---------- colourway designs ---------- */
  function syncCw() {
    var cs = cfg.state.colours; cs.forEach(function (c) { ent(c); });
    Object.keys(st.cw).forEach(function (c) { if (cs.indexOf(c) < 0 && !(c === "_" && !cs.length) && !artCount(c)) delete st.cw[c]; });
  }
  function cloneItems(items) { var o = {}; Object.keys(items || {}).forEach(function (v) { o[v] = items[v].map(function (it) { var c = clone(it); c.id = uid(); return c; }); }); return o; }
  function copyDesign(src, dst) { if (src === dst || !st.cw[src]) return; st.cw[dst] = { items: cloneItems(st.cw[src].items), from: src }; }
  function cwState(c) {
    var n = artCount(c); if (!n) return { s: "blank", n: 0 };
    var first = cfg.state.colours.filter(function (x) { return artCount(x) && sigOf(x) === sigOf(c); })[0];
    if (first && first !== c) return { s: "same", n: n, of: first };
    return { s: "own", n: n };
  }
  /* "Same as <colour>": a copy was made and nothing has changed since */
  function sameTag(c) { var e = st.cw[c]; return e && e.from && artCount(c) && st.cw[e.from] && cfg.state.colours.indexOf(e.from) > -1 && sigOf(e.from) === sigOf(c) ? e.from : ""; }

  /* ---------- history and saving ---------- */
  function snap() {
    var s = cfg.state;
    return JSON.stringify({ cw: st.cw, ix: st.inkx, c: { colours: s.colours, shown: s.shown, deco: s.deco, placements: s.placements, label: s.label, pack: s.pack } }, skipTmp);
  }
  function save() {
    if (!cfg) return;
    Draft.setDesign(st.sku, design());
    cfg.save(true);
    try { localStorage.setItem(LAST, st.sku); } catch (e) { }
  }
  /* the places of the order are the views that carry artwork (any colour); left chest when the front art is small and to one side */
  function syncPlacements() {
    var s = cfg.state;
    if (allArt() && s.deco !== "none") {
      var cw = {}; (s.colours.length ? s.colours : ["_"]).forEach(function (c) { cw[c] = ent(c); });
      s.placements = cfg.inferPlacements({ cw: cw, imgs: IMG }); st.hadArt = true;
    } else if (st.hadArt && !allArt()) { s.placements = []; st.hadArt = false; }
    cfg.refresh();
  }
  function commit() {
    syncCw(); syncPlacements();
    var s = snap(); if (hist[at] === s) { chrome(); return; }
    hist = hist.slice(0, at + 1); hist.push(s); if (hist.length > HMAX) hist.shift(); at = hist.length - 1; save(); chrome(); drawViews(); drawOffer(); refreshDx();
  }
  function restore(s) {
    var d = JSON.parse(s), cs = cfg.state; st.cw = d.cw; st.inkx = d.ix || [];
    cs.colours = d.c.colours; cs.shown = d.c.shown; cs.deco = d.c.deco; cs.placements = d.c.placements; cs.label = d.c.label; cs.pack = d.c.pack;
    Object.keys(cs.sizes).forEach(function (k) { if (cs.colours.indexOf(k) < 0) delete cs.sizes[k]; });
    var vs = views().map(function (v) { return v.id; }); if (vs.indexOf(st.view) < 0) st.view = vs[0];
    st.sel = null; cfg.colourChanged(); cfg.redraw(); save(); renderAll();
  }
  function undo() { if (at > 0) { at--; restore(hist[at]); } }
  function redo() { if (at < hist.length - 1) { at++; restore(hist[at]); } }

  /* ---------- the board ---------- */
  var board = $("#board"), raf = 0;
  function plBoxes(vid) {
    var s = cfg.state; if (s.deco === "none" || !s.placements.length) return "";
    /* the main place of a view is the dashed print area itself: only the small ones (left chest) get their own box */
    var main = C.placementFor(cfg.cat, viewDef(vid), F.isBottom(kind())), ids = s.placements.filter(function (id) { return id !== main && C.viewForPlacement(cat(), kind(), dsku(), id) && C.viewForPlacement(cat(), kind(), dsku(), id).id === vid; });
    if (!ids.length) return "";
    try { var m = F.svg(kind(), { fill: "#fff", view: vid, sku: dsku(), placements: ids }).match(/<g class="pl"[\s\S]*?<\/g>/g); return m ? m.join("") : ""; } catch (e) { return ""; }
  }
  function overlayMarkup(it, ppu) {
    var c = corners(it), s = (small() ? 8 : 11) / ppu, d = "M" + c.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L") + "Z", out = '<path class="sel-box" d="' + d + '"/>';
    var tc = [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2], up = [tc[0] - it.x, tc[1] - it.y], len = Math.hypot(up[0], up[1]) || 1, rp = [tc[0] + up[0] / len * 26 / ppu, tc[1] + up[1] / len * 26 / ppu];
    out += '<line class="sel-box" x1="' + tc[0].toFixed(1) + '" y1="' + tc[1].toFixed(1) + '" x2="' + rp[0].toFixed(1) + '" y2="' + rp[1].toFixed(1) + '"/>';
    c.forEach(function (p) { out += '<circle class="h h--s" data-h="s" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + s + '"/>'; });
    out += '<circle class="h h--r" data-h="r" cx="' + rp[0].toFixed(1) + '" cy="' + rp[1].toFixed(1) + '" r="' + s + '"/>';
    return out;
  }
  function boardMarkup(ppu) {
    var v = viewDef(st.view), a = v.area, over = overflows(st.view), lim = limit(v) || gated();
    var s = Art.flatG(kind(), dsku(), st.view, hex()) + '<g class="plG">' + plBoxes(st.view) + '</g><g class="areaG" transform="translate(' + a.cx + " " + a.cy + ") rotate(" + a.rot + ')">';
    s += '<rect class="area' + (over ? " over" : "") + (lim ? " lim" : "") + '" x="' + (-a.w / 2) + '" y="' + (-a.h / 2) + '" width="' + a.w + '" height="' + a.h + '" rx="3"/>';
    list(st.view).forEach(function (it) { s += Art.itemMarkup(it, IMG, justAdded === it.id ? "new" : ""); });
    if (guides.x) s += '<line class="guide" x1="0" y1="' + (-a.h / 2) + '" x2="0" y2="' + (a.h / 2) + '"/>';
    if (guides.y) s += '<line class="guide" x1="' + (-a.w / 2) + '" y1="0" x2="' + (a.w / 2) + '" y2="0"/>';
    if (st.sel && find(st.sel)) s += overlayMarkup(find(st.sel), ppu || 2);
    return s + "</g>";
  }
  /* 100% fits the whole view, widened if the print area would otherwise sit outside it; zoom goes in on the print area */
  /* the whole-garment view of this kind: the front when there is one, otherwise the view with the widest frame */
  function mainView() {
    var vs = views(), best = vs[0], bs = 0;
    for (var i = 0; i < vs.length; i++) if (vs[i].id === "front") return vs[i];
    vs.forEach(function (v) { var q = v.vb.split(/\s+/).map(Number), s = q[2] * q[3]; if (s > bs) { bs = s; best = v; } });
    return best;
  }
  function viewBoxFor(v) {
    var p = v.vb.split(/\s+/).map(Number), a = v.area, r = Math.abs(a.rot || 0) * Math.PI / 180, full = mainView().vb.split(/\s+/).map(Number);
    var hw = (Math.abs(Math.cos(r)) * a.w + Math.abs(Math.sin(r)) * a.h) / 2 + 10, hh = (Math.abs(Math.sin(r)) * a.w + Math.abs(Math.cos(r)) * a.h) / 2 + 10;
    var x0 = Math.min(p[0], a.cx - hw), y0 = Math.min(p[1], a.cy - hh), x1 = Math.max(p[0] + p[2], a.cx + hw), y1 = Math.max(p[1] + p[3], a.cy + hh);
    var bx = x0, by = y0, bw = x1 - x0, bh = y1 - y0;
    /* a close-up view (waistband, sleeve) is opened out so the garment around it still shows */
    var mw = full[2] * .55, mh = full[3] * .55;
    if (bw < mw) { bx -= (mw - bw) / 2; bw = mw; } if (bh < mh) { by -= (mh - bh) / 2; bh = mh; }
    /* breathing room round the garment, a little more on top where the floating controls sit */
    var pd = bw * .05, tp = small() ? bh * .16 : bh * .07; bx -= pd; bw += pd * 2; by -= tp; bh += tp + bh * .04;
    if (st.zoom > 1) { var w = bw / st.zoom, h = bh / st.zoom; bx = clamp(a.cx - w / 2, x0, x1 - w); by = clamp(a.cy - h / 2, y0, y1 - h); bw = w; bh = h; }
    return [bx, by, bw, bh].map(function (n) { return n.toFixed(1); }).join(" ");
  }
  function renderStage() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0; if (!cfg) return;
      var v = viewDef(st.view);
      board.setAttribute("viewBox", viewBoxFor(v)); board.style.setProperty("--fill", hex());
      var ctm = board.getScreenCTM(), ppu = ctm ? ctm.a : 2;
      board.innerHTML = boardMarkup(ppu);
      justAdded = null;
      var c = cat(); $("#stagewrap").style.setProperty("--stage", c.dye);
      board.classList.toggle("dk", F.lum(hex()) < .36);
      board.setAttribute("aria-label", v.name + " view of " + cfg.state.name + ", " + colourName(cur()) + ", " + list(st.view).length + (list(st.view).length === 1 ? " layer" : " layers"));
      chrome();
    });
  }

  /* ---------- pointer: move, resize, rotate ---------- */
  function local(e) {
    var g = board.querySelector(".areaG"); if (!g) return { x: 0, y: 0 };
    var p = board.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    var q = p.matrixTransform(g.getScreenCTM().inverse()); return { x: q.x, y: q.y };
  }
  board.addEventListener("pointerdown", function (e) {
    if (e.button > 0) return;
    var h = e.target.closest(".h"), it = e.target.closest(".it");
    if (h) {
      var s0 = sel(); if (!s0) return; e.preventDefault();
      var p = local(e);
      ptr = { mode: h.getAttribute("data-h"), id: s0.id, d0: Math.hypot(p.x - s0.x, p.y - s0.y) || 1, sc0: s0.sc, moved: false };
    } else if (it) {
      var id = it.getAttribute("data-id"), was = st.sel; st.sel = id; var s1 = find(id); e.preventDefault();
      var p2 = local(e); ptr = { mode: "move", id: id, dx: s1.x - p2.x, dy: s1.y - p2.y, moved: false };
      if (was !== id) { selChanged(); } renderStage();
    } else { if (st.sel) { st.sel = null; selChanged(); renderStage(); } return; }
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp, { once: true }); window.addEventListener("pointercancel", onUp, { once: true });
  });
  /* the panel shows the selected item's controls: redraw it when the selection changes */
  function selChanged() { if (st.step === 1 && ["text", "upload", "art"].indexOf(st.tool) > -1) drawPanel(); chrome(); }
  function onMove(e) {
    if (!ptr) return; var it = find(ptr.id); if (!it) return; var p = local(e), a = viewDef(st.view).area; ptr.moved = true;
    if (ptr.mode === "move") {
      var x = p.x + ptr.dx, y = p.y + ptr.dy; guides.x = guides.y = false;
      if (Math.abs(x) < 3) { x = 0; guides.x = true; } if (Math.abs(y) < 3) { y = 0; guides.y = true; }
      it.x = clamp(x, -a.w / 2, a.w / 2); it.y = clamp(y, -a.h / 2, a.h / 2);
    } else if (ptr.mode === "s") {
      var d = Math.hypot(p.x - it.x, p.y - it.y), b = measure(it); it.sc = clamp(ptr.sc0 * d / ptr.d0, 0.05, Math.max(a.w, a.h) * 1.4 / Math.min(b.w, b.h) * 1.1);
    } else if (ptr.mode === "r") {
      var ang = Math.atan2(p.y - it.y, p.x - it.x) * 180 / Math.PI + 90; if (ang > 180) ang -= 360;
      if (e.shiftKey || Math.abs(((ang % 45) + 45) % 45) < 4 || Math.abs(((ang % 45) + 45) % 45 - 45) < 4) ang = Math.round(ang / 45) * 45;
      it.rot = ang;
    }
    renderStage(); syncSel();
  }
  function onUp() {
    window.removeEventListener("pointermove", onMove); var m = ptr && ptr.moved; ptr = null; guides.x = guides.y = false;
    if (m) commit(); renderStage();
  }

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if ($("#ask")) { closeAsk(); return; }
      if (popOpen) { closeCol(true); return; }
      if (small() && $("#sx").classList.contains("sheet-open") && !st.sel) { setSheet(false); return; }
      var t0 = (e.target.tagName || "").toLowerCase();
      if (st.sel && t0 !== "select") { st.sel = null; selChanged(); renderStage(); return; }
    }
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    var it = sel(), k = e.key;
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
    if (!it || st.step !== 1) return;
    if (e.target.closest && e.target.closest("button, a, [role=tab]") && k.indexOf("Arrow") === 0) return;
    if (k === "Delete" || k === "Backspace") { e.preventDefault(); removeSel(); }
    else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === "d") { e.preventDefault(); dupSel(); }
    else if (k.indexOf("Arrow") === 0) { e.preventDefault(); var n = e.shiftKey ? 5 : 1; if (k === "ArrowLeft") it.x -= n; if (k === "ArrowRight") it.x += n; if (k === "ArrowUp") it.y -= n; if (k === "ArrowDown") it.y += n; renderStage(); commitSoon(); }
  });
  var cst = 0; function commitSoon() { clearTimeout(cst); cst = setTimeout(commit, 400); }

  /* ---------- adding and editing layers ---------- */
  function put(it) {
    if (gated()) { toast("Choose how it is decorated first."); setTool("deco"); return null; }
    var lim = limit(viewDef(st.view)); if (lim) { toast(lim); return null; }
    list().push(it); st.sel = it.id; justAdded = it.id; commit(); drawPanel(); renderStage(); return it;
  }
  function fitText(it) { var a = area(); it._bb = null; var b = measure(it); it.sc = clamp(a.w * .72 / b.w, .2, 4); if (b.h * it.sc > a.h * .8) it.sc = a.h * .8 / b.h; }
  function addText(str) {
    var it = { id: uid(), type: "text", text: str || "Your text", font: "Bricolage Grotesque", fill: inkDefault(), stroke: "", sw: 0, x: 0, y: 0, sc: 1, rot: 0, flip: false, arc: 0, sp: 0 };
    var loaded = !!fontReady[it.font]; fitText(it);
    /* the first measure may use a fallback font: fit again once the real font is loaded, unless the buyer has already resized it */
    if (!loaded) { var s0 = it.sc; ensureFont(it.font, function () { if (it.sc === s0 && find(it.id)) { fitText(it); s0 = it.sc; commit(); renderStage(); syncSel(); } }); }
    return put(it);
  }
  function addShape(id) {
    var a = area(), it = { id: uid(), type: "shape", shape: id, fill: F.lum(hex()) < .36 ? D.colour("gold").hex : D.colour("red").hex, stroke: "", sw: 0, x: 0, y: 0, sc: Math.min(a.w, a.h) * .4 / 100, rot: 0, flip: false };
    return put(it);
  }
  function addImage(file) {
    function bad(m) { var e2 = $("#upl-err"); if (e2) e2.textContent = m; }
    if (gated()) { toast("Choose how it is decorated first."); setTool("deco"); return; }
    var err = $("#upl-err"); if (err) err.textContent = "";
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(file.type)) return bad("Add a PNG, JPG or SVG picture here. AI, PDF and TIFF originals go in the original file slot below.");
    if (file.size > 6 * 1048576) return bad("That file is over 6 MB. Try a smaller picture.");
    var fr = new FileReader();
    fr.onerror = function () { bad("We could not read that file."); };
    fr.onload = function () {
      var img = new Image();
      img.onerror = function () { bad("That picture could not be opened."); };
      img.onload = function () {
        var src = fr.result, w = img.naturalWidth || 100, h = img.naturalHeight || 100;
        if (file.type !== "image/svg+xml") {
          var k = Math.min(1, 700 / Math.max(w, h)), cv = document.createElement("canvas"); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
          cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); src = cv.toDataURL(file.type === "image/jpeg" ? "image/jpeg" : "image/png", .88);
        }
        var ref = uid(); IMG[ref] = { src: src, asp: h / w, name: file.name, bytes: file.size };
        var a = area(), sc = Math.min(a.w * .7 / 100, a.h * .7 / (100 * h / w));
        if (!put({ id: uid(), type: "img", ref: ref, name: file.name, x: 0, y: 0, sc: sc, rot: 0, flip: false, ko: false })) delete IMG[ref];
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function removeId(id) { st.cw[cur()].items[st.view] = list().filter(function (x) { return x.id !== id; }); if (st.sel === id) st.sel = null; commit(); drawPanel(); renderStage(); }
  function removeSel() { var it = sel(); if (it) removeId(it.id); }
  function dupId(id) { st.sel = id; var it = sel(); if (!it) return; var c = clone(it); c.id = uid(); c.x += 8; c.y += 8; put(c); }
  function dupSel() { var it = sel(); if (it) dupId(it.id); }
  function layerId(id, dir) { var l = list(), it = find(id); if (!it) return; var i = l.indexOf(it), j = clamp(i + dir, 0, l.length - 1); if (i === j) return; l.splice(i, 1); l.splice(j, 0, it); commit(); renderStage(); drawPanel(); }
  function layer(dir) { var it = sel(); if (it) layerId(it.id, dir); }
  function flipSel() { var it = sel(); if (it) { it.flip = !it.flip; commit(); renderStage(); } }
  function centreSel() { var it = sel(); if (it) { it.x = 0; it.y = 0; commit(); renderStage(); } }
  function ensureFont(name, then) {
    if (fontReady[name]) return then && then();
    var f = fontOf(name);
    (document.fonts && document.fonts.load ? document.fonts.load(f.w + ' 40px "' + name + '"') : Promise.resolve()).then(function () { fontReady[name] = 1; Object.keys(st.cw).forEach(function (c) { Object.keys(st.cw[c].items).forEach(function (v) { st.cw[c].items[v].forEach(function (it) { if (it.font === name) it._bb = null; }); }); }); if (then) then(); renderStage(); drawViews(); }, function () { if (then) then(); });
  }

  /* ---------- the bar under the drawing (only with a selection), status line, top bar ---------- */
  function drawBar() {
    var it = sel(), b = $("#bar");
    function btn(act, name, label) { return '<button class="sx-ib" type="button" data-bar="' + act + '" title="' + label + '" aria-label="' + label + '">' + ico(name, 18) + "</button>"; }
    b.hidden = !(st.step === 1 && it);
    if (b.hidden) { b.innerHTML = ""; return; }
    b.innerHTML = btn("centre", "center", "Center") + btn("up", "up", "Bring forward") + btn("down", "down", "Send back") + btn("flip", "flip", "Flip") + btn("dup", "copy", "Copy") + btn("del", "trash", "Delete");
  }
  $("#bar").addEventListener("click", function (e) {
    var b = e.target.closest("[data-bar]"); if (!b) return; var a = b.getAttribute("data-bar");
    ({ centre: centreSel, flip: flipSel, up: function () { layer(1); }, down: function () { layer(-1); }, dup: dupSel, del: removeSel })[a]();
  });
  function status() {
    var it = sel(), over = overflows(st.view), v = viewDef(st.view), a = v.area, lim = limit(v), h = "", n = list().length;
    var pre = cfg.state.colours.length > 1 ? colourName(cur()) + ": " : "";
    if (gated()) h = "Choose how it is decorated first. The dashed boxes show where artwork can go.";
    else if (lim) h = lim;
    else if (over) h = "Some artwork is outside the print area.";
    else if (it) h = "Selected: " + Art.layerName(it, IMG) + ". Drag it, or use the dots to resize and turn.";
    else if (!n) h = "Add text or art to start. The dashed box is the printable area.";
    else h = n + (n === 1 ? " layer" : " layers") + " on the " + v.name.toLowerCase() + ". The dashed box is the printable area.";
    var el = $("#status"); el.textContent = pre + h + " About " + cm(a.w) + " x " + cm(a.h) + " cm."; el.classList.toggle("bad", over || (!!lim && !gated()));
    var desc = views().map(function (w) { var l = list(w.id); return w.name + ": " + (l.length ? l.map(function (x) { return Art.layerName(x, IMG); }).join(", ") : "no layers"); }).join(". ");
    $("#board-desc").textContent = "Layers on the garment, " + colourName(cur()) + ". " + desc + ".";
  }
  var STEPS = ["Design", "Sizes", "Preview", "Quote"], NEXT = ["Next: sizes", "Next: preview", "Next: price and cart", "Review tech pack and add"];
  function chrome() {
    if (!cfg) return;
    $("#undo").disabled = at <= 0; $("#redo").disabled = at >= hist.length - 1;
    $("#stepper").innerHTML = STEPS.map(function (n, i) { return '<li><button type="button" data-step="' + (i + 1) + '"' + (st.step === i + 1 ? ' aria-current="step"' : "") + (st.step > i + 1 ? ' class="done"' : "") + '><b>' + (i + 1) + '</b><span>' + n + '</span></button></li>'; }).join("");
    $("#sx-name").textContent = cfg.state.name;
    var go = $("#next"), ord = st.from === "order" && st.step === 1;
    go.innerHTML = '<span class="sx-long">' + (ord ? "Save and continue" : NEXT[st.step - 1]) + '</span><span class="sx-short">' + (ord ? "Continue" : st.step === 4 ? "Review" : "Next") + '</span>';
    $("#tp").href = cfg.techUrl();
    var cn = U.colourInfo(cur() === "_" ? "" : cur()), n = cfg.state.colours.length;
    $("#colsw").style.setProperty("--c", cn.hex); $("#colsw").classList.toggle("cs--none", !!cn.noHex);
    $("#colname").textContent = cn.name; $("#colpms").textContent = cn.pms && cn.pms !== cn.name ? cn.pms : "";
    $("#colcount").textContent = n > 1 ? n + " colours" : "";
    $("#colbtn").setAttribute("aria-label", "Colour being designed: " + U.colourText(cur()) + (n > 1 ? ", " + n + " colours" : "") + ". Change colour or copy designs");
    status(); drawBar();
  }
  $("#stepper").addEventListener("click", function (e) { var b = e.target.closest("[data-step]"); if (b) setStep(+b.getAttribute("data-step")); });
  $("#undo").innerHTML = ico("undo"); $("#redo").innerHTML = ico("redo"); $("#fresh").innerHTML = ico("reset"); $("#save-i").innerHTML = ico("save", 18); $("#tp-i").innerHTML = ico("note", 18);
  $("#zin").innerHTML = ico("zin", 20); $("#zout").innerHTML = ico("zout", 20); $("#colx").innerHTML = ico("x", 18);
  $("#undo").addEventListener("click", undo); $("#redo").addEventListener("click", redo);
  $("#fresh").addEventListener("click", startOver);
  $("#save").addEventListener("click", function () { save(); toast("Saved in this browser."); });
  $("#tp").addEventListener("click", function () { save(); });
  function startOver() {
    if (!allArt()) { toast("Nothing to clear yet."); return; }
    ask("Clear all artwork from every colour? You can undo this.", "Clear all", function () { st.cw = {}; IMG = {}; syncCw(); st.sel = null; st.offerOff = false; commit(); drawViews(); drawPanel(); renderStage(); toast("Cleared. Undo brings it back."); });
  }
  function backUrl() {
    var b = st.back; if (/^[a-z\-]+\.html(\?[A-Za-z0-9_=&%.\-]*)?$/i.test(b)) return b;
    return cfg.state.custom ? "custom.html?cat=" + cfg.state.cat : "product.html?sku=" + encodeURIComponent(cfg.state.sku);
  }
  /* the order goes through the tech pack gate (config.js addToQuote): the dialog opens, and afterAdd runs when the buyer approves */
  function addToQuote() {
    save(); var v = cfg.validate(); if (v.errors.length) { toast(v.errors[0]); return; }
    if (!cfg.addToQuote()) toast(cfg.validate().errors[0] || "We could not add this to your cart.");
  }
  function afterAdd() { st.added = true; toast("Added to your cart."); if (st.step === 4) drawPanel(); }
  /* PRICE display only: placeholder prices from pricing.js, live on the Sizes, Preview and Quote steps */
  function priceBoxHtml(compact) {
    var P = D.pricing; if (!P || !P.enabled || !U.priceBox) return "";
    var s = cfg.state, line = Object.assign({}, s, { design: s.deco !== "none" ? { cw: st.cw, imgs: IMG } : null, destination: P.destination() });
    return U.priceBox(P.price(line), compact ? { compact: true, ship: false } : { id: "dest-studio" });
  }
  function drawPrice() {
    var a = $("#m-price"), b = $("#pv-price"); if (a) a.innerHTML = priceBoxHtml(false); if (b) b.innerHTML = priceBoxHtml(true);
  }
  window.addEventListener("thr:dest", function () { drawPrice(); var d = $("#dest-studio"); if (d) d.focus(); });
  $("#next").addEventListener("click", function () {
    save();
    if (st.from === "order" && st.step === 1) { location.href = backUrl(); return; }
    if (st.step === 1) { setStep(2); return; }
    if (st.step === 2) { var v = cfg.validate(); if (v.errors.length) { toast(v.errors[0]); return; } setStep(3); return; }
    if (st.step === 3) { if (allArt() && !(st.ok.spelling && st.ok.colours && st.ok.placement)) { toast("Tick the spelling, colours and placement checks first."); return; } setStep(4); return; }
    addToQuote();
  });
  function zoom(n) { st.zoom = clamp(Math.round(n * 10) / 10, 1, 3); $("#zfit").textContent = Math.round(st.zoom * 100) + "%"; renderStage(); }
  $("#zin").addEventListener("click", function () { zoom(st.zoom + .5); }); $("#zout").addEventListener("click", function () { zoom(st.zoom - .5); }); $("#zfit").addEventListener("click", function () { zoom(1); });

  /* ---------- view thumbnails: a dot (and count) on views with artwork, grey with a reason where the method cannot decorate ---------- */
  function drawViews() {
    $("#views").innerHTML = views().map(function (v) {
      var l = list(v.id), n = l.length, lim = limit(v), legacy = !allArt() && cfg.state.placements.length && viewHasPlace(v);
      return '<button class="vtab' + (lim ? " vtab--lim" : "") + '" type="button" role="tab" aria-selected="' + (v.id === st.view) + '" data-v="' + v.id + '"' + (lim ? ' title="' + esc(lim) + '" aria-description="' + esc(lim) + '"' : ' title="' + esc(v.name) + (n ? ", " + n + (n === 1 ? " layer" : " layers") : ", no artwork yet") + '"') + '><span class="vth">' + Art.viewSvg(kind(), dsku(), v.id, hex(), l, IMG, { label: v.name }) + '</span><span class="vn">' + esc(v.name) + '</span>' + (lim ? '<span class="vr">' + esc(lim) + '</span>' : "") + '<i' + (n || legacy ? "" : " hidden") + (legacy && !n ? ' class="vd"' : "") + ">" + (n || "") + "</i></button>";
    }).join("");
    $$("#views svg").forEach(function (s) { s.setAttribute("aria-hidden", "true"); s.removeAttribute("role"); });
  }
  function viewHasPlace(v) { var id = C.placementFor(cat(), v, F.isBottom(kind())); return id && cfg.state.placements.indexOf(id) > -1; }
  function setView(id) { st.view = id; st.vp = true; st.sel = null; drawViews(); if (st.step === 1) selChanged(); zoom(1); renderStage(); }
  $("#views").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) setView(b.getAttribute("data-v")); });
  $("#views").addEventListener("keydown", function (e) { arrowTabs(e, "#views .vtab", function (b) { setView(b.getAttribute("data-v")); }); });

  /* roving focus for tab lists (rail, views) */
  function arrowTabs(e, sel_, act) {
    var keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }; if (!(e.key in keys) && e.key !== "Home" && e.key !== "End") return;
    var tabs = $$(sel_).filter(function (b) { return !b.disabled; }), i = tabs.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); var j = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + keys[e.key] + tabs.length) % tabs.length; tabs[j].focus(); act(tabs[j]);
  }

  /* ---------- tool rail ---------- */
  var TOOLS = [{ id: "deco", label: "Decoration", icon: "deco", title: "Decoration: method, colours and inks" }, { id: "text", label: "Text", icon: "text", title: "Artwork: text" }, { id: "upload", label: "Upload", icon: "upload", title: "Artwork: upload a picture or original file" },
    { id: "art", label: "Art", icon: "art", title: "Artwork: art library" }, { id: "label", label: "Label", icon: "tag", title: "Label and packing" }, { id: "notes", label: "Notes", icon: "note", title: "Notes" }];
  function drawRail() {
    $("#rail").innerHTML = TOOLS.map(function (t) {
      var on = st.step === 1 && st.tool === t.id;
      return '<button class="sx-tool" type="button" role="tab" id="tool-' + t.id + '" aria-selected="' + on + '" aria-controls="panel" tabindex="' + (on || (st.step !== 1 && t.id === st.tool) ? 0 : -1) + '" data-tool="' + t.id + '" title="' + t.title + '">' + ico(t.icon, 22) + '<span>' + t.label + '</span></button>';
    }).join("");
    $("#panel").setAttribute("aria-labelledby", "tool-" + st.tool);
  }
  function setTool(id, keepFocus) {
    var same = st.tool === id && st.step === 1, wasOpen = $("#sx").classList.contains("sheet-open");
    st.tool = id; if (st.step !== 1) { st.step = 1; chrome(); }
    drawRail(); drawPanel(); setSheet(small() ? !(same && wasOpen) : true);
    if (keepFocus) { var b = $("#tool-" + id); if (b) b.focus(); }
  }
  $("#rail").addEventListener("click", function (e) { var b = e.target.closest("[data-tool]"); if (b) setTool(b.getAttribute("data-tool")); });
  $("#rail").addEventListener("keydown", function (e) { arrowTabs(e, "#rail .sx-tool", function (b) { setTool(b.getAttribute("data-tool"), true); }); });
  function setSheet(on) { $("#sx").classList.toggle("sheet-open", on); setTimeout(renderStage, 30); }

  /* ---------- colours of ink: the palette, the buyer's own Pantone code, and the list of inks used ---------- */
  function customRefs() {
    var seen = {}, out = [];
    st.inkx.forEach(function (x) { if (x.ref && !seen[x.ref]) { seen[x.ref] = 1; out.push(x.ref); } });
    Object.keys(st.cw).forEach(function (c) { var it = st.cw[c].items; Object.keys(it).forEach(function (v) { it[v].forEach(function (x) { [x.fillRef, x.strokeRef].forEach(function (r) { if (r && !seen[r]) { seen[r] = 1; out.push(r); } }); }); }); });
    return out;
  }
  function inkPicker(it, w) {
    var cur_ = it[w] || "", ref = it[w + "Ref"] || "", h = '<div class="inks">';
    if (w === "stroke") h += '<button class="ink ink--none" type="button" data-act="ink" data-w="stroke" data-c="" aria-pressed="' + (!cur_) + '" aria-label="No outline" title="No outline"></button>';
    PAL.forEach(function (c) { h += '<button class="ink" type="button" style="--c:' + c.hex + '" data-act="ink" data-w="' + w + '" data-c="' + c.hex + '" aria-pressed="' + (!ref && !!cur_ && cur_.toLowerCase() === c.hex.toLowerCase()) + '" aria-label="' + esc(c.name) + ', ' + esc(D.pmsLabel(c) || "no PMS") + '" title="' + esc(c.name + (c.pms ? ", PMS " + c.pms : "")) + '"></button>'; });
    customRefs().forEach(function (r) { var i = U.colourInfo(r); h += '<button class="ink" type="button" style="--c:' + i.hex + '" data-act="ink" data-w="' + w + '" data-c="' + i.hex + '" data-ref="' + esc(r) + '" aria-pressed="' + (ref === r) + '" aria-label="' + esc(i.pms) + ', your own Pantone" title="' + esc(i.pms) + '"></button>'; });
    h += '</div><div class="pms"><label class="lbl" for="pms-' + w + '">Your own Pantone code</label><div class="row"><input class="input mono" id="pms-' + w + '" data-pms="' + w + '" maxlength="30" autocomplete="off" placeholder="186 C" aria-describedby="pms-err-' + w + '"><button class="btn btn--sm btn--ghost" type="button" data-act="pms" data-w="' + w + '">Use</button></div><p class="err" id="pms-err-' + w + '" role="alert"></p></div>';
    return h;
  }
  function inkNote(it, w) {
    var r = it[w + "Ref"], i = r ? U.colourInfo(r) : Art.inkInfo(it[w], ""); return it[w] ? '<p class="mono mist inkn">' + esc(i.name) + (i.pms && i.pms !== i.name ? ", " + esc(i.pms) : (i.pms ? "" : ", Pantone to be confirmed")) + "</p>" : "";
  }
  function methodWord() { var d = cfg.state.deco; return d === "embroidery" ? "Thread colours" : d === "screen" ? "Ink colours" : "Colours"; }
  /* the colours used on each place of the current colour; every one is an ink (screen print) or a thread (embroidery) */
  function inksUsed(c) {
    var out = [];
    views().forEach(function (v) {
      var map = {}, keys = []; (st.cw[c] && st.cw[c].items[v.id] || []).forEach(function (it) {
        if (it.type !== "text" && it.type !== "shape") return;
        [["fill", "fillRef"], ["stroke", "strokeRef"]].forEach(function (p) { if (!it[p[0]]) return; var i = Art.inkInfo(it[p[0]], it[p[1]]); if (!map[i.key]) { map[i.key] = i; keys.push(i.key); } });
      });
      var pics = (st.cw[c] && st.cw[c].items[v.id] || []).filter(function (it) { return it.type === "img"; }).length;
      if (keys.length || pics) { var pid = C.placementFor(cat(), v, F.isBottom(kind())); out.push({ place: pid ? C.plName(cat(), pid) : v.name, view: v.name, inks: keys.map(function (k) { return map[k]; }), pics: pics }); }
    });
    return out;
  }
  function inksBlock() {
    var c = cur(), u = inksUsed(c); if (!u.length) return "";
    var h = '<div class="sd__sel"><h3>' + methodWord() + " on " + esc(colourName(c)) + "</h3>";
    u.forEach(function (p) {
      h += '<div class="inkp"><p><b>' + esc(p.place) + "</b> " + (p.inks.length ? p.inks.length + (p.inks.length === 1 ? " colour" : " colours") : "") + (p.pics ? (p.inks.length ? ", " : "") + p.pics + (p.pics === 1 ? " picture" : " pictures") : "") + "</p>";
      if (p.inks.length) h += '<ul class="inklist">' + p.inks.map(function (i) { return '<li><i class="ink-sw' + (i.noHex ? " sw--none" : "") + '" style="--c:' + i.hex + '"></i><span>' + esc(i.name) + '<small>' + (i.pms && i.pms !== i.name ? esc(i.pms) : (i.pms ? "Your own Pantone" : "Pantone to be confirmed")) + "</small></span></li>"; }).join("") + "</ul>";
      h += "</div>";
    });
    return h + '<p class="mist" style="font-size:13px">Pictures keep their own colours. We list them when we check your artwork.</p></div>';
  }

  /* ---------- the selected item's controls ---------- */
  function selHtml() {
    var it = sel(); if (!it) return "";
    var a = area(), b = measure(it), wU = b.w * it.sc, hU = b.h * it.sc;
    var scMin = .05, scMax = Math.max(a.w, a.h) * 1.4 / Math.min(b.w, b.h) * 1.1;
    var h = '<div class="sd__sel" id="sel"><h3>' + (it.type === "text" ? "Selected text" : it.type === "img" ? "Selected picture" : "Selected art") + "</h3>";
    if (it.type !== "img") h += '<div><span class="lbl">Colour</span>' + inkPicker(it, "fill") + inkNote(it, "fill") + '</div><div><span class="lbl">Outline colour</span>' + inkPicker(it, "stroke") + inkNote(it, "stroke") + "</div>";
    if (it.type === "img") h += '<label class="chk"><input type="checkbox" id="ko"' + (it.ko ? " checked" : "") + '><span>Knock out white background</span></label>' +
      '<p class="mist" style="font-size:13px;margin:-6px 0 0">Makes the near-white parts of the picture clear, so the print has no white box.</p>';
    h += '<div><label class="lbl" for="n-w">Size, width in cm <span class="mono mist" id="sz">' + cm(wU) + " x " + cm(hU) + ' cm</span></label>' +
      '<div class="nud"><button class="sx-ib" type="button" data-act="szm" aria-label="Smaller">' + ico("minus", 18) + '</button><input class="range" id="r-size" type="range" min="' + scMin + '" max="' + scMax.toFixed(2) + '" step="0.01" value="' + it.sc + '" aria-label="Size"><button class="sx-ib" type="button" data-act="szp" aria-label="Larger">' + ico("plus", 18) + '</button>' +
      '<input class="input mono nud__n" id="n-w" type="number" min="0.5" step="0.1" value="' + cm(wU) + '" inputmode="decimal"></div></div>';
    h += '<div><label class="lbl" for="n-rot">Rotate, in degrees</label><div class="nud"><input class="range" id="r-rot" type="range" min="-180" max="180" step="1" value="' + Math.round(it.rot) + '" aria-label="Rotate"><input class="input mono nud__n" id="n-rot" type="number" min="-180" max="180" step="1" value="' + Math.round(it.rot) + '" inputmode="numeric"></div></div>';
    if (it.type === "text") {
      h += '<div><label class="lbl" for="r-arc">Curve, arc <span class="mono mist" id="arcv">' + Math.round(it.arc || 0) + '</span></label><input class="range" id="r-arc" type="range" min="-100" max="100" step="1" value="' + Math.round(it.arc || 0) + '"></div>' +
        '<div><label class="lbl" for="r-sp">Letter spacing <span class="mono mist" id="spv">' + Math.round(it.sp || 0) + '</span></label><input class="range" id="r-sp" type="range" min="-4" max="30" step="1" value="' + Math.round(it.sp || 0) + '"></div>';
    }
    h += '<div class="pad" id="pad" role="application" aria-label="Drag pad: drag here to move the selected item"><span>Drag here to move</span></div></div>';
    return h;
  }
  function syncSel() {
    var it = sel(); if (!it) return;
    var b = measure(it), q = function (s) { return $(s, $("#p-in")); };
    var s = q("#sz"), ri = q("#r-size"), rr = q("#r-rot"), nw = q("#n-w"), nr = q("#n-rot");
    if (s) s.textContent = cm(b.w * it.sc) + " x " + cm(b.h * it.sc) + " cm";
    if (ri) { ri.value = it.sc; fill(ri); } if (rr) { rr.value = Math.round(it.rot); fill(rr); }
    if (nw && document.activeElement !== nw) nw.value = cm(b.w * it.sc); if (nr && document.activeElement !== nr) nr.value = Math.round(it.rot);
  }
  function fill(i) { var mn = +i.min, mx = +i.max; i.style.setProperty("--fill", ((i.value - mn) / (mx - mn) * 100) + "%"); }
  function layersHtml() {
    var l = list().slice().reverse(), other = totalItems() - list().length;
    var h = '<div class="sd__sel"><h3>Layers on the ' + esc(viewDef(st.view).name.toLowerCase()) + '</h3>';
    h += l.length ? '<ul class="layers">' + l.map(function (x) {
      return '<li class="layer" aria-current="' + (x.id === st.sel) + '"><button type="button" class="lname" data-act="pick" data-id="' + x.id + '">' + esc(Art.layerName(x, IMG)) + '</button>' +
        '<button class="mini-btn" type="button" data-act="lup" data-id="' + x.id + '" aria-label="Bring forward">' + ico("up", 16) + '</button><button class="mini-btn" type="button" data-act="ldown" data-id="' + x.id + '" aria-label="Send back">' + ico("down", 16) + '</button>' +
        '<button class="mini-btn" type="button" data-act="ldup" data-id="' + x.id + '" aria-label="Copy">' + ico("copy", 16) + '</button><button class="mini-btn" type="button" data-act="rm" data-id="' + x.id + '" aria-label="Delete">' + ico("trash", 16) + "</button></li>";
    }).join("") + "</ul>" : '<p class="mist" style="font-size:14px">Nothing on this view yet.</p>';
    return h + (other ? '<p class="mist" style="font-size:13px">' + other + " more on other views.</p>" : "") + "</div>";
  }

  /* ---------- panels ---------- */
  var HEAD = { label: "Label and packing", notes: "Notes" };
  function gateHtml(name) {
    return '<h2>' + name + '</h2><div class="gate"><p><b>Choose how it is decorated first.</b></p><p class="help">The method sets what can be placed and which colours we list. Then add your artwork here.</p><button class="btn btn--sm" type="button" data-act="todeco">Go to Decoration</button></div>';
  }
  function drawPanel() {
    var p = $("#p-in"), t = st.tool, it = sel(), h = "";
    if (st.step === 2) return sizesPanel(p);
    if (st.step === 3) return previewPanel(p);
    if (st.step === 4) return quotePanel(p);
    if (t === "deco") { decoPanel(p); }
    else if ((t === "text" || t === "upload" || t === "art") && gated()) { p.innerHTML = gateHtml(t === "text" ? "Text" : t === "upload" ? "Upload" : "Art"); }
    else if (t === "text") {
      var tx = it && it.type === "text" ? it : null, fg = tx ? fontOf(tx.font).g : st.fg; st.fg = fg;
      h = '<h2>Text</h2><p class="help">Type what you want printed. Press Enter for a new line.</p>' +
        '<div class="field"><label for="txt">Your text</label><textarea class="input" id="txt" rows="3" placeholder="Type here">' + esc(tx ? tx.text : "") + "</textarea></div>" +
        '<div class="row"><button class="btn btn--sm" type="button" data-act="addtext">' + (tx ? "Add another text" : "Add text") + "</button></div>" +
        '<div><span class="lbl" id="fg-l">Font</span><div class="fgroups" role="group" aria-labelledby="fg-l">' + FG.map(function (g) { return '<button type="button" data-act="fg" data-g="' + g + '" aria-pressed="' + (fg === g) + '">' + g + "</button>"; }).join("") + '</div>' +
        '<div class="fonts">' + FONTS.filter(function (f) { return f.g === fg; }).map(function (f) { return '<button class="font" type="button" data-act="font" data-f="' + f.n + '" aria-pressed="' + (!!tx && tx.font === f.n) + '" style="font-family:\'' + f.n + '\';font-weight:' + f.w + '">' + f.n + "</button>"; }).join("") + "</div></div>";
      p.innerHTML = h + selHtml() + layersHtml() + inksBlock();
    } else if (t === "art") {
      var cats = [["shapes", "Shapes"]].concat(LIBCATS), lc = st.lc;
      var items = lc === "shapes" ? SHAPES : LIB.filter(function (x) { return x.c === lc; });
      h = '<h2>Art</h2><p class="help">Simple art you can add, then change colour, size and outline. Click one to add it.</p>' +
        '<div class="fgroups" role="group" aria-label="Art categories">' + cats.map(function (c) { return '<button type="button" data-act="lc" data-c="' + c[0] + '" aria-pressed="' + (lc === c[0]) + '">' + c[1] + "</button>"; }).join("") + "</div>" +
        '<div class="shapes">' + items.map(function (s) { return '<button class="shape" type="button" data-act="shape" data-s="' + s.id + '" title="' + esc(s.n) + '" aria-label="' + esc(s.n) + '"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + s.d + '" fill-rule="' + (s.nz ? "nonzero" : "evenodd") + '"/></svg></button>'; }).join("") + "</div>";
      p.innerHTML = h + selHtml() + layersHtml() + inksBlock();
    } else if (t === "upload") {
      var refs = Object.keys(usedImgs());
      h = '<h2>Upload</h2><p class="help">Add a logo or picture. PNG, JPG or SVG, up to 6 MB.</p>' +
        '<label class="upl" id="upl"><span class="btn btn--sm btn--paper" style="pointer-events:none">Choose a picture</span><p>or drop it here</p><input type="file" id="in-img" accept="image/png,image/jpeg,image/svg+xml" class="sr"></label><p class="upl__err" id="upl-err" role="alert"></p>' +
        (refs.length ? '<ul class="files pics">' + refs.map(function (r) { var m = IMG[r]; return '<li><img src="' + m.src + '" alt=""><span><b>' + esc(m.name) + '</b> <span class="mist">' + (m.bytes ? fmtBytes(m.bytes) : "") + '</span></span><button type="button" data-act="rmpic" data-ref="' + r + '">Remove</button></li>'; }).join("") + "</ul>" : "") +
        '<p class="preview-note">Test mode: your picture stays in this browser. It is not uploaded.</p>';
      h += selHtml() + layersHtml() + '<div class="sd__sel"><h3>Original design file (optional)</h3><p class="help">If you have the original, add it too: AI, PDF, SVG or TIFF. We list the file name in your tech pack.</p><div id="m-files"></div></div>';
      p.innerHTML = h; cfg.mount("files", $("#m-files"), { bare: true });
    } else {
      var id = { label: "labelpack", notes: "notes" }[t];
      p.innerHTML = "<h2>" + HEAD[t] + '</h2><div id="m-sec"></div>';
      cfg.mount(id, $("#m-sec"), { bare: true });
    }
    $$("input.range", p).forEach(fill);
    var up = $("#upl"); if (up) { ["dragenter", "dragover"].forEach(function (ev) { up.addEventListener(ev, function (e) { e.preventDefault(); up.classList.add("over"); }); }); ["dragleave", "drop"].forEach(function (ev) { up.addEventListener(ev, function (e) { e.preventDefault(); up.classList.remove("over"); }); }); up.addEventListener("drop", function (e) { if (e.dataTransfer.files[0]) addImage(e.dataTransfer.files[0]); }); }
  }
  function fmtBytes(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  /* ---------- the Decoration panel: method first, then colour details ---------- */
  function decoPanel(p) {
    var s = cfg.state, f = D.fabrics[s.fabric], c = cat();
    var h = '<h2>Decoration</h2><div class="prod"><span class="th" style="--dye:' + c.dye + '">' + F.svg(kind(), { fill: hex(), sku: dsku() }) + '</span><span><b>' + esc(s.name) + '</b><small>' + esc(f.name) + ", " + s.gsm + ' GSM</small><small>Bulk starts at ' + D.rules.moq + ' pieces.</small></span></div>';
    h += '<div class="sd__sel nob"><h3>1. How is it decorated?</h3><div id="m-deco"></div><div id="m-dnext"></div></div>';
    h += '<div class="sd__sel"><h3>2. Garment colours</h3><p class="help">Design each colour separately, or copy a design across.</p><div id="m-cw"></div>' +
      '<details class="chg"><summary>Add, remove or search colours</summary><div id="m-colsec"></div></details></div>';
    h += '<div id="m-dx"></div>';
    h += '<details class="chg"><summary>Change product</summary><div class="sd__sel nob"><span class="lbl">Product</span><div class="chips">' + D.categories.map(function (x) { return '<label class="chip"><input type="radio" name="g-cat" value="' + x.id + '"' + (x.id === c.id ? " checked" : "") + '><span>' + x.name + "</span></label>"; }).join("") + "</div>" +
      '<span class="lbl">Style</span><div class="pick">' + D.styles.filter(function (x) { return x.cat === c.id; }).map(function (x) {
        return '<button type="button" data-act="style" data-sku="' + x.sku + '" aria-pressed="' + (x.sku === st.sku) + '"><span class="th" style="--dye:' + c.dye + '">' + F.svg(x.kind, { fill: "#fff", sku: x.sku }) + "</span><span><b>" + esc(x.name) + "</b><small>" + esc(D.fabrics[x.fabric].name) + ", " + x.gsm + " GSM</small></span></button>";
      }).join("") + "</div><p class=\"mist\" style=\"font-size:13.5px\">Your design carries over between styles that have the same views.</p></div></details>";
    p.innerHTML = h; cfg.mount("deco", $("#m-deco"), { bare: true });
    cfg.mount("colours", $("#m-colsec"), { bare: true, compact: true });
    refreshDx(true);
  }
  /* the parts of the Decoration panel that follow the design: next button, colour list, inks and threads, places */
  function refreshDx(full) {
    if (!cfg || st.step !== 1 || st.tool !== "deco") return;
    var n = $("#m-dnext"); if (!n) return;
    var lims = views().map(function (v) { return C.placementFor(cat(), v, F.isBottom(kind())) && limit(v) ? v.name + ": " + limit(v) : ""; }).filter(Boolean);
    n.innerHTML = gated() ? '<p class="mist" style="font-size:14px">Pick a method to start. Or leave it plain: No decoration (blanks).</p>' :
      '<div class="row"><button class="btn btn--sm" type="button" data-act="toart">Next: add artwork</button></div>' + (lims.length ? '<p class="mist" style="font-size:13.5px">This method cannot decorate: ' + esc(lims.join(" ")) + "</p>" : "");
    var cw = $("#m-cw"); if (cw) cw.innerHTML = cwHtml();
    var dx = $("#m-dx"); if (!dx) return;
    if (full || !$("#m-dxl") && !$("#pmsnote")) dx.innerHTML = dxHtml();
    var l = $("#m-dxl"); if (l) l.innerHTML = dxListHtml();
    var pl = $("#m-dpl"); if (pl) pl.innerHTML = placesHtml();
  }
  function dxHtml() {
    var d = cfg.state.deco, h = "";
    if (d === "none") return '<div class="sd__sel"><h3>3. Colours of the decoration</h3><p class="help">Choose a method above. Screen print and embroidery list each colour. Transfers and sublimation are full colour.</p></div>';
    if (d === "screen" || d === "embroidery") {
      var th = d === "embroidery";
      h = '<div class="sd__sel"><h3>3. ' + (th ? "Thread colours" : "Ink colours") + '</h3><p class="help">' + (th ? "Each thread colour is listed with its code. The stitch count is confirmed when the artwork is digitised, and it sets the price." : "One screen per ink colour. Add as many colours as you need.") + ' Colours used by your artwork are added here by themselves.</p><div id="m-dxl"></div>' +
        '<div class="ixadd"><span class="lbl">Add a colour</span><div class="inks">' + PAL.map(function (c) { return '<button class="ink" type="button" style="--c:' + c.hex + '" data-act="ixpal" data-c="' + c.hex + '" aria-label="Add ' + esc(c.name) + ', ' + esc(D.pmsLabel(c) || "no PMS") + '" title="' + esc(c.name + (c.pms ? ", PMS " + c.pms : "")) + '"></button>'; }).join("") + '</div>' +
        '<div class="ixpms"><div class="field"><label for="ix-code">Your own Pantone code</label><input class="input mono" id="ix-code" maxlength="30" autocomplete="off" placeholder="186 C"></div><div class="field"><label for="ix-name">Name, optional</label><input class="input" id="ix-name" maxlength="30" autocomplete="off" placeholder="Brand red"></div>' +
        '<div class="field"><label for="ix-hex">Preview colour, optional</label><div class="hexrow"><input type="color" id="ix-hex" value="#8a8f98" data-set="0"><span class="mono mist" id="ix-hexl">No preview</span></div></div></div><p class="err" id="ix-err" role="alert"></p>' +
        '<button class="btn btn--sm btn--ghost" type="button" data-act="ixpms">Add colour</button></div></div>';
    } else {
      h = '<div class="sd__sel"><h3>3. Full colour</h3><p class="help">' + (d === "dtf" ? "A full colour transfer: no list of inks." : "Sublimation is full colour: no list of inks.") + ' If some brand colours must match closely, list them below.</p>' +
        '<div class="field"><label for="pmsnote">Pantone match note, optional</label><textarea class="input" id="pmsnote" rows="3" placeholder="Brand red PMS 186 C, logo blue PMS 2728 C">' + esc(st.pmsNote) + '</textarea></div>' +
        '<p class="mist" style="font-size:13.5px">A lab dip or colour approval step is a placeholder to be confirmed with the partner factories. We check the match on a test piece before bulk.</p></div>';
    }
    return h + '<div class="sd__sel"><h3>4. Places with artwork</h3><div id="m-dpl"></div></div>';
  }
  /* every colour used by a layer, and the colours added by hand */
  function inkRows() {
    var rows = {}, order = [];
    function add(i, where, manual) { var r = rows[i.key]; if (!r) { r = rows[i.key] = { i: i, where: [], manual: false }; order.push(i.key); } if (where && r.where.indexOf(where) < 0) r.where.push(where); if (manual) r.manual = true; }
    var cs = cfg.state.colours.length ? cfg.state.colours : ["_"];
    cs.forEach(function (c) { inksUsed(c).forEach(function (u) { u.inks.forEach(function (i) { add(i, u.place); }); }); });
    st.inkx.forEach(function (x) { add(Art.inkInfo(x.hex, x.ref), "", true); });
    return order.map(function (k) { return rows[k]; });
  }
  function dxListHtml() {
    var rows = inkRows(), th = cfg.state.deco === "embroidery";
    if (!rows.length) return '<p class="mist" style="font-size:14px">No colours yet. Add one below, or place text or art.</p>';
    return '<p class="inkc" aria-live="polite"><b>' + rows.length + '</b> ' + (th ? (rows.length === 1 ? "thread colour" : "thread colours") : (rows.length === 1 ? "ink colour, 1 screen" : "ink colours, " + rows.length + " screens")) + '</p><ul class="inklist">' + rows.map(function (r) {
      var i = r.i; return '<li><i class="ink-sw' + (i.noHex ? " sw--none" : "") + '" style="--c:' + i.hex + '"></i><span>' + esc(i.name) + '<small>' + (i.pms && i.pms !== i.name ? esc(i.pms) : (i.pms ? "Your own Pantone" : "Pantone to be confirmed")) + (r.where.length ? " | " + esc(r.where.join(", ")) : " | not used yet") + '</small></span>' + (r.manual ? '<button type="button" class="mini-btn" data-act="ixrm" data-k="' + esc(i.key) + '" aria-label="Remove ' + esc(i.name) + '">' + ico("x", 16) + "</button>" : "") + "</li>";
    }).join("") + "</ul>";
  }
  /* each place that has artwork on this colour: colours, size, and what the method allows */
  function placesHtml() {
    var c = cur(), rows = [];
    views().forEach(function (v) {
      var l = list(v.id, c); if (!l.length) return;
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; l.forEach(function (it) { Art.corners(it, IMG).forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
      var pid = C.placementFor(cat(), v, F.isBottom(kind())), u = inksUsed(c).filter(function (z) { return z.view === v.name; })[0], lim = limit(v), nink = u ? u.inks.length : 0;
      rows.push('<li><b>' + esc(pid ? C.plName(cat(), pid) : v.name) + '</b><span>' + (cfg.state.deco === "screen" || cfg.state.deco === "embroidery" ? nink + (nink === 1 ? " colour" : " colours") + (u && u.pics ? " and " + u.pics + (u.pics === 1 ? " picture" : " pictures") : "") + ", " : "") + "about " + cm(x1 - x0) + " x " + cm(y1 - y0) + " cm, print area up to " + cm(v.area.w) + " x " + cm(v.area.h) + " cm</span><small class=\"" + (lim ? "bad" : "mist") + "\">" + esc(lim || "No limit for this method.") + "</small></li>");
    });
    return rows.length ? '<p class="help">On ' + esc(colourName(c)) + '.</p><ul class="plist">' + rows.join("") + "</ul>" : '<p class="mist" style="font-size:14px">Nothing placed on ' + esc(colourName(c)) + ' yet. The views on the right show the places you can use.</p>';
  }
  /* the colourway list, shared by the Product panel and the colour popover */
  function cwHtml() {
    var cs = cfg.state.colours, c = cur();
    if (!cs.length) return '<p class="mist" style="font-size:14px">No colour chosen yet. Add one below.</p>';
    var h = '<ul class="cwl" role="radiogroup" aria-label="Colour being designed">' + cs.map(function (id) {
      var i = U.colourInfo(id), s = cwState(id), tag = sameTag(id), n = artCount(id);
      return '<li><button class="cwi" type="button" role="radio" aria-checked="' + (id === c) + '" data-cw="' + esc(id) + '"><span class="cs' + (i.noHex ? " cs--none" : "") + '" style="--c:' + i.hex + '"></span><span class="cct"><b>' + esc(i.name) + '</b>' + (i.pms && i.pms !== i.name ? '<i class="mono">' + esc(i.pms) + "</i>" : "") + "</span>" +
        '<span class="cwr">' + (tag ? '<em class="cwtag">Same as ' + esc(colourName(tag)) + "</em>" : "") + (n ? '<i class="cwdot" title="' + n + ' layers"><span class="sr">Has artwork, ' + n + " layers</span></i>" : '<span class="mist cwb">Blank</span>') + "</span></button></li>";
    }).join("") + "</ul>";
    var others = cs.filter(function (x) { return x !== c && artCount(x); });
    h += '<div class="cwa"><p class="help">Designing <b>' + esc(colourName(c)) + "</b>. " + (totalItems() ? totalItems() + (totalItems() === 1 ? " layer." : " layers.") : "No artwork yet.") + "</p>";
    if (cs.length > 1) {
      h += '<div class="field"><label class="lbl">Copy design from another colour<select class="input" data-cwsrc><option value="">Pick a colour</option>' + others.map(function (x) { return '<option value="' + esc(x) + '">' + esc(U.colourText(x)) + "</option>"; }).join("") + '</select></label><button class="btn btn--sm btn--ghost" type="button" data-cwa="copy"' + (others.length ? "" : " disabled") + '>Copy design</button>' + (others.length ? "" : '<p class="mist" style="font-size:13px;margin:6px 0 0">No other colour has a design yet.</p>') + '</div>';
      h += '<div class="row"><button class="btn btn--sm btn--ghost" type="button" data-cwa="all"' + (totalItems() ? "" : " disabled") + '>Use the same design on all colours</button><button class="btn btn--sm btn--ghost" type="button" data-cwa="blank"' + (totalItems() ? "" : " disabled") + '>Start this colour blank</button></div>';
    } else h += '<p class="mist" style="font-size:13.5px">Add more colours to design each one separately or copy a design across.</p>';
    return h + "</div>";
  }
  function refreshCw() { var m = $("#m-cw"); if (m) m.innerHTML = cwHtml(); if (popOpen) drawCwPop(); }
  function switchColour(id) { if (id === cur()) return; cfg.setShown(id); st.sel = null; st.pc = ""; commit(); drawViews(); selChanged(); refreshCw(); renderStage(); }
  function cwAction(a, root) {
    var c = cur(), cs = cfg.state.colours;
    if (a === "copy") {
      var src = ($("[data-cwsrc]", root) || {}).value; if (!src) { toast("Pick a colour to copy from."); return; }
      var go = function () { copyDesign(src, c); st.sel = null; commit(); drawViews(); selChanged(); refreshCw(); renderStage(); toast("Copied the " + colourName(src) + " design to " + colourName(c) + ". You can edit it now."); };
      if (totalItems()) ask("Replace the design on " + colourName(c) + " with the design from " + colourName(src) + "?", "Replace", go); else go();
    } else if (a === "all") {
      var others = cs.filter(function (x) { return x !== c; });
      ask("Use this design on all " + cs.length + " colours? The other " + (others.length === 1 ? "colour's design is" : others.length + " colours' designs are") + " replaced. You can undo this.", "Use on all", function () {
        others.forEach(function (x) { copyDesign(c, x); }); commit(); drawViews(); refreshCw(); drawOffer(); toast("Design copied to " + others.length + (others.length === 1 ? " colour." : " colours."));
      });
    } else if (a === "blank") {
      st.cw[c] = { items: {}, from: "" }; st.sel = null; commit(); drawViews(); selChanged(); refreshCw(); renderStage(); toast(colourName(c) + " is blank. Undo brings the design back.");
    }
  }
  /* the default offer: a design on the first colour is offered to the colours that have none, never forced */
  function drawOffer() {
    var o = $("#offer"), cs = cfg.state.colours, c = cur(), blanks = cs.filter(function (x) { return x !== c && !artCount(x); });
    if (!cfg || st.step !== 1 || cs.length < 2 || !artCount(c) || !blanks.length || st.offerOff) { o.hidden = true; return; }
    o.hidden = false;
    o.innerHTML = '<span>Apply this design to the other ' + blanks.length + (blanks.length === 1 ? " colour" : " colours") + '?</span><button class="btn btn--sm" type="button" data-offer="yes">Apply</button><button class="btn btn--sm btn--ghost" type="button" data-offer="no">Not now</button>';
  }
  $("#offer").addEventListener("click", function (e) {
    var b = e.target.closest("[data-offer]"); if (!b) return; var c = cur();
    if (b.getAttribute("data-offer") === "yes") { var n = 0; cfg.state.colours.forEach(function (x) { if (x !== c && !artCount(x)) { copyDesign(c, x); n++; } }); commit(); drawViews(); refreshCw(); toast("Design copied to " + n + (n === 1 ? " colour." : " colours.") + " Edit any of them separately."); }
    else { st.offerOff = true; }
    drawOffer();
  });

  /* ---------- steps 2 to 4 ---------- */
  function sizesPanel(p) {
    p.innerHTML = '<h2>Sizes</h2><p class="help">Quantities for each colour. Bulk starts at ' + D.rules.moq + ' pieces in total. The same choices as the order page.</p><div class="sx-sec" id="m-mode"></div><div class="sx-sec" id="m-siz"></div><div class="sx-sec" id="m-price" aria-live="polite"></div><div class="sx-sec" id="m-fab"></div>';
    cfg.mount("mode", $("#m-mode")); cfg.mount("sizes", $("#m-siz")); cfg.mount("fabric", $("#m-fab")); drawPrice();
  }
  function previewCw() { var cs = cfg.state.colours.length ? cfg.state.colours : ["_"]; if (cs.indexOf(st.pc) < 0) st.pc = cs.indexOf(cur()) > -1 ? cur() : cs[0]; return st.pc; }
  function previewPanel(p) {
    syncPlacements(); save();
    var cs = cfg.state.colours.length ? cfg.state.colours : ["_"], pc = previewCw(), h = '<h2>Preview</h2><p class="help">This is what we will quote. Sizes in cm are approximate. Final placement is confirmed on your sample and tech pack.</p>';
    if (cs.length > 1) h += '<div class="pvtabs" role="tablist" aria-label="Colour to preview">' + cs.map(function (id) { var i = U.colourInfo(id), s = cwState(id); return '<button type="button" role="tab" aria-selected="' + (id === pc) + '" data-pc="' + esc(id) + '"><span class="cs' + (i.noHex ? " cs--none" : "") + '" style="--c:' + i.hex + '"></span>' + esc(i.name) + (s.s === "blank" ? "" : '<i class="cwdot"></i>') + "</button>"; }).join("") + "</div>";
    var s0 = cwState(pc), vs = views().filter(function (v) { return list(v.id, pc).length; });
    if (s0.s === "same") h += '<p class="note">Same artwork as ' + esc(colourName(s0.of)) + '.</p>';
    if (!vs.length) h += '<div class="note">' + (cfg.state.deco === "none" ? "No decoration (blanks). The garment is plain." : "This colour has no artwork. It is supplied as blanks, or send files in the original file slot.") + "</div>";
    else h += '<div class="previews">' + vs.map(function (v) { var n = list(v.id, pc).length; return '<div class="pv">' + Art.viewSvg(kind(), dsku(), v.id, hexOf(pc), list(v.id, pc), IMG) + "<span>" + esc(v.name) + " (" + n + ")</span></div>"; }).join("") + "</div>";
    var over = views().filter(function (v) { return overflows(v.id, pc); }).map(function (v) { return v.name; });
    if (over.length) h += '<div class="note note--bad" role="alert">Artwork goes outside the print area on: ' + esc(over.join(", ")) + ". Go back to Design to fit it.</div>";
    h += '<div id="pv-price" aria-live="polite">' + priceBoxHtml(true) + '</div>';
    if (allArt()) h += '<fieldset class="appr"><legend>Check before you continue</legend>' + [["spelling", "Spelling is right"], ["colours", "Colours are right"], ["placement", "Placement and size are right"]].map(function (x) { return '<label class="chk"><input type="checkbox" data-ok="' + x[0] + '"' + (st.ok[x[0]] ? " checked" : "") + '><span>' + x[1] + "</span></label>"; }).join("") + "</fieldset>";
    h += '<div class="row"><button class="btn btn--sm btn--paper" type="button" id="dl-png">Download preview</button><a class="btn btn--sm btn--ghost" href="' + cfg.techUrl() + '" target="_blank" rel="noopener">Preview tech pack</a></div><p class="mist" id="dl-msg" role="status" style="font-size:13.5px"></p>';
    p.innerHTML = h;
  }
  function quotePanel(p) {
    syncPlacements(); save();
    var s = cfg.state, v = cfg.validate(), cs = s.colours;
    var h = '<h2>Price and cart</h2><p class="help">Everything you chose, with the price. Prices here are placeholders for preview. Before it goes in your cart you review the tech pack built from these choices.</p>';
    h += '<ul class="cwq" aria-label="Decoration for each colour">' + cs.map(function (id) {
      var i = U.colourInfo(id), w = cwState(id), t;
      if (s.deco === "none" || w.s === "blank") t = s.deco === "none" ? "Blanks (no decoration)" : "Blanks (no artwork)";
      else if (w.s === "same") t = "Same artwork as " + esc(colourName(w.of));
      else t = esc(cfg.decoName(s.deco)) + ", " + w.n + (w.n === 1 ? " layer" : " layers") + " on " + esc(views().filter(function (x) { return list(x.id, id).length; }).map(function (x) { return x.name; }).join(", "));
      return '<li><span class="cs' + (i.noHex ? " cs--none" : "") + '" style="--c:' + i.hex + '"></span><span><b>' + esc(i.name) + "</b>" + (i.pms && i.pms !== i.name ? ' <small class="mono">' + esc(i.pms) + "</small>" : "") + "<em>" + t + "</em></span></li>";
    }).join("") + "</ul>";
    if (v.errors.length) h += '<div class="note note--bad" role="alert">' + v.errors.map(esc).join("<br>") + "</div>";
    h += '<div id="m-sum"></div><div class="row"><button class="btn btn--sm" type="button" id="add-q">' + (st.added ? "Add again" : "Review tech pack and add to cart") + '</button>' + (st.added ? '<a class="btn btn--sm btn--paper" href="quote.html">Open your cart</a>' : "") + '<a class="btn btn--sm btn--ghost" href="' + cfg.techUrl() + '" target="_blank" rel="noopener">Preview tech pack</a></div>';
    p.innerHTML = h; $("#m-sum").appendChild(sumEl); cfg.update();
  }

  var panel = $("#p-in");
  panel.addEventListener("click", function (e) {
    var cw = e.target.closest("[data-cw]"); if (cw) { switchColour(cw.getAttribute("data-cw")); return; }
    var ca = e.target.closest("[data-cwa]"); if (ca) { cwAction(ca.getAttribute("data-cwa"), panel); return; }
    var pc = e.target.closest("[data-pc]"); if (pc) { st.pc = pc.getAttribute("data-pc"); drawPanel(); return; }
    if (e.target.id === "dl-png") { downloadPng(); return; }
    if (e.target.id === "add-q") { addToQuote(); return; }
    var b = e.target.closest("[data-act]"); if (!b) return; var a = b.getAttribute("data-act"), it = sel(), id = b.getAttribute("data-id");
    if (a === "style") { setStyle(b.getAttribute("data-sku")); }
    else if (a === "todeco") { setTool("deco"); }
    else if (a === "toart") { setTool("text"); }
    else if (a === "ixpal") { addInk(b.getAttribute("data-c"), ""); }
    else if (a === "ixpms") { addOwnInk(); }
    else if (a === "ixrm") { var k = b.getAttribute("data-k"); st.inkx = st.inkx.filter(function (x) { return Art.inkInfo(x.hex, x.ref).key !== k; }); commit(); }
    else if (a === "addtext") { var tx = it && it.type === "text"; var v = $("#txt").value.trim(); addText(tx ? "Your text" : (v || "Your text")); var t2 = $("#txt"); if (t2) { t2.focus(); t2.select(); } }
    else if (a === "fg") { st.fg = b.getAttribute("data-g"); drawPanel(); }
    else if (a === "lc") { st.lc = b.getAttribute("data-c"); drawPanel(); }
    else if (a === "font" && it && it.type === "text") { it.font = b.getAttribute("data-f"); it._bb = null; ensureFont(it.font); commit(); drawPanel(); renderStage(); }
    else if (a === "font") { toast("Add text first, then pick a font."); }
    else if (a === "shape") { addShape(b.getAttribute("data-s")); }
    else if (a === "ink" && it) { var w = b.getAttribute("data-w"), c = b.getAttribute("data-c"), r = b.getAttribute("data-ref") || ""; it[w] = c; it[w + "Ref"] = r; if (w === "stroke") { it.sw = c ? 3 : 0; it._bb = null; } commit(); drawPanel(); renderStage(); }
    else if (a === "pms" && it) { applyPms(b.getAttribute("data-w")); }
    else if (a === "szm" && it) { it.sc = clamp(it.sc * .92, .05, 99); renderStage(); syncSel(); commitSoon(); }
    else if (a === "szp" && it) { it.sc = clamp(it.sc * 1.08, .05, 99); renderStage(); syncSel(); commitSoon(); }
    else if (a === "rm") { e.stopPropagation(); removeId(id); }
    else if (a === "rmpic") { var ref = b.getAttribute("data-ref"); Object.keys(st.cw).forEach(function (c2) { Object.keys(st.cw[c2].items).forEach(function (v2) { st.cw[c2].items[v2] = st.cw[c2].items[v2].filter(function (x) { return x.ref !== ref; }); }); }); delete IMG[ref]; if (!sel()) st.sel = null; commit(); drawPanel(); renderStage(); }
    else if (a === "lup") { layerId(id, 1); } else if (a === "ldown") { layerId(id, -1); } else if (a === "ldup") { dupId(id); }
    else if (a === "pick") { st.sel = id; selChanged(); drawPanel(); renderStage(); }
  });
  function addInk(hex_, ref) {
    var key = Art.inkInfo(hex_, ref).key;
    if (st.inkx.some(function (x) { return Art.inkInfo(x.hex, x.ref).key === key; })) { toast("That colour is already in the list."); return; }
    st.inkx.push({ hex: hex_, ref: ref }); commit();
  }
  function addOwnInk() {
    var code = $("#ix-code"), nm = $("#ix-name"), hx = $("#ix-hex"), err = $("#ix-err"), P = U.pantone(code.value);
    if (!P.ok) { err.textContent = P.msg; code.setAttribute("aria-invalid", "true"); code.focus(); return; }
    var on = hx.getAttribute("data-set") === "1", ref = D.customColour(P.label, on ? hx.value : "", nm.value.replace(/\s+/g, " ").trim().slice(0, 30));
    err.textContent = ""; code.removeAttribute("aria-invalid"); addInk(U.colourInfo(ref).hex, ref);
    var c2 = $("#ix-code"); if (c2) { c2.value = ""; c2.focus(); }
  }
  function applyPms(w) {
    var it = sel(); if (!it) return; var inp = $("#pms-" + w), err = $("#pms-err-" + w), P = U.pantone(inp.value);
    if (!P.ok) { err.textContent = P.msg; inp.setAttribute("aria-invalid", "true"); inp.focus(); return; }
    var ref = D.customColour(P.label, "", ""), i = U.colourInfo(ref);
    it[w] = i.hex; it[w + "Ref"] = ref; if (w === "stroke") { it.sw = 3; it._bb = null; }
    commit(); drawPanel(); renderStage();
  }
  panel.addEventListener("change", function (e) {
    var t = e.target, it = sel();
    if (t.name === "g-cat") { var c = D.cat(t.value), s = D.styles.filter(function (x) { return x.cat === c.id; })[0]; setStyle(s.sku); }
    else if (t.id === "in-img" && t.files[0]) { addImage(t.files[0]); t.value = ""; }
    else if (t.id === "ko" && it) { it.ko = t.checked; commit(); renderStage(); }
    else if (t.id === "ix-hex") { t.setAttribute("data-set", "1"); $("#ix-hexl").textContent = t.value.toUpperCase(); }
    else if (t.id === "pmsnote") { st.pmsNote = t.value.slice(0, 400); save(); }
    else if (t.hasAttribute("data-ok")) { st.ok[t.getAttribute("data-ok")] = t.checked; save(); }
    else if (t.id === "r-size" || t.id === "r-rot" || t.id === "r-arc" || t.id === "r-sp" || t.id === "n-w" || t.id === "n-rot") commit();
  });
  panel.addEventListener("input", function (e) {
    var t = e.target, it = sel();
    if (t.id === "ix-hex") { t.setAttribute("data-set", "1"); $("#ix-hexl").textContent = t.value.toUpperCase(); }
    else if (t.id === "pmsnote") { st.pmsNote = t.value.slice(0, 400); commitSoon(); }
    else if (t.id === "txt") { if (it && it.type === "text") { it.text = t.value || " "; it._bb = null; renderStage(); commitSoon(); } }
    else if (t.id === "r-size" && it) { it.sc = parseFloat(t.value); fill(t); renderStage(); syncSel(); }
    else if (t.id === "r-rot" && it) { it.rot = parseFloat(t.value); fill(t); renderStage(); syncSel(); }
    else if (t.id === "n-w" && it) { var v = parseFloat(t.value); if (v > 0) { it.sc = clamp(v / CM / measure(it).w, .05, 99); renderStage(); var ri = $("#r-size"); if (ri) { ri.value = it.sc; fill(ri); } var s = $("#sz"); if (s) s.textContent = cm(measure(it).w * it.sc) + " x " + cm(measure(it).h * it.sc) + " cm"; } }
    else if (t.id === "n-rot" && it) { var d = parseFloat(t.value); if (!isNaN(d)) { it.rot = clamp(d, -180, 180); renderStage(); var rr = $("#r-rot"); if (rr) { rr.value = Math.round(it.rot); fill(rr); } } }
    else if (t.id === "r-arc" && it) { it.arc = parseFloat(t.value); it._bb = null; fill(t); $("#arcv").textContent = Math.round(it.arc); renderStage(); }
    else if (t.id === "r-sp" && it) { it.sp = parseFloat(t.value); it._bb = null; fill(t); $("#spv").textContent = Math.round(it.sp); renderStage(); }
  });
  /* the drag pad: move the selected item without touching it (for phones) */
  panel.addEventListener("pointerdown", function (e) {
    var pad = e.target.closest("#pad"), it = sel(); if (!pad || !it) return; e.preventDefault();
    var p0 = local(e), a = area(), x0 = it.x, y0 = it.y;
    function mv(ev) { var q = local(ev); it.x = clamp(x0 + q.x - p0.x, -a.w / 2, a.w / 2); it.y = clamp(y0 + q.y - p0.y, -a.h / 2, a.h / 2); renderStage(); }
    function up() { window.removeEventListener("pointermove", mv); commit(); }
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up, { once: true }); window.addEventListener("pointercancel", up, { once: true });
  });

  /* ---------- the colour popover: which colour you are designing, and the copy actions ---------- */
  function drawCwPop() { $("#colshown").innerHTML = '<div class="sec">' + cwHtml() + "</div>"; }
  function openCol() {
    popOpen = true; $("#colpop").hidden = false; $("#colbtn").setAttribute("aria-expanded", "true"); drawCwPop();
    $("#colbody").innerHTML = '<button class="btn btn--sm btn--ghost" type="button" data-go="colours">Add, remove or search colours</button>';
    var f = $("#colpop .cwi[aria-checked=true], #colpop button"); if (f) f.focus();
  }
  function closeCol(focus) {
    if (!popOpen) return; popOpen = false; $("#colpop").hidden = true; $("#colbody").innerHTML = ""; $("#colbtn").setAttribute("aria-expanded", "false"); if (focus) $("#colbtn").focus();
  }
  $("#colbtn").addEventListener("click", function () { popOpen ? closeCol(true) : openCol(); });
  $("#colx").addEventListener("click", function () { closeCol(true); });
  $("#colpop").addEventListener("click", function (e) {
    var cw = e.target.closest("[data-cw]"); if (cw) { switchColour(cw.getAttribute("data-cw")); return; }
    var ca = e.target.closest("[data-cwa]"); if (ca) { cwAction(ca.getAttribute("data-cwa"), $("#colpop")); return; }
    if (e.target.closest("[data-go=colours]")) { closeCol(false); setTool("deco"); var dt = $("#m-colsec"); if (dt && dt.parentNode) { dt.parentNode.open = true; dt.parentNode.scrollIntoView({ block: "nearest" }); } }
  });
  document.addEventListener("pointerdown", function (e) { if (popOpen && !e.target.closest("#colpop") && !e.target.closest("#colbtn") && !e.target.closest("#ask")) closeCol(false); });

  function toast(m) {
    var t = document.createElement("div"); t.textContent = m; t.setAttribute("role", "status"); t.className = "sx-toast";
    document.body.appendChild(t); requestAnimationFrame(function () { t.classList.add("on"); });
    setTimeout(function () { t.classList.remove("on"); setTimeout(function () { t.remove(); }, reduce ? 0 : 400); }, 2800);
  }
  /* an in-page confirm (the browser's own dialog is not used) */
  function ask(msg, yes, fn) {
    closeAsk(); var d = document.createElement("div"); d.className = "sx-ask"; d.id = "ask";
    d.innerHTML = '<div class="sx-ask__b" role="alertdialog" aria-modal="true" aria-labelledby="ask-t"><p id="ask-t">' + esc(msg) + '</p><div class="row"><button class="btn btn--sm" type="button" data-ok>' + esc(yes) + '</button><button class="btn btn--sm btn--ghost" type="button" data-no>Cancel</button></div></div>';
    d.addEventListener("click", function (e) { if (e.target.hasAttribute("data-ok")) { closeAsk(); fn(); } else if (e.target.hasAttribute("data-no") || e.target === d) closeAsk(); });
    $("#sx").appendChild(d); var b = $("[data-no]", d); if (b) b.focus();
  }
  function closeAsk() { var d = $("#ask"); if (d) d.remove(); }

  /* ---------- steps ---------- */
  function setStep(n) {
    if (st.step === 4 && n !== 4 && sumEl && sumEl.parentNode) sumEl.remove();
    st.step = n; st.sel = null; closeCol(false); if (n === 3) st.pc = "";
    drawRail(); drawPanel(); chrome(); renderStage(); drawOffer(); if (small()) setSheet(true);
  }
  /* a design carries over only between styles that share the same views (same ids, same kind of print areas) */
  function viewKey() { return views().map(function (v) { return v.id; }).join(","); }
  function setStyle(sku) {
    if (sku === st.sku) return;
    var before = viewKey(), wasBottom = F.isBottom(kind()), cw = st.cw, imgs = usedImgs(), had = allArt(), colours = cfg.state.colours.slice();
    save(); open(sku);
    if (wasBottom !== F.isBottom(kind()) || before !== viewKey()) { if (had) toast("Your design was cleared: these products have different print areas."); }
    else if (!allArt()) { st.cw = cw; IMG = imgs; cfg.state.colours.forEach(function (c) { if (!st.cw[c]) { var src = colours.filter(function (x) { return cw[x] && Art.sig(cw[x].items) !== "{}"; })[0]; if (src) copyDesign(src, c); } ent(c); }); syncCw(); hist = [snap()]; at = 0; commit(); }
    renderAll();
  }

  /* ---------- download the preview as a PNG ---------- */
  var fontCssCache = {};
  function fontCss() {
    var href = Art.fontsHref({ cw: st.cw }); if (!href) return Promise.resolve("");
    if (fontCssCache[href]) return Promise.resolve(fontCssCache[href]);
    return fetch(href).then(function (r) { return r.text(); }).then(function (css) {
      var urls = (css.match(/url\((https:[^)]+)\)/g) || []).map(function (u) { return u.slice(4, -1); });
      return Promise.all(urls.map(function (u) { return fetch(u).then(function (r) { return r.blob(); }).then(function (b) { return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok([u, fr.result]); }; fr.readAsDataURL(b); }); }); })).then(function (pairs) {
        pairs.forEach(function (p) { css = css.split(p[0]).join(p[1]); }); fontCssCache[href] = css; return css;
      });
    }).catch(function () { return ""; });
  }
  function sheetSvg(pc, css) {
    var vs = views().filter(function (v) { return list(v.id, pc).length; }); if (!vs.length) vs = views().slice(0, 2);
    var cols = Math.min(vs.length, 3), rows = Math.ceil(vs.length / cols), cw_ = 420, ch = 440, W = cols * cw_ + 40, top = 96, H = top + rows * ch + 56, i = U.colourInfo(pc === "_" ? "" : pc), s = cfg.state;
    var out = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '"><style>' + css + '.flat .o{fill:var(--fill);stroke:#2B1B11;stroke-width:2.4;stroke-linejoin:round}.flat .d{fill:none;stroke:#2B1B11;stroke-width:1.5;stroke-linecap:round}.flat .s{fill:none;stroke:#2B1B11;stroke-dasharray:4 3;opacity:.65}.flat .sh{fill:rgba(0,0,0,.1)}t{font-family:Arial,sans-serif}</style>' +
      '<rect width="' + W + '" height="' + H + '" fill="#fff"/><text x="20" y="40" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#2B1B11">' + esc(s.name) + '</text><text x="20" y="70" font-family="Arial,sans-serif" font-size="17" fill="#555">' + esc(U.colourText(pc === "_" ? "" : pc)) + " | " + esc(cfg.decoName(s.deco)) + "</text>";
    vs.forEach(function (v, k) {
      var x = 20 + (k % cols) * cw_, y = top + Math.floor(k / cols) * ch, svg = Art.viewSvg(kind(), dsku(), v.id, hexOf(pc), list(v.id, pc), IMG, { label: v.name });
      svg = svg.replace('<svg class="studio-prev" xmlns="http://www.w3.org/2000/svg"', '<svg x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + (cw_ - 32) + '" height="' + (ch - 70) + '"');
      out += '<rect x="' + x + '" y="' + y + '" width="' + (cw_ - 16) + '" height="' + (ch - 16) + '" rx="14" fill="#F1E7D6"/>' + svg + '<text x="' + (x + (cw_ - 16) / 2) + '" y="' + (y + ch - 34) + '" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="700" fill="#2B1B11">' + esc(v.name) + "</text>";
    });
    return out + '<text x="20" y="' + (H - 20) + '" font-family="Arial,sans-serif" font-size="13" fill="#666">Preview only. Sizes are approximate; placement is confirmed on your sample and tech pack. Threadora.</text></svg>';
  }
  function downloadPng() {
    var pc = previewCw(), msg = $("#dl-msg"); if (msg) msg.textContent = "Preparing the picture...";
    fontCss().then(function (css) {
      var svg = sheetSvg(pc, css), img = new Image();
      img.onload = function () {
        var cv = document.createElement("canvas"), k = 2; cv.width = img.naturalWidth * k; cv.height = img.naturalHeight * k;
        var g = cv.getContext("2d"); g.scale(k, k); g.drawImage(img, 0, 0);
        cv.toBlob(function (b) {
          var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "threadora-preview-" + st.sku.toLowerCase() + "-" + String(pc).replace(/[^a-z0-9]+/gi, "-").slice(0, 24) + ".png"; document.body.appendChild(a); a.click(); a.remove();
          if (msg) msg.textContent = "Downloaded " + a.download + ".";
        }, "image/png");
      };
      img.onerror = function () { if (msg) msg.textContent = "We could not make the picture. Try again."; };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  /* ---------- opening a style ---------- */
  function onCfg(s, what, extra) {
    if (what === "colour") { syncCw(); st.offerOff = false; refreshCw(); }
    if (what === "deco" && s.deco === "none" && allArt()) toast("Decoration is off. Your artwork is kept and comes back when you turn decoration on.");
    commit(); drawViews(); renderStage(); drawOffer(); drawPrice();
    if (what === "deco") { refreshDx(true); if (st.step === 1 && ["text", "upload", "art"].indexOf(st.tool) > -1) drawPanel(); }
  }
  function open(sku) {
    ctx = U.resolve(sku) || U.resolve("THR-H01"); sku = ctx.custom ? "THR-CUSTOM-" + ctx.cat.id.toUpperCase() : ctx.style.sku;
    sumEl = document.createElement("div"); sumEl.className = "sx-sum";
    cfg = C.create({ cat: ctx.cat, style: ctx.style, custom: ctx.custom, summary: sumEl, onChange: onCfg, afterAdd: afterAdd });
    st.sku = cfg.state.sku;
    var rec = Draft.get(st.sku), d = rec && rec.design, cs = cfg.state.colours.length ? cfg.state.colours : ["_"];
    IMG = d && d.imgs ? d.imgs : {}; st.cw = {};
    if (d && d.cw) st.cw = d.cw;
    else if (d && d.items) cs.forEach(function (c, i) { st.cw[c] = { items: i ? cloneItems(d.items) : d.items, from: i ? cs[0] : "" }; }); /* an older draft: one design for every colour */
    st.ok = d && d.ok ? d.ok : { spelling: false, colours: false, placement: false };
    st.inkx = d && d.inkx ? d.inkx : []; st.pmsNote = d && d.pmsNote ? d.pmsNote : "";
    syncCw();
    /* the studio opens on the main view (the first in the list), unless the buyer picked another view on purpose */
    var ids = views().map(function (v) { return v.id; }); st.vp = !!(d && d.vp && ids.indexOf(d.view) > -1); st.view = st.vp ? d.view : mainView().id;
    if (d && d.cur && cfg.state.colours.indexOf(d.cur) > -1) cfg.setShown(d.cur);
    st.sel = null; st.zoom = 1; st.pc = ""; st.added = false; st.offerOff = false; st.hadArt = allArt();
    /* artwork already placed means decoration is on, and the places follow the artwork (an older draft's places are kept until artwork exists) */
    if (allArt() && cfg.state.deco !== "none") cfg.state.placements = cfg.inferPlacements({ cw: chosenCw(), imgs: IMG });
    cfg.refresh();
    hist = [snap()]; at = 0;
  }
  function renderAll() { drawRail(); drawViews(); drawPanel(); chrome(); renderStage(); drawOffer(); }

  var ps = U.param("sku"), pc = U.param("cat");
  st.from = U.param("from") === "order" ? "order" : "direct"; st.back = U.param("back") || "";
  var start = ps && U.resolve(ps) ? ps : null;
  if (!start) { var last = ""; try { last = localStorage.getItem(LAST) || ""; } catch (e) { } if (!pc && last && U.resolve(last)) start = last; }
  if (!start && pc && D.cat(pc)) start = D.styles.filter(function (s) { return s.cat === pc; })[0].sku;
  if (!start) start = "THR-H01";
  open(start);
  var returning = allArt();
  /* the studio always opens on Decoration; a method chosen on the order page is already selected there */
  st.tool = "deco";
  if (!small()) $("#sx").classList.add("sheet-open");
  renderAll(); save();
  if (returning) setTimeout(function () { toast("Welcome back. We kept your design."); }, 400);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { Object.keys(st.cw).forEach(function (c) { Object.keys(st.cw[c].items).forEach(function (v) { st.cw[c].items[v].forEach(function (it) { it._bb = null; }); }); }); drawViews(); renderStage(); });
  window.addEventListener("resize", function () { renderStage(); });
  window.addEventListener("pagehide", function () { if (cfg) save(); });
  window.ThrStudio = { state: st, addText: addText, addShape: addShape, setStep: setStep, items: function () { return st.cw; }, undo: undo, redo: redo, cfg: function () { return cfg; }, setView: setView, switchColour: switchColour, copyDesign: function (a, b) { copyDesign(a, b); commit(); refreshCw(); drawViews(); renderStage(); }, selectLast: function () { var l = list(); if (l.length) { st.sel = l[l.length - 1].id; selChanged(); renderStage(); } },
    addImageData: function (src, w, h, name) { var ref = uid(); IMG[ref] = { src: src, asp: h / w, name: name || "test.png", bytes: 2048 }; var a = area(); return put({ id: uid(), type: "img", ref: ref, name: name || "test.png", x: 0, y: 0, sc: Math.min(a.w * .7 / 100, a.h * .7 / (100 * h / w)), rot: 0, flip: false, ko: false }); } };
})();
