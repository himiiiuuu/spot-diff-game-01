// Miso Stole the Night — game state, input and the frame around the art.
// Left panel: tonight. Right panel: what Miso the cat remembers.
// She changed seven things in every place. Find them before time runs out.

// LEVELS, findDifference (scenes.js), paintScene (paint.js) and sound
// (sound.js) are loaded before this file by index.html.

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;
const PANEL_Y = 122;
const LEFT_X = 36, RIGHT_X = 684;
const MAX_STRIKES = 4;

const state = {
  mode: "play",            // play | clear | over | victory | paused
  levelIndex: 0,
  found: new Set(),
  score: 0,
  levelStartScore: 0,
  timeLeft: 0,
  strikes: 0,
  hintsLeft: 0,
  hintAt: -99,             // clock time the hint ring appeared
  hintDiff: null,
  hintReadyAt: 0,
  combo: 0,
  message: "",
  messageUntil: 0,
  popups: [],              // floating score text
  rings: [],               // expanding rings on a fresh find
  shakes: [],              // wrong-click marks
  cursor: { side: 0, x: 280, y: 220, visible: false },
  hover: null,             // {side,x,y} in panel coordinates
  clock: 0,
  lastTickSecond: -1,
  stars: 0,
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.timeLeft = level().seconds;
  state.strikes = 0;
  state.hintsLeft = level().hints;
  state.hintDiff = null;
  state.hintReadyAt = 0;
  state.combo = 0;
  state.popups = [];
  state.rings = [];
  state.shakes = [];
  state.mode = "play";
  if (!keepScore) state.score = 0;
  state.levelStartScore = state.score;
  say(`${level().name} — Miso changed ${level().diffs.length} things here.`, 4.2);
}

function say(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = state.clock + seconds;
}

function mark(side, x, y) {
  if (state.mode !== "play") return;
  const hit = findDifference(level(), state.found, x, y);
  if (hit) {
    state.found.add(hit.id);
    state.combo += 1;
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    state.rings.push({ diff: hit, at: state.clock });
    state.popups.push({ x, y, side, text: `+${gained}`, at: state.clock });
    if (state.hintDiff && state.hintDiff.id === hit.id) state.hintDiff = null;
    sound.found(state.combo);
    if (remaining() === 0) {
      const bonus = Math.ceil(state.timeLeft) * 5;
      state.score += bonus;
      state.stars = 1 + (state.strikes <= 1 ? 1 : 0) + (state.timeLeft > level().seconds * .35 ? 1 : 0);
      state.mode = state.levelIndex === LEVELS.length - 1 ? "victory" : "clear";
      sound.clear();
    } else {
      say(`Found: ${hit.label}. ${remaining()} still hiding.`);
    }
  } else {
    state.combo = 0;
    state.strikes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.shakes.push({ side, x, y, at: state.clock });
    sound.wrong();
    if (state.strikes >= MAX_STRIKES) {
      state.mode = "over";
      sound.over();
    } else {
      say(`That part is honest. −5 seconds, strike ${state.strikes} of ${MAX_STRIKES}.`);
    }
  }
}

function useHint() {
  if (state.mode !== "play") return;
  if (state.hintsLeft <= 0) { say("No hints left — trust your eyes."); return; }
  if (state.clock < state.hintReadyAt) {
    say(`Miso is napping. Hint ready in ${Math.ceil(state.hintReadyAt - state.clock)}s.`);
    return;
  }
  const hidden = level().diffs.filter(d => !state.found.has(d.id));
  if (!hidden.length) return;
  state.hintDiff = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintAt = state.clock;
  state.hintsLeft -= 1;
  state.hintReadyAt = state.clock + 8;
  state.score = Math.max(state.levelStartScore, state.score - 50);
  sound.hint();
  say("Miso's paw glows where she meddled… (−50)");
}

/* ---------------- drawing the frame ---------------- */

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(s, x, y, size, fill, align = "center", weight = "700") {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}
function paw(x, y, s, fill, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 8 * s, 6.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  for (const [dx, dy] of [[-9, -3], [-3.4, -7], [3.4, -7], [9, -3]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, 3.2 * s, 4.2 * s, dx * .04, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawHeader() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#211c4e"); g.addColorStop(.6, "#1a173e"); g.addColorStop(1, "#241a44");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint paw trail across the header
  for (let i = 0; i < 7; i++) paw(560 + i * 44, 26 + (i % 2) * 14, .8, "#f2b64f", .14);
  text("MISO STOLE THE NIGHT", 40, 34, 34, "#f7ead0", "left");
  text("Tonight on the left · what Miso remembers on the right · she changed 7 things",
    41, 66, 16.5, "#c9bfe8", "left", "400");
  // HUD pills, right aligned
  const pills = [
    [`LEVEL ${state.levelIndex + 1} / ${LEVELS.length}`, "#9db8e8"],
    [`${remaining()} LEFT`, remaining() <= 2 ? "#ffd76a" : "#f28bb4"],
    [`SCORE ${state.score}`, "#f7ead0"],
  ];
  let x = W - 36;
  for (let i = pills.length - 1; i >= 0; i--) {
    const [label, col] = pills[i];
    ctx.font = "700 19px Georgia, serif";
    const w = ctx.measureText(label).width + 34;
    x -= w;
    rr(x, 16, w, 40, 20); ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fill();
    ctx.strokeStyle = "rgba(243,233,210,.28)"; ctx.lineWidth = 1.5; ctx.stroke();
    text(label, x + w / 2, 37, 19, col);
    x -= 12;
  }
  // timer bar under the pills
  const frac = Math.max(0, state.timeLeft / level().seconds);
  const urgent = state.timeLeft <= 20 && state.mode === "play";
  rr(W - 436, 66, 400, 14, 7); ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.fill();
  rr(W - 436, 66, Math.max(14, 400 * frac), 14, 7);
  ctx.fillStyle = urgent ? "#e2574c" : "#f2b64f"; ctx.fill();
  const mm = Math.floor(state.timeLeft / 60), ss = Math.floor(state.timeLeft % 60);
  text(`${mm}:${String(ss).padStart(2, "0")}`, W - 452, 74, 19, urgent ? "#ff9d94" : "#f7ead0", "right");
}

function drawPanel(side) {
  const x0 = side === 0 ? LEFT_X : RIGHT_X;
  // label tab
  rr(x0, PANEL_Y - 34, 210, 30, 9);
  ctx.fillStyle = side === 0 ? "#2e6f7e" : "#7d3350"; ctx.fill();
  text(side === 0 ? "☾  TONIGHT" : "🐾  MISO REMEMBERS", x0 + 105, PANEL_Y - 18, 16, "#fdf6e3");
  text(level().place, x0 + PANEL_W - 4, PANEL_Y - 18, 14.5, "#a99fd0", "right", "400");
  // frame and picture
  ctx.save();
  rr(x0 - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16);
  ctx.fillStyle = "#0f0d2a"; ctx.fill();
  ctx.strokeStyle = "rgba(242,182,79,.55)"; ctx.lineWidth = 2.5; ctx.stroke();
  rr(x0, PANEL_Y, PANEL_W, PANEL_H, 12); ctx.clip();
  ctx.translate(x0, PANEL_Y);
  paintScene(ctx, level().id, side === 1, state.clock);
  ctx.restore();
  // markers on found differences, mirrored on both panels
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const cx = x0 + d.x, cy = PANEL_Y + d.y;
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 34.5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(20,18,46,.65)"; ctx.lineWidth = 2; ctx.stroke();
    paw(cx + 24, cy - 26, .95, "#ffd76a");
  }
  // fresh-find expanding ring
  for (const r of state.rings) {
    const u = (state.clock - r.at) / .7;
    if (u > 1) continue;
    ctx.beginPath(); ctx.arc(x0 + r.diff.x, PANEL_Y + r.diff.y, 30 + u * 34, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,215,106,${.85 * (1 - u)})`; ctx.lineWidth = 4; ctx.stroke();
  }
  // hint ring, pulsing on both panels
  if (state.hintDiff && state.clock - state.hintAt < 2.8) {
    const d = state.hintDiff;
    const pulse = 40 + Math.sin(state.clock * 7) * 7;
    ctx.beginPath(); ctx.arc(x0 + d.x, PANEL_Y + d.y, pulse, 0, Math.PI * 2);
    ctx.setLineDash([9, 7]);
    ctx.strokeStyle = "#7df0d4"; ctx.lineWidth = 4; ctx.stroke();
    ctx.setLineDash([]);
    paw(x0 + d.x, PANEL_Y + d.y - pulse - 12, 1.1, "#7df0d4");
  }
  // wrong-click crosses
  for (const s of state.shakes) {
    const u = (state.clock - s.at) / .8;
    if (u > 1 || s.side !== side) continue;
    const cx = x0 + s.x, cy = PANEL_Y + s.y;
    ctx.strokeStyle = `rgba(255,110,100,${1 - u})`; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 13); ctx.lineTo(cx + 13, cy + 13);
    ctx.moveTo(cx + 13, cy - 13); ctx.lineTo(cx - 13, cy + 13);
    ctx.stroke();
  }
  // hover / keyboard crosshair
  const aim = state.cursor.visible ? state.cursor : state.hover;
  if (aim && aim.side === side && state.mode === "play") {
    const cx = x0 + aim.x, cy = PANEL_Y + aim.y;
    ctx.strokeStyle = "rgba(253,246,227,.95)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.stroke();
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * 21, cy + dy * 21);
      ctx.lineTo(cx + dx * 29, cy + dy * 29);
      ctx.stroke();
    }
    paw(cx, cy, .8, "#fdf6e3", .9);
  }
}

const buttons = [];
function button(id, x, y, w, h, label, fill, labelCol = "#fdf6e3") {
  rr(x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = "rgba(253,246,227,.35)"; ctx.lineWidth = 1.5; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 19, labelCol);
  buttons.push({ id, x, y, w, h });
}

function drawFooter() {
  const y = PANEL_Y + PANEL_H + 26;
  // progress paws
  level().diffs.forEach((d, i) => {
    const got = state.found.has(d.id);
    paw(64 + i * 46, y + 22, 1.5, got ? "#ffd76a" : "#4a4570", got ? 1 : .85);
  });
  text(`${state.found.size} of ${level().diffs.length} found — ${remaining()} still hiding`,
    64, y + 58, 19, "#f7ead0", "left");
  // strikes
  text("STRIKES", 396, y + 8, 13, "#a99fd0", "left");
  for (let i = 0; i < MAX_STRIKES; i++) {
    text("✕", 396 + i * 28, y + 36, 24, i < state.strikes ? "#ff6e64" : "#4a4570", "left");
  }
  // message line
  if (state.clock < state.messageUntil && state.message) {
    text(state.message, 722, y + 34, 17.5, "#cfe3d4");
  }
  // buttons
  const hintLabel = state.hintsLeft > 0
    ? `Hint (H) · ${state.hintsLeft} left` : "Hint · none left";
  button("hint", 946, y + 2, 196, 48, hintLabel, state.hintsLeft > 0 ? "#2e6f7e" : "#3a3660");
  button("restart", 1154, y + 2, 90, 48, "Restart", "#4a2c5e");
  text("Click either picture · Arrows/WASD + Enter to mark · H hint · R restart · P pause · M mute",
    640, H - 22, 15.5, "#8f86bd", "center", "400");
  // floating score popups
  for (const p of state.popups) {
    const u = (state.clock - p.at) / 1.1;
    if (u > 1) continue;
    const x0 = p.side === 0 ? LEFT_X : RIGHT_X;
    ctx.globalAlpha = 1 - u;
    text(p.text, x0 + p.x, PANEL_Y + p.y - 40 - u * 34, 26, "#ffd76a");
    ctx.globalAlpha = 1;
  }
}

function drawOverlay() {
  if (state.mode === "play") return;
  ctx.fillStyle = "rgba(13,11,36,.62)"; ctx.fillRect(0, 0, W, H);
  const cw = 560, ch = 330, cx = (W - cw) / 2, cy = (H - ch) / 2 - 16;
  rr(cx, cy, cw, ch, 24); ctx.fillStyle = "#262058"; ctx.fill();
  ctx.strokeStyle = "#f2b64f"; ctx.lineWidth = 3; ctx.stroke();
  paw(W / 2, cy + 52, 2.2, "#ffd76a");
  if (state.mode === "clear" || state.mode === "victory") {
    text(state.mode === "victory" ? "EVERY NIGHT RESTORED!" : "LEVEL CLEAR!", W / 2, cy + 108, 36, "#f7ead0");
    text(state.mode === "victory"
      ? "Miso surrenders the moonlight. All five places are honest again."
      : `${level().name} is honest again. Miso has already slipped away…`,
      W / 2, cy + 146, 17.5, "#c9bfe8", "center", "400");
    for (let i = 0; i < 3; i++) {
      text("★", W / 2 - 52 + i * 52, cy + 192, 44, i < state.stars ? "#ffd76a" : "#4a4570");
    }
    text(`Score ${state.score}   ·   Time left ${Math.ceil(state.timeLeft)}s   ·   Strikes ${state.strikes}`,
      W / 2, cy + 238, 19, "#f7ead0");
    if (state.mode === "clear") button("next", W / 2 - 130, cy + 262, 260, 52, "Next place  →", "#b24352");
    else button("again", W / 2 - 130, cy + 262, 260, 52, "Play again", "#b24352");
  } else if (state.mode === "over") {
    text("MISO KEEPS THE NIGHT", W / 2, cy + 108, 34, "#f7ead0");
    text(state.strikes >= MAX_STRIKES
      ? "Too many honest corners accused. She is very smug about it."
      : "The lanterns burned down with differences still hiding.",
      W / 2, cy + 148, 17.5, "#c9bfe8", "center", "400");
    text(`${state.found.size} of ${level().diffs.length} found   ·   Score ${state.score}`,
      W / 2, cy + 196, 20, "#f7ead0");
    button("retry", W / 2 - 130, cy + 240, 260, 52, "Try this place again", "#b24352");
  } else if (state.mode === "paused") {
    text("PAUSED", W / 2, cy + 116, 38, "#f7ead0");
    text("Miso waits. The moon does not.", W / 2, cy + 158, 18, "#c9bfe8", "center", "400");
    button("resume", W / 2 - 130, cy + 210, 260, 52, "Keep hunting", "#2e6f7e");
  }
}

function draw() {
  buttons.length = 0;
  drawHeader();
  drawPanel(0);
  drawPanel(1);
  // divider paw prints between the panels
  for (let i = 0; i < 5; i++) paw(640 + (i % 2 ? 9 : -9), 210 + i * 82, 1.05, "#f2b64f", .5);
  drawFooter();
  drawOverlay();
}

/* ---------------- input ---------------- */

function toPanel(evt) {
  const rect = canvas.getBoundingClientRect();
  const px = (evt.clientX - rect.left) * W / rect.width;
  const py = (evt.clientY - rect.top) * H / rect.height;
  for (const side of [0, 1]) {
    const x0 = side === 0 ? LEFT_X : RIGHT_X;
    if (px >= x0 && px <= x0 + PANEL_W && py >= PANEL_Y && py <= PANEL_Y + PANEL_H) {
      return { side, x: px - x0, y: py - PANEL_Y, px, py };
    }
  }
  return { side: -1, x: 0, y: 0, px, py };
}

canvas.addEventListener("pointermove", evt => {
  const p = toPanel(evt);
  state.hover = p.side >= 0 ? p : null;
  state.cursor.visible = false;
});
canvas.addEventListener("pointerdown", evt => {
  canvas.focus();
  const rect = canvas.getBoundingClientRect();
  const px = (evt.clientX - rect.left) * W / rect.width;
  const py = (evt.clientY - rect.top) * H / rect.height;
  for (const b of buttons) {
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  const p = toPanel(evt);
  if (p.side >= 0) mark(p.side, p.x, p.y);
});

function pressButton(id) {
  if (id === "hint") useHint();
  else if (id === "restart" || id === "retry") { state.score = state.levelStartScore; startLevel(state.levelIndex); }
  else if (id === "next") startLevel(state.levelIndex + 1);
  else if (id === "again") startLevel(0, false);
  else if (id === "resume") state.mode = "play";
}

window.addEventListener("keydown", evt => {
  const k = evt.key.toLowerCase();
  const cur = state.cursor;
  const step = evt.shiftKey ? 26 : 11;
  const move = (dx, dy) => {
    cur.visible = true;
    cur.x += dx; cur.y += dy;
    if (cur.x < 0) { if (cur.side === 1) { cur.side = 0; cur.x = PANEL_W + cur.x; } else cur.x = 0; }
    if (cur.x > PANEL_W) { if (cur.side === 0) { cur.side = 1; cur.x -= PANEL_W; } else cur.x = PANEL_W; }
    cur.y = Math.max(0, Math.min(PANEL_H, cur.y));
  };
  if (k === "arrowleft" || k === "a") { move(-step, 0); evt.preventDefault(); }
  else if (k === "arrowright" || k === "d") { move(step, 0); evt.preventDefault(); }
  else if (k === "arrowup" || k === "w") { move(0, -step); evt.preventDefault(); }
  else if (k === "arrowdown" || k === "s") { move(0, step); evt.preventDefault(); }
  else if (k === "enter" || k === " ") {
    evt.preventDefault();
    if (state.mode === "clear") pressButton("next");
    else if (state.mode === "victory") pressButton("again");
    else if (state.mode === "over") pressButton("retry");
    else if (state.mode === "paused") pressButton("resume");
    else { cur.visible = true; mark(cur.side, cur.x, cur.y); }
  }
  else if (k === "h") useHint();
  else if (k === "r") pressButton("restart");
  else if (k === "m") say(sound.toggleMute() ? "Sound off." : "Sound on.");
  else if (k === "p" || k === "escape") {
    if (state.mode === "play") state.mode = "paused";
    else if (state.mode === "paused") state.mode = "play";
  }
});

/* ---------------- main loop ---------------- */

let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  state.clock += dt;
  if (state.mode === "play") {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      sound.tick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.mode = "over";
      sound.over();
    }
  }
  draw();
  requestAnimationFrame(frame);
}

// Screenshot staging: ?level=3&found=2&hint=1&time=95 opens mid-hunt so the
// maker's screenshots show real gameplay states. Normal play ignores it.
const params = new URLSearchParams(location.search);
startLevel(Math.min(LEVELS.length - 1, Math.max(0, (parseInt(params.get("level") || "1", 10) || 1) - 1)), false);
const preFound = Math.min(level().diffs.length - 1, parseInt(params.get("found") || "0", 10) || 0);
for (let i = 0; i < preFound; i++) state.found.add(level().diffs[i].id);
if (preFound) state.score = preFound * 125;
if (params.get("time")) state.timeLeft = parseFloat(params.get("time"));
if (params.get("hint")) {
  state.hintDiff = level().diffs[preFound];
  state.hintAt = 0;
  state.hintsLeft -= 1;
}
if (params.get("clear")) {
  for (const d of level().diffs) state.found.add(d.id);
  state.stars = 3;
  state.score = 1450;
  state.mode = state.levelIndex === LEVELS.length - 1 ? "victory" : "clear";
}
state.messageUntil = state.clock + 30;
canvas.focus();
requestAnimationFrame(frame);
