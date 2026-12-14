/* Tech pack gate (PREVIEW).
   Nothing is added to the cart until the buyer has seen the tech pack built from exactly their selections and approved it.
   - fingerprint(st, design): a short hash of everything that changes the tech pack: sku, order type, colours, quantities per size,
     fabric, GSM, method, places, artwork layers per colour and view, label, packing, notes, listed files. Same selections give
     the same fingerprint. Change any of them and it changes.
   - An approval is { fp, t }. It is valid only for the fingerprint it was given on. It is stored on the cart line, and the last
     approval for each style is kept in "thr.approvals" so the order page can say "Tech pack changed, review again".
   - review(opts) opens the dialog: plain summary with the price, the live tech pack (the tech pack page itself, in a frame),
     a required checkbox and "Approve and add to cart".
   Pure parts (fingerprint, status) run without a page; tests are in tests/pricing.test.html. */
(function () {
  "use strict";
  var D = window.THR, U = window.ThrUI, Q = window.ThrQuote;
  var AKEY = "thr.approvals";

  /* ---------- fingerprint ---------- */
  function stable(v) {
    if (v == null) return v;
    if (typeof v === "number") return Math.round(v * 100) / 100;
    if (Array.isArray(v)) return v.map(stable);
    if (typeof v === "object") { var o = {}; Object.keys(v).sort().forEach(function (k) { if (k === "id" || k.charAt(0) === "_") return; o[k] = stable(v[k]); }); return o; }
    return v;
  }
  function layersOf(items) {
    var o = {}; Object.keys(items || {}).sort().forEach(function (vid) { var l = items[vid] || []; if (l.length) o[vid] = l.map(stable); });
    return o;
  }
  function canon(st, design) {
    var cs = (st.colours || []).slice().sort(), sizes = {}, o;
    cs.forEach(function (c) {
      var r = (st.sizes && st.sizes[c]) || {}, z = {};
      Object.keys(r).sort().forEach(function (k) { var n = parseInt(r[k], 10) || 0; if (n > 0) z[k] = n; });
      sizes[c] = z;
    });
    o = {
      sku: st.sku, mode: st.mode === "sample" ? "sample" : "bulk", colours: cs, sizes: sizes, fabric: st.fabric, gsm: +st.gsm || 0, deco: st.deco || "none",
      placements: (st.deco && st.deco !== "none" ? (st.placements || []).slice().sort() : []), label: st.label || "blank", pack: st.pack || "poly",
      notes: String(st.notes || "").trim(), custom: !!st.custom, route: st.custom ? (st.route || "") : "",
      files: (st.files || []).map(function (f) { return f.kind + ":" + f.name; }).sort()
    };
    if (o.deco !== "none" && design) {
      var d = {};
      cs.forEach(function (c) {
        var items = design.cw ? ((design.cw[c] || {}).items || {}) : (design.items || {});
        var l = layersOf(items); if (Object.keys(l).length) d[c] = l;
      });
      if (Object.keys(d).length) o.design = d;
    }
    return o;
  }
  /* cyrb53: a small, stable, non-secret hash. It detects changes; it is not a security feature. */
  function hash(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) { var ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  function fingerprint(st, design) { return hash(JSON.stringify(canon(st || {}, design))); }

  /* ---------- approvals ---------- */
  function readAll() { try { return JSON.parse(localStorage.getItem(AKEY) || "{}") || {}; } catch (e) { return {}; } }
  function record(sku, ap) { var a = readAll(); a[sku] = ap; try { localStorage.setItem(AKEY, JSON.stringify(a)); } catch (e) { } }
  function last(sku) { return readAll()[sku] || null; }
  function when(t) { var d = t ? new Date(t) : null; return d && !isNaN(d) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""; }

  /* the state of a cart line: ok (approved for exactly this content), changed (approved before, content differs), none */
  function lineStatus(line) {
    var ap = line && line.approval; if (!ap || !ap.fp) return { state: "none", label: "Tech pack not reviewed" };
    var ok = ap.fp === fingerprint(line, line.design);
    return ok ? { state: "ok", label: "Tech pack reviewed on " + when(ap.t), t: ap.t } : { state: "changed", label: "Tech pack changed, review again" };
  }
  /* the state of the buyer's current selection (the draft) for a style */
  function draftStatus(st, design) {
    var ap = last(st.sku), fp = fingerprint(st, design);
    if (!ap) return { state: "none", fp: fp, label: "" };
    return ap.fp === fp ? { state: "ok", fp: fp, t: ap.t, label: "Tech pack reviewed on " + when(ap.t) } : { state: "changed", fp: fp, label: "Tech pack changed, review again" };
  }
  function approve(sku, fp) { var ap = { fp: fp, t: new Date().toISOString(), v: 1 }; record(sku, ap); return ap; }
  /* write an approval on a cart line in storage (used after reviewing a line from the cart or checkout) */
  function approveLine(id) {
    if (!Q) return null; var all = Q.all(), hit = null;
    all.forEach(function (l) { if (l.id === id) { hit = l; l.approval = { fp: fingerprint(l, l.design), t: new Date().toISOString(), v: 1 }; } });
    if (hit) Q.save(all);
    return hit;
  }

  /* ---------- the dialog ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function colourHtml(id) { return U && U.colourHtml ? U.colourHtml(id) : esc(id); }
  function summaryRows(L) {
    var cat = D.cat(L.cat) || {}, one = cat.sizes && cat.sizes.length === 1, f = D.fabrics[L.fabric] || { name: "", comp: "" }, P = D.pricing, rows = [];
    function row(k, v) { rows.push('<dt>' + k + '</dt><dd>' + v + '</dd>'); }
    row("Style", esc(L.name || L.sku) + ' <span class="mono mist">' + esc(L.sku) + '</span>');
    var total = 0, per = (L.colours || []).map(function (c) {
      var r = (L.sizes && L.sizes[c]) || {}, parts = [], n = 0;
      Object.keys(r).forEach(function (k) { var v = parseInt(r[k], 10) || 0; if (v > 0) { n += v; parts.push(one ? v : k + " " + v); } });
      total += n; return '<li>' + colourHtml(c) + ': <b>' + n + '</b>' + (parts.length && !one ? ' <span class="mist">(' + esc(parts.join(", ")) + ')</span>' : "") + '</li>';
    }).join("");
    row("Order", (L.mode === "sample" ? "Sample" : "Bulk") + ", " + total + " pcs");
    row("Colours and quantities", '<ul class="gate__ul">' + per + '</ul>');
    row("Fabric", esc(f.name) + ", " + esc(L.gsm) + " GSM. " + esc(f.comp));
    var dn = (D.decorations.filter(function (d) { return d.id === L.deco; })[0] || {}).name || L.deco;
    if (L.deco === "none") row("Decoration", "No decoration (blanks)");
    else {
      var ds = P ? P.designsOf(L) : [], txt = ds.map(function (g) {
        return '<li>' + g.colours.map(colourHtml).join(", ") + ': ' + esc(g.views.map(function (v) { return v.name; }).join(", ")) + '</li>';
      }).join("");
      var blank = (L.colours || []).filter(function (c) { return !ds.some(function (g) { return g.colours.indexOf(c) > -1; }); });
      if (blank.length && ds.length) txt += '<li>' + blank.map(colourHtml).join(", ") + ': blanks (no artwork)</li>';
      row("Decoration", esc(dn) + (txt ? '<ul class="gate__ul">' + txt + '</ul>' : '<span class="mist"> on ' + esc((L.placements || []).join(", ") || "places to confirm") + '</span>'));
    }
    row("Label", L.label === "own" ? "Your own label" : "Plain " + (one ? "main" : "neck") + " label");
    row("Packing", L.pack === "poly" ? "Poly bag each" : (one ? "Cartons" : "Folded, cartons"));
    row("Notes", L.notes ? esc(L.notes.length > 160 ? L.notes.slice(0, 160) + "..." : L.notes) : '<span class="mist">None</span>');
    return '<dl class="gate__dl">' + rows.join("") + '</dl>';
  }

  var frameCss = ".testbar,.hdr,#menu,.ftr,.crumbs,.tp-pn,.skip,.tp-src,#edit-sel,#studio-link,#style-link,.tp-actions a{display:none!important}.wrap{width:calc(100% - 28px)!important}.tp-head{padding-top:12px!important}html{scroll-padding-top:8px}";

  var openGate = null;
  /* o: { line (a cart-line shaped object), techUrl, cta, title, onApprove(approval), onClose(), prepare() } */
  function review(o) {
    if (openGate) close(false);
    if (o.prepare) o.prepare();
    var L = o.line, fp = fingerprint(L, L.design), P = D.pricing, prior = document.activeElement;
    var res = P && P.enabled ? P.price(L) : null;
    var priceHtml = "";
    if (res && U && U.priceBox) priceHtml = U.priceBox(res, { compact: true, ship: false });
    var el = document.createElement("div"); el.className = "gate"; el.id = "gate";
    var sep = o.techUrl.indexOf("?") > -1 ? "&" : "?";
    el.innerHTML = '<div class="gate__box" role="dialog" aria-modal="true" aria-labelledby="gate-t" tabindex="-1">' +
      '<header class="gate__h"><div><p class="eyebrow mono">Step before the cart</p><h2 id="gate-t">' + esc(o.title || "Review your tech pack") + '</h2></div><button class="gate__x" type="button" data-x aria-label="Close and go back to my selections">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>' +
      '<div class="gate__body">' +
      '<section class="gate__sum" aria-label="Summary of your selections"><h3>What you chose</h3>' + summaryRows(L) + priceHtml + '</section>' +
      '<section class="gate__tp" aria-label="Your tech pack"><div class="gate__tph"><b>Your tech pack</b><span class="mist">Built from the selections on the left. Scroll through the sheets.</span>' +
      '<a class="qlink" href="' + esc(o.techUrl) + '" target="_blank" rel="noopener">Open in a new tab</a></div>' +
      '<div class="gate__frame"><p class="gate__load mono mist" data-load>Loading your tech pack...</p><iframe title="Tech pack built from your selections" data-frame src="' + esc(o.techUrl + sep + "embed=1") + '"></iframe></div></section>' +
      '</div>' +
      '<footer class="gate__f"><label class="chk gate__chk"><input type="checkbox" id="gate-ok" disabled><span>I have reviewed this tech pack and the details are right</span></label>' +
      '<div class="gate__btns"><button class="btn btn--ghost btn--sm" type="button" data-x>Back to my selections</button><button class="btn" type="button" data-go disabled>' + esc(o.cta || "Approve and add to cart") + '</button></div>' +
      '<p class="gate__hint mono mist" role="status" data-hint>Open the tech pack, look it over, then tick the box.</p></footer></div>';
    document.body.appendChild(el); document.documentElement.classList.add("gate-open");
    var box = el.querySelector(".gate__box"), ok = el.querySelector("#gate-ok"), go = el.querySelector("[data-go]"), hint = el.querySelector("[data-hint]"), fr = el.querySelector("[data-frame]"), loaded = false;
    function ready() {
      if (loaded) return; loaded = true; ok.disabled = false; var ld = el.querySelector("[data-load]"); if (ld) ld.hidden = true;
    }
    fr.addEventListener("load", function () {
      try { var d = fr.contentDocument, s = d.createElement("style"); s.textContent = frameCss; d.head.appendChild(s); d.documentElement.classList.add("embed"); } catch (e) { }
      ready();
    });
    var failT = setTimeout(function () { if (!loaded) { ready(); hint.textContent = "The tech pack is slow to load. Use Open in a new tab, then tick the box."; } }, 7000);
    ok.addEventListener("change", function () { go.disabled = !ok.checked; hint.textContent = ok.checked ? "Approving saves the date on your cart line. If you change anything later, you review again." : "Tick the box to continue."; });
    function close(restore) {
      clearTimeout(failT); document.removeEventListener("keydown", key, true); el.remove(); document.documentElement.classList.remove("gate-open"); openGate = null;
      if (restore !== false && prior && prior.focus) { try { prior.focus(); } catch (e) { } }
      if (o.onClose) o.onClose();
    }
    function key(e) {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      var f = [].slice.call(box.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),iframe')).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    document.addEventListener("keydown", key, true);
    el.addEventListener("click", function (e) { if (e.target.closest("[data-x]") || e.target === el) close(); });
    go.addEventListener("click", function () {
      if (!ok.checked) { hint.textContent = "Tick the box to confirm you reviewed the tech pack."; return; }
      var ap = { fp: fp, t: new Date().toISOString(), v: 1 }; record(L.sku, ap);
      close(false); if (o.onApprove) o.onApprove(ap);
    });
    openGate = { close: close, el: el, fp: fp };
    box.focus();
    return openGate;
  }

  window.ThrGate = { fingerprint: fingerprint, canon: canon, lineStatus: lineStatus, draftStatus: draftStatus, approve: approve, approveLine: approveLine, record: record, last: last, review: review, when: when, summaryRows: summaryRows,
    isOpen: function () { return !!openGate; } };
})();
