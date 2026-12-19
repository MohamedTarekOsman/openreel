# Open Reel

A small cinema of public-domain feature films. Every film is free to watch and free to share: all of them are in the public domain.

The site is plain HTML, CSS and JavaScript with no build step. `films.json` is the catalogue; each entry points at a film file hosted as a release asset in this repository.

## Adding a film

1. Confirm the film is in the public domain (or otherwise free to redistribute).
2. Add the file as an asset on the `v1` release.
3. Add an entry to `films.json` with the same slug and a `video` URL of the form
   `https://github.com/<owner>/openreel/releases/download/v1/<slug>.mp4`.
4. Commit and push; Vercel redeploys automatically.

Nothing here is ripped, re-uploaded or monetised. No account, no ads, no tracking.
