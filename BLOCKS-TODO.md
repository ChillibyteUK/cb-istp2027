# ISTP 2027 — blocks to build

Source: Figma "ISTP 2027 - UX Design" → page "Main site wireframes - POST SIGNOFF COPY".
Frames reviewed (desktop): Home, About/What is ISTP, About/Representatives & Moderator (+ modal), Themes (collapsed / one open), Previous Summits, Registration (Open; Not-yet-open and Closed are state variants), Reference Documents, FAQ, Press, Contact, News, News (no-content), News Article, Accessibility.
Not reviewed in detail: Home menu dropdown frames, "Note for developers" sticky notes, Portal / Holding page / Archive pages.

## Decisions so far
- `hero` is now titled **Landing Hero** and `cta` **Landing CTA** (slugs now `cb-istp2027/landing-hero` / `cb-istp2027/landing-cta`; dirs and `src/blocks/*.css` renamed to match. CSS class names `.hero` / `.cta` kept — `.cta` is shared with the footer CTA. Saved content using the old names must be migrated.).
- The register CTA is **site-wide**: Site-Wide Settings → Footer (CTA Title / Link Text / Link URL / new tab), rendered by `footer.php` above the footer. Leave title and link empty to hide it.
- Inner pages use the new **Hero** block (`cb-istp2027/hero`): title (h1), intro (lede), optional button, murmuration checkbox. Built — the animation is `src/js/murmuration.js` → `js/murmuration.min.js`, loaded only on pages whose hero has it on.

## Existing blocks vs wireframes
| Block | Verdict |
|---|---|
| Landing CTA | Same markup as the site-wide CTA; keep for one-off in-page bands. |
| `title-text` | Mostly matches two-column heading-left / copy-right. Needs background colour support (wireframes alternate white / grey). |
| `icon-cards` | Partial: fits Contact cards, and Steps cards with a "STEP 1" eyebrow field. Not key facts strip or link cards (needs per-card URL + arrow). Extend with a link field / variant. (Refreshed from live — re-check.) |
| Landing Hero | Home only: logo, eyebrow, details, murmuration, button. |
| `banner` | No direct wireframe equivalent. Notice bar is a one-line strip — separate block. (Refreshed from live — re-check.) |

## Site chrome (theme templates, not blocks)
- [ ] Header: logo + nav (About▾, Themes, Registration, Contact▾, News) with dropdowns, mobile toggle, active-state underline (`header-landing.php` / `template-landing.php` now exist — check how they relate)
- [ ] Footer: partner logos, link columns, colophon — largely done; site-wide CTA added
- [ ] Sticky "Register now" bar on Registration page
- [ ] Breadcrumbs in page hero (FAQ, Ref Docs, Previous Summits) — `inc/utilities.php` has breadcrumbs

## Blocks

### Page-level / layout
- [x] **Page hero** (`hero`) — done; breadcrumb not yet added
- [ ] **Two-column text section** — `title-text` + background colour support
- [x] **Key facts strip** (`key-facts`) — done: repeater of icon + label + value; mobile stacks icon left, label eyebrow above value
- [ ] **Callout / notice bar** — icon + text + optional link (reply times, journalists notice, accessibility email, delegate-only docs, empty states)
- [x] **Section + text with image** (`text-media`, done — aspect options, image side, background colour, text link with animated arrow or button) — heading, paragraphs, "Read more", image (Home "About ISTP", About "UK as host")

### Cards / grids
- [ ] **Organiser cards** — logo, name, body, "Visit website"; 3-up desktop, accordion on mobile
- [ ] **Link cards ("Explore the section" / "Before you get in touch")** — icon + label + arrow, auto-fit grid
- [ ] **People grid (Representatives / Moderator)** — photo, country flag chip, name, role, organisation; click opens modal
- [ ] **Person modal** — native `<dialog>` (reuse `dialog.js`)
- [x] **Cards** (`cards`) — done: 3-col outlined white cards, numbered or icon, optional button; covers Steps, Sub-theme and Contact cards
- [ ] **Steps cards** — "STEP 1/2" + icon + text (Registration)
- [ ] **Contact cards** — icon, title, description, mailto link (Contact, Press office)
- [ ] **Summit cards (Previous summits)** — host image, year/country eyebrow, city–dates, theme, summary, external link, "Outcomes & reports" disclosure
- [ ] **Media assets grid** — thumbnail + label + download icon (Press)

### Themes
- [ ] **Main theme row** — "Main Theme" tag, title, summary, Read more
- [ ] **Sub-theme rows (numbered 1–3)** — number chip, title, description; expands to "Questions for discussion" list (Show more/less)
- [ ] **Home themes teaser** — main theme + 3 sub-theme cards + button

### News
- [ ] **News card**, **Featured news**, **News listing** (category pills, 3-col grid, pagination — no `archive.php` by design, use a page template or block with WP_Query)
- [ ] **Latest news (3-up)** — Home, Press, "Related articles" + "All news"
- [ ] **News empty state**
- [ ] **Article template** — back link, category, headline, standfirst, narrow body column, images + captions, pull quote, video, related downloads, share (`share` module exists) — likely `single.php` + editor styles

### Documents / FAQ / misc
- [ ] **Document list** — filter pills, cards with file icon, title, description, "PDF · size · date", download
- [ ] **FAQ** — "Jump to a topic" links, grouped accordions (`accordion.css` is opt-in)
- [ ] **Accordion / disclosure** — shared by FAQ, Organisers, Outcomes, Accessibility statement
- [ ] **Filter pills** — shared by documents + news

## Open questions
- Registration has three states (Not yet open / Open / Closed): date-driven setting in Site-Wide Settings, or manually swapped blocks?
- Flags on people cards: country field or image?
- Filtering on Ref Docs / News: client-side JS or WP query args?
- Mobile frames show different markup in places (organiser accordions, 2-col people grid) — confirm CSS-only.
