// The traveller's bag: six tools that work in every region.
//   glass    finds the heritage things around (zeer, angareeb, palm…) and opens their page of the book
//   lantern  lights the way at night and in the cave
//   whistle  calls a donkey (or the nearest free animal) to ride
//   girba    a drink of water: walk faster for a while; refilled at any water
//   tambour  five strings to play; people nearby clap, tales' melodies to learn
//   daluka   the drum: tap the rhythm
import * as THREE from "three";
import DATA from "../book/heritage.json";

export const TOOLS = [
  ["glass", "عدسة التراث", "ابحث عن أشياء أهلنا واقرأ عنها"], ["lantern", "الفانوس", "ينير لك الطريق"], ["whistle", "الصفّارة", "نادِ حمارًا تركبه"],
  ["girba", "القربة", "اشرب وامشِ أسرع"], ["tambour", "الطمبور", "خمسة أوتار تعزفها"], ["daluka", "الدلوكة", "دُقّ الإيقاع"],
];
export const HOLD = { lantern: 1, tambour: 2, daluka: 3, girba: 4 };
const SONGS = [["يا حمام يا دمام", [3, 3, 4, 3, 2, 2, 1, 2]], ["عرديب ساسو", [0, 2, 3, 0, 2, 3, 4, 3]], ["لولي ويا لولي", [4, 3, 4, 3, 2, 1, 2, 0]]];
const NOTES = [220, 246.9, 293.7, 329.6, 370];
// heritage objects that stand somewhere in the nine places and can be found with the glass
const FIND = "qutiya jalous angareb hashab ardeb tabaldi dovecote zeer kanoon sagia nile palm camel torya hija".split(" ");
const $ = s => document.querySelector(s), entry = id => DATA.entries.find(e => e.id === id);

export function createBag(x) {
  // x: { scene, sfx, store, pid, toAr, url, toast, player(), me(), riding(), callMount(), water(), allowWhistle(), nearPeople(), openBook(id), push(), vibrate }
  const T = { sel: null, on: false, girba: x.store.get("girba-" + x.pid(), 3), boost: 0, spots: [], near: null }, btn = $("#toolBtn"), panel = $("#bag"), play = $("#playBox");
  const found = () => new Set(x.store.get("found-" + x.pid(), []));
  const light = new THREE.PointLight(0xffb45e, 0, 13, 1.6); x.scene.add(light);
  const spark = sparkle(); x.scene.add(spark);
  T.held = () => (T.on && T.sel && HOLD[T.sel]) || 0;
  T.setSpots = list => { T.spots = list.filter(s => entry(s.id)); };

  function icon() {
    const t = T.sel; btn.classList.toggle("on", T.on); $("#toolIco").setAttribute("href", "#i-" + (t || "bag")); btn.setAttribute("aria-label", t ? TOOLS.find(q => q[0] === t)[1] : "الحقيبة");
    $("#toolNum").textContent = t === "girba" ? x.toAr(T.girba) + "/" + x.toAr(3) : t ? "" : "الحقيبة";
  }
  function open() {
    const n = found(); panel.innerHTML = `<h2>الحقيبة</h2><div class="bagGrid">${TOOLS.map(([k, t, d]) => `<button data-t="${k}" aria-pressed="${k === T.sel}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${k}"/></svg><b>${t}</b><small>${d}</small></button>`).join("")}</div><p>وجدت ${x.toAr(n.size)} من ${x.toAr(FIND.filter(entry).length)} شيئًا من تراثنا</p><button class="btn" data-t="">أغلق</button>`;
    panel.classList.remove("hidden"); x.sfx.cloth();
  }
  panel.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) { if (e.target === panel) panel.classList.add("hidden"); return; } panel.classList.add("hidden"); if (b.dataset.t) pick(b.dataset.t); });
  T.pick = pick; T.use = use; T.isOpen = () => !panel.classList.contains("hidden") || !play.classList.contains("hidden");
  function pick(k) { stop(); T.sel = k; icon(); use(); }
  function stop() { if (T.on) { T.on = false; light.intensity = 0; } play.classList.add("hidden"); spark.visible = false; T.near = null; icon(); x.push(); }
  T.stop = stop;
  function use() {
    const t = T.sel; if (!t) return open();
    if (t === "lantern" || t === "glass") { if (T.on) return stop(); T.on = true; x.sfx[t === "lantern" ? "crackle" : "ui"](); if (t === "glass") x.toast(T.spots.length ? "امشِ وابحث عن الشيء اللامع" : "لا شيء هنا للعدسة"); icon(); x.push(); }
    else if (t === "whistle") {
      x.sfx.whistle(1); x.me().emote?.("wave");
      if (x.riding()) return x.toast("أنت على ظهره الآن"); if (!x.allowWhistle()) return x.toast("لا يستطيع الحمار أن يصل إلى هنا");
      x.callMount(); x.toast("انتظر، الحمار قادم");
    } else if (t === "girba") {
      if (x.water() && T.girba < 3) { T.girba = 3; x.sfx.water(); x.toast("امتلأت القربة"); }
      else if (T.boost > 0) return x.toast("ارتويت، امشِ الآن"); else if (!T.girba) return x.toast("القربة فارغة. املأها عند الماء");
      else { T.girba--; T.boost = 25; T.on = true; setTimeout(() => { if (T.sel === "girba") stop(); }, 1600); x.sfx.water(); x.toast("ماء بارد! خطواتك أسرع"); }
      x.store.set("girba-" + x.pid(), T.girba); icon(); x.push();
    } else { if (T.on) return stop(); T.on = true; icon(); instrument(t); const P = x.player(); P.camYawT = P.camYaw + Math.atan2(Math.sin(P.yaw - P.camYaw + 0.45), Math.cos(P.yaw - P.camYaw + 0.45)); P.pitchT = 0.16; P.zoomT = 0.8; x.push(); }
  }
  // the button: tap uses the chosen tool, holding (or a tap when nothing is chosen) opens the bag
  let hold = 0, held = false;
  btn.addEventListener("pointerdown", () => { held = false; hold = setTimeout(() => { held = true; open(); }, 420); });
  const off = () => clearTimeout(hold); btn.addEventListener("pointerup", off); btn.addEventListener("pointercancel", off); btn.addEventListener("contextmenu", e => e.preventDefault());
  btn.addEventListener("click", () => { if (held) held = false; else use(); });
  $("#bagOpen").addEventListener("click", () => { $("#menuClose").click(); open(); });

  // tambour: five strings; daluka: two hands. A song shows which string comes next.
  let song = null, at = 0;
  function instrument(t) {
    const tam = t === "tambour"; song = null; at = 0;
    play.innerHTML = `<div class="plTop"><b>${tam ? "الطمبور" : "الدلوكة"}</b><button class="btn" data-x>انتهيت</button></div>${tam ? `<div class="songs">${SONGS.map((s, i) => `<button class="btn" data-song="${i}">${s[0]}</button>`).join("")}</div><div class="strings">${NOTES.map((_, i) => `<button data-n="${i}" aria-label="الوتر ${x.toAr(i + 1)}"><i></i></button>`).join("")}</div>` : `<div class="drums"><button data-d="0">دُم</button><button data-d="1">تَك</button></div>`}`;
    play.classList.remove("hidden");
  }
  play.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if ("x" in b.dataset) return stop(); if (b.dataset.song) { song = SONGS[b.dataset.song]; at = 0; hint(); } });
  play.addEventListener("pointerdown", e => {
    const b = e.target.closest("[data-n],[data-d]"); if (!b) return; e.preventDefault(); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit");
    if (b.dataset.n) { const n = +b.dataset.n; x.sfx.pluck(NOTES[n], 0, { vol: 0.42, bus: "sfx" }); if (song && song[1][at] === n) { at++; if (at >= song[1].length) { x.toast("عزفت لحن «" + song[0] + "»"); song = null; x.sfx.zaghrouta(); x.nearPeople().forEach(a => a.emote?.("clap")); } hint(); } }
    else x.sfx.drum(+b.dataset.d);
    T.beats = (T.beats || 0) + 1; if (T.beats % 8 === 0) x.nearPeople().forEach(a => a.emote?.("clap"));
  });
  function hint() { play.querySelectorAll("[data-n]").forEach(b => b.classList.toggle("next", !!song && +b.dataset.n === song[1][at])); }

  T.find = s => {
    const e = entry(s.id), n = found(), fresh = !n.has(s.id); n.add(s.id); x.store.set("found-" + x.pid(), [...n]); s.done = true; x.sfx[fresh ? "done" : "ui"]();
    panel.innerHTML = `<h2>${e.title}</h2>${e.photo ? `<img src="${x.url("assets/book/" + e.id + "-s.webp")}" alt="${e.photo.alt.replace(/"/g, "&quot;")}">` : e.still ? `<img src="${x.url("assets/book/g-" + e.id + ".webp")}" alt="">` : ""}<p>${e.short}</p><p>${x.toAr(n.size)} من ${x.toAr(FIND.filter(entry).length)}${fresh ? " · أُضيف إلى كتابك" : ""}</p><div class="row2"><button class="btn" data-t="">أكمل السير</button><button class="btn main" id="bagRead">اقرأ في الكتاب</button></div>`;
    panel.classList.remove("hidden"); $("#bagRead").onclick = () => { panel.classList.add("hidden"); x.openBook(s.id); };
  };
  T.interactable = () => (T.on && T.sel === "glass" && T.near ? [{ pos: T.near.pos, r: 3.4, label: "انظر: " + entry(T.near.id).title, icon: "glass", act: () => T.find(T.near) }] : []);
  T.tick = (dt, t) => {
    const P = x.player(); if (!P) return;
    if (T.boost > 0) T.boost -= dt; T.speed = T.boost > 0 ? 1.3 : 1;
    if (T.on && T.sel === "lantern") { light.position.set(P.x + Math.sin(P.yaw) * 1.3 + Math.cos(P.yaw) * -0.5, x.me().root.position.y + 1.1, P.z + Math.cos(P.yaw) * 1.3 + Math.sin(P.yaw) * 0.5); light.intensity = 7 + Math.sin(t * 13) * 0.5 + Math.sin(t * 7.3) * 0.5; }
    if (T.on && T.sel === "glass") {
      let b = null, bd = 1e9; for (const s of T.spots) if (!s.done) { const d = Math.hypot(s.pos.x - P.x, s.pos.z - P.z); if (d < bd) { bd = d; b = s; } }
      T.near = bd < 3.4 ? b : null; spark.visible = !!b && bd < 45; if (b) { spark.position.copy(b.pos); spark.position.y += (b.h || 1.4) + 0.12 * Math.sin(t * 2); spark.material.opacity = 0.75 + 0.25 * Math.sin(t * 5); }
    }
  };
  icon(); return T;
}
function sparkle() {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  r.addColorStop(0, "#fff"); r.addColorStop(0.18, "#ffe9a8"); r.addColorStop(0.5, "rgba(255,180,60,.35)"); r.addColorStop(1, "rgba(255,160,40,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#fff"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? 4 : 30; g.lineTo(32 + Math.cos(a) * q, 32 + Math.sin(a) * q); } g.fill();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false })); s.scale.setScalar(0.9); s.visible = false; s.renderOrder = 5; return s;
}
