# Happy Birthday, Mithi ❤️

A tiny pixel-art RPG about the two of you — from a 12:39 AM missed call to forever.

## Play

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Chapters

| # | Chapter | Scene file |
| --- | --- | --- |
| 0 | Prologue — 12:39 AM (phone chat) | `scenes/prologue.ts` |
| 1 | Swarupkati Mela (2020) | `scenes/chapter1.ts` |
| 2 | Kuakata: the ocean & our little secret | `scenes/chapter2.ts` |
| 3 | UAP (CSE) & our Dhaka evenings | `scenes/chapter3.ts` |
| 4 | Ramna Kali Mandir — January 23, 2026 | `scenes/chapter4a.ts` |
| 5 | Finale — home sweet home | `scenes/chapter4b.ts` |

Each chapter opens with a title banner and fades in and out of the next one. Every chapter
is also reachable from the ☰ menu, so you can jump straight to the finale.

## Controls

| Action | Keyboard | Gamepad | Touch |
| --- | --- | --- | --- |
| Move | WASD / Arrow keys | Left stick / D-pad | On-screen D-pad |
| Talk / Advance | Space, Enter or E | A | A button, or tap the dialogue box |
| Mute | M | — | Speaker button (top right) |
| Chapters | — | Start | ☰ button |
| Memories | — | Back | Camera button |
| Close a menu | Esc | Start / Back | Close button |

## Where things live

```
src/config.ts   everything you might change before sharing (lock screen, title, letter, photos, chapters)
src/game/
  core/        engine: loop, input, camera, collision, lighting, particles, UI store
  sprites.ts   procedural character sprites (4 directions, walk cycles, chapter outfits)
  portraits.ts 32x32 dialogue portraits
  tiles.ts     16x16 terrain tiles + icons
  props/       large props: stalls, arch, temple, bed, cake, bridge...
  audio.ts     Web Audio chiptune synth (music + SFX)
  fallback.ts  pixel-art stand-ins when a photo file is missing
  scenes/      title, prologue (phone chat), chapter 1 (Swarupkati mela)
src/ui/        React overlays: title, phone, dialogue box, polaroid, HUD, touch controls
dev/preview.html   sprite / portrait / tile / prop preview page (dev server only)
```

## Locking the site

Open `src/config.ts` and set `REQUIRE_PASSCODE` to `true`. Visitors then get a 4-digit lock
screen in front of the title (`PASSCODE` is `2301`); the hint under the box can be changed or
blanked with `PASSCODE_HINT`. The check runs in the browser, so it keeps casual visitors out
rather than protecting anything sensitive.

## Photos

Drop the real photos in `public/photos/` and point the `PHOTOS` list in `src/config.ts` at them
(`PHOTOS`). A photo that is missing or fails to load falls back to a hand-drawn pixel-art
version, so nothing ever looks broken.

Unlocked memories are remembered in `localStorage` (`mithi-dip-photos`).

The gallery lists every memory in story order (unlocked ones as tilted Polaroids you can click to
zoom, the rest as locked placeholders). The finale unlocks all of them, so the letter's
"Open Memory Gallery" button always shows the full set.
