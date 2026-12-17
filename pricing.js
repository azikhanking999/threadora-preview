/* Threadora pricing engine (PREVIEW).
   Pure code: no DOM, no storage except the chosen destination. Tests run it in tests/pricing.test.html.

   ALL NUMBERS BELOW ARE PLACEHOLDER RATES. They are invented to make the preview work. They are NOT quotes, NOT factory prices
   and NOT market data. Nothing is public until real rates replace them. To replace them: edit the RATES table in this file
   (rates.html shows it as readable tables), then set THR.pricing.placeholder to false. The only confirmed number is MOQ 100 pieces
   per style for bulk (data.js rules.moq).

   ASSUMPTIONS (state them to the buyer, confirm with the partner factories):
   - The minimum of 100 pieces counts for the whole style, not per colour. We add NO per-colour minimum. A small per-extra-colour
     handling fee applies, and a lab-dip fee per custom Pantone colour.
   - Price per piece = make price (cut, sew, trims; by category and quantity tier) + material (fabric by id, plus a step per 20 GSM,
     times how much cloth the category uses) + decoration + label + packing. One-off set-up fees are listed on their own lines.
   - Every garment colour has its own design. Each colour is priced on its own design. Colours whose design is an identical copy
     (same layers, same places) share one set of set-up fees (screens, digitising) but each piece still pays the run cost.
   - A decoration "job" is one design on one place (a view with artwork). The size band (small, medium, large) comes from the box
     around the layers in that place. Screen print: per ink colour per place, one screen per ink per place. Embroidery: per place by
     size band, one digitising fee per place and distinct design. DTF and sublimation: per place by size band, no set-up.
   - A picture counts as 4 ink colours in screen print. Embroidery of a picture is flagged: stitch count is confirmed after digitising.
   - Sample (1 to 10 pieces): make and material at the lowest tier rate times a markup, plus a handling fee per sample order.
   - Shipping and duties are ESTIMATES by destination region, shown apart from the goods price: shipping = weight x rate with a minimum;
     duties and taxes = a placeholder percentage of the goods price (not a tariff rate). Confirmed in the written quote.
   - Lead time is not priced or promised. */
(function () {
  "use strict";
  var D = window.THR;

  /* ====================================================================================================================
     THE RATE TABLE. PLACEHOLDER RATES. One place to edit. Money in US dollars.
     ==================================================================================================================== */
  var RATES = {
    currency: "USD",
    note: "Placeholder rates for preview. Not quotes. Real rates are confirmed before launch.",

    /* quantity tiers, by total pieces of one style (all colours together) */
    tiers: [
      { min: 100,  label: "100 to 299" },
      { min: 300,  label: "300 to 599" },
      { min: 600,  label: "600 to 999" },
      { min: 1000, label: "1,000 and more" }
    ],

    /* make price per piece (cut, sew, trims) by category, one number per tier above */
    make: {
      tees:        [2.10, 1.95, 1.82, 1.70],
      hoodies:     [4.60, 4.30, 4.05, 3.85],
      sweatshirts: [4.10, 3.85, 3.65, 3.45],
      activewear:  [3.20, 3.00, 2.85, 2.70],
      trousers:    [5.20, 4.90, 4.65, 4.40],
      sweatpants:  [4.30, 4.05, 3.85, 3.65],
      polos:       [2.90, 2.70, 2.55, 2.40],
      shirts:      [4.10, 3.85, 3.65, 3.45],
      jackets:     [7.20, 6.80, 6.40, 6.10],
      coats:       [13.50, 12.80, 12.20, 11.60],
      knitwear:    [5.60, 5.30, 5.05, 4.80],
      caps:        [1.60, 1.50, 1.40, 1.30],
      beanies:     [1.10, 1.00, 0.95, 0.90],
      bags:        [1.90, 1.75, 1.65, 1.55],
      shorts:      [3.10, 2.90, 2.75, 2.60]
    },

    /* optional per-style override: { "THR-T02": { add: 0.20 } } adds to the per-piece price,
       { "THR-T02": { make: [a, b, c, d] } } replaces the make price of the category. Empty for now. */
    styleOverride: {},

    /* material: price of the fabric for one tee-sized piece at the lowest GSM listed for it (by fabric id in data.js) */
    fabric: {
      "cj": 1.45, "cj-hvy": 2.00, "cvc": 1.55, "pc": 1.30, "fleece": 1.80, "fleece-h": 2.30, "terry": 1.70, "sherpa": 2.10, "perf": 1.40,
      "pe-el": 1.90, "ny-el": 2.10, "twill": 1.60, "pique": 1.60, "poplin": 1.20, "oxford": 1.35, "linen": 1.90, "nylon": 1.10,
      "wool": 3.40, "quilt": 2.40, "knit-c": 2.00, "knit-w": 2.50, "acrylic": 1.20, "canvas": 1.50, "pack": 1.10
    },
    /* added for each 20 GSM above the lowest GSM of the fabric (tee-sized piece) */
    gsmStep: { per: 20, add: 0.10 },
    /* how much cloth a piece of this category uses, as a multiple of a tee */
    fabricUse: { tees: 1, hoodies: 2.1, sweatshirts: 1.7, activewear: 1, trousers: 1.9, sweatpants: 1.9, polos: 1.1, shirts: 1.2, jackets: 2.2, coats: 3.2, knitwear: 1.8, caps: 0.35, beanies: 0.25, bags: 1.2, shorts: 1.1 },

    /* sample rule: 1 to rules.sampleMax pieces */
    sample: { markup: 2.2, handlingFee: 25 },

    /* decoration. Size bands come from the artwork box, in square centimetres (1 unit in the studio = 0.25 cm) */
    bands: { smallMaxCm2: 80, mediumMaxCm2: 300 },
    /* run cost falls a little with quantity: multiplier per tier. Samples use 1 */
    decoTierMult: [1, 0.92, 0.85, 0.78],
    screen: { perInk: { small: 0.22, medium: 0.30, large: 0.42 }, screenFee: 18, pictureInks: 4 },
    embroidery: { run: { small: 1.10, medium: 2.00, large: 3.60 }, digitising: 28 },
    dtf: { run: { small: 0.90, medium: 1.60, large: 2.60 } },
    sublimation: { run: { small: 0.70, medium: 1.20, large: 2.00 } },
    blanks: { run: 0 },
    /* used when a decorated order has no artwork placed yet (older drafts): a medium place, two ink colours */
    assumed: { band: "medium", inks: 2 },

    /* colours */
    extraColour: { bulk: 30, sample: 10 },   /* one-off handling fee for each colour after the first. No per-colour minimum. */
    labDip: 45,                              /* one-off fee for each of the buyer's own Pantone colours */

    /* label and packing, per piece. The label itself is supplied by the buyer or quoted; this is the cost of putting it in. */
    label: { blank: 0, own: 0.12 },
    pack: { poly: 0.08, fold: 0.04 },

    /* shipping and duties ESTIMATE by destination region. Shipping = max(min, kg x perKg). Duties = dutyPct of goods. */
    packagingFactor: 1.12,
    gramsPerPiece: { tees: 220, hoodies: 650, sweatshirts: 520, activewear: 220, trousers: 480, sweatpants: 520, polos: 260, shirts: 280, jackets: 600, coats: 1300, knitwear: 500, caps: 110, beanies: 90, bags: 400, shorts: 300 },
    regions: {
      "USA":         { perKg: 6.5, min: 250, sampleMin: 60, dutyPct: 12 },
      "UK":          { perKg: 6.0, min: 220, sampleMin: 55, dutyPct: 10 },
      "EU":          { perKg: 5.8, min: 220, sampleMin: 55, dutyPct: 10 },
      "Middle East": { perKg: 4.2, min: 160, sampleMin: 45, dutyPct: 5 }
    },
    otherRegionText: "Other destinations are estimated in the written quote.",

    leadTime: "Placeholder: confirmed on order"
  };

  var BANNER = "Placeholder prices for preview. Real rates are confirmed before launch.";
  var EST = "Estimate, confirmed in the written quote";
  var DKEY = "thr.dest";

  /* ---------- helpers ---------- */
  function money(n) { return Math.round((n + (n >= 0 ? 1e-9 : -1e-9)) * 100) / 100; }
  function fmt(n) {
    if (n == null || isNaN(n)) return "";
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function tierIndex(q) { var t = RATES.tiers, i = 0; for (var k = 0; k < t.length; k++) if (q >= t[k].min) i = k; return i; }
  function sumSizes(sizes, colours) {
    var out = {}, total = 0;
    (colours || []).forEach(function (c) { var r = (sizes && sizes[c]) || {}, n = 0; Object.keys(r).forEach(function (k) { n += Math.max(0, parseInt(r[k], 10) || 0); }); out[c] = n; total += n; });
    return { by: out, total: total };
  }
  function ofCat(line) {
    var s = D.style(line.sku);
    return D.cat(line.cat) || (s && D.cat(s.cat)) || null;
  }
  function destination() { var v = ""; try { v = localStorage.getItem(DKEY) || ""; } catch (e) { } return (RATES.regions[v] || v === "Other") ? v : "USA"; }
  function setDestination(v) { try { localStorage.setItem(DKEY, v); } catch (e) { } }
  function regionNames() { return Object.keys(RATES.regions); }

  /* ---------- artwork to decoration jobs (plain JSON in, plain numbers out) ---------- */
  var CM = (window.Flats && window.Flats.CM) || 0.25;
  function layerBox(it, imgs) {
    var w, h, sc = +it.sc || 1;
    if (it.type === "text") {
      var lines = String(it.text || " ").split("\n"), longest = lines.reduce(function (m, l) { return Math.max(m, l.length); }, 1);
      w = longest * 22 * sc; h = lines.length * 42 * sc;
    } else if (it.type === "shape") { w = 100 * sc; h = 100 * sc; }
    else { var im = imgs && imgs[it.ref], asp = im && im.asp ? im.asp : 1; w = 100 * sc; h = 100 * asp * sc; }
    return { x0: (+it.x || 0) - w / 2, x1: (+it.x || 0) + w / 2, y0: (+it.y || 0) - h / 2, y1: (+it.y || 0) + h / 2 };
  }
  function bandOf(layers, imgs) {
    var b = null;
    layers.forEach(function (it) { var k = layerBox(it, imgs); b = b ? { x0: Math.min(b.x0, k.x0), x1: Math.max(b.x1, k.x1), y0: Math.min(b.y0, k.y0), y1: Math.max(b.y1, k.y1) } : k; });
    if (!b) return "small";
    var cm2 = (b.x1 - b.x0) * CM * (b.y1 - b.y0) * CM;
    return cm2 <= RATES.bands.smallMaxCm2 ? "small" : cm2 <= RATES.bands.mediumMaxCm2 ? "medium" : "large";
  }
  function inkCount(layers) {
    var seen = {}, n = 0, pics = 0;
    layers.forEach(function (it) {
      if (it.type === "img") { pics++; return; }
      [["fill", "fillRef"], ["stroke", "strokeRef"]].forEach(function (p) {
        if (!it[p[0]]) return; var k = it[p[1]] ? "ref:" + it[p[1]] : String(it[p[0]]).toLowerCase();
        if (!seen[k]) { seen[k] = 1; n++; }
      });
    });
    return { inks: n, pics: pics };
  }
  function sigOf(items) {
    var out = {}; Object.keys(items || {}).forEach(function (v) { if ((items[v] || []).length) out[v] = items[v]; });
    return JSON.stringify(out, function (k, v) { return k === "id" || k.charAt(0) === "_" ? undefined : v; });
  }
  function viewName(L, vid) {
    try { var vs = window.Flats.views(L.kind || (D.style(L.sku) || {}).kind, L.sku); for (var i = 0; i < vs.length; i++) if (vs[i].id === vid) return vs[i].name; } catch (e) { }
    return vid;
  }
  function colourName(id) { var c = D.colour(id); return c ? c.name : String(id); }
  /* designs: distinct artworks across colours. Each: { sig, colours:[ids], views:[{id,name,band,inks,pics,layers}] } */
  function designsOf(L, qty) {
    var d = L.design, out = [], bySig = {};
    if (!d || L.deco === "none") return out;
    L.colours.forEach(function (c) {
      var items = d.cw ? ((d.cw[c] || {}).items || {}) : (d.items || {});
      var s = sigOf(items); if (s === "{}" || !(qty.by[c] > 0)) return;
      if (!bySig[s]) {
        var views = [];
        Object.keys(items).forEach(function (v) {
          var l = items[v] || []; if (!l.length) return;
          var ic = inkCount(l); views.push({ id: v, name: viewName(L, v), band: bandOf(l, d.imgs), inks: ic.inks, pics: ic.pics, layers: l.length });
        });
        bySig[s] = { sig: s, colours: [], views: views }; out.push(bySig[s]);
      }
      bySig[s].colours.push(c);
    });
    return out;
  }

  /* ---------- validation: reuse the configurator rules, so a blocked order has no price ---------- */
  function normalise(line) {
    var L = Object.assign({}, line), s = D.style(L.sku), cat = ofCat(L);
    L.cat = cat ? cat.id : L.cat; L.kind = L.kind || (s ? s.kind : cat && cat.kind);
    L.colours = (L.colours || []).slice(); L.sizes = L.sizes || {}; L.placements = L.placements || []; L.files = L.files || [];
    L.mode = L.mode === "sample" ? "sample" : "bulk"; L.deco = L.deco || "none"; L.label = L.label || "blank"; L.pack = L.pack || "poly";
    L.fabric = L.fabric || (s ? s.fabric : cat && cat.fabrics[0]); L.gsm = L.gsm || (s ? s.gsm : D.fabrics[L.fabric].gsm[0]);
    L.custom = !!L.custom; L.notes = L.notes || "";
    return L;
  }
  function check(L, q) {
    var C = window.ThrConfig;
    if (C && C.validate) { var v = C.validate(L); return { errors: v.errors, warnings: v.warnings.slice() }; }
    var e = [], R = D.rules;
    if (!L.colours.length) e.push("Choose at least one colour.");
    else if (q.total <= 0) e.push("Enter a quantity.");
    if (L.mode === "bulk" && q.total > 0 && q.total < R.moq) e.push("Bulk orders start at " + R.moq + " pcs.");
    if (L.mode === "sample" && q.total > R.sampleMax) e.push("Sample orders are for up to " + R.sampleMax + " pieces.");
    if (L.deco === "sublimation" && D.fabrics[L.fabric].fibre !== "poly") e.push("Sublimation works on polyester fabrics only.");
    if (L.deco !== "none" && !L.placements.length) e.push("Place your artwork in the design studio.");
    return { errors: e, warnings: [] };
  }

  /* ---------- the engine ---------- */
  function compute(L, qty, o) {
    o = o || {};
    var cat = ofCat(L), sample = L.mode === "sample", f = o.scale || 1, q = o.qty || qty.total;
    var ti = sample ? 0 : tierIndex(q), mult = sample ? 1 : RATES.decoTierMult[ti], mk = sample ? RATES.sample.markup : 1;
    var lines = [], warnings = [];
    function add(kind, label, n, unit, note) { n = Math.round(n * 1e6) / 1e6; unit = money(unit); lines.push({ kind: kind, label: label, qty: n, unit: unit, total: money(n * unit), note: note || "" }); }

    var mk4 = (RATES.make[cat.id] || RATES.make.tees)[ti], ov = RATES.styleOverride[L.sku] || {};
    if (ov.make) mk4 = ov.make[ti];
    var fab = D.fabrics[L.fabric], steps = Math.max(0, (L.gsm - fab.gsm[0]) / RATES.gsmStep.per);
    var use = RATES.fabricUse[cat.id] || 1;
    var mat = ((RATES.fabric[fab.id] || 1.5) + steps * RATES.gsmStep.add) * use;
    add("make", (sample ? "Sample piece: make" : "Make") + " (" + (D.style(L.sku) ? D.style(L.sku).name : cat.name + ", own style") + ")", q, (mk4 + (ov.add || 0)) * mk, sample ? "Sample rate: bulk rate x " + mk : "");
    add("fabric", "Fabric: " + fab.name + ", " + L.gsm + " GSM", q, mat * mk, "");

    /* decoration */
    var designs = designsOf(L, { by: scaleBy(qty.by, f), total: q }), assumed = false;
    if (L.deco !== "none" && !designs.length && L.placements.length) {
      assumed = true;
      designs = [{ sig: "assumed", colours: L.colours.filter(function (c) { return qty.by[c] > 0; }), views: L.placements.map(function (p) { return { id: p, name: placeName(cat, p), band: RATES.assumed.band, inks: RATES.assumed.inks, pics: 0, layers: 0 }; }) }];
      warnings.push("No artwork is placed yet. The decoration price assumes a " + RATES.assumed.band + " print area" + (L.deco === "screen" ? " with " + RATES.assumed.inks + " ink colours" : "") + ".");
    }
    designs.forEach(function (g) {
      var pcs = g.colours.reduce(function (n, c) { return n + (qty.by[c] || 0) * f; }, 0), names = g.colours.map(colourName).join(", ");
      var shared = g.colours.length > 1 ? "Same design on " + names + ": set-up counted once." : names;
      g.views.forEach(function (v) {
        if (L.deco === "screen") {
          var inks = Math.max(1, v.inks + (v.pics ? RATES.screen.pictureInks : 0));
          add("deco", "Screen print, " + v.name + ", " + inks + (inks === 1 ? " ink colour" : " ink colours"), pcs, RATES.screen.perInk[v.band] * inks * mult, shared);
          add("setup", "Screens, " + v.name + " (" + inks + (inks === 1 ? " screen" : " screens") + ")", inks, RATES.screen.screenFee, "One-off. " + shared);
        } else if (L.deco === "embroidery") {
          add("deco", "Embroidery, " + v.name + ", " + v.band + " size", pcs, RATES.embroidery.run[v.band] * mult, shared);
          add("setup", "Digitising, " + v.name, 1, RATES.embroidery.digitising, "One-off. " + shared);
          if (v.pics) warnings.push("Embroidery of a picture (" + v.name + "): the stitch count is confirmed after digitising.");
        } else if (L.deco === "dtf") {
          add("deco", "DTF transfer, " + v.name + ", " + v.band + " size", pcs, RATES.dtf.run[v.band] * mult, shared);
        } else if (L.deco === "sublimation") {
          add("deco", "Sublimation, " + v.name + ", " + v.band + " size", pcs, RATES.sublimation.run[v.band] * mult, shared);
        }
      });
    });

    /* colours */
    var extra = Math.max(0, L.colours.length - 1);
    if (extra) add("setup", "Extra colours (" + extra + ")", extra, sample ? RATES.extraColour.sample : RATES.extraColour.bulk, "One-off handling for each colour after the first. The minimum of " + D.rules.moq + " counts for the whole style.");
    var custom = L.colours.filter(function (c) { return D.isCustomColour(c); }).length;
    if (custom) add("setup", "Lab dip for your own Pantone colours (" + custom + ")", custom, RATES.labDip, "One-off. You approve the lab dip before bulk.");

    /* label, packing, sample fee */
    var lab = RATES.label[L.label] || 0, pk = RATES.pack[L.pack] || 0;
    if (lab) add("label", "Your own label, sewn in", q, lab, "Send the labels, or we quote them.");
    add("pack", L.pack === "fold" ? "Packing: " + (cat.sizes.length === 1 ? "cartons" : "folded, cartons") : "Packing: poly bag each", q, pk, "");
    if (sample) add("setup", "Sample handling", 1, RATES.sample.handlingFee, "One-off, per sample order.");
    return { lines: lines, warnings: warnings, tier: ti, assumed: assumed };
  }
  function scaleBy(by, f) { var o = {}; Object.keys(by).forEach(function (k) { o[k] = by[k] * f; }); return o; }
  function placeName(cat, id) { var p = cat && cat.placements.filter(function (x) { return x.id === id; })[0]; return p ? p.name : id; }

  function weightKg(L, q) { var cat = ofCat(L); return q * ((RATES.gramsPerPiece[cat && cat.id] || 300) / 1000) * RATES.packagingFactor; }
  function shipFor(region, kg, sample) {
    var r = RATES.regions[region]; if (!r) return null;
    return money(Math.max(sample ? r.sampleMin : r.min, kg * r.perKg));
  }

  function blockedResult(reason, q, tier, warnings) {
    return { blocked: true, reason: reason, lines: [], subtotal: null, setup: null, shipping: null, duties: null, total: null, grandTotal: null, perPiece: null, qty: q.total, tier: tier, tierLabel: "", warnings: warnings || [], placeholder: RATES && P.placeholder, leadTime: RATES.leadTime, hint: null };
  }

  function price(line) {
    var L = normalise(line), q = sumSizes(L.sizes, L.colours), cat = ofCat(L);
    var tier = L.mode === "sample" ? -1 : tierIndex(q.total);
    if (!cat) return blockedResult("This style is not in the catalogue.", q, tier);
    var chk = check(L, q);
    if (chk.errors.length) return blockedResult(chk.errors[0], q, tier, chk.warnings);
    var r = compute(L, q), lines = r.lines, warnings = r.warnings.slice(); /* the rule warnings (fabric, artwork) are shown by the order page itself */
    var setup = 0, goods = 0, total = 0;
    lines.forEach(function (l) { total += l.total; if (l.kind === "setup") setup += l.total; else goods += l.total; });
    total = money(total); setup = money(setup); goods = money(goods);
    var region = L.destination || destination(), kg = weightKg(L, q.total), ship = shipFor(region, kg, L.mode === "sample");
    var rg = RATES.regions[region], duties = rg ? money(total * rg.dutyPct / 100) : null;
    var res = {
      blocked: false, reason: "", lines: lines, subtotal: goods, setup: setup, total: total,
      shipping: ship, duties: duties, region: region, kg: Math.round(kg * 10) / 10,
      grandTotal: ship == null ? null : money(total + ship + duties),
      perPiece: money(total / q.total), unitGoods: money(goods / q.total), qty: q.total, mode: L.mode,
      tier: tier, tierLabel: L.mode === "sample" ? "Sample" : RATES.tiers[tier].label + " pieces",
      warnings: warnings, placeholder: P.placeholder, leadTime: RATES.leadTime, reviewOnly: !!L.custom, hint: null
    };
    if (L.custom) res.warnings.push("Own style: this price is a guide. We review your files before we confirm it.");
    /* tier hint: the price per piece at the next tier, same colours, same set-up fees */
    if (L.mode === "bulk" && tier < RATES.tiers.length - 1) {
      var nt = RATES.tiers[tier + 1], f = nt.min / q.total, r2 = compute(L, q, { qty: nt.min, scale: f }), t2 = 0;
      r2.lines.forEach(function (l) { t2 += l.total; });
      var pp2 = money(t2 / nt.min);
      if (pp2 < res.perPiece) res.hint = { qty: nt.min, perPiece: pp2, save: money(res.perPiece - pp2) };
    }
    return res;
  }

  /* the whole cart: goods per line, shipping from the combined weight, duties on the goods. Blocked lines make the cart blocked. */
  function priceOrder(lines, dest) {
    var region = dest || destination(), items = [], goods = 0, kg = 0, anySample = false, allSample = true, blocked = [];
    (lines || []).forEach(function (l) {
      var res = price(Object.assign({}, l, { destination: region }));
      items.push({ line: l, res: res });
      if (res.blocked) { blocked.push({ line: l, reason: res.reason }); return; }
      goods += res.total; kg += res.kg; if (res.mode === "sample") anySample = true; else allSample = false;
    });
    goods = money(goods);
    var rg = RATES.regions[region], ship = rg && items.length ? money(Math.max(allSample ? rg.sampleMin : rg.min, kg * rg.perKg)) : null;
    var duties = rg ? money(goods * rg.dutyPct / 100) : null;
    return { items: items, goods: goods, region: region, kg: Math.round(kg * 10) / 10, shipping: ship, duties: duties, grandTotal: ship == null ? null : money(goods + ship + duties), blocked: blocked, placeholder: P.placeholder, leadTime: RATES.leadTime };
  }

  /* a plain order line for a style: used by category cards, tests and "from" prices */
  function lineFor(style, o) {
    o = o || {}; var cat = D.cat(style.cat), one = cat.sizes.length === 1, n = o.qty || 100, c = o.colour || style.colours[0], sz = {};
    if (one) sz[cat.sizes[0]] = n; else { sz[cat.sizes[2] || cat.sizes[0]] = Math.ceil(n / 2); sz[cat.sizes[3] || cat.sizes[0]] = n - Math.ceil(n / 2); if (cat.sizes[2] === cat.sizes[3]) sz[cat.sizes[0]] = n; }
    var s = {}; s[c] = sz;
    return { sku: style.sku, name: style.name, cat: cat.id, kind: style.kind, mode: o.mode || "bulk", colours: [c], fabric: style.fabric, gsm: style.gsm, deco: "none", placements: [], files: [], sizes: s, label: "blank", pack: "poly", notes: "", custom: false };
  }
  /* lowest per-piece price in a category at a quantity tier (blanks, one colour, poly bag) */
  function fromPrice(catId, qty) {
    var best = null, q = qty || RATES.tiers[RATES.tiers.length - 1].min;
    D.styles.forEach(function (s) {
      if (s.cat !== catId) return; var r = price(lineFor(s, { qty: q }));
      if (!r.blocked && (best == null || r.perPiece < best)) best = r.perPiece;
    });
    return best == null ? null : { perPiece: best, qty: q, tierLabel: RATES.tiers[tierIndex(q)].label };
  }
  /* the price of one style at a quantity: used by "From $X" on a style card */
  function stylePrice(style, qty) { var r = price(lineFor(style, { qty: qty || 100 })); return r.blocked ? null : r.perPiece; }

  /* ---------- payment: ONE function to replace when a provider is connected ----------
     Today it is a stand-in: no money moves. A real version would create a checkout session with the provider, send the buyer there,
     and resolve with the provider's result. The order object has everything needed (number, contact, lines, totals). */
  var payment = {
    mode: "test",
    start: function (order) {
      return new Promise(function (resolve) {
        setTimeout(function () { resolve({ ok: true, test: true, provider: "none", reference: "TEST-" + String(order && order.no || ""), message: "Test mode: no money was taken." }); }, 350);
      });
    }
  };

  var P = {
    enabled: true, placeholder: true, currency: "USD", rates: RATES, banner: BANNER, estimateText: EST,
    price: price, priceOrder: priceOrder, fromPrice: fromPrice, stylePrice: stylePrice, lineFor: lineFor, fmt: fmt, money: money,
    tierIndex: tierIndex, tiers: RATES.tiers, regions: regionNames, destination: destination, setDestination: setDestination,
    sumSizes: sumSizes, designsOf: function (line) { var L = normalise(line); return designsOf(L, sumSizes(L.sizes, L.colours)); }, bandOf: bandOf
  };
  D.pricing = P;
  D.payment = payment;
})();
