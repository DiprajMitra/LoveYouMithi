# "Mithi & Dip: Our Story" — Birthday Mini-Game Spec

## Core Concept
A cozy, heartfelt, 2D top-down 16-bit pixel-art narrative RPG (inspired by Stardew Valley / To the Moon / Pokemon GBA) celebrating the birthday of **Mithila Baral (Mithi)**, made by her husband **Dipraj Mitra (Dip)**.
Total playtime: ~4–6 minutes across a short playable Prologue + 4 Chapters + Finale & Photo Gallery.
Language: Warm, playful English with natural Banglish/Bangla touches (e.g., "fuchka", "cha", "Call geche naa 🙄", "Shubho Jonmodin").

## Title Screen & Optional Privacy Gate
- Title: **Happy Birthday, Mithi ❤️**
- Subtitle: *From a 12:39 AM Missed Call to Forever*
- Pixel-art night sky with floating fireflies, stars, and chibi pixel sprites of Mithi & Dip standing side by side.
- Optional cozy lock button or simple 4-digit passcode option (`2301` — Hint: *Our special January date, DDMM*) that can be toggled via a constant `REQUIRE_PASSCODE = false` (easy for Dip to flip to `true` before deploying).

## Character Visuals (Procedural 16x16 / 24x24 Pixel-Art Sprites + Portraits)
Generate crisp pixel-art sprites (4-direction idle + walk cycle) and 32x32 RPG dialogue portraits matching these real appearances:
- **Mithi (Player Character):**
  - Warm South Asian skin tone, shoulder-length wavy jet-black hair, expressive dark eyes, tiny black or red bindi/teep.
  - *Outfits change per chapter!*
    - Ch 1 (School Mela): Festive cultural dance / traditional kameez with bright accents.
    - Ch 2 (Kuakata Beach): Light sage-green floral kurti with flowing black orna.
    - Ch 3 (UAP & Dhaka Evenings): Cream floral zip-hoodie & dark blue jeans (or soft pink saree with magenta border for UAP scene).
    - Ch 4A (Ramna Kali Mandir Wedding): Deep maroon/crimson bridal benarasi saree with silver border, red veil, white-and-red Bengali bridal *mukut* (crown), red bindi/sindoor.
    - Ch 4B (Home Finale): Deep maroon & royal blue saree with gold border.
- **Dip (Companion / NPC — follows smoothly behind Mithi when together):**
  - Warm South Asian skin tone, fluffy/curly messy black hair, neat full black beard & mustache, dark eyes.
  - *Outfits change per chapter!*
    - Ch 1 (School Mela): Clean school-boy casual shirt (no heavy beard yet / younger look).
    - Ch 2 (Kuakata Beach): Casual shirt / jacket.
    - Ch 3 (UAP & Dhaka Evenings): Grey/navy zip jacket over dark shirt + clear-framed rectangular glasses.
    - Ch 4A (Ramna Kali Mandir Wedding): Ivory/cream patterned punjabi & matching Nehru jacket (*koti*), tall traditional white-and-red Bengali *topor* (groom crown), white tilak.
    - Ch 4B (Home Finale): Relaxed sky-blue sports jersey with white/pink collar stripes.

---

## Playable Story Flow

### Prologue (Interactive Cutscene — 15 seconds)
- A retro pixel-art smartphone screen appears in dark mode (recreating the real Jan 13, 2020 Facebook Messenger chat):
  1. Notification pops with chime: `JAN 13, 12:39 AM — You missed a video chat with মিথি❤️`
  2. Dip types: `🐸???`
  3. Mithi replies: `Call geche naa🙄` / `Sorry...`
  4. Dip replies: `🙄ok`
- Clicking/pressing Action reveals the real Polaroid screenshot (`/photos/0_messenger.jpg`) captioned: *"How it all started—a dummy account, a 12:39 AM missed call, and a frog emoji."*
- Smooth fade into Chapter 1.

---

### Chapter 1: Swarupkati Mela, 2020
- **Banner:** `Chapter 1 — Govt. Swarupkati Pilot Model Secondary School (2020)`
- **Palette & Setting:** Warm festive evening fairground (*mela*) next to the school field. String lights (marigold/warm yellow), a small cultural dance stage, colorful stalls, and a glowing **Fuchka Cart** with a tiny vendor.
- **Gameplay Beats:**
  1. Brief intro text: *"Class 10 Dip didn't know who the girl from Facebook was... until Sports Night."*
  2. Mithi starts near the cultural dance stage (just finished her dance performance, glowing musical notes around the stage). Objective: Walk into the mela to meet Dip at the waiting spot (`!`).
  3. She approaches Dip and smiles. Dialogue:
     - Dip: *"Wait... YOU are মিথি❤️ from Facebook?!"*
     - Mithi: *"Surprise! Come on, let's get fuchka first."*
  4. Objective: Walk together (Dip now follows Mithi!) to the **Fuchka Cart** and interact to eat fuchka (cute pixel fuchka plate + heart particles).
  5. Objective: Walk to the quiet fairy-lit corner under the banyan/floral arch. Interactive moment where Mithi confesses/proposes to Dip!
     - Dip gets a funny panicked pixel sweat-drop & blush: *"W-wait—this is my first time! My brain just crashed... give me a second!"*
  6. Mini-transition: Night sky falls over Swarupkati. A glowing ringing phone icon appears in the center—press Action to answer Dip's late-night call:
     - Dip (on phone): *"Hey... I was too nervous at the mela. Yes. A thousand times yes."*
  7. Unlocks Polaroid (`/photos/1_arch.webp`) + brief text card: *"After Class 10, different colleges pulled us onto different roads—but never apart."*

---

### Chapter 2: The Secret Kuakata Escape
- **Banner:** `Chapter 2 — Kuakata: The Ocean & Our Little Secret`
- **Palette & Setting:** Dreamy golden-orange sunset sky meeting rolling animated turquoise/blue Bay of Bengal waves, sandy beach, swaying coconut palms, wooden bench, and colorful beach umbrellas.
- **Gameplay Beats:**
  1. Opening banter:
     - Mithi: *"Did we tell our parents the full truth about coming to Kuakata?"*
     - Dip: *"Let's just call it a... classified mission. Look at that ocean though!"*
  2. **Mini-Game / Task:** Walk along the shoreline together to collect **5 glowing seashells/memories** while waves gently wash up.
     - Halfway through (on shell #3), trigger a funny comedic popup: *"📱 Incoming Call: Parents!"* with two hilarious choices:
       - Option A: *"Act totally normal & mute the ocean waves"*
       - Option B: *"Whisper 'shhh!' to Dip and smile"*
       (Both choices lead to cute laughing dialogue!)
  3. After collecting all 5, interact with the beach bench facing the sunset. The camera pans gently upward to watch pixel ocean sparkles and flying seagulls.
  4. Unlocks Polaroid (`/photos/kuakata.jpg` — MUST gracefully render a custom hand-drawn pixel-art "Kuakata Sunset Postcard" inside the Polaroid frame if `kuakata.jpg` fails to load!).

---

### Chapter 3: UAP CSE & Endless Dhaka Evenings (Fall 2024 – 2025)
- **Banner:** `Chapter 3 — UAP (CSE) & Our Dhaka Evenings`
- **Palette & Setting:** A charming stitched twilight-to-night Dhaka park/cityscape map divided into 4 connected mini-zones with signposts and warm street lamps:
  1. **UAP Farmgate Campus** (modern glass building + "UAP CSE — Fall '24" banner + cozy cafe table)
  2. **Zia Udyan** (iconic red-brick low wall + misty green trees)
  3. **DU TSC & Ramna Park** (glowing orange *mama's cha* stall + banyan tree + evening crowd silhouettes)
  4. **Hatirjhil** (shimmering night lake with arched rainbow/golden bridge lights reflecting on water)
- **Gameplay Beats:**
  1. Objective: Explore all 4 Dhaka spots together (tracker in HUD: `Memories: 0/4`).
     - At **UAP Cafe**: Interact to unlock Polaroid `/photos/2_uap_saree.webp` (*"Same uni, same CSE classes, endless chai & sketches."*).
     - At **Zia Udyan brick wall**: Interact to sit for a second and unlock Polaroid `/photos/3_zia_udyan.webp` (*"Misty winter afternoons on the red brick wall."*).
     - At **TSC / Ramna Park**: Grab two steaming cups of pixel *cha* & unlock Polaroid `/photos/4_dhaka_walk.webp` (*"Every single evening felt too short with you."*).
     - At **Hatirjhil Bridge**: Look out over the lit water. Dialogue:
       - Dip: *"Walking around Dhaka with you every evening made one thing crystal clear..."*
       - Mithi: *"What?"*
       - Dip: *"I don't just want evenings with you. I want a whole life."*
  2. A glowing golden portal/pathway opens to Chapter 4.

---

### Chapter 4: Saraswati Puja & Forever Home (2026)
Split seamlessly into two short, deeply emotional sub-scenes:

#### Scene 4A: Ramna Kali Mandir — Friday, January 23, 2026 (~9:00 PM)
- **Banner:** `Chapter 4 — Ramna Kali Mandir • January 23, 2026 • 9:00 PM`
- **Setting:** Sacred, intimate temple courtyard at night. Warm glowing earthen *diyas*, marigold flower garlands, crimson-and-white temple pillars, soft floating incense/sparkles. Both sets of parents stand warmly nearby as smiling pixel NPCs (with heart bubbles above them).
- **Sprites:** Mithi in her maroon bridal benarasi + *mukut*; Dip in ivory *koti* + tall *topor*.
- **Gameplay Beat:** Walk together to the flower-lit *mandap* spot (`!`) and press Action.
  - Gentle chime + shower of pixel rose/marigold petals.
  - Dialogue: *"Saraswati Puja night. Just our parents, temple bells, and a promise for forever."*
  - Unlocks the centerpiece Polaroid: `/photos/6_wedding.webp` (their real wedding portrait) with a golden border!
  - Smooth fade to Scene 4B.

#### Scene 4B: Our Cozy Home — Birthday Finale (Post 2-2 Semester)
- **Banner:** `Present Day — Home Sweet Home`
- **Setting:** A warm, cozy bedroom/living room with soft pastel-pink walls (matching their real home photo!), string fairy lights, a laptop desk (with a tiny "2-2 Semester: DONE ✓" sticky note), a cozy bed with a single shared blanket, and a table in the center holding a glowing **Pixel Birthday Cake** with flickering candles.
- **Gameplay Beats:**
  1. Optional cute interactables in the room:
     - **The Desk/Laptop:** *"2-2 Semester finally survived! Still the best teammate for coding, gaming, and life."*
     - **The Shared Blanket / Bed:** *"Sure, we have our silly little fights sometimes... but every night we end up under the exact same blanket knowing we love each other more than anything."* -> Unlocks `/photos/7_home_cozy.webp`.
  2. **The Birthday Cake (Main Interaction):**
     - Prompt: *"Make a wish & press [Space / A / Tap] to blow out the candles!"*
     - Candles extinguish with tiny pixel smoke puffs -> Screen erupts in multi-color pixel fireworks & floating hearts!
     - Web Audio synthesizer plays a sweet 8-bit chiptune **Happy Birthday** melody.
     - Opens the **Final Birthday Letter Overlay**:
       - Title: **Shubho Jonmodin, Mithi ❤️**
       - Body:
         *"From a random 12:39 AM missed call and a frog emoji in 2020, to eating fuchka at Swarupkati mela, sneaking off to see the ocean in Kuakata, walking all over Dhaka after UAP classes, and finally marrying you on Saraswati Puja night at Ramna Kali Mandir—every single chapter with you has been my favorite part of life.*
         *Even after 2-2 semester chaos and our occasional silly fights, falling asleep under the same blanket with you every night is my favorite place in the world.*
         *Thank you for choosing me back then, and for being my wife, my best friend, and my Player 2 forever.*
         *Happy Birthday, Mithi. I love you endlessly.*
         *— Yours always, Dip"*
     - Buttons on the final overlay:
       1. **📸 Open Memory Gallery** (scrollable Polaroid lightbox showcasing all photos: `0_messenger.jpg`, `1_arch.webp`, `2_uap_saree.webp`, `3_zia_udyan.webp`, `4_dhaka_walk.webp`, `5_temple_evening.webp`, `6_wedding.webp`, `7_home_cozy.webp`, `8_puja_night.webp`, `9_mandir_visit.webp`, plus `kuakata.jpg` if present)
       2. **🔄 Replay Story** (or pick any Chapter directly)

---

## Technical & UX Requirements
- **Stack:** Vite + React + TypeScript + HTML5 Canvas (zero external game engine or paid asset dependencies).
- **Visual Style:** Crisp pixel art (`imageSmoothingEnabled = false`), integer scaling, rich warm palettes, ambient animations (fireflies, flickering candles/diyas, moving ocean waves, floating petals, swaying grass, soft vignette).
- **Controls (All 3 working seamlessly):**
  1. **Keyboard:** `WASD` or `Arrow Keys` to move, `Space` / `Enter` / `E` to interact/advance dialogue, `M` to mute/unmute audio.
  2. **Gamepad API:** Standard XInput controller support (left stick / D-pad to move, `A` button to interact/advance).
  3. **Mobile / Touch:** Clean semi-transparent pixel D-pad + `A` interact button automatically shown on touch devices (or toggleable).
- **Audio:** Procedural Web Audio API 8-bit/lo-fi chiptune synth (soft romantic background loop per chapter, dialogue blip SFX, chime on photo unlock, phone ring/notification ping, firework pop, and 8-bit *Happy Birthday* finale). Must gracefully unlock on first user click/keypress and include a corner Mute toggle.
- **Dev/Replay Convenience:** Subtle small top-right HUD icons for Mute (`🔊`), Chapter Jump (`🗺️` — lets you test or replay any chapter cleanly), and Memory Gallery (`📸`).