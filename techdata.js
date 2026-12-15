/* Threadora tech pack data: one spec per garment kind, plus small per-style changes.
   Everything here is a DRAFT starting spec written by Threadora. It is confirmed (or changed) on the
   pre-production sample with the partner factory. Nothing here is a claim about test results or certificates. */
window.TechData = (function () {
  var SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"], BASE = 2; /* M is the sample size */

  /* point of measure: [code, name, how to measure, size M in cm, grade per size in cm, tolerance +/- cm] */
  function P(code, name, how, m, g, tol) { return { code: code, name: name, how: how, m: m, g: g, tol: tol }; }

  var TOP_COMMON_HOW = {
    chest: "Straight across, 2.5 cm below the armhole point, garment laid flat",
    length: "From high point of shoulder (next to the neck) straight down to the hem",
    shoulder: "Shoulder point to shoulder point, across the back",
    armhole: "High point of shoulder to the armhole seam, in a straight line",
    sleeve: "Shoulder point along the sleeve centre to the sleeve opening",
    bicep: "2.5 cm below the armhole point, across the sleeve",
    hem: "Straight across the finished hem, relaxed",
    neckw: "Neck seam to neck seam, straight across, relaxed",
    fneck: "High point of shoulder down to the front neck seam",
    bneck: "High point of shoulder down to the back neck seam"
  };

  var POM = {
    tee: [
      P("A", "Chest width", TOP_COMMON_HOW.chest, 52, 2, 1),
      P("B", "Body length", TOP_COMMON_HOW.length, 71, 1.5, 1),
      P("C", "Across shoulder", TOP_COMMON_HOW.shoulder, 45, 1.2, 0.5),
      P("D", "Armhole drop", TOP_COMMON_HOW.armhole, 23, 0.8, 0.5),
      P("E", "Sleeve length", TOP_COMMON_HOW.sleeve, 21, 0.7, 0.5),
      P("F", "Sleeve opening, relaxed", "Straight across the finished sleeve hem", 17.5, 0.7, 0.5),
      P("G", "Bicep width", TOP_COMMON_HOW.bicep, 18.5, 0.8, 0.5),
      P("H", "Hem width", TOP_COMMON_HOW.hem, 52, 2, 1),
      P("I", "Neck width", TOP_COMMON_HOW.neckw, 18, 0.3, 0.5),
      P("J", "Front neck drop", TOP_COMMON_HOW.fneck, 8.5, 0.2, 0.3),
      P("K", "Back neck drop", TOP_COMMON_HOW.bneck, 2.2, 0, 0.3),
      P("L", "Neck rib height", "Finished rib, measured at the centre front", 2, 0, 0.2)
    ],
    "tee-boxy": [
      P("A", "Chest width", TOP_COMMON_HOW.chest, 57, 2.2, 1),
      P("B", "Body length", TOP_COMMON_HOW.length, 69, 1.5, 1),
      P("C", "Across shoulder (dropped)", TOP_COMMON_HOW.shoulder, 50, 1.3, 0.5),
      P("D", "Armhole drop", TOP_COMMON_HOW.armhole, 26, 0.9, 0.5),
      P("E", "Sleeve length", TOP_COMMON_HOW.sleeve, 23, 0.7, 0.5),
      P("F", "Sleeve opening, relaxed", "Straight across the finished sleeve hem", 20, 0.7, 0.5),
      P("G", "Bicep width", TOP_COMMON_HOW.bicep, 21, 0.9, 0.5),
      P("H", "Hem width", TOP_COMMON_HOW.hem, 57, 2.2, 1),
      P("I", "Neck width", TOP_COMMON_HOW.neckw, 19, 0.3, 0.5),
      P("J", "Front neck drop", TOP_COMMON_HOW.fneck, 9, 0.2, 0.3),
      P("K", "Back neck drop", TOP_COMMON_HOW.bneck, 2.5, 0, 0.3),
      P("L", "Neck rib height", "Finished rib, measured at the centre front", 2.2, 0, 0.2)
    ],
    "tee-long": [
      P("A", "Chest width", TOP_COMMON_HOW.chest, 52, 2, 1),
      P("B", "Body length", TOP_COMMON_HOW.length, 71, 1.5, 1),
      P("C", "Across shoulder", TOP_COMMON_HOW.shoulder, 45, 1.2, 0.5),
      P("D", "Armhole drop", TOP_COMMON_HOW.armhole, 23, 0.8, 0.5),
      P("E", "Sleeve length", TOP_COMMON_HOW.sleeve, 62, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished sleeve hem", 8.5, 0.4, 0.4),
      P("G", "Bicep width", TOP_COMMON_HOW.bicep, 18.5, 0.8, 0.5),
      P("H", "Hem width", TOP_COMMON_HOW.hem, 52, 2, 1),
      P("I", "Neck width", TOP_COMMON_HOW.neckw, 18, 0.3, 0.5),
      P("J", "Front neck drop", TOP_COMMON_HOW.fneck, 8.5, 0.2, 0.3),
      P("K", "Back neck drop", TOP_COMMON_HOW.bneck, 2.2, 0, 0.3),
      P("L", "Neck rib height", "Finished rib, measured at the centre front", 2, 0, 0.2)
    ],
    hoodie: [
      P("A", "Chest width", TOP_COMMON_HOW.chest, 58, 2.3, 1.2),
      P("B", "Body length", TOP_COMMON_HOW.length, 69, 1.5, 1),
      P("C", "Across shoulder (dropped)", TOP_COMMON_HOW.shoulder, 50, 1.3, 0.6),
      P("D", "Armhole drop", TOP_COMMON_HOW.armhole, 27, 0.9, 0.5),
      P("E", "Sleeve length", TOP_COMMON_HOW.sleeve, 62, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished rib cuff", 8, 0.4, 0.4),
      P("G", "Bicep width", TOP_COMMON_HOW.bicep, 21, 0.9, 0.5),
      P("H", "Hem width, relaxed", "Straight across the finished rib hem, relaxed", 49, 2, 1),
      P("I", "Hood height", "Neck seam at centre front to the top of the hood, flat", 36, 0.5, 0.6),
      P("J", "Hood width", "Widest point of the hood, flat", 29, 0.5, 0.5),
      P("K", "Hem rib height", "Finished rib", 7.5, 0, 0.3),
      P("L", "Cuff rib height", "Finished rib", 7, 0, 0.3)
    ],
    "hoodie-zip": [
      P("A", "Chest width", TOP_COMMON_HOW.chest, 58, 2.3, 1.2),
      P("B", "Body length", TOP_COMMON_HOW.length, 69, 1.5, 1),
      P("C", "Across shoulder (dropped)", TOP_COMMON_HOW.shoulder, 50, 1.3, 0.6),
      P("D", "Armhole drop", TOP_COMMON_HOW.armhole, 27, 0.9, 0.5),
      P("E", "Sleeve length", TOP_COMMON_HOW.sleeve, 62, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished rib cuff", 8, 0.4, 0.4),
      P("G", "Bicep width", TOP_COMMON_HOW.bicep, 21, 0.9, 0.5),
      P("H", "Hem width, relaxed", "Straight across the finished rib hem, relaxed", 49, 2, 1),
      P("I", "Hood height", "Neck seam at centre front to the top of the hood, flat", 36, 0.5, 0.6),
      P("J", "Hood width", "Widest point of the hood, flat", 29, 0.5, 0.5),
      P("K", "Zip length", "Zip tape end to end, closed, garment flat", 66, 1.5, 0.8),
      P("L", "Side pocket opening", "Along the pocket opening, in a straight line", 16, 0.3, 0.5)
    ],
    sweat: [
      P("A", "Chest width", TOP_COMMON_HOW.chest, 57, 2.3, 1.2),
      P("B", "Body length", TOP_COMMON_HOW.length, 67, 1.5, 1),
      P("C", "Across shoulder (dropped)", TOP_COMMON_HOW.shoulder, 49, 1.3, 0.6),
      P("D", "Armhole drop", TOP_COMMON_HOW.armhole, 26, 0.9, 0.5),
      P("E", "Sleeve length", TOP_COMMON_HOW.sleeve, 62, 1, 0.8),
      P("F", "Cuff opening, relaxed", "Straight across the finished rib cuff", 8, 0.4, 0.4),
      P("G", "Bicep width", TOP_COMMON_HOW.bicep, 20.5, 0.9, 0.5),
      P("H", "Hem width, relaxed", "Straight across the finished rib hem, relaxed", 48, 2, 1),
      P("I", "Neck width", TOP_COMMON_HOW.neckw, 19, 0.3, 0.5),
      P("J", "Front neck drop", TOP_COMMON_HOW.fneck, 9, 0.2, 0.3),
      P("K", "Neck rib height", "Finished rib, measured at the centre front", 2.5, 0, 0.2),
      P("L", "Hem and cuff rib height", "Finished rib", 6.5, 0, 0.3)
    ],
    active: [
      P("A", "Chest width, relaxed", TOP_COMMON_HOW.chest, 49, 1.9, 1),
      P("B", "Body length", TOP_COMMON_HOW.length, 68, 1.5, 1),
      P("C", "Across shoulder", TOP_COMMON_HOW.shoulder, 41, 1.1, 0.5),
      P("D", "Armhole drop", TOP_COMMON_HOW.armhole, 21, 0.8, 0.5),
      P("E", "Sleeve length (raglan)", "Neck point along the raglan seam and sleeve to the opening", 25, 0.7, 0.5),
      P("F", "Sleeve opening, relaxed", "Straight across the finished sleeve hem", 16.5, 0.6, 0.5),
      P("G", "Bicep width", TOP_COMMON_HOW.bicep, 17.5, 0.8, 0.5),
      P("H", "Hem width, relaxed", TOP_COMMON_HOW.hem, 48, 1.9, 1),
      P("I", "Neck width", TOP_COMMON_HOW.neckw, 17, 0.3, 0.5),
      P("J", "Front neck drop", TOP_COMMON_HOW.fneck, 9, 0.2, 0.3),
      P("K", "Back neck drop", TOP_COMMON_HOW.bneck, 3, 0, 0.3),
      P("L", "Neck binding width", "Finished binding", 1.2, 0, 0.2)
    ],
    trouser: [
      P("A", "Waist, relaxed", "Straight across the top of the waistband, closed", 40, 2, 1),
      P("B", "Outseam", "Top of waistband along the side seam to the hem", 104, 1, 1),
      P("C", "Leg opening", "Straight across the hem", 20, 0.5, 0.5),
      P("D", "Hip", "Straight across, 18 cm below the top of the waistband", 52, 2, 1),
      P("E", "Front rise", "Crotch seam to the top of the waistband, centre front", 27.5, 0.5, 0.5),
      P("F", "Back rise", "Crotch seam to the top of the waistband, centre back", 38, 0.5, 0.5),
      P("G", "Thigh", "Straight across, 2.5 cm below the crotch seam", 29, 1.2, 0.6),
      P("H", "Knee", "Straight across, halfway down the inseam", 23, 0.7, 0.5),
      P("I", "Inseam", "Crotch seam along the inside leg to the hem", 77, 0.7, 0.8),
      P("J", "Waistband height", "Finished waistband", 3.5, 0, 0.2),
      P("K", "Fly length", "Top of the fly to the end of the stitching", 16, 0, 0.3)
    ],
    jogger: [
      P("A", "Waist, relaxed", "Straight across the top of the waistband, relaxed", 36, 2.5, 1),
      P("B", "Outseam", "Top of waistband along the side seam to the cuff", 104, 1, 1),
      P("C", "Cuff opening, relaxed", "Straight across the finished rib cuff", 9, 0.4, 0.4),
      P("D", "Hip", "Straight across, 18 cm below the top of the waistband", 52, 2, 1),
      P("E", "Front rise", "Crotch seam to the top of the waistband, centre front", 29, 0.5, 0.5),
      P("F", "Back rise", "Crotch seam to the top of the waistband, centre back", 40, 0.5, 0.5),
      P("G", "Thigh", "Straight across, 2.5 cm below the crotch seam", 30, 1.3, 0.6),
      P("H", "Knee", "Straight across, halfway down the inseam", 24, 0.6, 0.5),
      P("I", "Inseam", "Crotch seam along the inside leg to the cuff", 75, 0.7, 0.8),
      P("J", "Waistband height", "Finished waistband", 4, 0, 0.2),
      P("K", "Cuff rib height", "Finished rib", 7, 0, 0.3),
      P("L", "Side pocket opening", "Along the pocket opening, in a straight line", 17, 0.3, 0.5)
    ],
    leggings: [
      P("A", "Waist, relaxed", "Straight across the top of the waistband, relaxed", 27, 2, 1),
      P("B", "Outseam", "Top of waistband along the side seam to the hem", 101, 1, 1),
      P("C", "Leg opening, relaxed", "Straight across the hem, relaxed", 10.5, 0.4, 0.4),
      P("D", "Hip, relaxed", "Straight across, 18 cm below the top of the waistband", 37, 2, 1),
      P("E", "Front rise", "Crotch seam to the top of the waistband, centre front", 26, 0.5, 0.5),
      P("F", "Back rise", "Crotch seam to the top of the waistband, centre back", 34, 0.5, 0.5),
      P("G", "Thigh, relaxed", "Straight across, 2.5 cm below the crotch seam", 22, 1.1, 0.6),
      P("H", "Knee, relaxed", "Straight across, halfway down the inseam", 16.5, 0.6, 0.5),
      P("I", "Inseam", "Crotch seam along the inside leg to the hem", 75, 0.7, 0.8),
      P("J", "Waistband height", "Finished waistband, folded", 5, 0, 0.2)
    ]
  };

  /* small per-style changes to the kind spec: delta in cm by point code, applied to every size */
  var ADJ = {
    "THR-A04": { A: -3, D: -3, G: -3, H: -3 },
    "THR-P05": { C: -3, H: -1.5 },
    "THR-P02": { G: 2, H: 2, C: 1.5 },
    "THR-P04": { D: -1, G: -1 },
    "THR-H04": { B: -1, A: -1 },
    "THR-A03": { A: -1, H: -1 },
    "THR-T06": { A: -1, H: -1 },
    "THR-S03": { A: 1, H: 1 },
    "THR-H05": { A: 1, H: 1 },
    "THR-T07": { A: 1, H: 1 }
  };

  /* seams and operations. x,y is the number position on the FRONT flat; back:true puts it on the back flat.
     [operation, stitch, density, finish, note] */
  function OP(op, stitch, density, finish, note, pos, back) { return { op: op, stitch: stitch, density: density, finish: finish, note: note, pos: pos, back: !!back }; }
  var L4 = "4-thread overlock (ISO 514)", CS = "Coverstitch (ISO 406)", LS = "Lockstitch (ISO 301)", FL = "Flatlock (ISO 607)", O3 = "3-thread overlock (ISO 504)";

  var OPS = {
    tee: [
      OP("Neck rib", L4, "10 to 12 SPI", "Rib attached with overlock, topstitched on the inside neck tape with coverstitch", "Rib cut 85 to 88 percent of the neck opening so it lies flat. Neck rib recovers after stretching.", [200, 76]),
      OP("Shoulder seam", L4, "10 to 12 SPI", "Self-fabric tape, 1 cm, taped from neck point to shoulder point", "Seam sits slightly to the back. Tape is stitched in the same operation.", [128, 74]),
      OP("Armhole seam", L4, "10 to 12 SPI", "Sleeve set into the body, seam pressed towards the body", "Match the notch at the shoulder and the underarm.", [96, 118]),
      OP("Side seam", L4, "10 to 12 SPI", "One piece with the sleeve underarm seam, straight, no twist", "Care label caught in the left side seam, 15 cm above the hem.", [101, 300]),
      OP("Sleeve hem", CS, "10 to 12 SPI", "Single turn, 2 cm, coverstitch on the outside", "Even hem depth. No tunnelling or skipped stitches.", [350, 172]),
      OP("Body hem", CS, "10 to 12 SPI", "Single turn, 2.5 cm, coverstitch on the outside", "Hem ends overlap 1 cm at the side seam and are finished flat.", [200, 392]),
      OP("Main label", LS, "10 to 12 SPI", "Woven main label, centre back neck, sewn on all four sides", "Label sits 1 cm below the rib. Heat-transfer size label can replace the sewn one on request.", [200, 66], true)
    ],
    hoodie: [
      OP("Hood", L4, "10 to 12 SPI", "Two-layer hood, outer and lining, centre seam taped", "Lining is the same fabric. Hood lies flat when worn down.", [200, 36]),
      OP("Drawcord and eyelets", LS, "10 to 12 SPI", "Two eyelets set 3.5 cm either side of the centre front, round flat drawcord", "Drawcord length and eyelet finish are confirmed at the sample.", [214, 150]),
      OP("Shoulder seam", L4, "10 to 12 SPI", "Self-fabric tape, 1 cm", "Dropped shoulder. Seam sits on top of the shoulder.", [120, 96]),
      OP("Armhole seam", L4, "10 to 12 SPI", "Sleeve set into the body, seam pressed towards the body", "Match the notch at the shoulder and the underarm.", [92, 160]),
      OP("Kangaroo pocket", LS, "10 to 12 SPI", "Pocket bag topstitched on both slanted openings, bar tacks at the openings", "Pocket depth stays inside the hem rib.", [200, 332]),
      OP("Rib cuff", L4, "10 to 12 SPI", "1x1 rib with elastane, joined with overlock", "Rib recovers fully after a stretch.", [312, 388]),
      OP("Hem rib", L4, "10 to 12 SPI", "1x1 rib with elastane, joined with overlock", "Rib is cut shorter than the body so the hem sits close.", [200, 398]),
      OP("Side seam", L4, "10 to 12 SPI", "Straight, no twist", "Care label caught in the left side seam, 15 cm above the hem.", [101, 300]),
      OP("Main label", LS, "10 to 12 SPI", "Woven main label, centre back, inside the hood seam", "Label sits 1 cm below the neck seam.", [200, 108], true)
    ],
    sweat: [
      OP("Neck rib", L4, "10 to 12 SPI", "Rib attached with overlock, topstitched on the inside neck tape with coverstitch", "Rib cut to lie flat. Optional V-insert can be added as a design change.", [200, 84]),
      OP("Shoulder seam", L4, "10 to 12 SPI", "Self-fabric tape, 1 cm", "Dropped shoulder. Seam sits on top of the shoulder.", [124, 90]),
      OP("Armhole seam", L4, "10 to 12 SPI", "Sleeve set into the body, seam pressed towards the body", "Match the notch at the shoulder and the underarm.", [92, 150]),
      OP("Side seam", L4, "10 to 12 SPI", "Straight, no twist", "Care label caught in the left side seam, 15 cm above the hem.", [101, 300]),
      OP("Rib cuff", L4, "10 to 12 SPI", "1x1 rib with elastane, joined with overlock", "Rib recovers fully after a stretch.", [312, 384]),
      OP("Hem rib", L4, "10 to 12 SPI", "1x1 rib with elastane, joined with overlock", "Rib is cut shorter than the body so the hem sits close.", [200, 396]),
      OP("Main label", LS, "10 to 12 SPI", "Woven main label, centre back neck", "Label sits 1 cm below the neck rib.", [200, 74], true)
    ],
    active: [
      OP("Neck binding", FL, "10 to 12 SPI", "Self-fabric binding, 1.2 cm finished, flatlock on the outside", "Flat on the skin. No chafing edges.", [200, 78]),
      OP("Raglan seam", FL, "10 to 12 SPI", "Flatlock, seam to the outside", "Seams run from neck point to underarm without twist.", [128, 100]),
      OP("Side seam", FL, "10 to 12 SPI", "Flatlock, seam to the outside", "Care label is a printed heat-transfer label inside the back neck, no sewn label.", [112, 300]),
      OP("Sleeve hem", CS, "10 to 12 SPI", "Single turn, 1.5 cm, coverstitch", "Elastic thread is not used. Fabric holds its shape.", [334, 160]),
      OP("Body hem", CS, "10 to 12 SPI", "Single turn, 2 cm, coverstitch", "Curved hem keeps the same depth all round.", [200, 396]),
      OP("Back label", "Heat transfer", "Printed", "Printed size and care label, inside the back neck", "No sewn label so nothing rubs in training.", [200, 74], true)
    ],
    trouser: [
      OP("Waistband", LS, "10 to 12 SPI", "3.5 cm waistband, interlined, belt loops in the same fabric", "Waistband closes with a button. Button and finish are confirmed at the sample.", [200, 56]),
      OP("Fly", LS, "12 to 14 SPI", "Zip fly with J-stitch, metal or coil zip, fly facing in pocketing", "Zip pulls smoothly with no snagging on the facing.", [206, 118]),
      OP("Front pocket", LS, "10 to 12 SPI", "Slanted pocket, pocketing bag, bar tacks at both ends of the opening", "Opening lies flat and does not gape.", [136, 128]),
      OP("Side seam", L4, "10 to 12 SPI", "Overlocked, pressed open", "Care label caught in the left side seam inside the waistband.", [97, 262]),
      OP("Inseam and crotch", L4, "10 to 12 SPI", "Overlocked and topstitched, crotch seam reinforced with a second row", "Crotch seam has to stay strong under strain.", [200, 178]),
      OP("Hem", LS, "10 to 12 SPI", "Turned and blind-stitched, 3 cm", "Hem depth is the same on both legs.", [156, 396]),
      OP("Back pockets and label", LS, "10 to 12 SPI", "Main label sewn inside the back waistband, centre back", "Back pocket style can be added as a design change.", [200, 66], true)
    ],
    jogger: [
      OP("Waistband", L4, "10 to 12 SPI", "4 cm waistband with 3 cm elastic and a flat drawcord, two eyelets at the front", "Elastic is stitched in place at the side seams so it cannot twist.", [200, 56]),
      OP("Side pocket", LS, "10 to 12 SPI", "In-seam side pocket, pocketing bag, bar tack at the top and bottom of the opening", "Opening lies flat and does not gape.", [100, 134]),
      OP("Side seam", L4, "10 to 12 SPI", "Overlocked, no twist", "Care label caught in the left side seam inside the waistband.", [96, 250]),
      OP("Inseam and crotch", L4, "10 to 12 SPI", "Overlocked and topstitched, crotch seam reinforced with a second row", "Crotch seam has to stay strong under strain.", [200, 178]),
      OP("Rib cuff", L4, "10 to 12 SPI", "1x1 rib with elastane, joined with overlock", "Rib recovers fully after a stretch.", [160, 392]),
      OP("Back label", LS, "10 to 12 SPI", "Main label sewn inside the back waistband, centre back", "Label sits 1 cm below the top of the waistband.", [200, 66], true)
    ],
    leggings: [
      OP("Waistband", FL, "10 to 12 SPI", "5 cm folded waistband, elastane-rich fabric, no drawcord", "Waistband lies flat and does not roll.", [200, 56]),
      OP("Gusset", L4, "10 to 12 SPI", "Diamond gusset in the crotch, flatlock seams", "Gusset gives a comfortable fit for movement.", [200, 168]),
      OP("Side seam", FL, "10 to 12 SPI", "Flatlock, seam to the outside", "Printed size and care label inside the back waistband.", [112, 252]),
      OP("Inseam", FL, "10 to 12 SPI", "Flatlock, no twist", "Seam runs straight from the crotch to the hem.", [196, 300]),
      OP("Hem", CS, "10 to 12 SPI", "Single turn, 2 cm, coverstitch", "Hem stretches with the fabric without popping stitches.", [164, 396]),
      OP("Back label", "Heat transfer", "Printed", "Printed size and care label, inside the back waistband", "No sewn label so nothing rubs in training.", [200, 66], true)
    ]
  };
  OPS["tee-boxy"] = OPS.tee.map(function (o, i) { return i === 2 ? Object.assign({}, o, { pos: [112, 76], note: "Dropped shoulder, seam sits on top of the shoulder." }) : o; });
  OPS["tee-long"] = OPS.tee.map(function (o) { return o.op === "Sleeve hem" ? Object.assign({}, o, { op: "Cuff hem", pos: [326, 376], note: "Single turn, 2 cm, same on both sleeves." }) : o; });
  OPS["hoodie-zip"] = OPS.hoodie.filter(function (o) { return o.op !== "Kangaroo pocket"; }).map(function (o) { return o; });
  OPS["hoodie-zip"].splice(4, 0,
    OP("Front zip", LS, "10 to 12 SPI", "Full-length two-way or one-way zip on a zip tape facing, metal or coil zip, zip garage at the neck", "Zip pulls smoothly. Zip brand and teeth finish are confirmed at the sample.", [200, 262]),
    OP("Side pockets", LS, "10 to 12 SPI", "Slanted side pockets, bar tacks at both ends of the opening", "Opening lies flat and does not gape.", [114, 346]));

  /* what each garment is made of beyond the main fabric: [component, description, where] */
  var TRIMS = {
    tee: [["Neck rib", "Self-fabric 1x1 rib, 2 cm finished", "Neck"], ["Neck tape", "Self-fabric tape, 1 cm", "Shoulder seams and inside neck"], ["Thread", "Polyester core-spun, Tex 27 for overlock and coverstitch, matched to the fabric", "All seams"], ["Main label", "Woven or printed neck label, Threadora or the buyer's own", "Centre back neck"], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]],
    hoodie: [["Rib", "1x1 rib with elastane, matched to the body colour", "Cuffs and hem"], ["Hood lining", "Same fabric as the body", "Hood"], ["Drawcord", "Round or flat cotton or polyester drawcord, with tipped ends", "Hood"], ["Eyelets", "Two metal or plastic eyelets, painted to match", "Hood front"], ["Thread", "Polyester core-spun, Tex 27 and Tex 40 for topstitching, matched to the fabric", "All seams"], ["Main label", "Woven or printed neck label", "Centre back, inside hood seam"], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]],
    sweat: [["Rib", "1x1 rib with elastane, matched to the body colour", "Neck, cuffs and hem"], ["Neck tape", "Self-fabric tape, 1 cm", "Shoulder seams and inside neck"], ["Thread", "Polyester core-spun, Tex 27, matched to the fabric", "All seams"], ["Main label", "Woven or printed neck label", "Centre back neck"], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]],
    active: [["Neck binding", "Self-fabric binding, 1.2 cm finished", "Neck"], ["Thread", "Polyester or nylon textured thread for stretch seams, matched to the fabric", "All seams"], ["Back label", "Heat-transfer size and care label, no sewn label", "Inside back neck"], ["Reflective or silicone print", "Optional, added as a design change", "As placed"]],
    trouser: [["Waistband interlining", "Woven or knit interlining, 3.5 cm", "Waistband"], ["Zip", "Metal or coil zip, 15 to 17 cm, tape matched to the fabric", "Fly"], ["Button", "Metal or corozo button, one, finish confirmed at sample", "Waistband"], ["Pocketing", "Cotton or poly-cotton pocketing, plain white or matched", "Pockets"], ["Belt loops", "Same fabric, 5 loops", "Waistband"], ["Thread", "Polyester core-spun, Tex 27 and Tex 40, matched to the fabric", "All seams"], ["Main label", "Woven or printed label", "Inside back waistband"], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]],
    jogger: [["Elastic", "Woven or knit elastic, 3 cm", "Waistband"], ["Drawcord and eyelets", "Flat drawcord with tipped ends, two eyelets", "Waistband front"], ["Rib cuffs", "1x1 rib with elastane, matched to the body colour", "Cuffs"], ["Pocketing", "Cotton or poly-cotton pocketing, plain white or matched", "Side pockets"], ["Thread", "Polyester core-spun, Tex 27, matched to the fabric", "All seams"], ["Main label", "Woven or printed label", "Inside back waistband"], ["Care label", "Printed satin care label with fibre content, size and origin", "Left side seam"]],
    leggings: [["Waistband elastic", "Not used. Waistband is the main fabric, folded, 5 cm", "Waistband"], ["Gusset fabric", "Same fabric as the body", "Crotch"], ["Thread", "Polyester or nylon textured thread, matched to the fabric", "All seams"], ["Back label", "Heat-transfer size and care label, no sewn label", "Inside back waistband"]]
  };
  TRIMS["tee-boxy"] = TRIMS.tee; TRIMS["tee-long"] = TRIMS.tee; TRIMS["hoodie-zip"] = TRIMS.hoodie.concat([["Zip", "Full-length zip on a zip tape facing, metal or coil zip, tape matched to the body", "Front"]]);

  /* extra BOM lines per style */
  var EXTRA = {
    "THR-T04": [["Chest pocket", "Self-fabric patch pocket, 10 cm wide, 11 cm deep, topstitched on three sides", "Left chest, 9 cm below the shoulder seam"]],
    "THR-T05": [["Garment dye and wash", "Garment-dyed, then washed and softened. Colour varies a little between pieces, so tolerance is set by the approved sample", "Whole garment"]],
    "THR-P03": [["Cargo pockets", "Patch pocket with flap, 16 cm wide, 18 cm deep, one on each leg", "Outside thigh"]],
    "THR-P04": [["Stretch fabric", "Fabric with elastane for movement", "Whole garment"]],
    "THR-A04": [["Gusset", "Diamond gusset for compression fit", "Crotch"]]
  };

  /* what makes each style itself: shown on the cover as "Key details" */
  var NOTES = {
    "THR-T01": ["Everyday crew tee, regular body with a straight side seam", "Combed single jersey, soft hand, stable neck rib", "Safe base for print and embroidery on every placement"],
    "THR-T02": ["Boxy body, dropped shoulder and a shorter length", "Heavy jersey drapes and holds its shape", "Wider neck rib so the neckline stays flat on a heavy cloth", "Best with large front and back prints"],
    "THR-T03": ["Regular body with a set-in long sleeve and a plain hem cuff", "Sleeve length is graded by 1 cm per size", "Sleeve print area runs along the outer arm"],
    "THR-T04": ["Single patch pocket on the left chest", "Pocket is topstitched on three sides, with a bar tack at the top corners", "Left chest print sits on the pocket or beside it, set at the sample"],
    "THR-T05": ["Garment dyed after sewing, then washed and softened", "Shade shifts a little from piece to piece, so the approved sample sets the range", "Leave extra for shrinkage when you plan sizes: the finished sizes are measured after the wash"],
    "THR-T06": ["Cotton-polyester blend for a softer, lighter hand", "Blend is more stable in the wash than pure cotton", "Sublimation does not suit this blend, use screen print or DTF"],
    "THR-T07": ["Long sleeve on a heavy jersey, regular body", "Heavy cloth needs a firmer neck rib and a flat tape at the shoulder", "Cuffs are plain hems, no rib"],
    "THR-H01": ["Pullover hoodie with a double-layer hood and kangaroo pocket", "Two eyelets and a round drawcord", "Ribbed cuffs and hem with elastane", "Pocket sits inside the hem rib so the print area stays clear"],
    "THR-H02": ["Full-length front zip with a zip garage at the neck", "Two slanted side pockets in place of the kangaroo pocket", "Zip tape is matched to the body colour", "Front print is split by the zip, so use left chest or back prints"],
    "THR-H03": ["Pullover hoodie in a heavy cotton fleece", "Heavy fabric needs a firmer rib and a stiffer drawcord", "Stitch density is lowered a little on this weight so seams lie flat"],
    "THR-H04": ["Lighter French terry, looped on the inside", "Shows less bulk and wears across more of the year", "Terry loops are brushed lightly if you want a softer inside"],
    "THR-H05": ["Full zip in a heavy cotton fleece", "Heavy cloth needs a strong zip, chosen at the sample", "Side pockets are reinforced with bar tacks"],
    "THR-H06": ["Mid-weight fleece for large, price-led runs", "Same pattern as the pullover hoodie on a lighter cloth", "Good base for bulk team and school orders"],
    "THR-S01": ["Crew sweatshirt with ribbed neck, cuffs and hem", "Brushed fleece inside, smooth outside", "Clean chest area for large prints"],
    "THR-S02": ["Looped-back French terry, lighter than fleece", "Takes embroidery well because the face is flat", "Wears across more of the year"],
    "THR-S03": ["Heavy cotton fleece crew with a wide, firm neck rib", "Dropped shoulder, relaxed body", "Seams are flat-pressed so the heavy cloth does not ridge"],
    "THR-S04": ["Mid-weight fleece crew for large runs", "Same pattern as the crew sweatshirt on a lighter cloth", "Good base for uniforms and club wear"],
    "THR-A01": ["Slim training tee with raglan sleeves", "Flatlock seams on every seam, so nothing chafes", "Printed care label, no sewn label", "Moisture-wicking finish is requested on the fabric"],
    "THR-A02": ["High-waist leggings with a wide flat waistband", "Diamond gusset and flatlock seams", "Stretch recovers after wear, checked on the sample", "Check that the fabric is not sheer when stretched"],
    "THR-A03": ["Lightest training tee in the range", "Light knit means careful print choice: sublimation or a thin DTF", "Flatlock seams and a printed label"],
    "THR-A04": ["Firm compression fit, so sizes run smaller than the other leggings", "Nylon-elastane gives firm support and a smooth finish", "Seams must not pop under stretch, tested by pulling on the sample", "Check that the fabric is not sheer when stretched"],
    "THR-P01": ["Straight leg in cotton twill with a zip fly and button", "Slanted front pockets and two back pockets", "Belt loops in the same fabric"],
    "THR-P02": ["Relaxed leg in lighter twill", "Wider thigh and leg opening than the straight trousers", "Hem is blind-stitched for a clean finish"],
    "THR-P03": ["Straight leg with a flap patch pocket on each leg", "Pocket size and flap closure are confirmed on the sample", "Extra bar tacks at the cargo pockets"],
    "THR-P04": ["Straight leg in a stretch fabric for movement", "Elastane in the fabric gives room at the seat and knee", "Stitch type is chosen to move with the fabric"],
    "THR-P05": ["Tapered leg in a lighter twill", "Narrower knee and leg opening than the straight trousers", "Cuffs can be turned up as a design option"],
    "THR-J01": ["Tapered jogger with rib cuffs and a drawcord waist", "In-seam side pockets", "Brushed fleece inside"],
    "THR-J02": ["French terry jogger, lighter than fleece", "Rib cuffs and drawcord waist", "Good partner for the terry hoodie and sweatshirt"],
    "THR-J03": ["Heavy cotton fleece jogger with a firm waistband", "Strong elastic and flat drawcord", "Pockets are reinforced with bar tacks"],
    "THR-J04": ["Mid-weight fleece jogger for large runs", "Same pattern as the jogger sweatpants on a lighter cloth", "Good base for team and school orders"]
  };

  /* garment checks per family (house defaults to validate on the sample). [field, detail] */
  var MODULE = {
    tee: [["Neck rib", "1x1 rib, 2 cm finished, cut 85 to 88 percent of the neck opening, with elastane for recovery"], ["Neck stretch test", "Head opening is stretched to its limit on the sample and must recover. The minimum stretched opening is set on the sample or by the buyer's own manual"], ["Shoulder and neck tape", "Self-fabric tape, 1 cm, taped in the shoulder operation"], ["Spirality", "Side seams stay straight after wash. Target within 5 percent (sheet 6)"], ["Hem and side seam", "Coverstitch hem, 4-thread overlock side seam"]],
    hoodie: [["Fleece structure", "Brushed back, smooth face. Weight is taken after brushing and pre-shrink"], ["Hood", "Two-layer hood, lining in the same fabric. Hood height is measured with the hood folded in half (sheet 2)"], ["Drawcord and eyelets", "Tipped drawcord. Length and eyelet spacing are set on the sample, as no published norm exists"], ["Pocket or zip", "Pocket size and position are measured from the high point of shoulder and centre front. Zip type is set on the sample"], ["Rib", "1x1 rib with elastane. Relaxed and extended widths are recorded on sheet 2"]],
    sweat: [["Fleece structure", "Brushed back, smooth face, or looped terry. Weight is taken after brushing and pre-shrink"], ["Neck rib", "1x1 rib, cut to lie flat, with elastane for recovery"], ["Rib", "Cuff and hem rib with elastane. Relaxed and extended widths are recorded on sheet 2"], ["Shoulder tape", "Self-fabric tape, 1 cm, dropped shoulder"], ["Spirality", "Side seams stay straight after wash. Target within 5 percent (sheet 6)"]],
    active: [["Fibre blend", "Elastane share comes from the composition on sheet 4"], ["Stretch and recovery", "Recovery after stretch is tested on the sample. EN 14704-1 is the method used in one activewear test programme. The target is set with the buyer"], ["Seam map", "Flatlock (ISO 607) on high-friction seams, coverstitch (ISO 406) on hems"], ["Waist and hem", "Relaxed and extended values are recorded on sheet 2"], ["Decoration", "Sublimation or heat transfer is checked for seam alignment and for stretch on the sample"]],
    leggings: [["Fibre blend", "Elastane share comes from the composition on sheet 4"], ["Stretch and recovery", "Recovery after stretch is tested on the sample. EN 14704-1 is the method used in one activewear test programme. The target is set with the buyer"], ["Gusset", "Diamond gusset, flatlock seams. Shape and fabric are set on the sample"], ["Waistband", "5 cm folded band, relaxed and extended values on sheet 2. Check that it does not roll"], ["Opacity", "Fabric is checked for show-through when stretched"]],
    trouser: [["Rise", "Front and back rise are measured from the reference points drawn on sheet 2"], ["Fly", "Zip fly with J-stitch. Zip type and hardware are set on the sample"], ["Pocket bag", "Cotton or poly-cotton pocketing. Bag shape and depth are set on the sample"], ["Waistband", "Interlined, 3.5 cm, belt loops with bar tacks at the ends"], ["Stitch density", "10 to 12 stitches per inch on trouser seams, finer on the fly"]],
    jogger: [["Waistband", "Elastic about 3 cm wide with a flat drawcord. Width and gauge are house defaults to validate on the sample"], ["Drawcord", "Length and exit eyelet position are set on the sample, as no published norm exists"], ["Cuff rib", "1x1 rib with elastane. Relaxed and extended widths are recorded on sheet 2"], ["Pocket bag", "In-seam pocket, bag and opening depth are set on the sample"], ["Fleece or terry spec", "Weight is taken after brushing and pre-shrink, as for the hoodies"]]
  };
  /* points that stretch: measured relaxed and extended */
  var EXT = { tee: ["I"], "tee-boxy": ["I"], "tee-long": ["I"], hoodie: ["F", "H"], "hoodie-zip": ["F", "H"], sweat: ["F", "H", "I"], active: ["H", "I"], jogger: ["A", "C"], leggings: ["A", "C"] };

  var PACK = {
    tee: { fold: "Fold in thirds, length 30 cm, front facing up, label visible", ctn: 60 },
    hoodie: { fold: "Fold in half and then in thirds, 30 x 40 cm, hood tucked, front facing up", ctn: 20 },
    sweat: { fold: "Fold in half and then in thirds, 30 x 40 cm, front facing up", ctn: 24 },
    active: { fold: "Fold in thirds, length 28 cm, front facing up", ctn: 80 },
    trouser: { fold: "Fold in half along the crease and again in half, waistband outside", ctn: 24 },
    jogger: { fold: "Fold in half and again in half, waistband outside", ctn: 30 },
    leggings: { fold: "Fold in half and again in half, waistband outside", ctn: 60 }
  };

  var FAMILY = { tee: "tee", "tee-boxy": "tee", "tee-long": "tee", hoodie: "hoodie", "hoodie-zip": "hoodie", sweat: "sweat", active: "active", trouser: "trouser", jogger: "jogger", leggings: "leggings" };

  function round(v) { return Math.round(v * 10) / 10; }
  /* sizes per kind: the default is XS to 3XL with M as the sample size; one-size items register their own */
  var KSIZES = {};
  function sizesFor(kind) { return KSIZES[kind] || { list: SIZES, base: BASE }; }
  function table(style) {
    var rows = POM[style.kind] || POM.tee, adj = ADJ[style.sku] || {}, sz = sizesFor(style.kind);
    return rows.map(function (r) {
      var base = r.m + (adj[r.code] || 0);
      return { code: r.code, name: r.name, how: r.how, tol: r.tol, vals: sz.list.map(function (s, i) { return round(base + r.g * (i - sz.base)); }) };
    });
  }
  /* New garment kinds register here (see techdata-*.js).
     spec: { family, fit, sizes: {list, base}, pom: [P(...)], ops: [OP(...)], trims: [[name, spec, where]], ext: [codes], pack: {fold, ctn}, module: [[title, text]] }
     pack and module are stored by family, the rest by kind. P and OP build the row objects. */
  function register(kind, spec) {
    var fam = spec.family || kind; FAMILY[kind] = fam;
    if (spec.pom) POM[kind] = spec.pom;
    if (spec.ops) OPS[kind] = spec.ops;
    if (spec.trims) TRIMS[kind] = spec.trims;
    if (spec.ext) EXT[kind] = spec.ext;
    if (spec.fit) KIND_FIT[kind] = spec.fit;
    if (spec.sizes) KSIZES[kind] = spec.sizes;
    if (spec.pack) PACK[fam] = spec.pack;
    if (spec.module) MODULE[fam] = spec.module;
  }
  /* per style: { adj: {code: delta cm}, extra: [[name, text, where]], notes: [line, ...] } */
  function registerStyle(sku, spec) {
    if (spec.adj) ADJ[sku] = spec.adj;
    if (spec.extra) EXTRA[sku] = spec.extra;
    if (spec.notes) NOTES[sku] = spec.notes;
  }

  var KIND_FIT = {
    tee: "Regular fit, straight body", "tee-boxy": "Boxy fit, dropped shoulder, wider body", "tee-long": "Regular fit, straight body, long sleeve",
    hoodie: "Relaxed fit, dropped shoulder", "hoodie-zip": "Relaxed fit, dropped shoulder", sweat: "Relaxed fit, dropped shoulder",
    active: "Slim fit, raglan sleeve", trouser: "Straight leg, regular rise", jogger: "Tapered leg, regular rise, rib cuffs", leggings: "High rise, close fit"
  };

  return {
    sizes: SIZES, base: BASE, sizesFor: sizesFor, register: register, registerStyle: registerStyle, P: P, OP: OP, pom: table, ops: function (k) { return OPS[k] || OPS.tee; }, trims: function (k) { return TRIMS[k] || TRIMS.tee; },
    extra: function (sku) { return EXTRA[sku] || []; }, notes: function (sku) { return NOTES[sku] || []; }, module: function (fam) { return MODULE[fam] || []; }, ext: function (kind) { return EXT[kind] || []; }, pack: function (k) { return PACK[FAMILY[k]] || PACK.tee; }, family: function (k) { return FAMILY[k] || "tee"; }, fit: function (k) { return KIND_FIT[k] || ""; }
  };
})();

if (typeof document !== "undefined" && document.currentScript) { ["techdata-tops.js?v=2127092d", "techdata-outer.js?v=de877722", "techdata-carry.js?v=b3301ebb"].forEach(function (f) { document.write("<script src=\"" + f + "\"><\/script>"); }); }
