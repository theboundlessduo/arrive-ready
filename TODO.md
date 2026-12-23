# ArriveReady — what's next

Ideas with the thinking already done, so picking one up does not mean
re-deriving the architecture. Nothing here is committed to a date.

The short answer to "does this work on Pages?": **yes, nearly all of it.**
GitHub Pages is static hosting — no server, no database, no request-time code.
That rules out exactly one thing (fetching live data when a reader loads the
page) and nothing else. A cart, an itinerary, and both exports are browser-side
work, and the browser is fully ours.

---

## 1. Opening times, from the official source

**Goal:** each place shows its hours, with a link to the page the hours came from.

Three ways to get them, and the difference matters:

| Route | Works on Pages | Problem |
|---|---|---|
| Typed into the YAML by hand | Yes | Goes stale silently |
| Fetched at **build time** by a local script, written into the YAML | Yes | Scrapers break; some venues only render hours in JS |
| Fetched by the reader's browser | **No** | CORS blocks nearly every venue; slow and flaky even where it works |

**Recommendation: hand-entered, with a visible "checked on" date and the
official link.** Add to each place:

```yaml
hours: "Tue–Sun 10:00–20:00, closed Mon"
hours_url: https://www.example.museum/visit
hours_checked: 2026-12-21
```

Then the page can say "hours as of December 2026 — check before you go" and
link out. This is the honest version: the moment the site *states* hours it has
taken on an accuracy promise, and a stale promise is worse than no promise. A
date and a link keep it truthful at a fraction of the effort.

`scripts/check-links.rb` already proves the links still resolve. A sibling
`scripts/check-hours.rb` could later flag anything whose `hours_checked` is
older than, say, six months — a staleness report, not a scraper. That is the
80% of the value for 5% of the fragility.

Only build a real scraper if a city gets big enough that hand-entry hurts, and
even then run it **locally** and commit the diff for review, never unattended.

---

## 2. The cart: building an itinerary

This is the interesting one, and it is entirely doable statically. Here is how
the "itinerary object" and its CRUD actually work without a backend.

### Where it lives

There is no server, so there is no database — and there does not need to be
one. The itinerary is a **plain object in the browser**, persisted two ways:

- **`localStorage`** — survives refresh and closing the tab. This is the
  working copy.
- **the URL** — a compacted copy in the fragment (`#plan=…`), which is how it
  gets shared or moved to a phone.

The fragment matters: it is the entire sync story. It never reaches the server
(browsers do not send fragments), it needs no account, and it costs nothing.

### The shape

```js
{
  v: 1,                    // bump when the shape changes, so old saves can migrate
  city: "barcelona",
  days: [
    { date: "2027-04-12",
      items: [ { id: "sagrada-familia", start: "09:30", mins: 90, note: "pre-booked" } ] }
  ]
}
```

### CRUD, concretely

| | What it is |
|---|---|
| **Create** | "Add to plan" button on each place pushes `{id}` onto a day |
| **Read** | A tray renders the current plan; place rows show an added/not-added state |
| **Update** | Reorder within a day, move between days, set a start time and a duration |
| **Delete** | Remove an item; clear a day; clear the plan |

Every mutation is: change the object → write `localStorage` → re-render. That
is the whole data layer. No framework needed; it is one module, an event
listener on the list, and a render function.

### The one schema change this needs

**Every place needs a stable `id`.** Right now sections have ids and places do
not — they are identified only by their position and name. A saved itinerary
stores references, so:

```yaml
- id: sagrada-familia     # NEW. Stable forever.
  name: Sagrada Família
```

Two hard rules once this ships:

1. **An id is permanent.** Rename a place freely; never change its id, or every
   saved and shared plan quietly loses that stop.
2. **Ids are per-city**, so two cities can both have `cathedral`.

Generate them once by slugifying the current names, eyeball the result, then
freeze. This is the only breaking change in the whole roadmap, which is a good
argument for doing it *before* there are ten cities rather than after. It is
backwards-compatible with everything today: an unused `id:` key changes no
output.

### Keep it progressive

The guide must still read correctly with JavaScript off — that is true today
and is worth protecting. The cart is an enhancement: the script adds the
buttons and the tray, so nothing is broken for a reader who never gets them.

### Where Pages genuinely stops

Accounts, cross-device sync without passing a link, or collaborative editing of
a plan. Those need a backend. If it ever comes to that, the cheap path is a
Cloudflare Worker with KV in front of the same static site — the site itself
would not have to move. **Do not reach for this until the URL-sharing route has
actually proved insufficient.** It almost certainly won't.

---

## 3. Export: PDF and calendar

Both are client-side string building and a `Blob` download. No server, no
library, no build step.

### `.ics` — the calendar file

An ICS file is just text. Generate `VEVENT`s from the plan, offer it as a
download, and the reader's phone imports it into whatever calendar they use.

Two things to get right, because they are the usual bugs:
- **Timezone.** Use `DTSTART;TZID=Europe/Madrid:20270412T093000`, not naive
  local times — otherwise the plan shifts when they land.
- **`UID` per event**, stable and unique, or re-importing a corrected plan
  creates duplicates instead of updating.

Roughly 80 lines. Nothing exotic.

### PDF — use the browser

Do **not** pull in a PDF library (jsPDF and friends are ~90 KB and fight the
design tokens). Write a **print stylesheet** and call `window.print()`; every
browser and phone offers "Save as PDF" from there.

This costs zero bytes on normal page loads, inherits the type scale and
spacing already in the design system, and is the only route that stays honest
to "no framework, no build step". A print stylesheet would: open every fold,
drop the rail, the masthead, the filter bar and the theme toggle, print link
targets after their text, and avoid breaking a place across pages.

A print stylesheet is worth having **on its own**, incidentally, well before
any cart exists — people print guides.

### Also cheap, while in the area

An "open this day in Google Maps" link. Note the ceiling: the Maps directions
URL takes about ten waypoints, so it is per-day, not per-trip.

---

## 4. Maps — still undecided

Carried over, unresolved:

- A saved Google Maps **list** can only ever be **linked**, never embedded.
- **Google My Maps** *is* embeddable with a keyless iframe, but drags Google
  cookies onto a site that currently sets none. That is a real cost for a site
  with no cookie banner, and adding one to show a map is a bad trade.
- **Leaflet + OpenStreetMap** is keyless, cookieless, ~45 KB, needs no build
  step, and fits the repo — but needs `lat`/`lng` on all 45 places, and ships
  marker images as binaries, which the repo rules currently forbid.

**Recommendation unchanged:** link the saved lists now; treat Leaflet as its
own piece of work; skip the Google embed.

Worth noting the overlap: adding `lat`/`lng` pairs well with the stable `id`
work in §2, and both are pure data additions that change no output until
something reads them.

---

## 5. Smaller things

- **Print stylesheet** — see §3. Useful immediately, independent of everything.
- **Search Console** — submit the sitemap. It only started existing recently;
  nothing will have been indexed from it yet.
- **`scripts/check-links.rb` on a schedule** — currently run by hand. A cron or
  an Action would catch rot sooner, but "no Actions" is a standing rule in
  `CLAUDE.md`, so this needs a decision rather than a commit.
- **Accessibility audit** — contrast, heading order and keyboard paths have been
  checked. A screen-reader pass has not.
- **`head.html` / `footer.html` drift** — hand-copied from the brand repo and
  not pulled by `sync-brand.sh`. The footer has diverged a long way. Re-read the
  brand copies whenever the design system moves.
- **`theboundlessduo.github.io` — decide whether to create the user site.**
  It does not exist. The root 404s, so there is nothing serving
  `/assets/css/tokens.css`, and both sites are project sites under it:
  `/arrive-ready/` and `/some-assembly-required/`. The brand repo's
  `site/APPLYING.md` is written as though the user site exists and describes
  sharing one stylesheet across both by absolute path — that plan cannot work
  as written. For now each site keeps **its own copies**, refreshed by
  `scripts/sync-brand.sh`, which is why the sync script pulls `reading.css`
  even here, where nothing uses it.

  Creating the user site would buy one shared, cached copy of the CSS, a real
  landing page at the root, and a cleaner story if either site ever takes a
  custom domain. It would cost a third repo to keep in step, and it is the
  only way the absolute-path scheme in `APPLYING.md` becomes true. Until it is
  decided, `APPLYING.md` describes a layout that does not exist — worth
  correcting there either way.

---

## 6. The rest of the OneNote backlog

Nine guides were built from the starred pages in **Personal › EU Travel**. These
are what is left, and why each is still waiting.

### Ready to build, needs a decision on voice

| Page | What is there | What is missing |
|---|---|---|
| 2023-Aug Brussels | A five-day plan, TripAdvisor ranks, a genuinely good "must try" list (chocolates, Place Sainte-Catherine, Mont des Arts at sunset) | The day plan itself is ChatGPT output — generic one-line descriptions. The "must try" list is yours and is the usable half |
| 2023-Mar Málaga | A three-day plan with named restaurants | Same: generated, and every comment is a stock phrase |
| 2025-June Prague | A detailed timed itinerary, real reservations, named vegetarian restaurants, gelato stops | The page contains the ChatGPT prompt that produced it. The reservations, restaurants and the castle tour pricing are real; the descriptions are not |
| 2023-May Budapest | Food, drink and the spa rules — which are specific and genuinely useful (swim cap obligatory, bring a lock, slippers obligatory) | No sights at all. Would be a food-and-baths guide, not a city guide |

### Region-shaped, needs the schema exercised further

| Page | Note |
|---|---|
| 2024-May Croatia | Split, Zagreb, Krka and Plitvice. **The attraction data is ChatGPT output and is wrong** — every price is quoted in CZK for a country on the euro. The Krka walking notes are first-hand and excellent and should survive; the rest should not be published |
| 2024-Nov Morocco | Not yet read in detail |
| 2023-Dec Taiwan | Not yet read in detail |
| 2026-Sept Austria and Slovenia | The largest page of the set. Not yet read in detail |

### Cannot be built

| Page | Why |
|---|---|
| 2023-July Austrian Alps | The page is a title and one BBC weather link. There is nothing to work from |

### The judgement call these all need

Where a page is a generated plan, the places are still real and you still went.
What is missing is **your verdict** — the "skip this", "go at opening", "the view
is better from the other bank" that make the Barcelona guide worth reading.

Three options, and it is worth picking one deliberately:

1. **Publish facts only.** Name, official link, price, hours; no opinion. Honest,
   but thin, and not really what the site promises.
2. **Add your verdicts first.** Quickest path: a voice note or a few lines per
   city, then the guide gets written around them. This is what produced the best
   entries in the nine already built.
3. **Leave them until you go back.** Entirely reasonable for the thin ones.

Barcelona, Porto, Oslo, Stockholm, Paris and Milan all had enough of your own
notes to carry a voice. Brussels, Málaga and Croatia do not, yet.
