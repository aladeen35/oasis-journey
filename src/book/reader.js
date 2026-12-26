// «كتاب الأحاجي»: the 21 tales of the printed book retold, the heritage encyclopedia, riddles, proverbs, games and a glossary.
// Loaded on demand (from the start screen or the in-game menu); plain DOM, no dependency on the 3D engine.
import A, { more } from "./tales-a.js";
import B from "./tales-b.js";
import DATA from "./heritage.json";
import "./book.css";

const TALES = [...A, ...B], ALL = [...TALES, ...more];
const CATS = [["home", "البيت"], ["kitchen", "المطبخ"], ["dress", "اللباس والزينة"], ["work", "العمل والأدوات"], ["music", "الموسيقى واللعب"], ["animals", "الحيوان"], ["plants", "الشجر والزرع"], ["places", "الأماكن"], ["customs", "العادات"]];
const TABS = [["tales", "الحكايات"], ["heritage", "من تراثنا"], ["riddles", "الألغاز"], ["sayings", "الأمثال والألعاب"], ["words", "القاموس"], ["about", "عن الكتاب"]];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const strip = s => s.replace(/[\u064B-\u0652\u0670«»؟?.,،:!]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim();
let X, root, tab = "tales", size = 1, view = null, riddle = 0, shown = false;
const ar = n => X.toAr(n), read = () => new Set(X.store.get("book-read", []));
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;

export function open(el, api) {
  X = api; root = el; size = X.store.get("book-size", 1); root.classList.remove("hidden"); root.style.setProperty("--fs", size);
  root.innerHTML = `<header class="bkTop"><button class="btn" id="bkBack">إغلاق</button><b>كتاب الأحاجي</b><button class="btn" id="bkSize" aria-label="حجم الخط">أ+</button></header><nav class="bkTabs">${TABS.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join("")}</nav><main class="bkPage" tabindex="-1"></main>`;
  root.querySelector("#bkBack").onclick = () => { if (view) { view = null; render(); } else close(); };
  root.querySelector("#bkSize").onclick = () => { size = size >= 1.45 ? 0.9 : Math.round((size + 0.15) * 100) / 100; X.store.set("book-size", size); root.style.setProperty("--fs", size); };
  root.querySelector(".bkTabs").onclick = e => { const b = e.target.closest("button"); if (b) { tab = b.dataset.k; view = null; render(); } };
  root.querySelector("main").onclick = click; view = null; if (api.entry) { tab = "heritage"; view = api.entry; } render();
}
function close() { hush(); root.classList.add("hidden"); root.innerHTML = ""; X.onClose?.(); }
addEventListener("keydown", e => { if (e.key === "Escape" && root && !root.classList.contains("hidden")) root.querySelector("#bkBack")?.click(); });

function click(e) {
  const b = e.target.closest("[data-go],[data-act],[data-word]"); if (!b) return;
  const go = b.dataset.go, act = b.dataset.act; X.sfx?.ui?.();
  if (go) { const [t, id] = go.split(":"); tab = t; view = id; render(); }
  else if (b.dataset.word) note(b);
  else if (act === "play") { const k = b.dataset.k; close(); X.play(k); }
  else if (act === "speak") speak(b);
  else if (act === "show") { shown = true; render(false); }
  else if (act === "next") { riddle = (riddle + 1) % DATA.riddles.length; shown = false; render(false); }
}
function render(top = true) {
  hush(); const m = root.querySelector("main"); root.querySelectorAll(".bkTabs button").forEach(b => { const on = b.dataset.k === tab; b.setAttribute("aria-current", on); if (on) b.scrollIntoView({ inline: "center", block: "nearest" }); });
  root.querySelector("#bkBack").textContent = view ? "رجوع" : "إغلاق"; root.classList.toggle("reading", !!view);
  m.innerHTML = view ? (tab === "tales" ? talePage(view) : entryPage(view)) : PAGES[tab](); if (top) m.scrollTop = 0; m.querySelector("#q")?.addEventListener("input", filter);
  m.querySelectorAll("img").forEach(im => { im.onerror = () => im.remove(); });
}
const PAGES = {
  tales() {
    const done = read(), row = t => `<button class="taleRow" data-go="tales:${t.id}"><b class="num">${t.n ? ar(t.n) : "✦"}</b><span><strong>${esc(t.title)}</strong><small>${esc(t.one)}</small></span>${t.play ? '<em>تُلعب</em>' : ""}${done.has(t.id) ? `<i title="قرأتها">${icon("check")}</i>` : ""}</button>`;
    return `<div class="open"><p>حجيتكم ما بجيتكم…</p><p>خيرًا جانا وجاكم</p></div><p class="lead">إحدى وعشرون حكاية جمعها الدكتور عبد الله الطيب من الحبّوبات، نرويها لكم بكلماتنا. ومعها حكايتان من مجالس الحبّوبات.</p><div class="list">${TALES.map(row).join("")}</div><h2>حكايتان أخريان</h2><div class="list">${more.map(row).join("")}</div>`;
  },
  heritage() {
    return `<p class="lead">أشياء تراها داخل اللعبة وفي بيوت أهلنا: ما هي، ومن أين جاءت، وكيف تُصنع.</p>` + CATS.map(([k, t]) => { const L = DATA.entries.filter(e => e.cat === k); return L.length ? `<h2>${t}</h2><div class="grid">${L.map(e => `<button class="card" data-go="heritage:${e.id}">${e.photo ? `<img src="${X.url("assets/book/" + e.id + "-s.webp")}" alt="" loading="lazy" style="object-position:${e.photo.focus[0] * 100}% ${e.photo.focus[1] * 100}%">` : e.still ? `<img src="${X.url("assets/book/g-" + e.id + ".webp")}" alt="" loading="lazy">` : `<span class="noimg">${esc(e.title.replace(/^ال/, "")[0])}</span>`}<b>${esc(e.title)}</b></button>`).join("")}</div>` : ""; }).join("");
  },
  riddles() {
    const r = DATA.riddles[riddle]; if (!r) return "";
    return `<p class="lead">كانت الحبّوبة تبدأ بالألغاز حتى يجتمع الصغار. فكّر قبل أن تكشف الجواب.</p><section class="riddle"><small>${ar(riddle + 1)} من ${ar(DATA.riddles.length)}</small><p>${esc(r.q)}</p>${shown ? `<strong>${esc(r.a)}</strong>${r.m ? `<span>${esc(r.m)}</span>` : ""}` : ""}<div>${shown ? "" : '<button class="btn" data-act="show">الجواب</button>'}<button class="btn main" data-act="next">لغز آخر</button></div></section>`;
  },
  sayings() { return `<h2>ألعاب وأغانٍ</h2>${DATA.rhymes.map(r => `<section class="rhyme"><h3>${esc(r.title)}</h3>${r.text?.length ? `<blockquote>${r.text.map(esc).join("<br>")}</blockquote>` : ""}<p>${esc(r.how)}</p></section>`).join("")}<h2>أمثال نقولها</h2><dl class="prov">${DATA.proverbs.map(p => `<div><dt>${esc(p.t)}</dt><dd>${esc(p.m)}${p.use ? ` <span>${esc(p.use)}</span>` : ""}</dd></div>`).join("")}</dl>`; },
  words() { return `<input id="q" type="search" placeholder="ابحث عن كلمة" aria-label="ابحث عن كلمة"><dl class="gloss">${glossary().map(([w, m, go]) => `<div data-s="${esc(strip(w + " " + m))}"><dt>${go ? `<button data-go="${go}">${esc(w)}</button>` : esc(w)}</dt><dd>${esc(m)}</dd></div>`).join("")}</dl>`; },
  about() {
    const ph = DATA.entries.filter(e => e.photo);
    return `<article class="prose"><h2>من جمع الأحاجي؟</h2><p>في أواخر الخمسينات من القرن الماضي طلب الدكتور عبد الله الطيب، عالم اللغة السوداني الكبير، من الحبّوبات في الدامر والرباطاب والدويم وغيرها أن يحكين له ما كنّ يحكينه للصغار، وكتبه كما سمعه. فصار كتاب «الأحاجي السودانية»، وفيه إحدى وعشرون حكاية.</p><p>ما تقرؤه هنا ليس نصّ الكتاب، بل إعادة حكاية بكلماتنا. خفّفنا المشاهد القاسية، وتركنا ألفاظًا لا تليق اليوم، وحافظنا على الأسماء والأغاني وما تقوم عليه كل حكاية. ومن أراد الأصل فليقرأ كتاب الدكتور عبد الله الطيب، فهو أجمل.</p><h2>كيف تبدأ الحُجوة وكيف تنتهي؟</h2><blockquote>حجيتكم ما بجيتكم<br>خيرًا جانا وجاكم<br>أكل عشاكم<br>وجرى خلاكم</blockquote><p>وفي آخرها يقول الراوي: «وانحترت وانبترت في جُحر الصغيّر فينا»، فيضحك الصغير ويأتي دوره في الحكاية التالية.</p><h2>هل عندكم حكاية؟</h2><p>اسأل حبّوبتك أو جدّك الليلة عن حكاية لم تسمعها من قبل، وسجّل صوتها. الحكاية التي لا تُحكى تضيع.</p><h2>الصور ومصادرها</h2><ul class="src">${ph.map(e => `<li>${esc(e.title)}: <a href="${esc(e.photo.url)}" target="_blank" rel="noopener">${esc(e.photo.author)}</a>، ${esc(e.photo.license)}</li>`).join("")}</ul></article>`;
  },
};
function glossary() {
  const M = new Map(); for (const t of ALL) for (const [w, m] of t.words || []) if (!M.has(strip(w))) M.set(strip(w), [w, m, "tales:" + t.id]);
  for (const e of DATA.entries) { M.set(strip(e.title), [e.title, e.short, "heritage:" + e.id]); for (const x of e.words || []) if (!M.has(strip(x.w))) M.set(strip(x.w), [x.w, x.m, "heritage:" + e.id]); }
  return [...M.values()].sort((a, b) => strip(a[0]).replace(/^ال/, "").localeCompare(strip(b[0]).replace(/^ال/, ""), "ar"));
}
function filter(e) { const s = strip(e.target.value); root.querySelectorAll(".gloss>div").forEach(d => { d.hidden = !!s && !d.dataset.s.includes(s); }); }
// difficult words of the page get a dotted underline and a note on tap
function mark(text, words) { let h = esc(text); for (const [w, m] of words || []) { const i = h.indexOf(w); if (i >= 0 && !h.slice(0, i).match(/<[^>]*$/)) h = h.slice(0, i) + `<button class="w" data-word="${esc(m)}">${w}</button>` + h.slice(i + w.length); } return h; }
function note(b) { const old = b.nextElementSibling; if (old?.className === "wn") return old.remove(); root.querySelectorAll(".wn").forEach(n => n.remove()); const s = document.createElement("span"); s.className = "wn"; s.textContent = b.dataset.word; b.after(s); }
function talePage(id) {
  const t = ALL.find(x => x.id === id), i = ALL.indexOf(t), nx = ALL[i + 1], s = read(); if (!t) return ""; s.add(id); X.store.set("book-read", [...s]);
  const used = new Set(), seen = p => { const L = (t.words || []).filter(w => !used.has(w[0]) && p.includes(w[0])); L.forEach(w => used.add(w[0])); return L; };
  return `<article class="prose tale">${t.play ? `<img class="cover" src="${X.url("assets/covers/" + t.play + ".webp")}" alt="">` : ""}<small class="kick">${t.n ? "الحكاية " + ar(t.n) : t.src}</small><h1>${esc(t.title)}</h1><div class="acts"><button class="btn" data-act="speak">اسمعها</button>${t.play && X.playable.includes(t.play) ? `<button class="btn main" data-act="play" data-k="${t.play}">العب الحكاية</button>` : ""}</div>${t.text.map(p => `<p>${mark(p, seen(p))}</p>`).join("")}${t.song ? `<blockquote>${t.song.map(esc).join("<br>")}</blockquote>` : ""}<section class="moral"><h2>العبرة</h2><p>${esc(t.moral)}</p></section><section><h2>نتحدّث معًا</h2><ul>${t.ask.map(q => `<li>${esc(q)}</li>`).join("")}</ul></section>${t.words?.length ? `<section><h2>كلمات الحكاية</h2><dl class="gloss">${t.words.map(([w, m]) => `<div><dt>${esc(w)}</dt><dd>${esc(m)}</dd></div>`).join("")}</dl></section>` : ""}${t.n ? `<p class="from">الأصل في كتاب «الأحاجي السودانية» للدكتور عبد الله الطيب، ص ${ar(t.p)}. وهذه إعادة حكاية بكلماتنا.</p>` : ""}${nx ? `<button class="btn big" data-go="tales:${nx.id}">التالية: ${esc(nx.title)}</button>` : ""}</article>`;
}
function entryPage(id) {
  const L = DATA.entries, e = L.find(x => x.id === id); if (!e) return ""; const same = L.filter(x => x.cat === e.cat), nx = same[(same.indexOf(e) + 1) % same.length], p = e.photo;
  return `<article class="prose">${p ? `<figure><img src="${X.url("assets/book/" + e.id + ".webp")}" alt="${esc(p.alt)}"><figcaption>${esc(p.alt)} · <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.author)}، ${esc(p.license)}</a></figcaption></figure>` : e.still ? `<figure><img src="${X.url("assets/book/g-" + e.id + ".webp")}" alt="${esc(e.title)}"><figcaption>صورة من صنع اللعبة</figcaption></figure>` : ""}<h1>${esc(e.title)}</h1>${e.also?.length ? `<small class="kick">ويُسمّى أيضًا: ${e.also.map(esc).join("، ")}</small>` : ""}<p class="short">${esc(e.short)}</p>${e.body.map(b => `<p>${esc(b)}</p>`).join("")}<section class="moral"><h2>هل تعلم؟</h2><p>${esc(e.fact)}</p></section>${e.say ? `<blockquote>${esc(e.say.t)}</blockquote><p>${esc(e.say.m)}</p>` : ""}${e.words?.length ? `<dl class="gloss">${e.words.map(w => `<div><dt>${esc(w.w)}</dt><dd>${esc(w.m)}</dd></div>`).join("")}</dl>` : ""}${p && e.still ? `<figure><img src="${X.url("assets/book/g-" + e.id + ".webp")}" alt="" loading="lazy"><figcaption>صورة من صنع اللعبة</figcaption></figure>` : ""}${e.where ? `<p class="from">أين؟ ${esc(e.where)}</p>` : ""}${nx && nx !== e ? `<button class="btn big" data-go="heritage:${nx.id}">التالي: ${esc(nx.title)}</button>` : ""}</article>`;
}
// read aloud with the phone's own Arabic voice, when it has one
let talking = false;
function hush() { if (talking) { speechSynthesis.cancel(); talking = false; } }
function speak(b) {
  if (talking) { hush(); b.textContent = "اسمعها"; return; }
  const V = window.speechSynthesis?.getVoices() || [], v = V.find(x => /^ar/i.test(x.lang)); if (!window.speechSynthesis || (!v && V.length)) { b.textContent = "لا يوجد صوت عربي في هذا الجهاز"; b.disabled = true; return; }
  const t = ALL.find(x => x.id === view); talking = true; b.textContent = "أوقف القراءة";
  t.text.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p); u.lang = v?.lang || "ar"; if (v) u.voice = v; u.rate = 0.9; if (i === t.text.length - 1) u.onend = () => { talking = false; b.textContent = "اسمعها"; }; speechSynthesis.speak(u); });
}
