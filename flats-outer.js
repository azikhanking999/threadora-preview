/* Threadora flats: kinds for group "outer" (jackets, coats, parkas, knitwear, quarter-zip sweatshirt).
   Registers with Flats.register(kind, spec). One drawing unit is 0.25 cm. The drawing is built from the same
   size M numbers as the POM table in techdata-outer.js (letters A to N), and a check script compares the two. */
(function () {
  var F = window.Flats;
  if (!F || !F.register || !F.h) return;
  var h = F.h, R = h.R, CX = h.CX, r1 = h.r1, PD = h.PD, toD = h.toD, E = h.E, RC = h.RC, CI = h.CI, BT = h.BT, BTB = h.BTB, RT = h.RT,
    both = h.both, mps = h.mps, mirO = h.mirO, rev = h.rev, silh = h.silh, sub = h.sub, mid = h.mid, uCurve = h.uCurve, dimLine = h.dimLine,
    geoTop = h.geoTop, sleeveOps = h.sleeveOps, armD = h.armD, cuffRib = h.cuffRib, hemRibParts = h.hemRibParts, mainLabel = h.mainLabel, careLabel = h.careLabel, mirArea = h.mirArea;

  /* every sku gets its own cache slot in the engine */
  function slots(map) { var o = {}; Object.keys(map).forEach(function (k) { o[k] = {}; }); F.variants(o); }
  function pick(map, sku, dflt) { return map[sku] ? sku : dflt; }

  /* ---------- shared helpers ---------- */
  function bez(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
  }
  function ucHalf(halfW, yTop, depth) { var xl = CX - halfW; return [[xl, yTop], [xl, yTop + depth * .6], [CX - halfW * .5, yTop + depth], [CX, yTop + depth]]; }
  function ucAt(c, t) { return bez(c[0], c[1], c[2], c[3], t); }
  /* wale lines across a rib band between two half curves (left half, mirrored) */
  function wales(bot, top, n) {
    var a = [];
    for (var i = 1; i < n; i++) { var t = i / n, p = ucAt(bot, t), q = ucAt(top, t); a.push("M", p, "L", q); }
    return '<g opacity=".4">' + E("d", both(PD(a))) + "</g>";
  }
  function sleeveVB(o) { /* viewBox around the viewer-right sleeve */
    var pts = [o.S, o.T, o.B, o.U].map(function (p) { return [400 - p[0], p[1]]; });
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs) - 26, x1 = Math.max.apply(null, xs) + 26, y0 = Math.min.apply(null, ys) - 26, y1 = Math.max.apply(null, ys) + 26;
    return [r1(x0), r1(y0), r1(x1 - x0), r1(y1 - y0)].join(" ");
  }
  function sleeveArea(o, g, wAcross, hAlong, along) {
    var base = mid(o.S, o.U), c = [base[0] + (o.M[0] - base[0]) * along, base[1] + (o.M[1] - base[1]) * along];
    return { cx: r1(400 - c[0]), cy: r1(c[1]), w: wAcross, h: hAlong, rot: r1(g.alpha - 90) };
  }
  function mkViews(o, g, vb, fa, ba, sl) {
    var rv = sleeveVB(o), lv = rv.split(" ").map(Number); lv[0] = r1(400 - lv[0] - lv[2]);
    return { front: { vb: vb, area: fa }, back: { vb: vb, area: ba }, sleeveL: { vb: rv, area: sl }, sleeveR: { vb: lv.join(" "), area: mirArea(sl) } };
  }
  function dimsOuter(o, g, yBot) {
    var yA = o.U[1] + 10;
    return dimLine(CX - o.ch, yA, CX + o.ch, yA, "A", CX, yA, 0) + dimLine(396, o.yT, 396, o.yH, "B", 396, (o.yT + o.yH) / 2, 1) +
      dimLine(o.S[0], o.S[1] + 20, 400 - o.S[0], o.S[1] + 20, "C", CX - 76, o.S[1] + 20, 2);
  }
  function mk(base, adj) { var g = {}, k; for (k in base) g[k] = base[k]; for (k in (adj || {})) if (g[k] !== undefined) g[k] += adj[k]; return g; }
  function cuffMid(o, Rc) { return mid(sub(o.T, o.us, Rc / 2), sub(o.B, o.us, Rc / 2)); }
  function cuffBind(o, Rc) { /* bound or plain turned edge on the sleeve opening, both sleeves */
    var a = sub(o.T, o.us, Rc), b = sub(o.B, o.us, Rc), a2 = sub(o.T, o.us, Rc - 3.5), b2 = sub(o.B, o.us, Rc - 3.5);
    return E("d", both(PD("M", a, "L", b))) + E("st", both(PD("M", a2, "L", b2)));
  }
  /* centre front zip: tape lines, teeth, garage slider and pull, bottom stop */
  function zipFront(yTop, yBot) {
    return E("d", PD("M", CX - 3.6, yTop, "V", yBot, "M", CX + 3.6, yTop, "V", yBot)) + E("zp", PD("M", CX, yTop + 20, "V", yBot - 16)) +
      RC("hw", CX - 5, yTop + 3, 10, 14, 3) + RC("hw", CX - 2.8, yTop + 18, 5.6, 13, 2.5) + RC("hw", CX - 4.5, yBot - 17, 9, 10, 2);
  }
  /* welt pocket opening from p0 down to p1 (left side), mirrored; zipped or plain with bar tacks */
  function welt(p0, p1, zipped) {
    var dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, w = 3.4;
    var q0 = [p0[0] - nx * w, p0[1] - ny * w], q1 = [p1[0] - nx * w, p1[1] - ny * w];
    var s = E("d", both(PD("M", p0, "L", p1, "L", q1, "L", q0, "Z")));
    var ang = Math.atan2(dy, dx) * 180 / Math.PI;
    s += BTB((p0[0] + q0[0]) / 2, (p0[1] + q0[1]) / 2, ang - 90, 8) + BTB((p1[0] + q1[0]) / 2, (p1[1] + q1[1]) / 2, ang - 90, 8);
    if (zipped) {
      var m0 = mid(p0, q0), m1 = mid(p1, q1);
      s += E("zp", both(PD("M", m0[0] + ux * 3, m0[1] + uy * 3, "L", m1[0] - ux * 3, m1[1] - uy * 3))) + E("hw", both(PD("M", m0[0] + ux * 4, m0[1] + uy * 4, "L", m0[0] + ux * 11, m0[1] + uy * 11)));
    }
    return s;
  }
  function weltAnchor(p0, p1) { return [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]; }

  /* ============================================================
     jacket-zip: track jacket JK02, bomber JK03, fleece zip jacket JK05
     ============================================================ */
  var JZ = {
    "THR-JK02": { A: 56, B: 68, C: 47, D: 24, E: 63, F: 9.5, H: 50, I: 18, J: 6.5, K: 6.5, L: 6.5, N: 16, jd: 4, sd: 4, alpha: 62, bow: 10, bt: 10, bb: 6, collar: "stand", trim: "rib", pk: "zip" },
    "THR-JK03": { A: 58, B: 60, C: 49, D: 25, E: 64, F: 9, H: 46, I: 18, J: 7, K: 6.5, L: 7, N: 17, jd: 4, sd: 4.5, alpha: 62, bow: 10, bt: 10, bb: 6, collar: "rib", trim: "rib", pk: "slant" },
    "THR-JK05": { A: 57, B: 67, C: 48, D: 25, E: 62, F: 11, H: 54, I: 18, J: 6, K: 2.5, L: 2.5, N: 16, jd: 4, sd: 4, alpha: 62, bow: 10, bt: 10, bb: 6, collar: "stand", trim: "bind", pk: "zip" }
  };
  slots(JZ);
  function buildJZ(sku) {
    var g = JZ[pick(JZ, sku, "THR-JK02")], an = {}, jd = g.jd * R, hc = g.J * R, kd = 9;
    var yT = hc + 30; g = mk(g); g.yT = yT;
    var o = geoTop(g), nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, ch = o.ch, hh = o.hh, rib = g.trim === "rib";
    var Rh = g.K * R, Rc = g.L * R, ysm = yH - Rh;
    var left = sleeveOps(o, g);
    if (rib) left = left.concat(g.collar === "rib" ? [["L", CX - ch, ysm - 46], ["L", CX - hh, ysm]] : [["L", CX - ch, ysm - 14], ["L", CX - hh, ysm]], [["L", CX - hh, yH], ["L", CX, yH]]);
    else left = left.concat([["L", CX - hh, yH], ["L", CX, yH]]);
    var sil = silh(left, []);
    /* collar: stand collar in self fabric, or 1x1 rib collar */
    var bot = ucHalf(nh, yT, jd), top = ucHalf(nh - 6, yT - hc, jd);
    var bCurve = uCurve(nh, yT, jd), tCurve = uCurve(nh - 6, yT - hc, jd), tr = rev(tCurve);
    var collarPath = toD(bCurve.concat([["L", CX + nh - 6, yT - hc]]).concat(tr.slice(1))) + " Z";
    var arc = [["Q", CX, yT - hc - 16, CX - nh + 6, yT - hc]];
    var inner = toD(tCurve.concat([["Q", CX, yT - hc - 16, CX - nh + 6, yT - hc]])) + " Z";
    var f = E("o", sil);
    f += E("hf", inner) + E("in", inner) + E("d2", toD([["M", CX + nh - 6, yT - hc]].concat(arc)));
    f += E("o", collarPath);
    if (g.collar === "rib") f += E("sh", collarPath) + wales(bot, top, 12); else f += E("st", toD(uCurve(nh - 8, yT - hc + 5, jd)));
    f += E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 3, N[1] + 5, "L", S[0] + 6, S[1] + 5)));
    var cuff;
    if (rib) { f += hemRibParts(hh, ysm, yH, Rh) + cuffRib(o, Rc); }
    else { var yb = yH - Rh; f += E("d", PD("M", CX - hh, yb, "H", CX + hh)) + E("st", PD("M", CX - hh + 2, yb + 3.5, "H", CX + hh - 2)) + cuffBind(o, Rc); }
    f += careLabel(ch, yH - Rh - 14);
    /* pockets */
    var y0, p0, p1, plen = g.N * R;
    if (g.pk === "zip") { y0 = yT + g.B * R * .46; p0 = [CX - 70, y0]; p1 = [p0[0] - 8, y0 + Math.sqrt(plen * plen - 64)]; }
    else { y0 = yT + g.B * R * .46; var ang = 24 * Math.PI / 180; p0 = [CX - 50, y0]; p1 = [p0[0] - Math.sin(ang) * plen, y0 + Math.cos(ang) * plen]; }
    f += welt(p0, p1, g.pk === "zip");
    /* front zip to the collar top */
    var zt = yT + jd - hc; f += zipFront(zt, yH);
    /* back */
    var bb = uCurve(nh, yT, kd), bt2 = ucHalf(nh, yT, kd);
    var backCollar = toD(bb.concat([["L", CX + nh - 6, yT - hc]], [["Q", CX, yT - hc - 12, CX - nh + 6, yT - hc]])) + " Z";
    var b = E("o", sil) + E("o", backCollar);
    if (g.collar === "rib") b += E("sh", backCollar) + wales(bt2, ucHalf(nh - 6, yT - hc - 3, kd), 12); else b += E("st", toD([["M", CX - nh + 9, yT - hc + 5], ["Q", CX, yT - hc - 7, CX + nh - 9, yT - hc + 5]]));
    b += E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 3, N[1] + 5, "L", S[0] + 6, S[1] + 5)));
    b += rib ? hemRibParts(hh, ysm, yH, Rh) + cuffRib(o, Rc) : E("d", PD("M", CX - hh, yH - Rh, "H", CX + hh)) + E("st", PD("M", CX - hh + 2, yH - Rh + 3.5, "H", CX + hh - 2)) + cuffBind(o, Rc);
    b += mainLabel(CX, yT + kd + 9);
    /* anchors */
    var cm = ucAt(bot, .5), ct = ucAt(top, .5), pm = weltAnchor(p0, p1);
    an["Collar"] = [400 - (cm[0] + ct[0]) / 2, (cm[1] + ct[1]) / 2]; an["Front zip"] = [CX + 3.6, yT + 100];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 5]; an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2];
    an["Side seam"] = [CX - ch, ysm - 60]; an["Hand pockets"] = [400 - pm[0] + 4, pm[1]];
    an["Cuff"] = cuffMid(o, Rc); an["Hem"] = [CX + hh * .5, rib ? (ysm + yH) / 2 : yH - Rh + 3.5]; an["Main label"] = [CX, yT + kd + 15, 1];
    /* print areas */
    var fa = { cx: CX + 54, cy: r1(yT + 92), w: 76, h: 60, rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 48 + ysm - 16) / 2), w: r1(g.A * R * .62), h: r1(ysm - 16 - (yT + 48)), rot: 0 };
    var vb = "-30 0 460 " + Math.ceil(yH + 44);
    return { front: f, back: b, an: an, vb: vb, views: mkViews(o, g, vb, fa, ba, sleeveArea(o, g, 30, 100, .5)), dims: dimsOuter(o, g), geo: g, ys: { yT: yT, yH: yH, ysm: ysm },
      box: { chest: [CX + 42, yT + 70], neck: [CX - 22, yT - 36] } };
  }
  F.register("jacket-zip", { name: "Zip jacket", bottom: false, build: buildJZ });

  /* x on the armhole seam curve at a given y (left side), same curve as armD */
  function armX(o, g, y) {
    var S = o.S, U = o.U, b = g.bow, p1 = [S[0] + (U[0] - S[0]) * .2 + b, S[1] + (U[1] - S[1]) * .25], p2 = [S[0] + (U[0] - S[0]) * .7 + b * .9, S[1] + (U[1] - S[1]) * .75], lo = 0, hi = 1, p;
    for (var i = 0; i < 30; i++) { var t = (lo + hi) / 2; p = bez(S, p1, p2, U, t); if (p[1] < y) lo = t; else hi = t; }
    return p[0];
  }
  function dot2(x, y, r) { return CI("hw", x, y, r) + CI("hw", 400 - x, y, r); }
  function buttonAt(x, y, r) { return CI("hw", x, y, r) + CI("ag", x - r * .35, y - r * .3, .9) + CI("ag", x + r * .35, y + r * .3, .9); }
  function snapAt(x, y) { return CI("hw", x, y, 3.6) + CI("ag", x, y, 1.3); }
  function offsetLine(a, b, k, side) { /* line a-b moved by k units to its left (side 1) or right (-1) */
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L * k * side, ny = dx / L * k * side;
    return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]];
  }
  /* point (shirt-type) collar, front view with the neck opening, and the same collar seen from the back */
  function pointCollar(nh, yT, hc, jd, np, kd) {
    var a = [CX - nh + 3, yT - hc], o1 = [CX - nh - 5, yT + 3], t = [CX - 8, yT + jd + np], m = [CX, yT + jd - 8], a2 = [CX + nh - 3, yT - hc];
    var inn = PD("M", a, "Q", CX, yT - hc - 14, a2, "L", m, "Z");
    var leaf = PD("M", a, "L", o1, "L", t, "L", m, "Z");
    var s = E("hf", inn) + E("in", inn) + E("d2", PD("M", a, "Q", CX, yT - hc - 14, a2)) + E("o", both(leaf));
    var ol = offsetLine(o1, t, 4, 1);
    s += E("st", both(PD("M", ol[0][0] + 1, ol[0][1] + 2, "L", ol[1][0] - 2, ol[1][1] - 3)));
    var back = E("o", PD("M", a, "Q", CX, yT - hc - 12, a2, "L", 400 - o1[0], o1[1], "Q", CX, yT + kd + 22, o1, "Z")) + E("st", PD("M", a[0] + 4, a[1] + 6, "Q", CX, yT - hc - 4, a2[0] - 4, a2[1] + 6));
    return { front: s, back: back, tip: t, o1: o1, m: m, a: a };
  }

  /* ============================================================
     jacket-coach: coach jacket JK01 and work jacket JK04
     ============================================================ */
  var JC = {
    "THR-JK01": { A: 58, B: 71, C: 49, D: 25, E: 64, F: 9, H: 57, I: 19, J: 5.5, K: 5, L: 3, M: 15, N: 6.5, jd: 4, sd: 4, alpha: 62, bow: 10, bt: 10, bb: 6, cuff: "elastic", btn: "snap", pky: .46, chest: 0 },
    "THR-JK04": { A: 60, B: 70, C: 50, D: 26, E: 65, F: 12, H: 58, I: 19, J: 6.5, K: 6.5, L: 3.5, M: 17, N: 6.5, jd: 4, sd: 4, alpha: 62, bow: 10, bt: 10, bb: 6, cuff: "button", btn: "snap", pky: .58, chest: 1 }
  };
  slots(JC);
  function buildJC(sku) {
    var g = JC[pick(JC, sku, "THR-JK01")], an = {}, jd = g.jd * R, hc = g.J * R, np = g.N * R, kd = 9;
    var yT = hc + 34; g = mk(g); g.yT = yT;
    var o = geoTop(g), nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, ch = o.ch, hh = o.hh, Rc = g.K * R, Hd = g.L * R;
    var left = sleeveOps(o, g).concat([["L", CX - hh, yH], ["L", CX, yH]]);
    var sil = silh(left, []);
    var pc = pointCollar(nh, yT, hc, jd, np, kd), tip = pc.tip;
    var f = E("o", sil) + pc.front;
    f += E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 6, N[1] + 8, "L", S[0] + 6, S[1] + 5)));
    var btn = g.btn === "snap", n = 5, y1 = tip[1] + 16, y2 = yH - 30;
    f += E("d", PD("M", CX - 6, tip[1] - 1, "V", yH)) + E("st", PD("M", CX - 9.5, tip[1] + 1, "V", yH - Hd - 2)) + E("s", PD("M", CX + 6, tip[1] - 1, "V", yH));
    for (var i = 0; i < n; i++) { var yy = y1 + (y2 - y1) * i / (n - 1); f += btn ? snapAt(CX, yy) : buttonAt(CX, yy, 4.2); }
    /* hem and cuffs */
    var hy = yH - Hd;
    f += E("st", PD("M", CX - hh + 2, hy, "H", CX + hh - 2));
    if (!btn) f += E("st", PD("M", CX - hh + 2, hy + 3.2, "H", CX + hh - 2));
    var cc = cuffMid(o, Rc), cbx;
    if (g.cuff === "elastic") f += cuffRib(o, Rc);
    else {
      var a1 = sub(o.T, o.us, Rc), b1 = sub(o.B, o.us, Rc), a2 = sub(o.T, o.us, Rc - 3), b2 = sub(o.B, o.us, Rc - 3);
      f += E("d", both(PD("M", a1, "L", b1))) + E("st", both(PD("M", a2, "L", b2)));
      cbx = [cc[0] + o.nn[0] * g.F * 1.1, cc[1] + o.nn[1] * g.F * 1.1]; f += dot2(cbx[0], cbx[1], 3.6) + CI("ag", cbx[0], cbx[1], 1.2) + CI("ag", 400 - cbx[0], cbx[1], 1.2);
    }
    f += careLabel(ch, yH - 14);
    /* pockets */
    var y0 = yT + g.B * R * g.pky, plen = g.M * R, ang = 20 * Math.PI / 180, p0 = [CX - 62, y0], p1 = [p0[0] - Math.sin(ang) * plen, y0 + Math.cos(ang) * plen];
    f += welt(p0, p1, false);
    var chestA = null;
    if (g.chest) {
      var x0 = CX - 78, cy0 = yT + 84, w = 52, hgt = 58;
      var flap = PD("M", x0 - 2, cy0 - 3, "H", x0 + w + 2, "V", cy0 + 20, "L", x0 + w / 2, cy0 + 27, "L", x0 - 2, cy0 + 20, "Z");
      f += E("d", both(PD("M", x0, cy0 + 22, "V", cy0 + hgt, "H", x0 + w, "V", cy0 + 22))) + E("d", both(flap)) + E("st", both(PD("M", x0 + 3, cy0 + 24, "V", cy0 + hgt - 3, "H", x0 + w - 3, "V", cy0 + 24)));
      f += buttonAt(x0 + w / 2, cy0 + 15, 3.6) + buttonAt(400 - x0 - w / 2, cy0 + 15, 3.6) + BTB(x0 + 3, cy0 + 24, 90, 8) + BTB(x0 + w - 3, cy0 + 24, 90, 8);
      chestA = [x0 + w / 2, cy0 + 40];
    }
    /* back with yoke */
    var yy0 = yT + 62, xl = armX(o, g, yy0), b = E("o", sil) + pc.back;
    b += E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 6, N[1] + 8, "L", S[0] + 6, S[1] + 5)));
    b += E("d", PD("M", xl, yy0, "Q", CX, yy0 + 7, 400 - xl, yy0)) + E("st", PD("M", xl + 2, yy0 + 3.5, "Q", CX, yy0 + 10.5, 400 - xl - 2, yy0 + 3.5));
    b += E("st", PD("M", CX - hh + 2, hy, "H", CX + hh - 2));
    if (!btn) b += E("st", PD("M", CX - hh + 2, hy + 3.2, "H", CX + hh - 2));
    if (g.cuff === "elastic") b += cuffRib(o, Rc); else { var q1 = sub(o.T, o.us, Rc), q2 = sub(o.B, o.us, Rc); b += E("d", both(PD("M", q1, "L", q2))) + E("st", both(PD("M", sub(o.T, o.us, Rc - 3), "L", sub(o.B, o.us, Rc - 3)))); }
    b += mainLabel(CX, yT + kd + 14);
    /* anchors */
    an["Collar"] = [400 - (CX - nh * .55), yT - hc * .15]; an["Front closure"] = [CX - 6, tip[1] + 100];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 5]; an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2];
    an["Side seam"] = [CX - ch, yH - 100]; an["Pockets"] = chestA ? [400 - chestA[0], chestA[1] - 4] : [400 - weltAnchor(p0, p1)[0] + 4, weltAnchor(p0, p1)[1]];
    an["Cuff"] = cc; an["Hem"] = [CX + hh * .5, hy + 1.6]; an["Back yoke"] = [CX - 50, yy0 + 5, 1]; an["Main label"] = [CX, yT + kd + 20, 1];
    var fa = g.chest ? { cx: CX + 56, cy: r1(yT + 56), w: 66, h: 42, rot: 0 } : { cx: CX + 58, cy: r1(yT + 92), w: 70, h: 64, rot: 0 };
    var ba = { cx: CX, cy: r1((yy0 + 20 + yH - 30) / 2), w: r1(g.A * R * .62), h: r1(yH - 30 - (yy0 + 20)), rot: 0 };
    var vb = "-30 0 460 " + Math.ceil(yH + 44);
    return { front: f, back: b, an: an, vb: vb, views: mkViews(o, g, vb, fa, ba, sleeveArea(o, g, 30, 100, .5)), dims: dimsOuter(o, g), geo: g, ys: { yT: yT, yH: yH },
      box: { chest: [CX + 46, yT + 66], neck: [CX - 22, yT - hc - 6] } };
  }
  F.register("jacket-coach", { name: "Coach jacket", bottom: false, build: buildJC });

  function backCollar(nh, yT, hc, kd, spread) {
    var a = [CX - nh + 4, yT - hc], a2 = [CX + nh - 4, yT - hc], o1 = [CX - nh - spread, yT + 2];
    return E("o", PD("M", a, "Q", CX, yT - hc - 12, a2, "L", 400 - o1[0], o1[1], "Q", CX, yT + kd + 20, o1, "Z")) + E("st", PD("M", a[0] + 4, a[1] + 6, "Q", CX, yT - hc - 4, a2[0] - 4, a2[1] + 6));
  }
  function epaulette(N, S, sideK) { /* strap along the shoulder seam, left side, with a button at the neck end */
    var dx = S[0] - N[0], dy = S[1] - N[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, nx = uy, ny = -ux;
    var a = [N[0] + ux * L * .22, N[1] + uy * L * .22], b = [N[0] + ux * L * .9, N[1] + uy * L * .9], k0 = 4, k1 = 4 + sideK;
    var p = [[a[0] + nx * k0, a[1] + ny * k0], [b[0] + nx * k0, b[1] + ny * k0], [b[0] + nx * k1, b[1] + ny * k1], [a[0] + nx * k1, a[1] + ny * k1]];
    var bx = a[0] + ux * 8 + nx * (k0 + k1) / 2, by = a[1] + uy * 8 + ny * (k0 + k1) / 2;
    return E("d", both(PD("M", p[0], "L", p[1], "L", p[2], "L", p[3], "Z"))) + buttonAt(bx, by, 3.2) + buttonAt(400 - bx, by, 3.2);
  }

  /* ============================================================
     coat: wool-blend overcoat CT01 and trench coat CT03
     ============================================================ */
  var CO = {
    "THR-CT01": { A: 58, B: 102, C: 46, D: 25, E: 64, F: 15, H: 62, I: 19, J: 10.5, K: 26, L: 18, M: 5, sd: 4.5, alpha: 63, bow: 10, bt: 10, bb: 6, db: 0 },
    "THR-CT03": { A: 60, B: 98, C: 47, D: 26, E: 65, F: 14, H: 66, I: 19, J: 11.5, K: 24, L: 17, M: 6, sd: 4.5, alpha: 63, bow: 10, bt: 10, bb: 6, db: 1 }
  };
  slots(CO);
  function buildCoat(sku) {
    var g = CO[pick(CO, sku, "THR-CT01")], an = {}, hc = g.M * R, kd = 9, db = !!g.db;
    var yT = hc + 36; g = mk(g); g.yT = yT;
    var o = geoTop(g), nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, ch = o.ch, hh = o.hh, us = o.us;
    var left = sleeveOps(o, g).concat([["L", CX - hh, yH], ["L", CX, yH]]);
    var sil = silh(left, []);
    var edgeX = function (y) { return CX - (ch + (hh - ch) * (y - U[1]) / (yH - U[1])); };
    /* collar and lapel (left half, mirrored) */
    var lw = g.J * R, a = [CX - nh + 4, yT - hc], a2 = [CX + nh - 4, yT - hc], Np = [CX - nh + 4, yT + 12];
    var bp = db ? [CX - 14, yT + 150] : [CX - 4, yT + 158], rl = Math.sqrt(Math.pow(bp[0] - Np[0], 2) + Math.pow(bp[1] - Np[1], 2)), ly = yT + 58;
    var lp = [Np[0] + (bp[0] - Np[0]) * (ly - Np[1]) / (bp[1] - Np[1]) - lw * rl / (bp[1] - Np[1]), ly], nv = [lp[0] + 22, yT + 46], ct = [nv[0] - 16, yT + 34], c1 = [CX - nh - 6, yT + 2];
    var lapel = PD("M", Np, "L", nv, "L", lp, "L", bp, "Z"), collar = PD("M", a, "L", c1, "L", ct, "L", nv, "L", Np, "Z");
    var vopen = PD("M", a, "Q", CX, yT - hc - 14, a2, "L", 400 - Np[0], Np[1], "L", 400 - bp[0], bp[1], "L", bp, "L", Np, "Z");
    var f = E("o", sil);
    /* trench: storm flap on the right chest (viewer left), drawn under the lapel */
    var sfa = null;
    if (db) {
      var fy0 = yT + 30, fy1 = yT + 100, xa = armX(o, g, fy1 - 8) + 3, xb = armX(o, g, fy0) + 4;
      var sf = PD("M", xb, fy0, "L", CX - 56, fy0 + 4, "L", CX - 56, fy1 - 10, "L", CX - 74, fy1 + 2, "L", xa, fy1 - 8, "Z");
      f += E("hf", sf) + E("d", sf) + E("st", PD("M", xb + 3, fy0 + 5, "L", CX - 59, fy0 + 8, "L", CX - 59, fy1 - 14, "L", CX - 74, fy1 - 4, "L", xa + 3, fy1 - 12)) + buttonAt(CX - 74, fy1 - 10, 3.4);
      sfa = [CX - 66, fy0 + 40];
    }
    f += E("hf", vopen) + E("in", vopen) + E("d2", PD("M", a, "Q", CX, yT - hc - 14, a2));
    f += E("o", both(lapel)) + E("o", both(collar));
    f += E("d", both(PD("M", Np, "L", nv))) + E("st", both(PD("M", c1[0] + 3, c1[1] + 4, "L", ct[0] + 3, ct[1] - 3, "L", nv[0] + 1, nv[1] - 5))) + E("st", both(PD("M", nv[0] + 2, nv[1] + 6, "L", lp[0] + 4, lp[1] + 2, "L", bp[0] - 5, bp[1] - 6)));
    f += E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 2, N[1] + 6, "L", S[0] + 6, S[1] + 5)));
    if (db) f += epaulette(N, S, 18);
    /* front closure */
    var bys;
    if (!db) {
      f += E("d", PD("M", bp[0], bp[1], "V", yH)); bys = [yT + 158, yT + 228, yT + 298];
      bys.forEach(function (y) { f += buttonAt(CX + 4, y, 4.4); });
      f += E("st", PD("M", bp[0] + 3.5, bp[1] + 4, "V", yH - 6));
    } else {
      f += E("d", PD("M", CX + 40, bp[1] + 4, "V", yH)) + E("st", PD("M", CX + 36.5, bp[1] + 8, "V", yH - 6)) + E("s", PD("M", CX - 40, bp[1] + 4, "V", yH));
      bys = [yT + 146, yT + 196, yT + 246];
      bys.forEach(function (y) { f += buttonAt(CX - 24, y, 4.4) + buttonAt(CX + 24, y, 4.4); });
    }
    /* pockets */
    var py = yT + g.B * R * .62, pl = g.L * R, pa;
    if (!db) {
      var x0 = CX - 100;
      f += E("d", both(PD("M", x0, py, "H", x0 + pl, "V", py + 24, "H", x0, "Z"))) + E("st", both(PD("M", x0 + 3, py + 3, "H", x0 + pl - 3, "V", py + 21, "H", x0 + 3, "Z"))) + BTB(x0 + 2, py + 1, 90, 7) + BTB(x0 + pl - 2, py + 1, 90, 7);
      f += E("s", both(PD("M", x0 + 2, py + 24, "V", py + 56, "H", x0 + pl - 2, "V", py + 24)));
      pa = [400 - (x0 + pl / 2), py + 12];
    } else {
      var q0 = [CX - 70, py - 10], q1 = [q0[0] - Math.sin(.3) * pl, q0[1] + Math.cos(.3) * pl];
      f += welt(q0, q1, false); pa = [400 - weltAnchor(q0, q1)[0] + 4, weltAnchor(q0, q1)[1]];
    }
    /* belt and buckle (trench) */
    if (db) {
      var yb = yT + g.B * R * .5, bw = Math.abs(edgeX(yb)) , xe = CX - (ch + (hh - ch) * (yb - U[1]) / (yH - U[1]));
      f += E("o", PD("M", xe + 1, yb, "H", 400 - xe - 1, "V", yb + 20, "H", xe + 1, "Z")) + E("st", PD("M", xe + 4, yb + 4, "H", 396 - xe)) + E("st", PD("M", xe + 4, yb + 16, "H", 396 - xe));
      f += RC("tr", xe - 1, yb - 2, 8, 24, 1.5) + RC("tr", 400 - xe - 7, yb - 2, 8, 24, 1.5);
      f += RC("hw", CX - 6, yb - 3, 22, 26, 3) + E("d", PD("M", CX + 5, yb, "V", yb + 20)) + E("d", PD("M", CX - 4, yb + 10, "H", CX + 5)) + E("o", PD("M", CX + 12, yb + 3, "H", CX + 60, "L", CX + 70, yb + 11, "L", CX + 60, yb + 19, "H", CX + 12, "Z")) + E("st", PD("M", CX + 16, yb + 7, "H", CX + 58, "M", CX + 16, yb + 15, "H", CX + 58));
    }
    /* hem with lining edge */
    var hy = yH - 5;
    f += E("st", PD("M", CX - hh + 2, hy, "H", CX + hh - 2)) + E("s", PD("M", CX - hh + 3, yH - 22, "H", CX + hh - 3));
    /* cuffs */
    var cc = cuffMid(o, 12);
    f += E("st", both(PD("M", sub(o.T, us, 8), "L", sub(o.B, us, 8))));
    if (!db) {
      for (var i = 0; i < 4; i++) { var bpz = [o.T[0] - us[0] * (16 + i * 10) + o.nn[0] * 9, o.T[1] - us[1] * (16 + i * 10) + o.nn[1] * 9]; f += buttonAt(bpz[0], bpz[1], 3) + buttonAt(400 - bpz[0], bpz[1], 3); }
      f += E("d", both(PD("M", sub(o.T, us, 4).map(function (v, k) { return v + o.nn[k] * 9; }), "L", sub(o.T, us, 62).map(function (v, k) { return v + o.nn[k] * 9; }))), ' opacity=".6"');
    } else {
      var s1 = sub(o.T, us, 20), s2 = sub(o.B, us, 20), s3 = sub(o.T, us, 38), s4 = sub(o.B, us, 38), sm = mid(mid(s1, s2), mid(s3, s4));
      f += E("o", both(PD("M", s1, "L", s2, "L", s4, "L", s3, "Z"))) + E("st", both(PD("M", mid(s1, s3), "L", mid(s2, s4))));
      f += RC("hw", sm[0] - 6, sm[1] - 7, 12, 14, 2, "rotate(" + r1(g.alpha - 90) + " " + r1(sm[0]) + " " + r1(sm[1]) + ")") + RC("hw", 400 - sm[0] - 6, sm[1] - 7, 12, 14, 2, "rotate(" + r1(90 - g.alpha) + " " + r1(400 - sm[0]) + " " + r1(sm[1]) + ")");
    }
    f += careLabel(ch, yH - 30);
    /* back */
    var vt = yH - g.K * R, b = E("o", sil) + backCollar(nh, yT, hc, kd, 6);
    b += E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 2, N[1] + 6, "L", S[0] + 6, S[1] + 5))) + E("st", PD("M", CX - hh + 2, hy, "H", CX + hh - 2)) + E("s", PD("M", CX - hh + 3, yH - 22, "H", CX + hh - 3)) + E("st", both(PD("M", sub(o.T, us, 8), "L", sub(o.B, us, 8))));
    if (db) { b += epaulette(N, S, 18); }
    b += E("d", PD("M", CX, yT + kd + 22, "V", vt)) + E("d", PD("M", CX, vt, "L", CX + 8, vt - 5, "V", yH, "M", CX, vt, "V", yH)) + E("st", PD("M", CX + 4.5, vt + 4, "V", yH - 5)) + BT(CX + 8, vt - 4, 0, 8);
    b += mainLabel(CX, yT + kd + 14);
    /* anchors */
    var lc = [(Np[0] + nv[0] + lp[0] + bp[0]) / 4, (Np[1] + nv[1] + lp[1] + bp[1]) / 4];
    an["Collar and lapel"] = [400 - lc[0], lc[1]]; an["Front closure"] = [CX + 4 + (db ? 20 : 0), bys[1]];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 5]; an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2];
    an["Side seam"] = [edgeX(yH - 170), yH - 170]; an["Pockets"] = pa; an["Cuff"] = db ? sm : cc; an["Hem"] = [CX - hh * .5, hy];
    an["Back vent"] = [CX + 4, vt + 40, 1]; an["Main label"] = [CX, yT + kd + 20, 1];
    var fa = { cx: CX + 68, cy: r1(yT + 128), w: 48, h: 36, rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 44 + vt - 24) / 2), w: r1(g.A * R * .6), h: r1(vt - 24 - (yT + 44)), rot: 0 };
    var vb = "-30 0 460 " + Math.ceil(yH + 44);
    return { front: f, back: b, an: an, vb: vb, views: mkViews(o, g, vb, fa, ba, sleeveArea(o, g, 30, 110, .5)), dims: dimsOuter(o, g), geo: g, ys: { yT: yT, yH: yH, vt: vt },
      box: { chest: [CX + 56, yT + 108], neck: [CX - 22, yT - 8] } };
  }
  F.register("coat", { name: "Coat", bottom: false, build: buildCoat });

  function slvQuilt(o, g) { /* quilting channels across both sleeves, square to the sleeve axis */
    var base = mid(o.S, o.U), out = "";
    for (var t = .22; t < .8; t += .17) {
      var c = [base[0] + (o.M[0] - base[0]) * t, base[1] + (o.M[1] - base[1]) * t], hw = (o.w / 2 * (1 - t) + g.F * 2 * t + (g.bt + g.bb) / 4 * Math.sin(Math.PI * t)) * .92;
      out += E("d", both(PD("M", c[0] - o.nn[0] * hw, c[1] - o.nn[1] * hw, "L", c[0] + o.nn[0] * hw, c[1] + o.nn[1] * hw)), ' opacity=".7"');
    }
    return out;
  }
  function hoodShapes(yT, yCF, hHt, hw) {
    var hTop = yCF - hHt, k = hw / 58, y = function (v) { return hTop + v * hHt / 144; };
    var hood = [["M", CX - 50 * k, yT + 10], ["C", CX - 54 * k, yT - 4, CX - hw, y(110), CX - hw, y(90)], ["C", CX - hw, y(40), CX - 34 * k, hTop, CX, hTop]];
    var hoodFull = hood.concat(rev(mirO(hood)).slice(1));
    var arch = [["M", CX, y(28)], ["C", CX - 34 * k, y(28), CX - 52 * k, y(84), CX - 44 * k, yT + 10], ["C", CX - 40 * k, yT + 26, CX - 20 * k, yCF, CX, yCF]];
    var opening = arch.concat(rev(mirO(arch)).slice(1));
    return { hTop: hTop, hood: hood, hoodFull: hoodFull, opening: opening, k: k, y: y };
  }

  /* ============================================================
     parka: puffer parka CT02 (long) and quilted puffer jacket CT04 (short)
     ============================================================ */
  var PK = {
    "THR-CT02": { A: 64, B: 98, C: 52, D: 27, E: 66, F: 10, H: 66, I: 20, J: 38, K: 32, L: 5, M: 90, N: 18, sd: 4.5, alpha: 62, bow: 12, bt: 12, bb: 8, py: .56, ch: 12 },
    "THR-CT04": { A: 62, B: 68, C: 51, D: 26, E: 65, F: 10, H: 62, I: 20, J: 38, K: 32, L: 5, M: 60, N: 17, sd: 4.5, alpha: 62, bow: 12, bt: 12, bb: 8, py: .52, ch: 12 }
  };
  slots(PK);
  function buildPK(sku) {
    var g = PK[pick(PK, sku, "THR-CT02")], an = {}, hHt = g.J * R, hw = g.K * 2, yCF = 0;
    var yT = hHt - 8; g = mk(g); g.yT = yT; yCF = yT + 30;
    var o = geoTop(g), nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, ch = o.ch, hh = o.hh, us = o.us, Rc = g.L * R;
    var left = sleeveOps(o, g).concat([["L", CX - hh, yH], ["L", CX, yH]]);
    var sil = silh(left, []);
    var hs = hoodShapes(yT, yCF, hHt, hw), hTop = hs.hTop, k = hs.k, zt = yCF + 2;
    var edgeX = function (y) { return CX - (ch + (hh - ch) * (y - U[1]) / (yH - U[1])); };
    var f = E("o", sil);
    f += E("hf", toD(hs.hoodFull) + " Z") + E("in", toD(hs.opening) + " Z") + E("ol", toD(hs.hoodFull)) + E("d2", toD(hs.opening));
    f += E("st", both(PD("M", CX - 50 * k, yT + 12, "C", CX - hw, hs.y(82), CX - 38 * k, hs.y(22), CX, hs.y(22)))) + E("d", PD("M", CX - 1.5, hTop + 2, "V", hs.y(26), "M", CX + 1.5, hTop + 2, "V", hs.y(26)));
    f += E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 3, N[1] + 6, "L", S[0] + 6, S[1] + 5)));
    /* quilting channels: body (stopping at the zip), sleeves */
    var qy = [], y = U[1] - 40; for (y = yT + 56; y < yH - 34; y += g.ch * R) qy.push(y);
    qy.forEach(function (yy) { f += E("d", both(PD("M", edgeX(yy) + 3, yy, "H", CX - 7)), ' opacity=".7"'); });
    f += slvQuilt(o, g);
    /* zip with storm flap */
    var fy = zt + 14;
    f += RC("hw", CX - 5, zt + 1, 10, 13, 3) + RC("hw", CX - 2.8, zt + 13, 5.6, 5, 2) + E("s", PD("M", CX - 3.6, zt + 3, "V", yH, "M", CX + 3.6, zt + 3, "V", yH));
    f += E("o", PD("M", CX - 8, fy, "H", CX + 16, "V", yH, "H", CX - 8, "Z")) + E("st", PD("M", CX + 12.5, fy + 4, "V", yH - 5)) + E("st", PD("M", CX - 4.5, fy + 4, "V", yH - 5));
    var ns = g.B > 80 ? 6 : 4, sy0 = fy + 22, sy1 = yH - 24;
    for (var i = 0; i < ns; i++) f += snapAt(CX + 4, sy0 + (sy1 - sy0) * i / (ns - 1));
    /* hand pockets with zip */
    var py = yT + g.B * R * g.py, plen = g.N * R, p0 = [CX - 80, py], p1 = [p0[0] - 12, py + Math.sqrt(plen * plen - 144)];
    f += welt(p0, p1, true);
    /* cuff and hem */
    f += cuffRib(o, Rc) + E("d", PD("M", CX - hh, yH - 8, "H", CX + hh)) + E("st", PD("M", CX - hh + 2, yH - 4, "H", CX + hh - 2));
    f += careLabel(ch, yH - 30);
    /* back */
    var back = hs.hood, bFull = back.concat(rev(mirO(back)).slice(1)).concat([["C", CX + 30 * k, yT + 30, CX - 30 * k, yT + 30, CX - 50 * k, yT + 10]]);
    var b = E("o", sil) + E("o", toD(bFull) + " Z") + E("d", PD("M", CX - 1.5, hTop + 2, "V", yT + 24, "M", CX + 1.5, hTop + 2, "V", yT + 24)) + E("st", both(PD("M", CX - 46 * k, yT + 8, "C", CX - 40 * k, yT + 20, CX - 20 * k, yT + 24, CX, yT + 24)));
    b += E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 3, N[1] + 6, "L", S[0] + 6, S[1] + 5)));
    qy.forEach(function (yy) { b += E("d", PD("M", edgeX(yy) + 3, yy, "H", 400 - edgeX(yy) - 3), ' opacity=".7"'); });
    b += slvQuilt(o, g);
    b += cuffRib(o, Rc) + E("d", PD("M", CX - hh, yH - 8, "H", CX + hh)) + E("st", PD("M", CX - hh + 2, yH - 4, "H", CX + hh - 2)) + mainLabel(CX, yT + 36);
    /* anchors */
    var pm = weltAnchor(p0, p1), qa = qy[Math.min(2, qy.length - 1)];
    an["Hood"] = [CX - hw + 2, hs.y(62)]; an["Front zip and storm flap"] = [CX + 16, yT + 110]; an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 5];
    an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2]; an["Side seam"] = [edgeX(yH - 70), yH - 70]; an["Quilting channels"] = [CX - 40, qa];
    an["Pockets"] = [400 - pm[0] + 4, pm[1]]; an["Cuff"] = cuffMid(o, Rc); an["Hem"] = [CX + hh * .5, yH - 6]; an["Main label"] = [CX, yT + 42, 1];
    var fa = { cx: CX + 68, cy: r1(yT + 104), w: 60, h: 56, rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 58 + yH - 40) / 2), w: r1(g.A * R * .58), h: r1(yH - 40 - (yT + 58)), rot: 0 };
    var vb = "-45 0 490 " + Math.ceil(yH + 44);
    return { front: f, back: b, an: an, vb: vb, views: mkViews(o, g, vb, fa, ba, sleeveArea(o, g, 30, 100, .5)), dims: dimsOuter(o, g), geo: g, ys: { yT: yT, yH: yH },
      box: { chest: [CX + 56, yT + 80], neck: [CX - 22, yT + 12] } };
  }
  F.register("parka", { name: "Puffer coat", bottom: false, build: buildPK });

  /* fully fashioned shaping marks: a row of decreases a little inside the armhole seam */
  function fashioned(o, g) {
    return h.FLK(both(armD([o.S[0] + 7, o.S[1] + 7], [o.U[0] + 6, o.U[1] - 4], g.bow * .8)));
  }

  /* ============================================================
     sweater: crew-neck KN01, chunky KN03, lightweight KN04 (cut and fully fashioned knit)
     ============================================================ */
  var SW = {
    "THR-KN01": { A: 54, B: 66, C: 44, D: 23, E: 63, F: 8, G: 19.5, H: 48, I: 18, J: 9, K: 2.5, L: 6, M: 6, N: 2.5, sd: 4, alpha: 62, bow: 10, bt: 10, bb: 6 },
    "THR-KN03": { A: 60, B: 68, C: 47, D: 25, E: 63, F: 8.5, G: 21.5, H: 54, I: 19, J: 9.5, K: 3, L: 8, M: 7.5, N: 3, sd: 6, alpha: 62, bow: 11, bt: 11, bb: 7 },
    "THR-KN04": { A: 52, B: 64, C: 43, D: 22, E: 63, F: 7.5, G: 18.5, H: 46, I: 18, J: 9, K: 2, L: 5, M: 5, N: 2.5, sd: 3.5, alpha: 62, bow: 9, bt: 9, bb: 5 }
  };
  slots(SW);
  function buildSW(sku) {
    var g = SW[pick(SW, sku, "THR-KN01")], an = {}; g = mk(g); g.yT = 40;
    var o = geoTop(g), yT = 40, nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, ch = o.ch, hh = o.hh;
    var J = g.J * R, Kb = g.N * R, Lr = g.K * R, Rh = g.L * R, Rc = g.M * R, ysm = yH - Rh;
    var left = sleeveOps(o, g).concat([["L", CX - ch, ysm - 14], ["L", CX - hh, ysm], ["L", CX - hh, yH], ["L", CX, yH]]);
    var nk = neckCrew(nh, yT, J, Kb, Lr), sil = silh(left, nk.close);
    var common = E("d", both(armD(S, U, g.bow))) + fashioned(o, g) + hemRibParts(hh, ysm, yH, Rh) + cuffRib(o, Rc);
    var f = E("o", sil) + nk.front + common + careLabel(ch, yH - Rh - 14);
    var b = E("o", sil) + nk.back + common + mainLabel(CX, yT + Kb + 5);
    an["Neck rib"] = [CX, yT + J - Lr / 2]; an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 3];
    an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2]; an["Side seam"] = [CX - ch, ysm - 70];
    an["Rib cuff"] = cuffMid(o, Rc); an["Hem rib"] = [CX - hh * .5, (ysm + yH) / 2]; an["Main label"] = [CX, yT + Kb + 11, 1];
    var fa = { cx: CX, cy: r1((yT + J + 22 + ysm - 18) / 2), w: r1(g.A * R * .6), h: r1(ysm - 18 - (yT + J + 22)), rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 44 + ysm - 18) / 2), w: r1(g.A * R * .66), h: r1(ysm - 18 - (yT + 44)), rot: 0 };
    var vb = "-30 0 460 " + Math.ceil(yH + 44);
    return { front: f, back: b, an: an, vb: vb, views: mkViews(o, g, vb, fa, ba, sleeveArea(o, g, 30, 100, .5)), dims: dimsOuter(o, g), geo: g, ys: { yT: yT, yH: yH, ysm: ysm },
      box: { chest: [CX + 38, yT + J + 24], neck: [CX - 22, yT + J + 8] } };
  }
  /* crew neck rib with wale lines between the two edges (no ticks poking out at the shoulder) */
  function neckCrew(nh, yT, J, Kb, Lr) {
    var fo = uCurve(nh, yT, J), fi = uCurve(nh - Lr, yT, J - Lr), bo = uCurve(nh, yT, Kb), bi = uCurve(nh - Lr, yT, Kb - Lr), hole = fi.concat(rev(bi).slice(1));
    return {
      close: [["L", CX + nh - Lr, yT]].concat(rev(bi).slice(1)).concat([["L", CX - nh, yT]]),
      front: E("in", toD(hole) + " Z") + wales(ucHalf(nh, yT, J), ucHalf(nh - Lr, yT, J - Lr), 12) + E("d", toD(bo)) + E("d", toD(fo)) + E("d2", toD(fi)),
      back: wales(ucHalf(nh, yT, Kb), ucHalf(nh - Lr, yT, Kb - Lr), 12) + E("d", toD(bo)) + E("d2", toD(bi))
    };
  }
  F.register("sweater", { name: "Knit sweater", bottom: false, build: buildSW });

  /* ============================================================
     cardigan: button cardigan KN02, V-neck with rib bands
     ============================================================ */
  var CG = { "THR-KN02": { A: 56, B: 66, C: 45, D: 24, E: 63, F: 8.5, G: 20, H: 50, I: 18, J: 22, K: 3.5, L: 6, M: 6, N: 3, sd: 4, alpha: 62, bow: 10, bt: 10, bb: 6 } };
  slots(CG);
  function buildCG(sku) {
    var g = mk(CG["THR-KN02"]), an = {}; g.yT = 40;
    var o = geoTop(g), yT = 40, nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, ch = o.ch, hh = o.hh;
    var Jv = g.J * R, Kb = g.K * R, Rh = g.L * R, Rc = g.M * R, kd = g.N * R, ysm = yH - Rh;
    var left = sleeveOps(o, g).concat([["L", CX - ch, ysm - 14], ["L", CX - hh, ysm], ["L", CX - hh, yH], ["L", CX, yH]]);
    var silF = silh(left, [["L", CX, yT + Jv], ["L", CX - nh, yT]]);
    var nkB = neckCrew(nh, yT, 14, kd, kd - 2), silB = silh(left, nkB.close);
    /* V neck band: outer edge from the neck point to the V tip, inner edge offset by the band width */
    var dl = Math.sqrt(nh * nh + Jv * Jv), nx = -Jv / dl, ny = nh / dl;
    var inn0 = [N[0] + nx * Kb, N[1] + ny * Kb], tipIn = [CX, inn0[1] + (CX - inn0[0]) * Jv / nh];
    var v = PD("M", N, "L", CX, yT + Jv, "L", 400 - N[0], N[1], "L", 400 - inn0[0], inn0[1], "L", tipIn, "L", inn0, "Z");
    var mm0 = [N[0] + nx * Kb / 2, N[1] + ny * Kb / 2], mt = [CX, mm0[1] + (CX - mm0[0]) * Jv / nh];
    var common = E("d", both(armD(S, U, g.bow))) + fashioned(o, g) + hemRibParts(hh, ysm, yH, Rh) + cuffRib(o, Rc);
    var f = E("o", silF) + common + careLabel(ch, yH - Rh - 14);
    /* front bands, one band 3.5 cm wide, vertical rib */
    var bw = Kb / 2, yb0 = yT + Jv;
    f += E("sh", PD("M", CX - bw, tipIn[1] - Kb * .2, "H", CX + bw, "V", ysm, "H", CX - bw, "Z")) + E("d", PD("M", CX - bw, tipIn[1], "V", ysm, "M", CX + bw, tipIn[1], "V", ysm));
    f += '<g opacity=".35">' + E("d", PD("M", CX - bw / 2, tipIn[1] + 6, "V", ysm - 2, "M", CX + bw / 2, tipIn[1] + 6, "V", ysm - 2)) + "</g>";
    f += E("sh", v) + RT(both(PD("M", mm0, "L", mt)), Kb) + E("d", PD("M", N, "L", CX, yT + Jv, "L", 400 - N[0], N[1])) + E("d2", PD("M", inn0, "L", tipIn, "L", 400 - inn0[0], inn0[1]));
    var nb = 6, by0 = tipIn[1] + 22, by1 = ysm - 16;
    for (var i = 0; i < nb; i++) f += buttonAt(CX, by0 + (by1 - by0) * i / (nb - 1), 4);
    var b = E("o", silB) + nkB.back + common + mainLabel(CX, yT + kd + 5);
    an["Neck band"] = [N[0] + nx * Kb / 2 + (CX - N[0]) * .3, N[1] + ny * Kb / 2 + Jv * .3]; an["Front band and buttons"] = [CX + bw, by0 + (by1 - by0) * .4];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 3]; an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2];
    an["Side seam"] = [CX - ch, ysm - 70]; an["Rib cuff"] = cuffMid(o, Rc); an["Hem rib"] = [CX - hh * .5, (ysm + yH) / 2]; an["Main label"] = [CX, yT + kd + 11, 1];
    var fa = { cx: CX + 52, cy: r1(yT + 112), w: 70, h: 64, rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 44 + ysm - 18) / 2), w: r1(g.A * R * .66), h: r1(ysm - 18 - (yT + 44)), rot: 0 };
    var vb = "-30 0 460 " + Math.ceil(yH + 44);
    return { front: f, back: b, an: an, vb: vb, views: mkViews(o, g, vb, fa, ba, sleeveArea(o, g, 30, 100, .5)), dims: dimsOuter(o, g), geo: g, ys: { yT: yT, yH: yH, ysm: ysm },
      box: { chest: [CX + 40, yT + 90], neck: [CX - 22, yT + Jv * .3] } };
  }
  F.register("cardigan", { name: "Cardigan", bottom: false, build: buildCG });

  /* ============================================================
     sweat-qz: quarter-zip sweatshirt THR-S06
     ============================================================ */
  var QZ = { "THR-S06": { A: 57, B: 67, C: 49, D: 26, E: 62, F: 8, G: 20.5, H: 48, I: 19, J: 7, K: 22, L: 6.5, jd: 4, sd: 6, alpha: 62, bow: 10, bt: 10, bb: 6 } };
  slots(QZ);
  function buildQZ(sku) {
    var g = mk(QZ["THR-S06"]), an = {}, jd = g.jd * R, hc = g.J * R, kd = 9;
    var yT = hc + 30; g.yT = yT;
    var o = geoTop(g), nh = o.nh, N = [CX - nh, yT], S = o.S, U = o.U, yH = o.yH, ch = o.ch, hh = o.hh;
    var Rh = g.L * R, ysm = yH - Rh;
    var left = sleeveOps(o, g).concat([["L", CX - ch, ysm - 14], ["L", CX - hh, ysm], ["L", CX - hh, yH], ["L", CX, yH]]);
    var sil = silh(left, []);
    var bot = ucHalf(nh, yT, jd), top = ucHalf(nh - 6, yT - hc, jd);
    var bCurve = uCurve(nh, yT, jd), tCurve = uCurve(nh - 6, yT - hc, jd), tr = rev(tCurve);
    var collarPath = toD(bCurve.concat([["L", CX + nh - 6, yT - hc]]).concat(tr.slice(1))) + " Z";
    var inner = toD(tCurve.concat([["Q", CX, yT - hc - 16, CX - nh + 6, yT - hc]])) + " Z";
    var common = E("d", both(armD(S, U, g.bow))) + E("st", both(PD("M", N[0] - 3, N[1] + 5, "L", S[0] + 6, S[1] + 5))) + hemRibParts(hh, ysm, yH, Rh) + cuffRib(o, Rh);
    var f = E("o", sil) + E("hf", inner) + E("in", inner) + E("d2", toD([["M", CX + nh - 6, yT - hc], ["Q", CX, yT - hc - 16, CX - nh + 6, yT - hc]]));
    f += E("o", collarPath) + E("st", toD(uCurve(nh - 8, yT - hc + 5, jd))) + common + careLabel(ch, yH - Rh - 14);
    var zt = yT + jd - hc, zb = zt + g.K * R;
    f += E("st", PD("M", CX - 10, zt + 8, "V", zb + 4, "Q", CX - 10, zb + 14, CX, zb + 16, "Q", CX + 10, zb + 14, CX + 10, zb + 4, "V", zt + 8));
    f += E("d", PD("M", CX - 3.6, zt, "V", zb, "M", CX + 3.6, zt, "V", zb)) + E("zp", PD("M", CX, zt + 20, "V", zb - 12)) + RC("hw", CX - 5, zt + 3, 10, 14, 3) + RC("hw", CX - 2.8, zt + 18, 5.6, 13, 2.5) + BT(CX, zb + 1, 0, 9);
    var bb2 = uCurve(nh, yT, kd), bt2 = ucHalf(nh, yT, kd);
    var backCollar2 = toD(bb2.concat([["L", CX + nh - 6, yT - hc]], [["Q", CX, yT - hc - 12, CX - nh + 6, yT - hc]])) + " Z";
    var b = E("o", sil) + E("o", backCollar2) + E("st", toD([["M", CX - nh + 9, yT - hc + 5], ["Q", CX, yT - hc - 7, CX + nh - 9, yT - hc + 5]])) + common + mainLabel(CX, yT + kd + 9);
    var cm = ucAt(bot, .5), ct = ucAt(top, .5);
    an["Collar"] = [400 - (cm[0] + ct[0]) / 2, (cm[1] + ct[1]) / 2]; an["Quarter zip"] = [CX + 3.6, zt + 52];
    an["Shoulder seam"] = [(N[0] + S[0]) / 2 + 2, (N[1] + S[1]) / 2 + 5]; an["Armhole seam"] = [S[0] + (U[0] - S[0]) * .5 + g.bow * .75, (S[1] + U[1]) / 2]; an["Side seam"] = [CX - ch, ysm - 70];
    an["Rib cuff"] = cuffMid(o, Rh); an["Hem rib"] = [CX + hh * .5, (ysm + yH) / 2]; an["Main label"] = [CX, yT + kd + 15, 1];
    var fa = { cx: CX, cy: r1((zb + 30 + ysm - 18) / 2), w: r1(g.A * R * .6), h: r1(ysm - 18 - (zb + 30)), rot: 0 };
    var ba = { cx: CX, cy: r1((yT + 48 + ysm - 18) / 2), w: r1(g.A * R * .66), h: r1(ysm - 18 - (yT + 48)), rot: 0 };
    var vb = "-30 0 460 " + Math.ceil(yH + 44);
    return { front: f, back: b, an: an, vb: vb, views: mkViews(o, g, vb, fa, ba, sleeveArea(o, g, 30, 100, .55)), dims: dimsOuter(o, g), geo: g, ys: { yT: yT, yH: yH, ysm: ysm },
      box: { chest: [CX + 40, zb + 4], neck: [CX - 22, yT - 36] } };
  }
  F.register("sweat-qz", { name: "Quarter-zip sweatshirt", bottom: false, build: buildQZ });
})();
