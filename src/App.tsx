import type { ReactElement } from "react";

type Release = {
  readonly no: string;
  readonly title: string;
  readonly note: string;
  readonly format: string;
  readonly action: { readonly label: string; readonly href: string };
};

type Side = {
  readonly id: string;
  readonly side: string;
  readonly name: string;
  readonly releases: readonly Release[];
};

type Contact = {
  readonly via: string;
  readonly handle: string;
  readonly href?: string;
};

// Every line here should be checkable against a repo, a commit or a live URL.
const SIDES: readonly Side[] = [
  {
    id: "music",
    side: "Side A",
    name: "Music",
    releases: [
      {
        no: "A1",
        title: "Meowzya",
        note: "Game soundtrack arrangements, produced in FL Studio and published with their own music videos.",
        format: "YouTube",
        action: { label: "Listen", href: "https://www.youtube.com/@meowzyatheone" }
      }
    ]
  },
  {
    id: "work",
    side: "Side B",
    name: "Programming",
    releases: [
      {
        no: "B1",
        title: "chemprep",
        note: "Revision site for the NIS grade 12 chemistry exam. 356 questions from twelve past papers (2014 to 2025), sorted by syllabus unit, with tutor and exam modes, spaced review and the official keys where they exist.",
        format: "JavaScript, Perl",
        action: { label: "Open", href: "https://meowzyaa.dev/chemprep/" }
      },
      {
        no: "B2",
        title: "delta",
        note: "The maths sibling of chemprep, for the NIS grade 12 mathematics exam. 141 tasks across 22 units in the style of the three papers, each with a worked solution. The tasks are AI-generated and labelled as such.",
        format: "JavaScript",
        action: { label: "Open", href: "https://meowzyaa.dev/delta/" }
      },
      {
        no: "B3",
        title: "NovaNIS",
        note: "My fork of enis2, an open-source client for the NIS electronic diary: grades and the report card in a web app built for phones, with a Fastify proxy because NIS has no public API.",
        format: "Vue, Vite, Fastify",
        action: { label: "Source", href: "https://github.com/Meowzyaa/enis2" }
      },
      {
        no: "B4",
        title: "meowzyaa.dev",
        note: "This site. Built with Vite and deployed to GitHub Pages on every push.",
        format: "React, TypeScript",
        action: { label: "Source", href: "https://github.com/Meowzyaa/Meowzyaa" }
      }
    ]
  }
];

const CONTACTS: readonly Contact[] = [
  { via: "Mail", handle: "meowzya@proton.me", href: "mailto:meowzya@proton.me" },
  { via: "Telegram", handle: "@roarinx", href: "https://t.me/roarinx" },
  { via: "YouTube", handle: "@meowzyatheone", href: "https://www.youtube.com/@meowzyatheone" },
  { via: "GitHub", handle: "Meowzyaa", href: "https://github.com/Meowzyaa" },
  { via: "Based in", handle: "Almaty, Kazakhstan" }
];

const CATALOGUE = "MZY-2026";

const NAV = [
  { label: "Music", href: "#music" },
  { label: "Programming", href: "#work" },
  { label: "Contact", href: "#contact" }
];

function Arrow(): ReactElement {
  return (
    <svg className="arrow" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M2.5 7.5 7.5 2.5M3.5 2.5h4v4" />
    </svg>
  );
}

function External({ href, children }: { readonly href: string; readonly children: ReactElement | string }): ReactElement {
  const outside = href.startsWith("http");
  return (
    <a href={href} target={outside ? "_blank" : undefined} rel={outside ? "noopener noreferrer" : undefined}>
      {children}
    </a>
  );
}

function Disc({ className }: { readonly className: string }): ReactElement {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <circle className="disc-face" cx="16" cy="16" r="15" />
      <circle className="disc-groove" cx="16" cy="16" r="10" />
      <circle className="disc-hole" cx="16" cy="16" r="2.5" />
    </svg>
  );
}

// The one illustration: a centre label, the part of a record that carries the name.
function CentreLabel(): ReactElement {
  return (
    <svg className="label" viewBox="0 0 240 240" role="img" aria-label="Record label reading Meowzyaa, Shaimardan Azamat, Almaty">
      <defs>
        <path id="rim" d="M 120 120 m -86 0 a 86 86 0 1 1 172 0 a 86 86 0 1 1 -172 0" />
        <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      {/* the label turns; the light on it stays put */}
      <g className="label-spin">
        <circle className="label-disc" cx="120" cy="120" r="116" />
        <circle className="label-ring" cx="120" cy="120" r="100" />
        <circle className="label-ring" cx="120" cy="120" r="72" />
        <text className="label-rim">
          <textPath href="#rim" textLength="532" lengthAdjust="spacing">
            MEOWZYAA · SHAIMARDAN AZAMAT · ALMATY · 2026 ·
          </textPath>
        </text>
        <text className="label-side" x="120" y="104" textAnchor="middle">
          SIDE A
        </text>
        <text className="label-cat" x="120" y="152" textAnchor="middle">
          {CATALOGUE}
        </text>
      </g>
      <circle cx="120" cy="120" r="116" fill="url(#sheen)" />
      <circle className="label-hole" cx="120" cy="120" r="7" />
    </svg>
  );
}

// three bars that bounce while the side is "playing"
function Playing(): ReactElement {
  return (
    <span className="playing" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function Tracklist({ side }: { readonly side: Side }): ReactElement {
  return (
    <section className="release" id={side.id} aria-labelledby={`${side.id}-title`}>
      <div className="release-head">
        <p className="release-side">
          {side.id === "music" && <Playing />}
          {side.side}
        </p>
        <h2 id={`${side.id}-title`} className="release-title">
          {side.name}
          <span className="release-count">({String(side.releases.length).padStart(2, "0")})</span>
        </h2>
      </div>

      <table className="tracklist">
        <thead>
          <tr>
            <th scope="col" className="col-no">#</th>
            <th scope="col">Title</th>
            <th scope="col" className="col-format">Format</th>
            <th scope="col" className="col-action">
              <span className="visually-hidden">Link</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {side.releases.map((release) => (
            <tr key={release.no}>
              <td className="col-no">{release.no}</td>
              <td className="col-title">
                <span className="track-title">{release.title}</span>
                <span className="track-note">{release.note}</span>
              </td>
              <td className="col-format">{release.format}</td>
              <td className="col-action">
                <External href={release.action.href}>
                  <>
                    {release.action.label}
                    <Arrow />
                  </>
                </External>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function App(): ReactElement {
  const [music, programming] = SIDES;

  return (
    <>
      <header className="nav">
        <div className="nav-inner">
          <a className="nav-mark" href="#top" aria-label="Meowzyaa, back to top">
            <Disc className="nav-disc" />
            <span>Meowzyaa</span>
          </a>
          <nav aria-label="Sections">
            <ul className="nav-links">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div className="sleeve" id="top">
        <section className="cover" aria-labelledby="name">
          <div className="cover-main">
            <dl className="release-data">
              <div>
                <dt>Cat. no.</dt>
                <dd>{CATALOGUE}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>{__BUILD_DATE__}</dd>
              </div>
            </dl>
            <h1 id="name" className="title">
              <span>Shaimardan</span>
              <span>Azamat</span>
            </h1>
          </div>
          <p className="liner">
            Student at NIS Almaty. I arrange music as <em>Meowzya</em>, build web apps and tutor. This is the tracklist so far.
          </p>
        </section>

        <main>
          <div className="side-a">
            <Tracklist side={music} />
            <CentreLabel />
          </div>
          <Tracklist side={programming} />
        </main>

        <section className="release" id="contact" aria-labelledby="contact-title">
          <div className="release-head">
            <p className="release-side">Credits</p>
            <h2 id="contact-title" className="release-title">
              Contact
            </h2>
          </div>
          <dl className="credits">
            {CONTACTS.map((contact) => (
              <div className="credit" key={contact.via}>
                <dt>{contact.via}</dt>
                <dd>{contact.href ? <External href={contact.href}>{contact.handle}</External> : contact.handle}</dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="imprint">
          <span>&copy; {new Date().getFullYear()} Meowzyaa</span>
          <span>{CATALOGUE}</span>
        </footer>
      </div>
    </>
  );
}
