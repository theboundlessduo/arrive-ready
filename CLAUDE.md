# ArriveReady

City travel guides, published as "TravelStories by TheBoundlessDuo".
Jekyll on GitHub Pages, served as a project site at
`theboundlessduo.github.io/arrive-ready/`. No framework, no build step,
no Actions.

## Data model

One city = one data file (`_data/cities/<city>.yml`) plus a stub in
`_cities/`. `_layouts/city.html` renders any city from its YAML. Adding a
city means adding those two files and nothing else. Don't restructure the
YAML schema without saying what breaks.

## Brand

This site uses the **BoundlessDuo design system**.

- Source of truth: https://github.com/theboundlessduo/boundlessduo-brand
- Browsable version: https://claude.ai/artifact/FxWiBwM3CCKjUS7qaugf4N
- Local copies live at `assets/css/tokens.css`, `assets/css/main.css` and
  `assets/css/reading.css`. They are **synced, not authored here** — run
  `bash scripts/sync-brand.sh` (or `scripts/sync-brand.ps1`) to refresh them.
  Never hand-edit any of them; a change belongs in the brand repo.
- `_includes/head.html` and `_includes/footer.html` are **not** pulled by the
  sync. They started as the brand repo's `site/head.html` and `site/footer.html`
  and have been edited here since, so re-read those two by hand when the brand
  changes — the webfont link in particular.

Rules that apply to every change in this repo:

1. **No raw hex or pixel values.** Use `var(--brand)`, `var(--ink)`,
   `var(--space-5)`, `var(--radius-lg)`. If a value you need has no token, say
   so rather than inventing one. Where you mean "this page's accent", write
   `var(--accent)`, not `var(--heart)`.
2. **Both themes.** `data-theme` is `light` (Marble) or `dark` (Lamplight) and
   is set before paint in `_includes/head.html`. Check any visual change in both.
   2b. **Collections.** `data-collection` is `travel` or `readingbook`, and
   **absent means travel** — this site sets no attribute at all, which is
   deliberate. `readingbook` belongs to the essays site, not here.
3. **Never publish real names.** All content is credited to BoundlessDuo —
   "TravelStories by TheBoundlessDuo". No bylines, no names in footers,
   metadata or captions.
4. **No faces in imagery**, and no media binaries in this repo — host elsewhere
   and reference by URL. Images web-sized only, 1600px, EXIF stripped.
5. Long-form text: use `var(--measure)`, `var(--body-size)` and
   `var(--body-leading)` rather than fixed values — they are 68ch / 17px / 1.7
   in travel. Fraunces is display-only and never below 18px.
6. **Caps are for tags, chips and table column headers only.** Never a
   tracked-out eyebrow over a heading — that is sentence case.

### The section rail's accents

`assets/css/site.css` colour-codes the rail by part, one design-system accent
each: places are `--brand`, the five is `--heart`, the timetable `--sunset`,
the reference part `--grove`, the food part `--dusk`. All five pairs are now
spoken for — a sixth group needs a sixth pair in the brand repo first.

### Class-name collision

`tokens.css` typography utilities are prefixed `t-` (`.t-hero`, `.t-section`,
`.t-title`, `.t-label`). The unprefixed names are **structural** classes owned
by `main.css` and the templates. Don't reintroduce unprefixed utilities — it
silently sets body copy in Fraunces.

## Local preview

    bundle install
    bundle exec jekyll serve

**Keep the `Gemfile` exactly as the `github-pages` gem expects.** Pages reads
it during the build and warns ("the github-pages gem can't satisfy your
Gemfile's dependencies") if anything conflicts — the build still succeeds, but
don't add pins here to work around a local problem.

On Windows, Bundler may try to resolve `openssl` 4.1.0, which needs a C
toolchain. Ruby 3.3 already ships openssl 3.2.4, so let the (gitignored)
`Gemfile.lock` hold it:

    bundle lock --add-platform x64-mingw-ucrt
    bundle install

If a fresh clone fails to build `openssl`, pin it in the **lock**, never in the
`Gemfile`.
