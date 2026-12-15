/* Pants and jeans: catalogue group built from "close recreation" images.
   Each image is our own render (no logos, labels, annotations or people), made from a private
   reference so the silhouette and details match a current style. The references are never published.
   Names are plain descriptions of the style. No SKU, fabric or number is claimed here:
   those are agreed on the sample, and the tech pack comes next. */
(function () {
  var base = "img/pants/";
  function item(n, name, colour, line) {
    var id = "pt" + (n < 10 ? "0" : "") + n;
    return {
      id: id, group: "pants and jeans", name: name, colour: colour, line: line,
      front: base + id + "-front.jpg", back: base + id + "-back.jpg",
      frontM: base + id + "-front-m.jpg", backM: base + id + "-back-m.jpg",
      thumb: base + id + "-front-t.jpg"
    };
  }
  window.THR_PANTS = [
    item(1, "Barrel-leg jeans", "Vintage mid blue", "Denim"),
    item(2, "Barrel-leg jeans", "Light blue", "Denim"),
    item(3, "Wide-leg jeans", "Mid blue", "Denim"),
    item(4, "Barrel sweatpants", "Cream", "Fleece"),
    item(5, "Panelled joggers", "Heather grey", "Fleece"),
    item(6, "Double-pleat wide trousers", "Olive", "Tailored"),
    item(7, "Seamed wide-leg trousers", "Forest green", "Tailored"),
    item(8, "Split-front wide trousers", "Chocolate brown", "Tailored"),
    item(9, "Wrap-front wide-leg jeans", "Light blue", "Denim"),
    item(10, "Wrap-waist wide-leg jeans", "Washed black", "Denim"),
    item(11, "Balloon jeans", "Raw indigo with white stitching", "Denim"),
    item(12, "Wide-leg crop jeans", "Dark indigo with ecru stitching", "Denim")
  ];
})();
