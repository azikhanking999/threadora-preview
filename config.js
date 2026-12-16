/* Threadora configurator: one shared state object, rendered as sections (controls), a live spec summary and a drawing.
   Used by product.html and custom.html (the order page = the specification), and by studio.html, which mounts the
   decoration sections (method, placements, artwork files, label and packing, notes) from the SAME state object.
   Sections: route, brief, mode, colours, fabric, sizes, how, deco, where, files, labelpack, notes.  cfg.mount(name, element[, opts]).
   The rules in validate() are our own first guesses, marked as such in the README: confirm them with the factories. */
window.ThrConfig = (function () {
  var D = window.THR, F = window.Flats, R = D.rules, U = window.ThrUI || {};
  /* the fibre rules live in site.js (ThrUI.rules) so the tech pack shares them. Without site.js (a bare test page) the original rule is used. */
  var FR = U.rules || {
    blocked: function (fab, deco) { return deco === "sublimation" && fab.fibre !== "poly" ? "Sublimation works on polyester fabrics only." : ""; },
    chunkyKnit: function () { return false; }, nylon: function () { return false; }
  };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmtSize(b) { return b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
  var check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  var xIco = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  function cinfo(id) {
    if (U.colourInfo) return U.colourInfo(id);
    var c = D.colour(id) || { name: String(id), hex: "#9AA0AA" };
    return { id: id, name: c.name, hex: c.hex, pms: D.pmsLabel(c), custom: !!c.custom, noHex: !!c.noHex };
  }
  function ctext(id) { return U.colourText ? U.colourText(id) : cinfo(id).name; }

  /* ---------- rules (pure, tested in tests/rules.test.html) ---------- */
  function total(st) {
    var t = 0;
    st.colours.forEach(function (c) { var r = st.sizes[c] || {}; Object.keys(r).forEach(function (k) { t += Math.max(0, parseInt(r[k], 10) || 0); }); });
    return t;
  }
  function decoDisabled(st, id) {
    return FR.blocked(D.fabrics[st.fabric], id);   /* fibre rules live in site.js (ThrUI.rules), shared with the tech pack */
  }
  function catOf(st) { return D.cat(st.cat); }
  function oneSize(st) { var c = catOf(st); return !!c && c.sizes.length === 1; }
  function plName(c, id) { var p = c.placements.filter(function (x) { return x.id === id; })[0]; return p ? p.name : id; }
  /* the usual decoration for a product: embroidery on caps and beanies, screen print elsewhere (DRAFT) */
  function defaultDeco(st) {
    var want = (st.cat === "caps" || st.cat === "beanies") ? ["embroidery", "dtf"] : ["screen", "embroidery", "dtf"];
    for (var i = 0; i < want.length; i++) if (!decoDisabled(st, want[i])) return want[i];
    return "embroidery";
  }
  /* TIFF is accepted for original design files (data.js lists the other formats) */
  ["tif", "tiff"].forEach(function (e) { if (R.uploadExt.indexOf(e) < 0) R.uploadExt.push(e); });
  function validate(st) {
    var errors = [], warnings = [], fab = D.fabrics[st.fabric], t = total(st);
    if (!st.colours.length) errors.push("Choose at least one colour.");
    if (st.colours.some(function (c) { return !D.colour(c); })) errors.push("One of your colours is not available. Remove it and choose again.");
    if (st.colours.length && t <= 0) errors.push(oneSize(st) ? "Enter a quantity." : "Enter a quantity in the size grid.");
    if (st.mode === "bulk" && t > 0 && t < R.moq) errors.push("Bulk orders start at " + R.moq + " pcs. Add " + (R.moq - t) + " more, or switch to Sample.");
    if (st.mode === "sample" && t > R.sampleMax) errors.push("Sample orders are for up to " + R.sampleMax + " pieces. Switch to Bulk for more.");
    if (st.deco !== "none" && !st.placements.length) errors.push("Place your artwork in the design studio. The places you use become the decoration places.");
    if (decoDisabled(st, st.deco)) errors.push(decoDisabled(st, st.deco));
    if (st.custom) {
      var briefFiles = st.files.length;
      if (!briefFiles) errors.push("Add your tech pack or cutting pattern file.");
    }
    if (st.deco === "screen" && fab.fibre === "poly") warnings.push("Screen printing on " + (FR.nylon(fab) ? "nylon" : "polyester") + " needs low-cure or water-based ink. We confirm the ink and a test print in your quote.");
    if (st.deco === "screen" && fab.fibre === "blend" && /polyester/.test(fab.comp)) warnings.push("Blends with polyester can bleed dye into the print. We confirm the ink and a test print in your quote.");
    if (st.deco === "embroidery" && (st.gsm < 170 || fab.id === "perf" || fab.id === "pe-el" || fab.id === "ny-el")) warnings.push("Light or very stretchy cloth can pucker under embroidery. We may suggest a backing or another method.");
    /* DRAFT rules for the expanded range: our own first guesses, confirmed with the partner factories */
    if (st.deco === "embroidery" && FR.chunkyKnit(fab)) warnings.push("Embroidery on knit can sink into the loops and distort. We may suggest a backing, a smaller design or a woven patch, and we confirm it on a test.");
    if (st.deco === "dtf" && FR.chunkyKnit(fab)) warnings.push("DTF transfers sit unevenly on chunky or ribbed knit. We check a test piece before bulk.");
    if (st.deco !== "none" && st.deco !== "embroidery" && fab.id === "wool") warnings.push("Textured wool-blend cloth takes print unevenly. We suggest embroidery, and confirm any print on a test piece.");
    if (st.deco !== "none" && fab.id === "quilt") warnings.push("Print and embroidery can pucker across quilting lines. Keep the artwork on a flat panel.");
    if (st.deco === "screen" && st.cat === "caps") warnings.push("Screen print on a cap is limited to small, flat artwork on the front panel. Embroidery is the usual choice.");
    if (st.deco !== "none" && !st.files.some(function (f) { return f.kind === "art"; }) && !st.custom) warnings.push("No artwork yet. You can send it after you request the quote.");
    if (st.label === "own") warnings.push("Send your label artwork or a sample label with the quote.");
    var type = (st.custom || st.deco !== "none") ? "review" : "standard";
    return { errors: errors, warnings: warnings, total: t, type: type };
  }

  /* ---------- placements and the views of the drawing ---------- */
  /* which of the category's placement ids a view stands for. Tops and bottoms use the fixed ids below; caps, beanies and bags
     (and any other kind with its own views) are matched by the view id or name against the placement id or name. */
  var FIXED = { front: "front", back: "back", sleeveL: "sleeve-left", sleeveR: "sleeve-right", thighL: "thigh-left", thighR: "thigh-right", waist: "waistband" };
  function norm(x) { return String(x || "").toLowerCase().replace(/[^a-z]/g, ""); }
  function placementFor(cat, v, bottom) {
    var pls = cat.placements, ids = pls.map(function (p) { return p.id; });
    var id = FIXED[v.id]; if (bottom && v.id === "back") id = "hip-back";
    if (id && ids.indexOf(id) > -1) return id;
    var vid = norm(v.id), vn = norm(v.name), hit = null;
    pls.forEach(function (p) {
      if (hit) return; var suffix = norm(p.id.split("-").slice(1).join("")), pn = norm(p.name);
      if (vid === suffix || vn === pn || vid === norm(p.id) || (vn && vn === suffix)) hit = p.id;
    });
    if (!hit) pls.forEach(function (p) { if (hit) return; var pn = norm(p.name); if (vn && pn && (vn.indexOf(pn) > -1 || pn.indexOf(vn) > -1)) hit = p.id; });
    return hit;
  }
  /* the view a placement is drawn on, or null (for example "Inside neck" has no view of its own) */
  function viewForPlacement(cat, kind, sku, pid) {
    var bottom = F.isBottom(kind), vs = F.views(kind, sku), hit = null;
    vs.forEach(function (v) { if (!hit && placementFor(cat, v, bottom) === pid) hit = v; });
    if (!hit && pid === "chest-left") hit = vs.filter(function (v) { return v.id === "front"; })[0] || null;
    return hit;
  }
  /* the placements a studio design implies: a view with artwork is a placement */
  function inferPlacements(cat, kind, sku, design) {
    var Art = window.ThrArt, out = [], bottom = F.isBottom(kind);
    if (!Art || !design) return out;
    F.views(kind, sku).forEach(function (v) {
      var l = Art.viewItems(design, v.id); if (!l.length) return; var id = placementFor(cat, v, bottom);
      if (!bottom && v.id === "front" && l.every(function (it) { return it.x > 8 && Art.measure(it, design.imgs).w * it.sc < 70; }) && cat.placements.some(function (p) { return p.id === "chest-left"; })) id = "chest-left";
      if (id && out.indexOf(id) < 0) out.push(id);
    });
    return out;
  }

  /* ---------- pure helpers for the state ---------- */
  function sanitize(st, cat) {
    var fab = D.fabrics[st.fabric];
    st.colours = (st.colours || []).filter(function (id, i, a) { return D.colour(id) && a.indexOf(id) === i; });
    if (!fab || cat.fabrics.indexOf(st.fabric) < 0) { st.fabric = cat.fabrics[0]; fab = D.fabrics[st.fabric]; }
    if (fab.gsm.indexOf(st.gsm) < 0) st.gsm = fab.gsm[0];
    if (st.mode !== "sample" && st.mode !== "bulk") st.mode = "bulk";
    if (!D.decorations.some(function (d) { return d.id === st.deco; }) || decoDisabled(st, st.deco)) { st.deco = "none"; }
    var pids = cat.placements.map(function (p) { return p.id; });
    st.placements = (st.placements || []).filter(function (p) { return pids.indexOf(p) > -1; });
    if (st.deco === "none") st.placements = [];
    if (!D.labels.some(function (l) { return l.id === st.label; })) st.label = "blank";
    if (!D.packs.some(function (l) { return l.id === st.pack; })) st.pack = "poly";
    st.notes = typeof st.notes === "string" ? st.notes : "";
    st.files = (st.files || []).filter(function (f) { return f && f.name; });
    if (st.custom) st.route = "pattern";   /* own style = your own tech pack or pattern. No tech pack yet: the tech pack service */
    var sz = {}; st.colours.forEach(function (c) { if (st.sizes && st.sizes[c]) { sz[c] = {}; Object.keys(st.sizes[c]).forEach(function (k) { if (cat.sizes.indexOf(k) > -1) sz[c][k] = parseInt(st.sizes[c][k], 10) || 0; }); } });
    st.sizes = sz;
    if (st.shown && st.colours.indexOf(st.shown) < 0) st.shown = "";
    return st;
  }

  function create(o) {
    var cat = o.cat, style = o.style || null, custom = !!o.custom;
    var fabIds = cat.fabrics, one = cat.sizes.length === 1;
    var Art = window.ThrArt, Draft = window.ThrDraft, Q = window.ThrQuote;
    var st = {
      sku: style ? style.sku : "THR-CUSTOM-" + cat.id.toUpperCase(),
      name: style ? style.name : "Your own " + cat.name.toLowerCase(),
      cat: cat.id, catName: cat.name, kind: style ? style.kind : cat.kind, custom: custom,
      route: custom ? "pattern" : "", mode: "bulk",
      colours: [style ? style.colours[0] : "black"], shown: "",
      fabric: style ? style.fabric : fabIds[0],
      gsm: style ? style.gsm : D.fabrics[fabIds[0]].gsm[0],
      deco: "none", placements: [], files: [], sizes: {}, label: "blank", pack: "poly", notes: ""
    };
    /* the buyer's last selection for this style, kept in this browser (restored when they come back or return from the studio) */
    var rec = (o.restore !== false && Draft) ? Draft.get(st.sku) : null;
    if (rec && rec.st) { Object.keys(rec.st).forEach(function (k) { if (k in st && k !== "sku" && k !== "name" && k !== "cat" && k !== "catName" && k !== "kind" && k !== "custom") st[k] = rec.st[k]; }); sanitize(st, cat); }
    var sum = o.summary, stage = o.stage, mounts = [];
    /* an own-style listing has no sku of its own: draw the lead style of the category (its variants are sku-aware) */
    var leadS = U.lead ? U.lead(cat) : null, drawSku = style ? st.sku : (leadS && leadS.kind === st.kind ? leadS.sku : st.sku);

    /* one-size items have a single quantity column: the table uses .run--one (site.css), not a JS style tag */
    function labelName(l) { return one ? l.name.replace(/neck /i, "") : l.name; }
    function packName(l) { return one && l.id === "fold" ? "Packed in cartons" : l.name; }
    function shown() { return st.colours.indexOf(st.shown) > -1 ? st.shown : st.colours[0]; }
    function shownHex() { var s = shown(); return s ? cinfo(s).hex : "#F6F5F1"; }
    function decoName(id) { var d = D.decorations.filter(function (x) { return x.id === id; })[0]; return d ? d.name : id; }
    function designRec() { return (Draft && Draft.get(st.sku)) || {}; }
    function stats() { return Art ? Art.stats(designRec().design) : { layers: 0, byView: {}, pictures: [] }; }
    function artFiles() { return st.files.filter(function (f) { return f.kind === "art"; }); }

    function studioUrl() {
      return "studio.html?sku=" + encodeURIComponent(st.sku) + "&from=order&back=" + encodeURIComponent(location.pathname.split("/").pop() + location.search);
    }
    function techUrl(line) { return "techpack.html?sku=" + encodeURIComponent(st.sku) + (line ? "&line=" + encodeURIComponent(line) : "&from=draft"); }

    /* ---------- sections: each returns { title, body } ---------- */
    var SEC = {};

    SEC.route = { title: "What do you have?", body: function () {
      var TS = D.techpackService, svcText = TS ? "$" + TS.price + " for one tech pack, ready in " + TS.hours + ". " : "";
      return '<p class="help">Your own style starts from a tech pack or cutting pattern you already have.</p><div class="opts">' + D.routes.map(function (r) {
        return '<label class="opt"><input type="radio" name="route" value="' + r.id + '"' + (st.route === r.id ? " checked" : "") + '><span><b>' + r.name + '</b><small>' + r.text + '</small></span></label>';
      }).join("") + '<a class="opt opt--link" href="techpack-service.html?cat=' + encodeURIComponent(cat.id) + '"><span aria-hidden="true"></span><span><b>I do not have a tech pack</b><small>We make one for you. ' + svcText + '<u>Order a tech pack</u></small></span></a></div>';
    } };
    SEC.brief = { title: "Your files", body: function () {
      return '<p class="help" id="files-help"></p>' +
        '<div class="drop-zone" id="dz-brief"><strong>Drop files here</strong><p>' + R.uploadExt.join(", ").toUpperCase() + '. Up to ' + R.uploadMaxMB + ' MB each, ' + R.uploadMaxFiles + ' files.</p>' +
        '<label class="btn btn--ghost btn--sm" style="cursor:pointer">Choose files<input type="file" id="in-brief" multiple class="sr"></label></div>' +
        '<p class="err" id="err-brief" role="alert"></p><ul class="files" id="files-brief"></ul>' +
        '<div class="field" style="margin-top:16px"><label for="notes">Notes (optional)</label><textarea class="input" id="notes" rows="5" placeholder="Anything we should know about your tech pack."></textarea></div>' +
        '<p class="preview-note" style="margin-top:10px">Test mode: files are checked in your browser but not uploaded yet. Upload and storage are added before launch.</p>';
    } };
    SEC.mode = { title: "Order type", body: function () {
      return '<p class="help" id="mode-help"></p><div class="seg" role="radiogroup" aria-label="Order type">' +
        '<label><input type="radio" name="mode" value="sample"><span>Sample</span></label><label><input type="radio" name="mode" value="bulk" checked><span>Bulk order</span></label></div>';
    } };

    /* ----- colours: grouped tiles with their Pantone code, search, chosen chips, and the buyer's own Pantone colour.
       PROCESS NOTE (draft placeholder): the lab-dip step below is not confirmed by the partner factories yet. ----- */
    function tileHtml(c) {
      var pms = D.pmsLabel(c);
      return '<label class="ctile" data-q="' + esc([c.name, c.sanmar, pms, c.group].join(" ").toLowerCase()) + '"><input type="checkbox" name="colour" value="' + esc(c.id) + '">' +
        '<span class="cs" style="--c:' + c.hex + '"></span><span class="ct"><b>' + esc(c.name) + '</b><i class="mono">' + esc(pms || "No PMS listed") + '</i></span><span class="ck">' + check + '</span></label>';
    }
    function groupsHtml(skip) {
      var order = [], by = {};
      D.colours.forEach(function (c) { if (skip && skip.indexOf(c.id) > -1) return; if (!by[c.group]) { by[c.group] = []; order.push(c.group); } by[c.group].push(c); });
      return order.map(function (g) { return '<section class="cgroup" data-g="' + esc(g) + '"><h3>' + esc(g) + '</h3><div class="ctiles">' + by[g].map(tileHtml).join("") + '</div></section>'; }).join("");
    }
    SEC.colours = { title: "Colours", body: function (op) {
      var compact = !!(op && op.compact), base = style || (U.lead ? U.lead(cat) : null), own = base ? base.colours : [];
      var own_html = '<div class="cown-in"><p class="help">Share your own Pantone colour. It is added to your colours.</p><div class="cown-row">' +
        '<div class="field"><label for="po-code">Pantone code</label><input class="input mono" id="po-code" maxlength="30" autocomplete="off" placeholder="186 C" aria-describedby="po-hint po-err"></div>' +
        '<div class="field"><label for="po-name">Name, optional</label><input class="input" id="po-name" maxlength="30" autocomplete="off" placeholder="Brand red"></div>' +
        '<div class="field"><label for="po-hex">Screen preview colour, optional</label><div class="hexrow"><span class="cs cs--none" id="po-sw"></span><input type="color" id="po-hex" value="#8a8f98" data-set="0" aria-label="Screen preview colour, optional"><span class="mono" id="po-hexlab">No preview</span><button type="button" class="linkbtn" data-act="nohex" id="po-nohex" hidden>Clear</button></div></div></div>' +
        '<p class="mono mist" id="po-hint">Examples: 186 C, PMS 186 C, Pantone 19-4052 TCX, PMS Cool Gray 7 C.</p>' +
        '<p class="err" id="po-err" role="alert"></p><button type="button" class="btn btn--sm btn--paper" data-act="addpms">Add colour</button></div>';
      return '<p class="help">Choose as many colours as you need. Pick from the list, or share your own Pantone colour.</p>' +
        '<div class="chead"><span class="ccount" data-ccount aria-live="polite"></span><button type="button" class="linkbtn" data-act="clearcol" data-clear>Clear all</button></div>' +
        '<div class="cchips" data-chips></div>' +
        '<div class="cfind field"><label for="cq">Find a colour or a Pantone code</label><input class="input" id="cq" type="search" autocomplete="off" placeholder="Navy, blue, 533"></div>' +
        (compact ? '<div class="cgroups" id="cgroups"><section class="cgroup" data-g="Style colours"><h3>This style</h3><div class="ctiles">' + own.map(function (id) { return D.colour(id) ? tileHtml(D.colour(id)) : ""; }).join("") + '</div></section>' +
          '<button type="button" class="btn btn--sm btn--ghost cmore" data-act="more" aria-expanded="false" aria-controls="cmore">More colours</button><div id="cmore" hidden>' + groupsHtml(own) + '</div></div>'
          : '<div class="cgroups" id="cgroups">' + groupsHtml() + '</div>') +
        '<p class="cnone err-soft" data-cnone hidden role="status"></p>' +
        (compact ? '<details class="cown"><summary>Your own Pantone colour</summary>' + own_html + '</details>' : '<div class="cown"><h3>Your own Pantone colour</h3>' + own_html + '</div>') +
        '<p class="cnote">Pantone codes are the closest match listed by SanMar for its garment colours. The final shade is matched to a lab dip you approve before bulk.</p>';
    } };

    SEC.fabric = { title: "Fabric and weight", body: function () {
      return '<p class="help">Weight is grams per square metre (GSM). Options are placeholders until the partner factories confirm what they run.</p><div class="opts" id="fabrics">' +
        fabIds.map(function (id) {
          var f = D.fabrics[id];
          return '<label class="opt"><input type="radio" name="fabric" value="' + id + '"><span><b>' + f.name + '</b><small>' + f.comp + '. ' + f.gsm.join(", ") + ' GSM</small></span></label>';
        }).join("") + '</div><div class="field" style="margin-top:14px"><span class="lab" id="gsm-lab">Weight</span><div class="chips" role="radiogroup" aria-labelledby="gsm-lab" id="gsm"></div></div>';
    } };
    SEC.sizes = { title: "Sizes and quantity", body: function () { return '<p class="help" id="size-help"></p><div class="grid-wrap" id="grid"></div>'; } };

    SEC.how = { title: "How do you want it?", body: function () {
      return '<p class="help">Leave it plain, or add print or embroidery in the design studio.</p><div class="how" role="radiogroup" aria-label="How do you want it?">' +
        '<label class="hcard"><input type="radio" name="how" value="blanks"><span class="hc"><b>Blanks</b><small>Plain, no decoration. Choose the label and packing below.</small></span></label>' +
        '<label class="hcard"><input type="radio" name="how" value="deco"><span class="hc"><b>Add decoration</b><small>Print or embroidery. Place your artwork in the design studio.</small></span></label></div>' +
        '<div class="hbox" data-howbox hidden></div>';
    } };

    SEC.deco = { title: "Decoration", body: function () {
      return '<p class="help">' + (cat.id === "caps" || cat.id === "beanies" ? "Embroidery is the usual choice on " + cat.name.toLowerCase() + ". " : "") + 'Pick one method for the order. We check it against the fabric.</p><div class="opts" id="decos">' +
        D.decorations.map(function (d) {
          var none = d.id === "none";
          return '<label class="opt"><input type="radio" name="deco" value="' + d.id + '"><span><b>' + (none ? "No decoration (blanks)" : d.name) + '</b><small>' + (none ? "Leave the " + (one ? "item" : "garment") + " plain. This is the Blanks choice on the order page." : d.note) + '<span class="dwhy"></span></small></span></label>';
        }).join("") + '</div><div class="note" data-warns aria-live="polite"></div>';
    } };
    SEC.where = { title: "Where does it go?", body: function () {
      return '<p class="help">Choose every place that gets decoration. Choosing a place shows its print area on the drawing.</p><div class="chips" id="placements" role="group" aria-label="Placements">' +
        cat.placements.map(function (p) { return '<label class="chip"><input type="checkbox" name="placement" value="' + p.id + '"><span>' + p.name + '</span></label>'; }).join("") + '</div>' +
        '<p class="mist" style="font-size:14px;margin-top:10px" data-plnote></p>';
    } };
    SEC.files = { title: "Production files", body: function () {
      return '<p class="help">Vector files (AI, EPS, SVG, PDF) are best. Embroidery: DST or PES. Images should be 300 DPI at print size.</p><div class="drop-zone" id="dz-art"><strong>Drop your artwork here</strong><p>Files are listed in your tech pack and quote.</p>' +
        '<label class="btn btn--ghost btn--sm" style="cursor:pointer">Choose files<input type="file" id="in-art" multiple class="sr"></label></div><p class="err" id="err-art" role="alert"></p><ul class="files" id="files-art"></ul>' +
        '<p class="preview-note" style="margin-top:8px">Test mode: files are checked in your browser but not uploaded yet.</p>';
    } };
    SEC.labelpack = { title: "Label and packing", body: function () {
      return '<div class="row2"><div class="field"><span class="lab" id="lb-lab">' + (one ? "Main label" : "Neck label") + '</span><div class="chips" role="radiogroup" aria-labelledby="lb-lab">' +
        D.labels.map(function (l) { return '<label class="chip"><input type="radio" name="label" value="' + l.id + '"><span>' + labelName(l) + '</span></label>'; }).join("") + '</div></div>' +
        '<div class="field"><span class="lab" id="pk-lab">Packing</span><div class="chips" role="radiogroup" aria-labelledby="pk-lab">' +
        D.packs.map(function (l) { return '<label class="chip"><input type="radio" name="pack" value="' + l.id + '"><span>' + packName(l) + '</span></label>'; }).join("") + '</div></div></div>';
    } };
    SEC.notes = { title: "Notes", body: function () {
      return '<div class="field"><label class="sr" for="notes">Notes</label><textarea class="input" id="notes" rows="4" placeholder="Anything we should know: fit tweaks, Pantone references for artwork, deadline."></textarea></div>';
    } };

    /* ---------- mounting ---------- */
    var NOHDR = { route: 1, brief: 1 };
    function live() { mounts = mounts.filter(function (el) { return document.body.contains(el); }); return mounts; }
    function $(s) { var m = live(); for (var i = 0; i < m.length; i++) { var e = m[i].querySelector(s); if (e) return e; } return null; }
    function $$(s) { var out = []; live().forEach(function (m) { [].forEach.call(m.querySelectorAll(s), function (e) { out.push(e); }); }); return out; }

    function mount(name, el, op) {
      var sec = SEC[name]; if (!sec || !el) return;
      op = op || {};
      var inner = sec.body(op);
      /* bare: the caller (the studio) draws its own heading. Otherwise a card with a legend. */
      el.innerHTML = op.bare ? '<div class="sec" data-sec="' + name + '">' + inner + '</div>' : '<fieldset class="panel" data-sec="' + name + '"><legend>' + sec.title + '</legend>' + inner + '</fieldset>';
      if (mounts.indexOf(el) < 0) mounts.push(el);
      if (!el._thr) { el._thr = 1; attach(el); }
      if (name === "fabric") renderGsm();
      if (name === "sizes") renderGrid();
      if (name === "files") renderFiles("art");
      if (name === "brief") renderFiles("brief");
      syncControls(); update();
      if (name === "colours") { var q = el.querySelector("#cq"); if (q) filterColours(el, ""); }
    }

    /* the order-page layout */
    function layout(root) {
      var h = "";
      if (custom) h += '<div data-group="route"><div data-slot="route"></div></div><div data-group="files" hidden><div data-slot="brief"></div></div>';
      h += '<div data-group="spec">' + ["mode", "colours", "fabric", "sizes", "how", "labelpack", "notes"].map(function (n) { return (n === "notes" && custom) ? "" : '<div data-slot="' + n + '"></div>'; }).join("") + '</div>';
      root.innerHTML = h;
      [].forEach.call(root.querySelectorAll("[data-slot]"), function (s) { mount(s.getAttribute("data-slot"), s); });
    }

    /* ---------- dynamic parts ---------- */
    function renderGsm() {
      var f = D.fabrics[st.fabric];
      $$("#gsm").forEach(function (el) {
        el.innerHTML = f.gsm.map(function (g) { return '<label class="chip"><input type="radio" name="gsm" value="' + g + '"' + (st.gsm === g ? " checked" : "") + '><span>' + g + ' GSM</span></label>'; }).join("");
      });
    }
    function renderGrid() {
      var sizes = cat.sizes, rows = st.colours, el = $("#grid"); if (!el) return;
      if (!rows.length) { el.innerHTML = '<p class="help">Choose a colour to enter quantities.</p>'; return; }
      /* one-size items (caps, beanies, bags): one quantity per colour, no size columns */
      var h = '<table class="run' + (one ? " run--one" : "") + '"><caption class="sr">' + (one ? "Quantity per colour" : "Quantity per colour and size") + '</caption><thead><tr><th scope="col">Colour</th>' + sizes.map(function (s) { return '<th scope="col">' + (one ? "Quantity" : s) + '</th>'; }).join("") + (one ? "" : '<th scope="col">Total</th>') + '</tr></thead><tbody>';
      rows.forEach(function (cid) {
        var c = cinfo(cid), r = st.sizes[cid] || {}, rt = 0;
        h += '<tr data-c="' + esc(cid) + '"><th scope="row"><span class="dot' + (c.noHex ? " dot--none" : "") + '" style="background:' + c.hex + '"></span>' + esc(c.name) + (c.pms && c.pms !== c.name ? ' <span class="pms">' + esc(c.pms) + '</span>' : "") + '</th>' + sizes.map(function (s) {
          var v = parseInt(r[s], 10) || 0; rt += v;
          return '<td><input inputmode="numeric" pattern="[0-9]*" aria-label="' + esc(ctext(cid)) + (one ? " quantity" : " size " + s) + '" data-c="' + esc(cid) + '" data-s="' + s + '" value="' + (v || "") + '" placeholder="0"></td>';
        }).join("") + (one ? "" : '<td class="rt">' + rt + '</td>') + '</tr>';
      });
      h += '</tbody><tfoot><tr><td>Total</td>' + (one ? "" : '<td colspan="' + sizes.length + '"></td>') + '<td id="grid-total">' + total(st) + '</td></tr></tfoot></table>';
      el.innerHTML = h;
    }
    function chipsHtml() {
      if (!st.colours.length) return '<p class="mist" style="font-size:14px">No colour chosen yet.</p>';
      return st.colours.map(function (id) {
        var i = cinfo(id), code = i.pms && i.pms !== i.name ? i.pms : "";
        return '<span class="cchip"><span class="cs' + (i.noHex ? " cs--none" : "") + '" style="--c:' + i.hex + '"></span><span class="cct"><b>' + esc(i.name) + '</b>' + (code ? '<i class="mono">' + esc(code) + '</i>' : "") + '</span>' +
          (i.custom ? '<em class="ctag">Your Pantone</em>' : "") + (i.custom && i.noHex ? '<em class="ctag ctag--mute">No preview</em>' : "") +
          '<button type="button" class="cx" data-act="rmcol" data-id="' + esc(id) + '" aria-label="Remove ' + esc(ctext(id)) + '">' + xIco + '</button></span>';
      }).join("");
    }
    function filterColours(el, raw) {
      var q = String(raw || "").toLowerCase().replace(/\b(pms|pantone)\b/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(), toks = q ? q.split(" ") : [];
      var any = false, box = el.querySelector("#cgroups"); if (!box) return;
      var more = el.querySelector("#cmore");
      if (more && toks.length) { more.hidden = false; var mb = el.querySelector(".cmore"); if (mb) mb.setAttribute("aria-expanded", "true"); }
      [].forEach.call(box.querySelectorAll(".ctile"), function (t) {
        var blob = t.getAttribute("data-q").replace(/[^a-z0-9 ]/g, " "), ok = toks.every(function (k) { return blob.indexOf(k) > -1; });
        t.hidden = !ok; if (ok) any = true;
      });
      [].forEach.call(box.querySelectorAll(".cgroup"), function (g) { g.hidden = !g.querySelector(".ctile:not([hidden])"); });
      var msg = el.querySelector("[data-cnone]");
      if (msg) { msg.hidden = any || !toks.length; msg.textContent = (any || !toks.length) ? "" : 'No colour matches "' + String(raw).trim() + '". Try a colour family like blue, or a Pantone number like 533. Or add your own Pantone colour below.'; }
    }
    function syncControls() {
      $$('input[name="mode"]').forEach(function (i) { i.checked = i.value === st.mode; });
      $$('input[name="colour"]').forEach(function (i) { i.checked = st.colours.indexOf(i.value) > -1; });
      $$("[data-chips]").forEach(function (el) { el.innerHTML = chipsHtml(); });
      $$("[data-ccount]").forEach(function (el) { el.textContent = st.colours.length === 0 ? "No colours chosen" : st.colours.length + (st.colours.length === 1 ? " colour chosen" : " colours chosen"); });
      $$("[data-clear]").forEach(function (el) { el.hidden = !st.colours.length; });
      $$('input[name="fabric"]').forEach(function (i) { i.checked = i.value === st.fabric; });
      $$('input[name="deco"]').forEach(function (i) {
        var why = decoDisabled(st, i.value);
        i.disabled = !!why; i.checked = i.value === st.deco;
        var w = i.parentNode.querySelector(".dwhy"); if (w) w.textContent = why ? " " + why : "";
      });
      $$('input[name="placement"]').forEach(function (i) { i.checked = st.placements.indexOf(i.value) > -1; i.disabled = st.deco === "none"; });
      $$("[data-plnote]").forEach(function (el) {
        el.textContent = st.deco === "none" ? "Choose a decoration method first. With no decoration there is nothing to place." : (function () {
          var miss = st.placements.filter(function (p) { return !viewForPlacement(cat, st.kind, drawSku, p); }).map(function (p) { return plName(cat, p); });
          return miss.length ? miss.join(", ") + " has no view in the studio. Describe it in your notes and we place it for you." : "";
        })();
      });
      $$('input[name="label"]').forEach(function (i) { i.checked = i.value === st.label; });
      $$('input[name="pack"]').forEach(function (i) { i.checked = i.value === st.pack; });
      $$('input[name="how"]').forEach(function (i) { i.checked = i.value === (st.deco === "none" ? "blanks" : "deco"); });
      $$("[data-howbox]").forEach(function (b) { b.hidden = st.deco === "none"; if (st.deco !== "none") b.innerHTML = howBox(); });
      /* with decoration, label, packing and notes are set in the design studio; with blanks they stay on the order page */
      live().forEach(function (m) { var n = m.getAttribute("data-slot"); if (n === "labelpack" || n === "notes") m.hidden = st.deco !== "none"; });
      $$("#mode-help").forEach(function (el) {
        el.textContent = st.mode === "sample"
          ? "A small order to check fit, fabric and decoration. Up to " + R.sampleMax + " pieces."
          : "Bulk starts at " + R.moq + " pcs. Whether the minimum counts per style or per colour is confirmed in your quote.";
      });
      $$("#size-help").forEach(function (el) {
        el.textContent = st.mode === "sample" ? "Enter the pieces you want to see, up to " + R.sampleMax + " in total." : (one ? "One size. Enter the quantity for each colour. Bulk starts at " + R.moq + " pcs in total." : "Enter your size run for each colour. Bulk starts at " + R.moq + " pcs in total.");
      });
      $$("#notes").forEach(function (n) { if (n.value !== st.notes) n.value = st.notes; });
      if (custom) {
        $$('input[name="route"]').forEach(function (i) { i.checked = i.value === st.route; });
        $$("#files-help").forEach(function (el) { el.textContent = "Add your tech pack or cutting pattern: PDF, DXF or AI work best."; });
      }
    }
    function howBox() {
      var s = stats(), art = artFiles().length;
      var pl = st.placements.map(function (id) { return plName(cat, id); }).join(", ") || "None yet";
      var made = st.placements.length || s.layers;
      var arts = (s.layers ? s.layers + (s.layers === 1 ? " layer" : " layers") + " in the studio" : "No artwork placed yet") + (art ? ", " + art + (art === 1 ? " production file" : " production files") : "");
      return '<dl class="hsum"><dt>Method</dt><dd>' + esc(decoName(st.deco)) + '</dd><dt>Placements</dt><dd>' + esc(pl) + '</dd><dt>Artwork</dt><dd>' + esc(arts) + '</dd><dt>Label</dt><dd>' + (st.label === "own" ? "Your own" : "Plain") + ', ' + (st.pack === "poly" ? "poly bag each" : (one ? "cartons" : "folded, cartons")) + '</dd></dl>' +
        '<div class="hbtns"><a class="btn btn--sm' + (made ? " btn--paper" : "") + '" data-act="studio" href="' + studioUrl() + '">' + (made ? "Change" : "Open the design studio") + '</a>' +
        (made ? '<span class="mist" style="font-size:14px">Opens the design studio with your colours, fabric and sizes.</span>' : "") + '</div>';
    }
    function renderFiles(kind) {
      $$(kind === "art" ? "#files-art" : "#files-brief").forEach(function (ul) {
        ul.innerHTML = st.files.filter(function (f) { return f.kind === kind; }).map(function (f) {
          return '<li><span>' + esc(f.name) + ' <span class="mist">' + fmtSize(f.size) + '</span></span><button type="button" data-rm="' + esc(f.name) + '|' + kind + '">Remove</button></li>';
        }).join("");
      });
    }
    function addFiles(list, kind) {
      var err = $(kind === "art" ? "#err-art" : "#err-brief"), msgs = [];
      [].slice.call(list).forEach(function (f) {
        var ext = (f.name.split(".").pop() || "").toLowerCase();
        if (R.uploadExt.indexOf(ext) < 0) { msgs.push(f.name + ": ." + ext + " files are not accepted."); return; }
        if (f.size > R.uploadMaxMB * 1048576) { msgs.push(f.name + " is over " + R.uploadMaxMB + " MB."); return; }
        if (st.files.length >= R.uploadMaxFiles) { msgs.push("Up to " + R.uploadMaxFiles + " files."); return; }
        if (st.files.some(function (x) { return x.name === f.name && x.kind === kind; })) return;
        st.files.push({ name: f.name, size: f.size, kind: kind });
      });
      if (err) err.textContent = msgs.join(" ");
      renderFiles(kind); changed("files");
    }

    /* A, B and C are the three lead measurements of the kind, named from its tech pack data when that is loaded */
    function dimCaption() {
      var T = window.TechData, rows = [];
      try { rows = T ? T.pom({ kind: st.kind, sku: drawSku }).slice(0, 3) : []; } catch (e) { rows = []; }
      if (rows.length < 3) {
        var b = F.isBottom(st.kind);
        rows = [{ code: "A", name: b ? "Waist" : "Chest" }, { code: "B", name: b ? "Outseam" : "Length" }, { code: "C", name: b ? "Leg opening" : "Shoulder" }];
      }
      return rows.map(function (r) { return '<span><b>' + r.code + '</b>' + esc(String(r.name).replace(/\s*\(.*?\)/g, "")) + '</span>'; }).join("");
    }
    function drawStage() {
      if (!stage) return;
      var pl = st.deco === "none" ? [] : st.placements;
      var chips = pl.map(function (id) { return '<span class="tag tag--dye">' + esc(plName(cat, id)) + '</span>'; }).join("");
      var d = designRec().design, pv = [];
      if (st.deco !== "none" && Art && d) { var gs = Art.groupsOf(d, st.colours), g = gs.filter(function (x) { return x.colours.indexOf(shown()) > -1; })[0] || gs[0]; pv = Art.previews(st.kind, drawSku, shownHex(), { items: g.items, imgs: d.imgs }); }
      /* the engine draws the boxes it knows for this kind and ignores the rest; the chips list every chosen place */
      stage.innerHTML = '<figure class="stage-art" style="margin:0;--dye:' + cat.dye + '">' + F.svg(st.kind, { fill: shownHex(), dims: true, placements: pv.length ? [] : pl, label: st.name, sku: drawSku }) +
        '<figcaption>' + dimCaption() + '</figcaption>' +
        (chips ? '<div class="pl-chips" aria-label="Decoration placements">' + chips + '</div>' : '') + '</figure>' +
        (pv.length ? '<div class="qthumbs" aria-label="Your design">' + pv.map(function (p) { return '<figure><div>' + p.svg + '</div><figcaption>' + esc(p.name) + '</figcaption></figure>'; }).join("") + '</div>' : "");
    }

    function drawSummary() {
      var v = validate(st), f = D.fabrics[st.fabric];
      var pl = st.deco === "none" ? "None" : (st.placements.map(function (id) { return plName(cat, id); }).join(", ") || "Not chosen");
      var colours = st.colours.map(function (c) { return U.colourHtml ? U.colourHtml(c) : esc(cinfo(c).name); }).join("<br>") || "None";
      var pct = st.mode === "bulk" ? Math.min(100, Math.round(v.total / R.moq * 100)) : 0, s = stats();
      var G = window.ThrGate, P = D.pricing, gs = G ? G.draftStatus(st, designRec().design) : null;
      var label = gs && gs.state === "ok" ? (st.mode === "sample" ? "Add sample to cart" : "Add bulk order to cart") : (G ? "Review tech pack and add to cart" : (st.custom ? "Add to quote for review" : st.mode === "sample" ? "Add sample to quote" : "Add bulk order to quote"));
      var gateNote = !G ? "" : gs.state === "ok" ? '<p class="gate-state gate-state--ok" role="status">' + esc(gs.label) + '. It matches what you chose now.</p>' :
        gs.state === "changed" ? '<p class="gate-state gate-state--changed" role="status"><b>Tech pack changed, review again.</b> Your choices differ from the tech pack you approved.</p>' :
        '<p class="gate-state">Before the cart, you review the tech pack built from these choices.</p>';
      var priceHtml = P && P.enabled && U.priceBox ? U.priceBox(P.price(Object.assign({}, st, { design: st.deco !== "none" ? designRec().design : null, destination: P.destination() })), { id: "dest-spec" }) : "";
      var blocked = v.errors.length > 0, artN = artFiles().length;
      if (sum) {
        var keep = sum.querySelector(".note--ok"), keepHtml = keep ? keep.outerHTML : "";
        sum.innerHTML = '<div class="spec" aria-live="polite"><div class="spec__top"><b>' + esc(st.name) + '</b><span class="mono mist">' + esc(st.sku) + '</span></div>' +
          '<dl><dt>Order</dt><dd>' + (st.mode === "sample" ? "Sample" : "Bulk") + '</dd><dt>Colours</dt><dd>' + colours + '</dd><dt>Fabric</dt><dd>' + esc(f.name) + '</dd><dt>Composition</dt><dd>' + esc(f.comp) + '</dd><dt>Weight</dt><dd>' + st.gsm + ' GSM</dd>' + (one ? '<dt>Sizes</dt><dd>' + esc(cat.sizes[0]) + '</dd>' : "") +
          '<dt>Decoration</dt><dd>' + esc(st.deco === "none" ? "No decoration (blanks)" : decoName(st.deco)) + '</dd><dt>Placement</dt><dd>' + esc(pl) + '</dd>' +
          (st.deco !== "none" ? '<dt>Artwork</dt><dd>' + (s.layers ? s.layers + (s.layers === 1 ? " layer" : " layers") : "None placed") + (artN ? ", " + artN + (artN === 1 ? " file" : " files") : "") + '</dd>' : "") +
          '<dt>Label</dt><dd>' + (st.label === "own" ? "Your own" : "Plain") + '</dd><dt>Packing</dt><dd>' + (st.pack === "poly" ? "Poly bag each" : (one ? "Cartons" : "Folded, cartons")) + '</dd></dl>' +
          (st.mode === "bulk" ? '<div class="bar' + (v.total >= R.moq ? " ok" : "") + '" role="progressbar" aria-valuemin="0" aria-valuemax="' + R.moq + '" aria-valuenow="' + Math.min(v.total, R.moq) + '" aria-label="Progress to the ' + R.moq + ' pcs minimum"><i style="width:' + pct + '%"></i></div>' : "") +
          '<div class="spec__total"><span>Total pieces</span><span>' + v.total + '</span></div>' +
          (priceHtml ? priceHtml + '<div class="spec__price"><b>Quote type:</b> ' + (v.type === "review" ? "needs review by us" : "standard spec") + '. The price is confirmed in your written quote.</div>' : '<div class="spec__price"><b>Price:</b> agreed in your written quote. <b>Quote type:</b> ' + (v.type === "review" ? "needs review by us" : "standard spec") + '.</div>') + gateNote +
          '<div class="note" data-warns aria-live="polite"></div>' +
          '<p class="spec__why" role="alert">' + esc(v.errors[0] || "") + '</p>' +
          '<button type="button" class="btn" id="add"' + (blocked ? ' aria-disabled="true"' : "") + '>' + label + '</button>' +
          '<div class="spec__links"><a href="' + techUrl() + '" target="_blank" rel="noopener">Open your tech pack</a><button type="button" class="linkbtn" data-act="reset">Clear my selections</button></div>' +
          '<p class="preview-note">Adding does not send anything. You review your quote and send it from the quote page.</p>' + keepHtml + '</div>';
      }
      var warn = ownWarnings(v.warnings).map(esc).join("<br>");
      $$("[data-warns]").concat(sum ? [].slice.call(sum.querySelectorAll("[data-warns]")) : []).forEach(function (w) { w.innerHTML = warn; });
    }

    /* ---------- state changes, saving ---------- */
    var saveT = 0;
    function persist(now) {
      if (o.persist === false || !Draft) return;
      clearTimeout(saveT);
      if (now) Draft.setState(st.sku, st); else saveT = setTimeout(function () { Draft.setState(st.sku, st); }, 180);
    }
    window.addEventListener("pagehide", function () { if (saveT) persist(true); });
    function update() { drawStage(); drawSummary(); var t = $("#grid-total"); if (t) t.textContent = total(st); }
    function changed(what, extra) { syncControls(); update(); persist(); if (o.onChange) o.onChange(st, what, extra); }

    function addColour(id) { if (st.colours.indexOf(id) < 0) st.colours.push(id); }
    function removeColour(id) { var i = st.colours.indexOf(id); if (i > -1) { st.colours.splice(i, 1); delete st.sizes[id]; } if (st.shown === id) st.shown = ""; }

    /* ---------- events (one set of listeners per mounted element) ---------- */
    function attach(root) {
      root.addEventListener("change", function (e) {
        var t = e.target, n = t.name, what = n || t.id;
        if (t.disabled) return;
        if (n === "mode") { st.mode = t.value; }
        else if (n === "colour") { if (t.checked) addColour(t.value); else removeColour(t.value); renderGrid(); }
        else if (n === "fabric") {
          st.fabric = t.value; var f = D.fabrics[t.value];
          if (f.gsm.indexOf(st.gsm) < 0) st.gsm = f.gsm[0];
          if (decoDisabled(st, st.deco)) { st.deco = "none"; st.placements = []; }
          renderGsm();
        }
        else if (n === "gsm") { st.gsm = parseInt(t.value, 10); }
        else if (n === "how") {
          if (t.value === "blanks") { st.deco = "none"; st.placements = []; }
          else {
            if (st.deco === "none") st.deco = defaultDeco(st);
            if (!st.placements.length) st.placements = inferPlacements(cat, st.kind, drawSku, designRec().design);
          }
        }
        else if (n === "deco") {
          st.deco = t.value;
          if (t.value === "none") st.placements = [];
          else if (!st.placements.length) st.placements = inferPlacements(cat, st.kind, drawSku, designRec().design);
        }
        else if (n === "placement") {
          var j = st.placements.indexOf(t.value); if (t.checked && j < 0) st.placements.push(t.value); if (!t.checked && j > -1) st.placements.splice(j, 1);
          changed(what, { id: t.value, on: t.checked }); return;
        }
        else if (n === "label") st.label = t.value;
        else if (n === "pack") st.pack = t.value;
        else if (n === "route") st.route = t.value;
        else if (t.id === "in-art") { addFiles(t.files, "art"); t.value = ""; return; }
        else if (t.id === "in-brief") { addFiles(t.files, "brief"); t.value = ""; return; }
        else return;
        changed(what);
      });
      root.addEventListener("input", function (e) {
        var t = e.target;
        if (t.id === "notes") { st.notes = t.value; update(); persist(); if (o.onChange) o.onChange(st, "notes"); return; }
        if (t.id === "cq") { filterColours(root, t.value); return; }
        if (t.id === "po-hex") { t.setAttribute("data-set", "1"); previewHex(root); return; }
        if (t.dataset && t.dataset.c && t.dataset.s) {
          var v = t.value.replace(/[^0-9]/g, "").slice(0, 5);
          if (v !== t.value) t.value = v;
          (st.sizes[t.dataset.c] = st.sizes[t.dataset.c] || {})[t.dataset.s] = parseInt(v, 10) || 0;
          var tr = t.closest("tr"), rt = 0, rc = tr.querySelector(".rt"); [].forEach.call(tr.querySelectorAll("input"), function (x) { rt += parseInt(x.value, 10) || 0; });
          if (rc) rc.textContent = rt;
          update(); persist(); if (o.onChange) o.onChange(st, "sizes");
        }
      });
      root.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && (e.target.id === "po-code" || e.target.id === "po-name")) { e.preventDefault(); addPantone(root); }
      });
      root.addEventListener("click", function (e) {
        var rm = e.target.closest("[data-rm]");
        if (rm) {
          var p = rm.getAttribute("data-rm").split("|");
          st.files = st.files.filter(function (f) { return !(f.name === p[0] && f.kind === p[1]); });
          renderFiles(p[1]); changed("files"); return;
        }
        var b = e.target.closest("[data-act]"); if (!b) return; var a = b.getAttribute("data-act");
        if (a === "rmcol") { removeColour(b.getAttribute("data-id")); renderGrid(); changed("colour"); }
        else if (a === "clearcol") { st.colours.slice().forEach(removeColour); st.sizes = {}; renderGrid(); changed("colour"); }
        else if (a === "addpms") addPantone(root);
        else if (a === "nohex") { var hx = root.querySelector("#po-hex"); hx.setAttribute("data-set", "0"); previewHex(root); }
        else if (a === "more") { var m = root.querySelector("#cmore"); if (m) { m.hidden = !m.hidden; b.setAttribute("aria-expanded", String(!m.hidden)); b.textContent = m.hidden ? "More colours" : "Fewer colours"; } }
        else if (a === "studio") { persist(true); }
      });
      [].forEach.call(root.querySelectorAll(".drop-zone"), function (z) { dropZone(z); });
    }
    function dropZone(z) {
      var k = z.id === "dz-art" ? "art" : "brief";
      ["dragenter", "dragover"].forEach(function (ev) { z.addEventListener(ev, function (e) { e.preventDefault(); z.classList.add("over"); }); });
      ["dragleave", "drop"].forEach(function (ev) { z.addEventListener(ev, function (e) { e.preventDefault(); z.classList.remove("over"); }); });
      z.addEventListener("drop", function (e) { addFiles(e.dataTransfer.files, k); });
    }
    function previewHex(root) {
      var hx = root.querySelector("#po-hex"), on = hx.getAttribute("data-set") === "1", sw = root.querySelector("#po-sw");
      sw.classList.toggle("cs--none", !on); sw.style.setProperty("--c", on ? hx.value : "transparent");
      root.querySelector("#po-hexlab").textContent = on ? hx.value.toUpperCase() : "No preview";
      root.querySelector("#po-nohex").hidden = !on;
    }
    function addPantone(root) {
      var code = root.querySelector("#po-code"), nm = root.querySelector("#po-name"), hx = root.querySelector("#po-hex"), err = root.querySelector("#po-err");
      var P = U.pantone ? U.pantone(code.value) : { ok: !!code.value.trim(), label: "PMS " + code.value.trim(), msg: "Enter a Pantone code, like 186 C." };
      if (!P.ok) { err.textContent = P.msg; code.setAttribute("aria-invalid", "true"); code.focus(); return; }
      var label = nm.value.replace(/\s+/g, " ").trim().slice(0, 30), hex = hx.getAttribute("data-set") === "1" ? hx.value : "";
      var id = D.customColour(P.label, hex, label);
      var dup = st.colours.some(function (c) { var k = D.colour(c); return k && k.custom && k.pms.toLowerCase() === P.label.toLowerCase(); });
      if (dup) { err.textContent = P.label + " is already in your colours."; code.setAttribute("aria-invalid", "true"); code.focus(); return; }
      err.textContent = ""; code.removeAttribute("aria-invalid");
      addColour(id); code.value = ""; nm.value = ""; hx.setAttribute("data-set", "0"); previewHex(root);
      renderGrid(); changed("colour");
      err.textContent = ""; code.focus();
    }

    /* ---------- the quote line ---------- */
    /* artwork placed in the studio counts as artwork: drop the "No artwork yet" warning then */
    function ownWarnings(w) { var n = Art && st.deco !== "none" ? Art.stats(designRec().design).layers : 0; return n ? w.filter(function (x) { return !/^No artwork yet/.test(x); }) : w; }
    function buildLine(v) {
      var line = JSON.parse(JSON.stringify(st)); line.total = v.total; line.quoteType = v.type; line.warnings = ownWarnings(v.warnings); line.shown = shown(); line.t = new Date().toISOString();
      var d = designRec().design, s = Art ? Art.stats(d) : { layers: 0 };
      line.artworks = { layers: s.layers, files: artFiles().length };
      if (st.deco !== "none" && s.layers) {
        var fill = shownHex(), gs = Art.groupsOf(d, st.colours), pv = [], seen = {}, cws = [];
        gs.forEach(function (g) {
          var sg = Art.sig(g.items), c0 = g.colours[0] || st.colours[0], src = seen[sg];
          if (sg === "{}") { cws.push({ colour: c0, state: "blank" }); return; }
          if (src) { cws.push({ colour: c0, state: "same", same: src }); return; }
          seen[sg] = c0; cws.push({ colour: c0, state: "own" });
          Art.previews(st.kind, drawSku, cinfo(c0).hex, { items: g.items, imgs: d.imgs }).forEach(function (x) { if (st.colours.length > 1) { x.name = cinfo(c0).name + ": " + x.name; x.colour = c0; } pv.push(x); });
        });
        line.studio = true; line.design = { fill: fill, previews: pv, items: d.items, cw: d.cw, cwSummary: cws, inkx: d.inkx || [], pmsNote: d.pmsNote || "", imgs: d.imgs || {}, stats: s };
        line.name = (style ? style.name : st.name) + " with your design";
      }
      return line;
    }
    /* the gate: nothing is added until the buyer has seen the tech pack built from these exact selections and approved it.
       An approval is valid only for the fingerprint it was given on (gate.js). Returns false when blocked, true when added now,
       "review" when the tech pack dialog opened (the line is added when the buyer approves). */
    function addToQuote() {
      var v = validate(st), w = sum && sum.querySelector(".spec__why");
      if (v.errors.length) { if (w) w.textContent = v.errors[0]; return false; }
      persist(true);
      var line = buildLine(v), G = window.ThrGate;
      if (!G || o.gate === false) return finish(line);
      var ds = G.draftStatus(st, designRec().design);
      if (ds.state === "ok") { line.approval = G.last(st.sku); return finish(line); }
      G.review({
        line: line, techUrl: techUrl(), prepare: function () { persist(true); if (o.beforeReview) o.beforeReview(); },
        onApprove: function (ap) { line.approval = ap; finish(line); }
      });
      return "review";
    }
    function finish(line) {
      if (o.onAdd) { o.onAdd(line); return true; }
      var r = Q.addSafe(line); drawSummary();
      var box = sum && sum.querySelector(".spec");
      if (box) {
        box.querySelectorAll(".note--ok").forEach(function (n) { n.remove(); });
        box.insertAdjacentHTML("beforeend", '<div class="note note--ok" role="status"><b>' + (r.saved ? "Added to your cart." : "Your browser has no room to keep this line.") + '</b> ' + (r.stripped ? "Your browser had little room, so the cart keeps the layout but not the pictures. " : "") + (st.custom ? "We review custom styles before we confirm the price." : "You can add more styles, or go to your cart and check out.") + '<div class="hbtns" style="margin-top:10px"><a class="btn btn--sm" href="quote.html">View your cart</a>' +
          (st.custom ? "" : '<a class="btn btn--sm btn--ghost" href="category.html?cat=' + cat.id + '">Add another style</a>') + '<a class="btn btn--sm btn--ghost" href="' + techUrl(r.line && r.line.id) + '" target="_blank" rel="noopener">Open tech pack</a></div></div>');
        var a = box.querySelector("#add"); if (a) a.setAttribute("aria-disabled", "true");
      }
      if (o.afterAdd) o.afterAdd(r.line);
      return true;
    }
    if (sum) sum.addEventListener("click", function (e) {
      if (e.target.closest("#add")) { addToQuote(); return; }
      if (e.target.closest('[data-act="reset"]')) { clearTimeout(saveT); saveT = 0; if (Draft) Draft.clear(st.sku); location.reload(); }
    });

    window.addEventListener("thr:dest", function () { if (!sum) return; drawSummary(); var d = sum.querySelector("#dest-spec"); if (d) d.focus(); });
    if (o.root) layout(o.root);
    else update();
    return {
      state: st, mount: mount, cat: cat, style: style, drawSku: drawSku,
      redraw: function () { renderGsm(); renderGrid(); syncControls(); update(); },
      validate: function () { return validate(st); }, update: update, refresh: function () { syncControls(); update(); },
      groups: function (g) { return o.root ? o.root.querySelector('[data-group="' + g + '"]') : null; },
      esc: esc, defaultDeco: function () { return defaultDeco(st); }, save: persist, addToQuote: addToQuote, buildLine: function () { return buildLine(validate(st)); },
      studioUrl: studioUrl, techUrl: techUrl, shown: shown, shownHex: shownHex, decoName: decoName, sanitize: function () { sanitize(st, cat); },
      inferPlacements: function (d) { return inferPlacements(cat, st.kind, drawSku, d); },
      setShown: function (id) { st.shown = id; syncControls(); update(); persist(); },
      colourChanged: function () { renderGrid(); syncControls(); update(); persist(); }
    };
  }

  return { create: create, validate: validate, total: total, esc: esc, fmtSize: fmtSize, decoDisabled: decoDisabled, placementFor: placementFor, viewForPlacement: viewForPlacement, inferPlacements: inferPlacements, sanitize: sanitize, plName: plName };
})();
