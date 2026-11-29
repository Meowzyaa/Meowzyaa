import { useEffect, useRef, type ReactElement, type ReactNode } from "react";

type Platform = {
  readonly name: string;
  readonly what: string;
  readonly href: string;
};

const SPOTIFY_ID = "6L0O8uaWjw0r8qKMVH20DM";

const PLATFORMS: readonly Platform[] = [
  {
    name: "YouTube",
    what: "Every arrangement with its music video",
    href: "https://www.youtube.com/@meowzyatheone"
  },
  {
    name: "Spotify",
    what: "Stream the releases",
    href: `https://open.spotify.com/artist/${SPOTIFY_ID}`
  },
  {
    name: "Apple Music",
    what: "Stream or buy the releases",
    href: "https://music.apple.com/artist/meowzya/1887674441"
  }
];

const CONTACTS = [
  { via: "Email", handle: "meowzya@proton.me", href: "mailto:meowzya@proton.me" },
  { via: "Telegram", handle: "@roarinx", href: "https://t.me/roarinx" }
] as const;

/* ------------------------------------------------------------------
   The sound field: rings spreading from a point, with a beat that
   travels outward through them. The point follows the pointer.
   ------------------------------------------------------------------ */

function SoundField(): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const RINGS = 46;
    const STEPS = 160;

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    // where the rings come from, and where the pointer wants them to come from
    const source = { x: 0.68, y: 0.42 };
    const target = { x: 0.68, y: 0.42 };

    function resize(): void {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(time: number): void {
      const t = time / 1000;
      source.x += (target.x - source.x) * 0.04;
      source.y += (target.y - source.y) * 0.04;

      const cx = source.x * width;
      const cy = source.y * height;
      const reach = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
      const gap = reach / RINGS;
      // the beat: a band that runs from the centre to the edge every 3.2 s
      const beat = ((t / 3.2) % 1) * RINGS;

      ctx!.clearRect(0, 0, width, height);
      ctx!.lineJoin = "round";

      for (let i = 1; i <= RINGS; i++) {
        const base = i * gap;
        const near = Math.max(0, 1 - Math.abs(i - beat) / 3.5);
        // inner rings wobble less, or they cross each other and knot up
        const wobble = gap * (0.35 + 0.9 * near) * Math.min(1, i / 8);
        const fade = 1 - i / (RINGS + 4);

        // mint near the centre, lavender at the edge
        const mix = i / RINGS;
        const r = Math.round(122 + (180 - 122) * mix);
        const g = Math.round(240 + (155 - 240) * mix);
        const b = Math.round(212 + (255 - 212) * mix);
        ctx!.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(0.22 + 0.68 * near) * fade + 0.05})`;
        ctx!.lineWidth = 1 + 1.4 * near;

        ctx!.beginPath();
        for (let s = 0; s <= STEPS; s++) {
          const a = (s / STEPS) * Math.PI * 2;
          const radius =
            base +
            wobble *
              (Math.sin(a * 3 + t * 0.7 + i * 0.22) * 0.6 +
                Math.sin(a * 5 - t * 0.45 + i * 0.13) * 0.3 +
                Math.sin(a * 2 + t * 0.3) * 0.4);
          const x = cx + Math.cos(a) * radius;
          const y = cy + Math.sin(a) * radius;
          if (s === 0) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        ctx!.stroke();
      }
    }

    function loop(time: number): void {
      draw(time);
      if (visible) frame = requestAnimationFrame(loop);
    }

    function start(): void {
      cancelAnimationFrame(frame);
      if (still) draw(1800);
      else frame = requestAnimationFrame(loop);
    }

    function point(event: PointerEvent): void {
      const box = canvas!.getBoundingClientRect();
      if (event.clientY > box.bottom) return;
      target.x = (event.clientX - box.left) / box.width;
      target.y = (event.clientY - box.top) / box.height;
      if (still) {
        source.x = target.x;
        source.y = target.y;
        draw(1800);
      }
    }

    const sizeWatch = new ResizeObserver(() => {
      resize();
      if (still) draw(1800);
    });
    sizeWatch.observe(canvas);

    // stop drawing once the hero has scrolled away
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

  return <canvas ref={canvasRef} className="field" aria-hidden="true" />;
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
        <SoundField />
        <div className="hero-text">
          <h1 className="wordmark">Meowzya</h1>
          <p className="tagline">Game soundtracks, rearranged.</p>
          <a className="listen" href="#listen">
            Listen now
          </a>
        </div>
      </header>

      <main className="page">
        <section className="listen-block" id="listen" aria-labelledby="listen-title">
          <h2 id="listen-title" className="heading">
            Listen
          </h2>

          <iframe
            className="player"
            title="Meowzya on Spotify"
            src={`https://open.spotify.com/embed/artist/${SPOTIFY_ID}?utm_source=generator&theme=0`}
            height="352"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />

          <ul className="platforms">
            {PLATFORMS.map((platform) => (
              <li key={platform.name}>
                <External className="platform" href={platform.href}>
                  <span className="platform-name">{platform.name}</span>
                  <span className="platform-what">{platform.what}</span>
                </External>
              </li>
            ))}
          </ul>
        </section>

        <section className="about" aria-labelledby="about-title">
          <h2 id="about-title" className="heading">
            About
          </h2>
          <p className="about-text">
            Meowzya takes music from games and arranges it again, produced in FL Studio. Every track gets its own music
            video. Made in Almaty, Kazakhstan.
          </p>
        </section>

        <section className="contact" aria-labelledby="contact-title">
          <h2 id="contact-title" className="heading">
            Contact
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

      <footer className="footer">&copy; {new Date().getFullYear()} Meowzya</footer>
    </>
  );
}
