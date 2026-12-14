/* Threadora flats: headwear, bags and shorts (group "carry"). Registers with Flats.register(kind, spec).
   Kinds: cap, beanie, tote, drawstring, backpack, duffel, shorts. P06 and P07 are variants of the built-in trouser.
   One drawing unit is 0.25 cm, as in flats.js. The numbers below are the size M / one-size values of the tech pack rows
   (techdata-carry.js has the same numbers and the same per-style changes). Every build also returns `meas`, the values
   measured back from the drawn points, so the two files can be compared in a test. */
(function () {
  var F = window.Flats, h = F.h;
  var R = h.R, CX = h.CX, PD = h.PD, E = h.E, RC = h.RC, CI = h.CI, BT = h.BT, r1 = h.r1, both = h.both, toD = h.toD, rev = h.rev, mirO = h.mirO, silh = h.silh, dimLine = h.dimLine, crOps = h.crOps, mps = h.mps;

  /* ---------- helpers ---------- */
  function geo(base, adj) { var g = {}, k; for (k in base) g[k] = base[k]; for (k in (adj || {})) g[k] += adj[k]; return g; }
  function bz(p0, p1, p2, p3, t) { var u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }
  function atY(p, y) { var lo = 0, hi = 1, m, i; for (i = 0; i < 40; i++) { m = (lo + hi) / 2; if (bz(p[0], p[1], p[2], p[3], m)[1] > y) lo = m; else hi = m; } return bz(p[0], p[1], p[2], p[3], (lo + hi) / 2); }
  function shiftX(ops, dx) { return ops.map(function (o) { var n = [o[0]]; for (var i = 1; i < o.length; i += 2) n.push(o[i] + dx, o[i + 1]); return n; }); }
  function shiftY(ops, dy) { return ops.map(function (o) { var n = [o[0]]; for (var i = 1; i < o.length; i += 2) n.push(o[i], o[i + 1] + dy); return n; }); }
  function clip(id, d, inner) { return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' + inner + '</g>'; }
  function mesh(x0, y0, x1, y1) { var s = "", k = 0, y; for (y = y0; y < y1; y += 3.4, k++) s += E("rt", PD("M", x0, y, "H", x1), ' stroke-width="1.4" style="stroke-dasharray:.9 2.5;stroke-dashoffset:' + (k % 2 ? 1.7 : 0) + '"'); return s; }
  function boxX(x, y, w, hh) { return E("st", PD("M", x, y, "h", w, "v", hh, "h", -w, "Z")) + E("st", PD("M", x, y, "L", x + w, y + hh, "M", x + w, y, "L", x, y + hh)); }
  function mirrorG(mk) { return '<g transform="matrix(-1 0 0 1 400 0)">' + mk + "</g>"; }
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function box(a, t) {
    var tr = a.rot ? ' transform="rotate(' + a.rot + " " + a.cx + " " + a.cy + ')"' : "";
    return '<g class="pl"' + tr + '><rect x="' + r1(a.cx - a.w / 2) + '" y="' + r1(a.cy - a.h / 2) + '" width="' + a.w + '" height="' + a.h + '" rx="3"/><text x="' + a.cx + '" y="' + r1(a.cy + 4) + '" text-anchor="middle">' + t + "</text></g>";
  }
  /* placement boxes: a placement id such as cap-left belongs to the view called "left" */
  function placer(views, names) {
    return function (ids, view) {
      var out = "";
      (ids || []).forEach(function (id) { var key = id.split("-")[1]; if (key === view && views[key]) out += box(views[key].area, names[key] || ""); });
      return out;
    };
  }
  /* closed strap loop that stands up from a top edge (tote, duffel, backpack handles) */
  function loopD(xc, half, wd, yTop, drop, ov) {
    var xo1 = xc - half - wd / 2, xo2 = xc + half + wd / 2, xi1 = xc - half + wd / 2, xi2 = xc + half - wd / 2, kO = drop / .75, kI = (drop - wd) / .75;
    return PD("M", xo1, yTop + ov, "L", xo1, yTop, "C", xo1, yTop - kO, xo2, yTop - kO, xo2, yTop, "L", xo2, yTop + ov, "L", xi2, yTop + ov, "L", xi2, yTop, "C", xi2, yTop - kI, xi1, yTop - kI, xi1, yTop, "L", xi1, yTop + ov, "Z");
  }
  function bzLen(p0, p1, p2, p3) { var n = 200, i, len = 0, a = p0, b; for (i = 1; i <= n; i++) { b = bz(p0, p1, p2, p3, i / n); len += dist(a, b); a = b; } return len; }
  function parseDims(markup) { /* length of dim lines A, B, C in cm, read back from the drawn markup */
    var out = {}, re = /<g class="dim"[^>]*><path class="dim-l"[^>]* d="M([\d.\-]+) ([\d.\-]+) L([\d.\-]+) ([\d.\-]+)"[\s\S]*?<text[^>]*>([A-Z])<\/text>/g, m;
    while ((m = re.exec(markup))) out[m[5]] = r1(Math.sqrt(Math.pow(m[3] - m[1], 2) + Math.pow(m[4] - m[2], 2)) / R);
    return out;
  }

  /* =====================================================================================================
     CAPS: THR-CP01 six-panel, CP02 five-panel, CP03 dad cap, CP04 trucker
     ===================================================================================================== */
  var CAPB = { A: 20, B: 11, C: 22, D: 7, E: 62, F: 54, G: 16, H: 2.2, I: 3.5, J: 1, K: 2.4, L: 3, M: 21 };
  var CAPADJ = { "THR-CP02": { B: -1, D: 0.5 }, "THR-CP03": { B: -1, G: 1 }, "THR-CP04": { B: 1, D: 0.5, G: -3, H: 0.8 } };
  var CAPT = {
    "THR-CP01": { n: 6, kS: .55, kT: .70, clos: "slide" },
    "THR-CP02": { n: 5, kS: .55, kT: .70, clos: "slide2", flat: 1 },
    "THR-CP03": { n: 6, kS: .50, kT: .60, clos: "brass", soft: 1 },
    "THR-CP04": { n: 5, kS: .58, kT: .72, clos: "snap", foam: 1 }
  };
  var CAP_FV = "128 96 144 108";

  function capGeom(sku) {
    var t = CAPT[sku] || CAPT["THR-CP01"], g = geo(CAPB, CAPADJ[sku]), o = { t: t, g: g };
    o.a = g.A * 2; o.c = g.C * 2; o.B4 = g.B * R; o.yb = 160; o.sm = 3; o.yt = o.yb - o.B4;
    o.DR = g.D * R; o.ph = o.DR * (t.flat ? .40 : .52); o.tdy = t.flat ? o.ph * .5 : 1;
    o.p = [[CX - o.a, o.yb], [CX - o.a, o.yb - t.kS * o.B4], [CX - t.kT * o.a, o.yt], [CX, o.yt]];
    o.left = [["M", o.p[0][0], o.p[0][1]], ["C", o.p[1][0], o.p[1][1], o.p[2][0], o.p[2][1], o.p[3][0], o.p[3][1]]];
    o.s60 = [["M", CX - .866 * o.a, o.yb + 1], ["C", CX - .866 * o.a, o.yb - t.kS * o.B4, CX - .866 * t.kT * o.a, o.yt + 2, CX, o.yt + 2]];
    return o;
  }
  function capRing(o, y) { return CX - atY(o.p, y)[0]; } /* crown radius at height y */
  function capCrown(o) { return silh(o.left, [["Q", CX, o.yb + 2 * o.sm, CX - o.a, o.yb]]); }
  function peakOps(o, k) {
    var cc = o.c - k * 1.6, e0 = o.yb + o.tdy + k * .6, bot = o.yb + o.ph - k * 2.4;
    var L = [["M", CX - cc, e0], ["C", CX - cc + 1, e0 + (bot - e0) * .75, CX - cc * .52, bot, CX, bot]];
    return L.concat(rev(mirO(L)).slice(1));
  }
  function capSweat(o) {
    var y = o.yb - o.g.I * R, x = CX - capRing(o, y) + 1.5;
    return { y: y, d: PD("M", x, y, "Q", CX, y + 2 * o.sm, 400 - x, y), at: function (u) { return [CX + (CX - x) * u, y + o.sm * (1 - u * u)]; } };
  }
  function capEyelet(x, y, r) { return CI("hw", x, y, r) + CI("ag", x, y, r * .4); }
  function capSeams(o, centre) { /* panel seams seen from the front or the back */
    var s = "", d = toD(o.s60);
    s += E("d", both(d)) + E("st", both(toD(shiftX(o.s60, 2.4))));
    if (centre) s += E("d", PD("M", CX, o.yt + 5, "L", CX, o.yb + o.sm)) + E("st", PD("M", CX - 2.2, o.yt + 8, "L", CX - 2.2, o.yb + o.sm - 1)) + E("st", PD("M", CX + 2.2, o.yt + 8, "L", CX + 2.2, o.yb + o.sm - 1));
    return s;
  }
  function capFront(o) {
    var t = o.t, g = o.g, a = o.a, c = o.c, yb = o.yb, yt = o.yt, B4 = o.B4, sm = o.sm, ph = o.ph, an = {}, k, s = "";
    s += E("o", toD(peakOps(o, 0).concat([["Q", CX, yb - 8, CX - c, yb + o.tdy]])) + " Z");
    for (k = 1; k <= 3; k++) s += E("st", toD(peakOps(o, k)));
    s += E("o", capCrown(o));
    s += capSeams(o, t.n === 6);
    var sw = capSweat(o); s += E("s", sw.d);
    var yE = yt + 13, ex = capRing(o, yE) * .5, er = g.J * 2;
    s += capEyelet(CX - ex, yE, er) + capEyelet(CX + ex, yE, er);
    s += CI("hw", CX, yt - .5, g.K * 2) + CI("tr", CX, yt - .5, g.K * .9);
    var sp = bz(o.s60[0].slice(1), o.s60[1].slice(1, 3), o.s60[1].slice(3, 5), o.s60[1].slice(5, 7), .5);
    var pp = peakOps(o, 2), pL = [[pp[0][1], pp[0][2]], [pp[1][1], pp[1][2]], [pp[1][3], pp[1][4]], [pp[1][5], pp[1][6]]], pq = bz(pL[0], pL[1], pL[2], pL[3], .35);
    an["Crown panels"] = [sp[0], sp[1]]; an["Eyelets"] = [CX + ex, yE]; an["Top button"] = [CX, yt - .5];
    an["Peak"] = [400 - pq[0], pq[1]]; an["Sweatband"] = sw.at(.62);
    var dm = dimLine(CX - a, yb - 8, CX + a, yb - 8, "A", CX, yb - 8, 0) + dimLine(CX + a + 14, yt, CX + a + 14, yb, "B", CX + a + 14, (yt + yb) / 2, 1) + dimLine(CX - c, yb + ph + 14, CX + c, yb + ph + 14, "C", CX, yb + ph + 14, 2);
    return { mk: s, an: an, dims: dm, ex: ex, yE: yE };
  }
  function capClosure(o) {
    var t = o.t, g = o.g, yb = o.yb, ys = yb - 8, sh = g.H * R, s = "", gw = g.L * R, lenU = g.G * R, xs = CX + 34, xt, xB, i, anc;
    /* the opening in the back panels, shaded, with the sweatband behind it */
    s += E("in", PD("M", CX - gw / 2, yb + 2.5, "L", CX - gw / 2 + 2.5, yb - 14, "L", CX + gw / 2 - 2.5, yb - 14, "L", CX + gw / 2, yb + 2.5, "Z")) + E("d", PD("M", CX - gw / 2, yb + 2.5, "L", CX - gw / 2 + 2.5, yb - 14, "M", CX + gw / 2, yb + 2.5, "L", CX + gw / 2 - 2.5, yb - 14));
    if (t.clos === "snap") {
      var xl = CX - 38, xe = xl + lenU, hx = [-26, -18, -10, -2, 6];
      s += RC("tr", CX - 12, ys - sh / 2, 50, sh, 1.5) + BT(CX + 33, ys, 90, sh - 4);
      s += RC("tr", xl, ys - sh / 2, lenU, sh, 1.5) + BT(xl + 4, ys, 90, sh - 4);
      hx.forEach(function (dx, j) { s += CI("hw", CX + dx, ys, 2.2); if (j >= 2) s += CI("ag", CX + dx, ys, 1); });
      return { mk: s, an: [CX - 20, ys], len: (xe - xl) / R, wid: sh / R };
    }
    xt = xs - lenU; xB = CX - 14;
    s += RC("tr", xt, ys - sh / 2, xs - xt, sh, 1.5) + E("st", PD("M", xt + 3, ys, "H", xs - 6)) + BT(xs - 3, ys, 90, sh - 4);
    if (t.clos === "brass") {
      s += E("hw", PD("M", xB - 7, ys - 8.5, "H", xB + 7, "V", ys + 8.5, "H", xB - 7, "Z"), ' stroke-width="2.2"') + E("d", PD("M", xB - 3.5, ys - 5, "H", xB + 3.5, "V", ys + 5, "H", xB - 3.5, "Z")) + E("d2", PD("M", xB - 7, ys, "H", xB + 7));
    } else {
      s += RC("hw", xB - 6, ys - 8.2, 12, 16.4, 2) + RC("d", xB - 3.2, ys - 5.2, 6.4, 10.4, 1) + E("d2", PD("M", xB, ys - 8, "V", ys + 8));
      if (t.clos === "slide2") s += RC("tr", xB - 16, ys - sh / 2 - 1.2, 4.2, sh + 2.4, 1);
    }
    return { mk: s, an: [CX + 14, ys], len: (xs - xt) / R, wid: sh / R };
  }
  function capPeakBack(o) {
    var L = [["M", CX - o.c, o.yb], ["C", CX - o.c + 2, o.yb + 4, CX - o.c * .5, o.yb + o.ph * .42, CX, o.yb + o.ph * .42]];
    return E("o", toD(L.concat(rev(mirO(L)).slice(1)).concat([["Q", CX, o.yb - 8, CX - o.c, o.yb]])) + " Z");
  }
  function capBack(o) {
    var t = o.t, g = o.g, yb = o.yb, yt = o.yt, an = {}, s = "", cl = capClosure(o), reg;
    s += capPeakBack(o) + E("o", capCrown(o));
    reg = toD(o.s60.concat(rev(mirO(o.s60)).slice(1))) + " Z";
    if (t.foam) s += clip("thr-cp4-mesh", reg, mesh(CX - o.a, yt - 2, CX + o.a, yb + 4));
    s += capSeams(o, true);
    var sw = capSweat(o); s += E("s", sw.d);
    if (!t.foam) { var yE = yt + 13, ex = capRing(o, yE) * .5; s += capEyelet(CX - ex, yE, g.J * 2) + capEyelet(CX + ex, yE, g.J * 2); }
    s += CI("hw", CX, yt - .5, g.K * 2) + CI("tr", CX, yt - .5, g.K * .9);
    s += RC("lb", CX - 7, yb - 22, 14, 7.5, 1) + E("d", PD("M", CX - 4, yb - 19.7, "H", CX + 4));
    s += cl.mk;
    an["Back closure"] = [cl.an[0], cl.an[1], 1]; an["Main label"] = [CX + 7, yb - 18.5, 1];
    return { mk: s, an: an, cl: cl };
  }
  function capSide(o) { /* left side: the peak points to the left of the drawing */
    var t = o.t, g = o.g, yb = o.yb, yt = o.yt, B4 = o.B4, DR = o.DR, xf = CX - 34, xb = CX + 50, xt = CX + 4, xc = (xf + xb) / 2, Ds = xb - xf, s = "", k;
    var drop = DR * (t.flat ? .16 : .32), Pd = Math.sqrt(DR * DR - drop * drop);
    var pk = PD("M", xf + 4, yb - 3, "Q", xf - Pd * .55, yb - 3.5 + (t.flat ? 1 : 0), xf - Pd, yb + drop - 1, "Q", xf - Pd - 2, yb + drop + 1.5, xf - Pd + 1.6, yb + drop + 3.6, "Q", xf - Pd * .45, yb + 5 + drop * .45, xf + 4, yb + 6, "Z");
    s += E("o", pk) + E("st", PD("M", xf - Pd + 4, yb + drop + .8, "Q", xf - Pd * .45, yb + 1.5 + drop * .3, xf + 6, yb + 1.2));
    var dome = [["M", xf, yb + 3], ["C", xf - 1.5, yb - t.kS * B4, xt - .38 * Ds, yt, xt, yt], ["C", xt + .40 * Ds, yt, xb + 2, yb - .58 * B4, xb, yb - 3], ["Q", CX + 8, yb + 5, xf, yb + 3]];
    var crown = toD(dome) + " Z";
    s += E("o", crown);
    var fs = [["M", xt - 2, yt + 3], ["C", xt - 10, yt + .30 * B4, xc - 24, yb - .45 * B4, xc - 21, yb + 2]];
    var bs = [["M", xt + 2, yt + 3], ["C", xt + 14, yt + .30 * B4, xc + 26, yb - .45 * B4, xc + 21, yb - 1.5]];
    if (t.foam) {
      var reg = toD(bs) + " L" + PD(xb + 6, yb - 1.5, "L", xb + 6, yt - 6, "L", xt + 2, yt - 6) + " Z";
      s += '<clipPath id="thr-cp4-side-c"><path d="' + crown + '"/></clipPath><g clip-path="url(#thr-cp4-side-c)">' + clip("thr-cp4-side-r", reg, mesh(xc + 8, yt - 4, xb + 6, yb + 4)) + "</g>";
    }
    s += E("d", toD(fs)) + E("d", toD(bs));
    [-2.2, 2.2].forEach(function (dx) { s += E("st", toD(shiftX(fs, dx))) + E("st", toD(shiftX(bs, dx))); });
    var yS = yb - g.I * R; s += E("s", PD("M", xf + 2.5, yS + 3, "Q", CX + 8, yS + 5, xb - 2.5, yS - 3));
    s += capEyelet(CX, yt + 14, g.J * 2) + CI("hw", xt, yt - .5, g.K * 2) + CI("tr", xt, yt - .5, g.K * .9);
    /* strap seen from the side, at the back */
    if (t.clos === "snap") s += RC("tr", xb - 22, yb - 14.5, 22, 12, 1.5) + CI("hw", xb - 14, yb - 8.5, 2.2) + CI("hw", xb - 6, yb - 8.5, 2.2);
    else s += RC("tr", xb - 18, yb - 13.5, 17, o.g.H * R, 1.5) + RC("hw", xb - 12, yb - 15.5, 6, 12.6, 1.5);
    var area = { cx: r1(xc), cy: r1(yb - .42 * B4), w: 26, h: 16, rot: 0 };
    return { mk: s, area: area, tip: xf - Pd, Ds: Ds };
  }
  function buildCap(sku) {
    var o = capGeom(sku), g = o.g, fr = capFront(o), bk = capBack(o), sd = capSide(o), yb = o.yb, yt = o.yt, B4 = o.B4;
    var an = fr.an; for (var k in bk.an) an[k] = bk.an[k];
    var fa = { cx: CX, cy: r1(yb - B4 * .5), w: o.t.flat ? 48 : 44, h: o.t.flat ? 26 : 24, rot: 0 };
    var ba = { cx: CX, cy: r1(yb - 28), w: 24, h: 10, rot: 0 };
    var views = { front: { vb: CAP_FV, area: fa }, left: { vb: CAP_FV, area: sd.area }, right: { vb: CAP_FV, area: h.mirArea(sd.area) }, back: { vb: CAP_FV, area: ba } };
    var names = { front: "Front panel", left: "Left side", right: "Right side", back: "Back" };
    var pkLen = Math.sqrt(Math.pow(o.DR, 2)), dm = parseDims(fr.dims);
    return {
      front: fr.mk, back: bk.mk, v: { left: sd.mk, right: mirrorG(sd.mk) }, an: an, vb: CAP_FV, dims: fr.dims, views: views, viewNames: names, place: placer(views, names),
      meas: { A: dm.A, B: dm.B, C: dm.C, D: r1(pkLen / R), G: r1(bk.cl.len), H: r1(bk.cl.wid), I: g.I, J: r1(g.J * 2 * 2 / R), K: r1(g.K * 2 * 2 / R), L: r1(g.L * R / R), M: r1(sd.Ds / R) }
    };
  }

  /* =====================================================================================================
     BEANIES: THR-BN01 cuffed, BN02 slouch, BN03 ribbed wool-blend
     ===================================================================================================== */
  var BNB = { A: 22, B: 22, C: 7.5, D: 14.5, E: 5, F: 2.2 };
  var BNADJ = { "THR-BN02": { A: 1, B: 6, C: -4, D: 10 }, "THR-BN03": { A: -1, B: 1, C: 1.5, D: -.5 } };
  function buildBeanie(sku) {
    var g = geo(BNB, BNADJ[sku]), slouch = sku === "THR-BN02", w = g.A * 2, B4 = g.B * R, C4 = g.C * R, yBot = 212, yTop = yBot - B4, yCf = yBot - C4, Hd = yCf - yTop, an = {}, k;
    var ribs = function (id, d, y0, y1) { return clip(id, d, E("rt", PD("M", CX - w - 6, (y0 + y1) / 2, "H", CX + w + 6), ' stroke-width="' + r1(y1 - y0 + 4) + '" style="stroke-dasharray:' + (sku === "THR-BN03" ? "1 3.4" : "1.1 4.3") + '"')); };
    var body, bodyOps, area, areaB;
    if (slouch) {
      bodyOps = [["M", CX - w + 1, yCf], ["C", CX - w * 1.08, yCf - .12 * Hd, CX - w * 1.14, yCf - .38 * Hd, CX - w * 1.1, yCf - .55 * Hd], ["C", CX - w * 1.06, yCf - .78 * Hd, CX - w * .7, yTop + 2, CX, yTop]];
    } else {
      bodyOps = [["M", CX - w + 1.5, yCf + 4], ["L", CX - w + 1.5, yCf], ["C", CX - w + 1.5, yCf - .55 * Hd, CX - .58 * w, yTop, CX, yTop]];
    }
    body = silh(bodyOps, [["L", CX - w + (slouch ? 1 : 1.5), yCf + (slouch ? 0 : 4)]]);
    var bodyFill = E("o", body);
    var rib = ribs("thr-bn-r-" + sku.slice(-2), body, yTop, yCf);
    var s = bodyFill + rib;
    /* closure at the crown */
    s += E("d", PD("M", CX - 12, yTop + 8, "Q", CX, yTop + 3, CX + 12, yTop + 8)) + E("st", PD("M", CX - 9, yTop + 12, "Q", CX, yTop + 7.5, CX + 9, yTop + 12));
    /* cuff or hem band */
    var cuffTop = yCf, bandD = PD("M", CX - w, cuffTop, "H", CX + w, "V", yBot - 3, "Q", CX + w, yBot, CX + w - 3, yBot, "H", CX - w + 3, "Q", CX - w, yBot, CX - w, yBot - 3, "Z");
    s += E("o", bandD) + clip("thr-bn-c-" + sku.slice(-2), bandD, E("sh", PD("M", CX - w, cuffTop, "H", CX + w, "V", cuffTop + 5, "H", CX - w, "Z")) + E("rt", PD("M", CX - w, (cuffTop + yBot) / 2 + 2, "H", CX + w), ' stroke-width="' + r1(C4 - 8) + '" style="stroke-dasharray:' + (sku === "THR-BN03" ? "1 3.4" : "1.1 4.3") + '"'));
    s += E("d2", PD("M", CX - w, cuffTop, "H", CX + w)) + E("d", PD("M", CX - w, cuffTop + 5, "H", CX + w));
    var lx = CX + w * .55, ly = (cuffTop + yBot) / 2, lw = g.E * R, lh = g.F * R;
    var lblF = RC("tr", lx - lw / 2, ly - lh / 2, lw, lh, 1) + E("st", PD("M", lx - lw / 2 + 3, ly - 1.5, "H", lx + lw / 2 - 3, "M", lx - lw / 2 + 3, ly + 2, "H", lx + lw / 2 - 3));
    var front = s + lblF;
    an["Crown closure"] = [CX, yTop + 7]; an["Body knit"] = [CX - w * .55, yTop + Hd * .5]; an["Cuff or hem band"] = [CX - w * .55, cuffTop + C4 * .6]; an["Cuff label"] = [lx, ly];
    /* back */
    var seam = E("d", PD("M", CX, yTop + 4, "V", yBot - 1)) + E("st", PD("M", CX - 2.4, yTop + 8, "V", yBot - 4, "M", CX + 2.4, yTop + 8, "V", yBot - 4));
    var lbx = CX - w * .55;
    var back = s + seam + RC("lb", lbx - lw / 2, ly - lh / 2, lw, lh, 1) + E("d", PD("M", lbx - lw / 2 + 3, ly - 1.5, "H", lbx + lw / 2 - 3, "M", lbx - lw / 2 + 3, ly + 2, "H", lbx + lw / 2 - 3));
    an["Back seam"] = [CX + 2.4, yTop + Hd * .42, 1]; an["Main label"] = [lbx, ly, 1];
    var dm = dimLine(CX - w, yBot + 14, CX + w, yBot + 14, "A", CX, yBot + 14, 0) + dimLine(CX + w + 14, yTop, CX + w + 14, yBot, "B", CX + w + 14, (yTop + yBot) / 2, 1) + dimLine(CX - w - 14, cuffTop, CX - w - 14, yBot, "C", CX - w - 14, (cuffTop + yBot) / 2, 2);
    var vb = [CX - w - 30, yTop - 22, 2 * (w + 30), B4 + 22 + 40].map(r1).join(" ");
    if (slouch) { area = { cx: CX, cy: r1(cuffTop - 20), w: 34, h: 26, rot: 0 }; }
    else area = { cx: CX, cy: r1((cuffTop + yBot) / 2), w: 30, h: r1(Math.min(24, C4 - 8)), rot: 0 };
    areaB = { cx: area.cx, cy: area.cy, w: area.w, h: area.h, rot: 0 };
    var views = { front: { vb: vb, area: area }, back: { vb: vb, area: areaB } }, names = { front: "Front cuff", back: "Back" };
    return {
      front: front, back: back, an: an, vb: vb, dims: dm, views: views, viewNames: names, place: placer(views, names),
      meas: { A: r1(2 * w / R), B: r1((yBot - yTop) / R), C: r1((yBot - cuffTop) / R), D: r1((cuffTop - yTop) / R), E: r1(lw / R), F: r1(lh / R) }
    };
  }

  /* =====================================================================================================
     BAGS: tote THR-BG01, drawstring BG02, backpack BG03, duffel BG04
     ===================================================================================================== */
  var TOTEB = { A: 38, B: 40, C: 22, D: 56, E: 10, F: 2.5, G: 22, H: 3, I: 6, J: 5.5 };
  function buildTote() {
    var g = TOTEB, w = g.A * 2, hB = g.B * R, yTop = 152, yBot = yTop + hB, an = {}, wd = g.F * R, half = g.G * R / 2, ov = g.I * R, bh = g.J * R, drop = g.C * R, hem = g.H * R, s = "", k;
    var xo1 = CX - half - wd / 2, xo2 = CX + half + wd / 2;
    var bodyD = PD("M", CX - w, yTop, "H", CX + w, "V", yBot, "H", CX - w, "Z");
    var sideBind = E("s", PD("M", CX - w + 5, yTop + hem + 2, "V", yBot - 6, "M", CX + w - 5, yTop + hem + 2, "V", yBot - 6));
    var common = E("o", bodyD) + E("st", PD("M", CX - w + 2, yTop + hem - 3, "H", CX + w - 2, "M", CX - w + 2, yTop + hem, "H", CX + w - 2)) + E("d", PD("M", CX - w, yTop + hem, "H", CX + w), ' opacity=".55"');
    var bot = E("st", PD("M", CX - w + 2, yBot - 6, "H", CX + w - 2)) + E("st", PD("M", CX - w + 2, yBot - 9, "H", CX + w - 2));
    var hd = E("o", loopD(CX, half, wd, yTop, drop, ov)) + boxX(xo1, yTop + ov - bh, wd, bh) + boxX(xo2 - wd, yTop + ov - bh, wd, bh);
    var front = common + sideBind + bot + hd;
    /* sewn side seams: the cut line of each side, with the optional seam binding drawn dashed inside */
    var back = common + sideBind + bot + hd + RC("tr", CX - w - 9, yTop + 22, 9, 14, 1.5) + E("st", PD("M", CX - w - 6, yTop + 27, "H", CX - w - 1, "M", CX - w - 6, yTop + 31, "H", CX - w - 1));
    an["Handles"] = [CX - half, yTop - drop * .45]; an["Handle reinforcement"] = [CX + half, yTop + ov - bh / 2]; an["Top hem"] = [CX - w * .55, yTop + hem - 1.5];
    an["Side seams"] = [CX + w - 5, yTop + 100]; an["Bottom seam"] = [CX - w * .45, yBot - 7.5]; an["Main label"] = [CX - w - 4.5, yTop + 29, 1];
    var yA = yBot - 40, dm = dimLine(CX - w, yA, CX + w, yA, "A", CX, yA, 0) + dimLine(CX + w + 14, yTop, CX + w + 14, yBot, "B", CX + w + 14, (yTop + yBot) / 2, 1) + dimLine(CX - half - wd / 2 - 16, yTop - drop, CX - half - wd / 2 - 16, yTop, "C", CX - half - wd / 2 - 16, yTop - drop / 2, 2);
    var vb = "92 " + (yTop - drop - 26) + " 216 " + (drop + hB + 26 + 36);
    /* side: the gusset, with the two handle straps edge-on */
    var dw = g.E * R / 2, st = E("o", PD("M", CX - dw, yTop, "H", CX + dw, "V", yBot, "H", CX - dw, "Z")) + E("d", PD("M", CX, yTop + hem, "V", yBot - 6), ' stroke-dasharray="4 3"') +
      E("st", PD("M", CX - dw + 2, yTop + hem - 3, "H", CX + dw - 2, "M", CX - dw + 2, yTop + hem, "H", CX + dw - 2, "M", CX - dw + 2, yBot - 6, "H", CX + dw - 2)) +
      RC("o", CX - dw + 1, yTop - drop, 3, drop + ov, 1) + RC("o", CX + dw - 4, yTop - drop, 3, drop + ov, 1);
    var area = { cx: CX, cy: yTop + 92, w: 26, h: 72, rot: 0 }, svb = "120 " + (yTop - drop - 26) + " 160 " + (drop + hB + 26 + 30);
    var fa = { cx: CX, cy: r1(yTop + hem + 20 + (hB - hem - 60) / 2), w: r1(w * 1.18), h: r1(Math.min(130, hB - hem - 60)), rot: 0 };
    var ba = { cx: fa.cx, cy: fa.cy, w: fa.w, h: fa.h, rot: 0 };
    var views = { front: { vb: vb, area: fa }, back: { vb: vb, area: ba }, side: { vb: svb, area: area } }, names = { front: "Front", back: "Back", side: "Side" };
    var dmm = parseDims(dm), kC = (drop - wd / 2) / .75, hlen = bzLen([CX - half, yTop], [CX - half, yTop - kC], [CX + half, yTop - kC], [CX + half, yTop]) + 2 * ov;
    return { front: front, back: back, v: { side: st }, an: an, vb: vb, dims: dm, views: views, viewNames: names, place: placer(views, names),
      meas: { A: dmm.A, B: dmm.B, C: dmm.C, D: r1(hlen / R), E: r1(2 * dw / R), F: r1(wd / R), G: r1(2 * half / R), H: r1(hem / R), I: r1(ov / R), J: r1(bh / R) } };
  }

  var DSB = { A: 33, B: 42, C: 3.5, D: 6, E: 1, F: .6, G: 150, H: 6 };
  function buildDrawstring() {
    var g = DSB, w = g.A * 2, hB = g.B * R, yTop = 70, yBot = yTop + hB, ch = g.C * R, rc = g.H * R, an = {}, s = "", er = g.E * 2;
    var left = [["M", CX - w, yTop], ["L", CX - w, yBot - rc], ["Q", CX - w, yBot, CX - w + rc, yBot], ["L", CX, yBot]];
    var sil = silh(left, []);
    var xe = w - 12, ye = yTop + ch / 2 + 1;
    var cordL = PD("M", CX - xe, ye, "C", CX - xe - 4, ye + 54, CX - xe + 8, ye + 100, CX - w + 12, yBot - 24);
    var cord = E("cd", both(cordL), ' stroke-width="' + r1(g.F * R) + '"');
    var corner = function (sg) { var x = sg < 0 ? CX - w : CX + w - 22; return RC("tr", x, yBot - 40, 22, 22, 2) + boxX(sg < 0 ? CX - w + 3 : CX + w - 19, yBot - 37, 16, 16); };
    var common = E("o", sil) + E("st", both(PD("M", CX - w + 3.5, yTop + ch + 2, "V", yBot - rc, "Q", CX - w + 3.5, yBot - 3.5, CX - w + rc, yBot - 3.5, "H", CX))) +
      E("st", PD("M", CX - w + 2, yTop + 3, "H", CX + w - 2)) + E("d", PD("M", CX - w, yTop + ch, "H", CX + w)) + E("st", PD("M", CX - w + 2, yTop + ch - 3, "H", CX + w - 2));
    var chan = E("s", PD("M", CX - xe, ye, "H", CX + xe));
    var front = common + chan + corner(-1) + corner(1) + cord + capEyelet(CX - xe, ye, er) + capEyelet(CX + xe, ye, er);
    var back = common + chan + corner(-1) + corner(1) + cord + capEyelet(CX - xe, ye, er) + capEyelet(CX + xe, ye, er) + h.mainLabel(CX, yTop + ch + 12);
    an["Cord channel"] = [CX - w * .45, yTop + ch - 1.5]; an["Eyelets"] = [CX + xe, ye]; an["Drawcords"] = [CX + xe - 6, ye + 62];
    an["Side and bottom seams"] = [CX + w - 3.5, yBot - rc - 30]; an["Cord anchors"] = [CX + w - 11, yBot - 29]; an["Main label"] = [CX, yTop + ch + 18, 1];
    var yA = yTop + 100, dm = dimLine(CX - w, yA, CX + w, yA, "A", CX, yA, 0) + dimLine(CX + w + 14, yTop, CX + w + 14, yBot, "B", CX + w + 14, (yTop + yBot) / 2, 1) + dimLine(CX - w - 14, yTop, CX - w - 14, yTop + ch, "C", CX - w - 14, yTop + ch / 2, 2);
    var vb = "96 " + (yTop - 22) + " 208 " + (hB + 22 + 36);
    var dw = g.D * R / 2, sl = [["M", CX - dw, yTop], ["L", CX - dw, yBot - 12], ["Q", CX - dw, yBot, CX - dw + 12, yBot], ["L", CX, yBot]];
    var side = E("o", silh(sl, [])) + E("st", PD("M", CX - dw + 2, yTop + 3, "H", CX + dw - 2, "M", CX - dw + 2, yTop + ch - 3, "H", CX + dw - 2)) + E("d", PD("M", CX - dw, yTop + ch, "H", CX + dw)) + E("d", PD("M", CX, yTop + ch, "V", yBot - 3), ' stroke-dasharray="4 3"');
    var area = { cx: CX, cy: yTop + ch + 56, w: 16, h: 64, rot: 0 }, svb = "140 " + (yTop - 22) + " 120 " + (hB + 22 + 30);
    var fa = { cx: CX, cy: r1(yTop + ch + 22 + 52), w: r1(w * 1.1), h: 104, rot: 0 }, ba = { cx: fa.cx, cy: fa.cy, w: fa.w, h: fa.h, rot: 0 };
    var views = { front: { vb: vb, area: fa }, back: { vb: vb, area: ba }, side: { vb: svb, area: area } }, names = { front: "Front", back: "Back", side: "Side" }, dmm = parseDims(dm);
    return { front: front, back: back, v: { side: side }, an: an, vb: vb, dims: dm, views: views, viewNames: names, place: placer(views, names),
      meas: { A: dmm.A, B: dmm.B, C: dmm.C, D: r1(2 * dw / R), E: r1(er * 2 / R), F: r1(g.F * R / R), H: r1(rc / R) } };
  }

  var BPB = { A: 30, B: 44, C: 22, D: 15, E: 24, F: 6, G: 4, H: 18, I: 34, J: 20, K: 8 };
  function buildBackpack() {
    var g = BPB, w = g.A * 2, hB = g.B * R, yTop = 84, yBot = yTop + hB, an = {}, rt = 36, rb = 12, pcw = g.E * 2, pch = g.C * R, sPk = g.H * R;
    var left = [["M", CX, yBot], ["L", CX - w + rb, yBot], ["Q", CX - w, yBot, CX - w, yBot - rb], ["L", CX - w, yTop + rt], ["Q", CX - w, yTop, CX - w + rt, yTop], ["L", CX, yTop]];
    var sil = silh(left, []);
    var hdl = loopD(CX, g.K * 2, 8, yTop, g.G * R, 6);
    /* side bottle pockets, behind the body */
    var pk = PD("M", CX - w + 3, yBot - 14 - sPk, "C", CX - w - 8, yBot - 12 - sPk + 2, CX - w - 11, yBot - 12 - sPk + 10, CX - w - 11, yBot - 12 - sPk + 22, "L", CX - w - 11, yBot - 26, "C", CX - w - 11, yBot - 14, CX - w - 4, yBot - 10, CX - w + 8, yBot - 9, "Z");
    var s = E("o", pk) + E("o", mps(pk)) + E("st", both(PD("M", CX - w - 9, yBot - 12 - sPk + 14, "Q", CX - w - 4, yBot - 12 - sPk + 11, CX - w + 3, yBot - 14 - sPk + 9)));
    s += E("o", hdl) + E("o", sil) + E("st", PD("M", CX - w + 12, yBot - 4, "H", CX + w - 12));
    /* main zip: an arch over the top, two pulls */
    var za = PD("M", CX - 54, yTop + 64, "C", CX - 54, yTop + 22, CX - 28, yTop + 12, CX, yTop + 12);
    s += E("zp", both(za)) + E("d", both(PD("M", CX - 58, yTop + 64, "C", CX - 58, yTop + 18, CX - 28, yTop + 7, CX, yTop + 7))) + RC("hw", CX - 12, yTop + 8, 6, 12, 2) + RC("hw", CX + 6, yTop + 8, 6, 12, 2);
    /* front pocket with its zip */
    var py = yBot - 12 - pch, pHalf = pcw;
    var pD = PD("M", CX - pHalf, py + 14, "Q", CX - pHalf, py + 4, CX - pHalf + 10, py + 3, "Q", CX, py - 6, CX + pHalf - 10, py + 3, "Q", CX + pHalf, py + 4, CX + pHalf, py + 14, "V", yBot - 20, "Q", CX + pHalf, yBot - 12, CX + pHalf - 8, yBot - 12, "H", CX - pHalf + 8, "Q", CX - pHalf, yBot - 12, CX - pHalf, yBot - 20, "Z");
    s += E("hf", pD) + E("d2", pD) + E("zp", PD("M", CX - pHalf + 8, py + 9, "Q", CX, py - 1, CX + pHalf - 8, py + 9)) + E("d", PD("M", CX - pHalf + 8, py + 13, "Q", CX, py + 3, CX + pHalf - 8, py + 13)) + RC("hw", CX + pHalf - 24, py + 6, 6, 12, 2);
    s += E("st", PD("M", CX - pHalf + 4, py + 18, "V", yBot - 20, "M", CX + pHalf - 4, py + 18, "V", yBot - 20));
    var front = s;
    /* back: padded panel, two straps, adjusters, label */
    var padD = PD("M", CX - 38, yTop + 40, "Q", CX - 38, yTop + 22, CX - 22, yTop + 22, "H", CX + 22, "Q", CX + 38, yTop + 22, CX + 38, yTop + 40, "V", yTop + 22 + g.I * R - 14, "Q", CX + 38, yTop + 22 + g.I * R, CX + 24, yTop + 22 + g.I * R, "H", CX - 24, "Q", CX - 38, yTop + 22 + g.I * R, CX - 38, yTop + 22 + g.I * R - 14, "Z");
    var pad = E("sh", padD) + E("d2", padD);
    for (var q = 1; q <= 4; q++) pad += E("st", PD("M", CX - 34, yTop + 22 + g.I * R * q / 5, "H", CX + 34));
    var cl = [["M", CX - 20, yTop + 24], ["C", CX - 36, yTop + 74, CX - 48, yTop + 130, CX - 41, yBot - 30]];
    var sw = g.F * R, strap = function (sg) { var a = sg < 0 ? cl : mirO(cl), o1 = shiftX(a, -sw / 2), o2 = shiftX(a, sw / 2), ro = rev(o2); return PD("M", o1[0].slice(1), "C", o1[1].slice(1), "L", o2[1].slice(5, 7), "C", o2[1].slice(3, 5), o2[1].slice(1, 3), o2[0].slice(1), "Z"); };
    var strapMk = function (sg) { var a = sg < 0 ? cl : mirO(cl); return E("o", strap(sg)) + E("st", toD(a)) + E("d", PD("M", a[1][5] - sw / 2 + 2, a[1][6] - 4, "H", a[1][5] + sw / 2 - 2)); };
    var adj = function (sg) { var x = CX + sg * 41; return RC("hw", x - 8, yBot - 34, 16, 11, 2) + E("d2", PD("M", x, yBot - 34, "V", yBot - 23)) + RC("tr", x - 3.5, yBot - 23, 7, 22, 1) + E("st", PD("M", x, yBot - 21, "V", yBot - 3)); };
    var back = E("o", hdl) + E("o", sil) + E("o", pk) + E("o", mps(pk)) + pad + strapMk(-1) + strapMk(1) + adj(-1) + adj(1) + h.mainLabel(CX, yBot - 20) + E("st", PD("M", CX - w + 12, yBot - 4, "H", CX + w - 12));
    back = E("o", pk) + E("o", mps(pk)) + E("o", hdl) + E("o", sil) + pad + strapMk(-1) + strapMk(1) + adj(-1) + adj(1) + h.mainLabel(CX, yBot - 20) + E("st", PD("M", CX - w + 12, yBot - 4, "H", CX + w - 12));
    an["Top handle"] = [CX - 14, yTop - g.G * R * .55]; an["Main zip"] = [CX - 54, yTop + 44]; an["Front pocket and zip"] = [CX - 24, py + 4]; an["Side pockets"] = [CX - w - 8, yBot - 56];
    an["Back panel"] = [CX + 2, yTop + 100, 1]; an["Shoulder straps"] = [CX - 40, yTop + 98, 1]; an["Strap adjusters"] = [CX + 41, yBot - 28, 1]; an["Main label"] = [CX, yBot - 14, 1];
    var yA = yTop + 40, dm = dimLine(CX - w, yA, CX + w, yA, "A", CX, yA, 0) + dimLine(CX + w + 22, yTop, CX + w + 22, yBot, "B", CX + w + 22, (yTop + yBot) / 2, 1) + dimLine(CX + pHalf + 10, py, CX + pHalf + 10, yBot - 12, "C", CX + pHalf + 10, (py + yBot - 12) / 2, 2);
    var vb = "86 " + (yTop - 40) + " 228 " + (hB + 40 + 38);
    /* side: front on the left, bottle pocket low at the front, strap profile at the back */
    var dw = g.D * R / 2, sl = [["M", CX, yBot], ["L", CX - dw + 10, yBot], ["Q", CX - dw, yBot, CX - dw, yBot - 10], ["L", CX - dw, yTop + 22], ["Q", CX - dw, yTop, CX - dw + 22, yTop], ["L", CX, yTop]];
    var sideSil = silh(sl, []);
    var bp = PD("M", CX - dw + 1, yBot - 14 - sPk, "Q", CX - dw + 14, yBot - 14 - sPk - 4, CX + 6, yBot - 14 - sPk + 2, "L", CX + 8, yBot - 18, "Q", CX + 8, yBot - 10, CX - dw + 14, yBot - 9, "L", CX - dw + 1, yBot - 9, "Z");
    var sp = PD("M", CX + dw - 4, yTop + 24, "C", CX + dw + 8, yTop + 74, CX + dw + 10, yTop + 130, CX + dw + 2, yBot - 16);
    var sideMk = E("o", sideSil) + E("o", PD("M", CX + dw - 6, yTop + 24, "C", CX + dw + 6, yTop + 74, CX + dw + 8, yTop + 130, CX + dw, yBot - 16, "L", CX + dw - 12, yBot - 16, "C", CX + dw - 4, yTop + 130, CX + dw - 2, yTop + 74, CX + dw - 14, yTop + 24, "Z")) +
      E("zp", PD("M", CX - dw + 8, yTop + 10, "Q", CX - dw + 2, yTop + 24, CX - dw + 3, yTop + 54)) + E("o", bp) + E("st", PD("M", CX - dw + 4, yBot - 14 - sPk + 5, "Q", CX - dw + 14, yBot - 14 - sPk + 1, CX + 4, yBot - 14 - sPk + 6)) +
      E("o", PD("M", CX - 6, yTop + 1, "L", CX - 6, yTop - 12, "Q", CX - 6, yTop - 16, CX, yTop - 16, "Q", CX + 6, yTop - 16, CX + 6, yTop - 12, "L", CX + 6, yTop + 1, "Z")) + E("st", PD("M", CX - dw + 3, yBot - 4, "H", CX + dw - 14));
    var area = { cx: CX - 4, cy: yTop + 56, w: 34, h: 44, rot: 0 }, svb = "104 " + (yTop - 30) + " 192 " + (hB + 30 + 30);
    var fa = { cx: CX, cy: r1(py + pch * .5 + 4), w: 72, h: 44, rot: 0 }, ba = { cx: CX, cy: yTop + 82, w: 40, h: 36, rot: 0 };
    var views = { front: { vb: vb, area: fa }, back: { vb: vb, area: ba }, side: { vb: svb, area: area } }, names = { front: "Front", back: "Back", side: "Side" }, dmm = parseDims(dm);
    return { front: front, back: back, v: { side: sideMk }, an: an, vb: vb, dims: dm, views: views, viewNames: names, place: placer(views, names),
      meas: { A: dmm.A, B: dmm.B, C: dmm.C, D: r1(2 * dw / R), E: r1(2 * pHalf / R), F: r1(sw / R), G: r1(g.G), H: r1(sPk / R), I: g.I, J: r1(76 / R), K: g.K } };
  }

  var DUB = { A: 55, B: 28, C: 8, D: 25, E: 3.8, F: 2.5, G: 16, H: 20, I: 18, J: 6, K: 49 };
  function buildDuffel() {
    var g = DUB, w = g.A * 2, hB = g.B * R, yTop = 132, yBot = yTop + hB, an = {}, rc = 14, wd = g.F * R, half = g.G * R / 2, drop = g.C * R, ov = 28, bh = 20, sw = g.E * R;
    var left = [["M", CX, yBot], ["L", CX - w + rc, yBot], ["Q", CX - w, yBot, CX - w, yBot - rc], ["L", CX - w, yTop + rc], ["Q", CX - w, yTop, CX - w + rc, yTop], ["L", CX, yTop]];
    var sil = silh(left, []);
    /* shoulder strap standing up between two end clips */
    var sc = [["M", CX - w + 16, yTop - 12], ["C", CX - w + 24, yTop - 74, CX + w - 24, yTop - 74, CX + w - 16, yTop - 12]];
    var o1 = shiftY(sc, -sw / 2), o2 = shiftY(sc, sw / 2);
    var strapD = PD("M", o1[0].slice(1), "C", o1[1].slice(1), "L", o2[1].slice(5, 7), "C", o2[1].slice(3, 5), o2[1].slice(1, 3), o2[0].slice(1), "Z");
    var apexY = bz([0, sc[0][2]], [0, sc[1][2]], [0, sc[1][4]], [0, sc[1][6]], .5)[1];
    var strap = E("o", strapD) + RC("sh", CX - 40, apexY - sw / 2 - 3, 80, sw + 6, 6) + RC("d", CX - 40, apexY - sw / 2 - 3, 80, sw + 6, 6) + E("st", PD("M", CX - 36, apexY, "H", CX + 36));
    var clip1 = function (x) { return RC("hw", x - 5, yTop - 20, 10, 16, 2) + E("d2", PD("M", x, yTop - 4, "V", yTop + 8)); };
    var dring = function (x) { return E("hw", PD("M", x - 5, yTop + 2, "H", x + 5, "V", yTop + 12, "H", x - 5, "Z"), ' stroke-width="1.8"'); };
    var topD = PD("M", CX - g.K * 2, yTop + 9, "H", CX + g.K * 2);
    var zip = E("d", PD("M", CX - g.K * 2, yTop + 5, "H", CX + g.K * 2, "M", CX - g.K * 2, yTop + 13, "H", CX + g.K * 2)) + E("zp", topD) + RC("hw", CX - 22, yTop + 3, 7, 12, 2) + RC("hw", CX + 15, yTop + 3, 7, 12, 2);
    var xo1 = CX - half - wd / 2, xo2 = CX + half + wd / 2;
    var hd = E("o", loopD(CX, half, wd, yTop, drop, ov)) + boxX(xo1, yTop + ov - bh, wd, bh) + boxX(xo2 - wd, yTop + ov - bh, wd, bh);
    var base = E("d", PD("M", CX - w + rc, yBot - g.J * R, "H", CX + w - rc)) + E("st", PD("M", CX - w + rc, yBot - g.J * R + 3, "H", CX + w - rc));
    var ends = E("d", both(PD("M", CX - w + 20, yTop + 2, "V", yBot - 1))) + E("st", both(PD("M", CX - w + 23, yTop + 2, "V", yBot - 1))) + E("st", both(PD("M", CX - w + 17, yTop + 2, "V", yBot - 1)));
    var common = strap + E("o", sil) + ends + base + zip + clip1(CX - w + 16) + clip1(CX + w - 16) + dring(CX - w + 16) + dring(CX + w - 16);
    var front = common + hd, back = common + hd + h.mainLabel(CX - w + 46, yBot - 36);
    an["Top zip"] = [CX - 40, yTop + 9]; an["Carry handles"] = [CX - half, yTop - drop * .45]; an["Shoulder strap and clips"] = [CX - w + 24, yTop - 48]; an["End panel"] = [CX - w + 20, yTop + 60]; an["Base panel"] = [CX + 40, yBot - g.J * R + 1.5]; an["Main label"] = [CX - w + 46, yBot - 30, 1];
    var yA = yBot - 44, dm = dimLine(CX - w, yA, CX + w, yA, "A", CX, yA, 0) + dimLine(CX + w + 14, yTop, CX + w + 14, yBot, "B", CX + w + 14, (yTop + yBot) / 2, 1) + dimLine(CX - half - wd / 2 - 16, yTop - drop, CX - half - wd / 2 - 16, yTop, "C", CX - half - wd / 2 - 16, yTop - drop / 2, 2);
    var vb = "60 " + (yTop - 84) + " 280 " + (hB + 84 + 36);
    /* end panel */
    var dw = g.D * R / 2, pw = g.H * R / 2, ph = g.I * R, pyb = yBot - g.J * R - 8, pyt = pyb - ph;
    var el = [["M", CX, yBot], ["L", CX - dw + rc, yBot], ["Q", CX - dw, yBot, CX - dw, yBot - rc], ["L", CX - dw, yTop + rc], ["Q", CX - dw, yTop, CX - dw + rc, yTop], ["L", CX, yTop]];
    var side = RC("o", CX - 3, yTop - 52, 6, 56, 1.5) + E("o", silh(el, [])) + RC("tr", CX - 5, yTop - 2, 10, 20, 1.5) + E("hw", PD("M", CX - 6, yTop + 10, "H", CX + 6, "V", yTop + 20, "H", CX - 6, "Z"), ' stroke-width="1.8"') +
      RC("o", CX - 31, yTop - drop, 3, drop + 12, 1) + RC("o", CX + 28, yTop - drop, 3, drop + 12, 1) +
      E("hf", PD("M", CX - pw, pyt, "H", CX + pw, "V", pyb, "H", CX - pw, "Z")) + E("d2", PD("M", CX - pw, pyt, "H", CX + pw, "V", pyb, "H", CX - pw, "Z")) + E("zp", PD("M", CX - pw + 6, pyt + 7, "H", CX + pw - 6)) + RC("hw", CX + pw - 18, pyt + 3, 6, 12, 2) +
      E("d", PD("M", CX - dw + rc, yBot - g.J * R, "H", CX + dw - rc)) + E("st", PD("M", CX - dw + rc, yBot - g.J * R + 3, "H", CX + dw - rc)) + BT(CX - pw, pyt + 2, 90, 8) + BT(CX + pw, pyt + 2, 90, 8);
    var area = { cx: CX, cy: r1((pyt + pyb) / 2 + 2), w: 64, h: 44, rot: 0 }, svb = "88 " + (yTop - 92) + " 224 " + (hB + 92 + 30);
    var fa = { cx: CX, cy: r1(yTop + 36 + (hB - 36 - 36) / 2), w: 140, h: r1(hB - 36 - 36 - 6), rot: 0 }, ba = { cx: CX, cy: fa.cy, w: 140, h: fa.h, rot: 0 };
    var views = { front: { vb: vb, area: fa }, back: { vb: vb, area: ba }, side: { vb: svb, area: area } }, names = { front: "Front", back: "Back", side: "Side" }, dmm = parseDims(dm);
    return { front: front, back: back, v: { side: side }, an: an, vb: vb, dims: dm, views: views, viewNames: names, place: placer(views, names),
      meas: { A: dmm.A, B: dmm.B, C: dmm.C, D: r1(2 * dw / R), E: r1(sw / R), F: r1(wd / R), G: r1(2 * half / R), H: r1(2 * pw / R), I: r1(ph / R), J: g.J, K: r1(g.K * 2 * 2 / R) } };
  }

  /* =====================================================================================================
     SHORTS: THR-SR01 chino, SR02 cargo, SR03 fleece, SR04 training
     ===================================================================================================== */
  var SRB = { A: 40, B: 48, C: 27.5, D: 55, E: 28, F: 37, G: 28.5, H: 20, I: 3.5, J: 16, K: 3 };
  var SRADJ = {
    "THR-SR02": { B: 4, C: 2, D: 1, G: 2, H: 4 },
    "THR-SR03": { A: -2, B: -2, C: 1, D: 3, E: 1, F: 1, G: 2.5, H: -3, I: 1.5, J: 1, K: .5 },
    "THR-SR04": { A: -3, B: -3, D: -1, E: -1, F: -1, G: -.5, H: -2, I: .5, J: -1, K: -.5 }
  };
  var SRT = {
    "THR-SR01": { woven: 1 }, "THR-SR02": { woven: 1, cargo: 1 }, "THR-SR03": { knit: 1 }, "THR-SR04": { knit: 1, split: 1 }
  };
  function buildShorts(sku) {
    var g = geo(SRB, SRADJ[sku]), t = SRT[sku] || SRT["THR-SR01"], yT = 26, yC = yT + g.E * R, yH = yT + g.B * R, Jh = g.I * R, an = {}, hemIn = Math.max(6, (g.G - g.C) * R / (1 - 10 / (yH - yC)));
    var inner = function (y) { return CX - hemIn * (y - yC) / (yH - yC); };
    var yTh = yC + 10, th = [inner(yTh) - g.G * R, yTh], hem = [inner(yH) - g.C * R, yH], iHem = [inner(yH), yH];
    var wl = CX - g.A * 2, wr = 400 - wl, hipX = CX - g.D * 2, yHip = yT + 72;
    var pts = [[wl, yT], [hipX, yHip], th, hem];
    var ox = function (y) { for (var i = 0; i < pts.length - 1; i++) if (y >= pts[i][1] && y <= pts[i + 1][1]) return pts[i][0] + (pts[i + 1][0] - pts[i][0]) * (y - pts[i][1]) / (pts[i + 1][1] - pts[i][1]); return pts[pts.length - 1][0]; };
    var left = crOps(pts); left.push(["L", iHem[0], iHem[1]], ["L", CX, yC]);
    var sil = silh(left, []), band = E("d", PD("M", wl - 1, yT + Jh, "H", wr + 1));
    var f = E("o", sil), b = E("o", sil), hy = yH - g.K * R, solve = function (p0, fn, len) { var lo = p0[1] + 4, hi = p0[1] + 220, m, i; for (i = 0; i < 50; i++) { m = (lo + hi) / 2; if (dist(p0, fn(m)) < len) lo = m; else hi = m; } return fn((lo + hi) / 2); };
    var legC = function (y) { return (ox(y) + inner(y)) / 2; }, pocketLen, hemStr = "";
    if (t.woven) {
      f += band + E("st", PD("M", wl + 3, yT + 3, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh - 3, "H", wr - 3));
      [44, 82].forEach(function (dx) { f += h.beltLoop(CX - dx, yT, Jh) + h.beltLoop(CX + dx, yT, Jh); });
      f += E("d", PD("M", CX - 5, yT, "V", yT + Jh)) + CI("hw", CX + 7, yT + Jh / 2, 3.6) + CI("ag", CX + 7, yT + Jh / 2, 1.2);
      var fy = yT + Jh + 56;
      f += E("d", PD("M", CX + 8, yT + Jh, "V", fy - 14, "C", CX + 8, fy - 4, CX + 4, fy, CX, fy, "V", yC)) + E("st", PD("M", CX + 5, yT + Jh + 2, "V", fy - 16, "C", CX + 5, fy - 7, CX + 2, fy - 3, CX - 1, fy - 3)) + E("zp", PD("M", CX + 2.5, yT + Jh + 4, "V", fy - 18));
      var pa = [wl + 28, yT + Jh], pb = solve(pa, function (y) { return [ox(y) + 4, y]; }, g.J * R);
      pocketLen = dist(pa, pb);
      var po = PD("M", pa, "C", pa[0] - 18, pa[1] + 10, pb[0] + 10, pb[1] - 14, pb), po2 = PD("M", pa[0] + 3, pa[1], "C", pa[0] - 14, pa[1] + 12, pb[0] + 12, pb[1] - 10, pb[0] + 2, pb[1] + 3);
      f += E("d", both(po)) + E("st", both(po2)) + h.BTB(pa[0] - 1, pa[1] + 1, 20, 9) + h.BTB(pb[0] + 1, pb[1], 30, 9);
      f += E("s", both(PD("M", pb[0] + 1, pb[1] + 3, "L", pb[0] - 1, pb[1] + 50, "Q", pb[0], pb[1] + 66, pb[0] + 38, pb[1] + 66, "Q", pa[0] + 8, pb[1] + 64, pa[0] + 8, pb[1] - 4)));
      f += E("st", both(PD("M", CX - 2, yC - 24, "V", yC - 4, "M", CX + 2, yC - 24, "V", yC - 4)));
      f += E("s", PD("M", hem[0] + 1, hy, "H", iHem[0] - 1)) + E("s", mps(PD("M", hem[0] + 1, hy, "H", iHem[0] - 1)));
      if (t.cargo) {
        var cx0 = ox(yC + 24) + 12, cy0 = yC + 8, cw = 56, ch2 = 60;
        var cp = PD("M", cx0, cy0, "H", cx0 + cw, "V", cy0 + ch2, "H", cx0, "Z"), flap = PD("M", cx0 - 2, cy0 - 3, "H", cx0 + cw + 2, "V", cy0 + 20, "L", cx0 + cw / 2, cy0 + 26, "L", cx0 - 2, cy0 + 20, "Z");
        f += E("d", both(cp)) + E("d", both(flap)) + E("st", both(PD("M", cx0 + 3, cy0 + 24, "V", cy0 + ch2 - 3, "H", cx0 + cw - 3, "V", cy0 + 24))) + CI("hw", cx0 + cw / 2, cy0 + 16, 3.4) + CI("hw", 400 - cx0 - cw / 2, cy0 + 16, 3.4) + h.BTB(cx0 + 3, cy0 + 22, 45, 8) + h.BTB(cx0 + cw - 3, cy0 + 22, -45, 8);
        an["Cargo pockets"] = [cx0 + 8, cy0 + 44];
      }
      b += band + E("st", PD("M", wl + 3, yT + 3, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh - 3, "H", wr - 3));
      [44, 82].forEach(function (dx) { b += h.beltLoop(CX - dx, yT, Jh) + h.beltLoop(CX + dx, yT, Jh); });
      b += h.beltLoop(CX, yT, Jh) + E("d", PD("M", CX, yT + Jh, "C", CX + 2, yC - 30, CX - 2, yC - 10, CX, yC)) + E("st", PD("M", CX + 3, yT + Jh + 2, "C", CX + 5, yC - 30, CX + 1, yC - 10, CX + 3, yC - 4));
      [-1, 1].forEach(function (sg) {
        var px = CX + sg * 44, py = yT + Jh + 30;
        b += RC("d", px - 22, py, 44, 9, 1) + E("st", PD("M", px - 19, py + 2.5, "H", px + 19, "M", px - 19, py + 6.5, "H", px + 19)) + BT(px - 22, py + 4.5, 90, 11) + BT(px + 22, py + 4.5, 90, 11);
        b += E("s", PD("M", px - 22, py + 9, "V", py + 46, "H", px + 22, "V", py + 9));
      });
      b += E("s", PD("M", hem[0] + 1, hy, "H", iHem[0] - 1)) + E("s", mps(PD("M", hem[0] + 1, hy, "H", iHem[0] - 1))) + h.printLabel(CX, yT + 2);
      an["Waistband"] = [CX - 60, yT + Jh / 2]; an["Waist closure"] = [CX + 7, yT + Jh / 2]; an["Side pockets"] = [(pa[0] + pb[0]) / 2 - 4, (pa[1] + pb[1]) / 2 + 2];
      an["Back pockets and label"] = [CX - 44, yT + Jh + 34, 1];
    } else {
      f += band + E("st", PD("M", wl + 3, yT + 4, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh - 4, "H", wr - 3)) + E("d", PD("M", CX, yT + Jh, "V", yC));
      f += CI("hw", CX - 14, yT + 8, 3.6) + CI("hw", CX + 14, yT + 8, 3.6) + CI("ag", CX - 14, yT + 8, 1.4) + CI("ag", CX + 14, yT + 8, 1.4);
      f += E("cd", PD("M", CX - 14, yT + 8, "C", CX - 18, yT + 30, CX - 10, yT + 52, CX - 13, yT + 76)) + RC("ag", CX - 15, yT + 72, 4, 11, 1.2) + E("cd", PD("M", CX + 14, yT + 8, "C", CX + 18, yT + 28, CX + 10, yT + 46, CX + 13, yT + 66)) + RC("ag", CX + 11, yT + 62, 4, 11, 1.2);
      var ins = 7, p0 = yT + Jh + 14, q0 = [ox(p0) + ins, p0], q1 = solve(q0, function (y) { return [ox(y) + ins, y]; }, g.J * R), p1 = q1[1];
      pocketLen = dist(q0, q1);
      var sp = PD("M", q0, "L", q1);
      f += E("d", both(sp)) + E("st", both(PD("M", q0[0] + 3, q0[1] + 1, "L", q1[0] + 3, q1[1] - 1))) + h.BTB(q0[0], q0[1], 0, 8) + h.BTB(q1[0], q1[1], 0, 8);
      f += E("s", both(PD("M", q1[0], q1[1], "C", q1[0] + 4, p1 + 20, q1[0] + 30, p1 + 24, q1[0] + 40, p1 + 20, "L", CX - 40, p0 + 10)));
      f += E("st", both(PD("M", CX - 2, yC - 24, "V", yC - 4, "M", CX + 2, yC - 24, "V", yC - 4)));
      var hs = function (yy) { return E("st", PD("M", hem[0] + 1, yy, "H", iHem[0] - 1)) + E("st", mps(PD("M", hem[0] + 1, yy, "H", iHem[0] - 1))); };
      f += hs(hy) + (t.split ? "" : hs(hy + 3));
      if (t.split) { var vx = hem[0] + 3; f += E("d", PD("M", vx, yH - 16, "L", vx + 1, yH)) + E("d", mps(PD("M", vx, yH - 16, "L", vx + 1, yH))) + h.BTB(vx, yH - 17, 0, 7); }
      b += band + E("st", PD("M", wl + 3, yT + 4, "H", wr - 3)) + E("st", PD("M", wl + 3, yT + Jh - 4, "H", wr - 3)) + E("d", PD("M", CX, yT + Jh, "V", yC)) + h.printLabel(CX, yT + 22) + E("d", both(sp), ' opacity=".55"') + hs(hy) + (t.split ? "" : hs(hy + 3));
      if (t.split) { var vx2 = hem[0] + 3; b += E("d", PD("M", vx2, yH - 16, "L", vx2 + 1, yH)) + E("d", mps(PD("M", vx2, yH - 16, "L", vx2 + 1, yH))) + h.BTB(vx2, yH - 17, 0, 7); }
      an["Waistband"] = [CX - 52, yT + Jh / 2]; an["Waist closure"] = [CX + 14, yT + 8]; an["Side pockets"] = [(q0[0] + q1[0]) / 2 + 3, (q0[1] + q1[1]) / 2];
      an["Back pockets and label"] = [CX, yT + 30, 1];
    }
    an["Side seam"] = [ox(yC + 4), yC + 4]; an["Inseam and crotch"] = [CX, yC - 14]; an["Hem"] = [(hem[0] + iHem[0]) / 2 - 10, hy + (t.knit && !t.split ? 1.5 : 0)];
    var dm = dimLine(wl, yT - 14, wr, yT - 14, "A", CX, yT - 14, 0) + dimLine(hipX - 40, yT, hipX - 40, yH, "B", hipX - 40, (yT + yH) / 2, 1) + dimLine(hem[0], yH + 14, iHem[0], yH + 14, "C", (hem[0] + iHem[0]) / 2, yH + 14, 2);
    var ty = yC + (yH - yC) * .45, tw = Math.min(56, (inner(ty) - ox(ty)) * .5), thH = r1(Math.min(72, (yH - yC) * .55));
    var thigh = { cx: r1(400 - legC(ty)), cy: r1(ty), w: r1(tw), h: thH, rot: 0 };
    var vbF = "20 0 360 " + (yH + 36 - 0), vbT1 = "170 " + yT + " 190 " + (yH - yT + 40), vbT2 = "40 " + yT + " 190 " + (yH - yT + 40);
    var views = {
      thighL: { vb: vbT1, area: thigh }, thighR: { vb: vbT2, area: h.mirArea(thigh) },
      back: { vb: vbF, area: { cx: CX, cy: yT + Jh + 58, w: r1(g.D * R * .6), h: 84, rot: 0 } },
      waist: { vb: "70 " + (yT - 18) + " 260 80", area: { cx: CX, cy: yT + Jh / 2, w: r1(g.A * R * .9), h: Jh - 4, rot: 0 } }
    };
    var dmm = parseDims(dm);
    return {
      front: f, back: b, an: an, vb: vbF, views: views, dims: dm, bottom: 1, box: { thighL: [400 - legC(ty), ty], thighR: [legC(ty), ty], waist: [CX, yT + Jh / 2] },
      meas: { A: dmm.A, B: dmm.B, C: dmm.C, D: r1((CX - hipX) * 2 / R), E: r1((yC - yT) / R), G: r1((inner(yTh) - th[0]) / R), H: r1((yH - yC) / R), I: r1(Jh / R), J: r1(pocketLen / R), K: r1((yH - hy) / R) }
    };
  }

  /* ---------- registration ---------- */
  var BUILDERS = { cap: buildCap, beanie: buildBeanie, tote: buildTote, drawstring: buildDrawstring, backpack: buildBackpack, duffel: buildDuffel, shorts: buildShorts };
  F.carryMeas = function (kind, sku) { var b = BUILDERS[kind]; var r = b && b(sku); return r && r.meas; };
  F.register("cap", { name: "Cap", bottom: false, build: buildCap });
  F.register("beanie", { name: "Beanie", bottom: false, build: buildBeanie });
  F.register("tote", { name: "Tote bag", bottom: false, build: buildTote });
  F.register("drawstring", { name: "Drawstring bag", bottom: false, build: buildDrawstring });
  F.register("backpack", { name: "Backpack", bottom: false, build: buildBackpack });
  F.register("duffel", { name: "Duffel bag", bottom: false, build: buildDuffel });
  F.register("shorts", { name: "Shorts", bottom: true, build: buildShorts });
  /* wide-leg and utility trousers use the built-in trouser drawing: same letters as the tech pack, in cm */
  F.variants({ "THR-P06": { adj: { G: 6, H: 6, C: 5, D: 2 } }, "THR-P07": { cargo: 1 } });
})();
