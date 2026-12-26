# Credits — Oasis Journey (رحلة الواحة)

| Asset / library | Author | Source | License | Used for |
|---|---|---|---|---|
| three.js 0.188.0 | three.js authors | https://github.com/mrdoob/three.js | MIT | 3D engine (npm) |
| Kloofendal 48d Partly Cloudy (Pure Sky) HDRI | Greg Zaal, Poly Haven | https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky | CC0 | Sky and lighting (`assets/sky/day.png`, log-encoded) |
| Textures: sand_03, dry_ground_01, coast_sand_01, clay_plaster, thatch_roof_angled, palm_tree_bark, brown_mud_dry, rock_face, mud_cracked_dry_03 | Poly Haven | https://polyhaven.com/textures | CC0 | Terrain, huts, palms, stones (`assets/tex/`, resized) |
| Models: ceramic_pot, shrub_03, stone_fire_pit, wooden_bucket_01 | Poly Haven | https://polyhaven.com/models | CC0 | Props (`assets/models/*.glb`, packed) |
| Microsoft Rocketbox avatars (Male_Adult_15/19, Female_Adult_06/10, Male_Child_01/02, Female_Child_02) and animation clips (idle, walk, jog, sit, wave, clap, talk, listen, crouch, cheer, shrug, thoughtful) | Microsoft Research, Rocketbox | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Characters and motion capture (`assets/avatars/`, prepared in the Ameer Gift project); start-screen portraits `assets/looks/*.webp` are renders of these models |
| Baloo Bhaijaan 2 | Ek Type | https://fonts.google.com/specimen/Baloo+Bhaijaan+2 | OFL 1.1 | Titles (`assets/fonts/`, subset) |
| Readex Pro | Thomas Jockin, Nadine Chahine | https://fonts.google.com/specimen/Readex+Pro | OFL 1.1 | Interface text (`assets/fonts/`, subset) |
| Scheherazade New | SIL International | https://fonts.google.com/specimen/Scheherazade+New | OFL 1.1 | The book (`assets/fonts/`, subset) |
| Photographs of the heritage pages | listed one by one, with author, licence and link, in the book itself («عن الكتاب») and in `src/book/heritage.json` | Wikimedia Commons | see each entry | Encyclopedia (`assets/book/`, resized) |

Palms, huts, the well, dates, grass, water ripples and sounds are generated in code, and so are the camels, donkeys,
hares and fish (`src/actors/animals.js`, sculpted in code by `src/actors/skin.js` with their own walking gaits, no third-party models).

The game logo (`assets/brand/logo.png`, icons derived from it) was supplied by the owner, Al-Bushra Technology.

## The tales

| Source | Author | License | Used for |
|---|---|---|---|
| «ود السلطان» (the Sultan's son and the three eggs), a Sudanese folk tale (أحجية) | Oral tradition; collected among others by Abdullah al-Tayyib in «الأحاجي السودانية» (Khartoum University Press) | Folk tale (public domain). The book's wording is not used: the tale is retold in our own words | The first tale (`src/tales/sultan.js`) |
| «فاطمة السمحة والغول» (Fatna the Beautiful and the ghoul), a Sudanese folk tale | Oral tradition; collected among others by Abdullah al-Tayyib in «الأحاجي السودانية» | Folk tale (public domain), retold in our own words and softened for children (nobody is eaten or hurt; the ghoul runs away) | The second tale (`src/tales/fatna.js`) |
| «يا حمام يا دمام» (Maryam the Fair, her seven brothers and the doves), a Sudanese folk tale | Oral tradition; collected among others by Abdullah al-Tayyib in «الأحاجي السودانية» | Folk tale (public domain), retold in our own words and softened for children; the song's melody is our own | The third tale (`src/tales/doves.js`) |
| The opening and closing formulas «حجيتكم ما بجيتكم / خيرًا جانا وجاكم» and «انحترت وانبترت في جحر الصغيّر فينا» | Sudanese oral tradition | Public domain | The storyteller's scenes |

The Sultan's town (houses, palace, throne, angareebs, zeer stand, sagia, felucca, trees, hens), the wilderness (baobab, rocks, cave, wells, footprints), the ghoul and the hyenas, the dove village (dovecote, zebu bulls, doves, crows), the turbans, shawls, sword, cane, axe and prayer beads, and every sound and melody are made in code.

## The book («كتاب الأحاجي»)

The twenty-one tales follow the plots of «الأحاجي السودانية» by Abdullah al-Tayyib (tales he collected from grandmothers in the late 1950s). They are
retold in our own words and softened for children; the printed text is not reproduced, and every tale names its page in the original.
«أم توب بنّي» and «أم دهيبون» come from oral versions shared by readers on the forum rawah.ahlamontada.net, also retold.
Pages without a photograph show pictures made with the game itself (`tools/make-stills.mjs`, `tools/studio.html`).
Riddles, proverbs and children's rhymes are Sudanese oral tradition, checked against «الريف المكنون» by Ahmad Sulayman Abkar; the source of each item is in `src/book/heritage.json`.
