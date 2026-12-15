// Procedural painters for Miso Stole the Night.
(function () {
// Each scene is drawn twice from the same code. The right panel passes
// `memory = true`, and every difference id from scenes.js flips exactly
// one painted detail, so what the player sees is what the hit test knows.
// Animation (swaying lanterns, twinkling stars, rain) never touches a
// difference object in a way that could hide it.

const TAU = Math.PI * 2;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function text(c, s, x, y, size, fill, align = "center", weight = "700") {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = "middle";
  c.fillText(s, x, y);
}
function sky(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, 440);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g; c.fillRect(0, 0, 560, 440);
}
// Deterministic star field: same stars in both panels, gentle twinkle.
function stars(c, t, n = 70, seed = 7, ymax = 240) {
  let s = seed * 2654435761 % 4294967296;
  const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  for (let i = 0; i < n; i++) {
    const x = rnd() * 560, y = rnd() * ymax, r = .7 + rnd() * 1.6;
    const tw = .45 + .55 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
    c.globalAlpha = tw * (1 - y / (ymax * 1.6));
    circ(c, x, y, r, "#ffeec4");
  }
  c.globalAlpha = 1;
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
// Miso herself: a sitting cat, drawn the same in every scene she haunts.
function cat(c, x, y, s, fur = "#2e2a4a", belly = "#f3e9d2") {
  ell(c, x + 34 * s, y - 6 * s, 30 * s, 9 * s, fur, -.5);          // tail
  ell(c, x, y - 26 * s, 26 * s, 30 * s, fur);                        // body
  ell(c, x, y - 16 * s, 14 * s, 19 * s, belly);                      // chest
  circ(c, x, y - 66 * s, 20 * s, fur);                               // head
  poly(c, [[x - 18 * s, y - 78 * s], [x - 14 * s, y - 98 * s], [x - 3 * s, y - 83 * s]], fur);
  poly(c, [[x + 18 * s, y - 78 * s], [x + 14 * s, y - 98 * s], [x + 3 * s, y - 83 * s]], fur);
  poly(c, [[x - 14 * s, y - 81 * s], [x - 12 * s, y - 91 * s], [x - 6 * s, y - 82 * s]], "#e88ca0");
  poly(c, [[x + 14 * s, y - 81 * s], [x + 12 * s, y - 91 * s], [x + 6 * s, y - 82 * s]], "#e88ca0");
  ell(c, x - 8 * s, y - 68 * s, 3.4 * s, 4.6 * s, "#ffd76a");       // eyes
  ell(c, x + 8 * s, y - 68 * s, 3.4 * s, 4.6 * s, "#ffd76a");
  circ(c, x - 8 * s, y - 68 * s, 1.5 * s, "#1a173e");
  circ(c, x + 8 * s, y - 68 * s, 1.5 * s, "#1a173e");
  poly(c, [[x - 3 * s, y - 60 * s], [x + 3 * s, y - 60 * s], [x, y - 56 * s]], "#e88ca0");
  ell(c, x - 13 * s, y - 2 * s, 10 * s, 5 * s, fur);                 // paws
  ell(c, x + 13 * s, y - 2 * s, 10 * s, 5 * s, fur);
}
function lantern(c, x, y, col, t, i) {
  const sway = Math.sin(t * 1.1 + i * 1.3) * 1.6;
  x += sway;
  glow(c, x, y, 46, "rgba(255,190,90,.28)");
  line(c, x, y - 34, x, y - 20, "#14122e", 2);
  ell(c, x, y, 17, 21, col);
  c.strokeStyle = "rgba(20,18,46,.35)"; c.lineWidth = 1.4;
  for (const k of [-.62, -.3, 0, .3, .62]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(17 * Math.cos(k * 1.9)) + 1, 21, 0, 0, TAU); c.stroke();
  }
  rr(c, x - 8, y - 24, 16, 6, 2); c.fillStyle = "#8a5a2b"; c.fill();
  rr(c, x - 8, y + 18, 16, 6, 2); c.fill();
  line(c, x, y + 24, x, y + 36, "#d94f4f", 2.5);
  circ(c, x, y + 38, 3, "#d94f4f");
}
function bulbString(c, x1, y1, x2, y2, sag, n, t, darkAt = -1) {
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  c.strokeStyle = "rgba(16,14,38,.8)"; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n;
    const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * (x1 + x2) / 2 + u * u * x2;
    const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
    const lit = i !== darkAt;
    if (lit) glow(c, x, y + 7, 20, "rgba(255,205,110,.35)");
    line(c, x, y, x, y + 5, "#14122e", 2);
    circ(c, x, y + 9, 4.2, lit ? "#ffd76a" : "#4a4768");
  }
}

/* ---------------- Level 1: the lantern tea stall ---------------- */
function paintTeaStall(c, m, t) {
  sky(c, [[0, "#191642"], [.55, "#33255e"], [1, "#5b2a52"]]);
  stars(c, t, 80, 11, 210);
  // moon: crescent tonight, full in memory
  glow(c, 472, 58, 62, "rgba(255,238,196,.30)");
  circ(c, 472, 58, 26, "#f7ead0");
  if (m) {
    circ(c, 462, 50, 5, "#e3d2ac"); circ(c, 482, 66, 4, "#e3d2ac"); circ(c, 476, 44, 3, "#e3d2ac");
  } else {
    circ(c, 458, 50, 22, "#211b4e");
  }
  // rooftops behind
  poly(c, [[0, 250], [60, 218], [130, 250], [200, 224], [280, 252], [360, 220], [440, 250], [510, 226], [560, 248], [560, 330], [0, 330]], "#241d4d");
  // lantern string
  c.beginPath(); c.moveTo(6, 58); c.quadraticCurveTo(280, 96, 554, 46);
  c.strokeStyle = "rgba(10,8,30,.85)"; c.lineWidth = 2; c.stroke();
  const cols = ["#e2574c", m ? "#2fb3a6" : "#f0784a", "#f2b64f", "#e88ca0", "#e2574c"];
  [58, 138, 218, 298, 378].forEach((x, i) => lantern(c, x, 84 + Math.sin(i * 1.2) * 8 + (i === 1 ? 6 : 0), cols[i], t, i));
  // fish sign hanging by the stall
  line(c, 376, 96, 376, 112, "#14122e", 2);
  if (!m) {
    circ(c, 376, 132, 21, "#7a4a21");
    circ(c, 376, 132, 17, "#96602c");
    ell(c, 372, 132, 11, 6, "#f2b64f");
    poly(c, [[382, 132], [390, 125], [390, 139]], "#f2b64f");
    circ(c, 366, 130, 1.8, "#241d4d");
  } else {
    c.beginPath(); c.arc(376, 118, 6, Math.PI * .1, Math.PI * 1.15);
    c.strokeStyle = "#c9b48a"; c.lineWidth = 3; c.stroke();
  }
  // stall back wall and shelves
  c.fillStyle = "#4a2c3d"; c.fillRect(112, 196, 308, 138);
  c.fillStyle = "#5d3849"; c.fillRect(112, 196, 308, 10);
  for (const sy of [238, 278]) {
    c.fillStyle = "#7a4a21"; c.fillRect(128, sy, 120, 7);
    const jarCols = ["#2fb3a6", "#f2b64f", "#e88ca0", "#9db8e8", "#e2574c"];
    jarCols.forEach((col, i) => {
      rr(c, 136 + i * 23, sy - 24, 16, 24, 4); c.fillStyle = col; c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(139 + i * 23, sy - 21, 4, 16);
      c.fillStyle = "#3a2413"; c.fillRect(138 + i * 23, sy - 28, 12, 5);
    });
  }
  // hanging dried herbs and a small portrait of the owner
  for (let i = 0; i < 3; i++) {
    line(c, 330 + i * 26, 206, 330 + i * 26, 224, "#2e5d3a", 2);
    ell(c, 330 + i * 26, 236, 8, 14, "#3f7d4e");
  }
  rr(c, 384, 216, 26, 34, 3); c.fillStyle = "#f3e9d2"; c.fill();
  circ(c, 397, 230, 7, "#2e2a4a");
  poly(c, [[391, 225], [393, 218], [396, 224]], "#2e2a4a");
  poly(c, [[403, 225], [401, 218], [398, 224]], "#2e2a4a");
  // awning
  for (let i = 0; i < 9; i++) {
    poly(c, [[92 + i * 40, 202], [112 + i * 40, 156], [152 + i * 40, 156], [132 + i * 40, 202]],
      i % 2 ? "#f3e9d2" : "#c94f5e");
  }
  for (let i = 0; i < 9; i++) ell(c, 112 + i * 40, 202, 20, 9, i % 2 ? "#e8d9ba" : "#b24352");
  rr(c, 196, 162, 140, 30, 6); c.fillStyle = "#2e2a4a"; c.fill();
  text(c, "MISO TEA", 266, 178, 19, "#ffd76a");
  bulbString(c, 100, 214, 432, 214, 16, 11, t);
  // posts and counter
  c.fillStyle = "#6b3f1d"; c.fillRect(104, 196, 10, 196); c.fillRect(418, 196, 10, 196);
  c.fillStyle = "#8a5a2b"; c.fillRect(104, 326, 324, 14);
  c.fillStyle = "#6f4520"; c.fillRect(112, 340, 308, 58);
  c.strokeStyle = "rgba(40,22,8,.5)"; c.lineWidth = 2;
  for (let x = 140; x < 420; x += 36) line(c, x, 342, x, 396, "rgba(40,22,8,.45)", 2);
  // menu board
  line(c, 452, 128, 452, 156, "#14122e", 2);
  rr(c, 414, 156, 76, 80, 6); c.fillStyle = "#2e4a3e"; c.fill();
  c.strokeStyle = "#8a5a2b"; c.lineWidth = 4; c.stroke();
  text(c, "TEA", 452, 178, 17, "#f3e9d2");
  text(c, m ? "9" : "5", 452, 206, 30, "#ffd76a");
  text(c, "coins", 452, 226, 12, "#cfe3d4");
  // Miso on the counter, scarf and all
  cat(c, 268, 328, .92);
  c.beginPath(); c.arc(268, 272, 17, Math.PI * .15, Math.PI * .85);
  c.strokeStyle = m ? "#f2b64f" : "#d94f4f"; c.lineWidth = 9; c.stroke();
  line(c, 282, 282, 288, 302, m ? "#f2b64f" : "#d94f4f", 8);
  // teapot with steam, on the counter right
  ell(c, 356, 312, 24, 17, "#2fb3a6");
  poly(c, [[334, 306], [320, 298], [334, 318]], "#2fb3a6");
  c.beginPath(); c.arc(382, 310, 11, -1.1, 1.1); c.strokeStyle = "#2fb3a6"; c.lineWidth = 5; c.stroke();
  circ(c, 356, 293, 5, "#f2b64f");
  c.strokeStyle = "rgba(243,233,210,.75)"; c.lineWidth = 3;
  for (const dx of [-8, 6]) {
    c.beginPath();
    c.moveTo(356 + dx, 288);
    c.bezierCurveTo(348 + dx, 274, 364 + dx, 266, 356 + dx, 252 + Math.sin(t * 2 + dx) * 2);
    c.stroke();
  }
  // cup shelf: three cups tonight, two in memory
  c.fillStyle = "#7a4a21"; c.fillRect(118, 352, 104, 7);
  const cupX = m ? [140, 196] : [140, 168, 196];
  for (const x of cupX) {
    poly(c, [[x - 11, 330], [x + 11, 330], [x + 8, 348], [x - 8, 348]], "#f3e9d2");
    ell(c, x, 330, 11, 3.4, "#b5763a");
    c.beginPath(); c.arc(x + 13, 338, 5, -1.2, 1.2); c.strokeStyle = "#f3e9d2"; c.lineWidth = 2.5; c.stroke();
  }
  // ground, rug, crates, flower pot
  c.fillStyle = "#2c2145"; c.fillRect(0, 392, 560, 48);
  for (let i = 0; i < 14; i++) ell(c, 24 + i * 40, 412 + (i % 2) * 16, 17, 6, "#3a2c5c");
  poly(c, [[216, 404], [352, 404], [372, 432], [196, 432]], "#7d3350");
  poly(c, [[232, 410], [336, 410], [348, 426], [220, 426]], "#a34a68");
  rr(c, 452, 352, 62, 52, 4); c.fillStyle = "#8a5a2b"; c.fill();
  c.strokeStyle = "rgba(40,22,8,.55)"; c.lineWidth = 3; c.strokeRect(452, 352, 62, 52);
  line(c, 452, 352, 514, 404, "rgba(40,22,8,.4)", 3); line(c, 514, 352, 452, 404, "rgba(40,22,8,.4)", 3);
  ell(c, 530, 392, 20, 24, "#6f4520");
  c.strokeStyle = "#4a2c12"; c.lineWidth = 3;
  c.beginPath(); c.ellipse(530, 392, 20, 24, 0, 0, TAU); c.stroke();
  line(c, 511, 380, 549, 380, "#4a2c12", 3); line(c, 511, 404, 549, 404, "#4a2c12", 3);
  // stools and a sack of tea leaves in front of the counter
  for (const sx of [150, 386]) {
    ell(c, sx, 404, 24, 8, "#a9743a");
    line(c, sx - 16, 408, sx - 20, 430, "#7a4a21", 5);
    line(c, sx + 16, 408, sx + 20, 430, "#7a4a21", 5);
  }
  ell(c, 114, 418, 20, 15, "#c9a86a");
  poly(c, [[101, 407], [114, 394], [127, 407]], "#b8945a");
  text(c, "TEA", 114, 420, 10, "#6b4a1e");
  // flower pot: pink blooms tonight, violet in memory
  poly(c, [[40, 386], [90, 386], [82, 424], [48, 424]], "#b85c38");
  c.fillStyle = "#9c4a2c"; c.fillRect(36, 378, 58, 11);
  ell(c, 64, 366, 26, 15, "#3f7d4e");
  const blooms = m ? [[48, 360], [80, 358]] : [[46, 362], [64, 352], [82, 362]];
  for (const [x, y] of blooms) {
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * TAU;
      circ(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5.4, m ? "#9d7bea" : "#f28bb4");
    }
    circ(c, x, y, 3.6, "#ffd76a");
  }
}

/* ---------------- Level 2: harbour at first light ---------------- */
function paintHarbour(c, m, t) {
  sky(c, [[0, "#7fa8d8"], [.42, "#e8b48a"], [.58, "#f7cf9a"], [1, "#2e6f7e"]]);
  glow(c, 250, 238, 130, "rgba(255,214,130,.55)");
  circ(c, 250, 238, 34, "#ffe3a3");
  // clouds
  c.fillStyle = "rgba(255,240,220,.85)";
  for (const [x, y, s] of [[90, 56, 1], [400, 42, .8], [500, 92, .65]]) {
    ell(c, x, y, 42 * s, 13 * s, "rgba(255,240,220,.85)");
    ell(c, x + 26 * s, y + 4 * s, 30 * s, 10 * s, "rgba(255,240,220,.85)");
  }
  // gulls: three tonight, a fourth joins in memory
  const gull = (x, y, s) => {
    c.beginPath();
    c.moveTo(x - 14 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
    c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 14 * s, y);
    c.strokeStyle = "#33506e"; c.lineWidth = 2.6; c.stroke();
  };
  gull(84, 66, 1); gull(128, 86, .8); gull(164, 60, .65);
  if (m) gull(112, 44, .9);
  // distant headland and sea
  poly(c, [[0, 246], [90, 214], [190, 246]], "#5d7d99");
  c.fillStyle = "#2e7d8c"; c.fillRect(0, 246, 560, 194);
  const g2 = c.createLinearGradient(0, 246, 0, 440);
  g2.addColorStop(0, "rgba(255,205,130,.35)"); g2.addColorStop(.4, "rgba(255,205,130,0)");
  c.fillStyle = g2; c.fillRect(190, 246, 120, 194);
  c.strokeStyle = "rgba(220,245,245,.5)"; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 67) % 540 + 8, y = 262 + (i * 37) % 150;
    const wob = Math.sin(t * 1.6 + i) * 3;
    c.beginPath(); c.moveTo(x + wob, y); c.quadraticCurveTo(x + 12 + wob, y - 4, x + 24 + wob, y); c.stroke();
  }
  // lighthouse on its rock, repainted in memory
  poly(c, [[438, 300], [560, 300], [560, 352], [452, 352]], "#5a5f74");
  const stripe = m ? "#2fb3a6" : "#d94f4f";
  for (let i = 0; i < 4; i++) {
    const y = 128 + i * 42, wTop = 21 - i * -1.6;
    poly(c, [[486 - wTop - i * 1.6, y + 42], [486 - wTop, y], [486 + wTop, y], [486 + wTop + i * 1.6, y + 42]],
      i % 2 ? "#f7f0dd" : stripe);
  }
  rr(c, 464, 102, 44, 28, 4); c.fillStyle = "#33506e"; c.fill();
  rr(c, 476, 108, 20, 17, 3); c.fillStyle = "#ffd76a"; c.fill();
  poly(c, [[460, 104], [486, 82], [512, 104]], "#b24352");
  glow(c, 486, 116, 54, "rgba(255,215,106,.4)");
  rr(c, 478, 262, 16, 30, 7); c.fillStyle = "#33506e"; c.fill();
  // keeper's cottage; its window wakes in memory
  c.fillStyle = "#f0e2c8"; c.fillRect(372, 232, 84, 62);
  poly(c, [[364, 234], [414, 204], [464, 234]], "#b24352");
  rr(c, 400, 238, 28, 28, 3);
  c.fillStyle = m ? "#ffd76a" : "#33506e"; c.fill();
  c.strokeStyle = "#7a4a21"; c.lineWidth = 3; c.strokeRect(400, 238, 28, 28);
  line(c, 414, 238, 414, 266, "#7a4a21", 2.5);
  rr(c, 432, 258, 17, 36, 3); c.fillStyle = "#2e6f7e"; c.fill();
  // small sailboat with a patched sail
  poly(c, [[196, 150], [196, 282], [262, 282]], "#f7f0dd");
  poly(c, [[188, 168], [188, 282], [132, 282]], "#e8dcc0");
  rr(c, 176, 198, 40, 40, 5); c.fillStyle = m ? "#9d7bea" : "#f0784a"; c.fill();
  c.setLineDash([5, 4]); c.strokeStyle = "rgba(51,80,110,.7)"; c.lineWidth = 2;
  c.strokeRect(180, 202, 32, 32); c.setLineDash([]);
  line(c, 192, 142, 192, 292, "#6b3f1d", 5);
  poly(c, [[116, 292], [276, 292], [252, 322], [140, 322]], "#b24352");
  c.fillStyle = "#8f3542"; c.fillRect(116, 292, 160, 8);
  cat(c, 228, 292, .5, "#4a3b2e", "#f0e2c8");
  // big boat, harbour flag on its mast
  line(c, 300, 96, 300, 306, "#5a3a1a", 6);
  if (m) {
    c.fillStyle = "#2fb3a6"; c.fillRect(300, 100, 40, 24);
    c.fillStyle = "#f7f0dd"; c.fillRect(300, 108, 40, 8);
  } else {
    poly(c, [[300, 100], [346, 112], [300, 126]], "#d94f4f");
  }
  poly(c, [[306, 140], [306, 296], [392, 296]], "#fdf6e3");
  poly(c, [[294, 158], [294, 296], [222, 296]], "#efe0c2");
  line(c, 300, 140, 396, 300, "rgba(51,80,110,.6)", 1.6);
  poly(c, [[206, 306], [408, 306], [378, 342], [238, 342]], "#33506e");
  c.fillStyle = "#f2b64f"; c.fillRect(206, 306, 202, 7);
  for (let i = 0; i < 4; i++) circ(c, 262 + i * 34, 326, 6, "#ffd76a");
  // buoy, stripes traded in memory
  const bob = Math.sin(t * 1.8) * 2.5;
  poly(c, [[92, 308 + bob], [116, 356 + bob], [68, 356 + bob]], m ? "#f2b64f" : "#d94f4f");
  poly(c, [[82, 330 + bob], [102, 330 + bob], [108, 344 + bob], [76, 344 + bob]], m ? "#2e2a4a" : "#f7f0dd");
  circ(c, 92, 304 + bob, 6, "#33506e");
  ell(c, 92, 360 + bob, 30, 6, "rgba(220,245,245,.45)");
  // quay and fish crates
  c.fillStyle = "#7d7f8f"; c.fillRect(0, 388, 560, 52);
  c.fillStyle = "#686a7c"; c.fillRect(0, 388, 560, 8);
  for (let x = 10; x < 560; x += 52) line(c, x, 398, x - 8, 440, "rgba(40,42,60,.35)", 2);
  const crate = (x, y, fish) => {
    rr(c, x, y, 76, 44, 4); c.fillStyle = "#a9743a"; c.fill();
    c.strokeStyle = "rgba(58,36,19,.6)"; c.lineWidth = 3; c.strokeRect(x, y, 76, 44);
    line(c, x, y + 15, x + 76, y + 15, "rgba(58,36,19,.5)", 2.5);
    line(c, x, y + 30, x + 76, y + 30, "rgba(58,36,19,.5)", 2.5);
    for (let i = 0; i < fish; i++) {
      const fx = x + 16 + i * 22, fy = y - 2;
      ell(c, fx, fy, 10, 5, "#9db8e8");
      poly(c, [[fx + 9, fy], [fx + 16, fy - 6], [fx + 16, fy + 6]], "#7d9cc9");
      circ(c, fx - 5, fy - 1, 1.6, "#22304a");
    }
  };
  crate(414, 344, m ? 2 : 3);
  crate(96, 396, 2);
  // coiled rope and a bucket on the quay
  c.strokeStyle = "#c9a86a"; c.lineWidth = 5;
  c.beginPath(); c.ellipse(330, 414, 26, 10, 0, 0, TAU); c.stroke();
  c.beginPath(); c.ellipse(330, 410, 18, 7, 0, 0, TAU); c.stroke();
  poly(c, [[168, 398], [196, 398], [192, 426], [172, 426]], "#2e6f7e");
  ell(c, 182, 398, 14, 4, "#9db8e8");
}

/* ---------------- Level 3: the rainy bookshop ---------------- */
function paintBookshop(c, m, t) {
  sky(c, [[0, "#3d4a6e"], [.6, "#5d6a92"], [1, "#7d86a8"]]);
  // neighbouring houses
  c.fillStyle = "#4a4266"; c.fillRect(0, 90, 104, 310);
  c.fillStyle = "#54486e"; c.fillRect(456, 74, 104, 326);
  for (const [x, y] of [[24, 130], [62, 130], [24, 196], [62, 196], [486, 250], [522, 250]]) {
    rr(c, x, y, 24, 34, 3); c.fillStyle = "#ffd98f"; c.fill();
    c.strokeStyle = "#2e2a4a"; c.lineWidth = 2.5; c.strokeRect(x, y, 24, 34);
  }
  // poster on the right wall: moon tonight, sun in memory
  rr(c, 444, 132, 56, 72, 3); c.fillStyle = "#f3e9d2"; c.fill();
  rr(c, 450, 138, 44, 46, 2); c.fillStyle = m ? "#f7cf9a" : "#2e2a5e"; c.fill();
  if (m) {
    circ(c, 472, 161, 12, "#f2a03d");
    c.strokeStyle = "#f2a03d"; c.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU;
      line(c, 472 + Math.cos(a) * 15, 161 + Math.sin(a) * 15,
        472 + Math.cos(a) * 20, 161 + Math.sin(a) * 20, "#f2a03d", 3);
    }
  } else {
    circ(c, 472, 161, 12, "#f7ead0");
    circ(c, 465, 156, 10, "#2e2a5e");
    circ(c, 458, 146, 1.8, "#ffeec4"); circ(c, 488, 150, 1.8, "#ffeec4");
  }
  text(c, "READ", 472, 196, 11, "#4a2c3d");
  // street lamp, lit tonight and dark in memory
  line(c, 70, 168, 70, 398, "#232038", 6);
  poly(c, [[54, 168], [86, 168], [78, 132], [62, 132]], "#232038");
  rr(c, 60, 138, 20, 26, 4); c.fillStyle = m ? "#5d6a92" : "#ffd76a"; c.fill();
  if (!m) glow(c, 70, 151, 66, "rgba(255,215,106,.45)");
  circ(c, 70, 128, 5, "#232038");
  ell(c, 70, 402, 20, 6, "#232038");
  // the bookshop itself
  c.fillStyle = "#8a4a44"; c.fillRect(112, 64, 336, 336);
  c.strokeStyle = "rgba(60,26,24,.35)"; c.lineWidth = 2;
  for (let y = 92; y < 400; y += 26) line(c, 112, y, 448, y, "rgba(60,26,24,.3)", 2);
  poly(c, [[100, 68], [280, 22], [460, 68]], "#3d3358");
  rr(c, 150, 74, 260, 44, 8); c.fillStyle = "#2e4a3e"; c.fill();
  c.strokeStyle = "#f2b64f"; c.lineWidth = 3; c.stroke();
  text(c, m ? "THE CAKE NOOK" : "THE BOOK NOOK", 280, 97, 25, "#f3e9d2");
  // awning over both windows
  for (let i = 0; i < 8; i++) {
    poly(c, [[122 + i * 40, 168], [130 + i * 40, 132], [170 + i * 40, 132], [162 + i * 40, 168]],
      i % 2 ? "#f3e9d2" : "#2e6f7e");
  }
  // left window: shelves of books, one spine recoloured in memory
  rr(c, 128, 182, 104, 132, 6); c.fillStyle = "#3a2c22"; c.fill();
  rr(c, 134, 188, 92, 120, 4); c.fillStyle = "#f7e8c8"; c.fill();
  const spineCols = ["#b24352", "#2e6f7e", "#f2b64f", "#5d7d4e", "#7d5ba6", "#c97b3d"];
  for (const shelfY of [238, 286]) {
    c.fillStyle = "#7a4a21"; c.fillRect(138, shelfY, 84, 6);
    for (let i = 0; i < 6; i++) {
      let col = spineCols[(i + (shelfY > 250 ? 3 : 0)) % 6];
      if (m && shelfY === 238 && i === 2) col = "#37b36b";
      const bh = 34 + ((i * 7) % 9);
      rr(c, 142 + i * 14, shelfY - bh, 11, bh, 2); c.fillStyle = col; c.fill();
      c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(144 + i * 14, shelfY - bh + 5, 7, 3);
    }
  }
  glow(c, 180, 248, 90, "rgba(255,214,130,.30)");
  // door in the middle
  rr(c, 248, 196, 64, 204, 30); c.fillStyle = "#2e4a3e"; c.fill();
  rr(c, 258, 210, 44, 74, 20); c.fillStyle = "#ffd98f"; c.fill();
  circ(c, 302, 306, 4.5, "#f2b64f");
  text(c, "open", 280, 248, 15, "#7a4a21");
  // right window: armchair, and a cat who only exists in memory
  rr(c, 328, 182, 104, 132, 6); c.fillStyle = "#3a2c22"; c.fill();
  rr(c, 334, 188, 92, 120, 4); c.fillStyle = "#f2dfba"; c.fill();
  poly(c, [[334, 188], [366, 188], [352, 308], [334, 308]], "#b24352");
  poly(c, [[426, 188], [394, 188], [408, 308], [426, 308]], "#b24352");
  rr(c, 360, 262, 44, 34, 9); c.fillStyle = "#7d5ba6"; c.fill();
  rr(c, 354, 246, 14, 40, 7); c.fillStyle = "#6a4c94"; c.fill();
  rr(c, 396, 246, 14, 40, 7); c.fillStyle = "#6a4c94"; c.fill();
  if (m) cat(c, 392, 272, .52, "#3a3458", "#f3e9d2");
  // hanging sign and planters
  line(c, 448, 150, 492, 150, "#232038", 4);
  circ(c, 492, 172, 17, "#2e4a3e");
  text(c, "B", 492, 173, 18, "#ffd76a");
  for (const x of [140, 392]) {
    poly(c, [[x, 330], [x + 44, 330], [x + 38, 358], [x + 6, 358]], "#b85c38");
    ell(c, x + 22, 324, 24, 12, "#3f7d4e");
    circ(c, x + 10, 318, 5, "#f28bb4"); circ(c, x + 32, 316, 5, "#f2b64f");
  }
  // wet street, puddles, the duck who moved in
  c.fillStyle = "#3d4266"; c.fillRect(0, 400, 560, 40);
  ell(c, 96, 416, 58, 13, "#7d9cc9");
  ell(c, 96, 414, 44, 9, "#9db8e8");
  ell(c, 430, 420, 66, 12, "#6d88b8");
  ell(c, 280, 428, 80, 10, "#5d76a8");
  if (m) {
    ell(c, 92, 402, 17, 11, "#f7cf4f");
    circ(c, 106, 392, 9, "#f7cf4f");
    poly(c, [[113, 392], [124, 395], [113, 398]], "#f0784a");
    circ(c, 108, 390, 1.8, "#232038");
    poly(c, [[76, 400], [64, 392], [78, 408]], "#e8b83d");
  } else {
    c.strokeStyle = "rgba(220,235,255,.7)"; c.lineWidth = 2;
    c.beginPath(); c.ellipse(96, 414, 18, 5, 0, 0, TAU); c.stroke();
    c.beginPath(); c.ellipse(96, 414, 30, 8, 0, 0, TAU); c.stroke();
  }
  // the umbrella figure in front of the door
  const umb = m ? "#7d3a68" : "#e8a83d";
  c.beginPath(); c.arc(268, 330, 62, Math.PI, 0); c.closePath();
  c.fillStyle = umb; c.fill();
  c.strokeStyle = "rgba(35,32,56,.45)"; c.lineWidth = 2;
  for (const a of [-.66, -.33, 0, .33, .66]) {
    line(c, 268, 330, 268 + Math.sin(a) * 62, 330 - Math.cos(a) * 62, "rgba(35,32,56,.4)", 2);
  }
  for (let i = 0; i < 6; i++) ell(c, 216 + i * 21, 331, 11, 5, umb);
  line(c, 268, 268, 268, 258, "#232038", 3);
  line(c, 268, 330, 276, 382, "#232038", 4);
  poly(c, [[248, 400], [254, 356], [286, 356], [294, 400]], "#2e6f7e");
  circ(c, 268, 348, 11, "#e8b48a");
  ell(c, 256, 404, 11, 5, "#232038"); ell(c, 284, 404, 11, 5, "#232038");
  // rain, slanting, identical in both panels
  c.strokeStyle = "rgba(210,228,255,.5)"; c.lineWidth = 1.6;
  for (let i = 0; i < 70; i++) {
    const x = (i * 83 + Math.floor(t * 260)) % 580 - 10;
    const y = (i * 57 + Math.floor(t * 420)) % 450;
    line(c, x, y, x - 4, y + 13, "rgba(210,228,255,.45)", 1.6);
  }
}

/* ---------------- Level 4: the little mountain station ---------------- */
function paintStation(c, m, t) {
  sky(c, [[0, "#a8c8e8"], [.5, "#dcebf5"], [1, "#f2e8d2"]]);
  circ(c, 64, 52, 22, "#fff3cf");
  glow(c, 64, 52, 60, "rgba(255,240,190,.6)");
  // peaks; the tall one loses its snow in memory
  poly(c, [[60, 250], [196, 84], [332, 250]], "#7d92b8");
  if (!m) poly(c, [[158, 130], [196, 84], [234, 130], [216, 118], [196, 134], [176, 118]], "#ffffff");
  else poly(c, [[176, 108], [196, 84], [216, 108], [196, 98]], "#93a8c6");
  poly(c, [[260, 250], [392, 120], [520, 250]], "#8fa5c4");
  poly(c, [[364, 148], [392, 120], [420, 148], [392, 138]], "#ffffff");
  poly(c, [[-40, 260], [90, 160], [220, 260]], "#6d84aa");
  // pine forest band
  for (let i = 0; i < 12; i++) {
    const x = 18 + i * 48, h = 44 + (i % 3) * 12;
    poly(c, [[x, 268 - h], [x - 15, 268], [x + 15, 268]], "#33523e");
    poly(c, [[x, 252 - h], [x - 11, 252], [x + 11, 252]], "#3f654c");
  }
  // station building and its sign
  c.fillStyle = "#e8dcc0"; c.fillRect(176, 188, 236, 122);
  poly(c, [[162, 192], [294, 146], [426, 192]], "#8a4a44");
  rr(c, 196, 150, 168, 40, 7); c.fillStyle = "#33523e"; c.fill();
  c.strokeStyle = "#f2b64f"; c.lineWidth = 3; c.stroke();
  text(c, m ? "MOONPIKE" : "MOONPINE", 280, 171, 26, "#f3e9d2");
  for (const x of [196, 244, 340]) {
    rr(c, x, 216, 34, 44, 4); c.fillStyle = "#ffd98f"; c.fill();
    c.strokeStyle = "#7a4a21"; c.lineWidth = 3; c.strokeRect(x, 216, 34, 44);
    line(c, x + 17, 216, x + 17, 260, "#7a4a21", 2.5);
  }
  rr(c, 292, 226, 34, 84, 4); c.fillStyle = "#2e6f7e"; c.fill();
  circ(c, 320, 270, 3.5, "#f2b64f");
  // clock on its post, remembering another hour
  line(c, 452, 140, 452, 312, "#3a3458", 7);
  circ(c, 452, 104, 36, "#3a3458");
  circ(c, 452, 104, 30, "#fdf6e3");
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    circ(c, 452 + Math.sin(a) * 24, 104 - Math.cos(a) * 24, i % 3 ? 1.6 : 2.8, "#3a3458");
  }
  const hourA = (m ? 7.17 : 4.83) / 12 * TAU;
  const minA = (m ? 10 : 50) / 60 * TAU;
  line(c, 452, 104, 452 + Math.sin(hourA) * 15, 104 - Math.cos(hourA) * 15, "#3a3458", 5);
  line(c, 452, 104, 452 + Math.sin(minA) * 22, 104 - Math.cos(minA) * 22, "#b24352", 3.5);
  circ(c, 452, 104, 3.5, "#3a3458");
  // signal: red over green tonight, swapped in memory
  line(c, 84, 206, 84, 330, "#3a3458", 7);
  rr(c, 66, 138, 36, 76, 9); c.fillStyle = "#232038"; c.fill();
  circ(c, 84, 158, 12, m ? "#37b36b" : "#e2574c");
  circ(c, 84, 192, 12, m ? "#e2574c" : "#37b36b");
  glow(c, 84, m ? 158 : 158, 30, m ? "rgba(55,179,107,.4)" : "rgba(226,87,76,.4)");
  // the train, waiting; one passenger is only in tonight's version
  rr(c, 30, 252, 150, 66, 10); c.fillStyle = "#33523e"; c.fill();
  rr(c, 188, 252, 190, 66, 10); c.fillStyle = "#b24352"; c.fill();
  c.fillStyle = "#3a3458"; c.fillRect(30, 242, 348, 14);
  for (let i = 0; i < 3; i++) {
    rr(c, 48 + i * 44, 266, 32, 30, 5); c.fillStyle = "#ffe9b8"; c.fill();
  }
  for (let i = 0; i < 4; i++) {
    const x = 204 + i * 44;
    rr(c, x, 266, 32, 30, 5); c.fillStyle = "#ffe9b8"; c.fill();
    if (i === 2 && !m) {
      circ(c, x + 16, 282, 8, "#4a3b2e");
      ell(c, x + 16, 296, 10, 6, "#2e6f7e");
      poly(c, [[x + 8, 276], [x + 10, 268], [x + 14, 275]], "#4a3b2e");
      poly(c, [[x + 24, 276], [x + 22, 268], [x + 18, 275]], "#4a3b2e");
    }
    if (i === 2 && m) {
      poly(c, [[x, 266], [x + 14, 266], [x + 8, 296], [x, 296]], "#e88ca0");
      poly(c, [[x + 32, 266], [x + 18, 266], [x + 24, 296], [x + 32, 296]], "#e88ca0");
    }
  }
  text(c, "MOONPINE LINE", 104, 310, 12, "#f3e9d2");
  for (const x of [62, 140, 226, 340]) {
    circ(c, x, 330, 13, "#232038"); circ(c, x, 330, 5, "#8fa5c4");
  }
  // steam from the engine, drifting the same in both panels
  c.fillStyle = "rgba(255,255,255,.8)";
  for (let i = 0; i < 4; i++) {
    const u = (t * .25 + i / 4) % 1;
    ell(c, 52 + u * 30, 238 - u * 44, 10 + u * 16, 7 + u * 9, `rgba(255,255,255,${.75 - u * .5})`);
  }
  // platform, suitcases, bench, pines
  c.fillStyle = "#b8a888"; c.fillRect(0, 344, 560, 96);
  c.fillStyle = "#9c8c6c"; c.fillRect(0, 344, 560, 10);
  line(c, 0, 424, 560, 424, "#5a4a34", 5);
  for (let x = 8; x < 560; x += 34) line(c, x, 414, x, 434, "#7a6444", 6);
  rr(c, 84, 336, 72, 42, 7); c.fillStyle = m ? "#7d5ba6" : "#c97b3d"; c.fill();
  c.strokeStyle = "rgba(58,36,19,.6)"; c.lineWidth = 3; c.strokeRect(84, 336, 72, 42);
  line(c, 104, 336, 104, 378, "rgba(58,36,19,.55)", 4);
  line(c, 136, 336, 136, 378, "rgba(58,36,19,.55)", 4);
  rr(c, 104, 326, 32, 12, 6); c.strokeStyle = "#5a3a1a"; c.lineWidth = 4; c.stroke();
  rr(c, 164, 352, 52, 28, 6); c.fillStyle = "#2e6f7e"; c.fill();
  c.strokeStyle = "rgba(20,40,50,.5)"; c.lineWidth = 3; c.strokeRect(164, 352, 52, 28);
  cat(c, 262, 392, .62, "#5a4632", "#f3e9d2");
  const pine = (x, h) => {
    c.fillStyle = "#5a3a1a"; c.fillRect(x - 4, 392 - h * .25, 8, h * .25);
    poly(c, [[x, 392 - h], [x - h * .3, 392 - h * .35], [x + h * .3, 392 - h * .35]], "#33523e");
    poly(c, [[x, 392 - h * .82], [x - h * .36, 392 - h * .18], [x + h * .36, 392 - h * .18]], "#3f654c");
  };
  pine(452, 118); pine(536, 96);
  if (m) pine(500, 132);
  // bench and lamp on the platform
  c.fillStyle = "#7a4a21"; c.fillRect(330, 368, 84, 9); c.fillRect(330, 384, 84, 8);
  c.fillRect(338, 392, 8, 22); c.fillRect(398, 392, 8, 22);
  line(c, 520, 300, 520, 392, "#3a3458", 5);
  circ(c, 520, 292, 9, "#ffd76a");
  glow(c, 520, 292, 34, "rgba(255,215,106,.35)");
}

/* ---------------- Level 5: the rooftop garden at dusk ---------------- */
function paintRooftop(c, m, t) {
  sky(c, [[0, "#2e2a5e"], [.45, "#8a4a72"], [.72, "#e88a5e"], [1, "#f7cf9a"]]);
  stars(c, t, 46, 23, 130);
  circ(c, 330, 252, 40, "#ffb877");
  glow(c, 330, 252, 110, "rgba(255,160,90,.45)");
  // skyline with lit windows
  const towers = [[0, 150, 70], [64, 196, 56], [150, 168, 64], [356, 182, 58], [500, 210, 60]];
  for (const [x, y, w] of towers) {
    c.fillStyle = "#3a2c52"; c.fillRect(x, y, w, 330 - y);
    for (let wy = y + 16; wy < 318; wy += 24) {
      for (let wx = x + 10; wx < x + w - 8; wx += 20) {
        if ((wx * 7 + wy * 13) % 5 < 2) { c.fillStyle = "#ffd98f"; c.fillRect(wx, wy, 9, 12); }
      }
    }
  }
  // kite, its tail longer in memory
  const kx = 120 + Math.sin(t * .9) * 4, ky = 78 + Math.cos(t * 1.1) * 3;
  poly(c, [[kx, ky - 30], [kx + 24, ky], [kx, ky + 34], [kx - 24, ky]], "#e2574c");
  poly(c, [[kx, ky - 30], [kx + 24, ky], [kx, ky]], "#f2b64f");
  poly(c, [[kx, ky], [kx - 24, ky], [kx, ky + 34]], "#2fb3a6");
  c.beginPath(); c.moveTo(kx, ky + 34);
  c.quadraticCurveTo(kx - 16, ky + 70, kx + 6, ky + 104);
  c.strokeStyle = "rgba(243,233,210,.8)"; c.lineWidth = 2; c.stroke();
  const bows = m ? 5 : 3;
  for (let i = 0; i < bows; i++) {
    const u = (i + 1) / (bows + 1);
    const bx = kx - 10 * Math.sin(u * 3), by = ky + 40 + u * 62;
    poly(c, [[bx, by], [bx - 9, by - 5], [bx - 9, by + 5]], "#f28bb4");
    poly(c, [[bx, by], [bx + 9, by - 5], [bx + 9, by + 5]], "#f28bb4");
  }
  // water tower; a band vanishes in memory
  c.strokeStyle = "#4a3450"; c.lineWidth = 7;
  line(c, 448, 196, 436, 300, "#4a3450", 7); line(c, 508, 196, 520, 300, "#4a3450", 7);
  line(c, 442, 248, 514, 248, "#4a3450", 5);
  poly(c, [[438, 128], [478, 92], [518, 128]], "#6a4258");
  rr(c, 440, 128, 76, 72, 8); c.fillStyle = "#8a5a6e"; c.fill();
  c.fillStyle = "#5d3a4c";
  c.fillRect(440, 146, 76, 8);
  if (!m) c.fillRect(440, 168, 76, 8);
  c.fillRect(440, 190, 76, 8);
  // clothesline: shirts, one swapped in memory
  line(c, 176, 108, 176, 300, "#3a2c52", 6);
  line(c, 356, 108, 356, 300, "#3a2c52", 6);
  c.beginPath(); c.moveTo(176, 116); c.quadraticCurveTo(266, 140, 356, 116);
  c.strokeStyle = "rgba(243,233,210,.85)"; c.lineWidth = 2.5; c.stroke();
  const shirt = (x, y, body, stripe) => {
    poly(c, [[x - 24, y + 8], [x - 12, y], [x + 12, y], [x + 24, y + 8], [x + 16, y + 22],
      [x + 14, y + 52], [x - 14, y + 52], [x - 16, y + 22]], body);
    if (stripe) {
      c.fillStyle = stripe;
      c.fillRect(x - 14, y + 18, 28, 7); c.fillRect(x - 14, y + 32, 28, 7);
    }
    circ(c, x - 10, y - 2, 3, "#f2b64f"); circ(c, x + 10, y - 2, 3, "#f2b64f");
  };
  shirt(214, 124, "#f3e9d2", "#e88ca0");
  if (m) shirt(262, 130, "#f0784a", null);
  else shirt(262, 130, "#fdf6e3", "#2fb3a6");
  shirt(312, 124, "#9db8e8", "#33506e");
  // garden lights strung to the tower; one bulb out in memory
  bulbString(c, 356, 112, 452, 96, 22, 6, t, m ? 3 : -1);
  bulbString(c, 20, 150, 176, 116, 20, 6, t);
  // rooftop floor and parapet
  c.fillStyle = "#5d4258"; c.fillRect(0, 330, 560, 110);
  c.fillStyle = "#6e5068"; c.fillRect(0, 330, 560, 14);
  for (let x = 16; x < 560; x += 64) line(c, x, 348, x - 14, 440, "rgba(40,26,44,.4)", 2);
  // tomato planter; the fruit ripens early in memory
  poly(c, [[56, 356], [164, 356], [152, 410], [68, 410]], "#9c4a2c");
  c.fillStyle = "#b85c38"; c.fillRect(50, 346, 120, 14);
  ell(c, 110, 322, 52, 30, "#3f7d4e");
  ell(c, 76, 334, 30, 20, "#356b42"); ell(c, 146, 334, 28, 19, "#356b42");
  for (const [x, y] of [[82, 318], [110, 306], [138, 320], [96, 336], [126, 338]]) {
    circ(c, x, y, 10, m ? "#e2574c" : "#8fbf6a");
    circ(c, x - 3, y - 3, 3, "rgba(255,255,255,.55)");
    poly(c, [[x - 5, y - 9], [x + 5, y - 9], [x, y - 14]], "#2e5d3a");
  }
  // herb pots and watering can
  for (const [x, col] of [[196, "#2fb3a6"], [238, "#f2b64f"]]) {
    poly(c, [[x, 382], [x + 36, 382], [x + 30, 414], [x + 6, 414]], col);
    ell(c, x + 18, 372, 20, 13, "#4e8d5a");
  }
  ell(c, 330, 402, 20, 15, "#2e6f7e");
  poly(c, [[348, 396], [372, 384], [374, 392], [350, 406]], "#2e6f7e");
  c.beginPath(); c.arc(322, 390, 13, Math.PI, 0); c.strokeStyle = "#2e6f7e"; c.lineWidth = 4; c.stroke();
  // telescope, swung to a new patch of sky in memory
  const tx = 430, ty = 330;
  line(c, tx, ty, tx - 30, ty + 62, "#3a3458", 6);
  line(c, tx, ty, tx + 30, ty + 62, "#3a3458", 6);
  line(c, tx, ty, tx + 2, ty + 64, "#3a3458", 6);
  c.save(); c.translate(tx, ty - 8); c.rotate(m ? .62 : -.62);
  rr(c, -52, -11, 104, 22, 10); c.fillStyle = "#33506e"; c.fill();
  rr(c, 34, -13, 20, 26, 6); c.fillStyle = "#f2b64f"; c.fill();
  rr(c, -62, -7, 14, 14, 4); c.fillStyle = "#232038"; c.fill();
  c.restore();
  circ(c, tx, ty - 8, 8, "#f2b64f");
  // Miso on her cushion; the gold ring on her tail is gone in memory
  ell(c, 292, 404, 62, 16, "#7d3350");
  ell(c, 292, 398, 54, 13, "#a34a68");
  cat(c, 292, 402, 1.0);
  if (!m) {
    c.beginPath(); c.arc(326, 396, 12, -.6, 1.2);
    c.strokeStyle = "#f2b64f"; c.lineWidth = 6; c.stroke();
  }
  // a mug of tea beside her, steam curling
  poly(c, [[356, 392], [382, 392], [379, 412], [359, 412]], "#f3e9d2");
  ell(c, 369, 392, 13, 4, "#b5763a");
  c.strokeStyle = "rgba(243,233,210,.8)"; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(369, 386);
  c.bezierCurveTo(362, 376, 376, 370, 369, 360 + Math.sin(t * 2) * 2); c.stroke();
}

const PAINTERS = {
  "tea-stall": paintTeaStall,
  "harbour": paintHarbour,
  "bookshop": paintBookshop,
  "station": paintStation,
  "rooftop": paintRooftop,
};

// Paint one panel. The caller has translated to the panel's top-left and
// clipped to 560 by 440. `memory` draws Miso's changed version.
function paintScene(ctx, levelId, memory, t) {
  PAINTERS[levelId](ctx, memory, t);
}

window.paintScene = paintScene;
})();
