/* Threadora stickers: our own drawings, in the sticker manner (black outline, solid thickness under them).
   Not copied from any site or from LottieFiles. Stickers.html("spool", { s: 90, cls: "stk--bob" }) returns an <svg>;
   Stickers.sprite() puts the shared symbols in the page once. Each drawing is 100 x 100. */
window.Stickers = (function () {
  var INK = "#14142B";
  function burst(n, r1, r2) {
    var d = "";
    for (var i = 0; i < n * 2; i++) {
      var a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1;
      d += (i ? "L" : "M") + (50 + Math.cos(a) * r).toFixed(1) + " " + (50 + Math.sin(a) * r).toFixed(1);
    }
    return d + "Z";
  }
  function ticks(cx, cy, r1, r2, n) {
    var d = "";
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * i / n;
      d += "M" + (cx + Math.cos(a) * r1).toFixed(1) + " " + (cy + Math.sin(a) * r1).toFixed(1) + "L" + (cx + Math.cos(a) * r2).toFixed(1) + " " + (cy + Math.sin(a) * r2).toFixed(1);
    }
    return d;
  }
  /* each sticker: base (drawn once in ink as the thickness) + list of [markup] layers */
  var S = {
    spool: {
      base: '<path d="M18 12H82V30H18ZM18 70H82V88H18ZM28 30H72V70H28Z"/>',
      top: '<path d="M28 30H72V70H28Z" fill="#6D4AFF"/><path d="M28 40L72 34M28 50L72 44M28 60L72 54M28 68L72 64" stroke="#fff" stroke-width="3.5" fill="none"/><path d="M18 12H82V30H18Z" fill="#FFC62E"/><path d="M18 70H82V88H18Z" fill="#FFC62E"/><path d="M72 62C88 60 92 76 84 84" stroke="#14142B" stroke-width="3.5" fill="none"/>'
    },
    needle: {
      base: '<path d="M84 8L92 16L34 86L14 90L18 70Z"/>',
      top: '<path d="M84 8L92 16L34 86L14 90L18 70Z" fill="#E7E8F6"/><circle cx="87" cy="12" r="3.2" fill="#fff"/><path d="M17 78C-6 74 6 46 30 56" stroke="#FF4F2E" stroke-width="5" fill="none" stroke-linecap="round"/>'
    },
    scissors: {
      base: '<path d="M40 60L66 8L76 14L50 66ZM60 60L34 8L24 14L50 66Z"/><circle cx="26" cy="76" r="15"/><circle cx="74" cy="76" r="15"/>',
      top: '<path d="M40 60L66 8L76 14L50 66Z" fill="#E7E8F6"/><path d="M60 60L34 8L24 14L50 66Z" fill="#CFD1EA"/><circle cx="26" cy="76" r="15" fill="#FF4F2E"/><circle cx="74" cy="76" r="15" fill="#FF4F2E"/><circle cx="26" cy="76" r="6" fill="#F6F3EC"/><circle cx="74" cy="76" r="6" fill="#F6F3EC"/><circle cx="50" cy="42" r="3.5" fill="#14142B"/>'
    },
    button: {
      base: '<circle cx="50" cy="50" r="40"/>',
      top: '<circle cx="50" cy="50" r="40" fill="#3DB9FF"/><circle cx="50" cy="50" r="28" fill="none" stroke="#14142B" stroke-width="3"/><circle cx="41" cy="41" r="4.5" fill="#14142B"/><circle cx="59" cy="41" r="4.5" fill="#14142B"/><circle cx="41" cy="59" r="4.5" fill="#14142B"/><circle cx="59" cy="59" r="4.5" fill="#14142B"/><path d="M41 41L59 59M59 41L41 59" stroke="#fff" stroke-width="3" fill="none"/>'
    },
    tag: {
      base: '<path d="M30 8H70L84 22V92H16V22Z"/>',
      top: '<path d="M30 8H70L84 22V92H16V22Z" fill="#FFC62E"/><circle cx="50" cy="24" r="6" fill="#F6F3EC"/><path d="M28 50H72M28 62H72M28 74H52" stroke="#14142B" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 24C50 2 82 -2 90 12" stroke="#14142B" stroke-width="3.5" fill="none"/>'
    },
    tape: {
      base: '<circle cx="46" cy="50" r="40"/><path d="M80 66H98V90H58Z"/>',
      top: '<path d="M80 66H98V90H58Z" fill="#C5F42C"/><circle cx="46" cy="50" r="40" fill="#C5F42C"/><circle cx="46" cy="50" r="14" fill="#F6F3EC"/><path d="' + ticks(46, 50, 30, 38, 18) + '" stroke="#14142B" stroke-width="3" fill="none"/><path d="M70 78H92M76 84H86" stroke="#14142B" stroke-width="2.5" fill="none"/>'
    },
    hanger: {
      base: '<path d="M50 44L8 72C2 76 5 84 13 84H87C95 84 98 76 92 72Z"/>',
      top: '<path d="M50 44L8 72C2 76 5 84 13 84H87C95 84 98 76 92 72Z" fill="#FF8AC4"/><path d="M50 44V34C50 22 66 22 66 31" stroke="#14142B" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M24 76H76" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    },
    sparkle: {
      base: '<path d="M50 6C54 34 66 46 94 50C66 54 54 66 50 94C46 66 34 54 6 50C34 46 46 34 50 6Z"/>',
      top: '<path d="M50 6C54 34 66 46 94 50C66 54 54 66 50 94C46 66 34 54 6 50C34 46 46 34 50 6Z" fill="#FFC62E"/>'
    },
    burst: {
      base: '<path d="' + burst(12, 46, 36) + '"/>',
      top: '<path d="' + burst(12, 46, 36) + '" fill="#FF4F2E"/><path d="M34 52L46 64L68 38" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    },
    heart: {
      base: '<path d="M50 88C12 62 6 34 24 21C37 13 48 21 50 30C52 21 63 13 76 21C94 34 88 62 50 88Z"/>',
      top: '<path d="M50 88C12 62 6 34 24 21C37 13 48 21 50 30C52 21 63 13 76 21C94 34 88 62 50 88Z" fill="#FF8AC4"/><path d="M26 34C28 28 34 26 38 29" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'
    },
    bolt: {
      base: '<path d="M58 4L20 56H44L36 96L80 40H55Z"/>',
      top: '<path d="M58 4L20 56H44L36 96L80 40H55Z" fill="#C5F42C"/>'
    },
    plane: {
      base: '<path d="M6 46L94 8L68 92L48 62Z"/>',
      top: '<path d="M6 46L94 8L68 92L48 62Z" fill="#3DB9FF"/><path d="M94 8L48 62L46 80L58 70" stroke="#14142B" stroke-width="3.5" fill="none" stroke-linejoin="round"/><path d="M6 46L48 62L94 8Z" fill="#fff" fill-opacity=".45"/>'
    },
    flower: {
      base: '<circle cx="50" cy="22" r="18"/><circle cx="78" cy="42" r="18"/><circle cx="67" cy="74" r="18"/><circle cx="33" cy="74" r="18"/><circle cx="22" cy="42" r="18"/>',
      top: '<g fill="#2FD6A0"><circle cx="50" cy="22" r="18"/><circle cx="78" cy="42" r="18"/><circle cx="67" cy="74" r="18"/><circle cx="33" cy="74" r="18"/><circle cx="22" cy="42" r="18"/></g><circle cx="50" cy="52" r="14" fill="#FFC62E"/>'
    },
    squiggle: {
      base: '<path d="M8 62C20 30 34 30 42 54S62 78 72 46S88 32 94 42" fill="none" stroke-width="16" stroke-linecap="round"/>',
      top: '<path d="M8 62C20 30 34 30 42 54S62 78 72 46S88 32 94 42" fill="none" stroke="#6D4AFF" stroke-width="9" stroke-linecap="round"/>'
    }
  };

  function sym(id) {
    var s = S[id];
    return '<symbol id="st-' + id + '" viewBox="0 0 100 100"><g transform="translate(4 5)" fill="' + INK + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round">' + s.base + '</g>' +
      '<g stroke="' + INK + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' + s.top + '</g></symbol>';
  }
  var done = false;
  function sprite() {
    if (done) return; done = true;
    var el = document.createElement("div");
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0">' + Object.keys(S).map(sym).join("") + '</svg>';
    document.body.insertBefore(el, document.body.firstChild);
  }
  function html(id, o) {
    o = o || {};
    return '<svg class="stk ' + (o.cls || "") + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false" style="--s:' + (o.s || 72) + 'px;--d:' + (o.d || 0) + 's;--r:' + (o.r || 4) + 'deg;' + (o.style || "") + '"><use href="#st-' + id + '"/></svg>';
  }
  return { sprite: sprite, html: html, ids: Object.keys(S) };
})();
