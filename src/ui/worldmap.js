// The world of the tales as one illustrated chart: the Nile from south (bottom) to north, the desert, the savanna and the hills.
// Every place is a round picture; a gold ring means its tale has been finished.
const P = [
  // key, x, y, name
  ["oasis", 170, 470, "الواحة"], ["sultan", 640, 300, "مدينة السلطان"], ["king", 430, 165, "قصر الملك البخيل"], ["orphan", 395, 560, "سوق محمد اليتيم"], ["doves", 720, 545, "قرية الحمام"],
  ["bunni", 545, 730, "شاطئ أم توب بنّي"], ["tamar", 180, 745, "عرديب ساسو"], ["fatna", 770, 795, "خلاء السعلوة"], ["dahab", 165, 235, "بئر أم دهيبون"],
];
const pics = {};
// S is the width; the chart stretches to the height H of the canvas (tall on a phone held upright)
export function drawWorld(g, S, H, { here, done, titles, url, redraw }) {
  const k = S / 900, HH = H / k, ky = HH / 960, Y = y => y * ky; g.save(); g.scale(k, k);
  const bg = g.createLinearGradient(0, 0, 0, HH); bg.addColorStop(0, "#f1d6a0"); bg.addColorStop(0.55, "#e9c88c"); bg.addColorStop(1, "#c3be7d"); g.fillStyle = bg; g.fillRect(0, 0, 900, HH);
  // dunes in the north and west, grass in the south
  g.lineCap = "round"; for (let i = 0; i < 40; i++) { const x = (i * 137) % 860 + 20, y = Y(90 + (i * 89) % 480); g.strokeStyle = "rgba(168,83,47,.22)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 26, y); g.quadraticCurveTo(x, y - 16, x + 26, y); g.stroke(); }
  for (let i = 0; i < 80; i++) { const x = (i * 97) % 880 + 10, y = Y(620 + (i * 61) % 320); g.strokeStyle = "rgba(44,107,65,.4)"; g.lineWidth = 3; for (const d of [-7, 0, 7]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + d, y - 14); g.stroke(); } }
  // the Nile with its great bend, and green banks
  const nile = () => { g.save(); g.scale(1, ky); g.beginPath(); g.moveTo(610, 990); g.bezierCurveTo(690, 760, 560, 660, 620, 560); g.bezierCurveTo(690, 450, 800, 430, 740, 330); g.bezierCurveTo(690, 210, 540, 330, 470, 400); g.bezierCurveTo(390, 480, 260, 390, 290, 270); g.bezierCurveTo(320, 150, 480, 130, 500, -20); g.restore(); };
  for (const [w, c] of [[74, "rgba(44,127,75,.55)"], [46, "#2f8f9a"], [30, "#49aab3"]]) { g.lineWidth = w; g.strokeStyle = c; nile(); g.stroke(); } g.setLineDash([26, 34]); g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,.55)"; nile(); g.stroke(); g.setLineDash([]);
  // the black hill and pyramids of the north
  for (const [x, y, s] of [[840, 170, 1], [795, 185, 0.8], [750, 176, 0.6]]) { g.fillStyle = "#a8532f"; g.beginPath(); g.moveTo(x, y - 70 * s); g.lineTo(x + 34 * s, y); g.lineTo(x - 34 * s, y); g.fill(); g.fillStyle = "#6d3320"; g.beginPath(); g.moveTo(x, y - 70 * s); g.lineTo(x + 34 * s, y); g.lineTo(x + 8 * s, y); g.fill(); }
  // caravan paths from the oasis
  g.setLineDash([3, 15]); g.lineWidth = 6; g.strokeStyle = "rgba(90,45,22,.65)"; for (const p of P) if (p[0] !== "oasis") { g.beginPath(); g.moveTo(170, Y(470)); g.quadraticCurveTo((170 + p[1]) / 2 + 30, Y((470 + p[2]) / 2) - 40, p[1], Y(p[2])); g.stroke(); } g.setLineDash([]);
  for (const [key, x, y0, name] of P) {
    const y = Y(y0), R = ky > 1.25 ? 84 : 66, me = key === here, d = done(key), im = pics[key] || (pics[key] = Object.assign(new Image(), { onload: redraw, src: url("assets/covers/" + key + ".webp") }));
    g.fillStyle = "rgba(40,20,20,.28)"; g.beginPath(); g.arc(x + 3, y + 7, R + 6, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = "#a8532f"; g.fill(); g.clip(); if (im.complete && im.naturalWidth) { const q = im.naturalWidth; g.drawImage(im, 0, im.naturalHeight * 0.22, q, q, x - R, y - R, R * 2, R * 2); } g.restore();
    g.lineWidth = 9; g.strokeStyle = d ? "#ffc93f" : "#fffaf0"; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); if (me) { g.lineWidth = 6; g.strokeStyle = "#a02a73"; g.beginPath(); g.arc(x, y, R + 10, 0, 7); g.stroke(); }
    if (d) { g.fillStyle = "#ffc93f"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 10 : 23; g.lineTo(x + R * 0.76 + Math.cos(a) * r, y - R * 0.76 + Math.sin(a) * r); } g.closePath(); g.strokeStyle = "#5a2d16"; g.lineWidth = 3; g.fill(); g.stroke(); }
    g.font = "800 36px Baloo, sans-serif"; g.textAlign = "center"; g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#fffaf0"; g.fillStyle = "#4a1238"; g.strokeText(name, x, y + R + 42); g.fillText(name, x, y + R + 42);
    if (me) { g.font = "800 28px Baloo, sans-serif"; g.strokeStyle = "#a02a73"; g.fillStyle = "#fff"; g.strokeText("أنت هنا", x, y - R - 16); g.fillText("أنت هنا", x, y - R - 16); }
  }
  g.restore();
}
