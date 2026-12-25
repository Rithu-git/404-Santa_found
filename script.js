// 404: SANTA FOUND - every pixel drawn by code (HTML5 Canvas, no images)
const W = 900, H = 900, TAU = Math.PI * 2, INK = '#3a1a14';
const cv = document.body.appendChild(document.createElement('canvas'));
document.body.style.cssText = 'margin:0;background:#0b1633;display:grid;place-items:center;min-height:100vh';
cv.style.cssText = 'display:block;width:100vw;height:100dvh;cursor:pointer;touch-action:none';
document.body.style.overflow = 'hidden';
const S = Math.min(devicePixelRatio || 1, 2);
let c = cv.getContext('2d'), k = 1, ox = 0, oy = 0;

// ---------- helpers ----------
let seed = 7;
const rnd = (a = 1, b = 0) => b + (seed = seed * 16807 % 2147483647) / 2147483647 * (a - b);
function paint(fill, line, lw = 3) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
function P(d, fill, line, lw) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (line) { c.strokeStyle = line; c.lineWidth = lw || 3; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
}
function E(x, y, rx, ry, fill, line, lw, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); paint(fill, line, lw);
}
function R(x, y, w, h, r, fill, line, lw) {
  c.beginPath(); c.roundRect(x, y, w, h, r); paint(fill, line, lw);
}
function grad(x1, y1, x2, y2, ...cols) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k));
  return g;
}
function glow(x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'transparent');
  E(x, y, r, r, g);
}
// Fluffy fur along a line of points
function fur(pts, r) {
  const puffs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = pts[i], [d, e] = pts[i + 1], n = Math.ceil(Math.hypot(d - a, e - b) / (r * .6));
    for (let j = 0; j <= n; j++) puffs.push([a + (d - a) * j / n, b + (e - b) * j / n, r * (j % 2 ? 1 : .86)]);
  }
  puffs.forEach(([x, y, s]) => E(x, y, s + 2.5, s + 2.5, '#7d7f9c'));
  puffs.forEach(([x, y, s]) => E(x, y, s, s, '#fff'));
  puffs.forEach(([x, y, s]) => E(x + 2, y + s * .35, s * .5, s * .3, '#e3e6f4'));
}
function gift(x, y, w, h, box, rib) {
  R(x, y, w, h, 5, box, INK);
  R(x - 4, y - 4, w + 8, h * .22, 4, box, INK);
  R(x + w * .42, y - 4, w * .16, h + 4, 1, rib);
  for (const s of [-1, 1]) E(x + w / 2 + s * w * .17, y - 12, w * .18, 8, rib, INK, 2, s * .45);
  E(x + w / 2, y - 7, 6, 6, rib, INK, 2);
}

// ---------- background (painted once) ----------
const lights = [], stars = [];
function tree(x, y, h, lit) {
  R(x - 8, y - 14, 16, 20, 2, '#5a3424');
  for (let i = 0; i < 4; i++) {
    const top = y - h + i * h * .2, w = h * (.14 + i * .07), bot = top + h * .38;
    P(`M${x} ${top}L${x + w} ${bot}Q${x} ${bot - 16} ${x - w} ${bot}Z`, grad(x - w, 0, x + w, 0, '#2f7a4f', '#123f36'), '#0c2a28');
    P(`M${x} ${top}L${x + w * .45} ${top + h * .17}Q${x} ${top + h * .11} ${x - w * .5} ${top + h * .19}Z`, '#eef4ff');
    if (lit) for (let j = 0; j < 5; j++) lights.push([x + rnd(w * .7, -w * .7), bot - rnd(30, 10), 3.5]);
  }
  if (lit) { glow(x, y - h, 30, '#ffd84a99'); star(x, y - h, 14); }
}
function star(x, y, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) c.lineTo(x + Math.sin(i * TAU / 10) * r * (i % 2 ? .45 : 1), y - Math.cos(i * TAU / 10) * r * (i % 2 ? .45 : 1));
  c.closePath(); paint('#ffd84a', '#a86a10', 2);
}
function house(x, y, w, h) {
  R(x, y, w, h, 3, grad(x, 0, x + w, 0, '#9a5f3c', '#6b3c2a'), INK);
  for (let i = y + 18; i < y + h; i += 18) P(`M${x} ${i}H${x + w}`, null, '#53291c', 2);
  R(x + w * .7, y - 90, 28, 60, 2, '#7a3b30', INK);
  P(`M${x - 22} ${y + 8}L${x + w / 2} ${y - 95}L${x + w + 22} ${y + 8}Z`, '#5b3040', INK);
  P(`M${x - 30} ${y + 8}L${x + w / 2} ${y - 108}L${x + w + 30} ${y + 8}Q${x + w + 10} ${y + 20} ${x + w - 8} ${y - 6}L${x + w / 2} ${y - 80}L${x + 8} ${y - 6}Q${x - 10} ${y + 20} ${x - 30} ${y + 8}Z`, '#f2f6ff', '#8b9cc4');
  for (const wx of [x + w * .12, x + w * .6]) {
    glow(wx + 22, y + 48, 55, '#ffb33a66');
    R(wx, y + 25, 44, 46, 4, grad(0, y + 25, 0, y + 71, '#fff3a0', '#ffa928'), INK, 4);
    P(`M${wx + 22} ${y + 25}v46M${wx} ${y + 48}h44`, null, INK, 3);
    R(wx - 5, y + 70, 54, 9, 4, '#fff');
  }
  R(x + w * .38, y + h - 70, 42, 70, 18, '#4d2619', INK);
  E(x + w * .38 + 21, y + h - 42, 14, 14, null, '#2f7a4f', 8);
  E(x + w * .38 + 21, y + h - 29, 6, 4, '#d5202c');
  // garland with bulbs
  P(`M${x} ${y + 10}Q${x + w / 4} ${y + 34} ${x + w / 2} ${y + 10}T${x + w} ${y + 10}`, null, '#1f5c3d', 9);
  for (let i = 0; i <= 8; i++) lights.push([x + w * i / 8, y + 10 + Math.abs(Math.sin(i * Math.PI / 4)) * 13, 4]);
}
function background() {
  R(-ox, -oy, W + 2 * ox, H + 2 * oy, 0, grad(0, 0, 0, 600, '#0b1440', '#203a78', '#6b83bd'));
  for (let i = 0; i < 90 + ox / 3; i++) stars.push([rnd(W + ox, -ox), rnd(330, -oy), rnd(2.2, .6)]);
  glow(305, 80, 90, '#ffefb066');
  P('M305 40C355 50 355 122 295 125C325 100 330 70 305 40Z', '#ffeea6');
  P(`M${-ox} 450H0Q200 330 430 430T900 390H${W + ox}V${H + oy}H${-ox}Z`, '#465b96');
  for (let x = -ox; x < W + ox; x += 55) tree(x + rnd(20), 500 + rnd(30), rnd(170, 90));
  house(20, 330, 190, 190); house(650, 300, 215, 210); house(205, 400, 110, 100);
  for (let x = 290; x < ox + 90; x += 270) { house(-x, 350, 170, 160); house(730 + x, 340, 180, 170); }
  P(`M${-ox} 520H0Q220 470 450 520T900 500H${W + ox}V${H + oy}H${-ox}Z`, grad(0, 480, 0, 900, '#f7faff', '#b9c8ea'));
  P('M390 515Q520 600 300 700Q120 800 80 900H740Q830 760 600 660Q440 590 440 515Z', '#a8a7bd');
  for (let y = 530; y < 900; y += 14 + (y - 500) / 16) for (let x = 80; x < 780; x += 24 + (y - 500) / 8) {
    const px = x + rnd(14), r = 6 + (y - 500) / 22;
    if (c.isPointInPath(new Path2D('M390 515Q520 600 300 700Q120 800 80 900H740Q830 760 600 660Q440 590 440 515Z'), (px + ox) * k * S, (y + oy) * k * S))
      E(px, y, r * 1.3, r * .65, ['#8d869c', '#9c93a6', '#7f7b96'][rnd(3) | 0], '#e8edfb', 3);
  }
  for (let i = 0; i < 9; i++) E(880 - i * 34, 890 - i * 20 + (i % 2) * 18, 17 - i, 9 - i * .5, '#8fa0cc', null, 0, -.5);
  tree(75, 720, 280, true); tree(850, 660, 190, true);
  gift(25, 710, 55, 48, '#d5202c', '#ffd84a'); gift(90, 735, 45, 38, '#2e9e62', '#fff');
  gift(800, 665, 45, 40, '#7b4bc4', '#ffd84a');
}
const bg = document.createElement('canvas');
function resize() {
  k = Math.min(innerWidth, innerHeight) / W;
  ox = (innerWidth / k - W) / 2; oy = (innerHeight / k - H) / 2;
  cv.width = bg.width = innerWidth * S; cv.height = bg.height = innerHeight * S;
  const main = c;
  c = bg.getContext('2d'); c.setTransform(k * S, 0, 0, k * S, ox * k * S, oy * k * S);
  seed = 7; lights.length = stars.length = 0; background();
  c = main; c.setTransform(k * S, 0, 0, k * S, ox * k * S, oy * k * S);
}
addEventListener('resize', resize);

// ---------- Santa ----------
const red = () => grad(300, 0, 600, 0, '#f4423a', '#d51f27', '#8f0f1d');
function glove(x, y, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  E(8, -22, 13, 22, '#f4f5fb', INK, 3, .6);
  R(-30, -24, 58, 48, 22, '#fff', INK);
  P('M-28 -6Q-8 -2 6 -8M-28 9Q-8 12 8 7', null, '#9a9cb8', 2.5);
  c.restore();
}
function boot(x, y, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  P('M-32 -65H34L36 -12Q40 0 22 8H-58Q-76 4 -70 -14Q-62 -30 -30 -30Z', grad(0, -60, 0, 8, '#44444f', '#0c0c12'), '#000');
  R(-70, 2, 108, 12, 6, '#24242c', '#000');
  P('M-58 -15Q-48 -24 -30 -23', null, '#ffffff88', 5);
  R(-12, -40, 30, 20, 3, null, '#f4bd35', 5);
  fur([[-30, -66], [32, -66]], 15);
  c.restore();
}
function sack(t) {
  c.save(); c.translate(600, 450); c.rotate(Math.sin(t * 1.6) * .02);
  gift(-55, -185, 60, 80, '#2e9e62', '#e8323a'); gift(5, -205, 70, 100, '#2b6fd0', '#ffd84a');
  gift(65, -160, 55, 70, '#e8323a', '#fff'); gift(-10, -140, 50, 50, '#f08a24', '#7b4bc4');
  // teddy peeking out
  for (const x of [92, 130]) E(x, -112, 12, 12, '#b9733c', INK);
  E(111, -90, 28, 26, '#c8844a', INK); E(111, -80, 13, 10, '#f1cf9f');
  for (const x of [101, 121]) E(x, -94, 3.5, 4.5, INK);
  E(111, -83, 4, 3, INK);
  P('M-60 -100Q30 -55 135 -90C200 0 195 150 100 185Q10 215 -75 170C-140 110 -120 -30 -60 -100Z', grad(-100, -80, 150, 180, '#c99a58', '#93662f', '#573819'), INK, 4);
  P('M-60 -100Q30 -55 135 -90', null, '#e0b36e', 18);
  P('M110 -40Q140 50 100 130M20 -55Q50 20 30 70M-20 160Q40 185 100 165', null, '#6a451f', 4);
  R(80, 70, 45, 40, 4, '#a87a40', '#53351a');
  c.restore();
}
function head(t) {
  c.save(); c.translate(430, 320); c.rotate(-.035 + Math.sin(t * 1.1) * .015); c.translate(-430, -320);
  // hair
  fur([[358, 240], [340, 295], [350, 340]], 23); fur([[502, 240], [520, 295], [510, 340]], 23);
  E(430, 270, 76, 76, '#ffd0ae', INK);
  for (const x of [355, 505]) E(x, 280, 13, 19, '#f7b99a', INK);
  // beard
  const beard = 'M355 290Q325 330 344 365Q322 395 358 415Q356 450 392 448Q408 488 440 466Q478 482 484 444Q522 440 508 405Q540 378 514 348Q532 315 505 290Q470 340 430 325Q390 340 355 290Z';
  P(beard, grad(0, 310, 0, 480, '#fff', '#cfd4ea'), '#767894', 3.5);
  P('M365 360q5 40 33 52M400 380q0 45 35 65M465 375q8 30-15 58M498 355q5 30-23 48', null, '#b4b9d6', 3);
  // mouth
  P('M402 335Q430 388 460 335Z', '#6d1820', INK);
  E(431, 355, 15, 8, '#e8606c');
  // moustache
  for (const s of [-1, 1]) {
    c.save(); c.translate(430, 0); c.scale(s, 1); c.translate(-430, 0);
    P('M430 316Q460 295 484 322Q500 342 525 328Q515 368 476 358Q447 350 430 332Z', '#fff', '#767894');
    c.restore();
  }
  for (const x of [382, 478]) glow(x, 300, 32, '#f0505099');
  E(430, 303, 25, 21, '#f58f82', '#a84038'); E(422, 295, 8, 5, '#ffffffaa');
  // eyes (blink every few seconds)
  const blink = t % 4 < .14;
  for (const x of [398, 462]) {
    if (blink) P(`M${x - 11} 268q11 9 22 0`, null, INK, 4);
    else {
      E(x, 267, 10, 12, '#fff', INK, 2); const dx = Math.max(-3, Math.min(3, (mouse.x - pos - x) / 70)), dy = Math.max(-3, Math.min(3, (mouse.y - 268) / 70));
      E(x + dx, 268 + dy, 7, 8, '#2479c4'); E(x + dx, 268 + dy, 3.5, 4.5, '#10131f'); E(x + dx + 3, 265 + dy, 2.5, 2.5, '#fff');
    }
    E(x, 270, 26, 23, '#bfe4ff22', '#b8862b', 3.5);
  }
  P('M424 268q6-7 12 0M372 267L355 272M488 267L505 272', null, '#b8862b', 3.5);
  P('M376 245Q392 225 420 239Q400 240 376 245ZM484 245Q468 225 440 239Q460 240 484 245Z', '#fff', '#767894', 2.5);
  // hat with swinging tail
  const sw = Math.sin(t * 2) * 7;
  P(`M352 228C350 130 450 105 515 145C555 165 ${572 + sw} 210 ${560 + sw} 270L${532 + sw} 268Q530 205 500 195L505 228Z`, red(), INK, 4);
  P('M390 170Q430 140 490 160M505 180Q535 190 545 225', null, '#8f0f1d', 4);
  fur([[355, 226], [390, 210], [430, 205], [475, 210], [506, 227]], 19);
  fur([[546 + sw, 278], [548 + sw, 285]], 25);
  c.restore();
}
function santa(t, hop) {
  const b = Math.sin(t * 2.2) * 3;
  E(440, 828, 200, 25, '#2b3a6b44');
  sack(t);
  // relaxed legs: weight on one, the other stepping out
  P('M370 650L332 758L386 764L440 680L480 754L531 752L510 650Z', '#b3141f', INK, 4);
  boot(356, 820 - walk * Math.max(0, Math.sin(t * 9)) * 12, .08);
  boot(505, 814 - walk * Math.max(0, -Math.sin(t * 9)) * 12, -.03);
  c.save(); c.translate(0, b);
  P('M365 385Q430 355 505 385Q560 450 552 570L570 685Q440 725 295 685L318 560Q302 450 365 385Z', red(), INK, 4);
  P('M335 470Q325 520 345 545M525 480Q535 520 515 545M345 640l-10 40M520 635l14 40', null, '#8f0f1d', 4);
  fur([[298, 682], [360, 700], [435, 708], [505, 700], [568, 680]], 21);
  fur([[432, 420], [435, 560], [438, 690]], 18);
  P('M313 560Q435 600 552 558L556 605Q435 648 311 606Z', grad(0, 560, 0, 640, '#3b3b45', '#09090e'), '#000');
  R(398, 567, 72, 60, 8, grad(398, 567, 470, 627, '#fff0a0', '#e9a91e', '#9c6510'), INK);
  R(414, 581, 40, 32, 4, '#17171d', INK, 2);
  P('M434 597h32', null, '#f4bd35', 6);
  // arm holding the sack rope
  P('M505 420Q560 440 535 480M520 452Q580 390 590 360', null, '#5d3d17', 16);
  P('M505 420Q560 440 535 480M520 452Q580 390 590 360', null, '#d8ad68', 9);
  P('M470 388Q545 392 578 452Q604 508 545 517L522 510L516 466Q545 480 534 456L480 440Z', red());
  P('M482 390Q548 398 578 452Q604 508 545 517L522 510M516 466Q545 480 534 456', null, INK, 4);
  fur([[521, 469], [528, 508]], 13);
  c.save(); c.translate(512, 488); c.scale(.72, .72); glove(-4, -3, -.3); c.restore();
  // gift-side sleeve: its root sits under the beard so it joins the shoulder
  P('M388 388Q332 394 302 436Q276 478 234 488L249 529Q308 548 340 480L392 455Z', red());
  P('M380 388Q330 396 302 436Q276 478 234 488M249 529Q308 548 340 480', null, INK, 4);
  P('M300 478Q312 494 330 490', null, '#8f0f1d', 4);
  head(t);
  // relaxed arm offering a gift
  fur([[236, 490], [249, 527]], 13);
  c.save(); c.translate(182, 455 - hop); c.rotate(-.06 + hop * .004);
  gift(-48, -55, 96, 85, '#1f9d73', '#ffcf3d');
  for (const [x, y] of [[-30, -10], [27, 6], [-27, 17], [30, -22]]) star(x, y, 6);
  c.restore();
  c.save(); c.translate(236, 497); c.scale(.65, .65); c.translate(-236, -505);
  // open palm under the box, fingertips curling up, thumb in front
  P('M234 492Q232 466 214 456Q200 451 199 463Q200 472 208 478Q212 482 212 488L162 488Q146 486 142 474Q138 461 128 466Q117 477 124 496Q134 517 166 521Q200 528 234 522Z', '#fff', INK, 3.5);
  P('M128 488Q140 496 158 496M132 503Q146 510 164 508', null, '#9a9cb8', 2.5);
  c.restore();
  c.restore();
}

// ---------- animation ----------
const flakes = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(4.5, 1), v: rnd(60, 20), p: rnd(TAU) }));
let clicked = -9, mouse = { x: 430, y: 270 }, pos = 0, walk = 0, last = 0, drops = [], sparks = [];
const now = () => performance.now() / 1000;
const at = e => ({ x: e.clientX / k - ox, y: e.clientY / k - oy });
cv.onpointermove = e => mouse = at(e);
cv.onpointerdown = e => {
  const { x, y } = mouse = at(e), col = ['#e8323a', '#2b6fd0', '#2e9e62', '#f08a24', '#7b4bc4'][Math.random() * 5 | 0];
  if (x - pos > 130 && x - pos < 600 && y > 120 && y < 840) clicked = now();           // Santa: ho ho ho
  else if (y < 420) for (let i = 0; i < 40; i++)                            // sky: firework
    sparks.push({ x, y, a: i * TAU / 40, v: 60 + Math.random() * 110, t: now(), col: i % 2 ? col : '#ffd84a' });
  else drops.push({ x, end: Math.max(y, 700), t: now(), col });             // snow: drop a gift
  drops = drops.slice(-15);
};
function effects(t) {
  drops.forEach(d => gift(d.x - 25, Math.min(d.end, -oy + 700 * (t - d.t) ** 2) - 40, 50, 42, d.col, '#ffd84a'));
  sparks = sparks.filter(p => t - p.t < 1.4);
  sparks.forEach(p => {
    const a = t - p.t;
    c.globalAlpha = 1 - a / 1.4;
    E(p.x + Math.cos(p.a) * p.v * a, p.y + Math.sin(p.a) * p.v * a + 50 * a * a, 4, 4, p.col);
  });
  c.globalAlpha = 1;
}
function frame(ms) {
  const t = ms / 1000, since = t - clicked;
  c.drawImage(bg, -ox, -oy, W + 2 * ox, H + 2 * oy);
  stars.forEach(([x, y, r], i) => { c.globalAlpha = .55 + .45 * Math.sin(t * 2 + i); E(x, y, r, r, '#fff'); });
  c.globalAlpha = 1;
  lights.forEach(([x, y, r], i) => {
    const col = ['#ff4d4d', '#ffd84a', '#55d6ff', '#6dff8b'][(i + (t * 1.5 | 0)) % 4];
    glow(x, y, r * 3.5, col + '66'); E(x, y, r, r, col);
  });
  // Santa strolls toward the cursor, leaning and stepping as he goes
  const dt = Math.min(.05, t - last), lim = ox + 80;
  last = t;
  const gap = Math.max(-lim, Math.min(lim, mouse.x - 430)) - pos;
  pos += gap * dt * 1.8;
  walk = Math.min(1, Math.abs(gap) / 40);
  c.save();
  c.translate(pos + 440, 828 - walk * Math.abs(Math.sin(t * 9)) * 7);
  c.rotate(Math.max(-.06, Math.min(.06, gap / 2500)));
  c.translate(-440, -828);
  santa(t, since < .8 ? Math.sin(since / .8 * Math.PI) * 65 : 0);
  c.restore();
  effects(t);
  flakes.forEach(f => E(f.x * (W + 2 * ox) - ox + Math.sin(t + f.p) * 18, (f.y * (H + 2 * oy) + t * f.v) % (H + 2 * oy) - oy, f.r, f.r, '#ffffffcc'));
  // title
  c.textAlign = 'right'; c.font = 'bold 44px Georgia, serif';
  c.lineWidth = 8; c.strokeStyle = '#7d0f1d'; c.strokeText('404: Santa Found', W + ox - 20, 60 - oy);
  c.fillStyle = '#fff'; c.fillText('404: Santa Found', W + ox - 20, 60 - oy);
  c.textAlign = 'center';
  if (since < 2) {
    R(540, 105, 220, 65, 30, '#fff', INK);
    c.fillStyle = '#c91c26'; c.font = 'bold 30px Georgia, serif'; c.fillText('Ho ho ho!', 650, 148);
  }
  c.font = '20px Georgia, serif'; c.fillStyle = '#1b2a5c';
  c.fillText('Move to lead Santa. Tap him, the sky or the snow!', 450, 885);
  requestAnimationFrame(frame);
}
resize();
requestAnimationFrame(frame);

// ---------- music: "Jingle Bells" synthesised in code ----------
let audio, muted = false;
// [semitones above middle C, beats]
const tune = [[4,1],[4,1],[4,2],[4,1],[4,1],[4,2],[4,1],[7,1],[0,1.5],[2,.5],[4,4],
  [5,1],[5,1],[5,1.5],[5,.5],[5,1],[4,1],[4,1],[4,.5],[4,.5],[4,1],[2,1],[2,1],[4,1],[2,2],[7,2]];
function playSong() {
  let when = audio.currentTime + .1;
  for (const [n, beats] of tune) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle';
    o.frequency.value = 523.25 * 2 ** (n / 12);
    g.gain.setValueAtTime(.15, when);
    g.gain.exponentialRampToValueAtTime(.001, when + beats * .28);
    o.connect(g).connect(audio.destination);
    o.start(when); o.stop(when + beats * .28);
    when += beats * .28;
  }
  setTimeout(playSong, (when - audio.currentTime + .6) * 1000);
}
// browsers only allow sound after a tap or click
addEventListener('pointerup', () => {
  if (!audio) { audio = new AudioContext(); playSong(); }
});
// press M to mute or unmute
addEventListener('keydown', e => {
  if (audio && e.key.toLowerCase() === 'm') (muted = !muted) ? audio.suspend() : audio.resume();
});
