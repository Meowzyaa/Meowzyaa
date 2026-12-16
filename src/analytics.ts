/* ------------------------------------------------------------------
   GoatCounter: page views are counted by the script in index.html.
   This adds one event per click on a link that leaves the site, named
   after the link, e.g. "Pre-save screensaver" or "spotify".
   ------------------------------------------------------------------ */

type GoatCounter = {
  readonly count?: (vars: { path: string; title?: string; event: boolean }) => void;
};

declare global {
  interface Window {
    goatcounter?: GoatCounter;
  }
}

export function countOutgoingClicks(): void {
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    const href = link?.getAttribute("href");
    if (!link || !href || href.startsWith("#")) return;

    const name = link.getAttribute("aria-label") ?? link.textContent?.trim();
    // does nothing when the script is blocked or not loaded yet
    window.goatcounter?.count?.({ path: name || href, title: href, event: true });
  });
}
