/* Home page: "Quality" section. Five scenes (fabric, cutting, sewing, inspection, packing) in one panel with a row of tabs.
   Every drawing is our own, built from the shared parts in illus.js (solid shapes and solid lines). A number q runs from 0 to 1 while a scene draws itself; each element in a scene has
   data-a / data-b (the part of q in which it draws or fades in) and data-k (d = draw the line, f = fade in, w = wipe a clip,
   m = move). The steps run through once when the panel scrolls into view, then the reader picks. With "reduce motion" every
   scene shows finished and nothing moves by itself.
   The wording is preview wording: the checks and standards are confirmed with each partner factory before launch. */
(function () {
  var host = document.getElementById("q-scene"); if (!host) return;
  var RED = "#E5322D", INK = "#C9CDD6", MUT = "#8F97A6", F1 = "#1B1F27", F2 = "#2A2F3B", BG = "#14171D", WH = "#F3F4F6";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* ---------- element builders ---------- */
  function attrs(o) { var s = ""; for (var k in o) if (o.hasOwnProperty(k)) s += " " + k + '="' + o[k] + '"'; return s; }
  function D(tag, o, a, b) { o = o || {}; o["data-k"] = "d"; o["data-a"] = a; o["data-b"] = b; o.pathLength = 1; o["stroke-dasharray"] = 1; o["stroke-dashoffset"] = 1; o.fill = o.fill || "none"; return "<" + tag + attrs(o) + "/>"; }
  function Fd(inner, a, b) { return '<g data-k="f" data-a="' + a + '" data-b="' + b + '" opacity="0">' + inner + "</g>"; }
  /* a filled shape: the fill fades in, the outline draws */
  function S(tag, o, fill, a, b, stroke, sw) {
    var o1 = {}, o2 = {}, k; for (k in o) { o1[k] = o[k]; o2[k] = o[k]; }
    o1.fill = fill; o1.stroke = "none"; o2.stroke = stroke || INK; if (sw) o2["stroke-width"] = sw;
    return Fd("<" + tag + attrs(o1) + "/>", a + (b - a) * .35, b) + D(tag, o2, a, b);
  }
  function T(x, y, txt, a, b, anchor) { return Fd('<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle") + '" font-family="IBM Plex Mono, monospace" font-size="11" fill="' + MUT + '" stroke="none">' + txt + "</text>", a, b); }
  function card() { return '<rect x="14" y="14" width="452" height="332" rx="20" fill="' + BG + '" stroke="#262B34" stroke-width="1.5"/>'; }
  function svg(inner) { return '<svg viewBox="0 0 480 360" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + card() + inner + "</svg>"; }

  var A = window.ThrArt, AP = A.P, GOLD2 = AP.gold2, WAL = AP.wal, i;

  /* ---------- scene 1: the fabric ---------- */
  var SHEET = "M118 90C200 74 300 114 418 94L418 248C300 268 200 228 118 252Z";
  var tex = "", weave = "";
  for (i = 0; i < 14; i++) tex += "M110 " + (80 + i * 14) + "H424";
  for (i = 0; i < 22; i++) tex += "M" + (124 + i * 14) + " 70V272";
  for (i = 0; i < 7; i++) weave += '<path d="M276 ' + (128 + i * 15) + 'H392" stroke="' + AP.cream + '" stroke-width="7"/>';
  for (i = 0; i < 7; i++) weave += '<path d="M' + (289 + i * 15) + ' 114V226" stroke="' + AP.rib + '" stroke-width="7"/>';
  var s1 = svg(
    Fd(A.glow(250, 172, 215, 150), 0, .2) +
    Fd('<path d="' + SHEET + '" fill="url(#ta-cream)" stroke="none"/><path d="M118 176C200 160 300 200 418 180L418 248C300 268 200 228 118 252Z" fill="#000" opacity=".05" stroke="none"/>', 0, .3) +
    '<clipPath id="q1c"><path d="' + SHEET + '"/></clipPath>' + Fd('<g clip-path="url(#q1c)"><path d="' + tex + '" stroke="#8F97A6" stroke-width="1" opacity=".5"/></g>', .22, .5) +
    Fd('<ellipse cx="112" cy="171" rx="34" ry="84" fill="#B7BFCE" stroke="none"/><ellipse cx="112" cy="171" rx="26" ry="65" stroke="#8F97A6" stroke-width="1.3"/><ellipse cx="112" cy="171" rx="19" ry="47" stroke="#8F97A6" stroke-width="1.3"/><ellipse cx="112" cy="171" rx="12" ry="30" fill="' + AP.kR + '" stroke="none"/><ellipse cx="112" cy="171" rx="6" ry="15" fill="' + BG + '" stroke="none"/>', .05, .3) +
    Fd('<circle cx="334" cy="170" r="52" fill="' + BG + '" stroke="none"/>', .5, .62) +
    '<clipPath id="q1m"><circle cx="334" cy="170" r="50"/></clipPath>' + Fd('<g clip-path="url(#q1m)">' + weave + "</g>", .62, .85) +
    D("circle", { cx: 334, cy: 170, r: 52, stroke: RED, "stroke-width": 4.5 }, .5, .74) +
    D("path", { d: "M372 208L414 250", stroke: GOLD2, "stroke-width": 9 }, .74, .9) +
    Fd('<g transform="rotate(6 408 64)">' + A.sheet(372, 40, 72, 48, { r: 6 }) + A.box(380, 49, 16, 30, 3, "#F3F4F6", AP.soft, 1) + A.box(400, 49, 16, 30, 3, "#FF6B63") + A.box(420, 49, 16, 30, 3, AP.kL) + "</g>" + A.badge(446, 42, 9), .82, 1) +
    Fd(A.box(150, 304, 262, 18, 4, "url(#ta-gold)"), .3, .5) +
    D("path", { d: "M168 304v10M186 304v6M204 304v10M222 304v6M240 304v10M258 304v6M276 304v10M294 304v6M312 304v10M330 304v6M348 304v10M366 304v6M384 304v10M402 304v6", stroke: BG, "stroke-width": 1.5 }, .4, .9) +
    T(112, 284, "fabric roll", .3, .5) + T(300, 290, "weave and weight", .85, 1));

  /* ---------- scene 2: pattern and cutting ---------- */
  var BODY = "M175 92Q210 120 245 92L300 110L326 150L300 168L282 154L282 264L138 264L138 154L120 168L94 150L120 110Z";
  var mgrid = "";
  for (i = 0; i < 13; i++) mgrid += "M" + (72 + i * 28) + " 40V320";
  for (i = 0; i < 9; i++) mgrid += "M44 " + (68 + i * 28) + "H436";
  function piece(d) { return '<path d="' + d + '" transform="translate(2 3)" fill="#000" opacity=".22" stroke="none"/><path d="' + d + '" fill="' + AP.kraft + '" stroke="' + AP.kraftE + '" stroke-width="1.2"/>'; }
  var scissors = '<g transform="translate(124 58) rotate(28)"><path d="M5 3L46 14L42 17L4 6Z" fill="#23262D" stroke="none"/><path d="M5 13L46 2L42 -1L4 10Z" fill="#0A0B0E" stroke="none"/><circle cx="0" cy="0" r="6" stroke="' + WAL + '" stroke-width="2.8"/><circle cx="0" cy="16" r="6" stroke="' + WAL + '" stroke-width="2.8"/><circle cx="24" cy="8" r="1.8" fill="' + AP.cream + '" stroke="none"/></g>';
  var s2 = svg(
    Fd(A.box(44, 40, 392, 280, 14, AP.mat, "#F3F4F6", 1.2) + '<clipPath id="q2m"><rect x="44" y="40" width="392" height="280" rx="14"/></clipPath><path clip-path="url(#q2m)" d="' + mgrid + '" stroke="#fff" stroke-width="1" opacity=".05"/>', 0, .18) +
    Fd(A.box(64, 58, 352, 228, 5, "url(#ta-cream)", "#B7BFCE", 1), .08, .28) +
    D("path", { d: "M80 84V262M74 94L80 84L86 94M74 252L80 262L86 252", stroke: WAL, "stroke-width": 1.8 }, .15, .35) +
    Fd(piece(BODY) + '<path d="M176 94Q210 126 244 94" stroke="' + AP.kraftE + '" stroke-width="1.4"/>', .25, .5) +
    Fd(piece("M340 80L392 88L386 158L334 154Z") + piece("M334 172L386 168L392 238L340 246Z") + piece("M398 80h10v168h-10Z"), .38, .6) +
    Fd('<path d="M158 264l5 -8l5 8ZM205 264l5 -8l5 8ZM252 264l5 -8l5 8Z" fill="' + AP.ink + '" stroke="none"/>' + A.line("M210 152V236M204 162L210 152L216 162M204 226L210 236L216 226", AP.ink, 1.6), .5, .62) +
    D("path", { d: BODY, stroke: "#FF6B63", "stroke-width": 3 }, .6, 1) +
    Fd(scissors, .85, 1) +
    T(80, 308, "grain", .25, .4) + T(416, 308, "cut to the pattern", .7, .9, "end"));

  /* ---------- scene 3: sewn to the approved sample ---------- */
  var s3 = svg(
    Fd(A.glow(240, 180, 215, 140), 0, .2) +
    D("path", { d: "M40 86H204", stroke: GOLD2, "stroke-width": 3.5 }, 0, .16) +
    Fd(A.hanger(122, 104, 1.15), .05, .2) + Fd(A.tee(122, 116, .42), .1, .32) +
    Fd(A.badge(182, 134, 15), .3, .44) + T(122, 290, "approved sample", .3, .45) +
    D("path", { d: "M214 190H256M246 180L256 190L246 200", "stroke-width": 2.2 }, .4, .55) + T(235, 168, "same spec", .45, .6) +
    Fd(A.tee(374, 104, .42, { fill: "#B7BFCE", rib: "#8F97A6", sh: .1 }), .5, .64) + Fd(A.tee(358, 110, .42, { fill: "#B7BFCE", rib: "#8F97A6" }), .56, .7) + Fd(A.tee(342, 116, .42), .62, .8) +
    Fd(A.box(303, 240, 17, 10, 2, WAL) + A.bar(306, 243.6, 9, 2.8, AP.paper, .9), .74, .84) +
    T(350, 290, "bulk, sewn to the sample", .76, .9) +
    Fd(A.box(284, 52, 142, 28, 14, F1, AP.edge, 1.2) + A.factory(304, 66, RED, 1) + A.tx(320, 70, "partner factory", "#B7BFCE", { s: 11 }), .84, 1));

  /* ---------- scene 4: measured and inspected ---------- */
  var ticks4 = "";
  for (i = 0; i < 15; i++) ticks4 += "M" + (96 + i * 8) + " 114v" + (i % 2 ? 4 : 7);
  var rows = "";
  for (i = 0; i < 3; i++) {
    var ry = 100 + i * 56, ra = .45 + i * .14;
    rows += Fd(A.bar(328, ry + 3, 86 - i * 16, 6, AP.ink, .75) + A.bar(328, ry + 15, 56 - i * 8, 5, AP.soft) + (i < 2 ? A.line("M296 " + (ry + 38) + "H426", AP.soft, 1, .8) : ""), ra, ra + .1) +
      Fd(A.badge(304, ry + 11, 12, { bg: WAL, fg: AP.paper }), ra + .06, ra + .16);
  }
  var s4 = svg(
    Fd(A.glow(150, 150, 150, 132), 0, .2) + Fd(A.tee(150, 56, .54), 0, .3) +
    Fd(A.box(88, 114, 124, 13, 3, "url(#ta-gold)", WAL, 1) + A.line(ticks4, BG, 1.2), .25, .42) + Fd(A.pin(224, 120.5, "A", 10, { bg: BG, fg: RED }), .36, .48) +
    D("path", { d: "M40 56V243M34 56H46M34 243H46", stroke: RED, "stroke-width": 2 }, .3, .5) + Fd(A.pin(40, 150, "B", 10), .42, .54) +
    Fd('<rect x="122" y="142" width="56" height="42" rx="4" fill="' + WAL + '" fill-opacity=".14" stroke="' + WAL + '" stroke-width="1.5"/>' + A.line("M150 148V178M128 163H172", WAL, 1.1, .7), .4, .52) +
    Fd('<circle cx="150" cy="163" r="36" fill="#fff" fill-opacity=".2" stroke="none"/>', .5, .62) + D("circle", { cx: 150, cy: 163, r: 36, stroke: WAL, "stroke-width": 3.6 }, .5, .66) + D("path", { d: "M176 189L204 219", stroke: "#F3F4F6", "stroke-width": 7 }, .62, .72) +
    T(150, 270, "print position checked", .6, .78) +
    Fd(A.sheet(276, 44, 170, 270, { r: 12 }) + A.box(336, 34, 50, 20, 6, F2, RED, 1.6) + A.bar(296, 72, 70, 7, AP.ink), .05, .3) + rows +
    Fd(A.box(300, 268, 122, 30, 15, "url(#ta-gold)") + A.line("M317 283.4l4.4 4.6l8 -9.4", BG, 2.4) + A.bar(338, 280, 66, 6, BG, .7), .9, 1));

  /* ---------- scene 5: packed and shipped ---------- */
  function folded(x, y, w, h, sh) {
    var cx = x + w / 2, k = w / 108;
    function c(a, b) { return (cx + a * k) + " " + (y + b * k); }
    return (sh ? '<rect x="' + (x + 3) + '" y="' + (y + 5) + '" width="' + w + '" height="' + h + '" rx="8" fill="#000" opacity=".3" stroke="none"/>' : "") +
      A.box(x, y, w, h, 8, "url(#ta-cream)") +
      '<rect x="' + (x + 2) + '" y="' + (y + 3) + '" width="' + (w * .1) + '" height="' + (h - 6) + '" rx="3" fill="#000" opacity=".06" stroke="none"/><rect x="' + (x + w * .9 - 2) + '" y="' + (y + 3) + '" width="' + (w * .1) + '" height="' + (h - 6) + '" rx="3" fill="#000" opacity=".06" stroke="none"/>' +
      '<path d="M' + c(-17, 0) + "C" + c(-9, 15) + " " + c(9, 15) + " " + c(17, 0) + 'Z" fill="' + AP.back + '" stroke="none"/>' +
      '<path d="M' + c(-17, 0) + "C" + c(-9, 15) + " " + c(9, 15) + " " + c(17, 0) + "L" + c(26, 0) + "C" + c(13, 26) + " " + c(-13, 26) + " " + c(-26, 0) + 'Z" fill="' + AP.rib + '" stroke="none"/>' +
      A.line("M" + (x + 14) + " " + (y + h * .62) + "H" + (x + w - 14), AP.seam, 1, .55);
  }
  var bag = A.box(216, 104, 112, 132, 7, "rgba(255,255,255,.07)", "rgba(255,255,255,.55)", 1.5) + A.line("M216 122H328", "rgba(255,255,255,.4)", 1.2) + folded(236, 136, 72, 84, 0) +
    A.line("M228 152L246 134M228 168L260 136", "#fff", 2, .3) + A.box(284, 204, 34, 22, 3, AP.paper, AP.soft, 1) + A.line("M290 211.5H312M290 218.5H305", AP.ink, 1.8, .6);
  var s5 = svg(
    Fd(A.glow(240, 170, 222, 124), 0, .2) +
    Fd(folded(46, 112, 108, 112, 1), 0, .22) + T(100, 250, "folded", .2, .35) +
    D("path", { d: "M166 170H204M195 161L204 170L195 179", "stroke-width": 2.2 }, .25, .4) +
    Fd(bag, .3, .52) + T(272, 258, "bagged", .5, .62) +
    D("path", { d: "M338 170H362M353 161L362 170L353 179", "stroke-width": 2.2 }, .5, .62) +
    Fd(A.floor(410, 216, 52, 6) + A.carton(410, 160, .6), .55, .8) + T(410, 250, "packed", .78, .9) +
    '<clipPath id="q5c"><rect data-k="w" data-a=".62" data-b="1" data-w="372" x="60" y="276" width="0" height="50"/></clipPath>' +
    '<path d="M82 298H424" stroke="#4B5160" stroke-width="2.4" clip-path="url(#q5c)"/>' +
    Fd('<g stroke="none">' + [82, 196, 310, 424].map(function (x) { return '<circle cx="' + x + '" cy="298" r="9" fill="' + RED + '" opacity=".22"/><circle cx="' + x + '" cy="298" r="5" fill="' + RED + '"/>'; }).join("") + "</g>", .62, .8) +
    T(82, 322, "Factory", .68, .85) + T(196, 322, "USA", .74, .9) + T(310, 322, "UK, EU", .8, .95) + T(424, 322, "Middle East", .86, 1));

  /* ---------- text ---------- */
  var STEPS = [
    { t: "Fabric comes first", p: "The fabric, weight and colour are written in your tech pack. The roll is checked against that list before anything is cut.", c: ["Fabric and weight", "Shade and colour", "Shrinkage target"], art: s1 },
    { t: "Cut to the pattern", p: "The cutting pattern follows the measurements in the tech pack. Pieces are cut with the grain and marked so they sew up the same way every time.", c: ["Pattern matches the tech pack", "Grain direction", "Size and notch marks"], art: s2 },
    { t: "Sewn at the partner factory", p: "Partner factories in Lahore, Faisalabad and Multan sew each style to the approved sample. Stitch type and seam details are set in the tech pack.", c: ["Stitch and seam spec", "Trims and labels", "Approved sample as the reference"], art: s3 },
    { t: "Measured and inspected", p: "Finished garments are measured against the tech pack and inspected before they are packed. We look at the results before the goods leave.", c: ["Size measurements", "Look and finish", "Print or embroidery position"], art: s4 },
    { t: "Packed and shipped", p: "Garments are folded, bagged and packed the way you chose. Then they ship to the USA, the UK, the EU or the Middle East.", c: ["Labels and packing as chosen", "Carton marks", "Shipped to your destination"], art: s5 }
  ];
  var N = STEPS.length;
  var TICK = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  host.innerHTML = STEPS.map(function (s, i) {
    return '<div class="qstep" role="tabpanel" id="qp' + i + '" aria-labelledby="qt' + i + '"><div class="qs"><span class="qs__n">Step ' + (i + 1) + " of " + N + "</span><h3>" + s.t + "</h3><p>" + s.p + '</p><ul class="qs__c">' + s.c.map(function (x) { return "<li>" + TICK + x + "</li>"; }).join("") + '</ul></div><div class="qa" role="img" aria-label="' + s.t + '">' + s.art + "</div></div>";
  }).join("");
  var rail = document.getElementById("q-rail");
  rail.innerHTML = STEPS.map(function (s, i) { return '<button type="button" role="tab" id="qt' + i + '" aria-controls="qp' + i + '" aria-selected="false" tabindex="-1"><b>0' + (i + 1) + "</b><span>" + s.t + "</span><i></i></button>"; }).join("");

  /* ---------- one step at a time ---------- */
  var steps = [].slice.call(host.querySelectorAll(".qstep")), tabs = [].slice.call(rail.children), stage = document.getElementById("q-track");
  var parts = steps.map(function (st) { return [].slice.call(st.querySelectorAll("[data-k]")); });
  function apply(els, q) {
    for (var i = 0; i < els.length; i++) {
      var el = els[i], a = +el.getAttribute("data-a"), b = +el.getAttribute("data-b"), l = clamp((q - a) / (b - a), 0, 1), k = el.getAttribute("data-k");
      if (k === "d") el.style.strokeDashoffset = 1 - l;
      else if (k === "f") el.setAttribute("opacity", l);
      else if (k === "w") el.setAttribute("width", l * (+el.getAttribute("data-w")));
      else if (k === "m") el.setAttribute("transform", "translate(" + (l * (+el.getAttribute("data-tx"))) + " " + (l * (+(el.getAttribute("data-ty") || 0))) + ")");
    }
  }
  var DRAW = 1900, HOLD = 5000, cur = -1, frame = 0, done = 0, next = 0, auto = false;
  /* the drawing draws itself once; a timer finishes it even where the browser pauses animation frames */
  function draw(i) {
    cancelAnimationFrame(frame); clearTimeout(done);
    if (reduce) { apply(parts[i], 1); return; }
    var t0 = 0; apply(parts[i], 0);
    frame = requestAnimationFrame(function step(t) { if (!t0) t0 = t; var q = clamp((t - t0) / DRAW, 0, 1); apply(parts[i], q); if (q < 1) frame = requestAnimationFrame(step); });
    done = setTimeout(function () { cancelAnimationFrame(frame); apply(parts[i], 1); }, DRAW + 400);
  }
  function show(i, play) {
    clearTimeout(next);
    if (i !== cur) {
      cur = i;
      steps.forEach(function (st, j) { st.classList.toggle("on", j === i); });
      tabs.forEach(function (b, j) { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; b.classList.toggle("done", j < i); });
      draw(i);
    }
    auto = !!play && i < N - 1;
    rail.classList.remove("is-auto");
    if (auto) { void rail.offsetWidth; rail.classList.add("is-auto"); next = setTimeout(function () { show(cur + 1, true); }, HOLD); }
  }
  rail.style.setProperty("--qd", HOLD / 1000 + "s");
  rail.addEventListener("click", function (e) { var b = e.target.closest("[role=tab]"); if (b) show(tabs.indexOf(b), false); });
  rail.addEventListener("keydown", function (e) {
    var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
    e.preventDefault(); var n = (cur + d + N) % N; show(n, false); tabs[n].focus();
  });
  /* drawn finished first, so nothing is blank before the section is seen; then one run-through when it scrolls into view */
  parts.forEach(function (p) { apply(p, 1); });
  cur = 0; steps[0].classList.add("on"); tabs[0].setAttribute("aria-selected", "true"); tabs[0].tabIndex = 0;
  if (!reduce && "IntersectionObserver" in window) {
    var seen = false, io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting || seen) return;
      seen = true; io.disconnect(); cur = -1; show(0, true);
    }, { threshold: .45 });
    io.observe(stage);
  }
})();
