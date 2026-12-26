// The people of the tales. Each one is a Rocketbox base model recoloured for Sudan (see tools/build-avatars.mjs)
// plus accessories the app fixes to its bones: turban (imma), shawl over the shoulders, sword, cane, axe, prayer beads.
export const CAST = {
  sultan: { id: "m-sultan", kind: "man", name: "السلطان", color: "#C9A24B", acc: ["immaBig", "shawl:#F3E7C8:#C9A24B", "cane"], h: 1.0 },
  sultana: { id: "f-sultana", kind: "woman", name: "السلطانة", color: "#C9A24B", acc: [], h: 1.0 },
  prince: { id: "m-prince", kind: "man", name: "ود السلطان", color: "#E9B85A", acc: ["imma", "shawl:#1F6D6A:#E9B85A", "sword"], h: 0.985 },
  wazir: { id: "m-wazir-son", kind: "man", name: "ود الوزير", color: "#7A4A9A", acc: ["imma", "shawl:#6B3F8C:#E9B85A"], h: 1.0 },
  qadi: { id: "m-qadi-son", kind: "man", name: "ود القاضي", color: "#3D3A36", acc: ["imma", "shawl:#3A3632:#d9cdb4", "beads"], h: 0.99 },
  tajir: { id: "m-villager", kind: "man", name: "ود كبير التجّار", color: "#B0762A", acc: ["immaBig", "shawl:#8a2f5a:#E9B85A", "beads"], h: 1.01 },
  hattab: { id: "m-hattab-son", kind: "man", name: "ود الحطّاب", color: "#8a5a32", acc: ["axe"], h: 0.975 },
  // townsfolk (no name tags)
  man1: { id: "m-villager", kind: "man", acc: ["imma"], h: 1.0 },
  man2: { id: "m-villager", kind: "man", acc: ["imma", "shawl:#E9E3D3"], h: 0.97 },
  woman1: { id: "f-toub-blue", kind: "woman", acc: [], h: 1.0 },
  woman2: { id: "f-toub-green", kind: "woman", acc: [], h: 0.98 },
  boy1: { id: "b-village", kind: "boy", acc: ["robe:#e9dfc8:#9a7a4a"], h: 1.0 },
  // «فاطمة السمحة والغول»
  fatna: { id: "f-fatna", kind: "woman", name: "فاطمة السمحة", color: "#F2C14E", acc: [], h: 0.95 },
  mother: { id: "f-mother", kind: "woman", name: "أم فاطمة", color: "#2E6B5E", acc: [], h: 0.99 },
  oldwoman: { id: "f-oldwoman", kind: "woman", name: "العجوز", color: "#7d6a4e", acc: [], h: 0.93 },
  maryamS: { id: "g-hijab-green", kind: "girl", name: "مريم", color: "#3A8F5C", acc: [], h: 0.92 },
  friend1: { id: "g-friend1", kind: "girl", name: "آمنة", color: "#D9772B", acc: [], h: 1.0 },
  friend2: { id: "g-friend2", kind: "girl", name: "حوّاء", color: "#6B4FA0", acc: [], h: 0.97 },
  nimair: { id: "m-nimair", kind: "man", name: "ود النمير", color: "#B03A2E", acc: ["imma", "shawl:#B03A2E:#F2C14E", "sword"], h: 1.0 },
  // «يا حمام يا دمام»
  maryam: { id: "f-maryam", kind: "woman", name: "مريم السمحة", color: "#5B8FB9", acc: [], h: 0.96 },
  witch: { id: "f-witch", kind: "woman", name: "فاطمة بنت الغول", color: "#9A7AB0", acc: [], h: 0.97 },
  maryamiya: { id: "g-friend2", kind: "girl", name: "مريمية", color: "#6B4FA0", acc: [], h: 1.0 },
  aunt: { id: "f-toub-green", kind: "woman", name: "العمّة زينب", color: "#2E7D4F", acc: [], h: 0.98 },
  healer: { id: "f-sudan-toub-teal", kind: "woman", name: "الشيخة نفيسة", color: "#0F6E6A", acc: [], h: 0.94 },
  // «محمد اليتيم»
  uncle: { id: "m-qadi-son", kind: "man", name: "العمّ عمر", color: "#8B5A2B", acc: ["imma", "shawl:#5a3a1e:#E9B85A", "cane"], h: 1.02 },
  seller: { id: "m-villager", kind: "man", name: "البائع", color: "#1F6D6A", acc: ["imma"], h: 0.98 },
  bride: { id: "f-maryam", kind: "woman", name: "العروس", color: "#D9468F", acc: [], h: 0.95 },
  chief: { id: "m-wazir-son", kind: "man", name: "شيخ الحرامية", color: "#2a2a2a", acc: ["immaBig", "shawl:#2a2a2a:#8a2f2a"], h: 1.03 },
  // «عرديب ساسو»
  sister: { id: "g-hijab-green", kind: "girl", name: "فاطمة", color: "#3A8F5C", acc: [], h: 1.0 },
  smith: { id: "m-sudan-jalabiya", kind: "man", name: "الحدّاد", color: "#5a4a3a", acc: ["imma", "shawl:#3a3632:#C8501E"], h: 1.0 },
  // «الملك البخيل»
  king: { id: "m-sultan", kind: "man", name: "الملك البخيل", color: "#8a7a50", acc: ["immaBig", "shawl:#5a4a32:#8a7a50", "beads"], h: 1.0 },
  princess: { id: "f-hijab-white", kind: "woman", name: "ستّ البنات", color: "#D9468F", acc: [], h: 0.95 },
  disguised: { id: "m-villager", kind: "man", name: "قسم الله ود العزّام", color: "#d9cdb4", acc: ["imma", "shawl:#d9cdb4", "sword"], h: 0.93 },
  trick: { id: "m-wazir-son", kind: "man", name: "الغريب", color: "#2a2a2a", acc: ["imma", "shawl:#2a2a2a:#C9A24B", "beads"], h: 1.0 },
  guard: { id: "m-villager", kind: "man", acc: ["imma", "shawl:#7a2a20", "sword"], h: 1.02 },
  // «أم توب بنّي»
  bunni: { id: "f-bunni", kind: "woman", name: "أم توب بنّي", color: "#7A4A2A", acc: [], h: 0.94 },
  bmum: { id: "f-mother", kind: "woman", name: "الأم سكينة", color: "#2E6B5E", acc: [], h: 0.99 },
  girl0: { id: "g-friend1", kind: "girl", name: "سعاد", color: "#D9772B", acc: [], h: 1.06 },
  girl1: { id: "g-friend2", kind: "girl", name: "نفيسة", color: "#6B4FA0", acc: [], h: 1.04 },
  girl2: { id: "g-hijab-green", kind: "girl", name: "رقيّة", color: "#3A8F5C", acc: [], h: 1.05 },
  fisher: { id: "m-hattab-son", kind: "man", name: "الصيّاد عثمان", color: "#1F6D6A", acc: ["imma"], h: 1.0 },
  // «أم دهيبون»
  dahab: { id: "g-friend1", kind: "girl", name: "أم دهيبون", color: "#E9B85A", acc: [], h: 1.04 },
  dmum: { id: "f-toub-blue", kind: "woman", name: "الأم", color: "#2F5D8A", acc: [], h: 0.99 },
  dgirl0: { id: "g-friend2", kind: "girl", name: "زهرة", color: "#6B4FA0", acc: [], h: 1.06 },
  dgirl1: { id: "g-hijab-green", kind: "girl", name: "سميّة", color: "#3A8F5C", acc: [], h: 1.05 },
  wise: { id: "f-oldwoman", kind: "woman", name: "الحبّوبة الحكيمة", color: "#7d6a4e", acc: ["cane"], h: 0.92 },
  grandma: { id: "f-sudan-toub-orange", kind: "woman", name: "الجدّة حليمة", color: "#E9A23B", acc: [], h: 0.97 },
};
