/* Shared sample colours for the trims galleries (zippers, buttons, drawcords, labels and tags).
   Names and tones are examples of the kind of range each item comes in. The real range, and any Pantone match,
   is confirmed with the vendor. Use THR_PAL.make(["black", "navy"]) to turn keys into { id, name, hex } options. */
(function () {
  var P = {
    white: ["White", "#F4F2EC"], pearl: ["Pearl white", "#EDE8DD"], cream: ["Cream", "#EFE3CF"], bone: ["Bone", "#E4DAC6"], natural: ["Natural", "#D9C7A1"],
    oat: ["Oat", "#E3D2B8"], sand: ["Sand", "#D9C6A5"], stone: ["Stone", "#CFC6B6"], khaki: ["Khaki", "#B8A57A"], olive: ["Olive", "#6F7048"],
    sage: ["Sage", "#A9B08A"], forest: ["Forest green", "#3F5846"], grey: ["Heather grey", "#A8A39A"], smoke: ["Smoke", "#8B8D8F"], charcoal: ["Charcoal", "#55504A"],
    black: ["Black", "#25221F"], navy: ["Navy", "#2F3B57"], royal: ["Royal blue", "#3A5FA0"], sky: ["Sky blue", "#A9B9C4"], denim: ["Mid blue", "#6F7F95"],
    indigo: ["Indigo", "#4D5B70"], teal: ["Teal", "#3F7C7A"], wine: ["Burgundy", "#7A3B3B"], red: ["Red", "#B3342F"], rust: ["Rust", "#A5603A"],
    orange: ["Orange", "#D9702E"], mustard: ["Mustard", "#C79A2E"], yellow: ["Yellow", "#E2B93A"], neon: ["Safety yellow", "#D2DC3A"], pink: ["Dusty pink", "#D9A7A0"],
    camel: ["Camel", "#B58B5A"], tan: ["Tan", "#C79B66"], clay: ["Clay", "#C9A27A"], walnut: ["Walnut", "#8A5630"], mocha: ["Mocha", "#6B4A33"],
    espresso: ["Espresso", "#3A281B"], horn: ["Horn brown", "#6A4B34"], lhorn: ["Light horn", "#B79A74"],
    brass: ["Antique brass", "#A98B4E"], gold: ["Bright gold", "#D6B04A"], nickel: ["Nickel", "#C5C8CB"], silver: ["Silver", "#D6D9DC"], gunmetal: ["Gunmetal", "#5A5E64"],
    bnickel: ["Black nickel", "#2B2D30"], copper: ["Copper", "#B4693F"], reflect: ["Reflective silver", "#C9CDD1"]
  };
  function make(keys) { return keys.map(function (k) { return { id: k, name: P[k][0], hex: P[k][1] }; }); }
  window.THR_PAL = { P: P, make: make };
})();
