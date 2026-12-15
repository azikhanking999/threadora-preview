/* Jumpsuits and sets: catalogue group built from "close recreation" images.
   Each image is our own render (no logos, labels, annotations or people), made from a private
   reference so the silhouette and details match a current style. The references are never published.
   Names are plain descriptions of the style. No SKU, fabric or number is claimed here:
   those are agreed on the sample, and the tech pack comes next. */
(function () {
  var base = "img/sets/";
  function item(n, name, colour, line) {
    var id = "st" + (n < 10 ? "0" : "") + n;
    return {
      id: id, group: "jumpsuits and sets", name: name, colour: colour, line: line,
      front: base + id + "-front.jpg", back: base + id + "-back.jpg",
      frontM: base + id + "-front-m.jpg", backM: base + id + "-back-m.jpg",
      thumb: base + id + "-front-t.jpg"
    };
  }
  window.THR_SETS = [
    item(1, "Corset-waist hooded jumpsuit", "Rose pink", "Fleece"),
    item(2, "Knit zip top and wide-leg set", "Mushroom taupe", "Knit")
  ];
})();
