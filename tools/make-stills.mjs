// Pictures from the game for encyclopedia pages that have no free photograph: public/assets/book/g-<id>.webp (800×600).
// Usage: URL=<served dist> PW_REQUIRE=<module exporting launch/open> node tools/make-stills.mjs [region…]; then run tools/build-book.py again.
import { execFileSync } from "child_process"; import { mkdirSync, unlinkSync } from "fs";
const { launch, open } = await import(process.env.PW_REQUIRE), U = process.env.URL, out = new URL("../public/assets/book/", import.meta.url).pathname; mkdirSync(out, { recursive: true });
// region → [id, distance, camera angle from the object, camera height, look height, tool held by the player]; the object is where the glass finds it
const J = {
  oasis: [["qutiya", 8, 0.6, 2, 1.8], ["kanoon", 3, 0.7, 1.4, 0.5], ["palm", 9, 0.4, 1.7, 3.4], ["camel", 5, 0.8, 1.7, 1.4], ["torya", 3, 0.8, 1.5, 0.4], ["tambour", 0, 0, 0, 0, 1], ["daluka", 0, 0, 0, 0, 1], ["girba", 0, 0, 0, 0, 1], ["lantern", 0, 0, 0, 0, 1]],
  nile: [["jalous", 9, 0.5, 1.9, 1.7], ["zeer", 3, 0.5, 1.4, 0.8], ["angareb", 3.4, 0.6, 1.5, 0.4], ["sagia", 8, 0.8, 2.2, 1.4], ["nile", 9, 0.2, 2.6, 1], ["hashab", 9, 0.6, 1.8, 2.6]],
  doves: [["dovecote", 9, 0.6, 2, 2.6]], wild: [["tabaldi", 14, 0.4, 2, 3.8]], tamar: [["ardeb", 11, 0.4, 1.9, 3]],
};
const b = await launch(), q = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(J);
for (const r of q) {
  const p = await open(b, U + "?q=high" + (r === "oasis" ? "" : "&r=" + r), { w: 640, h: 480, dsf: 1.25, mobile: false }); await p.waitForSelector("body[data-ready='1']", { timeout: 200000 });
  if (r === "oasis") { await p.evaluate(() => { document.querySelector("#paths button").click(); document.querySelector("#solo").click(); }); await p.waitForFunction(() => window.__game?.player, null, { timeout: 100000 }); await p.waitForTimeout(3000); }
  await p.addStyleTag({ content: "#start,#hud,#fade,#dlg,#playBox,#bag,#map{display:none!important}" });
  await p.evaluate(() => { const g = __game, cam = g.cam, W = g.W, u = cam.updateMatrixWorld.bind(cam); let busy = false; window.__shot = null; g.scene.traverse(o => { if (o.isSprite && o.material.depthTest === false) o.visible = false; });
    cam.updateMatrixWorld = f => { const c = window.__shot; if (!busy && c) { busy = true; cam.fov = 44; cam.position.set(...c.from); cam.lookAt(...c.look); cam.updateProjectionMatrix(); busy = false; } u(f); }; });
  for (const [id, d, a, h, l, tool] of J[r]) {
    const ok = await p.evaluate(([id, d, a, h, l, tool]) => { const g = __game, W = g.W;
      if (tool) { g.tp(16, 16); g.bag.pick(id); const P = g.player; window.__still = setInterval(() => { P.yaw = 0.3; const y = W.groundAt(P.x, P.z); window.__shot = { from: [P.x + 0.9, y + 1.35, P.z + 1.9], look: [P.x, y + 0.98, P.z] }; }, 30); return true; }
      clearInterval(window.__still); const s = g.spots.find(s => s.id === id); if (!s) return false; g.player && g.tp(s.pos.x - 30, s.pos.z); const x = s.pos.x + Math.sin(a) * d, z = s.pos.z + Math.cos(a) * d, y = W.groundAt(s.pos.x, s.pos.z); window.__shot = { from: [x, Math.max(W.groundAt(x, z), y - 0.5) + h, z], look: [s.pos.x, y + l, s.pos.z] }; return true; }, [id, d, a, h, l, tool]);
    if (!ok) { console.log("no spot", r, id); continue; }
    await p.waitForTimeout(2500); const png = out + "g-" + id + ".png"; await p.screenshot({ path: png, timeout: 120000 }); execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[1][:-4]+'.webp',quality=78,method=6)", png]); unlinkSync(png); console.log(id);
  }
  await p.close();
}
await b.close();
