// Plays the fourth tale «محمد اليتيم» end to end: the uncle's five riyals, the three ransoms (once walking away first),
// the cap, the scolding, the snakes' den and the ring, the house, the robbers' trick, the ride on the fish, the mouse
// and the chief's open eye, and the house brought home.
import { createRequire } from "module";
const require = createRequire(process.env.PW_REQUIRE || "/home/user/ameer-gift/package.json");
const { chromium } = require("playwright");
const URL = process.env.URL || "http://127.0.0.1:8777/", out = process.env.OUT || ".";
const b = await chromium.launch({ executablePath: process.env.PW_CHROME, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), errs = [];
p.on("pageerror", e => errs.push("pageerror: " + e.message + (e.stack || "").split("\n")[1])); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
await p.goto(URL + "?q=" + (process.env.Q || "low")); await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.evaluate(() => localStorage.clear()); await p.click("#tabs [data-tab=players]"); await p.fill("#name", "محمد"); await p.click("#looks button[data-i='4']"); await p.click("#tabs [data-tab=home]"); await p.click("#paths button[data-path='tale:orphan']"); await p.click("#solo");
await p.waitForFunction(() => window.__game?.player && window.__game.G.dialog, null, { timeout: 120000 });
await Promise.all([p.waitForURL(/r=yatim/, { timeout: 30000 }), p.evaluate(() => __game.dlg())]);
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 }); await p.waitForFunction(() => window.__game?.player && __game.tale?.npcs?.chief, null, { timeout: 120000 }); ok(true, "arrived in the town");
const Y = await p.evaluate(() => __game.TALE_O.YAT), step = () => p.evaluate(() => __game.G.step);
const at = async (q, dx = 0, dz = 1.8) => { await p.evaluate(([x, z]) => __game.tp(x, z), [q[0] + dx, q[1] + dz]); await p.waitForTimeout(500); return p.evaluate(() => __game.near()); };
const act = () => p.evaluate(() => __game.act()), shot = async n => { await p.waitForTimeout(1600); await p.screenshot({ path: out + "/" + n + ".png" }); };
const look = (x, z, zoom = 1.3, side = 0.5) => p.evaluate(([x, z, zoom, side]) => { const P = __game.player; P.yaw = Math.atan2(x - P.x, z - P.z); P.camYaw = P.camYawT = P.yaw + Math.PI + side; P.zoom = P.zoomT = zoom; P.pitch = P.pitchT = 0.3; P.intro = 0; }, [x, z, zoom, side]);
const choose = async l => { const has = () => p.evaluate(l => [...document.querySelectorAll("#dlgChoices button")].some(b => b.textContent.startsWith(l)), l); for (let i = 0; i < 30 && !(await has()); i++) { await p.evaluate(() => { if (!document.querySelector("#dlgChoices button")) __game.next(); }); await p.waitForTimeout(150); } await p.evaluate(l => [...document.querySelectorAll("#dlgChoices button")].find(b => b.textContent.startsWith(l)).click(), l); await p.waitForTimeout(300); };
const finish = async () => { for (let i = 0; i < 25 && await p.evaluate(() => !!__game.G.dialog); i++) { await p.evaluate(() => __game.next()); await p.waitForTimeout(120); } await p.waitForTimeout(300); };
const expect = async (n, m) => ok((await step()) === n, m + " (step " + (await step()) + ")");
await at(Y.uncle); await act(); await shot("y-uncle"); await finish(); await expect(1, "five riyals in hand");
for (const [i, k] of [[2, "snake"], [3, "mouse"], [4, "fish"]]) { ok((await at(Y[k], 1.6, 1.6)) === "كلّم الأولاد", "the boys with the " + k); await look(...Y[k], 0.8); await shot("y-" + k); await act(); await choose(k === "mouse" ? "أمضي" : "هاكم"); await finish(); await expect(i, "ransomed the " + k); }
await at(Y.cap); await act(); await finish(); await expect(5, "a cap from the market");
await at(Y.uncle); await act(); await finish(); await expect(6, "the uncle's anger");
await at(Y.cry, -1.5, 1.5); await p.waitForTimeout(1500); await look(...Y.cry, 0.7); await shot("y-hiss"); await act(); await finish(); await expect(7, "follow the snake");
await at(Y.den, 0.4, -1.4); await p.waitForTimeout(1200); await act(); await choose("الذهب"); await p.waitForTimeout(400); await choose("الخاتم"); await shot("y-den"); await finish(); await expect(8, "the wishing ring");
await at(Y.home, 0, -5); await act(); await p.evaluate(() => __game.next()); await shot("y-house"); await finish(); await expect(9, "the house");
await at(Y.hunt, 1, 1); await act(); await finish(); await expect(10, "the house vanished"); ok(await p.evaluate(() => __game.tale.house === undefined || __game.tale.house.position.z < -60), "it stands across the river");
await at(Y.shore, 0, 0.5); await act(); await finish(); await p.waitForTimeout(3500); await shot("y-ride");
await p.waitForFunction(() => __game.G.step === 11 && __game.G.dialog, null, { timeout: 180000 }); ok(true, "crossed on the fish"); await finish();
await at(Y.chief, -2.5, 3.5); await look(...Y.chief, 1); await shot("y-chief");
await p.waitForFunction(() => __game.near()?.startsWith("انتظر"), null, { timeout: 60000 }); await act(); await expect(11, "caught by the open eye");
for (let i = 0; i < 3; i++) { await p.waitForFunction(() => __game.near()?.startsWith("أرسل"), null, { timeout: 60000 }); await act(); await p.waitForTimeout(1300); }
await finish(); await expect(12, "the mouse has the ring");
await at(Y.tree, 1.6, 1); await act(); for (let i = 0; i < 4; i++) { await p.evaluate(() => __game.next()); await p.waitForTimeout(200); } await shot("y-home"); await finish();
await p.waitForFunction(() => { const v = __game.G.step; return v === 13 || v === -1; }, null, { timeout: 20000 }).then(() => ok(true, "the tale is complete")).catch(async () => ok(false, "complete, step " + await step()));
ok(!errs.length, "no errors " + errs.slice(0, 4).join(" | ")); await b.close();
