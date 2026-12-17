/* Button and snap gallery list (draft). Sizes are typical ranges (ligne is the button trade unit: 40 ligne is about 25 mm).
   The real range, sizes and prices come from the vendor. Colour options are samples (gallery-colours.js). Drawings: gallery-art.js. */
(function () {
  var G = (window.THR_GALLERY = window.THR_GALLERY || {}), PAL = window.THR_PAL;

  var GROUPS = [
    { id: "sew",   name: "Sew-through buttons", blurb: "Flat buttons with holes. Sewn on with thread, for shirts, knitwear and coats." },
    { id: "shank", name: "Shank and covered",   blurb: "Buttons with a loop at the back, and buttons covered in the garment cloth." },
    { id: "jeans", name: "Jeans buttons and rivets", blurb: "Hammered-on hardware for denim and workwear." },
    { id: "snaps", name: "Snaps and toggles",   blurb: "Press fasteners and toggles for jackets, kidswear and coats." }
  ];

  var SOLID = ["white", "black", "navy", "grey", "charcoal", "khaki", "olive", "wine", "sand", "cream", "red", "sky"];
  var METAL = ["nickel", "brass", "gunmetal", "bnickel", "gold", "copper", "silver"];

  function b(id, group, name, comp, pat, cols, chips, spec, good, make, hand, note, extra) {
    var o = { id: id, group: group, kind: "button", name: name, comp: comp, pat: pat, colours: PAL.make(cols), colourLabel: cols === METAL ? "Finishes" : "Colours",
      chips: chips, spec: spec, good: good, make: make, hand: hand, note: note };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  var ITEMS = [
    b("poly4", "sew", "Polyester 4-hole button", "Moulded polyester resin", "b4", SOLID, ["11 to 40 ligne", "4-hole"],
      [["Sizes (typical)", "About 7 to 25 mm across"], ["Holes", "Four, sewn in a cross or a pair of bars"], ["Material", "Polyester resin"], ["Feel", "Smooth, hard-wearing, washes well"]],
      ["shirts", "polos", "jackets", "coats", "knitwear"], ["Shirts", "Polos", "Jackets", "Cardigans"], "Smooth and hard-wearing",
      "The standard shirt button. Takes any colour and stands up to repeat washing and ironing."),
    b("poly2", "sew", "Polyester 2-hole button", "Moulded polyester resin", "b2", SOLID, ["11 to 36 ligne", "2-hole"],
      [["Sizes (typical)", "About 7 to 23 mm across"], ["Holes", "Two"], ["Material", "Polyester resin"], ["Feel", "Light, flat"]],
      ["shirts", "knitwear", "jackets", "bags"], ["Light shirts", "Knitwear", "Linings"], "Light and flat",
      "A lighter, simpler button for fine cloth and everyday garments."),
    b("shell", "sew", "Shell button", "Real mother-of-pearl shell, cut and polished", "shell", ["pearl", "cream", "white", "smoke", "black", "sand"], ["11 to 28 ligne", "Real shell"],
      [["Sizes (typical)", "About 7 to 18 mm across"], ["Holes", "Two or four"], ["Material", "Natural shell"], ["Feel", "Cool, glossy, each one slightly different"]],
      ["shirts", "polos", "knitwear"], ["Dress shirts", "Blouses", "Premium polos"], "Cool and glossy",
      "A natural button with a pearly shimmer. Colour varies a little from button to button."),
    b("corozo", "sew", "Corozo (tagua nut) button", "Carved from the seed of the tagua palm", "corozo", ["natural", "sand", "khaki", "horn", "espresso", "olive", "navy", "wine", "black"], ["18 to 40 ligne", "Natural"],
      [["Sizes (typical)", "About 11 to 25 mm across"], ["Holes", "Two or four"], ["Material", "Plant-based, natural seed"], ["Feel", "Matt, warm, takes dye well"]],
      ["coats", "jackets", "knitwear", "shirts"], ["Coats", "Blazers", "Knitwear"], "Matt, warm and natural",
      "A natural alternative to plastic with a matt face. It can be dyed to many colours."),
    b("horn", "sew", "Horn-effect button", "Polyester resin made to look like horn", "horn", ["horn", "lhorn", "natural", "espresso", "black", "olive", "navy", "wine"], ["20 to 40 ligne", "Resin"],
      [["Sizes (typical)", "About 13 to 25 mm across"], ["Holes", "Two or four"], ["Material", "Resin, patterned like horn"], ["Feel", "Glossy with a streaked pattern"]],
      ["coats", "jackets", "knitwear", "shirts"], ["Duffle coats", "Blazers", "Cardigans"], "Glossy with a streaked pattern",
      "The look of horn at a steadier price and colour. Real horn is possible and is quoted separately."),
    b("wood", "sew", "Wood button", "Turned and finished wood", "wood", ["natural", "oat", "mocha", "walnut", "espresso", "black"], ["18 to 36 ligne", "Wood"],
      [["Sizes (typical)", "About 11 to 23 mm across"], ["Holes", "Two or four"], ["Material", "Natural wood, sealed"], ["Feel", "Light, warm, visible grain"]],
      ["knitwear", "coats", "jackets", "shirts"], ["Cardigans", "Knit coats", "Casual shirts"], "Light, warm, visible grain",
      "A natural button for knitwear and casual coats. The grain differs from button to button."),

    b("metal", "shank", "Metal shank button", "Plated metal front with a shank at the back", "metal", METAL, ["18 to 44 ligne", "Shank"],
      [["Sizes (typical)", "About 11 to 28 mm across"], ["Fixing", "Shank loop, sewn on"], ["Finishes", "Antique brass, nickel, gunmetal, black nickel, gold, copper"], ["Feel", "Solid, with the logo embossed if you want"]],
      ["jackets", "coats", "vests", "knitwear"], ["Blazers", "Coats", "Vests", "Military jackets"], "Solid, can carry a logo",
      "The look of a tailored jacket. The face can carry an embossed logo."),
    b("cover", "shank", "Fabric-covered button", "Metal or plastic base covered in the garment cloth", "cover", ["black", "navy", "charcoal", "grey", "cream", "sand", "olive", "wine", "denim"], ["18 to 40 ligne", "Self cloth"],
      [["Sizes (typical)", "About 11 to 25 mm across"], ["Fixing", "Shank at the back"], ["Cover", "Your garment cloth, so it matches"], ["Feel", "Soft, blends in"]],
      ["coats", "jackets", "vests", "shirts"], ["Dresses", "Coats", "Blazers"], "Soft and matching",
      "Covered in the same cloth as the garment, so the button blends in. Made to order for each cloth."),

    b("tack", "jeans", "Jeans tack button", "Plated metal button hammered on through the cloth", "tack", METAL, ["Hammer-on", "Metal"],
      [["Sizes (typical)", "About 17 to 20 mm across"], ["Fixing", "Hammered on with a pin through the waistband"], ["Finishes", "Antique brass, nickel, gunmetal, black nickel, copper"], ["Logo", "Embossed with your logo"]],
      ["jeans", "trousers", "jackets", "bags"], ["Jeans waistbands", "Denim jackets", "Work trousers"], "Hammered on, very secure",
      "The button on a pair of jeans. It is hammered on with a pin, so it does not come loose."),
    b("rivet", "jeans", "Rivets", "Plated metal rivets, hammered on", "rivet", METAL, ["Hammer-on", "Metal"],
      [["Sizes (typical)", "About 7 to 10 mm head"], ["Fixing", "Hammered through the cloth"], ["Finishes", "Antique brass, nickel, gunmetal, black nickel, copper"], ["Use", "Strengthens pocket corners and seams"]],
      ["jeans", "trousers", "jackets", "bags"], ["Pocket corners", "Denim jackets", "Bags"], "Small, strong, hammered on",
      "Small metal studs at pocket corners and stress points. They can be plain or carry a logo."),

    b("snap", "snaps", "Metal ring snap", "Plated brass or steel four-part press fastener", "snap", METAL, ["10 to 17 mm", "Metal"],
      [["Sizes (typical)", "About 10 to 17 mm across"], ["Fixing", "Pressed on with a tool, no sewing"], ["Finishes", "Nickel, antique brass, gunmetal, black nickel, gold"], ["Feel", "Snaps shut with a click"]],
      ["jackets", "shirts", "coats", "vests", "bags"], ["Western shirts", "Jackets", "Vests"], "Closes with a click",
      "A press stud that is set with a tool and needs no sewing. Cap, socket, stud and post."),
    b("snapp", "snaps", "Plastic snap", "Moulded plastic four-part press fastener", "snapp", SOLID, ["10 to 20 mm", "Plastic"],
      [["Sizes (typical)", "About 10 to 20 mm across"], ["Fixing", "Pressed on with a tool, no sewing"], ["Colours", "Many colours, to match the cloth"], ["Feel", "Light, does not rust"]],
      ["jackets", "activewear", "bags", "vests"], ["Rain jackets", "Sportswear", "Bags"], "Light, colourful, rust-free",
      "A press fastener for light and wet-weather wear. It will not rust and comes in many colours."),
    b("toggle", "snaps", "Toggle", "Horn, wood or resin toggle on a cord loop", "toggle", ["horn", "lhorn", "natural", "walnut", "espresso", "black", "olive", "navy"], ["Toggle", "Cord loop"],
      [["Sizes (typical)", "About 40 to 80 mm long"], ["Fixing", "Sewn on, closes through a cord or leather loop"], ["Material", "Resin, wood or horn"], ["Feel", "Chunky, traditional"]],
      ["coats", "jackets", "knitwear"], ["Duffle coats", "Toggle coats", "Knit jackets"], "Chunky and traditional",
      "The closure on a duffle coat. It goes through a loop and holds the coat shut.")
  ];

  G.buttons = {
    id: "buttons", title: "Buttons and snaps", status: "draft", unit: "piece", groups: GROUPS, items: ITEMS,
    ui: { drawing: "Drawing", photos: "Real photos are added from vendor samples.", noun: "buttons and snaps", pick: "Pick a group, or search by name, garment or use.",
      make: "Used on", good: "Good for", fine: "Draft details. Sizes, finishes and prices are confirmed with the vendor before they are shown as available." }
  };
})();
