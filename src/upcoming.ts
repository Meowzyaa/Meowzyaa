/* ------------------------------------------------------------------
   Upcoming releases for the pre-save section.

   To add one, add an entry below and put its cover in
   public/covers/ as a 1000 x 1000 JPEG named after `cover`.
   Order does not matter: the page sorts them, soonest first.

   - title: exactly as it should appear (kept lowercase if written so)
   - date:  release day, YYYY-MM-DD, counted from midnight in Almaty
   - href:  the LANDR smart link (pre-save before, listen after)

   Leave out `date` or `href` until it is known. Without a date the card
   says "coming soon" and sits last; without a link it has no button.
   ------------------------------------------------------------------ */

export type Release = {
  readonly title: string;
  readonly type: "single" | "ep" | "album";
  readonly tracks?: number;
  readonly date?: string;
  readonly href?: string;
  readonly cover: string;
};

export const UPCOMING: readonly Release[] = [
  {
    title: "streetlights in motion",
    type: "single",
    date: "2026-12-25",
    href: "https://release.landr.com/059442325967",
    cover: "/covers/streetlights-in-motion.jpg"
  },
  {
    title: "19:40",
    type: "single",
    date: "2027-01-08",
    href: "https://release.landr.com/059442325905",
    cover: "/covers/19-40.jpg"
  },
  {
    title: "night bus",
    type: "album",
    tracks: 9,
    date: "2027-01-15",
    href: "https://release.landr.com/059442325769",
    cover: "/covers/night-bus.jpg"
  },
  {
    title: "screensaver",
    type: "single",
    href: "https://release.landr.com/059442512596",
    cover: "/covers/screensaver.jpg"
  }
];

const DAY_MS = 86_400_000;

/** Today's date in Almaty as YYYY-MM-DD, whatever time zone the visitor is in. */
export function almatyToday(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "Asia/Almaty" });
}

/** Whole days from `today` to `date`; 0 on release day, negative after. */
export function daysUntil(date: string, today: string): number {
  const [y1, m1, d1] = today.split("-").map(Number);
  const [y2, m2, d2] = date.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / DAY_MS);
}

/** "2026-12-25" becomes "25.12". */
export function shortDate(date: string): string {
  const [, month, day] = date.split("-");
  return `${day}.${month}`;
}

export function countdown(days: number): string {
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

export function kind(release: Release): string {
  return release.tracks ? `${release.type}, ${release.tracks} tracks` : release.type;
}
