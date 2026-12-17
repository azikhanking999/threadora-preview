/* Zipper gallery list (draft). Sizes, finishes and lengths are typical ranges. The real range, lengths and prices
   come from the vendor. Colour options are sample colours (see gallery-colours.js). Draw functions: gallery-art.js. */
(function () {
  var G = (window.THR_GALLERY = window.THR_GALLERY || {}), PAL = window.THR_PAL;

  var GROUPS = [
    { id: "tooth", name: "By tooth type", blurb: "The teeth decide how strong, flexible and heavy a zip is." },
    { id: "ends",  name: "By end type",   blurb: "How the zip starts and stops: closed at the bottom, opening fully, or opening from both ends." },
    { id: "pulls", name: "Sliders and pullers", blurb: "The slider moves the zip and the puller is what you hold. Both can carry your finish or logo." }
  ];

  var TAPE = ["black", "white", "navy", "charcoal", "grey", "khaki", "olive", "forest", "red", "royal", "wine", "sand", "cream", "mocha"];
  var METAL = ["brass", "nickel", "gunmetal", "bnickel", "gold", "copper", "silver"];
  var PULLC = ["nickel", "gunmetal", "bnickel", "brass", "gold", "copper"];
  var SOFT = ["black", "navy", "charcoal", "grey", "red", "royal", "olive", "wine", "mustard", "white"];

  function z(id, group, name, comp, pat, cols, chips, spec, good, make, hand, note, extra) {
    var o = { id: id, group: group, kind: "zip", name: name, comp: comp, pat: pat, colours: PAL.make(cols), colourLabel: /^pull|^slide/.test(pat) && cols === SOFT ? "Pull colours" : (cols === METAL || cols === PULLC ? "Finishes" : "Tape colours"),
      chips: chips, spec: spec, good: good, make: make, hand: hand, note: note };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  var ITEMS = [
    z("coil", "tooth", "Coil zipper", "Polyester or nylon coil teeth on a woven tape", "coil", TAPE, ["#3 to #8", "Coil"],
      [["Sizes (typical)", "#3, #5, #8"], ["Teeth", "Continuous coil spiral"], ["Tape", "Woven polyester"], ["Weight", "Light to medium"], ["Feel", "Flexible, quiet, bends with the cloth"]],
      ["hoodies", "sweatshirts", "jackets", "activewear", "bags", "vests"], ["Hoodies", "Track jackets", "Bags", "Pockets"], "Flexible and lightweight",
      "The most common zip on casual wear. The coil bends with soft cloth and can be cut to length."),
    z("metal-brass", "tooth", "Metal zipper, brass", "Brass teeth on a woven cotton or polyester tape", "metal", METAL, ["#3 to #10", "Brass"],
      [["Sizes (typical)", "#3, #5, #8, #10"], ["Teeth", "Individually set brass teeth"], ["Finishes", "Antique brass, nickel, gunmetal, black nickel, gold, copper"], ["Weight", "Heavy"], ["Feel", "Solid, strong, ages well"]],
      ["jackets", "coats", "jeans", "trousers", "bags"], ["Jeans flies", "Leather and denim jackets", "Coats", "Bags"], "Heavy, strong, classic",
      "The strongest common zip. Takes plating well, so the finish can match your other hardware."),
    z("metal-alu", "tooth", "Metal zipper, aluminium", "Aluminium teeth on a woven tape", "alu", ["nickel", "silver", "gunmetal", "bnickel", "brass", "gold"], ["#3 to #8", "Aluminium"],
      [["Sizes (typical)", "#3, #5, #8"], ["Teeth", "Individually set aluminium teeth"], ["Finishes", "Silver, gunmetal, black and plated tones"], ["Weight", "Medium"], ["Feel", "Lighter than brass, still firm"]],
      ["jackets", "hoodies", "jeans", "trousers", "bags"], ["Jackets", "Hoodies", "Trousers", "Bags"], "Firm, lighter than brass",
      "A metal look at lower weight than brass. A common choice for jackets and hoodies."),
    z("plastic", "tooth", "Moulded plastic zipper", "Moulded resin teeth on a woven tape", "plastic", TAPE, ["#3 to #10", "Moulded"],
      [["Sizes (typical)", "#3, #5, #8, #10"], ["Teeth", "Individually moulded resin teeth"], ["Weight", "Light to medium"], ["Feel", "Chunky, strong, rust-free"]],
      ["jackets", "coats", "hoodies", "activewear", "bags", "vests"], ["Jackets", "Parkas", "Sportswear", "Bags"], "Chunky, strong, no rust",
      "Separate teeth that are bold to see. A good fit for outdoor and sports jackets where metal is too heavy."),
    z("invis", "tooth", "Invisible zipper", "Coil teeth turned inward behind the tape", "invis", ["black", "navy", "charcoal", "grey", "white", "cream", "sand", "wine", "olive", "mocha"], ["#3 to #5", "Hidden coil"],
      [["Sizes (typical)", "#3, #5"], ["Teeth", "Coil hidden behind the tape"], ["Tape", "Fine woven polyester"], ["Weight", "Light"], ["Feel", "Smooth, flat, closes to a plain seam"]],
      ["jackets", "vests", "bags"], ["Dresses", "Skirts", "Cushion covers", "Fitted jackets"], "Light, flat, hidden",
      "Closes so the seam looks plain. Sewn in a different way from a normal zip, so it is chosen when the style is first set up."),
    z("water", "tooth", "Water-resistant zipper", "Coil teeth on a PU-coated tape", "water", ["black", "navy", "charcoal", "olive", "forest", "red", "royal", "grey"], ["#3 to #8", "Coated tape"],
      [["Sizes (typical)", "#3, #5, #8"], ["Teeth", "Coil, with a raised sealing edge"], ["Tape", "Polyester with a PU coating"], ["Weight", "Medium"], ["Feel", "Glossy, rubbery, flexible"]],
      ["jackets", "coats", "bags", "vests"], ["Rain jackets", "Outdoor shells", "Waterproof bags"], "Glossy, sealed, flexible",
      "Keeps water out at the zip. For a fully waterproof garment the seams are taped as well."),

    z("end-closed", "ends", "Closed-end zipper", "Any tooth type, with a stop at the bottom", "end-closed", TAPE, ["Closed end", "Any tooth"],
      [["Ends", "Fixed stop at the top and the bottom"], ["Lengths", "Cut to length for each style"], ["Opens", "One way, from the top"], ["Feel", "Does not come apart"]],
      ["trousers", "jeans", "hoodies", "bags", "vests"], ["Pockets", "Trouser flies", "Skirts", "Bags"], "Fixed at both ends",
      "For anything that opens and shuts but never separates: pockets, flies and bag openings."),
    z("end-open", "ends", "Open-end (separating) zipper", "Any tooth type, with a box and pin at the bottom", "end-open", TAPE, ["Open end", "Any tooth"],
      [["Ends", "Box and pin at the bottom, stop at the top"], ["Lengths", "Cut to length for each style"], ["Opens", "Splits fully into two sides"], ["Feel", "Standard on jackets"]],
      ["jackets", "coats", "hoodies", "vests", "activewear"], ["Jackets", "Hoodies", "Coats", "Vests"], "Splits fully apart",
      "The zip a jacket or zip hoodie uses. The two sides part completely so you can put it on."),
    z("end-two", "ends", "Two-way open-end zipper", "Two sliders on one open-end zip", "end-two", TAPE, ["Two-way", "Two sliders"],
      [["Ends", "Box and pin at the bottom, two sliders"], ["Lengths", "Cut to length for each style"], ["Opens", "From the top and from the bottom"], ["Feel", "More movement in long garments"]],
      ["coats", "jackets", "bags"], ["Long coats", "Parkas", "Duffle bags"], "Opens from both ends",
      "Lets a long coat open at the hem so you can sit or walk freely."),
    z("end-rev", "ends", "Reversible zipper", "Open-end zip with a slider made to pull from both sides", "end-rev", TAPE, ["Reversible", "Open end"],
      [["Ends", "Box and pin, slider with pullers on both sides"], ["Lengths", "Cut to length for each style"], ["Opens", "From either side of the garment"], ["Feel", "Used with a clean seam on both sides"]],
      ["jackets", "vests"], ["Reversible jackets", "Reversible vests"], "Works from both sides",
      "For garments you wear inside out. Needs a clean finish on both faces, so we check the build with you first."),

    z("slide-auto", "pulls", "Auto-lock slider", "Die-cast slider with a spring pin that holds it in place", "slide-auto", PULLC, ["Auto-lock", "Slider"],
      [["Locks", "Locks when you let go of the puller"], ["Material", "Die-cast zinc alloy, plated"], ["Feel", "Stays where you leave it"]],
      ["jackets", "hoodies", "coats", "vests", "bags"], ["Jackets", "Hoodies", "Coats"], "Stays where you leave it",
      "The standard slider on jackets and hoodies. Pick it when the zip should not slip down."),
    z("slide-non", "pulls", "Non-lock slider", "Die-cast slider that moves freely", "slide-non", PULLC, ["Non-lock", "Slider"],
      [["Locks", "Moves freely, does not lock"], ["Material", "Die-cast zinc alloy, plated"], ["Feel", "Light, easy to move"]],
      ["bags", "vests"], ["Pockets", "Bag openings", "Cushion covers"], "Moves freely",
      "Used where a zip should be easy to open and close and is not under strain."),
    z("pull-tab", "pulls", "Metal pull tab", "Plated metal tab on the slider", "pull-tab", PULLC, ["Metal tab", "Plated"],
      [["Material", "Plated zinc alloy"], ["Finishes", "Same finish as the teeth, or a contrast"], ["Logo", "Can be stamped or engraved"], ["Feel", "Solid and cool to the touch"]],
      ["jackets", "hoodies", "coats", "bags", "jeans"], ["Jackets", "Hoodies", "Bags"], "Solid and classic",
      "The default puller. A custom logo can be stamped on the face."),
    z("pull-ring", "pulls", "Ring pull", "Metal ring hung from the slider", "pull-ring", PULLC, ["Ring pull", "Metal"],
      [["Material", "Plated metal wire or cast ring"], ["Finishes", "Plated to match the slider"], ["Feel", "Easy to grip, even with gloves"]],
      ["bags", "jackets", "hoodies"], ["Bags", "Sports jackets", "Backpacks"], "Easy to grip",
      "A loop that is easy to find and hold, including with gloves on."),
    z("pull-cord", "pulls", "Cord pull", "Cord loop and knot or bead on the slider", "pull-cord", SOFT, ["Cord pull", "Soft"],
      [["Material", "Polyester or nylon cord, knotted or capped"], ["Colours", "Any cord colour"], ["Feel", "Soft, light, quiet"]],
      ["jackets", "activewear", "bags", "hoodies"], ["Outdoor jackets", "Sportswear", "Bags"], "Soft, light and quiet",
      "A fabric puller that does not rattle or get cold. Common on outdoor and sports wear."),
    z("pull-leather", "pulls", "Leather pull", "Leather tab with a metal rivet on the slider", "pull-leather", ["tan", "camel", "mocha", "espresso", "black", "wine", "olive", "navy"], ["Leather tab", "Rivet"],
      [["Material", "Leather or leather-look tab, metal rivet"], ["Colours", "Dyed to match the style"], ["Logo", "Can be debossed or stamped"], ["Feel", "Warm, premium"]],
      ["jackets", "bags", "coats", "hoodies"], ["Jackets", "Bags", "Premium hoodies"], "Warm and premium",
      "Adds a leather detail to the zip. The tab can carry a debossed logo."),
    z("pull-rubber", "pulls", "Rubber or PVC pull", "Moulded rubber or PVC puller", "pull-rubber", SOFT, ["Rubber pull", "Moulded"],
      [["Material", "Soft PVC or silicone, moulded"], ["Colours", "Any Pantone colour, by mould"], ["Logo", "Raised or recessed logo is possible"], ["Feel", "Soft, grippy, waterproof"]],
      ["jackets", "activewear", "bags", "hoodies"], ["Sportswear", "Rain jackets", "Bags"], "Soft, grippy and waterproof",
      "A moulded puller in any colour. A logo can be raised or pressed into it."),
    z("pull-logo", "pulls", "Custom logo pull", "Die-cast metal puller made to your shape", "pull-logo", PULLC, ["Custom shape", "Die-cast"],
      [["Material", "Die-cast zinc alloy, plated"], ["Shape", "Your logo or shape, made from a new mould"], ["Tooling", "New mould needed"], ["Feel", "Distinctive, heavy"]],
      ["jackets", "coats", "bags", "hoodies"], ["Brand jackets", "Premium bags"], "Distinctive and heavy",
      "Your brand as the puller. A new mould is made for it, so the cost and timing are quoted by the vendor.")
  ];

  G.zippers = {
    id: "zippers", title: "Zippers", status: "draft", unit: "piece", groups: GROUPS, items: ITEMS,
    ui: { drawing: "Drawing", photos: "Real photos are added from vendor samples.", noun: "zippers", pick: "Pick a group, or search by name, garment or use.",
      make: "Used on", good: "Good for", fine: "Draft details. Sizes, finishes, lengths and prices are confirmed with the vendor before they are shown as available." }
  };
})();
