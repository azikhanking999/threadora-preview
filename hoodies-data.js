/* Hoodies and zip-ups: second catalogue group built from "close recreation" images.
   Each image is our own render (no logos, labels, annotations or people), made from a private
   reference so the silhouette and details match a current style. The references are never published.
   Names are plain descriptions of the style. No SKU, fabric or number is claimed here (a style that gets a real listing carries its SKU and leaves the previews):
   those are agreed on the sample, and the tech pack comes next. */
(function () {
  var base = "img/hoodies/";
  function item(n, name, colour, line, sku) {
    var id = "hd" + (n < 10 ? "0" : "") + n;
    return {
      id: id, sku: sku || "", group: "hoodies and zip-ups", name: name, colour: colour, line: line,
      front: base + id + "-front.jpg", back: base + id + "-back.jpg",
      frontM: base + id + "-front-m.jpg", backM: base + id + "-back-m.jpg",
      thumb: base + id + "-front-t.jpg"
    };
  }
  window.THR_HOODIES = [
    item(1, "Sherpa-lined zip hoodie", "Black with cream lining", "Sherpa"),
    item(2, "Cropped corset zip hoodie", "Heather grey with burgundy stripe", "Zip hoodie"),
    item(3, "Cropped sherpa hoodie", "Cream", "Sherpa", "THR-H11"),
    item(4, "Colour-block hoodie", "Slate blue, cream and navy", "Colour block"),
    item(5, "Raglan half-zip hoodie", "Oatmeal with brown", "Half-zip"),
    item(6, "Contrast-lined pullover hoodie", "Black with light grey lining", "Pullover"),
    item(7, "Contrast-lined pullover hoodie", "Heather grey with navy lining", "Pullover"),
    item(8, "Pullover hoodie", "Coffee brown", "Pullover")
  ];
})();
