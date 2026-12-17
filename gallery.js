/* Material gallery page: one renderer for every gallery (fabrics now; zippers, buttons, drawcords and
   badges and tags later). A gallery is a data file that sets window.THR_GALLERY[<id>] and a page whose <body>
   has data-gallery="<id>". See fabrics-data.js for the item fields. Swatches are our own drawings until a vendor
   photo is set on the item. */
(function () {
  var D = window.THR, G = window.THR_GALLERY || {}, UI = window.ThrUI;
  var gid = document.body.getAttribute("data-gallery") || "fabrics", cfg = G[gid];
  if (!cfg || !D || !UI) return;
  var esc = UI.esc;
  var ART = window.THR_GALLERY_ART || {}, drawer = ART[gid];   /* object galleries (zips, buttons...) draw each item instead of a cloth swatch */
  var TXT = Object.assign({
    drawing: "Swatch drawing", photos: "Real swatch photos are added from vendor samples.", noun: "materials",
    pick: "Pick a group, or search by name, garment or use.", make: "You can make", good: "Good for", styles: "Ready styles in this cloth",
    colours: "Colours", fine: "Draft details. Weights, widths and prices are confirmed with the vendor before they are shown as available."
  }, cfg.ui || {});
  var $ = function (id) { return document.getElementById(id); };
  /* real photos (gallery-photos.js, keyed "gallery:item"): merged onto the item, the drawing stays as the fallback */
  var PH = window.THR_GPHOTOS || {};
  cfg.items.forEach(function (it) { var p = PH[gid + ":" + it.id]; if (p) { it.photo = p.u; it.photoBig = p.b || p.u; it.credit = p; } });
  function creditHtml(it) {
    var c = it.credit; if (!c) return "";
    var who = c.scan ? "Scan by " : "Photo by ";
    return who + esc(c.by) + ", " + (c.licUrl ? '<a href="' + esc(c.licUrl) + '" target="_blank" rel="noopener">' + esc(c.lic) + "</a>" : esc(c.lic)) + ', via <a href="' + esc(c.page) + '" target="_blank" rel="noopener">' + esc(c.src) + "</a>.";
  }

  /* ---------- swatch drawings (shared pattern definitions, tone-independent) ---------- */
  var INK = "#0A0B0E";
  function P(id, w, h, body) { return '<pattern id="fp-' + id + '" width="' + w + '" height="' + h + '" patternUnits="userSpaceOnUse">' + body + "</pattern>"; }
  function line(d, w, o, c) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-opacity="' + o + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dot(x, y, r, o, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (c || INK) + '" fill-opacity="' + o + '"/>'; }
  function box(x, y, w, h, o, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (c || INK) + '" fill-opacity="' + o + '"/>'; }
  var DEFS =
    P("jersey", 7, 9, line("M1 1.5L3.5 7L6 1.5", 1.2, .22) + line("M1 2.6L3.5 8L6 2.6", .8, .22, "#fff")) +
    P("jerseyf", 4.4, 6, line("M.8 1L2.2 4.6L3.6 1", .9, .2) + line("M.8 1.9L2.2 5.5L3.6 1.9", .6, .2, "#fff")) +
    P("slubx", 46, 40, box(4, 6, 14, 1.6, .16) + box(26, 15, 18, 1.8, .14) + box(10, 26, 12, 1.6, .15, "#fff") + box(30, 34, 14, 1.6, .16)) +
    P("rib", 6, 6, box(0, 0, 3, 6, .2, "#fff") + box(3, 0, 3, 6, .14)) +
    P("pique", 8, 8, dot(2, 2, 1.2, .22) + dot(6, 6, 1.2, .22) + dot(6, 2, 1, .3, "#fff") + dot(2, 6, 1, .3, "#fff")) +
    P("waffle", 9, 9, '<rect x="1" y="1" width="7" height="7" fill="#fff" fill-opacity=".12" stroke="' + INK + '" stroke-opacity=".22" stroke-width="1"/>') +
    P("fleece", 14, 14, dot(2, 3, .8, .16) + dot(8, 2, .7, .28, "#fff") + dot(12, 7, .8, .16) + dot(5, 9, .7, .28, "#fff") + dot(10, 12, .8, .16) + dot(1, 13, .7, .28, "#fff")) +
    P("terry", 10, 8, line("M1 6Q3 .5 5 6Q7 .5 9 6", 1.2, .22) + line("M1 7.4Q3 2 5 7.4Q7 2 9 7.4", .7, .25, "#fff")) +
    P("twill", 8, 8, line("M-1 9L9 -1", 1.6, .2) + line("M-1 5L5 -1M3 9L9 3", 1.6, .2) + line("M-1 7L7 -1M1 9L9 1", .6, .22, "#fff")) +
    P("twillf", 5, 5, line("M-1 6L6 -1", 1.1, .2) + line("M-1 3L3 -1M2 6L6 2", 1.1, .2)) +
    P("plain", 5, 5, box(0, 0, 2.5, 2.5, .12) + box(2.5, 2.5, 2.5, 2.5, .12) + box(2.5, 0, 2.5, 2.5, .1, "#fff") + box(0, 2.5, 2.5, 2.5, .1, "#fff")) +
    P("denim", 6, 6, line("M-1 7L7 -1", 1.7, .28, "#1B2438") + line("M-1 4L4 -1M2 7L7 2", 1.7, .28, "#1B2438") + dot(3, 1, .5, .45, "#fff") + dot(1, 4.4, .45, .4, "#fff")) +
    P("cord", 12, 4, box(0, 0, 7, 4, .14, "#fff") + box(7, 0, 5, 4, .18)) +
    P("ripstop", 24, 24, line("M0 0H24M0 12H24M0 0V24M12 0V24", 1.5, .24) + line("M0 6H24M0 18H24M6 0V24M18 0V24", .5, .12)) +
    P("mesh", 7, 6, dot(3.5, 1.5, 1.4, .3) + dot(0, 4.5, 1.4, .3) + dot(7, 4.5, 1.4, .3)) +
    P("pebble", 30, 30, line("M4 6Q9 1 14 5Q17 10 11 13Q5 12 4 6Z", .8, .14) + line("M19 4Q26 3 27 10Q24 15 18 12Q15 8 19 4Z", .8, .12) + line("M5 20Q11 16 15 21Q14 27 7 27Q2 25 5 20Z", .8, .13) + line("M20 19Q27 18 29 24Q25 29 19 27Q16 23 20 19Z", .8, .11) + dot(9, 8, .9, .1, "#fff") + dot(23, 8, .9, .1, "#fff") + dot(10, 23, .9, .1, "#fff") + dot(23, 23, .9, .1, "#fff")) +
    P("suede", 18, 18, dot(2, 3, .6, .22) + dot(7, 1, .5, .3, "#fff") + dot(12, 4, .6, .22) + dot(16, 8, .5, .3, "#fff") + dot(4, 9, .5, .3, "#fff") + dot(9, 11, .6, .22) + dot(14, 15, .5, .3, "#fff") + dot(2, 15, .6, .22) + dot(8, 16, .5, .3, "#fff")) +
    P("smooth", 60, 60, dot(8, 12, .5, .12, "#fff") + dot(34, 40, .5, .1, "#fff") + dot(50, 9, .5, .1) + dot(18, 50, .5, .1)) +
    P("felt", 16, 16, dot(2, 2, .9, .14) + dot(9, 3, .8, .26, "#fff") + dot(14, 9, .9, .14) + dot(5, 10, .8, .26, "#fff") + dot(11, 14, .9, .14) + dot(1, 13, .7, .26, "#fff")) +
    P("quilt", 30, 30, '<path d="M15 0L30 15L15 30L0 15Z" fill="#fff" fill-opacity=".08" stroke="' + INK + '" stroke-opacity=".3" stroke-width="1.4"/>') +
    P("sherpa", 12, 12, line("M2 7a2.1 2.1 0 1 1 4.2 0", 1.2, .5, "#fff") + line("M7 11a2.1 2.1 0 1 1 4.2 0", 1.2, .5, "#fff") + line("M2.4 3a1.6 1.6 0 1 1 3.2 0", .9, .2)) +
    P("knit", 10, 12, line("M1 2L5 10L9 2", 2, .24) + line("M1 3.4L5 11.4L9 3.4", 1.1, .3, "#fff")) +
    P("plaid", 40, 40, box(8, 0, 8, 40, .15) + box(0, 8, 40, 8, .15) + box(28, 0, 2, 40, .1, "#fff") + box(0, 28, 40, 2, .1, "#fff"));
  var LAYERS = { slub: ["jerseyf", "slubx"], twill: ["twill"] };

  function shade() {
    return '<linearGradient id="fp-shade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>';
  }
  document.body.insertAdjacentHTML("afterbegin", '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' + DEFS + shade() + "</defs></svg>");

  /* the pale ground darkens behind very light colours so a white button still shows */
  function groundFor(h) {
    var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h || ""); if (!m) return "#E6E1D6";
    var l = (0.2126 * parseInt(m[1], 16) + 0.7152 * parseInt(m[2], 16) + 0.0722 * parseInt(m[3], 16)) / 255;
    return l > .82 ? "#9A948A" : l > .68 ? "#C4BEB2" : "#E6E1D6";
  }
  function swatch(it, cls, tone, big) {
    if (drawer && !it.photo) {
      var tn = tone || (it.colours && it.colours[0] ? it.colours[0].hex : "#888");
      return '<svg class="' + (cls || "") + '" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + esc(it.name) + ' drawing"><rect x="-300" y="-300" width="800" height="750" fill="' + groundFor(tn) + '"/>' + drawer(it, tn) + "</svg>";
    }
    if (it.photo) return '<img class="' + (cls || "") + '" data-ph="' + esc(it.id) + '" src="' + esc(big ? it.photoBig : it.photo) + '" alt="' + esc(it.name) + (drawer ? ", photo" : " swatch photo") + '" loading="lazy" referrerpolicy="no-referrer">';
    var L = (LAYERS[it.pat] || [it.pat]).map(function (p) { return '<rect width="200" height="150" fill="url(#fp-' + p + ')"/>'; }).join("");
    return '<svg class="' + (cls || "") + '" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(it.name) + ' swatch drawing"><rect width="200" height="150" fill="' + esc(tone || it.tone) + '"/>' + L + '<rect width="200" height="150" fill="url(#fp-shade)"/></svg>';
  }

  /* ---------- helpers ---------- */
  var groupById = {}; cfg.groups.forEach(function (g) { groupById[g.id] = g; });
  var subById = {}; (cfg.subs || []).forEach(function (s) { subById[s.id] = s; });
  function catOf(id) { return D.cat(id) || (D.extraCat && D.extraCat(id)); }
  function unitOf(it) { return it.unit || (cfg.units && (cfg.units[it.kind] || cfg.units.woven)) || cfg.unit || "metre"; }
  function range(a, suf) { return a[0] === a[1] ? a[0] + suf : a[0] + "–" + a[1] + suf; }
  function weightOf(it) { return it.thick ? range(it.thick, " mm") : it.gsm ? range(it.gsm, " gsm") : ""; }
  function money(n, cur) { return (cur || "USD") + " " + (Math.round(n * 100) / 100).toFixed(2); }
  /* price in the item's unit; a price per kg also shows per metre when a weight and a width are known */
  function priceText(it) {
    if (it.price == null) return null;
    var unit = unitOf(it), t = money(it.price, it.currency) + " per " + unit;
    if (unit === "kg" && it.width) {
      var g = it.avail && it.avail.length ? it.avail[0] : (it.gsm ? (it.gsm[0] + it.gsm[1]) / 2 : 0);
      if (g) t += " (about " + money(it.price * g * (it.width / 100) / 1000, it.currency) + " per metre at " + g + " gsm, " + it.width + " cm wide)";
    }
    return t;
  }
  function haystack(it) {
    return [it.name, it.comp, it.hand, it.note, (it.make || []).join(" "), (it.good || []).map(function (c) { var k = catOf(c); return k ? k.name : c; }).join(" "), (it.colours || []).map(function (c) { return c.name; }).join(" "), (it.chips || []).join(" "), (it.spec || []).map(function (r) { return r[1]; }).join(" "), (groupById[it.group] || {}).name, it.sub ? subById[it.sub].name : ""].join(" ").toLowerCase();
  }

  /* ---------- state, kept in the address so a view can be linked ---------- */
  var Q = new URLSearchParams(location.search);
  var S = { q: Q.get("q") || "", g: Q.get("g") || "", k: Q.get("k") || "", s: Q.get("s") || "", u: Q.get("u") || "" };
  if (S.g && !groupById[S.g]) S.g = "";
  function pushUrl() {
    var p = new URLSearchParams();
    ["q", "g", "k", "s", "u"].forEach(function (k) { if (S[k]) p.set(k, S[k]); });
    var s = p.toString();
    history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + location.hash);
  }

  var tabs = $("gx-tabs"), kindSeg = $("gx-kind"), subSeg = $("gx-sub"), goodSel = $("gx-good"), qIn = $("gx-q"), grid = $("gx-grid"), count = $("gx-count"), reset = $("gx-reset"), none = $("gx-none");

  var KINDS = cfg.kinds || (gid === "fabrics" ? [{ id: "knit", name: "Knit" }, { id: "woven", name: "Woven" }] : []), SUBS_AT = cfg.subsGroup || (cfg.subs ? "leather" : "");
  function counts(filter) { var n = {}; cfg.items.forEach(function (it) { if (filter(it)) n[it.group] = (n[it.group] || 0) + 1; }); return n; }

  function buildFilters() {
    var total = cfg.items.length, n = counts(function () { return true; });
    tabs.innerHTML = '<button type="button" class="gx-chip" data-g="" aria-pressed="false">All <small>' + total + "</small></button>" +
      cfg.groups.map(function (g) { return '<button type="button" class="gx-chip" data-g="' + g.id + '" aria-pressed="false">' + esc(g.name) + " <small>" + (n[g.id] || 0) + "</small></button>"; }).join("");
    kindSeg.innerHTML = KINDS.length ? [["", "All"]].concat(KINDS.map(function (k) { return [k.id, k.name]; })).map(function (o) { return '<button type="button" data-k="' + o[0] + '" aria-pressed="false">' + o[1] + "</button>"; }).join("") : "";
    subSeg.innerHTML = [{ id: "", name: "All leather", short: "All" }].concat(cfg.subs || []).map(function (o) { return '<button type="button" data-s="' + o.id + '" aria-pressed="false" title="' + esc(o.name) + '">' + esc(o.short || o.name) + "</button>"; }).join("");
    var seen = {}; cfg.items.forEach(function (it) { (it.good || []).forEach(function (c) { seen[c] = 1; }); });
    var cats = D.categories.concat(D.extraCategories || []).filter(function (c) { return seen[c.id]; });
    goodSel.innerHTML = '<option value="">Any garment</option>' + cats.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + "</option>"; }).join("");
  }

  function match(it) {
    if (S.g && it.group !== S.g) return false;
    if (S.k && it.kind !== S.k) return false;
    if (S.s && it.sub !== S.s) return false;
    if (S.u && (it.good || []).indexOf(S.u) < 0) return false;
    if (S.q) { var h = haystack(it); return S.q.toLowerCase().split(/\s+/).every(function (w) { return !w || h.indexOf(w) >= 0; }); }
    return true;
  }

  function card(it) {
    var g = groupById[it.group], w = weightOf(it), p = priceText(it);
    var good = (it.good || []).slice(0, 3).map(function (c) { var k = catOf(c); return k ? "<span>" + esc(k.name) + "</span>" : ""; }).join("");
    var more = (it.good || []).length > 3 ? "<span>+" + ((it.good || []).length - 3) + "</span>" : "";
    var cs = it.colours || [], dots = cs.length ? '<span class="gx-card__cols" role="img" aria-label="' + cs.length + ' sample colours: ' + esc(cs.map(function (c) { return c.name; }).join(", ")) + '">' + cs.slice(0, 6).map(function (c) { return '<i style="background:' + c.hex + '"></i>'; }).join("") + (cs.length > 6 ? "<em>+" + (cs.length - 6) + "</em>" : "") + "</span>" : "";
    return '<li><button type="button" class="gx-card" data-id="' + it.id + '" aria-haspopup="dialog">' +
      '<span class="gx-card__art">' + swatch(it) + (it.photo ? '<em class="gx-card__photo">' + (it.credit && it.credit.closest ? "Photo, closest match" : "Photo") + "</em>" : "") + (it.sub ? '<em class="gx-card__tag">' + esc(subById[it.sub].name) + "</em>" : "") + "</span>" +
      '<span class="gx-card__body"><small>' + esc(g.name) + "</small><b>" + esc(it.name) + "</b>" +
      '<span class="gx-card__comp">' + esc(it.comp) + "</span>" + dots +
      '<span class="gx-card__spec">' + (it.chips ? it.chips.slice(0, 2).map(function (c) { return "<i>" + esc(c) + "</i>"; }).join("") : "<i>" + w + "</i>") + '<i class="' + (p ? "" : "is-pending") + '">' + (p ? esc(p.split(" (")[0]) : "Price pending") + "</i></span>" +
      '<span class="gx-card__good">' + good + more + "</span></span></button></li>";
  }

  function render() {
    var list = cfg.items.filter(match);
    grid.innerHTML = list.map(card).join("");
    none.hidden = list.length > 0;
    var any = S.q || S.g || S.k || S.s || S.u;
    count.textContent = (any ? list.length + " of " + cfg.items.length : cfg.items.length) + " " + TXT.noun;
    reset.hidden = !any;
    Array.prototype.forEach.call(tabs.children, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-g") === S.g)); });
    Array.prototype.forEach.call(kindSeg.children, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-k") === S.k)); });
    Array.prototype.forEach.call(subSeg.children, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === S.s)); });
    var leather = !!SUBS_AT && S.g === SUBS_AT;
    kindSeg.hidden = leather || !KINDS.length;  /* leather has its own type filter */
    subSeg.hidden = !leather;
    goodSel.value = S.u; qIn.value = S.q;
    var gb = $("gx-blurb"); if (gb) gb.textContent = S.g ? groupById[S.g].blurb : TXT.pick;
    pushUrl();
  }

  tabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; S.g = b.getAttribute("data-g"); S.k = ""; S.s = ""; render(); });
  kindSeg.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; S.k = b.getAttribute("data-k"); render(); });
  subSeg.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; S.s = b.getAttribute("data-s"); render(); });
  goodSel.addEventListener("change", function () { S.u = goodSel.value; render(); });
  var tm; qIn.addEventListener("input", function () { clearTimeout(tm); tm = setTimeout(function () { S.q = qIn.value.trim(); render(); }, 120); });
  reset.addEventListener("click", function () { S = { q: "", g: "", k: "", s: "", u: "" }; render(); });
  none.addEventListener("click", function (e) { if (e.target.closest("button")) reset.click(); });

  /* ---------- the detail dialog ---------- */
  var dlg = $("gx-dlg"), last = null;
  /* the smooth-scroll library swallows the wheel while it is stopped, so the dialog opts out and scrolls natively */
  dlg.setAttribute("data-lenis-prevent", ""); $("gx-dlg-in").setAttribute("data-lenis-prevent", "");
  function row(k, v) { return "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>"; }
  function colourBlock(it) {
    var cs = it.colours || []; if (!cs.length) return "";
    return '<h3>' + esc(it.colourLabel || TXT.colours) + '</h3><div class="gx-cols" role="group" aria-label="Colour options for ' + esc(it.name) + '">' +
      cs.map(function (c, i) { return '<button type="button" class="gx-col" data-c="' + i + '" aria-pressed="' + (i === 0) + '"><i style="background:' + c.hex + '"></i>' + esc(c.name) + "</button>"; }).join("") +
      '</div><p class="gx-cols__fine">' + cs.length + ' sample ' + (cs.length === 1 ? 'colour' : 'colours') + (it.photo ? '. The photo shows one real colour. ' : '. Pick one to see the drawing in it. ') + 'The real colour range, and any Pantone match, is confirmed with the vendor.</p>';
  }
  function capHtml(it, c) {
    if (it.photo) return creditHtml(it) + (it.credit && it.credit.closest ? " The closest real example we have found: your sample may look different." : "") + " A stand-in until we add our own photos.";
    return capText(it, c);
  }
  function capText(it, c) { return TXT.drawing + (c && !it.photo ? " in " + esc(c.name) : "") + (it.photo ? "" : ". " + TXT.photos); }
  function detail(it) {
    var g = groupById[it.group], unit = unitOf(it), p = priceText(it);
    var styles = it.ref ? D.styles.filter(function (s) { return s.fabric === it.ref; }) : [];
    var good = (it.good || []).map(function (c) { var k = catOf(c); return k ? '<a class="gx-tagl" href="category.html?cat=' + c + '">' + esc(k.name) + "</a>" : ""; }).join("");
    var rows = it.spec ?
      it.spec.map(function (r) { return row(esc(r[0]), r[1] ? esc(r[1]) : '<span class="gx-pend">Pending vendor confirmation</span>'); }).join("") + row("Price per " + unit, p ? "<b>" + esc(p) + "</b>" : '<span class="gx-pend">Pending vendor quote</span>') :
      row(it.thick ? "Thickness (typical)" : "Weight (typical)", "<b>" + weightOf(it) + "</b>") +
      (it.thick ? "" : row("Weights available", it.avail && it.avail.length ? it.avail.join(", ") + " gsm" : '<span class="gx-pend">Pending vendor confirmation</span>')) +
      row("Make-up (typical)", esc(it.comp)) +
      row("Width", it.width ? it.width + " cm" : '<span class="gx-pend">Pending vendor confirmation</span>') +
      row("Feel", esc(it.hand)) +
      row("Price per " + unit, p ? "<b>" + esc(p) + "</b>" : '<span class="gx-pend">Pending vendor quote</span>');
    return '<div class="gx-dlg__art">' + swatch(it, "", null, true) + '<p class="gx-dlg__cap" id="gx-cap">' + capHtml(it, it.colours && it.colours[0]) + "</p></div>" +
      '<div class="gx-dlg__body"><p class="gx-dlg__eyebrow">' + esc(g.name) + (it.sub ? " · " + esc(subById[it.sub].name) : "") + "</p>" +
      '<h2 id="gx-dlg-title">' + esc(it.name) + "</h2>" +
      (it.note ? '<p class="gx-dlg__note">' + esc(it.note) + "</p>" : "") +
      "<dl>" + rows + "</dl>" + colourBlock(it) +
      '<h3>' + esc(TXT.good) + '</h3><div class="gx-dlg__tags">' + good + "</div>" +
      "<h3>" + esc(TXT.make) + "</h3><ul class=\"gx-dlg__make\">" + (it.make || []).map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>" +
      (styles.length ? "<h3>" + esc(TXT.styles) + "</h3><div class=\"gx-dlg__tags\">" + styles.slice(0, 8).map(function (s) { return '<a class="gx-tagl" href="product.html?sku=' + s.sku + '">' + esc(s.name) + "</a>"; }).join("") + "</div>" : "") +
      '<div class="gx-dlg__cta"><a class="btn" href="design.html">Start your own style</a><button type="button" class="btn btn--paper" data-close>Close</button></div>' +
      '<p class="gx-dlg__fine">' + esc(TXT.fine) + "</p></div>";
  }
  var cur = null;
  function open(id, trigger) {
    var it = cfg.items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    cur = it;
    last = trigger || null;
    $("gx-dlg-in").innerHTML = detail(it);
    if (!dlg.open) dlg.showModal();
    if (window.Motion && window.Motion.lenis) window.Motion.lenis.stop();
    document.documentElement.style.overflow = "hidden";
    history.replaceState(null, "", location.pathname + location.search + "#" + id);
  }
  function closed() {
    document.documentElement.style.overflow = "";
    if (window.Motion && window.Motion.lenis) window.Motion.lenis.start();
    history.replaceState(null, "", location.pathname + location.search);
    if (last && document.contains(last)) last.focus({ preventScroll: true });
  }
  grid.addEventListener("click", function (e) { var b = e.target.closest(".gx-card"); if (b) open(b.getAttribute("data-id"), b); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
  dlg.addEventListener("click", function (e) {
    var b = e.target.closest(".gx-col"); if (!b || !cur) return;
    var c = (cur.colours || [])[+b.getAttribute("data-c")], art = dlg.querySelector(".gx-dlg__art svg"), cap = $("gx-cap");
    if (!c) return;
    Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    if (cur.photo) return;   /* a photo shows one real colour: the chips stay as sample colours */
    if (art) { var host = art.parentNode; host.removeChild(art); host.insertAdjacentHTML("afterbegin", swatch(cur, "", c.hex)); }
    if (cap) cap.textContent = capText(cur, c);
  });
  dlg.addEventListener("close", closed);

  /* a photo that does not load falls back to the drawing */
  document.addEventListener("error", function (e) {
    var im = e.target; if (!im || im.tagName !== "IMG" || !im.hasAttribute("data-ph")) return;
    var it = cfg.items.filter(function (x) { return x.id === im.getAttribute("data-ph"); })[0]; if (!it) return;
    it.photo = null; it.credit = null;
    im.outerHTML = swatch(it, im.className);
    var tg = dlg.querySelector(".gx-dlg__cap"); if (tg && cur === it) tg.textContent = capText(it, it.colours && it.colours[0]);
  }, true);
  var nPh = cfg.items.filter(function (it) { return it.photo; }).length;
  if (nPh) grid.insertAdjacentHTML("afterend", '<p class="gx-credits">' + nPh + " of " + cfg.items.length + " items show a real photo from a free-licence library. The credit is in each detail view. The rest show our drawing until we add photos.</p>");

  buildFilters(); render();
  if (location.hash.length > 1) open(decodeURIComponent(location.hash.slice(1)));
  window.ThrGallery = { state: S, items: cfg.items, priceText: priceText, open: open };
})();
