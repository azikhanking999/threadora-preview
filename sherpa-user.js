/* Cropped pile-fleece hoodie: renderer for the client's own Illustrator drawing (data: sherpa-user-data.js).
   The line art sheet draws the client's paths exactly as drawn (same widths, same shapes). Nothing is redrawn.
   Colour mode lays a cloth fill, pile texture and soft shading under the same lines; the lines turn warm brown.
   API: SherpaUser.svg({mode:"line"|"colour", notes:true|false, crop:[x,y,w,h], label}) -> svg string
        SherpaUser.notes() -> [[n, text], ...] */
(function () {
  "use strict";
  var U = window.SHERPA_USER, uid = 0;
  var C = {
    ink: "#111318", rib: "#6B6B6B", accent: "#E5322D", brown: "#3A3022",
    pile: .55, cloth: "#EBE4D6", clothHi: "#F4EFE5", inside: "#C9C0AD", ribA: "#E7E0D2", ribB: "#BDB29C", cord: "#F3EFE7", shadow: "#5B4D38"
  };
  /* the cloth colour can follow the colour a buyer picks: the shading, rib and cord colours are worked out from it
     (same relations as the default cream: lighter for the collar and cord, darker for the inside of the hood and the rib) */
  function hx(h) { h = String(h).replace("#", ""); if (h.length === 3) h = h.replace(/(.)/g, "$1$1"); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function mix(a, b, t) { var p = hx(a), q = hx(b), o = "#"; for (var i = 0; i < 3; i++) o += ("0" + Math.round(p[i] + (q[i] - p[i]) * t).toString(16)).slice(-2); return o; }
  function themed(cloth) {
    if (!cloth) return C;
    var T = {}, k, p = hx(cloth), dark = (.299 * p[0] + .587 * p[1] + .114 * p[2]) / 255 < .36;
    for (k in C) T[k] = C[k];
    T.cloth = cloth; T.clothHi = mix(cloth, "#FFFFFF", dark ? .18 : .42); T.inside = mix(cloth, "#3A3022", dark ? .5 : .19);
    T.ribA = mix(cloth, "#3A3022", .03); T.ribB = mix(cloth, "#3A3022", dark ? .6 : .29); T.cord = mix(cloth, "#FFFFFF", dark ? .25 : .6);
    if (dark) { T.brown = "#E7E1D4"; T.shadow = "#000000"; T.pile = .17; }
    return T;
  }
  /* numbered notes: [n, side, anchor on the drawing, y of the circle, text] */
  var NOTES = [
    [1, "l", [232, 262], 215, "Hood: folded front panels cross over at the centre"],
    [2, "r", [364, 185], 170, "Centre back hood seam, seen inside the hood"],
    [3, "r", [420, 259], 258, "Back neck seam, inside the hood"],
    [4, "l", [140, 412], 420, "Drop shoulder seam"],
    [5, "r", [520, 480], 480, "Pile fleece (sherpa style) for body, sleeves and hood"],
    [6, "r", [481, 690], 640, "Hem casing, gathered by the drawcord"],
    [7, "l", [364, 735], 790, "Drawcord, toggle and loop at the centre front"],
    [8, "l", [82, 866], 860, "Sleeve gathered over the rib cuff"],
    [9, "r", [640, 912], 930, "Rib cuff"]
  ];
  /* ---- back view: ASSUMED from the front, no back photo exists ----
     Kept from the client's front drawing: outline, sleeve edges, drop shoulder seams, hem casing and gathers, scalloped sleeve over rib cuffs.
     Left out: everything that is only on the front (hood opening, crossover bands, inner collar, toggle, cord).
     Added: centre back hood seam, hood-to-back-neck seam, a closed hem, and one more casing gather where the front has the toggle. */
  var FRONT_ONLY = {32:1,33:1,38:1,83:1,84:1,90:1,91:1,92:1,93:1,94:1,108:1,109:1,110:1,111:1,112:1,113:1, 46:1,47:1,48:1,102:1,103:1,104:1,105:1,106:1,114:1};
  var BACK_NECK = "M185.5 274.5 C240 289 300 292 364 292 C428 292 488 289 542.5 274.5";
  var BACK_ADD = [
    { t: "h", d: "M362.8 147 L362.8 291" }, { t: "h", d: "M365.2 147 L365.2 291" },
    { t: "h2", d: BACK_NECK },
    { t: "k", src: 35, tr: "translate(38 0)" }, { t: "k", src: 42, tr: "translate(47 0)" }
  ];
  var BACK_NOTES = [
    [1, "r", [364, 200], 190, "Centre back hood seam"],
    [2, "l", [254, 287], 215, "Hood joined to the back neck, one curved seam from shoulder to shoulder"],
    [3, "l", [140, 412], 420, "Drop shoulder seam, carried round from the front"],
    [4, "r", [520, 480], 480, "Plain back panel. Nothing else is drawn until a back photo or the sample shows more"],
    [5, "r", [470, 688], 640, "Hem casing, gathered by the drawcord. The cord comes out at the front only"],
    [6, "l", [82, 866], 860, "Sleeve gathered over the rib cuff"],
    [7, "r", [640, 912], 930, "Rib cuff"]
  ];
  function path(d, a) { return '<path d="' + d + '" ' + a + '/>'; }
  function rnd(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function curls(seed, count, size, rmin, rmax) {
    var r = rnd(seed), s = "";
    for (var i = 0; i < count; i++) {
      var x = r() * size, y = r() * size, rad = rmin + r() * (rmax - rmin), a = r() * 6.283, sweep = 3.2 + r() * 2.2;
      var x2 = x + Math.cos(a + sweep) * rad - Math.cos(a) * rad, y2 = y + Math.sin(a + sweep) * rad - Math.sin(a) * rad;
      s += "M" + x.toFixed(1) + " " + y.toFixed(1) + "a" + rad.toFixed(1) + " " + rad.toFixed(1) + " 0 " + (sweep > 3.14159 ? 1 : 0) + " 1 " + (x2 - x).toFixed(1) + " " + (y2 - y).toFixed(1);
    }
    return s;
  }
  function find(t) { for (var i = 0; i < U.items.length; i++) if (U.items[i].t === t) return U.items[i]; return null; }
  function byIndex(n) { for (var i = 0; i < U.items.length; i++) if (U.items[i].i === n) return U.items[i]; return null; }

  /* soft shadows that the construction lines cast on the cloth: original item index -> [blur width, opacity, shift x, shift y] */
  var SHADOW = { 32: [15, .30, 0, 8], 83: [15, .30, 0, 8], 85: [9, .30, 0, 4.5], 30: [10, .26, -6, 0], 31: [8, .20, -5, 0], 81: [10, .26, 6, 0], 82: [8, .20, 5, 0], 29: [12, .24, -5, 0], 80: [12, .24, 5, 0] };

  function svg(opt) {
    opt = opt || {};
    var C = themed(opt.cloth), W = opt.weight || 1, HW = 1 + (W - 1) * 1.45; /* W above 1 makes the lines heavier for small sizes (listing, tech pack); 1 is exactly as drawn */
    var colour = opt.mode === "colour", back = opt.view === "back", id = "su" + (++uid), vb = U.vb, i, it, body = "", defs = "";
    var list = [], NT = back ? BACK_NOTES : NOTES;
    for (i = 0; i < U.items.length; i++) { if (back && FRONT_ONLY[U.items[i].i]) continue; list.push(U.items[i]); }
    if (back) for (i = 0; i < BACK_ADD.length; i++) { var ad = BACK_ADD[i]; list.push(ad.src != null ? { t: byIndex(ad.src).t, d: byIndex(ad.src).d, tr: ad.tr } : ad); }
    var out = find("o"), closeSeg = U.closeStart + U.closeD, sil = back ? out.d + U.closeD + "Z" : out.d + "Z", ink = colour ? C.brown : C.ink;

    defs += '<clipPath id="o' + id + '"><path d="' + sil + '"/></clipPath>';
    defs += '<clipPath id="h' + id + '"><path d="' + U.hoodIn + '"/></clipPath>';
    defs += '<clipPath id="c' + id + '"><path d="' + U.cuffs[0] + '"/><path d="' + U.cuffs[1] + '"/></clipPath>';
    defs += '<filter id="bl' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + (colour ? 3.2 : 2.2) + '"/></filter>';
    defs += '<filter id="bw' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>';

    if (colour) {
      defs += '<pattern id="pl' + id + '" patternUnits="userSpaceOnUse" width="120" height="120"><g fill="none" stroke-linecap="round">' +
        '<path d="' + curls(7, 560, 120, .8, 1.7) + '" stroke="#fff" stroke-width=".75" opacity="' + C.pile + '"/>' +
        '<path d="' + curls(19, 480, 120, .8, 1.7) + '" stroke="#A39373" stroke-width=".65" opacity=".2"/></g></pattern>';
      defs += '<filter id="gr' + id + '" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="6" result="n"/><feColorMatrix in="n" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"/></filter>';
      defs += '<filter id="bs' + id + '" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>';
      defs += '<pattern id="rb' + id + '" patternUnits="userSpaceOnUse" width="5.4" height="10" patternTransform="rotate(12.6)"><rect width="5.4" height="10" fill="' + C.ribA + '"/><rect x="3.2" width="1.5" height="10" fill="' + C.ribB + '" opacity=".55"/><rect x=".6" width="1" height="10" fill="#fff" opacity=".5"/></pattern>';
      defs += '<pattern id="rc' + id + '" patternUnits="userSpaceOnUse" width="5.4" height="10" patternTransform="rotate(-12.6)"><rect width="5.4" height="10" fill="' + C.ribA + '"/><rect x="3.2" width="1.5" height="10" fill="' + C.ribB + '" opacity=".55"/><rect x=".6" width="1" height="10" fill="#fff" opacity=".5"/></pattern>';
      defs += '<linearGradient id="hl' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="140" x2="0" y2="380"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".6" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>';
      defs += '<linearGradient id="vo' + id + '" gradientUnits="userSpaceOnUse" x1="' + (U.axis - 350) + '" y1="0" x2="' + (U.axis + 350) + '" y2="0">' +
        '<stop offset="0" stop-color="#5B4D38" stop-opacity=".17"/><stop offset=".12" stop-color="#5B4D38" stop-opacity=".09"/><stop offset=".25" stop-color="#5B4D38" stop-opacity="0"/>' +
        '<stop offset=".75" stop-color="#5B4D38" stop-opacity="0"/><stop offset=".88" stop-color="#5B4D38" stop-opacity=".09"/><stop offset="1" stop-color="#5B4D38" stop-opacity=".17"/></linearGradient>';

      /* drop shadow, cuffs, cloth */
      body += '<g fill="#000" opacity=".14" filter="url(#bs' + id + ')" transform="translate(0 9)"><path d="' + sil + '"/><path d="' + U.cuffs[0] + '"/><path d="' + U.cuffs[1] + '"/></g>';
      body += '<path d="' + U.cuffs[0] + '" fill="url(#rb' + id + ')"/><path d="' + U.cuffs[1] + '" fill="url(#rc' + id + ')"/>';
      body += '<g clip-path="url(#c' + id + ')"><g fill="none" stroke="' + C.shadow + '" stroke-width="16" opacity=".28" filter="url(#bl' + id + ')"><path d="' + U.cuffs[0] + '"/><path d="' + U.cuffs[1] + '"/></g></g>';
      body += '<g clip-path="url(#o' + id + ')"><rect x="-40" y="100" width="840" height="900" fill="' + C.cloth + '"/>' +
        '<rect x="-40" y="100" width="840" height="900" fill="url(#hl' + id + ')"/>' +
        '<rect x="-40" y="100" width="840" height="900" fill="url(#vo' + id + ')"/>' +
        '<rect x="-40" y="100" width="840" height="900" fill="url(#pl' + id + ')"/>' +
        '<rect x="-40" y="100" width="840" height="900" filter="url(#gr' + id + ')" opacity=".10" style="mix-blend-mode:soft-light"/></g>';
      /* the inside of the hood is in shade; the inner collar catches more light (front only) */
      if (!back) body += '<g clip-path="url(#o' + id + ')"><path d="' + U.hoodIn + '" fill="' + C.inside + '" opacity=".85"/>' +
        '<g clip-path="url(#h' + id + ')"><path d="' + U.hoodIn + '" fill="none" stroke="#2A2118" stroke-width="38" opacity=".26" filter="url(#bw' + id + ')"/><path d="' + U.hoodIn + '" fill="url(#pl' + id + ')" opacity=".5"/></g>' +
        '<path d="' + U.collar + '" fill="' + C.clothHi + '" opacity=".4"/></g>';
      /* shadows cast by the construction lines */
      var sh = "";
      if (back) sh += path(BACK_NECK, 'fill="none" stroke="' + C.shadow + '" stroke-width="15" stroke-linecap="round" opacity=".30" transform="translate(0 8)"');
      for (i = 0; i < list.length; i++) {
        it = list[i]; var s = SHADOW[it.i]; if (!s) continue;
        sh += it.t === "h"
          ? path(it.d, 'fill="none" stroke="' + C.shadow + '" stroke-width="' + s[0] + '" stroke-linecap="round" opacity="' + s[1] + '" transform="translate(' + s[2] + " " + s[3] + ')"')
          : path(it.d, 'fill="' + C.shadow + '" stroke="' + C.shadow + '" stroke-width="' + s[0] * .6 + '" stroke-linejoin="round" opacity="' + s[1] + '" transform="translate(' + s[2] + " " + s[3] + ')"');
      }
      body += '<g clip-path="url(#o' + id + ')" filter="url(#bl' + id + ')">' + sh + '</g>';
      /* cord under its toggle (front only) */
      if (!back) {
        var lp = byIndex(105);
        body += path(lp.d, 'fill="#000" stroke="none" opacity=".2" filter="url(#bl' + id + ')" transform="translate(2 4)"');
        body += path(lp.d, 'fill="' + C.cord + '" stroke="none"');
      }
    } else {
      body += path(sil, 'fill="#fff" stroke="none"') + path(U.cuffs[0], 'fill="#fff" stroke="none"') + path(U.cuffs[1], 'fill="#fff" stroke="none"');
    }

    /* the client's lines, in the order they were drawn */
    var L = "";
    for (i = 0; i < list.length; i++) {
      it = list[i]; var tr = it.tr ? ' transform="' + it.tr + '"' : "";
      if (it.t === "o") L += path(it.d, 'fill="none" stroke="' + ink + '" stroke-width="' + ((colour ? 2.0 : 1.8) * W).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"');
      else if (it.t === "h") L += path(it.d, 'fill="none" stroke="' + ink + '" stroke-width="' + ((colour ? .7 : .562) * HW).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"' + (colour ? ' opacity=".85"' : ""));
      else if (it.t === "h2") L += path(it.d, 'fill="none" stroke="' + ink + '" stroke-width="' + ((colour ? 1.1 : .9) * HW).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"' + (colour ? ' opacity=".9"' : ""));
      else if (it.t === "tg") L += path(it.d, 'fill="' + (colour ? C.cord : "#fff") + '" stroke="' + ink + '" stroke-width="' + ((colour ? .8 : .562) * HW).toFixed(2) + '" stroke-linejoin="round"');
      else if (it.t === "r") L += path(it.d, 'fill="' + (colour ? C.brown : C.rib) + '"' + (colour ? ' opacity=".42"' : ""));
      else L += path(it.d, 'fill="' + ink + '"' + (colour ? ' opacity=".88"' : "") + (W > 1 ? ' stroke="' + ink + '" stroke-width="' + ((W - 1) * .45).toFixed(2) + '" stroke-linejoin="round"' : "") + tr);
    }
    if (back) L += path(closeSeg, 'fill="none" stroke="' + ink + '" stroke-width="' + ((colour ? 2.0 : 1.8) * W).toFixed(2) + '" stroke-linecap="round"');
    body += L;

    if (opt.notes && !opt.crop) {
      for (i = 0; i < NT.length; i++) {
        var n = NT[i], ax = n[2][0], ay = n[2][1], cy = n[3], nx = n[1] === "l" ? vb[0] + 24 : vb[0] + vb[2] - 24;
        body += '<path d="M' + nx + " " + cy + " L" + ax + " " + ay + '" fill="none" stroke="' + C.ink + '" stroke-width=".9" opacity=".7"/>' +
          '<circle cx="' + ax + '" cy="' + ay + '" r="2.4" fill="' + C.ink + '"/>' +
          '<circle cx="' + nx + '" cy="' + cy + '" r="10" fill="' + C.accent + '"/>' +
          '<text x="' + nx + '" y="' + (cy + 3.8) + '" text-anchor="middle" font-family="Space Grotesk,Arial,sans-serif" font-size="11" font-weight="700" fill="#fff">' + n[0] + '</text>';
      }
    }
    if (opt.parts) return { vb: (opt.crop || vb), markup: '<defs>' + defs + '</defs>' + body };
    return '<svg class="sherpauser sherpauser--' + (colour ? "colour" : "line") + '" xmlns="http://www.w3.org/2000/svg" viewBox="' + (opt.crop || vb).join(" ") + '" role="img" aria-label="' +
      (opt.label || ("Cropped pile fleece hoodie, " + (back ? "back view, assumed, " : "front view, ") + (colour ? "colour and texture" : "line art"))) + '"><defs>' + defs + '</defs>' + body + '</svg>';
  }
  function notes(view) { var r = [], N = view === "back" ? BACK_NOTES : NOTES; for (var i = 0; i < N.length; i++) r.push([N[i][0], N[i][4]]); return r; }
  window.SherpaUser = { svg: svg, notes: notes, colours: C, vb: U.vb, axis: U.axis, outline: find("o").d };
})();
