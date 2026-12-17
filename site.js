/* Shared chrome (header, menu, footer) and the quote list, kept in localStorage.
   Test mode: nothing leaves the browser. The quote list key is thr.quote. */
(function () {
  var D = window.THR, F = window.Flats;
  var KEY = "thr.quote", SENT = "thr.sent";

  var arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var menuIco = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>';
  var closeIco = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';

  var Q = {
    all: function () { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } },
    save: function (a) { var ok = true; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { ok = false; } Q.badge(); return ok; },
    add: function (line) { var a = Q.all(); line.id = "L" + Date.now().toString(36) + Math.floor(Math.random() * 99); a.push(line); line.saved = Q.save(a); return line; },
    remove: function (id) { Q.save(Q.all().filter(function (l) { return l.id !== id; })); },
    clear: function () { Q.save([]); },
    /* lines still in the cart: lines that became a test order are kept (the tech pack link needs them) but flagged with .ordered */
    open: function () { return Q.all().filter(function (l) { return !l.ordered; }); },
    count: function () { return Q.open().length; },
    badge: function () {
      var n = Q.count();
      [].forEach.call(document.querySelectorAll(".qbtn .n"), function (el) { el.textContent = n; el.hidden = !n; });
    }
  };
  window.ThrQuote = Q;
  window.ThrSent = {
    get: function () { try { return JSON.parse(localStorage.getItem(SENT) || "[]"); } catch (e) { return []; } },
    add: function (r) { var a = window.ThrSent.get(); a.push(r); try { localStorage.setItem(SENT, JSON.stringify(a)); } catch (e) { } }
  };

  var page = (document.body.getAttribute("data-page") || "");

  /* ---------- shared helpers: used by the category pages, the configurator, the studio and the tech packs ---------- */
  /* the style that stands for a category: the first style of the category's own kind, else its first style */
  function lead(c) {
    var all = D.styles.filter(function (s) { return s.cat === c.id; });
    return all.filter(function (s) { return s.kind === c.kind; })[0] || all[0] || null;
  }
  function leadSvg(c, o) { var s = lead(c); return F.svg(s ? s.kind : c.kind, Object.assign({ fill: "#fff", sku: s ? s.sku : undefined }, o || {})); }
  function oneSize(c) { return !!c && c.sizes.length === 1; }
  function sizesText(c) { return c.sizes.length === 1 ? c.sizes[0] : c.sizes[0] + " to " + c.sizes[c.sizes.length - 1]; }
  function fabricNames(c) { return c.fabrics.map(function (id) { return D.fabrics[id].name; }); }

  /* Fabric rules that need more than the three fibre groups in data.js (cotton, blend, poly).
     DRAFT rules, our own first guesses: confirm them with the partner factories.
       - sublimation: polyester-based cloth only (not nylon, not acrylic, not blends)
       - knit sweaters and beanies (the knit-c, knit-w and acrylic fabrics): no screen print or sublimation, embroidery needs a note
       - nylon and quilted shells: screen print needs a nylon-compatible ink */
  var CHUNKY = { "knit-c": 1, "knit-w": 1, "acrylic": 1 };
  var R = {
    chunkyKnit: function (fab) { return !!CHUNKY[fab.id]; },
    polyester: function (fab) { return fab.fibre === "poly" && /polyester/i.test(fab.comp) && !/nylon|acrylic/i.test(fab.comp); },
    nylon: function (fab) { return /nylon/i.test(fab.comp) && !/elastane/i.test(fab.comp) || fab.id === "quilt"; },
    /* reason text when this decoration cannot be used on this fabric, else "" */
    blocked: function (fab, deco) {
      if (deco === "sublimation" && !R.polyester(fab)) return "Sublimation works on polyester fabrics only.";
      if (deco === "screen" && R.chunkyKnit(fab)) return "Screen print does not suit knit sweaters and beanies. Use embroidery.";
      return "";
    },
    /* knit, woven or accessory, from the fabric name and the product family */
    structure: function (fab, fam) {
      var n = fab.name || "";
      if (/jersey|fleece|terry|knit|piqu|rib\b/i.test(n)) return "knit";
      if (/canvas|packcloth|twill|poplin|oxford|linen|taffeta|melton|quilted/i.test(n)) return "woven";
      return /^(tee|hoodie|sweat|active|leggings|jogger|polo|sweater|cardigan|beanie)$/.test(fam) ? "knit" : "woven";
    }
  };

  /* ---------- colours: one place that turns a colour id (ours or a buyer's own Pantone) into text ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function colourInfo(id) {
    var c = D.colour(id);
    if (!c) return { id: id, name: String(id), hex: "#9AA0AA", pms: "", custom: false, noHex: true, sanmar: "" };
    var p = D.pmsLabel(c);
    return { id: c.id, name: c.name, hex: c.hex, pms: p, custom: !!c.custom, noHex: !!c.noHex, sanmar: c.sanmar || "", group: c.group };
  }
  /* "Navy, PMS 533 C" (plain text). A buyer's own colour without a name is just its code. */
  function colourText(id) { var i = colourInfo(id); return i.pms && i.pms !== i.name ? i.name + ", " + i.pms : i.name; }
  /* the same with the code in a muted span, for HTML */
  function colourHtml(id) { var i = colourInfo(id); return esc(i.name) + (i.pms && i.pms !== i.name ? '<span class="pms">, ' + esc(i.pms) + '</span>' : ""); }
  function colourList(ids) { return (ids || []).map(colourText).join("; "); }

  /* A buyer's own Pantone code: accepts "186 C", "186C", "PMS 186 C", "Pantone 19-4052 TCX", "PMS Cool Gray 7 C".
     Returns { ok, label, msg }. label is the tidy form we keep ("PMS 186 C"). Max 30 characters. */
  function pantone(raw) {
    var s = String(raw == null ? "" : raw).replace(/[®™]/g, "").replace(/\s+/g, " ").trim();
    if (!s) return { ok: false, msg: "Enter a Pantone code, like 186 C." };
    if (s.length > 30) return { ok: false, msg: "Use 30 characters or fewer." };
    if (!/^[A-Za-z0-9 .\-\/()]+$/.test(s)) return { ok: false, msg: "Use letters, numbers and spaces only, like 186 C or 19-4052 TCX." };
    var tcx = /\b(TCX|TPX|TN)\b/i.test(s) || /^pantone\b/i.test(s) && /\d\d-\d{4}/.test(s);
    var body = s.replace(/^(pantone|pms)\b\s*/i, "").replace(/^(pantone|pms)\b\s*/i, "").trim();
    body = body.replace(/(\d)([A-Za-z])/g, "$1 $2").replace(/\s+/g, " ").trim();
    if (!body) return { ok: false, msg: "Enter the number after PMS, like 186 C." };
    if (/\d{6,}/.test(body)) return { ok: false, msg: "That number is too long for a Pantone code. Try 186 C." };
    var hasDigit = /\d/.test(body), suffix = /(^|\s)(C|U|CP|UP|TCX|TPX|TN)$/i.test(body);
    if (!hasDigit && !(suffix && body.split(" ").length > 1)) return { ok: false, msg: "That does not look like a Pantone code. Try 186 C or 19-4052 TCX." };
    var words = body.split(" ").map(function (w) {
      if (/^(c|u|cp|up|tcx|tpx|tn|cv|xgc)$/i.test(w)) return w.toUpperCase();
      if (/\d/.test(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    });
    var label = (tcx ? "Pantone " : "PMS ") + words.join(" ");
    if (label.length > 30) return { ok: false, msg: "Use 30 characters or fewer." };
    return { ok: true, label: label };
  }

  /* ---------- artwork: fonts, shapes and the markup of one layer, shared by the studio, the quote and the tech pack ---------- */
  var FONTS = [
    { n: "Anton", w: 400, g: "Bold" }, { n: "Archivo Black", w: 400, g: "Bold" }, { n: "Bebas Neue", w: 400, g: "Bold" }, { n: "Bricolage Grotesque", w: 800, g: "Bold" }, { n: "Oswald", w: 600, g: "Bold" },
    { n: "Space Grotesk", w: 700, g: "Clean" }, { n: "Montserrat", w: 700, g: "Clean" },
    { n: "Bungee", w: 400, g: "Team" }, { n: "Righteous", w: 400, g: "Team" }, { n: "Alfa Slab One", w: 400, g: "Team" },
    { n: "Playfair Display", w: 800, g: "Classic" },
    { n: "Pacifico", w: 400, g: "Script" }, { n: "Caveat", w: 700, g: "Script" }, { n: "Lobster", w: 400, g: "Script" }, { n: "Dancing Script", w: 700, g: "Script" },
    { n: "Fredoka", w: 600, g: "Fun" }, { n: "Permanent Marker", w: 400, g: "Fun" }, { n: "Lilita One", w: 400, g: "Fun" }
  ];
  var FONTGROUPS = ["Bold", "Clean", "Team", "Classic", "Script", "Fun"];
  function fontOf(n) { for (var i = 0; i < FONTS.length; i++) if (FONTS[i].n === n) return FONTS[i]; return FONTS[0]; }
  function star(n, r1_, r2) { var d = ""; for (var i = 0; i < n * 2; i++) { var a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1_; d += (i ? "L" : "M") + (50 + Math.cos(a) * r).toFixed(1) + " " + (50 + Math.sin(a) * r).toFixed(1); } return d + "Z"; }
  var SHAPES = [
    { id: "circle", n: "Circle", d: "M50 6a44 44 0 1 0 .01 0Z" },
    { id: "square", n: "Square", d: "M10 10H90V90H10Z" },
    { id: "triangle", n: "Triangle", d: "M50 8L94 88H6Z" },
    { id: "diamond", n: "Diamond", d: "M50 4L96 50L50 96L4 50Z" },
    { id: "star", n: "Star", d: star(5, 46, 19) },
    { id: "burst", n: "Burst", d: star(12, 46, 34) },
    { id: "sparkle", n: "Sparkle", d: "M50 4C54 34 66 46 96 50C66 54 54 66 50 96C46 66 34 54 4 50C34 46 46 34 50 4Z" },
    { id: "heart", n: "Heart", d: "M50 90C12 62 6 34 24 21C37 13 48 21 50 30C52 21 63 13 76 21C94 34 88 62 50 90Z" },
    { id: "bolt", n: "Bolt", d: "M58 4L20 56H44L36 96L80 40H55Z" },
    { id: "ring", n: "Ring", d: "M50 6a44 44 0 1 0 .01 0ZM50 24a26 26 0 1 1 -.01 0Z" },
    { id: "arrow", n: "Arrow", d: "M6 38H58V14L94 50L58 86V62H6Z" },
    { id: "plus", n: "Plus", d: "M38 6H62V38H94V62H62V94H38V62H6V38H38Z" },
    { id: "crown", n: "Crown", d: "M8 80L14 28L34 52L50 18L66 52L86 28L92 80Z" },
    { id: "cloud", n: "Cloud", d: "M26 76C8 76 2 54 18 46C16 28 38 20 48 34C56 18 82 24 80 46C98 46 100 72 82 76Z" },
    { id: "moon", n: "Moon", d: "M72 8C42 10 22 32 26 60C30 84 56 98 82 88C56 84 44 62 50 42C54 28 62 16 72 8Z" },
    { id: "flame", n: "Flame", d: "M50 4C58 24 82 34 82 62C82 82 68 96 50 96C32 96 18 82 18 62C18 50 26 44 30 34C36 46 42 46 44 40C46 30 42 16 50 4Z" },
    { id: "leaf", n: "Leaf", d: "M8 92C8 40 40 8 92 8C92 60 60 92 8 92Z" },
    { id: "pill", n: "Pill", d: "M32 22H68A28 28 0 0 1 68 78H32A28 28 0 0 1 32 22Z" },
    { id: "speech", n: "Speech bubble", d: "M8 12H92V68H54L28 94V68H8Z" },
    { id: "hex", n: "Hexagon", d: "M50 4L91 27V73L50 96L9 73V27Z" },
    { id: "check", n: "Tick", d: "M10 54L22 42L40 60L78 18L90 30L40 84Z" },
    { id: "sun", n: "Half sun", d: "M6 72A44 44 0 0 1 94 72Z" }
  ];
  /* ---- simple original clip art, drawn here from circles, rectangles and polygons. Filled with the nonzero rule: holes are drawn in the opposite direction. ---- */
  function fx(n) { return Math.round(n * 10) / 10; }
  function Cc(x, y, r, hole) { return "M" + fx(x - r) + " " + y + "a" + r + " " + r + " 0 1 " + (hole ? 1 : 0) + " " + 2 * r + " 0a" + r + " " + r + " 0 1 " + (hole ? 1 : 0) + " " + -2 * r + " 0Z"; }
  function Ee(x, y, rx, ry) { return "M" + fx(x - rx) + " " + y + "a" + rx + " " + ry + " 0 1 0 " + 2 * rx + " 0a" + rx + " " + ry + " 0 1 0 " + -2 * rx + " 0Z"; }
  function Rr(x, y, w, h, hole) { return hole ? "M" + x + " " + y + "H" + (x + w) + "V" + (y + h) + "H" + x + "Z" : "M" + x + " " + y + "V" + (y + h) + "H" + (x + w) + "V" + y + "Z"; }
  function Pp(pts) { /* polygon, wound the same way as the circles above (counter-clockwise on screen) */
    var a = 0, n = pts.length / 2, i; for (i = 0; i < n; i++) { var j = (i + 1) % n; a += pts[2 * i] * pts[2 * j + 1] - pts[2 * j] * pts[2 * i + 1]; }
    var q = []; for (i = 0; i < n; i++) q.push([pts[2 * i], pts[2 * i + 1]]); if (a > 0) q.reverse();
    return "M" + q.map(function (v) { return fx(v[0]) + " " + fx(v[1]); }).join("L") + "Z";
  }
  function Bar(cx, cy, w, h, deg) { var r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), pts = []; [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].forEach(function (v) { pts.push(cx + v[0] * c - v[1] * s, cy + v[0] * s + v[1] * c); }); return Pp(pts); }
  function ring(x, y, r1, r2) { return Cc(x, y, r1) + Cc(x, y, r2, true); }
  function rays(cx, cy, r1, r2, n, w) { var s = ""; for (var i = 0; i < n; i++) s += Bar(cx + Math.cos(i * 2 * Math.PI / n) * (r1 + r2) / 2, cy + Math.sin(i * 2 * Math.PI / n) * (r1 + r2) / 2, r2 - r1, w, i * 360 / n); return s; }
  var LIBCATS = [["sports", "Sports"], ["animals", "Animals"], ["nature", "Nature"], ["food", "Food"], ["music", "Music"], ["work", "Work"], ["holidays", "Holidays"], ["transport", "Transport"]];
  var LIB = [
    { id: "l-ball", n: "Ball", c: "sports", d: ring(50, 50, 44, 38) + Pp([50, 32, 67, 44, 61, 64, 39, 64, 33, 44]) + Bar(50, 20, 4, 14, 0) + Bar(50, 82, 4, 14, 0) },
    { id: "l-hoop", n: "Basketball", c: "sports", d: ring(50, 50, 44, 38) + Bar(50, 50, 4, 76, 0) + Bar(50, 50, 76, 4, 0) },
    { id: "l-trophy", n: "Trophy", c: "sports", d: Pp([28, 8, 72, 8, 72, 30, 64, 50, 54, 58, 54, 74, 68, 74, 68, 82, 74, 82, 74, 92, 26, 92, 26, 82, 32, 82, 32, 74, 46, 74, 46, 58, 36, 50, 28, 30]) + ring(20, 26, 12, 7) + ring(80, 26, 12, 7) },
    { id: "l-dumbbell", n: "Dumbbell", c: "sports", d: Rr(6, 38, 12, 24) + Rr(18, 28, 12, 44) + Rr(30, 46, 40, 8) + Rr(70, 28, 12, 44) + Rr(82, 38, 12, 24) },
    { id: "l-medal", n: "Medal", c: "sports", d: Pp([30, 4, 44, 4, 52, 28, 42, 36]) + Pp([70, 4, 56, 4, 48, 28, 58, 36]) + ring(50, 62, 28, 18) + Cc(50, 62, 10) },
    { id: "l-flag", n: "Flag", c: "sports", d: Rr(20, 8, 8, 86) + Pp([28, 12, 84, 12, 72, 32, 84, 52, 28, 52]) },
    { id: "l-paw", n: "Paw", c: "animals", d: Ee(50, 68, 22, 18) + Ee(20, 46, 9, 13) + Ee(38, 26, 9, 13) + Ee(62, 26, 9, 13) + Ee(80, 46, 9, 13) },
    { id: "l-cat", n: "Cat", c: "animals", d: Cc(50, 58, 32) + Pp([20, 42, 20, 8, 44, 28]) + Pp([80, 42, 80, 8, 56, 28]) + Cc(38, 54, 5, true) + Cc(62, 54, 5, true) },
    { id: "l-fish", n: "Fish", c: "animals", d: Ee(42, 50, 34, 22) + Pp([70, 50, 96, 28, 96, 72]) + Cc(28, 44, 4, true) },
    { id: "l-bird", n: "Bird", c: "animals", d: Ee(46, 58, 30, 22) + Cc(72, 36, 14) + Pp([84, 32, 98, 38, 84, 44]) + Pp([20, 54, 2, 38, 6, 66]) + Cc(76, 33, 3, true) },
    { id: "l-bone", n: "Bone", c: "animals", d: Rr(26, 40, 48, 20) + Cc(24, 38, 11) + Cc(24, 62, 11) + Cc(76, 38, 11) + Cc(76, 62, 11) },
    { id: "l-bear", n: "Bear", c: "animals", d: Cc(50, 56, 30) + Cc(26, 26, 13) + Cc(74, 26, 13) + Cc(40, 52, 4, true) + Cc(60, 52, 4, true) + Ee(50, 66, 8, 6) },
    { id: "l-pine", n: "Pine tree", c: "nature", d: Pp([50, 4, 78, 40, 62, 40, 86, 76, 14, 76, 38, 40, 22, 40]) + Rr(44, 76, 12, 18) },
    { id: "l-mountain", n: "Mountains", c: "nature", d: Pp([2, 90, 32, 30, 50, 62, 64, 42, 98, 90]) },
    { id: "l-flower", n: "Flower", c: "nature", d: Cc(50, 24, 16) + Cc(76, 44, 16) + Cc(66, 74, 16) + Cc(34, 74, 16) + Cc(24, 44, 16) + Cc(50, 50, 14) },
    { id: "l-sun", n: "Sun", c: "nature", d: Cc(50, 50, 22) + rays(50, 50, 30, 46, 12, 8) },
    { id: "l-drop", n: "Water drop", c: "nature", d: "M50 6C68 32 82 48 82 64A32 32 0 0 1 18 64C18 48 32 32 50 6Z" },
    { id: "l-wave", n: "Wave", c: "nature", d: "M4 60C16 40 28 40 40 60S64 80 76 60S90 44 96 52V90H4Z" },
    { id: "l-pizza", n: "Pizza", c: "food", d: Pp([50, 94, 6, 24, 94, 24]) + Rr(4, 14, 92, 8) + Cc(40, 44, 6, true) + Cc(60, 44, 6, true) + Cc(50, 66, 5, true) },
    { id: "l-cup", n: "Coffee cup", c: "food", d: Pp([14, 36, 70, 36, 66, 84, 18, 84]) + ring(76, 54, 14, 8) + Rr(8, 88, 70, 6) + Bar(34, 20, 4, 14, 20) + Bar(50, 20, 4, 14, 20) },
    { id: "l-cone", n: "Ice cream", c: "food", d: Pp([28, 52, 72, 52, 50, 96]) + Cc(50, 36, 24) + Cc(50, 20, 10) },
    { id: "l-apple", n: "Apple", c: "food", d: Cc(36, 56, 28) + Cc(64, 56, 28) + Pp([50, 34, 60, 8, 70, 10, 60, 36]) },
    { id: "l-burger", n: "Burger", c: "food", d: Pp([10, 44, 90, 44, 88, 34, 70, 20, 30, 20, 12, 34]) + Rr(8, 50, 84, 8) + Rr(8, 62, 84, 8) + Pp([10, 74, 90, 74, 84, 90, 16, 90]) },
    { id: "l-note", n: "Music note", c: "music", d: Cc(32, 76, 14) + Rr(42, 14, 9, 62) + Pp([51, 14, 82, 30, 82, 48, 51, 34]) },
    { id: "l-notes", n: "Two notes", c: "music", d: Cc(28, 76, 12) + Cc(72, 68, 12) + Rr(36, 24, 8, 52) + Rr(80, 16, 8, 52) + Pp([36, 24, 88, 10, 88, 26, 36, 40]) },
    { id: "l-phones", n: "Headphones", c: "music", d: "M16 64V50a34 34 0 0 1 68 0V64h-8V50a26 26 0 0 0-52 0V64Z" + Rr(8, 64, 18, 26) + Rr(74, 64, 18, 26) },
    { id: "l-mic", n: "Microphone", c: "music", d: Rr(36, 6, 28, 48) + "M24 44a26 26 0 0 0 52 0h-8a18 18 0 0 1-36 0Z" + Rr(46, 70, 8, 14) + Rr(32, 84, 36, 8) },
    { id: "l-vinyl", n: "Record", c: "music", d: Cc(50, 50, 44) + Cc(50, 50, 18, true) + Cc(50, 50, 6) },
    { id: "l-case", n: "Briefcase", c: "work", d: Rr(6, 30, 88, 58) + Rr(34, 14, 32, 6) + Rr(34, 20, 6, 10) + Rr(60, 20, 6, 10) + Rr(14, 56, 72, 4, true) },
    { id: "l-gear", n: "Gear", c: "work", d: Cc(50, 50, 32) + rays(50, 50, 30, 46, 8, 14) + Cc(50, 50, 14, true) },
    { id: "l-hat", n: "Hard hat", c: "work", d: Pp([10, 68, 14, 46, 30, 32, 70, 32, 86, 46, 90, 68]) + Rr(4, 68, 92, 10) + Rr(44, 20, 12, 12) },
    { id: "l-pencil", n: "Pencil", c: "work", d: Pp([10, 90, 18, 64, 70, 12, 88, 30, 36, 82]) + Pp([76, 6, 94, 24, 86, 32, 68, 14]) },
    { id: "l-wrench", n: "Spanner", c: "work", d: Bar(50, 52, 14, 70, 45) + ring(28, 28, 20, 9) },
    { id: "l-gift", n: "Gift", c: "holidays", d: Rr(10, 38, 80, 52) + Rr(6, 28, 88, 14) + Rr(44, 28, 12, 62, true) + Cc(36, 18, 10) + Cc(64, 18, 10) },
    { id: "l-ghost", n: "Ghost", c: "holidays", d: "M16 92V46a34 34 0 0 1 68 0V92L70 80L58 92L46 80L32 92Z" + Cc(38, 44, 6, true) + Cc(62, 44, 6, true) },
    { id: "l-pumpkin", n: "Pumpkin", c: "holidays", d: Ee(30, 58, 20, 30) + Ee(70, 58, 20, 30) + Ee(50, 58, 20, 32) + Rr(46, 18, 8, 14) },
    { id: "l-flake", n: "Snowflake", c: "holidays", d: Bar(50, 50, 8, 92, 0) + Bar(50, 50, 8, 92, 60) + Bar(50, 50, 8, 92, 120) + Cc(50, 50, 8) },
    { id: "l-tree", n: "Christmas tree", c: "holidays", d: Pp([50, 6, 72, 36, 62, 36, 82, 64, 66, 64, 90, 88, 10, 88, 34, 64, 18, 64, 38, 36, 28, 36]) + Rr(44, 88, 12, 8) },
    { id: "l-bell", n: "Bell", c: "holidays", d: "M50 8C30 8 24 28 24 48C24 64 14 70 10 78H90C86 70 76 64 76 48C76 28 70 8 50 8Z" + Cc(50, 88, 8) },
    { id: "l-car", n: "Car", c: "transport", d: Pp([6, 66, 6, 52, 18, 48, 30, 28, 68, 28, 82, 48, 94, 52, 94, 66]) + Cc(28, 68, 11) + Cc(72, 68, 11) },
    { id: "l-plane", n: "Plane", c: "transport", d: Pp([50, 4, 58, 36, 96, 58, 96, 66, 58, 56, 56, 84, 70, 92, 70, 96, 50, 90, 30, 96, 30, 92, 44, 84, 42, 56, 4, 66, 4, 58, 42, 36]) },
    { id: "l-rocket", n: "Rocket", c: "transport", d: Ee(50, 44, 16, 38) + Pp([36, 56, 16, 82, 36, 76]) + Pp([64, 56, 84, 82, 64, 76]) + Pp([42, 82, 50, 98, 58, 82]) + Cc(50, 36, 6, true) },
    { id: "l-bike", n: "Bicycle", c: "transport", d: ring(24, 66, 20, 15) + ring(76, 66, 20, 15) + Bar(50, 52, 4, 54, 72) + Bar(60, 54, 4, 40, -62) + Bar(52, 36, 22, 4, 0) + Bar(72, 38, 4, 30, 18) },
    { id: "l-ship", n: "Ship", c: "transport", d: Pp([6, 62, 94, 62, 80, 86, 20, 86]) + Rr(34, 40, 32, 20) + Rr(44, 24, 12, 14) },
    { id: "l-bus", n: "Bus", c: "transport", d: Rr(8, 18, 84, 50) + Rr(14, 26, 18, 16, true) + Rr(41, 26, 18, 16, true) + Rr(68, 26, 18, 16, true) + Cc(28, 76, 9) + Cc(72, 76, 9) }
  ];
  LIB.forEach(function (l) { l.nz = true; });
  function shapeOf(id) { for (var i = 0; i < SHAPES.length; i++) if (SHAPES[i].id === id) return SHAPES[i]; for (var k = 0; k < LIB.length; k++) if (LIB[k].id === id) return LIB[k]; return SHAPES[0]; }
  var measG = null;
  function mg() {
    if (measG && measG.isConnected) return measG;
    var NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg");
    s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
    measG = document.createElementNS(NS, "g"); s.appendChild(measG); document.body.appendChild(s); return measG;
  }
  function content(it, imgs) {
    var stroke = it.stroke ? ' stroke="' + it.stroke + '" stroke-width="' + (it.sw || 0) + '" paint-order="stroke" stroke-linejoin="round"' : "";
    if (it.type === "text") {
      var f = fontOf(it.font), lines = String(it.text || " ").split("\n"), t = "", sp = it.sp ? ' letter-spacing="' + it.sp + '"' : "", arc = +it.arc || 0;
      var fam = ' font-family="\'' + f.n + '\', sans-serif" font-weight="' + f.w + '" font-size="40" fill="' + it.fill + '"' + sp + stroke;
      if (Math.abs(arc) >= 2) {
        /* curved text: the first line follows an arc; 100 is a tight curve, small numbers are gentle */
        var R = Math.round(6000 / Math.abs(arc)), pid = "ap-" + it.id + "-" + arc, d = arc > 0 ? "M" + -R + " " + R + "A" + R + " " + R + " 0 0 1 " + R + " " + R : "M" + -R + " " + -R + "A" + R + " " + R + " 0 0 0 " + R + " " + -R;
        return '<defs><path id="' + pid + '" d="' + d + '"/></defs><text' + fam + ' text-anchor="middle"><textPath href="#' + pid + '" startOffset="50%">' + esc(lines.join(" ")) + "</textPath></text>";
      }
      lines.forEach(function (ln, i) { t += '<tspan x="0" dy="' + (i ? "1.05em" : "0") + '">' + esc(ln || " ") + "</tspan>"; });
      return "<text" + fam + ' text-anchor="middle">' + t + "</text>";
    }
    if (it.type === "shape") return '<g transform="translate(-50 -50)"><path d="' + shapeOf(it.shape).d + '" fill="' + it.fill + '" fill-rule="' + (shapeOf(it.shape).nz ? "nonzero" : "evenodd") + '"' + stroke + "/></g>";
    var im = (imgs && imgs[it.ref]) || null, asp = im ? im.asp : 1, w = 100, h = 100 * asp;
    if (!im || !im.src) return '<rect x="-50" y="' + (-h / 2) + '" width="100" height="' + h + '" fill="#9AA0AA" fill-opacity=".35" stroke="#9AA0AA" stroke-dasharray="6 4"/>';
    /* "knock out white": a colour filter that makes near-white pixels transparent, so the print has no white box */
    var ko = it.ko ? '<defs><filter id="thr-ko" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -2.2 -2.2 -2.2 0 6.3"/></filter></defs>' : "";
    return ko + '<image href="' + im.src + '" x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"' + (it.ko ? ' filter="url(#thr-ko)"' : "") + '/>';
  }
  function measure(it, imgs) {
    if (it._bb) return it._bb;
    var g = mg(); g.innerHTML = content(it, imgs);
    var b; try { b = g.getBBox(); } catch (e) { b = { x: -50, y: -20, width: 100, height: 40 }; }
    if (!b.width || !b.height) b = { x: -50, y: -20, width: 100, height: 40 };
    g.innerHTML = "";
    it._bb = { w: b.width, h: b.height, ox: -(b.x + b.width / 2), oy: -(b.y + b.height / 2) };
    return it._bb;
  }
  function corners(it, imgs) {
    var b = measure(it, imgs), w = b.w * it.sc / 2, h = b.h * it.sc / 2, a = it.rot * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
    return [[-w, -h], [w, -h], [w, h], [-w, h]].map(function (p) { return [it.x + p[0] * co - p[1] * si, it.y + p[0] * si + p[1] * co]; });
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function itemMarkup(it, imgs, extraCls) {
    var b = measure(it, imgs), w = b.w * it.sc, h = b.h * it.sc;
    return '<g class="it' + (extraCls ? " " + extraCls : "") + '" data-id="' + it.id + '" transform="translate(' + r1(it.x) + " " + r1(it.y) + ") rotate(" + r1(it.rot) + ')">' +
      '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" fill="rgba(255,255,255,0.001)"/>' +
      '<g transform="scale(' + (it.flip ? -it.sc : it.sc) + " " + it.sc + ')"><g transform="translate(' + b.ox + " " + b.oy + ')">' + content(it, imgs) + "</g></g></g>";
  }
  function viewOf(kind, sku, vid) { var v = F.views(kind, sku); for (var i = 0; i < v.length; i++) if (v[i].id === vid) return v[i]; return v[0]; }
  function flatG(kind, sku, vid, fill) { return '<g class="flat' + (F.lum(fill) < .36 ? " flat--dark" : "") + '">' + F.inner(kind, { view: vid, sku: sku, fill: fill }) + "</g>"; }
  /* a whole view as a standalone svg: the garment, then the layers inside its print area */
  function viewSvg(kind, sku, vid, fill, items, imgs, o) {
    o = o || {}; var v = viewOf(kind, sku, vid), a = v.area;
    var s = '<svg class="studio-prev" xmlns="http://www.w3.org/2000/svg" viewBox="' + v.vb + '" style="--fill:' + fill + '" role="img" aria-label="' + esc(o.label || v.name) + '">' + flatG(kind, sku, vid, fill) +
      '<g class="areaG" transform="translate(' + a.cx + " " + a.cy + ") rotate(" + a.rot + ')">';
    if (o.area) s += '<rect class="pa" x="' + (-a.w / 2) + '" y="' + (-a.h / 2) + '" width="' + a.w + '" height="' + a.h + '" rx="3"/>';
    (items || []).forEach(function (it) { s += itemMarkup(it, imgs); });
    return s + "</g></svg>";
  }
  /* every garment colour is its own "colourway design": design.cw = { colourId: { items: {view: [layers]}, from: colourId } }.
     Older drafts have one design (design.items) for all colours. groupsOf returns one entry per colour (or one entry for all). */
  function sig(items) { var out = {}; Object.keys(items || {}).forEach(function (v) { if ((items[v] || []).length) out[v] = items[v]; }); return JSON.stringify(out, function (k, v) { return k === "id" || k.charAt(0) === "_" ? undefined : v; }); }
  function groupsOf(design, colours) {
    if (design && design.cw) {
      var ids = colours && colours.length ? colours : Object.keys(design.cw);
      return ids.map(function (c) { var e = design.cw[c] || {}; return { id: c, colours: [c], items: e.items || {}, from: e.from || "" }; });
    }
    return [{ id: "g1", colours: colours || [], items: (design && design.items) || {}, from: "" }];
  }
  function viewItems(design, vid) { var out = []; groupsOf(design).forEach(function (g) { out = out.concat(g.items[vid] || []); }); return out; }
  function previews(kind, sku, fill, design) {
    var out = []; if (!design) return out;
    F.views(kind, sku).forEach(function (v) { var l = viewItems(design, v.id); if (l.length) out.push({ id: v.id, name: v.name, count: l.length, svg: viewSvg(kind, sku, v.id, fill, l, design.imgs) }); });
    return out;
  }
  function layerName(it, imgs) {
    if (it.type === "text") return "Text: " + String(it.text || "").split("\n")[0].slice(0, 24);
    if (it.type === "shape") return shapeOf(it.shape).n;
    return "Picture: " + String(it.name || (imgs && imgs[it.ref] && imgs[it.ref].name) || "artwork").slice(0, 24);
  }
  /* counts for summaries: layers in the studio, by view, and the picture names */
  function stats(design) {
    var r = { layers: 0, byView: {}, pictures: [], text: 0, shapes: 0, colourways: 0 }, seen = {};
    if (!design) return r;
    groupsOf(design).forEach(function (g) {
      var s = sig(g.items); if (s === "{}") return; r.colourways += g.colours.length || 1; if (seen[s]) return; seen[s] = 1;
      Object.keys(g.items).forEach(function (vid) {
        (g.items[vid] || []).forEach(function (it) { r.layers++; r.byView[vid] = (r.byView[vid] || 0) + 1; if (it.type === "text") r.text++; else if (it.type === "shape") r.shapes++; else r.pictures.push(it.name || "artwork"); });
      });
    });
    return r;
  }
  /* the colour of an ink or thread: a buyer's own Pantone (ref) or the palette colour with this hex, with its PMS code where one is known */
  function inkInfo(hex, ref) {
    if (ref && D.isCustomColour(ref)) { var i = colourInfo(ref); return { name: i.noHex || i.name === i.pms ? i.pms : i.name, pms: i.pms, hex: i.hex, noHex: i.noHex, custom: true, key: "ref:" + ref }; }
    var h = String(hex || "").toLowerCase(), k = D.colours.filter(function (x) { return x.hex.toLowerCase() === h; })[0];
    if (k) { var j = colourInfo(k.id); return { name: j.name, pms: j.pms, hex: j.hex, noHex: false, custom: false, key: "hex:" + h }; }
    return { name: String(hex || "").toUpperCase(), pms: "", hex: hex, noHex: false, custom: false, key: "hex:" + h };
  }
  /* the colours of text and shape layers, by view: { viewId: { inks: [inkInfo], pics: n } } */
  function inkLists(items) {
    var out = {};
    Object.keys(items || {}).forEach(function (v) {
      var map = {}, keys = [], pics = 0;
      (items[v] || []).forEach(function (it) {
        if (it.type === "img") { pics++; return; }
        [["fill", "fillRef"], ["stroke", "strokeRef"]].forEach(function (p) { if (!it[p[0]]) return; var i = inkInfo(it[p[0]], it[p[1]]); if (!map[i.key]) { map[i.key] = i; keys.push(i.key); } });
      });
      if (keys.length || pics) out[v] = { inks: keys.map(function (k) { return map[k]; }), pics: pics };
    });
    return out;
  }
  window.ThrArt = { inkLists: inkLists, inkInfo: inkInfo, FONTS: FONTS, FONTGROUPS: FONTGROUPS, LIB: LIB, LIBCATS: LIBCATS, groupsOf: groupsOf, viewItems: viewItems, sig: sig, SHAPES: SHAPES, fontOf: fontOf, shapeOf: shapeOf, content: content, measure: measure, corners: corners, itemMarkup: itemMarkup, flatG: flatG, viewOf: viewOf, viewSvg: viewSvg, previews: previews, layerName: layerName, stats: stats, r1: r1,
    fontsHref: function (items) {
      var used = {}, lists = []; if (items && items.cw) Object.keys(items.cw).forEach(function (c) { lists.push(items.cw[c].items); }); else lists.push(items && items.items ? items.items : items);
      lists.forEach(function (items) { Object.keys(items || {}).forEach(function (v) { (items[v] || []).forEach(function (it) { if (it.type === "text") used[fontOf(it.font).n] = fontOf(it.font).w; }); }); });
      var fam = Object.keys(used).map(function (n) { return "family=" + n.replace(/ /g, "+") + ":wght@" + used[n]; });
      return fam.length ? "https://fonts.googleapis.com/css2?" + fam.join("&") + "&display=swap" : "";
    } };

  /* ---------- the buyer's current selection (the "draft"), one record per style, kept in this browser ----------
     st is the configurator state (config.js create()), design is the studio artwork { items, imgs, view }.
     The order page, the studio, the quote and the tech pack all read this one record. */
  var DKEY = "thr.draft";
  function dAll() { try { return JSON.parse(localStorage.getItem(DKEY) || "{}") || {}; } catch (e) { return {}; } }
  function dWrite(all) {
    for (var n = 0; n < 12; n++) {
      try { localStorage.setItem(DKEY, JSON.stringify(all)); return true; } catch (e) {
        /* out of room: drop the picture data of the oldest other record, then the oldest record */
        var ks = Object.keys(all).sort(function (a, b) { return String(all[a].t).localeCompare(String(all[b].t)); });
        if (!ks.length) return false;
        var k = ks[0], rec = all[k];
        if (rec.design && rec.design.imgs && Object.keys(rec.design.imgs).length) { rec.design.imgs = {}; rec.design.dropped = true; } else delete all[k];
      }
    }
    return false;
  }
  var Draft = {
    get: function (sku) { var r = dAll()[sku]; return r || null; },
    setState: function (sku, st) {
      var all = dAll(), rec = all[sku] || {};
      rec.st = JSON.parse(JSON.stringify(st)); rec.t = new Date().toISOString(); all[sku] = rec; return dWrite(all);
    },
    setDesign: function (sku, design) {
      var all = dAll(), rec = all[sku] || {};
      rec.design = JSON.parse(JSON.stringify(design, function (k, v) { return k.charAt(0) === "_" ? undefined : v; })); rec.t = new Date().toISOString(); all[sku] = rec; return dWrite(all);
    },
    clear: function (sku) { var all = dAll(); delete all[sku]; dWrite(all); },
    stats: function (sku) { var r = Draft.get(sku); return stats(r && r.design); }
  };
  window.ThrDraft = Draft;

  /* add a quote line; if the browser is out of room, keep the layout but drop the picture data and say so */
  Q.addSafe = function (line) {
    var r = Q.add(line);
    if (r.saved !== false) return { line: r, saved: true, stripped: false };
    if (line.design) {
      line.design.stripped = true; delete line.design.imgs;
      (line.design.previews || []).forEach(function (p) { p.svg = p.svg.replace(/<image [^>]*\/>/g, '<rect x="-50" y="-50" width="100" height="100" fill="#ccc"/>'); });
      var r2 = Q.add(line); return { line: r2, saved: r2.saved !== false, stripped: true };
    }
    return { line: r, saved: false, stripped: false };
  };

  /* a sku is a ready style, or "THR-CUSTOM-<CAT>" for your own style (drawn with the lead style of its category) */
  function resolve(sku) {
    var s = D.style(sku); if (s) return { style: s, cat: D.cat(s.cat), custom: false, draw: s };
    var m = /^THR-CUSTOM-(.+)$/i.exec(sku || "");
    if (m) { var c = D.cat(m[1].toLowerCase()); if (c) return { style: null, cat: c, custom: true, draw: lead(c) }; }
    return null;
  }

  function header() {
    var tiles = D.categories.map(function (c) {
      return '<a href="category.html?cat=' + c.id + '" style="--dye:' + c.dye + '">' + (D.glyph ? D.glyph(c.id, "mega__glyph") : leadSvg(c)) + '<span><b>' + c.name + '</b><small>' + D.styles.filter(function (s) { return s.cat === c.id; }).length + ' ready styles</small></span></a>';
    }).join("") + (D.extraCategories || []).map(function (c) {
      return '<a href="category.html?cat=' + c.id + '" style="--dye:' + c.dye + '">' + (D.glyph ? D.glyph(c.glyph || c.id, "mega__glyph") : "") + '<span><b>' + c.name + '</b><small>Style previews</small></span></a>';
    }).join("");
    var extras = D.extraCategories || [], nCat = D.categories.length + extras.length;
    return '<div class="testbar">Preview in test mode: nothing is sent or stored on a server. Items marked as placeholders are confirmed before launch.</div>' +
      '<header class="hdr" id="hdr"><div class="wrap"><div class="hdr__in">' +
      '<a class="logo" href="index.html" aria-label="Threadora home">threadora<i>.</i></a>' +
      '<nav class="nav" aria-label="Main">' +
      '<div class="drop"><button type="button" aria-haspopup="true" aria-expanded="false">Products</button><div class="mega">' + tiles +
      '<a class="mega__studio" href="studio.html"><span style="width:54px;display:grid;place-items:center"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></span><span><b>Design studio</b><small>Place your artwork on any style and see it before you order</small></span>' + arrow.replace("<svg", '<svg width="22" height="22"') + '</a></div></div>' +
      '<a href="studio.html"' + (page === "studio" ? ' aria-current="page"' : '') + '>Design studio</a>' +
      '<a href="design.html"' + (page === "design" ? ' aria-current="page"' : '') + '>Your own style</a>' +
      '<a href="fabrics.html"' + (/^(fabrics|zippers|buttons|drawcords|labels)$/.test(page) ? ' aria-current="page"' : '') + '>Materials</a>' +
      '<a href="index.html#how">How it works</a>' +
      '</nav>' +
      '<div class="hdr__r"><a class="btn btn--ghost btn--sm" href="category.html?cat=tees">Browse styles</a>' +
      '<a class="btn btn--sm btn--ink qbtn" href="quote.html">Your quote <span class="n" hidden>0</span></a>' +
      '<button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu">' + menuIco + '</button></div>' +
      '</div></div></header>' +
      '<div class="menu on-ink" id="menu" aria-label="Menu" role="dialog" aria-modal="true"><div class="wrap"><div class="menu__top"><a class="logo" href="index.html" style="color:#fff">threadora<i>.</i></a><button class="menu__x" type="button" aria-label="Close menu">' + closeIco + '</button></div>' +
      '<ul>' + D.categories.concat(extras).map(function (c, i) { return '<li><a href="category.html?cat=' + c.id + '" style="--c:' + c.dye + ';--i:' + i + '"><i></i>' + c.name + '</a></li>'; }).join("") +
      '<li><a href="studio.html" style="--c:#FF6B63;--i:' + nCat + '"><i></i>Design studio</a></li><li><a href="design.html" style="--c:#FF6B63;--i:' + (nCat + 1) + '"><i></i>Your own style</a></li><li><a href="techpack-service.html" style="--c:#FF6B63;--i:' + (nCat + 2) + '"><i></i>Tech pack service</a></li><li><a href="fabrics.html" style="--c:#8F97A6;--i:' + (nCat + 3) + '"><i></i>Fabrics and leather</a></li><li><a href="zippers.html" style="--c:#8F97A6;--i:' + (nCat + 4) + '"><i></i>Zippers, buttons and labels</a></li><li><a href="quote.html" style="--c:#fff;--i:' + (nCat + 5) + '"><i></i>Your quote</a></li></ul>' +
      '<p class="menu__foot">Minimum order 100 pcs. Samples first. Prices shown as you order, confirmed in your written quote.</p></div></div>';
  }

  function footer() {
    var links = D.categories.concat(D.extraCategories || []).map(function (c) { return '<li><a href="category.html?cat=' + c.id + '">' + c.name + '</a></li>'; }).join("");
    var cols = D.categories.map(function (c) { return c.dye; });
    var big = "threadora".split("").map(function (ch, i) { return '<span style="--c:' + cols[i % cols.length] + '">' + ch + '</span>'; }).join("");
    return '<footer class="ftr on-ink"><div class="wrap"><div class="ftr__big" aria-hidden="true">' + big + '</div><div class="ftr__grid">' +
      '<div><a class="logo" href="index.html" style="color:#fff">threadora<i>.</i></a><p style="margin-top:14px;max-width:36ch">Pakistan\'s apparel manufacturing network. Made with partner factories in Lahore, Faisalabad and Multan, checked by us before it ships.</p></div>' +
      '<div><h4>Products</h4><ul class="ftr__two">' + links + '</ul></div>' +
      '<div><h4>Make it yours</h4><ul><li><a href="studio.html">Design studio</a></li><li><a href="design.html">Your own style</a></li><li><a href="techpack-service.html">Tech pack service</a></li><li><a href="fabrics.html">Fabrics and leather</a></li><li><a href="zippers.html">Zippers</a></li><li><a href="buttons.html">Buttons and snaps</a></li><li><a href="drawcords.html">Drawcords</a></li><li><a href="labels.html">Labels and tags</a></li><li><a href="techpacks.html">Sample tech packs</a></li><li><a href="quote.html">Your quote</a></li><li><a href="index.html#how">How it works</a></li></ul></div>' +
      '<div><h4>Good to know</h4><ul><li>Minimum order: ' + D.rules.moq + ' pcs</li><li>Samples before bulk</li><li>Prices shown as you order, confirmed in your written quote</li></ul></div>' +
      '</div><div class="ftr__base"><span>© Threadora. Preview prototype.</span><span>Company details are added before launch.</span></div></div></footer>';
  }

  var h = document.getElementById("site-header"), f = document.getElementById("site-footer");
  if (h) h.outerHTML = header();
  if (f) f.outerHTML = footer();
  Q.badge();
  /* the tech pack service price and time, one source (data.js), used by any element marked data-tp="price" or data-tp="hours" */
  (function () {
    var TS = D.techpackService; if (!TS) return;
    var t = { price: (TS.currency === "USD" ? "$" : TS.currency + " ") + TS.price, hours: TS.hours };
    [].forEach.call(document.querySelectorAll("[data-tp]"), function (e) { var v = t[e.getAttribute("data-tp")]; if (v) e.textContent = v; });
  })();

  var hdr = document.getElementById("hdr");
  if (hdr) {
    var drop = hdr.querySelector(".drop"), dd = drop.querySelector("button");
    dd.addEventListener("click", function () { var o = drop.classList.toggle("open"); dd.setAttribute("aria-expanded", o); });
    document.addEventListener("click", function (e) { if (!drop.contains(e.target)) { drop.classList.remove("open"); dd.setAttribute("aria-expanded", "false"); } });
    var menu = document.getElementById("menu"), mb = hdr.querySelector(".menu-btn"), mx = menu.querySelector(".menu__x");
    function setMenu(o) {
      menu.classList.toggle("open", o); mb.setAttribute("aria-expanded", o);
      document.documentElement.style.overflow = o ? "hidden" : "";
      if (window.Motion && window.Motion.lenis) o ? window.Motion.lenis.stop() : window.Motion.lenis.start();
      (o ? mx : mb).focus({ preventScroll: true });
    }
    mb.addEventListener("click", function () { setMenu(true); });
    mx.addEventListener("click", function () { setMenu(false); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (menu.classList.contains("open")) setMenu(false); drop.classList.remove("open"); dd.setAttribute("aria-expanded", "false"); }
    });
  }

  /* reference photo when we have one, otherwise our own garment drawing */
  function photo(s) { if (s.photo) return s.photo; var P = window.THR_PHOTOS; return P && P.map[s.sku] ? P.base + P.map[s.sku] : ""; }
  function photoNote(s) { return s.photoNote || "Reference photo"; }
  function art(s) {
    var p = photo(s);
    if (!p) return F.svg(s.kind, { fill: "#fff", label: s.name, sku: s.sku });
    return '<img class="card__photo" loading="lazy" referrerpolicy="no-referrer" alt="' + s.name + '" src="' + p + '"><span class="card__ref">' + photoNote(s) + '</span>';
  }

  /* "From $X per piece at 1,000 and more": the lowest tier of the placeholder rate table, blanks, one colour */
  function fromLine(s) {
    var P = D.pricing; if (!P || !P.enabled) return "";
    var tiers = P.rates.tiers, top = tiers[tiers.length - 1].min, v = P.stylePrice(s, top); if (v == null) return "";
    return '<p class="pfrom">From <b>' + P.fmt(v) + '</b> per piece at ' + top.toLocaleString("en-US") + '+ ' + priceTag() + '</p>';
  }
  /* one style card, used by the category page and the home page */
  function styleCard(s, o) {
    o = o || {};
    var c = D.cat(s.cat), fab = D.fabrics[s.fabric];
    var dots = s.colours.map(function (id) { return '<i style="background:' + D.colour(id).hex + '" title="' + esc(colourText(id)) + '"></i>'; }).join("");
    return '<a class="card" style="--dye:' + c.dye + '" href="product.html?sku=' + s.sku + '"><div class="card__art">' + (o.rank ? '<span class="rank" aria-label="Sample rank ' + o.rank + '">' + o.rank + '</span>' : "") + art(s) + '</div>' +
      '<div class="card__body"><span class="tag tag--dye">Sample or bulk</span><h3>' + s.name + '</h3><p>' + s.desc + '</p>' +
      '<div class="card__meta"><span>' + fab.name + ', ' + s.gsm + ' GSM</span><span class="dots" aria-label="Colours">' + dots + '</span></div>' + (o.price ? fromLine(s) : "") + '</div></a>';
  }

  /* ---------- price box: one small component used by the order page, the studio, the cart and the gate ----------
     res is THR.pricing.price(line). Shows a "Placeholder price" tag until THR.pricing.placeholder is false. */
  function priceTag() { var P = D.pricing; return P && P.enabled && P.placeholder ? '<span class="tag tag--warn pbox__tag">Placeholder price</span>' : ""; }
  function priceBox(res, o) {
    o = o || {}; var P = D.pricing; if (!P || !P.enabled || !res) return "";
    var f = P.fmt, h = '<div class="pbox' + (o.compact ? " pbox--c" : "") + '" data-pbox>';
    if (res.blocked) {
      h += '<div class="pbox__top">' + priceTag() + '</div><p class="pbox__why" role="status">' + esc(res.reason) + '</p><p class="pbox__sub">The price shows as soon as the order is valid.</p>';
    } else {
      h += '<div class="pbox__top">' + priceTag() + '<span class="pbox__tier mono">' + esc(res.tierLabel) + '</span></div>' +
        '<div class="pbox__main"><div><span class="pbox__big">' + f(res.perPiece) + '</span><span class="pbox__per"> per piece</span></div><div class="pbox__sum"><span>Order total</span><b>' + f(res.total) + '</b></div></div>';
      if (res.setup > 0) h += '<p class="pbox__sub">Includes ' + f(res.setup) + ' of one-off set-up fees.</p>';
      if (res.hint) h += '<p class="pbox__hint">Order ' + res.hint.qty.toLocaleString("en-US") + ' to drop to ' + f(res.hint.perPiece) + ' per piece.</p>';
      h += '<details class="pbox__det"><summary>Price breakdown</summary><ul class="pbox__lines">' + res.lines.map(function (l) {
        return '<li><span>' + esc(l.label) + '<small>' + (l.qty !== 1 ? Math.round(l.qty * 100) / 100 + " x " + f(l.unit) : "") + (l.note ? (l.qty !== 1 ? ". " : "") + esc(l.note) : "") + '</small></span><b>' + f(l.total) + '</b></li>';
      }).join("") + '</ul><p class="pbox__sub">Lead time: ' + esc(res.leadTime) + '.</p></details>';
      (res.warnings || []).forEach(function (w) { h += '<p class="pbox__sub">' + esc(w) + '</p>'; });
      if (o.ship !== false) {
        var names = P.regions().concat(["Other"]), cur = res.region || P.destination();
        h += '<div class="pbox__ship"><label class="pbox__lab" for="' + (o.id || "dest") + '">Estimate shipping to</label><select class="input pbox__sel" data-dest id="' + (o.id || "dest") + '">' + names.map(function (n) { return '<option' + (n === cur ? " selected" : "") + '>' + n + '</option>'; }).join("") + '</select>' +
          (res.shipping == null ? '<p class="pbox__sub">' + esc(P.rates.otherRegionText) + '</p>' :
            '<dl class="pbox__est"><dt>Shipping</dt><dd>' + f(res.shipping) + '</dd><dt>Duties and taxes</dt><dd>' + f(res.duties) + '</dd><dt>With estimates</dt><dd>' + f(res.grandTotal) + '</dd></dl><p class="pbox__sub">' + esc(P.estimateText) + '.</p>') + '</div>';
      }
    }
    return h + '<p class="pbox__banner">' + esc(P.banner) + '</p></div>';
  }
  /* the destination select lives inside price boxes: save it, then tell the page to draw again */
  document.addEventListener("change", function (e) {
    var t = e.target; if (!t || !t.matches || !t.matches("select[data-dest]") || !D.pricing) return;
    D.pricing.setDestination(t.value); window.dispatchEvent(new Event("thr:dest"));
  });

  window.ThrUI = { priceBox: priceBox, priceTag: priceTag, arrow: arrow, styleCard: styleCard, photo: photo, photoNote: photoNote, lead: lead, leadSvg: leadSvg, oneSize: oneSize, sizesText: sizesText, fabricNames: fabricNames, rules: R, esc: esc,
    colourInfo: colourInfo, colourText: colourText, colourHtml: colourHtml, colourList: colourList, pantone: pantone, resolve: resolve, param: function (k) { return new URLSearchParams(location.search).get(k); } };
})();
