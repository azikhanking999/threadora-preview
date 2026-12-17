/* Drawcord gallery list (draft): cords, tips and stoppers. Diameters and widths are typical ranges. The real range,
   lengths and prices come from the vendor. Colour options are samples (gallery-colours.js). Drawings: gallery-art.js. */
(function () {
  var G = (window.THR_GALLERY = window.THR_GALLERY || {}), PAL = window.THR_PAL;

  var GROUPS = [
    { id: "cord", name: "Cord and tape",         blurb: "The cord itself: round, flat, braided, elastic and specialist cords for hoods and waists." },
    { id: "tips", name: "Tips and ends",         blurb: "How the cord ends: capped, knotted, sealed or moulded so it does not fray." },
    { id: "stop", name: "Eyelets and stoppers",  blurb: "The hole the cord comes out of, and the parts that hold or adjust it." }
  ];

  var CORD = ["black", "white", "navy", "charcoal", "grey", "khaki", "olive", "forest", "red", "royal", "wine", "sand", "cream", "mustard"];
  var METAL = ["nickel", "brass", "gunmetal", "bnickel", "gold", "copper", "silver"];
  var PLAS = ["black", "white", "navy", "charcoal", "grey", "olive", "red", "royal", "wine", "orange"];

  function c(id, group, name, comp, pat, cols, chips, spec, good, make, hand, note, extra) {
    var o = { id: id, group: group, kind: "cord", name: name, comp: comp, pat: pat, colours: PAL.make(cols), colourLabel: cols === METAL ? "Finishes" : "Colours",
      chips: chips, spec: spec, good: good, make: make, hand: hand, note: note };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  var ITEMS = [
    c("flat-cot", "cord", "Flat cotton cord", "Woven cotton tape", "flat", CORD, ["5 to 15 mm wide", "Flat"],
      [["Widths (typical)", "About 5 to 15 mm"], ["Material", "Cotton, woven flat"], ["Feel", "Soft, natural, sits flat in the channel"], ["Ends", "Needs a tip or a knot"]],
      ["hoodies", "sweatshirts", "sweatpants", "shorts", "jackets"], ["Hoodies", "Sweatpants", "Shorts"], "Soft, natural and flat",
      "A flat tape cord that lies neat in a hood or waist channel and is gentle on the neck."),
    c("flat-poly", "cord", "Flat polyester cord", "Woven polyester tape", "flat", CORD, ["5 to 15 mm wide", "Flat"],
      [["Widths (typical)", "About 5 to 15 mm"], ["Material", "Polyester, woven flat"], ["Feel", "Smooth, strong, does not shrink"], ["Ends", "Can be heat-sealed or tipped"]],
      ["activewear", "sweatpants", "shorts", "jackets", "hoodies"], ["Sportswear", "Shorts", "Jackets"], "Smooth, strong, low stretch",
      "Strong and dimensionally stable. It can be heat-sealed at the ends."),
    c("round-cot", "cord", "Round cotton cord", "Twisted or knitted cotton", "round", CORD, ["3 to 8 mm", "Round"],
      [["Diameters (typical)", "About 3 to 8 mm"], ["Material", "Cotton, twisted or knitted"], ["Feel", "Soft, matt, natural"], ["Ends", "Needs a tip or a knot"]],
      ["hoodies", "sweatshirts", "sweatpants", "shorts", "bags"], ["Hoodies", "Sweatpants", "Shorts"], "Soft, matt and natural",
      "The classic hoodie string. Soft in the hand and easy to dye to match."),
    c("round-poly", "cord", "Round polyester cord", "Knitted or braided polyester", "round", CORD, ["2 to 8 mm", "Round"],
      [["Diameters (typical)", "About 2 to 8 mm"], ["Material", "Polyester, knitted or braided"], ["Feel", "Smooth, low stretch, quick to dry"], ["Ends", "Can be heat-sealed or tipped"]],
      ["activewear", "jackets", "hoodies", "shorts", "bags"], ["Jackets", "Sportswear", "Bags"], "Smooth, strong, quick to dry",
      "A stronger and smoother cord than cotton. It dries quickly and holds its colour."),
    c("braid", "cord", "Braided rope cord", "Polyester or nylon braided rope", "braid", CORD, ["4 to 10 mm", "Braided"],
      [["Diameters (typical)", "About 4 to 10 mm"], ["Material", "Polyester or nylon, braided"], ["Feel", "Chunky, textured, holds its shape"], ["Ends", "Heat-sealed or tipped"]],
      ["hoodies", "jackets", "bags", "caps"], ["Hoodies", "Jackets", "Bags"], "Chunky and textured",
      "A thicker braid that gives a bold, sporty look and keeps its shape."),
    c("elastic", "cord", "Elastic cord", "Rubber core wrapped in polyester or nylon", "elastic", CORD, ["2 to 6 mm", "Stretch"],
      [["Diameters (typical)", "About 2 to 6 mm"], ["Material", "Rubber core, polyester or nylon cover"], ["Feel", "Stretches and springs back"], ["Use", "Adjusters, cuffs and hems"]],
      ["jackets", "activewear", "hoodies", "bags", "caps"], ["Hem adjusters", "Cuffs", "Hat cords"], "Stretches and recovers",
      "Used where the cord should give and snap back, such as hems and bag closures."),
    c("wax", "cord", "Waxed cotton cord", "Cotton cord coated in wax", "waxed", ["black", "navy", "olive", "forest", "mocha", "tan", "wine", "natural"], ["2 to 5 mm", "Waxed"],
      [["Diameters (typical)", "About 2 to 5 mm"], ["Material", "Cotton with a wax coating"], ["Feel", "Smooth, slightly stiff, water-shedding"], ["Ends", "Knotted or tipped"]],
      ["jackets", "coats", "bags", "hoodies"], ["Waxed jackets", "Bags", "Coats"], "Smooth and water-shedding",
      "A slightly stiff cord that sheds water. It suits jackets and bags with a heritage feel."),
    c("reflect", "cord", "Reflective cord", "Polyester cord woven with reflective yarn", "reflect", ["reflect", "neon", "orange", "black", "navy", "white"], ["3 to 6 mm", "Reflective"],
      [["Diameters (typical)", "About 3 to 6 mm"], ["Material", "Polyester with reflective yarn"], ["Feel", "Smooth, light"], ["Use", "Shows up in headlights and torch light"]],
      ["jackets", "activewear", "hoodies", "bags"], ["Running jackets", "Cycling wear", "Bags"], "Smooth and shows up at night",
      "Lights up when a headlight or torch hits it. Useful on running and cycling wear."),
    c("leather", "cord", "Leather cord", "Round leather or leather-look cord", "leather", ["tan", "camel", "mocha", "espresso", "black", "wine", "olive"], ["2 to 4 mm", "Leather"],
      [["Diameters (typical)", "About 2 to 4 mm"], ["Material", "Leather or leather-look"], ["Feel", "Warm, premium, gets better with use"], ["Ends", "Knotted"]],
      ["jackets", "coats", "bags", "hoodies"], ["Premium hoodies", "Jackets", "Bags"], "Warm and premium",
      "A premium alternative to textile cord. Usually knotted at the ends."),

    c("tip-metal", "tips", "Metal tip", "Plated brass or steel crimped on the cord end", "tip-metal", METAL, ["Metal", "Crimped"],
      [["Sizes (typical)", "Made to fit the cord diameter"], ["Material", "Plated brass or steel"], ["Finishes", "Nickel, antique brass, gunmetal, black nickel, gold, copper"], ["Logo", "Can be stamped or engraved"]],
      ["hoodies", "jackets", "sweatpants", "bags"], ["Hoodie strings", "Jacket cords"], "Solid and premium",
      "A crimped metal cap that stops the end fraying and adds weight and polish."),
    c("tip-plastic", "tips", "Plastic tip", "Moulded or injected plastic cap", "tip-plastic", PLAS, ["Plastic", "Moulded"],
      [["Sizes (typical)", "Made to fit the cord diameter"], ["Material", "Plastic, glued or crimped on"], ["Colours", "Many colours"], ["Logo", "Can carry a raised logo"]],
      ["hoodies", "sweatpants", "activewear", "shorts", "jackets"], ["Hoodie strings", "Sweatpants", "Shorts"], "Light and colourful",
      "A light cap in any colour. A logo can be raised on the face."),
    c("tip-knot", "tips", "Knotted end", "Cord tied in a knot", "tip-knot", CORD, ["Knot", "No tip"],
      [["Sizes (typical)", "Knot size follows the cord"], ["Material", "Same as the cord"], ["Feel", "Soft, quiet, no hard parts"], ["Use", "Low cost, no extra parts"]],
      ["hoodies", "sweatpants", "shorts", "bags"], ["Casual hoodies", "Sweatpants", "Bags"], "Soft with no hard parts",
      "No extra parts, so it is soft and quiet. The knot also stops the cord pulling back through."),
    c("tip-heat", "tips", "Heat-sealed end", "Cord end melted and shaped to a point", "tip-heat", CORD, ["Sealed", "Pointed"],
      [["Sizes (typical)", "Made from the cord itself"], ["Material", "Polyester or nylon cord only"], ["Feel", "Stiff point, makes threading easy"], ["Use", "Low cost, no extra parts"]],
      ["activewear", "sweatpants", "jackets", "shorts", "hoodies"], ["Sportswear", "Jackets", "Shorts"], "Stiff point, easy to thread",
      "The end is melted so it does not fray and is stiff enough to thread. It only works with synthetic cord."),
    c("tip-dip", "tips", "Dipped or moulded rubber end", "Cord end dipped or moulded in PVC or silicone", "tip-dip", PLAS, ["Rubber", "Moulded"],
      [["Sizes (typical)", "Made to fit the cord diameter"], ["Material", "PVC or silicone"], ["Colours", "Any Pantone colour, by mould"], ["Feel", "Soft, grippy, waterproof"]],
      ["jackets", "activewear", "hoodies", "bags"], ["Outdoor jackets", "Sportswear", "Bags"], "Soft, grippy and waterproof",
      "A soft rubber end that is easy to grip and does not rattle."),
    c("tip-barrel", "tips", "Barrel end", "Larger moulded or turned end cap", "tip-barrel", METAL, ["Barrel", "Metal or resin"],
      [["Sizes (typical)", "Larger than a standard tip"], ["Material", "Metal, resin or wood"], ["Finishes", "Nickel, antique brass, gunmetal, gold, copper"], ["Feel", "Chunky, easy to hold"]],
      ["hoodies", "jackets", "coats", "bags"], ["Premium hoodies", "Coats", "Bags"], "Chunky and easy to hold",
      "A bigger end that is easy to find and hold, and also stops the cord pulling through."),

    c("eyelet", "stop", "Metal eyelet", "Plated brass or steel ring and washer", "eyelet", METAL, ["Metal", "Pressed on"],
      [["Sizes (typical)", "About 4 to 12 mm hole"], ["Fixing", "Pressed on with a tool"], ["Finishes", "Nickel, antique brass, gunmetal, black nickel, gold, copper"], ["Feel", "Reinforces the hole in the cloth"]],
      ["hoodies", "jackets", "sweatshirts", "bags", "caps"], ["Hood eyelets", "Waist cords", "Bags"], "Strong and reinforcing",
      "A metal ring that reinforces the hole a cord passes through. Pressed on with a tool."),
    c("grom", "stop", "Grommet (two-part)", "Larger ring and washer set", "grom", METAL, ["Metal", "Two-part"],
      [["Sizes (typical)", "About 8 to 20 mm hole"], ["Fixing", "Ring and washer pressed together"], ["Finishes", "Nickel, antique brass, gunmetal, black nickel, gold, copper"], ["Feel", "Larger and more visible"]],
      ["jackets", "coats", "bags", "caps"], ["Coats", "Bags", "Jackets"], "Larger and more visible",
      "A bigger two-part ring for thick cord and heavy cloth. Often a design detail on its own."),
    c("stop-spring", "stop", "Spring cord lock", "Plastic body with a spring-loaded button", "stop-spring", PLAS, ["Cord lock", "Spring"],
      [["Sizes (typical)", "For cords of about 2 to 6 mm"], ["Material", "Plastic body, steel spring"], ["Colours", "Many colours"], ["Feel", "Press to move, release to hold"]],
      ["jackets", "activewear", "hoodies", "bags", "caps"], ["Jacket hems", "Hoods", "Bags"], "Press to move, release to hold",
      "Holds the cord where you leave it and lets it go when you press. Common on jacket hems and hoods."),
    c("stop-toggle", "stop", "Barrel toggle", "Plastic or metal barrel with a cross hole", "stop-toggle", METAL, ["Toggle", "Barrel"],
      [["Sizes (typical)", "For cords of about 3 to 8 mm"], ["Material", "Metal or resin"], ["Finishes", "Nickel, antique brass, gunmetal, gold"], ["Feel", "Chunky and easy to adjust"]],
      ["coats", "jackets", "bags", "hoodies"], ["Coat hems", "Jacket cords", "Bags"], "Chunky and easy to adjust",
      "A simple barrel that the cord passes through. It is held in place by friction."),
    c("stop-ball", "stop", "Ball stopper", "Plastic or metal ball on the cord", "stop-ball", PLAS, ["Ball", "Stopper"],
      [["Sizes (typical)", "For cords of about 2 to 5 mm"], ["Material", "Plastic or metal"], ["Colours", "Many colours"], ["Feel", "Small, light, easy to grip"]],
      ["hoodies", "sweatpants", "shorts", "bags", "caps"], ["Hood strings", "Waist cords", "Bags"], "Small and easy to grip",
      "A ball at the end of the cord that gives you something to grip and stops it slipping through.")
  ];

  G.drawcords = {
    id: "drawcords", title: "Drawcords", status: "draft", unit: "metre", groups: GROUPS, items: ITEMS,
    ui: { drawing: "Drawing", photos: "Real photos are added from vendor samples.", noun: "cords and parts", pick: "Pick a group, or search by name, garment or use.",
      make: "Used on", good: "Good for", fine: "Draft details. Diameters, lengths and prices are confirmed with the vendor before they are shown as available." }
  };
  /* the first colour is the one the card shows: pick a lively one so the cords look different from each other */
  var FIRST = { "flat-cot": "sand", "flat-poly": "navy", "round-cot": "olive", "round-poly": "red", "braid": "royal", "elastic": "mustard", "wax": "olive", "tip-plastic": "red", "tip-dip": "orange", "tip-heat": "wine", "tip-knot": "forest", "stop-spring": "royal", "stop-ball": "orange" };
  ITEMS.forEach(function (it) {
    var f = FIRST[it.id]; if (!f) return;
    var at = -1; it.colours.forEach(function (c, i) { if (c.id === f) at = i; });
    if (at > 0) it.colours.unshift(it.colours.splice(at, 1)[0]);
  });
  /* tips and stoppers are priced per piece, cords per metre */
  ITEMS.forEach(function (it) { if (it.group !== "cord") it.unit = "piece"; });
})();
