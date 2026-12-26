// Shared world progress and the chapter-one quest chain.
// World state is a grow-only set of taken item ids plus, per action, a count per player (max-merge).
// Merging two states never loses work, so players can join, leave and rejoin in any order.

export function emptyWorld() { return { got: {}, n: {} }; }

export function mergeWorld(a, b) {
  if (!b || typeof b !== "object") return false;
  let changed = false;
  for (const id of Object.keys(b.got || {})) if (/^[a-z]\d{1,2}$/.test(id) && !a.got[id]) { a.got[id] = 1; changed = true; }
  for (const [act, per] of Object.entries(b.n || {})) {
    if (!/^[a-z]{2,8}$/.test(act) || !per || typeof per !== "object") continue;
    const mine = a.n[act] || (a.n[act] = {});
    for (const [pid, v] of Object.entries(per)) {
      const x = Math.min(99, Math.floor(+v || 0)); if (!/^[\w-]{1,24}$/.test(pid) || x <= (mine[pid] || 0)) continue;
      mine[pid] = x; changed = true;
    }
  }
  return changed;
}
export const total = (w, act) => Object.values(w.n[act] || {}).reduce((s, v) => s + v, 0);
export function bump(w, act, pid, by = 1) { const m = w.n[act] || (w.n[act] = {}); m[pid] = Math.min(99, (m[pid] || 0) + by); }
export const count = (w, prefix) => Object.keys(w.got).filter(k => k[0] === prefix).length;

export const GOALS = { dates: 6, digs: 12, stones: 8, water: 3, bricks: 12, straw: 6, wood: 6, stir: 8, trough: 2, hares: 3, fish: 3, beacon: 4 };
export const CARRY = { stones: 3, bricks: 4, wood: 3, fish: 3 };
export const CHAPTERS = { 1: "الفصل الأول · الماء", 2: "الفصل الثاني · البيت والنار", 3: "الفصل الثالث · الحيوانات والصيد", 4: "الفصل الرابع · التلّ والقافلة" };

// steps in order; done(w) reads only the shared world
export const STEPS = [
  { id: "meet", title: "كلّم الجدّة حليمة", hint: "الجدّة تنتظرك عند الكوخ الكبير قرب النار", target: "grandma", done: w => total(w, "talk") >= 1 },
  { id: "dates", title: "اجمع ستة عذوق من التمر", hint: "العذوق المتساقطة تحت النخيل تلمع بحلقة ذهبية", target: "dates", goal: GOALS.dates, have: w => count(w, "d"), done: w => count(w, "d") >= GOALS.dates },
  { id: "back", title: "أعِد التمر إلى الجدّة", hint: "عُد إلى الجدّة حليمة", target: "grandma", done: w => total(w, "gave") >= 1 },
  { id: "dig", title: "احفر البئر حتى يظهر الماء", hint: "اضغط زر «احفر» عند الأوتاد غرب الواحة", target: "well", goal: GOALS.digs, have: w => total(w, "dig"), done: w => total(w, "dig") >= GOALS.digs },
  { id: "stones", title: "ابنِ حافة البئر بثماني حجارة", hint: "احمل الحجارة (ثلاثًا في كل مرة) وضعها عند البئر", target: "stones", goal: GOALS.stones, have: w => total(w, "stone"), done: w => total(w, "stone") >= GOALS.stones },
  { id: "water", title: "اسقِ النخلة الصغيرة ثلاث مرات", hint: "املأ الدلو من البئر ثم اسقِ الفسيلة", target: "seedling", goal: GOALS.water, have: w => total(w, "water"), done: w => total(w, "water") >= GOALS.water },
  // chapter two: the hut and the fire
  { id: "meet2", ch: 2, title: "عُد إلى الجدّة حليمة", hint: "الجدّة تريد أن تحدّثك عن الكوخ الجديد", target: "grandma", done: w => total(w, "talkb") >= 1 },
  { id: "bricks", ch: 2, title: "ابنِ جدار الكوخ باثنتي عشرة طوبة", hint: "احمل الطوب من الكومة (أربعًا في كل مرة) وضعه على جدار الكوخ", target: "bricks", goal: GOALS.bricks, have: w => total(w, "brick"), done: w => total(w, "brick") >= GOALS.bricks },
  { id: "straw", ch: 2, title: "اسقف الكوخ بست حزم من القش", hint: "احمل حزمة قش على رأسك من كومة القش شمال الكوخ", target: "straw", goal: GOALS.straw, have: w => total(w, "straw"), done: w => total(w, "straw") >= GOALS.straw },
  { id: "wood", ch: 2, title: "أشعل النار بستة أعواد حطب", hint: "الأغصان اليابسة متناثرة حول القرية، تلمع بحلقة برتقالية", target: "wood", goal: GOALS.wood, have: w => total(w, "wood"), done: w => total(w, "wood") >= GOALS.wood },
  { id: "pour", ch: 2, title: "ضع الماء في القِدر", hint: "املأ الدلو من البئر واسكبه في القدر فوق النار", target: "pot", done: w => total(w, "pour") >= 1 },
  { id: "stir", ch: 2, title: "حرّك العصيدة حتى تنضج", hint: "اضغط مطوّلًا على «حرّك» عند القدر", target: "pot", goal: GOALS.stir, have: w => total(w, "stir"), done: w => total(w, "stir") >= GOALS.stir },
  { id: "serve", ch: 2, title: "قدّم العصيدة للجدّة", hint: "اغرف العصيدة في الصحن واحمله إلى الجدّة حليمة", target: "serve", done: w => total(w, "serve") >= 1 },
  // chapter three: animals, riding, catching hares and fishing
  { id: "meet3", ch: 3, title: "كلّم الجدّة حليمة", hint: "وصل ضيوف جدد إلى الواحة", target: "grandma", done: w => total(w, "talkc") >= 1 },
  { id: "trough", ch: 3, title: "املأ حوض الحيوانات بدلوين", hint: "املأ الدلو من البئر واسكبه في الحوض داخل الحظيرة شرق القرية", target: "trough", goal: GOALS.trough, have: w => total(w, "trough"), done: w => total(w, "trough") >= GOALS.trough },
  { id: "ride", ch: 3, title: "اركب الجمل أو الحمار إلى مرعى الأرانب", hint: "اقترب من الجمل في الحظيرة واضغط «اركب»، ثم سِر غربًا إلى المرعى", target: "meadow", done: w => total(w, "ride") >= 1 },
  { id: "hares", ch: 3, title: "امسك ثلاثة أرانب وضعها في القفص", hint: "انزل عن الدابة. حين يرفع الأرنب رأسه قف ساكنًا، وحين يأكل اقترب مشيًا بلا ركض", target: "hares", goal: GOALS.hares, have: w => total(w, "hutch"), done: w => total(w, "hutch") >= GOALS.hares },
  { id: "fish", ch: 3, title: "اصطد ثلاث سمكات من الرصيف", hint: "امشِ إلى طرف الرصيف في البركة وارمِ الصنارة، واسحب حين يغطس العوّام", target: "jetty", goal: GOALS.fish, have: w => total(w, "fish"), done: w => total(w, "fish") >= GOALS.fish },
  { id: "grill", ch: 3, title: "اشوِ السمك على النار", hint: "احمل السمك إلى نار القرية", target: "grill", goal: GOALS.fish, have: w => total(w, "grill"), done: w => total(w, "grill") >= GOALS.fish },
  { id: "dinner", ch: 3, title: "تعشَّ مع الجدّة حليمة", hint: "السمك المشوي جاهز، اذهب إلى الجدّة", target: "grandma", done: w => total(w, "dinner") >= 1 },
  // chapter four: the signal fire on the hill and the lost caravan
  { id: "meet4", ch: 4, title: "اسمع خبر الجدّة", hint: "الجدّة قلقة على قافلة لم تصل", target: "grandma", done: w => total(w, "talkd") >= 1 },
  { id: "hill", ch: 4, title: "اركب الجمل إلى قمّة التلّ شمالًا", hint: "التلّ عالٍ والطريق طويل، فاركب الجمل أو الحمار", target: "hill", done: w => total(w, "hill") >= 1 },
  { id: "beacon", ch: 4, title: "اجمع أربع حزم من الشوك اليابس على التلّ", hint: "الشجيرات اليابسة حول القمّة تلمع بحلقة برتقالية، ضعها في كومة الإشارة", target: "beacon", goal: GOALS.beacon, have: w => total(w, "beacon"), done: w => total(w, "beacon") >= GOALS.beacon },
  { id: "light", ch: 4, title: "أشعل نار الإشارة", hint: "خذ شعلة من نار القرية وعُد بها إلى القمّة", target: "light", done: w => total(w, "light") >= 1 },
  { id: "welcome", ch: 4, title: "استقبل القافلة مع الجدّة", hint: "رأت القافلة النار! عُد إلى الجدّة حليمة", target: "grandma", done: w => total(w, "welcome") >= 1 },
];
export const chapterOf = i => STEPS[Math.min(i, STEPS.length - 1)]?.ch || 1;
export function stepIndex(w) { const i = STEPS.findIndex(s => !s.done(w)); return i < 0 ? STEPS.length : i; }

export const STORY = {
  meet: [
    "أهلًا بك يا صغيري في واحتنا!",
    "جاء الصيف حارًّا، وبئرنا القديمة جفّت.",
    "قبل أن نبدأ العمل، اجمع لي ستة عذوق من التمر المتساقط تحت النخيل؛ سنحتاج زادًا للحفّارين.",
  ],
  back: [
    "ما شاء الله! تمرٌ طيّب.",
    "الآن نحفر بئرًا جديدة. الأوتاد والحبل غرب الواحة تحدّد مكانها.",
    "احفروا معًا، فكلّ ضربة تُحسب للجميع.",
  ],
  idle: ["الواحة تكبر بأيديكم. بارك الله فيكم."],
  done: [
    "انظروا! الماء في البئر، والفسيلة كبرت.",
    "هذه أول خطوة في رحلة الواحة. في الفصل القادم: نبني كوخًا ونطبخ على النار.",
  ],
  meet2: [
    "بارك الله فيكم! صار عندنا ماء.",
    "الآن نبني كوخًا جديدًا للعائلة. الأساس جاهز جنوب القرية، وبجانبه كومة طوب اللبن.",
    "ابنوا الجدار أولًا، ثم نسقفه بالقش. وبعدها نطبخ العصيدة على النار، فقد انطفأت البارحة.",
  ],
  serve: [
    "الله! عصيدة ساخنة من أيديكم.",
    "بيتٌ جديد، وماء، ونار، وطعام… هكذا تحيا الواحة.",
    "انتهى الفصل الثاني. وغدًا يصل ضيوف جدد إلى الواحة!",
  ],
  done2: ["الكوخ جميل والعصيدة لذيذة. تجوّلوا في الواحة وانتظروا الفصل القادم."],
  meet3: [
    "أهلًا يا أبطال! أهدانا جارنا جملًا وحمارًا، وهما في الحظيرة شرق القرية.",
    "الحيوانات عطشى: املأوا لها الحوض أولًا.",
    "ثم اركبوا إلى مرعى الأرانب غربًا. نريد أرانب للقفص هناك، وسمكًا من البركة للعشاء.",
  ],
  dinner: [
    "ما أطيب رائحة السمك المشوي!",
    "صرتم تركبون الجمال، وتمسكون الأرانب، وتصطادون السمك… ما شاء الله.",
    "تعالوا نتعشّى معًا تحت النجوم.",
  ],
  meet4: [
    "يا صغاري، قافلة أخيكم التاجر تأخّرت، وأخشى أن تكون ضلّت في الرمال.",
    "على التلّ الكبير شمال الواحة كومة للإشارة. اجمعوا الشوك اليابس حولها.",
    "ثم خذوا شعلة من نارنا وأشعلوها هناك، فيرى أهل القافلة الدخان ويهتدون إلينا.",
  ],
  waitCaravan: ["أرى دخان الإشارة! انتظروا قليلًا، القافلة في الطريق."],
  welcome: [
    "الحمد لله على سلامتكم! وصلت القافلة بفضل ناركم.",
    "ماءٌ وبيت ونار، وحيوانات وصيد، وأهلٌ يجتمعون… هذه رحلة الواحة.",
    "انتهت رحلتنا هذه. بارك الله فيكم يا أبطال الواحة!",
  ],
  done4: ["القافلة جلبت أخبارًا ورحلات جديدة. تجوّلوا واركبوا واصطادوا كما تحبّون."],
};
