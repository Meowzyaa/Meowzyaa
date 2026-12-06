# meowzya

Post-rock, ambient and doom, with some game music on the side.

- [YouTube](https://www.youtube.com/@meowzyatheone)
- [Spotify](https://open.spotify.com/artist/6L0O8uaWjw0r8qKMVH20DM)
- [Apple Music](https://music.apple.com/artist/meowzya/1887674441)
- [Bandcamp](https://meowzya.bandcamp.com)

Contact: meowzya@proton.me or [Telegram](https://t.me/roarinx).

## This repo

The site is a single React page built with Vite and deployed to GitHub Pages by
`.github/workflows/deploy.yml` on every push to `main`. chemprep is a separate static
site that lives in `public/chemprep/`, so Vite copies it to `/chemprep/` untouched. delta works
the same way from `public/delta/`.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # type-check, then build to dist/
```
