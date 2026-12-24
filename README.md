# لعبة الرحلة — الأحاجي السودانية في لعبة (Oasis Journey)

«عشان ما ننسى ماضينا»

A 3D family game in Arabic that tells Sudanese folk tales (الأحاجي). Grandma Halima tells each tale at night by the fire, and the players step into it.

**The tales:** 1. «ود السلطان» in the Sultan's town on the Nile (`?r=nile`, `js/nile.js`, `js/tale-sultan.js`, cast in `js/cast.js`). 2. «فاطمة السمحة والغول» in the wilderness (`?r=wild`, `js/wild.js`, `js/tale-fatna.js`): tracking footprints, unmasking the ghoula by her clues, sneaking past hyenas, and a duel of dodges and strikes (hearts, kid mode in the settings).
3. «يا حمام يا دمام» in the dove village on the Nile (`?r=doves`, `js/doves.js`, `js/tale-doves.js`): feathers, feeding and herding seven zebu bulls, shooing crows, and a rhythm game singing the refrain until the mother answers.
4. «محمد اليتيم» in the acacia pasture (`?r=sav`, `js/savanna.js`, `js/tale-orphan.js`): watering a thirsty dog, herding seven sheep, returning a dove chick, healing a lame donkey, freeing a gazelle fawn; the white gazelle's ring lets him understand the animals, who repay him (lost sheep found, ants sort the sesame, the donkey carries water).
5. «عرديب ساسو» in the tamarind bush (`?r=tamar`, `js/tamar.js`, `js/tale-tamar.js`): Fatima opens only to the secret song, the ghoul's tracks lead to the blacksmith who filed its tongue, and a night ambush where an iron whistle sends three hounds after the ghoul until it flees for good (no one is hurt).
6. «الملك البخيل» in the same riverside town (`?r=king`, `js/tale-king.js`, region shared with tale 1): the princess in the tower, eavesdropping on a trickster, a disguise smuggled up a rope, talking past the guards (choices), Wad al-Nimair, the stolen gold in the sacks, and the trickster unmasked and driven out (no beheading).
7. «أم توب بنّي» in the dove village (`?r=bunni`, `js/tale-bunni.js`, region shared with tale 3): the jealous girls' lies, the scarf on the bank, the fisherman who netted the giant fish that spat her out, a boat downstream, her lament under the tree, and a choice to forgive.
8. «أم دهيبون» in the wilderness (`?r=dahab`, `js/tale-dahab.js`, region shared with tale 2): the friends' trick at the sidr tree and the well, clues at the dry well, the wise woman's plan, sneaking past the sleeping ghoul (walking upright wakes him), freeing her and sweeping away the tracks so he loses the trail.

Research notes on more tales: `docs/الأحاجي-البحث.md`.

**Promo video:** `docs/promo/` holds the trailer script and shot prompts, the character lock sheet and the storyboard.

**Android / Google Play:** `android/` is a full-screen WebView app (package `app.albushra.rihla`, `MainActivity.java`, no libraries, no browser needed) that plays https://journey.albushra.app; `.github/workflows/android.yml` builds the signed AAB from repository secrets. The site is installable (`manifest.webmanifest`) and plays offline after the first visit (`sw.js`, registered on journey.albushra.app only). Privacy policy: `privacy.html`. Digital Asset Links: `.well-known/assetlinks.json`.

**Training (the oasis, can be skipped):** walk through a desert oasis, help Grandma Halima, collect dates, dig a well
together, build its stone rim and water a young palm. Chapter two: build a mud-brick hut and thatch its roof,
gather firewood, cook porridge (عصيدة) over the fire and serve it to Grandma. Chapter three: water the animals, ride
a camel or a donkey to the meadow, creep up on hares and bring them to the hutch, fish from the jetty and grill the catch.
Chapter four: ride up the northern hill, gather thorns, carry a torch from the village fire to light a signal fire and
welcome the lost caravan. Up to four players share one room by a 4-letter code.

- Play: open `index.html` from any static host (no build step). Quality: `?q=low|medium|high` or the in-game menu.
- Online play: on a Claude artifact page it uses the page's live room; elsewhere `BroadcastChannel` links tabs of
  one browser (testing). A Firebase Realtime Database transport can be added in `js/net.js` behind the same calls.
- Shared progress merges like a set (no host): players can join, leave and rejoin; each browser also saves locally.

## Files
`js/world.js` terrain, palms, huts, well · `js/avatars.js` characters · `js/gear.js` what characters hold (date
basket, stones, bucket, hoe; sent to other players as `c` in the presence state) · `js/player.js` controls and camera ·
`js/quests.js` world state and quest chain · `js/net.js` online rooms · `js/main.js` boot, HUD, loop ·
`tools/` one-off asset preparation (`make-looks.mjs` renders the start-screen portraits `assets/looks/*.webp`) · `tests/` Playwright checks (`smoke.mjs`, `play.mjs`: full chapter with two
players, a late joiner and a reload; `chapter2.mjs`: the hut and the cooking; `chapter3.mjs`: chapters three and four; `tale-sultan.mjs`, `tale-fatna.mjs` and `tale-doves.mjs`: each tale from the storyteller's fire to the end). `tools/cast.html` shows the cast side by side; `tools/build-avatars.mjs` rebuilds the characters from Microsoft Rocketbox (needs `npm i three sharp @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer` locally).

## Artifact page
Artifact pages cannot serve `.glb`; the models are uploaded as page assets and `assets/blobs.json` (published
version only) maps repo paths to their asset URLs. In the repo that file is `{}`.

## Live
https://journey.albushra.app — every push to `main` deploys through `.github/workflows/pages.yml` (GitHub Pages).
Owner setup steps (Arabic): `docs/OWNER-STEPS-AR.md`.
