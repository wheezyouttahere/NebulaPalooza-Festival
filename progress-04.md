# Progress 04 – NebulaPalooza 2026

Team: Beisembayev Bexultan, Shagieva Liliana, Gulnaz Baizhaunova (ČZU Prague)

## 1. Current status

The `web/` folder is a purely client-side site (HTML, CSS, JavaScript; no build step, no server). It opens by double-clicking `web/index.html`. All main sections exist and are linked from one header and one footer.

| Page | Content | Interactive features |
| ---- | ------- | -------------------- |
| `index.html` | Hero, countdown, four highlight cards (replaced the carousel), concept, "What's on", 3-day overview | Countdown, links into filtered programme |
| `programme.html` | All 60 events with start–end time, 3 days, one chronological list per day with a venue label on each event | Text search, category, day and venue filters (they combine), "★ Save", filter state in the URL |
| `performers.html` | Directory of all 60 performers by group, 3 spotlights | Links to each performer |
| `performers/P1.html … P60.html` | One page per performer: group, specialty, events with day, time, venue | "★ Save" on each event, previous / next performer |
| `venues.html` | Both venues: address, description, facilities, every event per day | "★ Save", link to the filtered programme |
| `search.html` | Site search results grouped into Events, Performers, Venues, Info | Search form on every page, highlighted matches, "no results" suggestions |
| `custom_list.html` | "My Programme": saved events grouped by day with time, venue, performer | Remove one / remove all, clash notice for identical start times |
| `practical.html` | Transport, accommodation, tickets, contact | Anchor links |

Key scenarios that can be completed:
1. **Plan an evening:** Programme → filter Day 2 + Výstaviště (+ category) → "★ Save" → My Programme shows day, time, venue and performer. The saved list survives a page reload.
2. **Find a performer or topic:** header search (for example "telescope") → results page → performer page → events → save. Also possible from the performers directory.

Data: `data/festival.xml` (60 performers, 60 events, 3 days, 2 venues) is the source. `web/js/data.js` was generated from it and from the programme page; a script compared the two and found 60 of 60 events consistent (day, venue, performer, title).

## 2. What changed since Progress 03 and why

Answers to the Seminar 3 feedback and to the Progress 03 shortcomings:

| Feedback / shortcoming | What we did |
| ---------------------- | ----------- |
| Performer detail pages missing | 60 pages generated from the data |
| Venue details page missing | `venues.html` |
| Site search results page missing | `search.html` and a search form in the header of every page |
| Day and venue filters (scenario 1) missing | Radio-chip filters for day and venue, combined with search and category |
| My Programme without time and venue; same hard-coded date on every card | Rebuilt from event ids: each card shows its real day, time, venue and performer |
| Heading hierarchy (venue and event both `h3`; My Programme `h1` → `h3`) | Programme: `h1` → day `h2` → event `h3`. There are no venue headings any more because the venue is a label on each event (see the column change below). My Programme: `h1` → day `h2` → events `h3`. Checked by script on all 67 pages |
| Carousel without controls, auto-advancing, no pause or reduced-motion | Carousel removed. Replaced by four static highlight cards. Reason: the teacher advised against a horizontal carousel and we could not justify its cost for four images |
| Fonts depend on Google Fonts | Removed; system font stack. The look is slightly different, but the page no longer needs a third-party request |
| "Same navigation everywhere" claim vs different header labels and footer links | One header and one footer generated for every page; same labels, order and links |
| Small tap targets | Buttons, filter chips, inputs, header and footer links, and the previous/next performer links are at least 44 px high (measured in the browser on the programme, My Programme, home, venues and one performer page; the minor in-text links are not) |
| Search and filter not combined | They are combined (`?q=drone&tag=Show` gives the same result as typing both) |
| `innerHTML` used for event text | No `innerHTML` in our scripts. Search results and My Programme are built with DOM methods and `textContent`. (One mention remains in a comment in `search.js`.) |
| Price mismatch | The site uses one price set everywhere: Day Pass €20 / 500 CZK, Full Cosmic Access €49 / 1200 CZK. `festival.xml` has no prices, so the site is the only source |
| Placeholder `og:image` (picsum.photos) | Removed. We do not know the absolute URL of the site (no hosting), so we do not claim one |
| JSON-LD had two sample events | Programme page has JSON-LD for all 60 events, built from the same data as the visible rows; performer and venue pages have `Person` and `Place` |
| Programme intro mentioned tabs that do not exist | Text rewritten |

Rationale for design choices that Progress 03 did not explain:
- **Skyline hero and dark space theme:** carry the "space meets sound" concept from the Seminar 2 specification. This is a content decision, not a usability finding.
- **Countdown:** builds anticipation for a one-time event and tells the visitor how long until the opening; after the festival start it shows "Festival has started!". This is our design choice, not a tested one.
- **Typography:** headings use a rounded sans-serif system stack and body text the system UI font. We chose system fonts so the site needs no external request and renders the same offline; the trade-off is a less distinctive look.
- **Programme rows (time | title and performer | category | save):** time is the thing visitors scan first, so it is in the first column.
- **Tag colours:** the pink and violet were lightened for better contrast on the dark panel. We did not measure the contrast ratio ourselves; axe reported no contrast violations on the final pages.
- **Result count:** the old fixed count was removed; the status line now reports the real number of shown events and is announced to screen readers (`role="status"`).
- **Added times and categories:** start times come from the programme page; end times are our assumption (section 4, point 3). The category filter lists all 10 tags that the 60 events use (Music 24, Workshop 7, Tech 7, Art 6, Science 5, Talk 5, Visual 2, Show 2, Event 1, Finale 1). Earlier lists had 5 and 8 categories, so two events could not be found by category.

Sources for UX decisions: our UX section in Progress 03 had no sources and we do not add invented ones. The decisions above rest on the course requirements (WCAG 2.0 AA, semantic HTML, mobile and desktop) and on our own tests below, not on a literature review. The "mobile-first" wording is withdrawn: the CSS is written desktop-first with media queries at 1000 px and 680 px; it works on mobile, but it is not mobile-first.

## 3. Tests and how they were run

All checks were run in headless Chrome (Playwright) with scripts; results below are what the scripts printed.

- **Page width** at 320, 375, 768 and 1280 px on 9 representative pages (home, programme, performers, venues, search, My Programme, practical, two performer pages): no horizontal overflow. JavaScript console errors: none.
- **Links:** every internal link and every `#anchor` on all 67 pages resolves to an existing file / id: 0 broken.
- **Headings:** exactly one `h1` per page and no skipped levels on all 67 pages.
- **Accessibility:** axe-core with the WCAG 2.0 A and AA rule sets on 9 pages at 375 and 1280 px: 0 violations. axe cannot judge everything (for example, meaning of link text), so this is not a full audit. We did not test with a screen reader.
- **HTML validity:** `html-validate` (recommended rules, with the inline-style rule switched off): 0 errors on all pages after fixing 14 reported errors (unescaped `&`, unnamed landmarks, lowercase doctype, form without submit button). This is not the W3C validator.
- **Scenario 1:** Day 2 + Výstaviště → status "3 of 60 events shown." → saved two events → badge shows 2 → My Programme lists "Journey to Mars" 10:00 and "Life Beyond Earth" 12:00, both Výstaviště Praha → reload keeps both.
- **Scenario 2:** search "telescope" → 3 results; "zzzz" → "No results" with suggestions; performer page P1 shows name and a working save button.
- **Filters:** `?q=drone&tag=Show` → 3 events; typing "DRONE" → 3 events; Venue = Letná → 29 of 60; Reset → "All 60 events shown." The URL follows the filters.
- **Phone width, first event:** at 390 px the first event row starts about 810 px from the top of the programme page (the teacher measured about 1580 px on the old version). What changed: the search and filter block is a closed `<details>` on phones (it stays open on desktop, and when the URL already contains filters), the header is no longer sticky on phones, spacing is smaller. The filters still work when opened (checked: Day 3 gives 20 of 60 events). The "Jump to Day 1/2/3" links exist and their targets resolve, but we did not test the scroll position after tapping them.

A bug found by this testing: after the first version of the filter script the day and venue filters showed "No events match" because the script compared the radio value with the wrong string ("all" instead of an empty value). Our first run did not catch it; the scenario test did. It is fixed and the tests above were re-run.

## 4. Known shortcomings

1. **Venue columns replaced.** The teacher said the two venue columns start at different times and do not align simultaneous events. We tried aligning the columns by start time (shared grid rows), but in our data the two venues rarely run at the same time (4 pairs of events share a start time and 14 pairs overlap, out of 60), so aligned columns left large empty gaps. We replaced the columns with one chronological list per day: simultaneous events now stand next to each other, and each event has a venue label (Letná Park / Výstaviště) and can be filtered by venue. Trade-off: the team's earlier two-column idea (events at both stages side by side) is gone, and each day is one long list.
2. **Mobile:** the first event is about 810 px down (was about 1580 px). Each day is a long list (20 events), so later events are still far down; jump links to each day help.
3. **End times are our own assumption.** `festival.xml` has only start times. Teacher feedback asked for end times, so every event now shows `start–end`. The end is the start plus a default duration per category (Workshop 90 min, Music 90, Art 90, Finale 90, Tech 60, Visual 60, Science 60, Talk 60, Event 60, Show 30), cut off at the next start time at the same venue. These durations were chosen by us, are not part of the original data, and can be wrong for individual events. They are stored in `js/data.js` and written into the pages, not in the XML.
4. **Late Day 2 sets:** events at Letná between 04:00 and 08:00 (including "Final Countdown Closing Set" and "Eclipse Finale") are probably wrong or very unusual for the festival; the shuttle runs only until 02:00. We kept the data as given and show a notice on the programme page. The data owner should check them.
5. **Data inconsistencies kept visible:** three event titles differ between the XML and the page (two with dash variants, one with the suffix "Talk"); the page title is shown. Performer P59 (Star Host) has no event; its page says so.
6. About 26 inline `style` attributes remain on `index.html` and `practical.html` (old content); they are not blocking.
7. `localStorage` is per browser; saved events do not sync between devices.
8. Fonts: system fonts only, so the headings look different on different systems.
9. Not tested: real phones (only emulated widths), Safari and Firefox, screen readers, keyboard-only walk-through of every page.

## 5. Use of AI and how we verified it

| Tool | Used for |
| ---- | -------- |
| Claude (Anthropic) | Reworked the site for this seminar: shared header and footer, performer and venue pages, search page and script, filters script, My Programme script, data merge script, test scripts, CSS additions, drafts of this document and of `project-specification.md` |
| Gemini / Nano Banana 2 | All images |

How outputs were verified:
- Data: a script compared `festival.xml` with the programme page (day, venue, performer, title) for all 60 events; differences are listed in section 4.
- Behaviour: scripted runs in headless Chrome for the scenarios in section 3, with numbers counted and compared to the data.
- Layout and accessibility: width measured at four sizes; axe and html-validate results are the tools' own output.
- Our own review: we read the generated pages in the browser. - Our own review: Beksultan opened the site on a MacBook in Safari. Liliana and Gulnaz opened and checked it on Windows in Chrome. We did not test on real phones.

What we accepted, changed or rejected:
- **Rejected:** keeping the carousel (teacher feedback) and Google Fonts (external dependency).
- **Changed after testing:** the filter script bug in section 3; the generated pages had unescaped `&`, unnamed landmarks and a filter form with no submit button.
- **Accepted:** the generated structure of performer and venue pages, because it comes from the data and tests showed it is consistent. We did not rewrite it by hand.
- **Corrected earlier claims:** Progress 03 said "mobile-first" and "same navigation everywhere"; both statements were not accurate (see section 2).

Limitations of AI use: the generated code passed our first manual look but contained the filter bug above; automated tests found it. Tests were written by the same tool that wrote the code, so they can share its blind spots; that is why we list what was not tested.
