/* Home page: "Quality" section. A pinned stage where the drawings are scrubbed by scroll, down and up.
   Five scenes (fabric, cutting, sewing, inspection, packing). Every drawing is our own line art.
   Scroll progress sets a number q from 0 to 1 per scene; each element in a scene has data-a / data-b (the part of q in which it
   draws or fades in) and data-k (d = draw the line, f = fade in, w = wipe a clip, m = move). Nothing is timed, so reversing the
   scroll reverses the drawing. On narrow screens and with "reduce motion" the scenes show finished, one after another.
   The wording is preview wording: the checks and standards are confirmed with each partner factory before launch. */
(function () {
  var host = document.getElementById("q-scene"); if (!host) return;
  var RED = "#E0B27A", INK = "#D9CBB5", MUT = "#B09A80", F1 = "#3A281B", F2 = "#4A3322", BG = "#2B1B11", WH = "#F3EADB";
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
  function card() { return '<rect x="14" y="14" width="452" height="332" rx="20" fill="' + BG + '" stroke="#47301F" stroke-width="1.5"/>'; }
  function svg(inner) { return '<svg viewBox="0 0 480 360" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + card() + inner + "</svg>"; }

  /* ---------- scene 1: the fabric ---------- */
  var SHEET = "M150 96C210 78 300 118 410 98L410 246C300 266 210 226 150 246Z";
  function grid(a, b) {
    var s = "", i; for (i = 0; i < 6; i++) s += D("path", { d: "M150 " + (104 + i * 26) + "H420", opacity: .35, "stroke-width": 1.5 }, a + i * .02, a + .12 + i * .02);
    for (i = 0; i < 11; i++) s += D("path", { d: "M" + (170 + i * 24) + " 70V270", opacity: .35, "stroke-width": 1.5 }, a + .04 + i * .015, a + .18 + i * .015);
    return s;
  }
  var weave = ""; (function () { var i; for (i = 0; i < 6; i++) weave += '<path d="M290 ' + (130 + i * 15) + 'H400" stroke="' + INK + '" stroke-width="6" opacity=".85"/>'; for (i = 0; i < 6; i++) weave += '<path d="M' + (300 + i * 15) + ' 120V232" stroke="' + MUT + '" stroke-width="6" opacity=".9"/>'; })();
  var s1 = svg(
    S("path", { d: SHEET }, F1, 0, .35) +
    '<clipPath id="q1c"><path d="' + SHEET + '"/></clipPath><g clip-path="url(#q1c)">' + grid(.3, .6) + "</g>" +
    S("ellipse", { cx: 128, cy: 171, rx: 32, ry: 80 }, F2, 0, .25) + D("ellipse", { cx: 128, cy: 171, rx: 21, ry: 52 }, .1, .3) + D("ellipse", { cx: 128, cy: 171, rx: 10, ry: 24 }, .2, .35) +
    S("circle", { cx: 345, cy: 176, r: 52 }, BG, .55, .78, RED, 3) +
    '<clipPath id="q1m"><circle cx="345" cy="176" r="48"/></clipPath>' + Fd('<g clip-path="url(#q1m)">' + weave + "</g>", .7, .9) +
    D("path", { d: "M382 213L424 255", stroke: RED, "stroke-width": 8 }, .78, .95) +
    D("rect", { x: 150, y: 292, width: 262, height: 22, rx: 4 }, .05, .45) +
    D("path", { d: "M168 292v11M186 292v7M204 292v11M222 292v7M240 292v11M258 292v7M276 292v11M294 292v7M312 292v11M330 292v7M348 292v11M366 292v7M384 292v11", "stroke-width": 1.6 }, .4, .95) +
    T(90, 306, "fabric roll", .6, .8) + T(345, 256, "weave and weight", .85, 1));

  /* ---------- scene 2: pattern and cutting ---------- */
  var BODY = "M205 92Q240 120 275 92L330 110L356 150L330 168L312 154L312 264L168 264L168 154L150 168L124 150L150 110Z";
  var s2 = svg(
    S("rect", { x: 56, y: 48, width: 368, height: 262, rx: 10 }, F1, 0, .2) +
    D("path", { d: "M92 82V276M86 92L92 82L98 92M86 266L92 276L98 266", stroke: MUT, "stroke-width": 1.8 }, .12, .32) + T(92, 296, "grain", .25, .4) +
    S("path", { d: BODY }, F2, .25, .55) +
    D("path", { d: "M206 94Q240 126 274 94", "stroke-width": 1.6, opacity: .6 }, .45, .6) +
    S("path", { d: "M376 90L414 98L408 152L372 152Z" }, F2, .4, .6) + S("rect", { x: 376, y: 178, width: 34, height: 92, rx: 6 }, F2, .45, .65) +
    D("path", { d: "M192 264l5-9l5 9M238 264l5-9l5 9M284 264l5-9l5 9", stroke: RED, "stroke-width": 1.8 }, .55, .7) +
    D("path", { d: BODY, stroke: RED, "stroke-width": 3 }, .62, 1) +
    Fd('<g stroke="' + RED + '" stroke-width="2.2"><path d="M188 66L212 96M212 66L188 96"/><circle cx="184" cy="102" r="6"/><circle cx="216" cy="102" r="6"/></g>', .85, 1) +
    T(334, 292, "cut to the pattern", .7, .9, "end"));

  /* ---------- scene 3: sewing ---------- */
  var s3 = svg(
    S("rect", { x: 60, y: 104, width: 360, height: 156, rx: 10 }, F1, 0, .2) + S("rect", { x: 60, y: 104, width: 360, height: 76, rx: 10 }, F2, .05, .25) +
    D("path", { d: "M60 180H420", stroke: MUT, "stroke-width": 1.6 }, .1, .3) +
    '<clipPath id="q3c"><rect data-k="w" data-a=".1" data-b=".9" data-w="352" x="64" y="90" width="0" height="190"/></clipPath>' +
    '<g clip-path="url(#q3c)" stroke="' + WH + '" stroke-width="3"><path d="M64 168H416" stroke-dasharray="9 6"/><path d="M64 194H416" stroke-dasharray="9 6"/></g>' +
    '<g data-k="m" data-a=".1" data-b=".9" data-tx="344" data-ty="0"><g opacity="1"><path d="M68 112V164" stroke="' + RED + '" stroke-width="3.5"/><path d="M59 152L68 166L77 152" stroke="' + RED + '" stroke-width="3.5"/><rect x="56" y="104" width="24" height="12" rx="3" fill="' + RED + '" stroke="none"/></g></g>' +
    D("path", { d: "M120 220H178M120 213V227M178 213V227", stroke: RED, "stroke-width": 1.8 }, .85, 1) + T(149, 244, "stitch length", .9, 1) +
    T(240, 82, "stitched in the partner factory", .2, .45) +
    S("rect", { x: 60, y: 284, width: 84, height: 30, rx: 6 }, F1, .5, .7) + D("path", { d: "M72 299H132", opacity: .6 }, .6, .8));

  /* ---------- scene 4: measured and inspected ---------- */
  var TEE = "M158 56C170 80 230 80 242 56L308 82L374 152L338 192L302 162L302 402L98 402L98 162L62 192L26 152L92 82Z";
  var rows = ""; (function () { var i; for (i = 0; i < 3; i++) { var y = 98 + i * 62, a = .45 + i * .15;
    rows += D("rect", { x: 292, y: y, width: 22, height: 22, rx: 4, "stroke-width": 1.8 }, a, a + .08) + Fd('<rect x="326" y="' + (y + 4) + '" width="' + (86 - i * 16) + '" height="5" rx="2.5" fill="' + MUT + '" stroke="none"/><rect x="326" y="' + (y + 14) + '" width="' + (56 - i * 8) + '" height="4" rx="2" fill="' + MUT + '" stroke="none" opacity=".6"/>', a, a + .1) +
      D("path", { d: "M296 " + (y + 11) + "l6 6l11-13", stroke: RED, "stroke-width": 3 }, a + .08, a + .16); } })();
  var s4 = svg(
    '<g transform="translate(150 50) scale(.55) translate(-200 -56)" stroke-width="3.6">' + S("path", { d: TEE }, F2, 0, .3) + D("path", { d: "M160 58C172 94 228 94 240 58", "stroke-width": 3 }, .1, .3) + "</g>" +
    D("path", { d: "M94 196H206M94 188V204M206 188V204", stroke: RED, "stroke-width": 2 }, .25, .45) + T(150, 216, "A  chest", .35, .5) +
    D("path", { d: "M236 64V240M228 64H244M228 240H244", stroke: RED, "stroke-width": 2 }, .3, .5) + T(246, 156, "B", .4, .55, "start") +
    D("rect", { x: 118, y: 116, width: 64, height: 48, rx: 4, "stroke-dasharray": "4 4", "stroke-width": 1.6, opacity: .8 }, .4, .5) +
    S("circle", { cx: 150, cy: 140, r: 44 }, "rgba(229,50,45,.06)", .5, .66, RED, 2.6) + D("path", { d: "M182 172L210 202", stroke: RED, "stroke-width": 6 }, .62, .72) + T(150, 262, "print position checked", .6, .78) +
    S("rect", { x: 272, y: 42, width: 172, height: 276, rx: 14 }, F1, .05, .3) + S("rect", { x: 330, y: 32, width: 56, height: 20, rx: 6 }, BG, .1, .3) + rows +
    Fd('<circle cx="358" cy="290" r="20" fill="none" stroke="' + RED + '" stroke-width="2.4"/><path d="M349 290l7 7l13-14" stroke="' + RED + '" stroke-width="3"/>', .92, 1));

  /* ---------- scene 5: packed and shipped ---------- */
  var s5 = svg(
    S("rect", { x: 46, y: 120, width: 100, height: 100, rx: 8 }, F2, 0, .2) + D("path", { d: "M46 153H146M46 187H146", opacity: .6, "stroke-width": 1.6 }, .1, .28) + D("path", { d: "M82 120C90 134 102 134 110 120", "stroke-width": 1.6 }, .12, .26) +
    D("path", { d: "M156 170H210M200 160L210 170L200 180" }, .25, .4) +
    S("path", { d: "M222 114H326V234H222Z" }, "rgba(201,205,214,.05)", .3, .5) + D("path", { d: "M222 130H326", opacity: .6, "stroke-width": 1.6 }, .4, .5) +
    Fd('<rect x="244" y="156" width="60" height="60" rx="6" fill="' + F2 + '" stroke="' + INK + '" stroke-width="1.8"/>', .4, .52) + D("rect", { x: 258, y: 134, width: 32, height: 14, rx: 3, stroke: RED, "stroke-width": 1.6 }, .45, .55) +
    D("path", { d: "M334 172H352M344 164L352 172L344 180" }, .5, .62) +
    S("path", { d: "M405 128L452 150L405 172L358 150Z" }, "#47301F", .55, .78) + S("path", { d: "M358 150L405 172V226L358 204Z" }, F1, .55, .78) + S("path", { d: "M405 172L452 150V204L405 226Z" }, "#32211A", .55, .78) +
    D("path", { d: "M428 139L381 161", stroke: RED, "stroke-width": 7 }, .75, .88) +
    '<clipPath id="q5c"><rect data-k="w" data-a=".62" data-b="1" data-w="372" x="60" y="266" width="0" height="60"/></clipPath>' +
    '<path d="M72 292H432" stroke="' + MUT + '" stroke-width="2.4" stroke-dasharray="2 9" clip-path="url(#q5c)"/>' +
    Fd('<g fill="' + RED + '" stroke="none"><circle cx="82" cy="292" r="5"/><circle cx="196" cy="292" r="5"/><circle cx="310" cy="292" r="5"/><circle cx="424" cy="292" r="5"/></g>', .62, .8) +
    T(82, 316, "Factory", .68, .85) + T(196, 316, "USA", .74, .9) + T(310, 316, "UK, EU", .8, .95) + T(424, 316, "Middle East", .86, 1) +
    T(96, 244, "folded", .2, .35) + T(274, 256, "bagged", .5, .62) + T(405, 246, "packed", .78, .9));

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
    return '<div class="qstep" data-i="' + i + '"><div class="qs"><span class="qs__n">' + (i < 9 ? "0" : "") + (i + 1) + '</span><h3>' + s.t + "</h3><p>" + s.p + '</p><ul class="qs__c">' + s.c.map(function (x) { return "<li>" + TICK + x + "</li>"; }).join("") + '</ul></div><div class="qa" role="img" aria-label="' + s.t + '">' + s.art + "</div></div>";
  }).join("");
  var rail = document.getElementById("q-rail");
  if (rail) rail.innerHTML = STEPS.map(function (s, i) { return '<li><i></i><span>' + s.t + "</span></li>"; }).join("");

  /* ---------- scrub ---------- */
  var steps = [].slice.call(host.querySelectorAll(".qstep")), railLi = rail ? [].slice.call(rail.children) : [], track = document.getElementById("q-track");
  var parts = steps.map(function (st) { return [].slice.call(st.querySelectorAll("[data-k]")); });
  var live = false, cur = -1;
  function apply(els, q) {
    for (var i = 0; i < els.length; i++) {
      var el = els[i], a = +el.getAttribute("data-a"), b = +el.getAttribute("data-b"), l = clamp((q - a) / (b - a), 0, 1), k = el.getAttribute("data-k");
      if (k === "d") el.style.strokeDashoffset = 1 - l;
      else if (k === "f") el.setAttribute("opacity", l);
      else if (k === "w") el.setAttribute("width", l * (+el.getAttribute("data-w")));
      else if (k === "m") el.setAttribute("transform", "translate(" + (l * (+el.getAttribute("data-tx"))) + " " + (l * (+(el.getAttribute("data-ty") || 0))) + ")");
    }
  }
  function isStatic() { return reduce || window.innerWidth <= 900 || window.innerHeight < 620; }
  var progress = document.getElementById("q-bar");
  function update() {
    var stat = isStatic();
    track.classList.toggle("is-static", stat);
    if (stat) {
      /* narrow screens: each card is a block; its drawing is scrubbed by where the card sits in the window, down and up */
      if (live) { live = false; steps.forEach(function (st) { st.classList.remove("on"); }); }
      cur = -2;
      steps.forEach(function (st, i) {
        if (reduce) { apply(parts[i], 1); return; }
        var qa = st.querySelector(".qa").getBoundingClientRect(), vh = window.innerHeight;
        apply(parts[i], clamp((vh * .9 - qa.top) / (vh * .55), 0, 1));
      });
      return;
    }
    live = true;
    var r = track.getBoundingClientRect(), total = Math.max(1, r.height - window.innerHeight), p = clamp(-r.top / total, 0, .9999), f = p * N, at = Math.floor(f);
    if (progress) progress.style.transform = "scaleX(" + p.toFixed(4) + ")";
    steps.forEach(function (st, i) { st.classList.toggle("on", i === at); apply(parts[i], i < at ? 1 : i > at ? 0 : clamp((f - i) / .78, 0, 1)); });
    if (at !== cur) { railLi.forEach(function (li, i) { li.classList.toggle("on", i === at); li.classList.toggle("done", i < at); }); cur = at; }
  }
  /* the section is drawn once in its finished state so there is no flash before the first scroll tick */
  parts.forEach(function (p) { apply(p, 1); });
  if (window.Motion && Motion.onScroll) Motion.onScroll(update); else { window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update); update(); }
})();
