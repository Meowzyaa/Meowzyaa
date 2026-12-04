import { useEffect, useState, type ReactElement } from "react";
import { UPCOMING, almatyToday, countdown, daysUntil, kind, shortDate } from "./upcoming";

/** Today in Almaty, rechecked each minute so an open page flips at midnight on its own. */
function useAlmatyToday(): string {
  const [today, setToday] = useState(almatyToday);
  useEffect(() => {
    const timer = window.setInterval(() => setToday(almatyToday()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return today;
}

export default function PreSave(): ReactElement | null {
  const today = useAlmatyToday();
  if (UPCOMING.length === 0) return null;

  const releases = [...UPCOMING].sort((a, b) => a.date.localeCompare(b.date));
  const anyUpcoming = releases.some((release) => daysUntil(release.date, today) > 0);

  return (
    <section id="pre-save" className="block presave" aria-labelledby="presave-title">
      <h2 id="presave-title" className="heading">
        {anyUpcoming ? "pre-save" : "new"}
      </h2>
      <ul className="cards">
        {releases.map((release) => {
          const days = daysUntil(release.date, today);
          const upcoming = days > 0;
          return (
            <li key={release.href} className="card">
              <img
                className="cover"
                src={release.cover}
                alt={`cover art for ${release.title} by meowzya`}
                width={1000}
                height={1000}
                loading="lazy"
                decoding="async"
              />
              <h3 className="card-title">{release.title}</h3>
              <p className="card-kind">{kind(release)}</p>
              <p className="card-date">
                out {shortDate(release.date)}
                {upcoming && <span className="card-countdown"> {countdown(days)}</span>}
              </p>
              <a
                className="card-button"
                href={release.href}
                target="_blank"
                rel="noopener"
                aria-label={`${upcoming ? "Pre-save" : "Listen to"} ${release.title}`}
              >
                {upcoming ? "Pre-save" : "Listen"}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
