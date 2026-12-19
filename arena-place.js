// The Titan's arena seen from above, drawn with clean lines at any size: the official map around it, and over it the
// walls, the pillars, the gates, the stones of the floor (arena-ground.js) and the Titan's platform, where they are.
"use strict";

const PLACE = (() => {
  const PHOTO = 66; // metres from the middle of the picture of the map to its edge
  const TAU = Math.PI * 2;
  const PAPER = [837, 835.5, 20]; // the shapes below: the middle and the points a metre
  const TONES = ["#272d40", "#2d344a", "#343c54", "#3b435e", "#444d6a", "#233d35"];
  // one half of each; the other is the same turned round
  const WALL = [[90, 890], [100, 730], [120, 620], [225, 405], [420, 215], [740, 90], [965, 90], [1220, 185], [1410, 340], [1365, 400], [1225, 455], [1080, 345], [905, 303], [715, 300], [650, 275], [590, 320], [560, 380], [470, 490], [395, 545], [345, 640], [312, 730], [300, 870]];
  const LEDGE = [[203, 880], [207, 740], [232, 640], [298, 490], [440, 335], [560, 250], [730, 205], [950, 207], [1180, 325], [1330, 425]];
  const FLOORS = [[300, 870], [312, 730], [345, 640], [395, 545], [470, 490], [560, 380], [590, 320], [650, 275], [715, 300], [905, 303], [1080, 345], [1225, 455], [1365, 420], [1400, 495], [1505, 492], [1620, 480], [1655, 590], [1545, 615], [1450, 655], [1395, 760], [1370, 800]];
  const STAIRS = [
    [[1365, 400], [1498, 332], [1532, 487], [1392, 500]],
    [[1395, 762], [1448, 660], [1607, 615], [1612, 775]],
  ];
  const PILLARS = [[410, 880, 160, 886], [420, 720, 150, 645], [490, 580, 250, 420], [595, 470, 430, 250], [768, 400, 722, 130], [922, 390, 960, 130], [1070, 445, 1195, 220], [1180, 550, 1365, 400]];
  const FIRES = [[208, 775], [265, 560], [390, 378], [840, 203], [1060, 243], [1250, 352]];
  const TOWER = [1580, 378, 72];
  let shapes = null;

  const m = ([x, y]) => [(x - PAPER[0]) / PAPER[2], (y - PAPER[1]) / PAPER[2]];
  function add(path, points, open) {
    for (const s of [1, -1]) {
      points.forEach((p, n) => {
        const [x, y] = m(p);
        n ? path.lineTo(x * s, y * s) : path.moveTo(x * s, y * s);
      });
      if (!open) path.closePath();
    }
    return path;
  }
  function eight(r, turn = 0) {
    const p = new Path2D();
    for (let n = 0; n < 8; n++) p.lineTo(Math.cos((n / 8) * TAU + turn) * r, Math.sin((n / 8) * TAU + turn) * r);
    p.closePath();
    return p;
  }
  function build() {
    const stones = TONES.map(() => new Path2D());
    for (const s of FLOOR.stones.split(" ")) {
      const v = s.split(",").map(Number);
      for (const k of [0.01, -0.01]) {
        for (let n = 1; n < v.length; n += 2) stones[v[0]][n > 1 ? "lineTo" : "moveTo"](v[n] * k, v[n + 1] * k);
        stones[v[0]].closePath();
      }
    }
    const all = new Path2D();
    stones.forEach((p) => all.addPath(p));
    // a floor's outline is one loop: its half, and the same turned round
    const floor = new Path2D();
    for (const s of [1, -1]) FLOORS.forEach((p) => floor.lineTo(...m(p).map((v) => v * s)));
    floor.closePath();
    const steps = new Path2D();
    for (const [a, b, c, d] of STAIRS)
      for (let k = 1; k < 6; k++) {
        const at = (p, q) => [p[0] + ((q[0] - p[0]) * k) / 6, p[1] + ((q[1] - p[1]) * k) / 6];
        add(steps, [at(a, b), at(d, c)], true);
      }
    const pillars = new Path2D(),
      ridges = new Path2D();
    for (const [x1, y1, x2, y2] of PILLARS) {
      const d = Math.hypot(x2 - x1, y2 - y1),
        u = [(x2 - x1) / d, (y2 - y1) / d],
        w = 14;
      const on = (l, s) => [x1 + u[0] * l - u[1] * s, y1 + u[1] * l + u[0] * s];
      add(pillars, [on(-12, 0), on(6, -w), on(d - 6, -w), on(d + 10, 0), on(d - 6, w), on(6, w)]);
      add(ridges, [on(-12, 0), on(d + 10, 0)], true);
    }
    const fires = FIRES.flatMap((p) => [1, -1].map((s) => m(p).map((v) => v * s)));
    const tower = new Path2D();
    for (const s of [1, -1]) {
      const [x, y] = m(TOWER);
      for (let n = 0; n < 8; n++) tower[n ? "lineTo" : "moveTo"](s * x + (Math.cos(((n + 0.5) / 8) * TAU) * TOWER[2]) / PAPER[2], s * y + (Math.sin(((n + 0.5) / 8) * TAU) * TOWER[2]) / PAPER[2]);
      tower.closePath();
    }
    const joints = new Path2D(),
      slabs = new Path2D(),
      studs = new Path2D();
    for (let n = 0; n < 8; n++) {
      // the hollow of each slab, and the ornament where two meet
      const on = (w, r) => [Math.cos(((n + w) / 8) * TAU) * r, Math.sin(((n + w) / 8) * TAU) * r];
      [[0.13, 8.35], [0.5, 8.1], [0.87, 8.35], [0.84, 6.3], [0.5, 5.75], [0.16, 6.3]].forEach((p, k) => slabs[k ? "lineTo" : "moveTo"](...on(...p)));
      slabs.closePath();
      [[0, 9.5], [0.045, 8.75], [0, 7.7], [-0.045, 8.75]].forEach((p, k) => studs[k ? "lineTo" : "moveTo"](...on(...p)));
      studs.closePath();
      const [x, y] = [Math.cos((n / 8) * TAU), Math.sin((n / 8) * TAU)];
      joints.moveTo(x * 5.2, y * 5.2);
      joints.lineTo(x * 9.5, y * 9.5);
    }
    shapes = { stones, all, floor, steps, pillars, ridges, fires, tower, joints, slabs, studs, sign: eight(2.9, TAU / 16), core: eight(1.5), wall: add(new Path2D(), WALL), ledge: add(new Path2D(), LEDGE, true), stairs: STAIRS.reduce((p, s) => add(p, s), new Path2D()), big: eight(9.65), rim: eight(9.2), mid: eight(5.2), hole: eight(4.4) };
  }

  /** c = the picture: {g, W, H, s (pixels a metre), x(m), y(m), t}. */
  function draw(c, photo) {
    if (!shapes) build();
    const { g, W, H, s } = c;
    const P = shapes;
    g.fillStyle = "#12161f";
    g.fillRect(0, 0, W, H);
    if (photo && photo.complete && photo.naturalWidth) {
      g.imageSmoothingQuality = "high";
      g.drawImage(photo, c.x(-PHOTO), c.y(-PHOTO), PHOTO * 2 * s, PHOTO * 2 * s);
    }
    g.fillStyle = "rgba(8,10,18,.5)";
    g.fillRect(0, 0, W, H);
    g.save();
    g.translate(c.x(FLOOR.mid[0]), c.y(FLOOR.mid[1]));
    g.scale(s, s);
    g.lineJoin = "round";
    const px = 1 / s; // one pixel
    const paint = (path, fill, edge, w) => {
      if (fill) (g.fillStyle = fill), g.fill(path);
      if (edge) (g.strokeStyle = edge), (g.lineWidth = w), g.stroke(path);
    };
    paint(P.floor, "#1a2a2a");
    P.stones.forEach((p, n) => paint(p, TONES[n]));
    paint(P.all, null, "#171c2a", Math.max(0.13, 1.1 * px));
    // the light falls in the middle
    const light = g.createRadialGradient(0, 0, 3, 0, 0, 26);
    light.addColorStop(0, "rgba(160,180,255,.15)");
    light.addColorStop(0.55, "rgba(120,140,220,.03)");
    light.addColorStop(1, "rgba(6,8,16,.5)");
    paint(P.floor, light);
    // the Titan's platform
    g.save();
    g.translate(0.35, 0.5);
    paint(P.big, "rgba(5,7,14,.55)");
    g.restore();
    paint(P.big, "#4a5370", "#7a86ad", 0.12);
    paint(P.rim, "#454e6b", "#262d42", 0.1);
    paint(P.joints, null, "#262d42", 0.2);
    paint(P.slabs, "#3f4762", "#59648a", 0.08);
    paint(P.studs, "#7b87b0", "#262d42", 0.1);
    paint(P.mid, "#5a6485", "#262d42", 0.2);
    paint(P.hole, "#3b4460", "#8390ba", 0.09);
    const heart = g.createRadialGradient(0, 0, 0.2, 0, 0, 4.4);
    heart.addColorStop(0, "rgba(124,140,255,.28)");
    heart.addColorStop(1, "rgba(124,140,255,0)");
    paint(P.hole, heart);
    paint(P.sign, null, "rgba(150,165,225,.35)", 0.09);
    paint(P.core, "rgba(124,140,255,.14)", "rgba(150,165,225,.4)", 0.07);
    // the walls around
    paint(P.stairs, "#3a4159", "#171c2a", 0.14);
    paint(P.steps, null, "#262c40", 0.22);
    paint(P.tower, "#4b5370", "#171c2a", 0.18);
    g.save();
    g.translate(0.5, 0.8);
    g.clip(P.floor);
    paint(P.wall, "rgba(5,7,14,.45)", "rgba(5,7,14,.45)", 1.2);
    g.restore();
    paint(P.wall, "#4a516c", "#151a28", 0.16);
    paint(P.ledge, null, "#39405a", 0.28);
    paint(P.ledge, null, "#6f799c", 0.07);
    g.save();
    g.translate(0.55, 0.85);
    paint(P.pillars, "rgba(5,7,14,.5)");
    g.restore();
    paint(P.pillars, "#7b84a6", "#151a28", 0.14);
    paint(P.ridges, null, "#aab3d2", 0.22);
    for (const [x, y] of P.fires) {
      const r = 1.5 + 0.18 * Math.sin(c.t * 7 + x * 3);
      const f = g.createRadialGradient(x, y, 0, x, y, r);
      f.addColorStop(0, "rgba(255,214,140,.95)");
      f.addColorStop(0.25, "rgba(255,150,60,.6)");
      f.addColorStop(1, "rgba(255,120,40,0)");
      g.fillStyle = f;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.restore();
    const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.68);
    v.addColorStop(0, "rgba(8,10,18,0)");
    v.addColorStop(1, "rgba(8,10,18,.62)");
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
  }
  return { draw };
})();
