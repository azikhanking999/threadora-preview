/* Renders one style's tech pack from data.js (what the style is) and techdata.js (how it is made).
   Seven sheets: cover, measurements, construction, materials and colours, decoration labels and packing, quality, sample stages and sign-off.
   Everything shown is a DRAFT starting spec, confirmed on the pre-production sample. */
(function () {
  var D = window.THR, F = window.Flats, T = window.TechData, U = window.ThrUI, FR = U.rules, Art = window.ThrArt, Draft = window.ThrDraft, Q = window.ThrQuote, Cfg = window.ThrConfig;
  var VERSION = "v0.1 draft", DATE = "15 Dec 2026", TOTAL = 7;
  var unit = "cm";
  /* everything below is derived from one model: the buyer's saved selections, a quote line, or the standard spec of the style */
  var M, s, c, fab, bottom, fam, SZ, acc, isBag, isCap, isBeanie, woven, knit, THING, SHRINK, base, dsku, sel;

  /* ---------- the model: where the numbers on the pack come from ---------- */
  function cleanState(st, r) {
    var cat = r.cat, out = JSON.parse(JSON.stringify(st || {}));
    out.colours = (Array.isArray(out.colours) ? out.colours : []).filter(function (id) { return !!D.colour(id); });
    if (!D.fabrics[out.fabric] || cat.fabrics.indexOf(out.fabric) < 0) out.fabric = r.draw.fabric;
    out.gsm = parseInt(out.gsm, 10) || D.fabrics[out.fabric].gsm[0];
    out.placements = Array.isArray(out.placements) ? out.placements : [];
    out.files = Array.isArray(out.files) ? out.files : [];
    out.sizes = out.sizes || {};
    if (["none", "screen", "embroidery", "dtf", "sublimation"].indexOf(out.deco) < 0) out.deco = "none";
    out.label = out.label === "own" ? "own" : "blank"; out.pack = out.pack === "fold" ? "fold" : "poly";
    out.mode = out.mode === "sample" ? "sample" : "bulk"; out.notes = String(out.notes || "");
    return out;
  }
  function loadModel() {
    var lineId = U.param("line"), skuP = U.param("sku"), std = U.param("standard") === "1", line = null, rec = null;
    if (lineId && Q) { line = Q.all().filter(function (l) { return l.id === lineId; })[0] || null; if (line) skuP = line.sku; }
    var r = U.resolve(skuP) || U.resolve(D.styles[0].sku), sku = U.resolve(skuP) ? skuP : D.styles[0].sku;
    var m = { sku: sku, custom: r.custom, cat: r.cat, base: r.draw, src: "standard", st: null, items: {}, imgs: {}, t: "", name: r.custom ? "Your own " + r.cat.name.toLowerCase() + " style" : r.style.name,
      desc: r.custom ? "A style you describe, built on the standard " + r.cat.name.toLowerCase() + " block. We review it before quoting." : r.style.desc };
    if (!r.custom) { m.photo = r.style.photo || ""; m.photoNote = r.style.photoNote || ""; }
    var st = null, design = null;
    if (!std) {
      if (line) { st = line; design = line.design || null; m.t = line.t || ""; m.src = "line"; m.line = line; }
      else if (Draft) { rec = Draft.get(sku); if (rec && rec.st) { st = rec.st; design = rec.design || null; m.t = rec.t || ""; m.src = "draft"; } }
    }
    if (!st) {
      var f0 = r.custom ? r.cat.fabrics[0] : r.style.fabric;
      st = { colours: r.custom ? [] : r.style.colours.slice(), fabric: f0, gsm: r.custom ? D.fabrics[f0].gsm[0] : r.style.gsm, deco: "none", placements: [], files: [], sizes: {}, label: "blank", pack: "poly", mode: "", notes: "" };
      if (r.custom) st.colours = [D.colours[0].id];
    }
    m.st = cleanState(st, r);
    if (m.src !== "standard") { m.design = design || null; m.items = (design && design.items) || {}; m.imgs = (design && design.imgs) || {}; m.inkx = (design && design.inkx) || []; m.pmsNote = (design && design.pmsNote) || ""; m.studioFiles = []; }
    m.total = Cfg ? Cfg.total(m.st) : 0;
    m.type = m.src === "line" && m.line.quoteType ? m.line.quoteType : (m.src !== "standard" && Cfg ? Cfg.validate(m.st).type : "standard");
    return m;
  }
  function setup(m) {
    M = m; base = m.base; dsku = base.sku; sel = m.st;
    s = { sku: m.sku, name: m.name, desc: m.desc, photo: m.photo || "", photoNote: m.photoNote || "", kind: base.kind, cat: m.cat.id, fabric: sel.fabric, gsm: sel.gsm, colours: sel.colours.slice() };
    c = m.cat; fab = D.fabrics[s.fabric];
    bottom = F.isBottom(s.kind); fam = T.family(s.kind); SZ = T.sizesFor(s.kind);
    /* caps, beanies and bags: one size, no neck or size label */
    acc = c.sizes.length === 1 || SZ.list.length === 1;
    isBag = c.id === "bags"; isCap = c.id === "caps"; isBeanie = c.id === "beanies";
    /* knit, woven or accessory is decided from the fabric and the family, not from one family name */
    woven = FR.structure(fab, fam) === "woven"; knit = !woven;
    THING = acc ? "item" : "garment"; SHRINK = woven ? 3 : 5;
  }
  function when(t) { var d = t ? new Date(t) : null; return d && !isNaN(d) ? d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : ""; }
  var decoNames = { none: "No decoration (blanks)", screen: "Screen print", embroidery: "Embroidery", dtf: "DTF transfer", sublimation: "Sublimation" };

  function esc(x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function flat(o) { return F.svg(s.kind, Object.assign({ fill: "#fff", label: s.name, sku: dsku }, o || {})); }
  /* numbered callouts sit in the margins and point to the exact detail with a leader line */
  function withCallouts(svg, list) {
    var m = svg.match(/viewBox="(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)"/);
    if (!m) return svg;
    var x0 = +m[1], y0 = +m[2], w = +m[3], h = +m[4], PAD = 36;
    svg = svg.replace(m[0], 'viewBox="' + (x0 - PAD) + " " + y0 + " " + (w + 2 * PAD) + " " + h + '"');
    var items = list.map(function (o) {
      var a = F.anchor && F.anchor(s.kind, o.op, dsku), p = a ? [a.x, a.y] : (o.pos && o.pos.length > 1 ? o.pos : null);
      if (!p) return null;
      return { n: o.n, ax: p[0], ay: p[1], side: p[0] < x0 + w / 2 ? "L" : "R" };
    }).filter(Boolean);
    var out = "";
    ["L", "R"].forEach(function (side) {
      var col = items.filter(function (i) { return i.side === side; }).sort(function (a, b) { return a.ay - b.ay; }), prev = y0 + 8;
      col.forEach(function (i) { i.cy = Math.max(i.ay, prev + 27); prev = i.cy; });
      var over = prev - (y0 + h - 12);
      if (over > 0) col.forEach(function (i) { i.cy -= over; });
      for (var k = col.length - 2; k >= 0; k--) if (col[k].cy > col[k + 1].cy - 27) col[k].cy = col[k + 1].cy - 27;
      col.forEach(function (i) {
        var cx = side === "L" ? x0 - PAD + 18 : x0 + w + PAD - 18, sx = side === "L" ? cx + 11 : cx - 11;
        out += '<g class="co"><path class="co-l" d="M' + sx.toFixed(1) + " " + i.cy.toFixed(1) + " L" + i.ax.toFixed(1) + " " + i.ay.toFixed(1) + '"/><circle class="co-d" cx="' + i.ax.toFixed(1) + '" cy="' + i.ay.toFixed(1) + '" r="3"/><circle cx="' + cx + '" cy="' + i.cy.toFixed(1) + '" r="11"/><text x="' + cx + '" y="' + (i.cy + 4).toFixed(1) + '" text-anchor="middle">' + i.n + "</text></g>";
      });
    });
    return svg.replace(/<\/svg>$/, out + "</svg>");
  }
  function withArea(kindView) {
    var svg = F.svg(s.kind, { fill: "#fff", view: kindView.id, label: s.name, sku: dsku });
    var a = kindView.area, vbRe = /viewBox="[^"]*"/;
    svg = svg.replace(vbRe, 'viewBox="' + kindView.vb + '"');
    var r = '<rect class="pa" x="' + (a.cx - a.w / 2) + '" y="' + (a.cy - a.h / 2) + '" width="' + a.w + '" height="' + a.h + '" rx="3" transform="rotate(' + a.rot + ' ' + a.cx + ' ' + a.cy + ')"/>';
    return svg.replace(/<\/svg>$/, r + "</svg>");
  }
  /* numbered operations; front or back comes from the drawing's anchor first, then from the data */
  function numberedOps() {
    return T.ops(s.kind).map(function (o, i) {
      var a = F.anchor && F.anchor(s.kind, o.op, dsku);
      return Object.assign({ n: i + 1 }, o, { back: a ? a.back : !!o.back });
    });
  }
  function notesOf() { return M.custom ? [] : T.notes(s.sku); }
  function extraOf() { return M.custom ? [] : T.extra(s.sku); }
  function half(v) { return Math.round(v * 2) / 2; }
  function fmt(v) { return unit === "cm" ? v.toFixed(1) : (v / 2.54).toFixed(2); }

  function metaText(n) {
    var a = [s.sku];
    if (M.src === "standard") a.push(VERSION, DATE); else { a.push(M.src === "line" ? "Your tech pack, quote line" : "Your tech pack"); if (M.t) a.push("Saved " + when(M.t)); }
    a.push("Sheet " + n + " of " + TOTAL); return a.join(" &nbsp;|&nbsp; ");
  }
  function sheet(n, id, title, body) {
    return '<section class="sheet" id="' + id + '" aria-labelledby="' + id + '-t">' +
      '<header class="sheet__top"><span class="sheet__brand">threadora<i>.</i></span><b id="' + id + '-t">' + title + '</b>' +
      '<span class="sheet__meta">' + metaText(n) + '</span></header>' +
      '<div class="sheet__body">' + body + '</div>' +
      '<footer class="sheet__foot"><span>' + esc(s.name) + ' (' + s.sku + ')</span><span>' + (M.src === "standard" ? "Draft starting spec. Confirmed on the pre-production sample with the partner factory." : "Draft, to be confirmed on the pre-production sample with the partner factory.") + '</span></footer></section>';
  }
  function kv(rows) {
    rows = rows.filter(function (r) { return r && r[1] != null && r[1] !== "" && r[1] !== "undefined"; });
    return '<dl class="kv">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join("") + '</dl>';
  }
  function table(head, rows, cls) {
    return '<div class="tbl-wrap"><table class="tbl ' + (cls || "") + '"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join("") + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (x, i) { return (i === 0 ? '<th scope="row">' : '<td>') + (x == null ? "" : x) + (i === 0 ? '</th>' : '</td>'); }).join("") + '</tr>'; }).join("") + '</tbody></table></div>';
  }

  /* ---------- colour and selection helpers ---------- */
  function cwName(i) { return i.custom && i.name === i.pms ? "Buyer's own colour" : i.name; }
  function pmsNote(i) { return i.pms ? i.pms + (i.custom ? ", buyer's own Pantone reference" : "") : "No PMS listed"; }
  function swatch(i, cls) { return '<i class="' + (cls || "") + (i.noHex ? " sw--none" : "") + '"' + (i.noHex ? "" : ' style="background:' + i.hex + '"') + '></i>'; }
  function placeNames() { return sel.placements.map(function (id) { return Cfg.plName(c, id); }); }
  function decoLine() { return sel.deco === "none" ? decoNames.none : decoNames[sel.deco] + " on " + (placeNames().join(", ") || "places to be chosen"); }
  function labelLine() { return (sel.label === "own" ? "Your own label" : acc ? "Plain main label" : "Plain neck label") + ", " + (sel.pack === "poly" ? "each piece in a poly bag" : "folded, packed in cartons"); }
  function artFiles() { return sel.files.filter(function (f) { return f.kind === "art"; }); }
  /* one entry per garment colour (or one for all colours in an older draft) */
  function groups() { return M.design ? Art.groupsOf(M.design, sel.colours) : []; }
  function layerCount() { return M.design ? Art.stats(M.design).layers : 0; }
  /* the picture files placed in the studio, by name (listed with the artwork files) */
  function pictureNames() { var seen = {}, out = []; groups().forEach(function (g) { Object.keys(g.items).forEach(function (v) { (g.items[v] || []).forEach(function (it) { if (it.type === "img") { var n = it.name || (M.imgs[it.ref] && M.imgs[it.ref].name) || "picture"; if (!seen[n]) { seen[n] = 1; out.push(n); } } }); }); }); return out; }
  function kb(n) { return n ? " (" + (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB") + ")" : ""; }
  function hexColour(hx) {
    var h = String(hx || "").toLowerCase(), k = D.colours.filter(function (x) { return x.hex.toLowerCase() === h; })[0];
    return k ? U.colourInfo(k.id) : { name: String(hx).toUpperCase(), pms: "", hex: hx, noHex: false };
  }
  /* the colours used by text and shape layers; each is an ink (screen print) or a thread (embroidery) */
  /* every colour used by text and shape layers, in any colourway, plus the colours added by hand; each is an ink (screen print) or a thread (embroidery) */
  function inkList() {
    var seen = {}, out = [];
    function add(i) { if (!seen[i.key]) { seen[i.key] = 1; out.push(i); } }
    groups().forEach(function (g) { var L = Art.inkLists(g.items); Object.keys(L).forEach(function (v) { L[v].inks.forEach(add); }); });
    (M.inkx || []).forEach(function (x) { add(Art.inkInfo(x.hex, x.ref)); });
    return out;
  }
  function hexColour2(hx, ref) { var i = Art.inkInfo(hx, ref); return { name: i.name, pms: i.pms && i.pms !== i.name ? i.pms : "", hex: i.hex, noHex: i.noHex }; }
  function inkHtml(i) { return '<li>' + swatch(i, "ink-sw") + '<span>' + esc(i.name) + ' <small>' + (i.pms ? esc(i.pms) : "Pantone to be confirmed") + '</small></span></li>'; }
  function cwItem(id) { var i = U.colourInfo(id); return '<li>' + swatch(i) + '<span>' + esc(cwName(i)) + ' <small>' + esc(pmsNote(i)) + '</small></span></li>'; }

  /* the real photo of the item, when we have one (a reference photo until we have our own) */
  function photoFig() {
    var p = U.photo ? U.photo(s) : "";
    if (!p) return "";
    /* our own style photos come as a front and back pair (name-front-m.jpg, name-back-m.jpg) */
    var back = /-front(-m|-t)?\.jpg$/.test(p) ? p.replace(/-front(-m|-t)?\.jpg$/, "-back$1.jpg") : "";
    function box(src, view) { return '<div class="phbox"><img referrerpolicy="no-referrer" alt="' + esc(s.name) + ', ' + view + ' view" src="' + esc(src) + '"></div>'; }
    return '<figure class="cover__photo' + (back ? " cover__photo--pair" : "") + '">' + (back ? '<div class="phpair">' + box(p, "front") + box(back, "back") + '</div>' : box(p, "front")) + '<figcaption><b>' + esc(U.photoNote(s)) + (back ? ", front and back" : "") + '.</b> For look and feel. The drawings and numbers on these sheets set the spec.</figcaption></figure>';
  }

  /* ---------- sheet 1: cover ---------- */
  function cover() {
    var std = M.src === "standard";
    var cols = s.colours.map(cwItem).join("");
    var rows = [
      ["Style", esc(s.name)], ["Style number", s.sku], ["Category", c.name], [acc ? "Shape" : "Silhouette", T.fit(s.kind)],
      ["Description", esc(s.desc)], ["Main fabric", fab.name], ["Composition", fab.comp], ["Weight", s.gsm + " GSM"],
      ["Size range", SZ.list.join(", ")], ["Sample size", SZ.list.length === 1 ? SZ.list[0] : SZ.list[SZ.base] + " (graded up and down from here)"]];
    if (!std) rows = rows.concat([["Order type", sel.mode === "sample" ? "Sample" : "Bulk"], ["Total quantity", M.total ? M.total + " pcs" : "Not entered yet"],
      ["Decoration", esc(decoLine())], ["Label and packing", esc(labelLine())], ["Quote type", M.type === "review" ? "Needs review by Threadora" : "Standard spec"]]);
    rows = rows.concat([["Made at", "Partner factories in Lahore, Faisalabad and Multan"], ["Country of origin", "Pakistan, where the " + THING + " is cut and sewn. Confirmed per order."],
      ["Pattern", "Threadora block, set at the sample. Any pattern file travels as a separate DXF."], ["Sample stages", "Proto, fit, size set, pre-production (PP), top of production (TOP)"],
      ["Order", (std ? "Sample first. " : "") + "Bulk from " + D.rules.moq + " pcs. Whether the minimum counts per style or per colour is confirmed in your quote."]]);
    var info = kv(rows);
    var numbered = numberedOps();
    var fr = withCallouts(flat({ dims: true }), numbered.filter(function (o) { return !o.back; }));
    var bk = withCallouts(flat({ view: "back" }), numbered.filter(function (o) { return o.back; }));
    var prep = std ? '<p class="prep"><b>Standard spec.</b> This is the starting spec of the style, not tailored to an order. Choose your colours, fabric, sizes and decoration to get a tech pack for your order.</p>' :
      '<p class="prep"><b>Prepared from your selections.</b> ' + (M.t ? "Saved " + when(M.t) + ". " : "") + 'Draft, to be confirmed on the pre-production sample.</p>';
    return sheet(1, "s1", "Cover and style summary",
      '<div class="cover"><div class="cover__info"><p class="eyebrow">' + (std ? "Tech pack, standard spec" : "Your tech pack") + '</p><h2>' + esc(s.name) + '</h2>' + prep + info +
      (notesOf().length ? '<h3>Key details of this style</h3><ul class="keys">' + notesOf().map(function (x) { return '<li>' + x + '</li>'; }).join("") + '</ul>' : "") + '<h3>Colourways</h3><ul class="cw">' + cols + '</ul><p class="small">Screen colours are a guide. Each colour is approved on a lab dip before bulk.</p></div>' +
      '<div class="cover__art">' + photoFig() + '<figure><div class="art">' + fr + '</div><figcaption>Front. Numbers point to the operations on sheet 3.</figcaption></figure>' +
      '<figure><div class="art">' + bk + '</div><figcaption>Back</figcaption></figure></div></div>' +
      '<div class="status"><b>Status:</b> draft starting spec written by Threadora. It is the base for your sample. Measurements, stitching, trims and colours are confirmed or changed on the pre-production sample, and every change is logged on sheet 7. Where your own pack or measurement guide differs, yours overrides this one.</div>');
  }

  /* ---------- sheet 2: measurements ---------- */
  function method(hasHood, kindWord) {
    var l = [];
    l.push(acc ? "Items are measured finished and laid flat, relaxed unless a row says extended." : "Garments are measured finished, laid flat, after wash, relaxed unless a row says extended.");
    if (acc) l.push("Each row says where the tape sits and whether the value is a width, a length or a circumference. Circumference rows are the full distance round, unless the row says half.");
    else {
      l.push("Girth points (chest, hem, waist, hip, thigh, opening) are half circumference, edge to edge. Double them for the full body measurement.");
      l.push(bottom ? "Lengths run from the top of the waistband. Rise is taken from the crotch seam." : "Lengths run from the high point of shoulder." + (hasHood ? " Hood height is taken with the hood folded in half." : ""));
    }
    l.push(SZ.list.length === 1 ? "There is one size, so nothing is graded. The table gives the finished measurements of the sample." :
      "Grade steps are in the table as the difference per size" + (acc ? "" : ", in half circumference") + "." + (SZ.list.indexOf("3XL") > -1 ? " Sizes 2XL and 3XL are checked in their own fit session, because the core grade does not carry across cleanly." : ""));
    l.push("<b>Tolerances are Threadora default starting values.</b> No published tolerance table exists for " + kindWord + ", so your own table overrides these. Sample pieces are held tighter than bulk.");
    return l.map(function (x) { return "<li>" + x + "</li>"; }).join("");
  }
  function pomSheet() {
    var rows = T.pom(base);
    var head = ["Code", "Point of measure", "How to measure", "Tol. &plusmn; <span class=\"un\">cm</span>"].concat(SZ.list.map(function (z, i) { return (i === SZ.base ? z + " (sample)" : z) + " <span class=\"un\">cm</span>"; }));
    var hasHood = rows.some(function (r) { return /hood/i.test(r.name); });
    var kindWord = acc ? "this kind of product" : woven ? "woven garments" : "knit garments";
    var ext = T.ext(s.kind), extRows = rows.filter(function (r) { return ext.indexOf(r.code) > -1; }).map(function (r) {
      return [r.code, r.name, '<span class="v" data-v="' + r.vals[SZ.base] + '">' + fmt(r.vals[SZ.base]) + '</span> <span class="un">cm</span>', '<span class="fill"></span>', "Stretch evenly to its natural limit without distorting, measure straight across, record on the sample"];
    });
    var extTbl = extRows.length ? '<h3>Stretch points: relaxed and extended</h3>' + table(["Code", "Point", "Relaxed, size M", "Extended, size M", "Method"], extRows, "tbl--s tbl--ext") + '<p class="small">The extended value is recorded on the sample, then added to this table. It is not estimated here.</p>' : "";
    var body = rows.map(function (r) {
      return '<tr><th scope="row">' + r.code + '</th><td>' + r.name + '</td><td class="how">' + r.how + '</td><td class="v" data-v="' + r.tol + '">' + fmt(r.tol) + '</td>' +
        r.vals.map(function (v, i) { return '<td class="v' + (i === SZ.base ? " base" : "") + '" data-v="' + v + '">' + fmt(v) + '</td>'; }).join("") + '</tr>';
    }).join("");
    var art = flat({ dims: true });
    return sheet(2, "s2", "Measurements and grading",
      '<div class="pom"><div class="pom__art"><div class="art">' + art + '</div><p class="small">A, B and C are marked on the drawing. The other points are measured as written in the table.</p></div>' +
      '<div class="pom__tbl"><div class="unit" role="group" aria-label="Units"><button type="button" class="on" data-u="cm">cm</button><button type="button" data-u="in">inches</button></div>' +
      '<div class="tbl-wrap"><table class="tbl tbl--pom" id="pom"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join("") + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
      '<p class="small">Units are printed in every column head and follow the switch above. Tolerance is the most a finished piece may differ from the table. Grading is the step between one size and the next.</p>' + extTbl +
      '<div class="method"><h3>How we measure</h3><ul class="keys">' + method(hasHood, kindWord) + '</ul></div></div></div>');
  }

  /* ---------- sheet 3: construction ---------- */
  function consSheet() {
    var ops = numberedOps();
    var fr = withCallouts(flat(), ops.filter(function (o) { return !o.back; }));
    var bk = withCallouts(flat({ view: "back" }), ops.filter(function (o) { return o.back; }));
    var rows = ops.map(function (o) { return ['<span class="num">' + o.n + '</span>', '<b>' + o.op + '</b>', o.stitch, o.density, o.finish, o.note]; });
    return sheet(3, "s3", "Construction and stitching",
      '<div class="cons"><div class="cons__art"><figure><div class="art">' + fr + '</div><figcaption>Front</figcaption></figure><figure><div class="art">' + bk + '</div><figcaption>Back</figcaption></figure></div>' +
      '<div class="cons__tbl">' + table(["#", "Operation", "Stitch", "Density", "Finish", "Note"], rows, "tbl--ops") +
      '<p class="small">SPI is stitches per inch. Stitch types follow ISO 4915 numbers, and seams are written the ISO 4916 way where a code is needed. Seam allowance defaults to 1 cm on joined seams and is set by the pattern. Density and finish are the starting spec; the factory confirms what its machines run on the sample.</p></div></div>' +
      (T.module(fam).length ? '<h3>' + (acc ? "Checks" : "Garment checks") + ' for this type</h3>' + table(["Item", "Detail (house defaults, validated on the sample)"], T.module(fam), "tbl--s tbl--mod") : ""));
  }

  /* ---------- sheet 4: materials and colours ---------- */
  /* care text, wash method and fabric finish are written from the fabric and the product (DRAFT wording, confirmed on the sample) */
  function careInfo() {
    var wool = /wool/i.test(fab.comp), nylon = FR.nylon(fab);
    if (isBag) return { text: "Spot clean, or wash cold by hand. Do not bleach. Air dry. Do not iron on print.", wash: "one hand wash or spot clean" };
    if (isCap) return { text: "Spot clean, or hand wash cold. Do not bleach. Air dry on a form. Do not iron on embroidery.", wash: "one hand wash" };
    if (isBeanie) return { text: "Hand wash cold, or machine wash gentle in a net. Do not bleach. Dry flat. Do not iron.", wash: "one gentle wash" };
    if (wool && woven) return { text: "Dry clean only. Do not bleach. Do not tumble dry. Steam on the reverse if needed.", wash: "one dry clean" };
    if (wool) return { text: "Wash cold on a wool or gentle cycle, inside out. Do not bleach. Dry flat. Cool iron, not on print.", wash: "one gentle wash at 30 degrees" };
    if (nylon) return { text: "Machine wash cold, gentle cycle. Do not bleach. Hang to dry. Do not iron on print.", wash: "one wash at 30 degrees" };
    if (fab.id === "linen") return { text: "Machine wash cold. Do not bleach. Tumble dry low. Iron medium while damp, not on print.", wash: "one wash at 30 degrees" };
    if (fab.fibre === "poly") return { text: "Machine wash cold, 30 degrees. Do not bleach. Do not tumble dry hot. Do not iron on print. No fabric softener.", wash: "one wash at 30 degrees" };
    if (knit && /knit-c/.test(fab.id)) return { text: "Machine wash cold, 30 degrees, inside out, gentle cycle. Do not bleach. Dry flat or tumble dry low. Iron on low heat, not on print.", wash: "one wash at 30 degrees" };
    return { text: "Machine wash cold, 30 degrees, inside out. Do not bleach. Tumble dry low. Iron on low heat, not on print.", wash: "one wash at 30 degrees" };
  }
  function finishFor() {
    if (isBag) return fab.id === "pack" ? "Back coating or water-repellent finish optional, agreed with the mill" : "Washed and softened, or left raw, set on the sample";
    if (FR.nylon(fab)) return "Plain or water-repellent finish, heat-set, agreed with the mill";
    if (/wool/i.test(fab.comp) && woven) return "Steam-pressed (decatised) melton finish to reduce shrinkage";
    if (/wool|acrylic/i.test(fab.comp) || /knit-c/.test(fab.id)) return "Washed and steam-relaxed so the knit settles before sizing";
    if (fab.fibre === "poly") return "Moisture-wicking finish requested, heat-set for stability";
    if (woven) return "Pre-shrunk and softened. An easy-care finish is optional";
    return "Pre-shrunk, softened, compacted to hold its width";
  }
  /* trim and thread columns of the colourway table: fixed for the first families, taken from the trim list for the rest */
  function cwCols() {
    var known = { tee: ["Neck rib"], hoodie: ["Rib", "Drawcord and zip"], sweat: ["Rib"], active: ["Neck binding"], leggings: ["Waistband"], trouser: ["Pocketing", "Zip tape"], jogger: ["Rib cuffs", "Drawcord"] }[fam];
    if (known) return known;
    var out = [];
    T.trims(s.kind).forEach(function (r) {
      var n = r[0]; if (out.length < 3 && out.indexOf(n) < 0 && /rib|binding|cord|zip|lining|pocketing|elastic|tape|strap|handle|webbing|eyelet|snap|button|peak|sweatband|closure|buckle/i.test(n) && !/care|main label/i.test(n)) out.push(n);
    });
    /* nothing in the trim list applies: a generic thread set, matched to the shell fabric */
    return out.length ? out : ["Topstitch thread", "Bar tack thread"];
  }
  function cwText(col) {
    if (/topstitch/i.test(col)) return "Matched, or a contrast colour agreed on the sample";
    if (/bar tack/i.test(col)) return "Matched to the body";
    if (/pocketing|lining/i.test(col)) return "White or matched, agreed on the sample";
    if (/button|snap|eyelet|buckle|hardware|closure/i.test(col)) return "Finish agreed on the sample";
    return "Matched to the body";
  }
  /* quantities per colour and size (one number per colour for one-size products) */
  function runTable() {
    if (M.src === "standard") return "";
    var one = c.sizes.length === 1, head = ["Colour"].concat(one ? ["Quantity"] : c.sizes.concat(["Total"]));
    var rows = s.colours.map(function (id) {
      var k = U.colourInfo(id), r = sel.sizes[id] || {}, t = 0, cells = c.sizes.map(function (z) { var n = Math.max(0, parseInt(r[z], 10) || 0); t += n; return n || ""; });
      return [swatch(k, "ink-sw") + ' ' + esc(cwName(k)) + (k.pms ? ' <small>' + esc(k.pms) + '</small>' : "")].concat(one ? [t || ""] : cells.concat(['<b>' + t + '</b>']));
    });
    rows.push(["<b>Total</b>"].concat(one ? ["<b>" + M.total + "</b>"] : c.sizes.map(function (z) { var n = 0; s.colours.forEach(function (id) { n += Math.max(0, parseInt((sel.sizes[id] || {})[z], 10) || 0); }); return n ? "<b>" + n + "</b>" : ""; }).concat(["<b>" + M.total + "</b>"])));
    return '<h3>Order quantities</h3>' + (M.total ? "" : '<p class="small">No quantities entered yet.</p>') + table(head, rows, "tbl--run") +
      '<p class="small">' + (sel.mode === "sample" ? "Sample order" : "Bulk order") + ', ' + M.total + ' pcs. Bulk starts at ' + D.rules.moq + ' pcs, counted per style or per colour as confirmed in your quote.</p>';
  }
  function matSheet() {
    var care = careInfo();
    var shrink = "within " + SHRINK + " percent in length and width";
    var fabRows = [["Main fabric", fab.name], ["Composition", fab.comp], ["Weight", s.gsm + " GSM"], ["Fabric finish", finishFor()],
      ["Fabric width", "Confirmed with the mill when the fabric is booked"], ["Consumption", "Set from the pattern and includes wastage"],
      ["Shrinkage target", shrink + " after " + care.wash + ", in the method on the care label"], ["Care text", care.text], ["Fibre content label", fab.comp + ". Origin: Pakistan, where cut and sewn."]];
    var bomRows = [["Main fabric", fab.name + ", " + fab.comp + ", " + s.gsm + " GSM", "Body and sleeves", "Lab dip pending"]].concat(T.trims(s.kind).map(function (r) { return [r[0], r[1], r[2], /(care|back) label|care and main label/i.test(r[0]) ? "Text on this sheet" : "Confirm on the sample"]; })).concat(extraOf().map(function (r) { return [r[0], r[1], r[2], "Confirm on the sample"]; }));
    if (acc) bomRows[0][2] = "Body and panels";
    var CWC = cwCols();
    var cols = s.colours.map(function (id) {
      var k = U.colourInfo(id);
      return ['<span class="sw' + (k.noHex ? ' sw--none' : '') + '"' + (k.noHex ? '' : ' style="background:' + k.hex + '"') + '></span>', '<b>' + esc(cwName(k)) + '</b>', esc(pmsNote(k)), k.noHex ? "No preview" : k.hex, "Matched to the body, after lab dip approval"].concat(CWC.map(cwText));
    });
    return sheet(4, "s4", "Materials, trims and colours",
      '<div class="mat"><div><h3>Fabric</h3>' + kv(fabRows) + '<p class="small">Shrinkage is a target, not a result. ' + (fab.fibre === "cotton" ? "Cotton shrinks less in a tumble-dried finish, so the care text decides what is released. " : "The care text decides what is released. ") + 'It is checked by a wash test on the sample when you ask for it.</p></div>' +
      '<div><h3>Bill of materials</h3>' + table(["Component", "Description", "Where", "Status"], bomRows, "tbl--bom") + '<p class="small">Supplier and article references are added when the lines are sourced. Costing is kept out of this pack and goes in your quote.</p></div></div>' +
      '<h3>Colourways</h3>' + table(["", "Colour", "Pantone", "Screen ref.", "Sewing thread"].concat(CWC), cols, "tbl--cw") +
      '<p class="small">' + (M.src === "standard" ? "Screen references are not print-accurate. Add a Pantone reference or send a swatch with your order; the final shade is approved on a lab dip." : "Pantone codes are the closest match listed by SanMar for its garment colours. A colour marked as the buyer's own Pantone reference is the code you entered. Screen references are not print-accurate. The final shade is matched to a lab dip you approve before bulk.") + '</p>' + runTable());
  }

  /* ---------- sheet 5: decoration, labels, packing ---------- */
  function decoSheet() {
    var views = F.views(s.kind, dsku), std = M.src === "standard", blanks = !std && sel.deco === "none";
    var meths = ["screen", "embroidery", "dtf", "sublimation"].filter(function (id) { return !FR.blocked(fab, id); }).map(function (id) { return decoNames[id]; });
    var methods = meths.join(", ") + (isCap || isBeanie ? ". Embroidery is the usual choice" : "");
    var figs = "";
    if (std) figs = views.map(function (v) {
      var w = half(v.area.w * F.CM), h = half(v.area.h * F.CM);
      return '<figure><div class="art art--sm">' + withArea(v) + '</div><figcaption><b>' + v.name + '</b><br>up to about ' + w + ' x ' + h + ' cm</figcaption></figure>';
    }).join("");
    var selBlock = "";
    if (blanks) selBlock = '<h3>Decoration</h3><p class="blank"><b>No decoration (blanks).</b> The ' + THING + ' is supplied plain. Only the label and packing choices below apply.</p>';
    else if (!std) selBlock = selectionDeco(views);
    var pk = T.pack(s.kind) || {};
    var packRows = [std ? null : ["Chosen packing", "<b>" + (sel.pack === "poly" ? "Each piece in a poly bag" : "Folded, packed in cartons") + "</b>"], [acc ? "Fold or nest" : "Fold", pk.fold],
      std || sel.pack === "poly" ? ["Poly bag", acc ? "One piece per bag, bag marked with style and colour" : "One piece per bag, size sticker on the bag, bag marked with style, colour and size"] : null,
      ["Cartons", (pk.ctn ? "Up to about " + pk.ctn + " pieces per carton, " : "Carton size is set on the sample, ") + (acc ? "one colour per layer where possible" : "one size and colour per layer where possible")],
      ["Carton marks", acc ? "Style number, colour, piece count, carton number and PO number" : "Style number, colour, size split, piece count, carton number and PO number"],
      ["Hangtag or own label", "Your own labels and hangtags are fitted at the factory. Send artwork and position."]].filter(function (r) { return r && r[1]; });
    /* label content by market. Apparel rows are the original text. Caps, beanies and bags carry DRAFT wording to confirm per item. */
    var mk;
    if (isBag) mk = [
      ["USA", "Draft: country of origin marking. No fibre content label is assumed for bags.", "Confirmed for your item and the importer."],
      ["UK", "Draft: no fibre content label is assumed for bags. The importer's details and safety information are confirmed for your item.", "Confirmed for your item."],
      ["EU", "Draft: the General Product Safety Regulation needs the maker's name and address and a traceability mark, and an EU responsible person for makers outside the EU.", "Confirmed for your item."],
      ["Saudi Arabia", "Draft: Arabic labelling with origin and supplier details.", "Confirmed for your item and destination. Other Gulf markets as well."]
    ];
    else if (acc) mk = [
      ["USA", "Draft: fibre content, country of origin and the maker's or importer's name, in English. Care text if you add a care label.", "Whether the rule covers your headwear is confirmed with your importer or counsel."],
      ["UK", "Draft: fibre content in English. Care labelling is usual.", "Confirmed for your item."],
      ["EU", "Draft: fibre content in the language of the market, plus the maker's name and address and a traceability mark under the General Product Safety Regulation, and an EU responsible person for makers outside the EU.", "Confirmed for your item."],
      ["Saudi Arabia", "Draft: label in Arabic, or Arabic and English, with origin, supplier details and fibre content where it applies.", "Confirmed for your item and destination. Other Gulf markets as well."]
    ];
    else mk = [
      ["USA", "Fibre content in descending order by weight, country of origin, and the maker's name or RN number, in English. Permanent care instructions in words or ASTM D5489 symbols.", "The US importer carries the legal responsibility for the label."],
      ["UK", "Fibre content in English. Care labelling is not required by law and is usual.", "Fibre tolerance is 3 percent."],
      ["EU", "Fibre content in the language of the market. Since 13 December 2024 the General Product Safety Regulation also needs the maker's name and address and a traceability mark, and an EU responsible person for makers outside the EU.", "Care labelling is usual, not a legal rule."],
      ["Saudi Arabia", "Label in Arabic, or Arabic and English, with fibre percentages, size, origin, care and supplier details. A conformity certificate is needed before customs.", "The certificate is the buyer's side. Other Gulf markets are confirmed for your destination."]
    ];
    var mainLbl = std ? "Threadora plain label or your own woven or printed label. Position on sheet 3." : sel.label === "own" ? "<b>Your own woven or printed label.</b> Send the label artwork or a sample label. Position on sheet 3." : "<b>Threadora plain label.</b> Position on sheet 3.";
    var lblRows = acc ?
      [["Main label", mainLbl], ["Care label", "Fibre content, care text and origin where they apply. Text on sheet 4. Market panel below."]] :
      [["Main label", mainLbl], ["Care and content label", "Fibre content, care text and origin. Text on sheet 4. Market panel below."], ["Size", "Printed on the main label or the care label."]];
    var prop = (fam === "active" || fam === "leggings") ? '<li>Stretch activewear shipped to California can carry a Prop 65 warning risk. Check with your buyer.</li>' : "";
    var chem = isBag ? "Chemical rules for bags and their coatings and prints follow REACH in the EU and UK and your own restricted-substances list." : "Chemical rules for adult wear follow REACH in the EU and UK and your own restricted-substances list. US flammability follows 16 CFR 1610.";
    var comp = '<ul class="keys"><li>Origin is written as Pakistan only for ' + THING + 's cut and sewn there. It is recorded per order.</li><li>No certificate is claimed in this pack. A certificate such as GOTS or OEKO-TEX is listed only when the factory holds it, with its number, scope and expiry.</li><li>' + chem + '</li>' + prop + '<li>This is a starting checklist for your lab or counsel to confirm. It is not legal advice.</li></ul>';
    var notesBlock = std ? "" : '<h3>Buyer\'s notes</h3>' + (sel.notes.trim() ? '<p class="notes">' + esc(sel.notes).replace(/\n/g, "<br>") + '</p>' : '<p class="small">No notes added.</p>');
    return sheet(5, "s5", "Decoration, labels and packing",
      (std ? '<h3>Print and embroidery areas</h3><div class="areas">' + figs + '</div>' +
      '<p class="small">Boxes show the largest area that sits flat on the ' + THING + '. Sizes are approximate. The exact size and position are set in the design studio, checked by us, and confirmed on the sample. Methods for this fabric: ' + methods + '.</p>' : selBlock) +
      '<div class="two"><div><h3>Labels</h3>' + table(["Label", "Detail"], lblRows, "tbl--s") + '</div><div><h3>Packing</h3>' + table(["Item", "Detail"], packRows, "tbl--s") + '</div></div>' + notesBlock +
      '<h3>Label content by market</h3>' + table(["Market", "What the label carries", "Note"], mk, "tbl--s tbl--mk") + '<h3>Compliance notes</h3>' + comp);
  }

  /* what the buyer chose: method, placements drawn on the garment, the artwork layers as placed, the files, and the method's own spec lines */
  function selectionDeco(views) {
    var method = sel.deco, gs = groups();
    function plBox(id, v) {
      try {
        var g = F.svg(s.kind, { fill: "#fff", view: v.id, sku: dsku, placements: [id] }).match(/<g class="pl"[\s\S]*?<\/g>/); if (!g) return null;
        var m = /<rect x="[^"]*" y="[^"]*" width="([\d.]+)" height="([\d.]+)"/.exec(g[0]); return { g: g[0], w: m ? +m[1] : 0, h: m ? +m[2] : 0 };
      } catch (e) { return null; }
    }
    var plByView = {}, loose = [], missingPic = false;
    views.forEach(function (v) { plByView[v.id] = []; });
    sel.placements.forEach(function (id) { var v = Cfg.viewForPlacement(c, s.kind, dsku, id); if (v && plByView[v.id]) plByView[v.id].push(id); else loose.push(id); });
    /* one block per garment colour: its own artwork, "Same artwork as ..." when identical, or blanks */
    var seenSig = {}, shared = gs.length === 1 && gs[0].colours.length > 1, sameList = {}, firstOf = {};
    gs.forEach(function (g) { var sg = Art.sig(g.items); if (sg === "{}") return; if (!firstOf[sg]) firstOf[sg] = g; else (sameList[sg] = sameList[sg] || []).push(g.colours[0]); });
    var blocks = gs.map(function (g) {
      var c0 = g.colours[0], ci = c0 ? U.colourInfo(c0) : { noHex: true, name: "", pms: "" }, fill = ci.noHex ? "#E7E8EB" : ci.hex, sg = Art.sig(g.items);
      var title = shared ? "All colours (" + g.colours.map(function (x) { return U.colourInfo(x).name; }).join(", ") + ")" : ci.name + (ci.pms && ci.pms !== ci.name ? " (" + ci.pms + ")" : "");
      var head = '<h4 class="cwh">' + swatch(ci, "ink-sw") + ' ' + esc(title) + '</h4>';
      if (sg === "{}") return head + '<p class="blank"><b>Blanks.</b> No artwork on this colour. It is supplied plain.</p>';
      if (seenSig[sg]) return "";
      seenSig[sg] = shared ? "all colours" : ci.name;
      var figs = views.filter(function (v) { return (g.items[v.id] || []).length; }).map(function (v) {
        var items = g.items[v.id] || [], pls = plByView[v.id], mainId = Cfg.placementFor(c, v, bottom), extra = "", cap = [];
        pls.forEach(function (id) {
          if (id === mainId) cap.push(esc(Cfg.plName(c, id)) + ", up to about " + half(v.area.w * F.CM) + " x " + half(v.area.h * F.CM) + " cm");
          else { var b = plBox(id, v); if (b) { extra += b.g; cap.push(esc(Cfg.plName(c, id)) + ", up to about " + half(b.w * F.CM) + " x " + half(b.h * F.CM) + " cm"); } else cap.push(esc(Cfg.plName(c, id))); }
        });
        items.forEach(function (it) { if (it.type !== "text" && it.type !== "shape" && !(M.imgs && M.imgs[it.ref] && M.imgs[it.ref].src)) missingPic = true; });
        var svg = Art.viewSvg(s.kind, dsku, v.id, fill, items, M.imgs, { area: pls.indexOf(mainId) > -1 || !pls.length, label: s.name + ", " + ci.name + ", " + v.name });
        if (extra) svg = svg.replace(/<\/svg>$/, extra + "</svg>");
        return '<figure><div class="art art--sm">' + svg + '</div><figcaption><b>' + esc(v.name) + '</b><br>' + cap.join("<br>") + '</figcaption></figure>';
      }).join("");
      var rows = [];
      views.forEach(function (v) {
        (g.items[v.id] || []).forEach(function (it) {
          var d, h1 = it.fill ? hexColour2(it.fill, it.fillRef) : null;
          if (it.type === "text") d = esc(Art.fontOf(it.font).n) + ", " + esc(h1.name) + (h1.pms ? " <small>" + esc(h1.pms) + "</small>" : "") + (it.arc ? ", curved" : "");
          else if (it.type === "shape") d = esc(h1.name) + (h1.pms ? " <small>" + esc(h1.pms) + "</small>" : "");
          else d = (M.imgs && M.imgs[it.ref] && M.imgs[it.ref].src) ? "Uploaded picture, placed as shown" + (it.ko ? ", white knocked out" : "") : "Artwork to follow. The picture is not stored in this browser.";
          rows.push([esc(v.name), esc(Art.layerName(it, M.imgs)), d]);
        });
      });
      /* the colours of this design for each place: one screen per ink colour, or one thread colour each */
      var L = Art.inkLists(g.items), inkBlocks = "";
      if (method === "screen" || method === "embroidery") {
        inkBlocks = views.filter(function (v) { return L[v.id] && L[v.id].inks.length; }).map(function (v) {
          var pid = Cfg.placementFor(c, v, bottom), n = L[v.id].inks.length;
          return '<h5 class="inkh">' + esc(pid ? Cfg.plName(c, pid) : v.name) + ' <small>' + n + (method === "embroidery" ? (n === 1 ? " thread colour" : " thread colours") : (n === 1 ? " ink colour, 1 screen" : " ink colours, " + n + " screens")) + '</small></h5><ul class="cw inks">' + L[v.id].inks.map(inkHtml).join("") + '</ul>';
        }).join("");
      }
      var same = (sameList[sg] || []).map(function (x) { var q = U.colourInfo(x); return esc(q.name) + (q.pms && q.pms !== q.name ? " <small>" + esc(q.pms) + "</small>" : ""); });
      return head + (figs ? '<div class="areas">' + figs + '</div>' : "") + (rows.length ? table(["View", "Layer", "Detail"], rows, "tbl--s tbl--lay") : "") + inkBlocks +
        (same.length ? '<p class="blank"><b>Same artwork on ' + same.length + (same.length === 1 ? " other colour" : " other colours") + ':</b> ' + same.join(", ") + '. The same layers, in the same places.</p>' : "");
    }).join("");
    /* places with no view of their own (for example inside neck) are listed, not drawn */
    var looseRows = loose.map(function (id) { return '<li>' + esc(Cfg.plName(c, id)) + ': position and size set on the sample. Artwork to follow.</li>'; }).join("");
    var files = artFiles(), pics = pictureNames();
    var inks = inkList(), lines = [];
    if (method === "screen") {
      lines.push("One screen per ink colour and per placement.");
      lines.push("Ink colours" + (inks.length ? " (" + inks.length + ")" : "") + ": " + (inks.length ? "listed with each placement above, each with its Pantone reference where one is known, otherwise to be confirmed." : "none set from text or shapes. Colours of pictures and files are taken from your artwork."));
      lines.push("Pictures and uploaded files are checked for their ink colours when we review the artwork.");
    } else if (method === "embroidery") {
      lines.push("Stitch count is to be confirmed when the artwork is digitised. It sets the price.");
      lines.push("Thread colours" + (inks.length ? " (" + inks.length + ")" : "") + ": " + (inks.length ? "listed with each placement above. The thread brand and code are confirmed on the sample." : "taken from your artwork when it is digitised."));
    } else if (method === "dtf") {
      lines.push("Full colour transfer, so there is no ink separation. The colours are checked on a test piece before bulk.");
    } else if (method === "sublimation") {
      lines.push("Polyester fabric only. The colours are checked on a test piece, and the garment colour is checked against the artwork on the sample.");
    }
    if ((method === "dtf" || method === "sublimation") && M.pmsNote) lines.push("Pantone match note from the buyer: " + esc(M.pmsNote));
    if (method === "dtf" || method === "sublimation") lines.push("Colour approval (lab dip or test piece) is a placeholder step, to be confirmed with the partner factories.");
    var warns = (M.src === "line" ? (M.line.warnings || []) : (Cfg ? Cfg.validate(sel).warnings : [])).filter(function (w) { return !/^No artwork yet|^Send your label/.test(w); });
    warns.forEach(function (w) { lines.push(esc(w)); });
    var nL = layerCount(), cwCount = gs.filter(function (g) { return Art.sig(g.items) !== "{}"; }).reduce(function (n, g) { return n + (g.colours.length || 1); }, 0);
    return '<h3>Decoration</h3>' + kv([["Method", decoNames[method]], ["Placements", esc(placeNames().join(", ") || "None chosen yet")], ["Artwork", nL ? nL + (nL === 1 ? " layer" : " layers") + " from the design studio" + (cwCount > 1 || sel.colours.length > 1 ? ", on " + cwCount + " of " + sel.colours.length + (sel.colours.length === 1 ? " colour" : " colours") : "") + (files.length ? ", " + files.length + (files.length === 1 ? " production file" : " production files") : "") : (files.length ? files.length + (files.length === 1 ? " production file" : " production files") : "Artwork to follow")]]) +
      (nL ? blocks : '<p class="small">Artwork to follow. Send production files after you request the quote.</p>') +
      '<p class="small">Boxes show where each placement sits. Sizes are approximate. The exact size and position are set in the design studio, checked by us, and confirmed on the sample.' + (missingPic ? ' A picture that is not stored in this browser is shown as a grey box.' : '') + '</p>' +
      (looseRows ? '<ul class="keys">' + looseRows + '</ul>' : "") +
      (files.length || pics.length ? '<h3>Artwork files</h3><ul class="keys">' + files.map(function (f) { return '<li>' + esc(f.name) + kb(f.size) + ' <small>original or production file</small></li>'; }).join("") + pics.map(function (n) { return '<li>' + esc(n) + ' <small>picture placed in the design studio</small></li>'; }).join("") + '</ul>' : "") +
      '<h3>' + (method === "embroidery" ? "Embroidery spec" : method === "screen" ? "Screen print spec" : decoNames[method] + " spec") + '</h3><ul class="keys">' + lines.map(function (x) { return '<li>' + x + '</li>'; }).join("") + '</ul>' +
      (inks.length && (method === "screen" || method === "embroidery") ? '<h3>' + (method === "embroidery" ? "Thread colours, all places" : "Ink colours, all places") + ' (' + inks.length + ')</h3><ul class="cw inks">' + inks.map(inkHtml).join("") + '</ul>' : "");
  }

  /* ---------- sheet 6: quality and approval ---------- */
  var DEFECTS = {
    tee: ["Twisted side seams", "Uneven or wavy neck rib", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces", "Wrong measurements outside tolerance"],
    hoodie: ["Uneven hood or eyelets", "Pocket crooked or loose at the corners", "Rib not recovering", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    sweat: ["Wavy neck or rib", "Twisted side seams", "Pilling on the face", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    active: ["Open or puckered flatlock seams", "Sheer fabric when stretched", "Colour bleeding between panels", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    trouser: ["Uneven hems or leg length", "Fly twisting or zip catching", "Loose bar tacks at pockets", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    jogger: ["Uneven cuffs or leg length", "Twisted elastic or drawcord", "Pocket opening gaping", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    leggings: ["Sheer fabric when stretched", "Seam popping or puckering", "Uneven waistband", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    /* DRAFT lists for the expanded range: start from these, replace them with your own defect list */
    tank: ["Strap or armhole binding uneven or twisted", "Neck or armhole binding stretched or wavy", "Straps not matching in length or width", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    "hoodie-sherpa": ["Pile running a different way on one piece", "Hood panels not crossing evenly", "Cord casing twisted or tight, toggle loose", "Loose fibres or bald patches in the pile", "Skipped or loose stitches", "Shade difference between pieces"],
    henley: ["Placket crooked or uneven", "Button missing, loose or misaligned", "Neck rib uneven or not recovering", "Twisted side seams", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    "sweat-qz": ["Zip or stand collar not lying flat", "Zip puckering or wavy", "Twisted side seams", "Pilling on the face", "Rib width mismatch", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    polo: ["Collar or placket crooked", "Collar points uneven", "Rib cuff or hem not recovering", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    shirt: ["Collar or cuff not symmetrical", "Puckered seams or placket", "Button missing, loose or misaligned", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    jacket: ["Zip or snap not working smoothly", "Pocket crooked or gaping", "Puckered seams on the shell", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    coat: ["Collar or lapel not lying flat", "Lining twisted or short", "Button or snap loose", "Puckered or uneven seams", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    parka: ["Fill leaking or uneven", "Quilting lines uneven", "Zip or hood not working smoothly", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    sweater: ["Uneven or twisted rib", "Dropped stitches or holes in the knit", "Neck stretched or not recovering", "Loose or skipped linking", "Fabric flaw or yarn shade difference", "Wrong measurements outside tolerance"],
    cardigan: ["Button band wavy or unequal", "Buttonholes uneven", "Dropped stitches or holes in the knit", "Uneven or twisted rib", "Fabric flaw or yarn shade difference", "Wrong measurements outside tolerance"],
    cap: ["Crown not symmetrical", "Peak crooked or uneven", "Embroidery puckering or misplaced", "Strap or closure weak", "Skipped or loose stitches", "Shade difference between pieces"],
    beanie: ["Uneven cuff or brim", "Dropped stitches or holes in the knit", "Embroidery or label puckering", "Too tight or too loose when stretched", "Fabric flaw or yarn shade difference", "Wrong measurements outside tolerance"],
    bag: ["Handles or straps uneven or loose", "Zip or closure not working smoothly", "Seams puckered or open at stress points", "Skipped or loose stitches", "Hole, mark or fabric flaw", "Shade difference between pieces"],
    shorts: ["Uneven hems or leg length", "Waistband twisted or uneven", "Pocket gaping or loose at the corners", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"],
    woven: ["Puckered or uneven seams", "Uneven hems", "Loose bar tacks or hardware", "Skipped or loose stitches", "Hole, snag or fabric flaw", "Shade difference between pieces"]
  };
  var CATFAM = { polos: "polo", shirts: "shirt", jackets: "jacket", coats: "coat", knitwear: "sweater", caps: "cap", beanies: "beanie", bags: "bag", shorts: "shorts" };
  function qualSheet() {
    var steps = [["Fabric", "Inspect the roll before cutting with the 4-point system, for flaws, shade and width. The default limit is 40 points per 100 square yards unless your own limit is stricter. Pull a wash test for shrinkage when asked."], ["Pre-production sample", "You approve fit, fabric, colour, decoration and labels on the sample. The approved revision is locked (sheet 7)."],
      ["In line", "Check sewing during the run for seams, stitch density and measurements against sheet 2."], ["Final", "Random check of finished pieces before packing. Measurements, labels, decoration and packing are checked against this pack."]];
    var jersey = knit && !/^(sweater|cardigan|beanie)$/.test(fam) && !isBeanie && c.id !== "knitwear";
    var tests = [["Shrinkage after wash (ISO 6330, ISO 5077)", "Within " + SHRINK + " percent, length and width" + (/dry clean/.test(careInfo().wash) ? ", after dry cleaning" : "")]];
    if (jersey && !acc) tests.push(["Spirality", "Within 5 percent"]);
    tests = tests.concat([["Colourfastness to washing, perspiration and water", "Colour change 4, staining 4, cross-staining 4 to 5"], ["Colourfastness to rubbing", "Dry 4, wet 4"], ["Colourfastness to light", "4"]]);
    if (!isBag && !isCap) tests.push(["Pilling (ISO 12945)", /fleece|terry/i.test(fab.name) ? "Grade 3 on brushed faces, 3 to 4 on smooth faces" : "Grade 3 to 4"]);
    if (jersey && !acc) tests.push(["Bursting strength (knits)", s.gsm <= 180 ? "310 kPa or more" : "400 kPa or more"]);
    else if (knit && !isBag && !isCap) tests.push(["Bursting strength (knits)", "Target set with the buyer for this knit"]);
    else if (woven && !isBag) tests.push(["Tear and tensile strength (woven)", "Set by your test manual"]);
    if (isBag) {
      tests.push(["Handle and strap load test", "A weight is hung from the handles or straps on the sample. Target set with the buyer"]);
      if (T.trims(s.kind).some(function (r) { return /zip/i.test(r[0] + " " + r[1]); })) tests.push(["Zip cycle test", "Cycle count set with the buyer"]);
      tests.push(["Abrasion resistance of the fabric", "Set by your test manual"]);
    } else tests.push(["Seam strength", acc ? "Set by your test manual" : "Set by your test manual. 12 kg is used in one activewear programme"]);
    if (fam === "active" || fam === "leggings") tests.push(["Stretch recovery (EN 14704-1)", "Target set with the buyer"]);
    if (fab.fibre === "poly" && !acc) tests.push(["Dye migration on polyester", "Checked on the sample, where dark and light colours sit together. Target set with the buyer"]);
    if (M.src !== "standard" && sel.deco !== "none") tests.push([decoNames[sel.deco] + " durability", "Checked on the sample after the wash test, for lifting, cracking or puckering. Target set with the buyer"]);
    var dl = DEFECTS[fam] || DEFECTS[CATFAM[c.id]] || (acc ? DEFECTS.bag : woven ? DEFECTS.woven : DEFECTS.tee);
    if (M.src !== "standard" && sel.deco !== "none") dl = dl.concat([sel.deco === "embroidery" ? "Embroidery puckering, loose threads or misplaced" : "Decoration misplaced, cracked or peeling"]);
    var defects = dl.map(function (d) { return '<li>' + d + '</li>'; }).join("");
    return sheet(6, "s6", "Quality plan and testing",
      '<div class="two"><div><h3>Checks, in order</h3><ol class="steps">' + steps.map(function (x) { return '<li><b>' + x[0] + '.</b> ' + x[1] + '</li>'; }).join("") + '</ol>' +
      '<p><b>Final inspection, default:</b> random sample under ISO 2859-1, general level II, with AQL 0 for critical defects, 2.5 for major and 4.0 for minor. For example a 4,000 piece lot takes a 200 piece sample that accepts 10 major defects and rejects at 11. This is a common convention, not a rule. <b>Your own defect classification list overrides it</b>, and the level is confirmed in your quote.</p>' +
      '<h3>Defects we look for</h3><ul class="defects">' + defects + '</ul></div>' +
      '<div><h3>Targets for testing</h3>' + table(["Test", "Target"], tests, "tbl--s") +
      '<p class="small">These are recommended defaults taken from a voluntary activewear programme and applied here as starting targets. They are not legal limits. Replace them with your own test manual if you have one. Lab tests are done on the sample when you ask for them, and no test result or certificate is implied by this page.</p></div></div>');
  }

  /* ---------- sheet 7: sample stages and sign-off ---------- */
  function signSheet() {
    var stages = [
      ["Proto sample", "First look at fit and construction", "v1.0", "Buyer", "Fit and measurement notes against sheet 2"],
      ["Fit sample", "Corrections after the proto", "v1.1 and up", "Buyer", "One feedback note per sample, linked to a measurement point or a materials line"],
      ["Pre-production sample (PP)", "Sealed standard for bulk", "v2.0, locked", "Buyer, one named approver", "Factory acknowledges the locked version in writing. No bulk cutting before this sign-off"],
      ["Top of production (TOP)", "First pieces from the bulk run", "v2.0", "Threadora", "Checked against the PP sample and this pack"],
      ["Shipment check", "Final inspection before packing", "v2.0", "Threadora", "Sheet 6 level, results sent with the shipment"]
    ];
    if (SZ.list.length > 1) stages.splice(2, 0, ["Size set", "Graded sizes checked, where ordered", "v1.x", "Buyer", "Measurements on every size in the set"]);
    var rev = [M.src === "standard" ? ["0.1", DATE, "Threadora", "Pre-quote draft created from the style listing"] : ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]];
    var sign = ["Buyer", "Threadora", "Partner factory"].map(function (r) { return '<div class="sign"><span>' + r + '</span><i></i><small>Name, date and signature</small></div>'; }).join("");
    var chk = ["Every materials line appears on a drawing, and every drawing callout has a table row", "Every measurement has a tolerance and a printed unit", "Every trim and thread colour has a reference or a lab dip pending", "Label and artwork positions are drawn and dimensioned from a named point", "Care text, fibre content and origin are written on sheet 4", "A second person has checked the numbers against the drawings"].map(function (x) { return '<li><span class="box"></span>' + x + '</li>'; }).join("");
    return sheet(7, "s7", "Sample stages, sign-off and revisions",
      '<div class="two"><div><h3>Version rules</h3><ul class="keys"><li><b>v0.x</b> is a pre-quote draft.</li><li><b>v1.0</b> is the first issue to the factory for the proto sample. Each correction after a sample raises the number (v1.1, v1.2).</li><li><b>v2.0</b> is the version locked at the pre-production sample.</li><li>Any change after v2.0 is logged below, with the date, the change and who approved it.</li><li>Buyers use different words for the stages (P1, P2, salesman sample). The names in the table are the ones used on this pack.</li></ul></div>' +
      '<div><h3>Before we send this to sampling</h3><ul class="chk">' + chk + '</ul><p class="small">Checked by: ____________________ &nbsp; Date: ____________</p></div></div>' +
      '<h3>Sample stages</h3>' + table(["Stage", "Purpose", "Pack version", "Approved by", "Evidence"], stages, "tbl--s tbl--st") +
      '<h3>Revisions</h3>' + table(["Version", "Date", "By", "Change"], rev, "tbl--s tbl--rev") +
      '<h3>Approval of the locked version</h3><div class="signs">' + sign + '</div>');
  }

  /* ---------- page ---------- */
  var packEl = document.getElementById("pack"), fontLink = null, fontsFor = "";
  function orderUrl() { return M.custom ? "custom.html?cat=" + M.cat.id : "product.html?sku=" + encodeURIComponent(M.sku); }
  function head() {
    var std = M.src === "standard", $ = function (id) { return document.getElementById(id); };
    document.title = (std ? "Tech pack: " : "Your tech pack: ") + s.name + " | Threadora";
    $("crumb-cat").textContent = c.name; $("crumb-cat").href = "category.html?cat=" + c.id;
    $("crumb-style").textContent = s.name; $("crumb-style").href = orderUrl();
    $("h1").textContent = std ? s.name + " tech pack" : "Your tech pack: " + s.name;
    $("sub").textContent = s.sku + ", " + c.name + ", " + fab.name + ", " + s.gsm + " GSM. Seven sheets: summary, measurements, construction, materials, decoration and labels, quality, sample stages and sign-off.";
    $("style-link").href = orderUrl();
    var edit = $("edit-sel"); edit.href = orderUrl(); edit.textContent = std ? "Choose your options" : "Edit selections";
    var st = $("studio-link"); st.href = "studio.html?sku=" + encodeURIComponent(M.sku) + "&from=order&back=" + encodeURIComponent(orderUrl());
    var tp = std ? "Standard spec. This is the starting spec of the style, not tailored to an order." : M.src === "line" ? "Your tech pack. Built from the quote line you added" + (M.t ? ", saved " + when(M.t) : "") + "." : "Your tech pack. Built from the selections you saved for this style" + (M.t ? ", " + when(M.t) : "") + ".";
    var other = std ? (Draft && Draft.get(M.sku) && Draft.get(M.sku).st ? ' <a href="techpack.html?sku=' + encodeURIComponent(M.sku) + '">Show my tech pack</a>' : "") : ' <a href="techpack.html?sku=' + encodeURIComponent(M.sku) + '&standard=1">View standard spec</a>';
    $("tp-src").innerHTML = '<p>' + tp + other + '</p>';
    $("tp-src").className = "tp-src" + (std ? " tp-src--std" : "");
  }
  /* text layers need their fonts; load them, then draw again so the boxes are measured with the real font */
  function fonts() {
    if (M.src === "standard" || !Art) return;
    var href = Art.fontsHref(M.design || {}); if (!href || href === fontsFor) return; fontsFor = href;
    if (!fontLink) { fontLink = document.createElement("link"); fontLink.rel = "stylesheet"; document.head.appendChild(fontLink); }
    fontLink.href = href;
    var names = []; groups().forEach(function (g) { Object.keys(g.items).forEach(function (v) { g.items[v].forEach(function (it) { if (it.type === "text") names.push(Art.fontOf(it.font)); }); }); });
    Promise.all(names.map(function (f) { return document.fonts.load(f.w + ' 40px "' + f.n + '"'); })).then(function () { drawPack(); }, function () { });
  }
  function drawPack() { packEl.innerHTML = cover() + pomSheet() + consSheet() + matSheet() + decoSheet() + qualSheet() + signSheet(); applyUnit(); }
  function render() { M = loadModel(); setup(M); head(); drawPack(); fonts(); }
  function applyUnit() {
    [].forEach.call(document.querySelectorAll(".unit button"), function (x) { x.classList.toggle("on", x.getAttribute("data-u") === unit); });
    [].forEach.call(document.querySelectorAll("#pom td.v"), function (td) { td.textContent = fmt(parseFloat(td.getAttribute("data-v"))); });
    [].forEach.call(document.querySelectorAll(".un"), function (u) { u.textContent = unit === "cm" ? "cm" : "in"; });
    [].forEach.call(document.querySelectorAll("span.v"), function (sp) { sp.textContent = fmt(parseFloat(sp.getAttribute("data-v"))); });
  }
  render();
  document.getElementById("print").addEventListener("click", function () { window.print(); });
  var idx = D.styles.map(function (x) { return x.sku; }).indexOf(M.sku);
  if (idx > -1) {
    var prev = D.styles[(idx + D.styles.length - 1) % D.styles.length], next = D.styles[(idx + 1) % D.styles.length];
    document.getElementById("pn").innerHTML = '<a href="techpack.html?sku=' + prev.sku + '&standard=1">&larr; ' + prev.name + '</a><a href="techpack.html?sku=' + next.sku + '&standard=1">' + next.name + ' &rarr;</a>';
  }
  packEl.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-u]"); if (!b) return;
    unit = b.getAttribute("data-u"); applyUnit();
  });
  /* the order page or the studio may change the selections in another tab: read them again */
  window.addEventListener("storage", function (e) { if (!e.key || e.key === "thr.draft" || e.key === "thr.quote") { fontsFor = ""; render(); } });
})();
