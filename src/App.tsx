import { useEffect, useRef, type ReactElement, type ReactNode } from "react";
import PreSave from "./PreSave";

const SPOTIFY_ARTIST = "6L0O8uaWjw0r8qKMVH20DM";

// Releases on Spotify, titles exactly as published there.
const RELEASES = [
  { title: "my own sadness", href: "https://open.spotify.com/album/5pBd8Y1rYM666CZ8md5XXU" },
  { title: "not sanctuary", href: "https://open.spotify.com/album/1B2dvw1egbyDhldpAiIrkx" },
  { title: "to be forgotten", href: "https://open.spotify.com/album/2huC93onXtZLt8cSn7Ipbm" },
  { title: "Gentle 54", href: "https://open.spotify.com/album/6458keX4zZ0l6bmR9XXGu6" }
] as const;

const PLATFORMS = [
  { name: "spotify", href: `https://open.spotify.com/artist/${SPOTIFY_ARTIST}` },
  { name: "apple music", href: "https://music.apple.com/artist/meowzya/1887674441" },
  { name: "youtube", href: "https://www.youtube.com/@meowzyatheone" }
] as const;

const CONTACTS = [
  { via: "email", handle: "meowzya@proton.me", href: "mailto:meowzya@proton.me" },
  { via: "telegram", handle: "@roarinx", href: "https://t.me/roarinx" }
] as const;

/* ------------------------------------------------------------------
   Fog: a low-resolution noise field with a dim light behind it,
   reduced to five tones with an ordered dither and drawn at about
   twelve frames a second, so it moves like old film, not like an app.
   The light drifts toward the pointer.
   ------------------------------------------------------------------ */

const CELL = 4; // css pixels per fog pixel
const FRAME_MS = 85;

// darkest to lightest; the last two are only used near the light
const FOG: readonly (readonly [number, number, number])[] = [
  [20, 24, 28],
  [32, 38, 44],
  [56, 63, 69],
  [100, 104, 106],
  [216, 210, 196]
];
const LAMP: readonly (readonly [number, number, number])[] = [
  [20, 24, 28],
  [44, 38, 34],
  [92, 66, 44],
  [160, 108, 60],
  [217, 154, 78]
];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

function hash(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function noise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number): number {
  return noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;
}

function Fog(): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let image: ImageData | null = null;
    let frame = 0;
    let last = -Infinity;
    let visible = true;
    const light = { x: 0.7, y: 0.5 };
    const target = { x: 0.7, y: 0.5 };

    function resize(): void {
      w = Math.max(1, Math.round(canvas!.clientWidth / CELL));
      h = Math.max(1, Math.round(canvas!.clientHeight / CELL));
      canvas!.width = w;
      canvas!.height = h;
      image = ctx!.createImageData(w, h);
    }

    function draw(t: number): void {
      if (!image) return;
      light.x += (target.x - light.x) * 0.08;
      light.y += (target.y - light.y) * 0.08;

      const data = image.data;
      // measure in units of the shorter side, so the light is the same size on a phone and a monitor
      const unit = Math.min(w, h);
      const lx = (light.x * w) / unit;
      const ly = (light.y * h) / unit;
      const drift = t * 0.04;

      for (let y = 0; y < h; y++) {
        const ny = y / h;
        // fog sits heaviest in a band a little below the middle, like a field at dusk
        const band = Math.exp(-(((ny - 0.6) / 0.22) ** 2));
        // and the bottom edge sinks into the page colour
        const sink = 1 - 0.7 * Math.max(0, Math.min(1, (ny - 0.82) / 0.18));
        const py = y / unit;
        for (let x = 0; x < w; x++) {
          const px = x / unit;
          const f = fbm(px * 2.2 + drift, py * 4 + drift * 0.3);
          const dx = px - lx;
          const dy = py - ly;
          const d2 = dx * dx + dy * dy;
          // the light only shows where the fog is thick enough to catch it
          const glow = (Math.exp(-d2 / 0.006) * 0.55 + Math.exp(-d2 / 0.06) * 0.3) * (0.5 + 0.7 * f);

          const b = (0.06 + f * (0.28 + 0.5 * band) + glow) * sink;
          const level = Math.max(0, Math.min(4, Math.floor(b * 4 + BAYER[(y & 3) * 4 + (x & 3)] + 0.5)));
          const warm = Math.min(1, glow * 1.8);
          const cold = FOG[level];
          const lamp = LAMP[level];

          const i = (y * w + x) * 4;
          data[i] = cold[0] + (lamp[0] - cold[0]) * warm;
          data[i + 1] = cold[1] + (lamp[1] - cold[1]) * warm;
          data[i + 2] = cold[2] + (lamp[2] - cold[2]) * warm;
          data[i + 3] = 255;
        }
      }
      ctx!.putImageData(image, 0, 0);
    }

    function loop(now: number): void {
      if (now - last >= FRAME_MS) {
        last = now;
        draw(now / 1000);
      }
      if (visible) frame = requestAnimationFrame(loop);
    }

    function start(): void {
      cancelAnimationFrame(frame);
      if (still) draw(20);
      else frame = requestAnimationFrame(loop);
    }

    function point(event: PointerEvent): void {
      const box = canvas!.getBoundingClientRect();
      if (event.clientY > box.bottom) return;
      target.x = (event.clientX - box.left) / box.width;
      target.y = (event.clientY - box.top) / box.height;
      if (still) {
        light.x = target.x;
        light.y = target.y;
        draw(20);
      }
    }

    const sizeWatch = new ResizeObserver(() => {
      resize();
      draw(still ? 20 : performance.now() / 1000);
    });
    sizeWatch.observe(canvas);

    // stop drawing once the fog has scrolled away
    const viewWatch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else cancelAnimationFrame(frame);
    });
    viewWatch.observe(canvas);

    window.addEventListener("pointermove", point, { passive: true });
    window.addEventListener("pointerdown", point, { passive: true });
    resize();
    start();

    return () => {
      cancelAnimationFrame(frame);
      sizeWatch.disconnect();
      viewWatch.disconnect();
      window.removeEventListener("pointermove", point);
      window.removeEventListener("pointerdown", point);
    };
  }, []);

  return <canvas ref={canvasRef} className="fog" aria-hidden="true" />;
}

function External({ href, className, children }: { readonly href: string; readonly className?: string; readonly children: ReactNode }): ReactElement {
  const outside = href.startsWith("http");
  return (
    <a className={className} href={href} target={outside ? "_blank" : undefined} rel={outside ? "noopener noreferrer" : undefined}>
      {children}
    </a>
  );
}

export default function App(): ReactElement {
  return (
    <>
      <header className="hero">
        <Fog />
        <div className="hero-text">
          <h1 className="name">meowzya</h1>
          <p className="genre">post-rock, ambient, doom.</p>
          <a className="down" href="#originals">
            listen
          </a>
        </div>
      </header>

      <main className="page">
        <PreSave />

        <section id="originals" className="block" aria-labelledby="originals-title">
          <h2 id="originals-title" className="heading">
            originals
          </h2>
          <ul className="releases">
            {RELEASES.map((release) => (
              <li key={release.title}>
                <External className="release" href={release.href}>
                  {release.title}
                </External>
              </li>
            ))}
          </ul>
          <iframe
            className="player"
            title="meowzya on Spotify"
            src={`https://open.spotify.com/embed/artist/${SPOTIFY_ARTIST}?utm_source=generator&theme=0`}
            height="352"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </section>

        <section className="block" aria-labelledby="games-title">
          <h2 id="games-title" className="heading">
            game music
          </h2>
          <p className="prose">
            I also rework music from games, each one with its own video.{" "}
            <External href="https://www.youtube.com/@meowzyatheone">Watch them on YouTube.</External>
          </p>
        </section>

        <section className="block" aria-labelledby="listen-title">
          <h2 id="listen-title" className="heading">
            listen
          </h2>
          <ul className="platforms">
            {PLATFORMS.map((platform) => (
              <li key={platform.name}>
                <External href={platform.href}>{platform.name}</External>
              </li>
            ))}
          </ul>
        </section>

        <section className="block" aria-labelledby="contact-title">
          <h2 id="contact-title" className="heading">
            contact
          </h2>
          <dl className="contacts">
            {CONTACTS.map((contact) => (
              <div key={contact.via}>
                <dt>{contact.via}</dt>
                <dd>
                  <External href={contact.href}>{contact.handle}</External>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="footer">meowzya, {new Date().getFullYear()}</footer>
    </>
  );
}
