// Pictures for the tale shelf, the book and the world map: staged scenes rendered by the game itself (public/assets/covers/<key>.webp).
// Usage: npm run build && serve dist, then  URL=http://127.0.0.1:8790/ PW_REQUIRE=<module exporting launch/open> node tools/make-covers.mjs [keys…]
import { execFileSync } from "child_process"; import { mkdirSync, unlinkSync } from "fs";
const { launch, open } = await import(process.env.PW_REQUIRE), U = process.env.URL, out = new URL("../public/assets/covers/", import.meta.url).pathname; mkdirSync(out, { recursive: true });
// cam/look: x, z, height above the ground · npc: key → [x, z, yaw, pose] · day: sun warmth
const C = {
  oasis: { r: "", cam: [28.6, 20.2, 1.7], look: [23, 13, 1.9], fov: 50 },
  sultan: { r: "nile", cam: [2.4, -7.6, 1.6], look: [0, 6, 2.6], npc: { prince: [1.1, -3.6, 2.9], hattab: [-0.5, -3.3, 2.6], wazir: [9, 30, 0], man10: [-9, -2, 1], man21: [-10, -1, 1] } },
  king: { r: "king", cam: [-6.4, 26.4, 1.5], look: [-1.0, 32, 1.7], npc: { king: [-2.6, 29.9, 3.7], trick: [-4.1, 30.6, 2.7] } },
  orphan: { r: "yatim", cam: [1.6, 9.6, 1.35], look: [3, 0, 1.6], npc: { kid0: [1.9, 5.8, 0.1], kid0b: [3.0, 5.4, -0.2] } },
  doves: { r: "doves", cam: [19.6, 4.4, 2.0], look: [25.4, -3.4, 1.2], npc: { maryamiya: [21.2, 1.2, -0.45] } },
  bunni: { r: "bunni", cam: [-34.6, -24.6, 1.5], look: [-39.5, -33.5, 1.5], npc: { bunni: [-36.6, -27.6, 0.5] } },
  tamar: { r: "tamar", cam: [3.6, 13.6, 1.5], look: [0, 4, 1.9], npc: { sister: [1.9, 9.6, 0.4] } },
  fatna: { r: "wild", cam: [-10.0, 13.4, 1.6], look: [-11, 2, 2.9], fov: 52, npc: { fatna: [-10.4, 8.6, 0.1], friend1: [-11.8, 7.7, 0.35], friend2: [-9.1, 7.6, -0.3] } },
  dahab: { r: "dahab", cam: [-3.4, 34.6, 1.4], look: [3, 24, 1.2], npc: { dahab: [-1.6, 31.4, -0.5] } },
};
const b = await launch(), want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(C), q = [...want];
const work = async () => { for (let k; (k = q.shift());) {
  const c = C[k], p = await open(b, U + "?q=high" + (c.r ? "&r=" + c.r : ""), { w: 512, h: 640, dsf: 1.25, mobile: false }); await p.waitForSelector("body[data-ready='1']", { timeout: 200000 }); await p.addStyleTag({ content: "#start,#hud,#fade{display:none!important}" });
  await p.evaluate(c => {
    const g = __game, cam = g.cam, W = g.W, u = cam.updateMatrixWorld.bind(cam); let busy = false;
    const hide = o => o.traverse(q => { if (q.isSprite && q.material.depthTest === false) q.visible = false; });
    cam.updateMatrixWorld = f => { if (!busy) { busy = true; const [x, z, h] = c.cam, [a, b2, h2] = c.look; cam.fov = c.fov || 46; cam.position.set(x, W.groundAt(x, z) + h, z); cam.lookAt(a, W.groundAt(a, b2) + h2, b2); cam.updateProjectionMatrix(); busy = false; } u(f); };
    // a soft reflector beside the camera, so faces against the sun can be read
    const sc = g.scene; let L = null; sc.traverse(o => { if (!L && o.isPointLight) L = o; }); if (L) { const f = new L.constructor(0xfff0dc, c.fill ?? 9, 9, 1.4); f.position.set(c.cam[0], W.groundAt(c.cam[0], c.cam[1]) + c.cam[2] + 0.7, c.cam[1]); sc.add(f); }
    const tick = g.tale?.tick; const stage = () => { for (const [key, n] of Object.entries(g.tale?.npcs || {})) { const s = c.npc?.[key]; if (s) { n.hidden = false; n.x = s[0]; n.z = s[1]; n.yaw = s[2]; n.av.root.visible = true; n.av.root.position.set(s[0], W.groundAt(s[0], s[1]), s[1]); n.av.root.rotation.y = s[2]; } else if (!c.keep && Math.hypot(n.x - c.cam[0], n.z - c.cam[1]) < 5) n.av.root.visible = false; if (n.av.label) n.av.label.visible = false; hide(n.av.root); } };
    if (tick) g.tale.tick = (dt, P) => { tick.call(g.tale, dt, P); stage(); };
  }, c);
  await p.waitForTimeout(5000); await p.evaluate(() => { window.requestAnimationFrame = () => 0; }); await p.waitForTimeout(400); const png = out + k + ".png"; await p.screenshot({ path: png, timeout: 120000 }); await p.close();
  execFileSync("python3", ["-c", "import sys;from PIL import Image,ImageEnhance as E;i=Image.open(sys.argv[1]).convert('RGB');i=E.Color(E.Contrast(i).enhance(1.05)).enhance(1.12);i.resize((640,800),Image.LANCZOS).save(sys.argv[1][:-4]+'.webp',quality=80,method=6)", png]); unlinkSync(png); console.log(k);
} };
await Promise.all([work(), work()]); await b.close();
