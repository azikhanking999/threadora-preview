/* Jackets and coats: the first catalogue group built from "close recreation" images.
   Each image is our own render (no logos, labels or people), made from a private reference
   so the silhouette and details match a current style. The references are never published.
   Names are plain descriptions of the style. No SKU, fabric or number is claimed here:
   those are agreed on the sample, and the tech pack comes next. */
(function () {
  var base = "img/jackets/";
  function item(n, name, colour, line) {
    var id = "jk" + (n < 10 ? "0" : "") + n;
    return {
      id: id, group: "jackets and coats", name: name, colour: colour, line: line,
      front: base + id + "-front.jpg", back: base + id + "-back.jpg",
      frontM: base + id + "-front-m.jpg", backM: base + id + "-back-m.jpg",
      thumb: base + id + "-front-t.jpg"
    };
  }
  window.THR_JACKETS = [
    item(1, "Cropped puffer jacket", "Beige", "Puffer"),
    item(2, "Washed bomber jacket", "Washed brown", "Bomber"),
    item(3, "Cropped suede zip jacket", "Brown", "Suede look"),
    item(4, "Suede chore jacket", "Chestnut", "Suede look"),
    item(5, "Chunky knit zip jacket", "Dark chocolate", "Knit"),
    item(6, "Cropped wool jacket", "Brown melange", "Wool look"),
    item(7, "Stand-collar suede jacket", "Raspberry pink", "Suede look"),
    item(8, "Cropped denim trucker jacket", "Dusty pink", "Denim"),
    item(9, "Cropped drawcord zip jacket", "Soft pink", "Zip jacket"),
    item(10, "Rib knit zip jacket", "Bubblegum pink", "Knit"),
    item(11, "Funnel-neck fleece jacket", "Blush pink", "Fleece"),
    item(12, "Cropped zip denim jacket", "Washed blue", "Denim"),
    item(13, "Panelled plush vest", "Soft taupe", "Plush"),
    item(14, "Knit bomber with plush collar", "Cream and brown", "Knit"),
    item(15, "Cropped belted trench", "Camel", "Wool look"),
    item(16, "Cropped belted wrap jacket", "Camel", "Wool look"),
    item(17, "Cropped wrap jacket", "Tobacco brown", "Wool look"),
    item(18, "Cropped pile-trim jacket", "Pistachio green", "Suede look")
  ];
})();
