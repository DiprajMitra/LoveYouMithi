/**
 * Everything you might want to change before sharing the link lives in this file.
 */

// ---- lock screen ------------------------------------------------------------

/**
 * Set this to `true` to put the 4-digit lock screen in front of the title.
 * The code is checked in the browser, so it keeps casual visitors out rather
 * than protecting anything sensitive.
 */
export const REQUIRE_PASSCODE = false;

/** The code (DDMM of your special January date). */
export const PASSCODE = '2301';

/** Shown under the code box. Set to '' to hide it. */
export const PASSCODE_HINT = 'Our special January date (DDMM)';

// ---- title ------------------------------------------------------------------

export const TITLE = 'Happy Birthday, Mithi ❤️';
export const SUBTITLE = 'From a 12:39 AM Missed Call to Forever';

/** The final birthday letter (Chapter 4B). */
export const LETTER_TITLE = 'Shubho Jonmodin, Mithi ❤️';
export const LETTER_BODY: readonly string[] = [
  'From a random 12:39 AM missed call and a frog emoji in 2020, to eating fuchka at Swarupkati mela, sneaking off to see the ocean in Kuakata, walking all over Dhaka after UAP classes, and finally marrying you on Saraswati Puja night at Ramna Kali Mandir—every single chapter with you has been my favorite part of life.',
  'Even after 2-2 semester chaos and our occasional silly fights, falling asleep under the same blanket with you every night is my favorite place in the world.',
  'Thank you for choosing me back then, and for being my wife, my best friend, and my Player 2 forever.',
  'Happy Birthday, Mithi. I love you endlessly.',
];
export const LETTER_SIGN = '— Yours always, Dip';

export type FallbackArt =
  | 'messenger'
  | 'arch'
  | 'kuakata'
  | 'campus'
  | 'brickwall'
  | 'cha'
  | 'bridge'
  | 'temple'
  | 'wedding'
  | 'home'
  | 'hearts';

export interface PhotoDef {
  id: string;
  /**
   * File in `public/photos/`. Leave it out (or point it at a file that does
   * not exist) and the Polaroid shows the pixel-art version instead.
   */
  src?: string;
  caption: string;
  fallback: FallbackArt;
  /** Golden frame for the centrepiece photo. */
  golden?: boolean;
}

export const PHOTOS: readonly PhotoDef[] = [
  {
    id: 'messenger',
    // no photo: the memory is the chat itself, so the pixel-art chat is the picture
    caption: 'How it all started—a dummy account, a 12:39 AM missed call, and a frog emoji.',
    fallback: 'messenger',
  },
  {
    id: 'arch',
    // no photo of the 2020 school mela yet; the pixel-art arch stands in
    caption: 'After Class 10, different colleges pulled us onto different roads—but never apart.',
    fallback: 'arch',
  },
  {
    id: 'kuakata',
    src: '/photos/20250405_150721.jpg',
    caption: 'Our little secret by the Bay of Bengal.',
    fallback: 'kuakata',
  },
  {
    id: 'uap',
    src: '/photos/20250430_151242.jpg',
    caption: 'Same uni, same CSE classes, endless chai & sketches.',
    fallback: 'campus',
  },
  {
    id: 'zia',
    src: '/photos/20260120_120546.jpg',
    caption: 'Misty winter afternoons on the red brick wall.',
    fallback: 'brickwall',
  },
  {
    id: 'dhaka',
    src: '/photos/20260213_175041.jpg',
    caption: 'Every single evening felt too short with you.',
    fallback: 'bridge',
  },
  {
    id: 'temple',
    src: '/photos/IMAGE_20260121205114.jpg',
    caption: 'Temple bells and evening lights.',
    fallback: 'temple',
  },
  {
    id: 'wedding',
    src: '/photos/IMG-20260127-WA0029.jpg',
    caption: 'Saraswati Puja night. Just our parents, temple bells, and a promise for forever.',
    fallback: 'wedding',
    golden: true,
  },
  {
    id: 'home',
    src: '/photos/20260512_225243.jpg',
    caption: 'Falling asleep under the exact same blanket every night.',
    fallback: 'home',
  },
  {
    id: 'puja',
    src: '/photos/20261017_215537.jpg',
    caption: 'Puja night, petals in the air.',
    fallback: 'temple',
  },
  {
    id: 'mandir',
    src: '/photos/20260402_170516.jpg',
    caption: 'A quiet visit to the mandir, together.',
    fallback: 'temple',
  },
];

/** Order the gallery shows the memories in (story order). */
export const GALLERY_ORDER: readonly string[] = [
  'messenger',
  'arch',
  'kuakata',
  'uap',
  'zia',
  'dhaka',
  'wedding',
  'home',
  'temple',
  'puja',
  'mandir',
];

export function photo(id: string): PhotoDef {
  const p = PHOTOS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown photo ${id}`);
  return p;
}

export interface ChapterDef {
  id: string;
  label: string;
  banner: string;
  /** false until the chapter is implemented. */
  ready: boolean;
}

export const CHAPTERS: readonly ChapterDef[] = [
  {
    id: 'prologue',
    label: 'Prologue — 12:39 AM',
    banner: 'January 13, 2020 — 12:39 AM',
    ready: true,
  },
  {
    id: 'ch1',
    label: 'Chapter 1 — Swarupkati Mela',
    banner: 'Chapter 1 — Govt. Swarupkati Pilot Model Secondary School (2020)',
    ready: true,
  },
  {
    id: 'ch2',
    label: 'Chapter 2 — Kuakata',
    banner: 'Chapter 2 — Kuakata: The Ocean & Our Little Secret',
    ready: true,
  },
  {
    id: 'ch3',
    label: 'Chapter 3 — UAP & Dhaka',
    banner: 'Chapter 3 — UAP (CSE) & Our Dhaka Evenings',
    ready: true,
  },
  {
    id: 'ch4a',
    label: 'Chapter 4 — Ramna Kali Mandir',
    banner: 'Chapter 4 — Ramna Kali Mandir • January 23, 2026 • 9:00 PM',
    ready: true,
  },
  {
    id: 'ch4b',
    label: 'Finale — Home Sweet Home',
    banner: 'Present Day — Home Sweet Home',
    ready: true,
  },
];
