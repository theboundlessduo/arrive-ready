# ArriveReady

> Plan less, see more.
> TravelStories by TheBoundlessDuo.

City guides that cut the planning without cutting the trip. Jekyll, served by
GitHub Pages.

## Why it is built this way

Guides are **data, not pages**. Each city is one YAML file; one shared layout
renders all of them. Adding a city touches no HTML and no CSS, and everything
derived — the nav, the home list, the place counts, the filter chips — updates
itself.

## Add a city

1. Copy `_data/cities/barcelona.yml` to `_data/cities/<slug>.yml` and edit it.
2. Copy `_cities/barcelona.md` to `_cities/<slug>.md` and set `city: <slug>`.
3. Commit.

The page appears at `/<slug>/`. That is the whole process.

## Data shape

```yaml
title: Barcelona          # display name
country: Spain
updated: 2026-12-20
we_live_here: true        # false prints "written from our own trips"
lede: >                   # one paragraph under the title
how_to_read: >            # how to use the page
filters: [Kids, Beach]    # which best_for tags get a chip. Keep it short

top_five:
  intro: ...
  items: [ ... ]

sections:
  - id: in-city           # anchor
    title: In Barcelona
    intro: >
    metric: time          # "time" or "nights" — picks the last column
    metric_label: Time
    places:
      - name: ...
        url: ...          # optional; links the name
        what: ...         # one line: what the place is
        entry: Free       # free text, shown as written
        entry_kind: free  # free | ticket | meal — drives filters and the marker
        best_for: [Kids, Beach]
        time: 2–3 h       # or `nights:` when metric is nights
        pick: true        # optional; marks it as one of "our five"
        status: ...       # optional; e.g. "Still on our own list"
        tip: >            # the thing that changes someone's visit

practical:
  title: Practical notes
  notes:
    - title: ...
      body: ...

itinerary:                # optional hour-by-hour plan
  title: ...
  intro: ...
  rows:
    - time: "9:00"
      what: ...           # inline HTML allowed here
  note: ...
```

`entry_kind` is the field that earns its keep: it is what lets the filter bar —
and anything built later, a JSON feed, a printable PDF, an app — separate free
from ticketed without re-reading prose.

## Brand

Colour, type and spacing come from the BoundlessDuo design system. `tokens.css`
and the logo files are drop-ins from `Brand\site\` and are **not** authored here.

Two rules that are not negotiable:

1. **No real names anywhere** — bylines, footers, metadata, commits, captions.
   Everything is published as the site name, credited to
   "TravelStories by TheBoundlessDuo."
2. **No raw hex or pixel values** in `main.css`. Everything is `var(--brand)`,
   `var(--space-5)`, `var(--radius-lg)`.

## House rules for content

1. **First-hand or flagged.** If we have not been, the place carries a `status:`
   saying so.
2. **One tip per place**, and it has to be the thing that changes the visit —
   not a description.
3. **No media in this repo beyond web-sized stills.** Resize to 1600px and strip
   EXIF before committing; never commit originals. Video goes elsewhere.
4. **Prices and hours carry a date** or an instruction to check.

## Run it locally

```bash
bundle install
bundle exec jekyll serve --livereload
# http://127.0.0.1:4000/arrive-ready/
```

## Deployment

Settings → Pages → Deploy from branch `main`, folder `/`. The repo must be
public on the free plan.

Served as a **project site** at `theboundlessduo.github.io/arrive-ready/`, so the
travel brand can take `arriveready.com` later without dragging the other site
onto that domain. When the domain is bought: add a `CNAME` file, set `url:` in
`_config.yml` and clear `baseurl`.
