# NebulaPalooza 2026 – Project specification (updated for Seminar 5)

Team: Beisembayev Bexultan, Shagieva Liliana, Gulnaz Baizhaunova (ČZU Prague)

This document describes the festival website so that another team can review it. It is based on the Seminar 2 specification (`data/specification.md`) and states where the implementation differs from it.

## 1. Purpose and audience

NebulaPalooza is a fictional three-day "Sci-Art" festival in Prague, 4–6 June 2026, mixing live music with space and science activities. The website lets visitors learn what the festival is, find events, learn about performers and venues, save events to a personal list, and find practical information (tickets, transport, accommodation).

Target audience (from Seminar 2): families with children, college students and space enthusiasts. We have not tested the site with real members of this audience.

## 2. Venues and content

- **Letná Park** (outdoor): main stage, concerts, drone shows, water-rocket launches.
- **Výstaviště Praha** (indoor): workshops, science talks, painting masterclasses, technology fair.
- 60 performers and 60 events in `data/festival.xml` (validated by `data/festival.xsd`). Event categories used: Music 24, Workshop 7, Tech 7, Art 6, Science 5, Talk 5, Visual 2, Show 2, Event 1, Finale 1.
- The data has start times only. End times shown on the site are default durations per category assigned by the team (see `progress-04.md`).
- Tickets (site content, not in the XML): Day Pass €20 / 500 CZK; Full Cosmic Access (3 days) €49 / 1200 CZK.

## 3. Information architecture

| Page | Purpose |
| ---- | ------- |
| `index.html` | Introduction, countdown, highlights, overview of the three days |
| `programme.html` | Full schedule, one chronological list per day with venue labels; filter by day, venue, category; text search; save events |
| `performers.html` and `performers/P1…P60.html` | Directory and one profile page per performer with their events |
| `venues.html` | Two venues with facilities and their events |
| `search.html` | Results for the site-wide search (events, performers, venues, info) |
| `custom_list.html` | "My Programme": saved events with day, time, venue, performer |
| `practical.html` | Transport, accommodation, tickets, contact |

Every page has the same header (Home, Programme, Performers, Venues, Info, My Programme, search form) and the same footer. Deviation from Seminar 2: venues and practical information were one section there; they are now `venues.html` plus `practical.html`. This was added after the Seminar 3 feedback (venue details page).

## 4. Key scenarios

1. **Plan an evening.** Programme → choose day and venue (and optionally a category or a word) → save events → My Programme shows them with time and venue.
2. **Find a performer or topic.** Search from any page → results grouped by events, performers, venues, info → performer page → events → save.
3. **Prepare a visit** (not tested as a scenario): venues page and practical page for transport and tickets.

## 5. Functional requirements

- Filters on the programme combine (text AND category AND day AND venue), show a count that is announced to assistive technology, and are kept in the URL.
- Saved events are stored in `localStorage` of the visitor's browser (key `nebula.saved`, event ids); no account, no server.
- Search is case- and diacritics-insensitive and requires all typed words to match.
- Empty states: no filter match, no search result, empty My Programme each have a message.

## 6. Technical and quality requirements

- Purely client-side: HTML, CSS, JavaScript. No build step, no server, no external fonts or libraries. Opens from the file system.
- Data for scripts is in `web/js/data.js`, generated from `festival.xml` and the programme page.
- Semantic HTML, one `h1` per page, no skipped heading levels, `title`, `meta description` and `viewport` on every page, JSON-LD (`Event`, `Person`, `Place`) built from the same data as the visible content.
- Target: WCAG 2.0 AA. Checked with axe-core (A and AA rules) and html-validate; no screen-reader test.
- CSS is desktop-first with breakpoints at 1000 px and 680 px; no horizontal scrolling at 320–1280 px.
- Respects `prefers-reduced-motion`. No auto-moving content (the carousel was removed).

## 7. Known limitations (for reviewers)

- Each day is one long chronological list (20 events), so scrolling is needed; the venue is a label on each event, not a separate column.
- On a 390 px screen the first event is about 810 px down the programme page (filters are collapsed by default on phones).
- End times are assumptions, not data. Some Day 2 events at Letná start between 04:00 and 08:00; this looks like a data issue.
- Not tested on real phones, Safari, Firefox or with a screen reader.
- Saved events do not sync between devices.

## 8. Use of AI

Claude was used to generate the data files, page generation scripts, scripts and CSS, and drafts of the documents; Gemini / Nano Banana 2 for images. What was verified and how is described in `progress-04.md`.
