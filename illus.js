/* Threadora illustration kit (home page). Our own drawings, built from a few shared parts (garment, paper sheet,
   carton, badge, hanger, tag) so every picture uses the same shapes and colours. Solid shapes and solid lines only.
   window.ThrArt holds the parts (used by quality.js) and the finished drawings:
   lvl (three brand levels), svc (tech pack, pattern, sample) and how (the five steps). */
(function () {
  "use strict";
  var P = {
    bg: "#F3F4F6", l1: "#F3F4F6", l2: "#F3F4F6", edge: "#C9CDD6", mat: "#F3F4F6",
    cream: "#F3F4F6", shade: "#B7BFCE", rib: "#B7BFCE", seam: "#8F97A6", back: "#8F97A6",
    paper: "#F3F4F6", ink: "#F3F4F6", soft: "#B7BFCE", wal: "#FF6B63",
    gold: "#FF6B63", gold2: "#FF6B63", mut: "#B7BFCE",
    kT: "#FF6B63", kL: "#FF6B63", kR: "#FF6B63", tape: "#F3F4F6", kraft: "#FF6B63", kraftE: "#8F97A6"
  };
  var MONO = 'font-family="IBM Plex Mono, monospace"';

  /* gradients shared by every drawing on the page */
  if (!document.getElementById("ta-defs")) {
    document.body.insertAdjacentHTML("afterbegin", '<svg id="ta-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<radialGradient id="ta-glow"><stop offset="0" stop-color="#FF4A43" stop-opacity=".62"/><stop offset=".32" stop-color="#E5322D" stop-opacity=".4"/><stop offset=".66" stop-color="#E5322D" stop-opacity=".14"/><stop offset="1" stop-color="#E5322D" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ta-floor"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ta-cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14161B"/><stop offset="1" stop-color="#1A1D24"/></linearGradient>' +
      '<linearGradient id="ta-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111318"/><stop offset="1" stop-color="#14161B"/></linearGradient>' +
      '<linearGradient id="ta-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A1D24"/><stop offset="1" stop-color="#E5322D"/></linearGradient>' +
      "</defs></svg>");
  }

  /* ---------- parts ---------- */
  function n(v) { return Math.round(v * 100) / 100; }
  function wrap(vb, inner, label) {
    return '<svg viewBox="0 0 ' + vb + '" fill="none" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true" focusable="false"') + ">" + inner + "</svg>";
  }
  function glow(cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx * 1.12).toFixed(1) + '" ry="' + (ry * 1.12).toFixed(1) + '" fill="url(#ta-glow)" stroke="none"/>'; }
  function floor(cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#ta-floor)" stroke="none"/>'; }
  function bar(x, y, w, h, c, op) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + n(h / 2) + '" fill="' + c + '" stroke="none"' + (op ? ' opacity="' + op + '"' : "") + "/>"; }
  function box(x, y, w, h, r, fill, stroke, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + (fill || "none") + '" stroke="' + (stroke || "none") + '"' + (sw ? ' stroke-width="' + sw + '"' : "") + "/>"; }
  function line(d, c, sw, op) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (sw || 1.5) + '" stroke-linecap="round" stroke-linejoin="round"' + (op ? ' opacity="' + op + '"' : "") + "/>"; }
  function tx(x, y, t, c, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" ' + MONO + ' font-size="' + (o.s || 11) + '" font-weight="' + (o.w || 500) + '" fill="' + (c || P.mut) + '" stroke="none"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + ">" + t + "</text>";
  }

  /* the garment: one T-shirt shape, drawn about x = 200 so both sides match */
  var BODY = "M156 56C170 78 230 78 244 56L312 80C332 88 354 120 376 156L336 194C324 182 312 172 302 166L304 396C270 404 130 404 96 396L98 166C88 172 76 182 64 194L24 156C46 120 68 88 88 80Z";
  var NECKIN = "M156 56C176 66 224 66 244 56C230 78 170 78 156 56Z";
  var RIB = "M156 56C170 78 230 78 244 56L253 59C236 93 164 93 147 59Z";
  var SLEEVES = "M312 80C332 88 354 120 376 156L336 194C324 182 312 172 302 166C297 138 300 108 312 80ZM88 80C68 88 46 120 24 156L64 194C76 182 88 172 98 166C103 138 100 108 88 80Z";
  var SEAMS = "M369.8 149.5L329.8 187.5M30.2 149.5L70.2 187.5M97 384C131 392 269 392 303 384M147 59C164 93 236 93 253 59";
  function tee(cx, top, s, o) {
    o = o || {};
    var g = '<g transform="translate(' + cx + " " + top + ") scale(" + s + ') translate(-200 -56)">';
    if (o.ink) {
      return g + '<path d="' + BODY + '" fill="' + (o.fill || "none") + '" stroke="' + o.ink + '" stroke-width="' + (o.sw || 1.6) + '" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
        '<path d="M147 59C164 93 236 93 253 59M312 80C300 108 297 138 302 166M88 80C100 108 103 138 98 166M97 384C131 392 269 392 303 384" fill="none" stroke="' + o.ink + '" stroke-width="' + n((o.sw || 1.6) * .65) + '" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".65"/></g>';
    }
    return g + '<path d="' + NECKIN + '" fill="' + (o.back || P.back) + '" stroke="none"/><path d="' + BODY + '" fill="' + (o.fill || "url(#ta-cream)") + '" stroke="none"/>' +
      '<path d="' + SLEEVES + '" fill="#000" opacity="' + (o.sh == null ? .08 : o.sh) + '" stroke="none"/><path d="' + RIB + '" fill="' + (o.rib || P.rib) + '" stroke="none"/>' +
      '<path d="' + SEAMS + '" fill="none" stroke="' + (o.seam || P.seam) + '" stroke-width="1" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".8"/></g>';
  }
  /* a paper sheet with a soft drop shadow */
  function sheet(x, y, w, h, o) {
    o = o || {}; var r = o.r == null ? 8 : o.r;
    return '<rect x="' + (x + 3) + '" y="' + (y + 5) + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="#000" opacity=".3" stroke="none"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="url(#ta-paper)" stroke="none"/>';
  }
  /* a round tick mark. On dark panels it is gold; on paper pass { bg, fg } */
  function badge(cx, cy, r, o) {
    o = o || {};
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (o.bg || "url(#ta-gold)") + '" stroke="none"/>' +
      '<path d="M' + n(cx - r * .42) + " " + n(cy + r * .04) + "l" + n(r * .3) + " " + n(r * .32) + "l" + n(r * .56) + " " + n(-r * .66) + '" fill="none" stroke="' + (o.fg || P.bg) + '" stroke-width="' + n(Math.max(1.4, r * .22)) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  /* a lettered measurement point */
  function pin(cx, cy, t, r, o) {
    o = o || {}; r = r || 8;
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (o.bg || "url(#ta-gold)") + '" stroke="' + (o.ring || "none") + '" stroke-width="1.2"/>' +
      '<text x="' + cx + '" y="' + n(cy + r * .42) + '" text-anchor="middle" ' + MONO + ' font-size="' + n(r * 1.25) + '" font-weight="600" fill="' + (o.fg || P.bg) + '" stroke="none">' + t + "</text>";
  }
  function hdim(x1, x2, y, c, sw) { return '<path pathLength="1" d="M' + x1 + " " + y + "H" + x2 + "M" + x1 + " " + (y - 5) + "V" + (y + 5) + "M" + x2 + " " + (y - 5) + "V" + (y + 5) + '" fill="none" stroke="' + (c || P.gold) + '" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round"/>'; }
  function vdim(x, y1, y2, c, sw) { return '<path pathLength="1" d="M' + x + " " + y1 + "V" + y2 + "M" + (x - 5) + " " + y1 + "H" + (x + 5) + "M" + (x - 5) + " " + y2 + "H" + (x + 5) + '" fill="none" stroke="' + (c || P.gold) + '" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round"/>'; }
  function dot(cx, cy, r, c, o) {
    o = o || {};
    return (o.sel ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 3.2) + '" fill="none" stroke="' + (o.selc || P.gold) + '" stroke-width="1.4"/>' : "") +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + c + '" stroke="' + (o.ring || "rgba(255,255,255,.28)") + '" stroke-width="1"/>';
  }
  /* a sealed carton, seen from above the front corner */
  function carton(cx, cy, s) {
    return '<g transform="translate(' + cx + " " + cy + ") scale(" + s + ')" stroke="none">' +
      '<path d="M0 -52L72 -18L0 16L-72 -18Z" fill="' + P.kT + '"/><path d="M-72 -18L0 16V86L-72 52Z" fill="' + P.kL + '"/><path d="M0 16L72 -18V52L0 86Z" fill="' + P.kR + '"/>' +
      '<path d="M29.5 -38.1L42.5 -31.9L-29.5 2.1L-42.5 -4.1Z" fill="' + P.tape + '"/><path d="M-42.5 -4.1L-29.5 2.1V20.1L-42.5 13.9Z" fill="#B7BFCE"/>' +
      '<path d="M16 34.4L54 16.5V40.5L16 58.4Z" fill="' + P.paper + '"/><path d="M22 41.5L48 29.2M22 49L40 40.5" fill="none" stroke="' + P.ink + '" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M-72 -18L0 16L72 -18M0 16V86" fill="none" stroke="#E7E9EE" stroke-width="1.1" opacity=".5" vector-effect="non-scaling-stroke"/></g>';
  }
  /* a wooden hanger; (cx, y) is the bottom of the hook */
  function hanger(cx, y, s) {
    return '<g transform="translate(' + cx + " " + y + ") scale(" + (s || 1) + ')"><path d="M0 2V-9C0 -21 -15 -21 -15 -10" fill="none" stroke="' + P.gold + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M0 0L47 17C52 19 51 26 45 26H-45C-51 26 -52 19 -47 17Z" fill="' + P.kL + '" stroke="none"/><path d="M-40 21.5H40" fill="none" stroke="#B7BFCE" stroke-width="1.4" opacity=".6" stroke-linecap="round"/></g>';
  }
  /* a swing tag; (x, y) is the hole the string goes through */
  function tag(x, y, rot, s) {
    return '<g transform="translate(' + x + " " + y + ") rotate(" + (rot || 0) + ") scale(" + (s || 1) + ')"><path d="M-11 -6H7L13 0V34H-11Z" fill="' + P.paper + '" stroke="none"/><circle cx="0" cy="1" r="2.4" fill="' + P.bg + '" stroke="none"/>' +
      '<path d="M-5.5 14l4 4.2l7.5 -8.6" fill="none" stroke="' + P.wal + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5 26H7" fill="none" stroke="' + P.soft + '" stroke-width="2" stroke-linecap="round"/></g>';
  }
  /* a pencil; (x, y) is the tip, the body runs along the rotation */
  function pencil(x, y, len, rot) {
    return '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ')" stroke="none"><path d="M0 0L12 -4.5V4.5Z" fill="' + P.tape + '"/><path d="M0 0L4.2 -1.6V1.6Z" fill="' + P.ink + '"/>' +
      '<rect x="12" y="-4.5" width="' + (len - 20) + '" height="9" fill="url(#ta-gold)"/><rect x="12" y="-1.3" width="' + (len - 20) + '" height="2.6" fill="#fff" opacity=".28"/><rect x="' + (len - 8) + '" y="-4.5" width="8" height="9" rx="2" fill="' + P.wal + '"/></g>';
  }
  /* a small factory mark and a small globe mark, about 16 units wide, centred on (cx, cy) */
  function factory(cx, cy, c, s) { return '<path transform="translate(' + cx + " " + cy + ") scale(" + (s || 1) + ')" d="M-7.5 6.5V-1L-3 2V-1L1.5 2V-6.5H5V6.5ZM-9 6.5H8" fill="none" stroke="' + (c || P.gold) + '" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'; }
  function globe(cx, cy, c, s) { return '<g transform="translate(' + cx + " " + cy + ") scale(" + (s || 1) + ')" fill="none" stroke="' + (c || P.gold) + '" stroke-width="1.4" stroke-linecap="round"><circle r="7" vector-effect="non-scaling-stroke"/><ellipse rx="3" ry="7" vector-effect="non-scaling-stroke"/><path d="M-7 0H7" vector-effect="non-scaling-stroke"/></g>'; }

  /* ---------- three brand levels (200 x 120) ---------- */
  var handles = function (x, y, w, h) {
    return [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(function (p) { return box(p[0] - 2.2, p[1] - 2.2, 4.4, 4.4, 1, P.paper, P.wal, .9); }).join("");
  };
  var lvl0 = wrap("200 120",
    glow(96, 60, 98, 60) + floor(72, 110, 52, 6) + tee(72, 14, .26) +
    '<rect x="57" y="40" width="30" height="22" rx="3" fill="' + P.wal + '" fill-opacity=".14" stroke="' + P.wal + '" stroke-width="1.1"/>' +
    '<circle cx="66" cy="48.5" r="3.4" fill="' + P.wal + '" stroke="none"/>' + bar(72, 46.7, 10, 3.6, P.wal) + bar(62, 54.6, 20, 3, P.wal, .5) + handles(57, 40, 30, 22) +
    badge(112, 24, 9) +
    box(134, 21, 56, 80, 9, P.l1, P.edge, 1.2) + bar(142, 31, 30, 5, P.cream) + bar(142, 41, 20, 3.6, P.mut, .7) +
    dot(148, 60, 5.2, "#F3F4F6", { sel: 1 }) + dot(163, 60, 5.2, P.gold2) + dot(178, 60, 5.2, "#F3F4F6") +
    box(142, 77, 40, 15, 7.5, "url(#ta-gold)") + line("M147.5 84.6l2.6 2.6l4.6 -5.4", P.bg, 1.6) + bar(159, 82.5, 16, 4, P.bg, .7));
  var lvl1 = wrap("200 120",
    glow(96, 60, 98, 60) +
    '<g transform="rotate(-4 70 60)">' + sheet(28, 10, 84, 100, { r: 7 }) + bar(36, 19, 26, 4.5, P.ink) + tee(70, 32, .17, { ink: P.ink, fill: "#F3F4F6", sw: 1.5 }) + hdim(46, 94, 100, P.wal, 1.5) + "</g>" +
    line("M97 39L138 33M100 62L138 60M94 85L138 87", P.mut, 1.2, .7) +
    '<g fill="' + P.gold + '" stroke="none"><circle cx="97" cy="39" r="2.4"/><circle cx="100" cy="62" r="2.4"/><circle cx="94" cy="85" r="2.4"/></g>' +
    [0, 1, 2].map(function (i) { var y = 22 + i * 27; return box(138, y, 54, 22, 7, P.l1, P.edge, 1.1) + pin(150, y + 11, "ABC".charAt(i), 6.6) + bar(162, y + 8.5, 22 - i * 4, 5, P.cream, .85); }).join(""));
  var lvl2 = wrap("200 120",
    glow(104, 60, 98, 60) + floor(126, 109, 60, 7) +
    '<g transform="rotate(-7 56 58)">' + sheet(24, 14, 66, 88, { r: 6 }) + bar(32, 23, 24, 4.5, P.ink) + tee(57, 36, .12, { ink: P.ink, fill: "#F3F4F6", sw: 1.3 }) + bar(32, 84, 40, 3.4, P.soft) + bar(32, 91, 28, 3.4, P.soft) + "</g>" +
    carton(128, 54, .62) + badge(172, 24, 9.5));

  /* ---------- how it works: five steps (320 x 220) ---------- */
  var how0 = wrap("320 220",
    glow(160, 110, 152, 104) +
    '<g transform="rotate(-6 86 108)">' + sheet(30, 34, 112, 150, { r: 8 }) + tee(86, 58, .25, { ink: P.ink, fill: "#F3F4F6", sw: 1.6 }) + bar(46, 158, 62, 4, P.soft) + bar(46, 168, 40, 4, P.soft) + "</g>" +
    pencil(118, 152, 58, 42) + tx(166, 116, "or", P.mut, { a: "middle", s: 12 }) +
    box(186, 28, 112, 162, 12, P.l1, P.gold, 1.5) + box(194, 36, 96, 98, 8, P.l2) + tee(242, 44, .24) +
    bar(196, 146, 54, 6, P.cream) + bar(196, 158, 34, 4, P.mut, .7) +
    dot(202, 176, 5.5, "#F3F4F6", { sel: 1 }) + dot(220, 176, 5.5, P.rib) + dot(238, 176, 5.5, P.wal) + dot(256, 176, 5.5, "#F3F4F6") +
    badge(292, 34, 11));
  var how1 = wrap("320 220",
    glow(160, 110, 152, 104) +
    sheet(56, 14, 208, 192, { r: 10 }) + bar(70, 28, 66, 7, P.ink) + box(216, 25, 34, 13, 6.5, "url(#ta-gold)") +
    tee(122, 50, .25, { ink: P.ink, fill: "#F3F4F6" }) + hdim(86, 158, 149, P.wal, 1.7) + pin(122, 149, "A", 7.5, { bg: P.wal, fg: P.paper }) + vdim(180, 50, 136, P.wal, 1.7) + pin(180, 93, "B", 7.5, { bg: P.wal, fg: P.paper }) +
    [30, 22, 34, 26, 30].map(function (w, i) { var y = 56 + i * 19; return bar(198, y, w, 5, P.ink, .75) + bar(238, y, 14, 5, P.soft) + (i < 4 ? line("M198 " + (y + 12) + "H252", P.soft, 1, .8) : ""); }).join("") +
    dot(84, 181, 8, "#F3F4F6", { ring: P.soft }) + dot(106, 181, 8, "#FF6B63", { ring: "none" }) + dot(128, 181, 8, P.wal, { ring: "none" }) + dot(150, 181, 8, P.l1, { ring: "none" }) +
    [0, 1, 2, 3].map(function (i) { return box(188 + i * 17, 174, 13, 13, 3.5, i === 2 ? P.wal : "none", i === 2 ? "none" : P.ink, 1.3); }).join(""));
  var how2 = wrap("320 220",
    glow(160, 110, 140, 104) +
    sheet(84, 12, 152, 196, { r: 10 }) + bar(100, 28, 58, 8, P.ink) + box(188, 25, 34, 14, 7, "url(#ta-gold)") + bar(100, 48, 78, 4, P.soft) + bar(100, 58, 56, 4, P.soft) +
    [46, 38, 52].map(function (w, i) { var y = 82 + i * 22; return bar(100, y, w, 5, P.ink, .7) + box(190, y - 4, 30, 13, 3, "#F3F4F6", P.ink, 1.2) + line("M100 " + (y + 14) + "H220", P.soft, 1, .9); }).join("") +
    bar(100, 152, 30, 6, P.ink) + box(184, 147, 36, 16, 4, "url(#ta-gold)") +
    line("M100 190c7 -12 11 7 18 -2s9 -10 15 0s8 3 12 -3", P.ink, 1.8) + line("M98 198H152", P.soft, 1.2) +
    '<path d="M197 190L190 207L198.5 202.5L203 210L206.5 193ZM211 190L218 207L209.5 202.5L205 210L201.5 193Z" fill="' + P.gold2 + '" stroke="none"/>' + badge(204, 184, 14));
  var how3 = wrap("320 220",
    glow(160, 120, 134, 100) + line("M40 34H280", P.gold2, 3.5) + hanger(160, 50, 1) + tee(160, 58, .38) + floor(160, 204, 72, 6) +
    line("M199 152C212 158 226 152 236 141", P.mut, 1.2) + tag(236, 141, 10, 1) +
    [24, 30, 22].map(function (w, i) { var y = 88 + i * 30; return badge(46, y, 8.5) + bar(60, y - 2.8, w, 5.5, P.cream, .85); }).join(""));
  var how4 = wrap("320 220",
    glow(200, 112, 140, 98) + floor(210, 196, 96, 9) +
    sheet(20, 46, 84, 124, { r: 8 }) + box(44, 38, 36, 15, 5, P.l2, P.gold, 1.4) +
    [38, 30, 36].map(function (w, i) { var y = 80 + i * 28; return badge(38, y, 7.5, { bg: P.wal, fg: P.paper }) + bar(52, y - 2.5, w, 5, P.ink, .7); }).join("") +
    carton(266, 84, .5) + carton(196, 104, .98));

  /* ---------- design service: tech pack, pattern, sample (420 x 270) ---------- */
  var specRows = [["A", "Chest"], ["B", "Length"], ["C", "Sleeve"], ["", "Fabric"], ["", "Trims"], ["", "Print"]].map(function (r, i) {
    var y = 80 + i * 27;
    return (r[0] ? pin(277, y - 4, r[0], 8.5, { bg: P.wal, fg: P.paper }) : '<circle cx="277" cy="' + (y - 4) + '" r="3" fill="' + P.soft + '" stroke="none"/>') +
      tx(293, y, r[1], P.ink, { s: 11.5 }) + bar(346, y - 9, [44, 36, 40, 44, 30, 38][i], 8, P.soft) + (i < 5 ? line("M268 " + (y + 10) + "H390", P.soft, 1, .7) : "");
  }).join("");
  var tech = wrap("420 270",
    glow(122, 124, 134, 116) + tee(122, 34, .5) +
    '<g class="dim">' + hdim(71, 173, 224) + vdim(234, 34, 207) +
    '<path pathLength="1" d="M184.1 40.8L216.1 78.8M180.3 44L187.9 37.6M212.3 82L219.9 75.6" fill="none" stroke="' + P.gold + '" stroke-width="1.8" stroke-linecap="round"/></g>' +
    pin(122, 224, "A", 9) + pin(234, 120, "B", 9) + pin(200, 59.8, "C", 9) + tx(34, 256, "tech pack, measurement points", P.mut, { s: 11.5 }) +
    sheet(254, 24, 150, 216, { r: 10 }) + bar(268, 40, 54, 8, P.ink) + box(356, 37, 34, 14, 7, "url(#ta-gold)") + specRows,
    "Tech pack: a T-shirt with measurement points A, B and C, and a spec sheet");
  var gridLines = "", gi;
  for (gi = 0; gi < 13; gi++) gridLines += "M" + (42 + gi * 28) + " 10V260";
  for (gi = 0; gi < 8; gi++) gridLines += "M14 " + (38 + gi * 28) + "H406";
  function piece(d) { return '<path d="' + d + '" transform="translate(3 4)" fill="#000" opacity=".3" stroke="none"/><path d="' + d + '" fill="' + P.kraft + '" stroke="' + P.kraftE + '" stroke-width="1.2" stroke-linejoin="round"/>'; }
  var pattern = wrap("420 270",
    box(14, 10, 392, 250, 14, P.mat, "#F3F4F6", 1.2) + '<clipPath id="ta-mat"><rect x="14" y="10" width="392" height="250" rx="14"/></clipPath><path clip-path="url(#ta-mat)" d="' + gridLines + '" stroke="#fff" stroke-width="1" opacity=".05"/>' +
    line("M26 26h8M30 22v8M386 26h8M390 22v8", P.mut, 1.2, .6) +
    '<g transform="translate(36 22)">' + piece("M60 20C76 38 104 38 120 20L158 36L172 92L152 100L150 196L30 196L28 100L8 92L22 36Z") +
    line("M90 70V168M84 80L90 70L96 80M84 158L90 168L96 158", P.ink, 1.6) +
    '<path d="M28 95.5L34.5 100L28 104.5ZM150 95.5L143.5 100L150 104.5ZM85.5 196L90 189.5L94.5 196Z" fill="' + P.mat + '" stroke="none"/></g>' + tx(126, 241, "front, cut 1", "#B7BFCE", { a: "middle", s: 12.5 }) +
    '<g transform="translate(246 22)">' + piece("M10 20L74 0L96 74L64 128L0 104Z") + line("M40 40L56 92M35.5 50.5L40 40L48 47.5M48 84.5L56 92L60.5 81.5", P.ink, 1.6) +
    '<path d="M5.8 15.4L13.5 18.9L7.6 24.6Z" fill="' + P.mat + '" stroke="none"/></g>' + tx(298, 173, "sleeve, cut 2", "#B7BFCE", { a: "middle", s: 12.5 }) +
    '<g transform="translate(256 192)">' + piece("M0 8C30 -6 90 -6 120 8L116 30C90 20 30 20 4 30Z") + '<path d="M55.5 -2.5L60 4L64.5 -2.5Z" fill="' + P.mat + '" stroke="none"/></g>' + tx(316, 247, "collar, cut 1", "#B7BFCE", { a: "middle", s: 12.5 }),
    "Cutting pattern pieces: front, sleeve and collar");
  var sample = wrap("420 270",
    glow(124, 140, 134, 116) + line("M30 28H222", P.gold2, 3.5) + hanger(124, 46, 1.1) + tee(124, 56, .5) + floor(124, 247, 86, 7) +
    line("M175 158C190 166 208 160 220 148", P.mut, 1.3) + tag(220, 148, 10, 1.15) +
    sheet(254, 24, 150, 216, { r: 10 }) + bar(268, 40, 62, 8, P.ink) +
    ["Fit", "Fabric", "Finish"].map(function (t, i) { var y = 88 + i * 40; return badge(281, y, 11, { bg: P.wal, fg: P.paper }) + tx(302, y + 4.5, t, P.ink, { s: 13 }) + (i < 2 ? line("M268 " + (y + 20) + "H390", P.soft, 1, .7) : ""); }).join("") +
    box(268, 196, 122, 30, 15, "none", P.wal, 1.6) + tx(329, 215.5, "fixes first", P.wal, { a: "middle", s: 11.5 }),
    "Sample: a garment on a hanger with a swing tag, and a fit, fabric and finish check");

  window.ThrArt = {
    P: P, wrap: wrap, glow: glow, floor: floor, bar: bar, box: box, line: line, tx: tx, tee: tee, sheet: sheet, badge: badge, pin: pin,
    hdim: hdim, vdim: vdim, dot: dot, carton: carton, hanger: hanger, tag: tag, pencil: pencil, factory: factory, globe: globe,
    lvl: [lvl0, lvl1, lvl2], how: [how0, how1, how2, how3, how4], svc: { tech: tech, pattern: pattern, sample: sample }
  };

  /* fill the holders that sit in the page markup */
  [].forEach.call(document.querySelectorAll("[data-art]"), function (el) {
    var k = el.getAttribute("data-art"), m = /^(lvl|how)(\d)$/.exec(k);
    if (m && window.ThrArt[m[1]][+m[2]]) el.innerHTML = window.ThrArt[m[1]][+m[2]];
  });
})();
