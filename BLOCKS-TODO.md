# ISTP 2027 — blocks to build

Source: Figma "ISTP 2027 - UX Design" → page "Main site wireframes - POST SIGNOFF COPY".
Frames reviewed (desktop): Home, About/What is ISTP, About/Representatives & Moderator (+ modal), Themes (collapsed / one open), Previous Summits, Registration (Open; Not-yet-open and Closed are state variants), Reference Documents, FAQ, Press, Contact, News, News (no-content), News Article, Accessibility.
Not reviewed in detail: Home menu dropdown frames, "Note for developers" sticky notes, Portal / Holding page / Archive pages.

## Decisions so far
- **One design.** The earlier Classic/Refined switch (Site-Wide Settings → Design, `?design=`) has been retired and the refined styling is canon, folded into the files that own it: each block's styling lives in `src/blocks/{slug}.css`, and `src/css/design.css` (last import in `theme.css`) holds only the cross-cutting rules (block-title weight/size, the teal band colour and murmuration watermark `img/murmuration-watermark.svg`, the Latest News band, section rhythm). Palette additions: teal-50/100/600/900, navy-700, amber-50. Footer Logos has a "Colour logo" field used by the Logo Strip block.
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
- [ ] **Delegate portal** — Phase 1 done (shared-password gate under /portal/, login, own header/footer, portal menu location, lockdown; see `inc/portal.php`). Delegate Notices block done (`delegate-notices`). Programme block done (`programme`: day tabs, timed events, people bios). Next: Visit Cards, Address & Map, remaining Summit Information pages, mobile.
- [ ] Breadcrumbs in page hero (FAQ, Ref Docs, Previous Summits) — `inc/utilities.php` has breadcrumbs

## Blocks

- [x] **Title, Text & Card** (`text-card`) — done: title + text left, one outlined card right (Press enquiries / Press office)

### Page-level / layout
- [x] **Page hero** (`hero`) — done, incl. breadcrumbs on sub-pages
- [ ] **Two-column text section** — `title-text` + background colour support
- [x] **Key facts strip** (`key-facts`) — done: repeater of icon + label + value; mobile stacks icon left, label eyebrow above value
- [ ] **Callout / notice bar** — icon + text + optional link (reply times, journalists notice, accessibility email, delegate-only docs, empty states)
- [x] **Section + text with image** (`text-media`, done — aspect options, image side, background colour, text link with animated arrow or button) — heading, paragraphs, "Read more", image (Home "About ISTP", About "UK as host")

### Cards / grids
- [ ] **Organiser cards** — logo, name, body, "Visit website"; 3-up desktop, accordion on mobile
- [x] **Explore** (`explore`, done: automatic from the page hierarchy — parent lists children, child lists parent + siblings — or a manual list; optional per-page "Page icon") — was: Link cards ("Explore the section" / "Before you get in touch") — icon + label + arrow, auto-fit grid
- [x] **Person post type** (`person`, taxonomy `person_role`: Representative, Moderator) + **People block** (hand-picked; card + modal shared via `cb_istp2027_person_card()`) — done
- [x] **People by Role** (`people-by-role`, done: groups from `person_role` in chosen order, each person opens the bio modal)
- [ ] **People grid (Representatives / Moderator)** — photo, country flag chip, name, role, organisation; click opens modal
- [x] **Person modal** — done, native `<dialog>` via `dialog.js`
- [x] **Cards** (`cards`) — done: 3-col outlined white cards, numbered or icon, optional button; covers Steps, Sub-theme and Contact cards
- [ ] **Steps cards** — "STEP 1/2" + icon + text (Registration)
- [x] **Contact cards** — done via `icon-cards` (Card layout: icon above, outlined; per-card link incl. mailto:/tel:) — was: Contact cards — icon, title, description, mailto link (Contact, Press office)
- [x] **Previous Summit Cards** (`previous-summits`, done — single-use block; nested documents repeater) — was: Summit cards (Previous summits) — host image, year/country eyebrow, city–dates, theme, summary, external link, "Outcomes & reports" disclosure
- [x] **Image Cards** (`image-cards`) — done: 2 or 3 columns, image, optional `meta · meta`, title, optional subtitle, short intro (portal visit options / hotel details)
- [x] **Map** (`map`) — done: 50:50, title (h2) and address (rich text) left, Google embed right, background colour support; only google.com/maps/embed links are accepted
- [ ] **Media assets grid** — thumbnail + label + download icon (Press)

### Themes
- [x] **Main theme row** + **Sub-theme rows** — covered by `text-reveal` (Title & Text Reveal: tag/number badge, hidden lead-in + icon list under Read more / Show less) — was: Main theme row — "Main Theme" tag, title, summary, Read more
- [ ] **Sub-theme rows (numbered 1–3)** — number chip, title, description; expands to "Questions for discussion" list (Show more/less)
- [ ] **Home themes teaser** — main theme + 3 sub-theme cards + button

### News
- [x] **News card**, **Featured news**, **News listing** — done: `news-featured` (pinned/sticky post), `news-listing` (category pills, grid, pagination, Ajax via REST with no-JS fallback), shared card in `inc/news.php`; `home.php` renders the posts page's blocks like a normal page
- [x] **Latest news (3-up)** (`latest-news`, done: 3 newest posts, excerpt toggle, All news button to the posts page) — — Home, Press, "Related articles" + "All news"
- [x] **News empty state** — done: banner-style notice in `news-listing` when there are no posts
- [x] **Article template** — done: `single.php` (narrow column: back link, category chip, title, date, excerpt as standfirst, featured image + caption, body, share row, Related articles), `inc/article.php` (post editor limited to paragraph, h2/h3, image, list, quote = pull quote, file = related downloads, Vimeo; core video disabled), `vimeo` block

### Documents / FAQ / misc
- [ ] **Document list** — filter pills, cards with file icon, title, description, "PDF · size · date", download
- [x] **FAQ** (`faq`) + **FAQ Jump Links** (`faq-jump-links`) — done: per-topic block with closed accordions; jump links filled from the page's FAQ blocks
- [ ] **Accordion / disclosure** — shared by FAQ, Organisers, Outcomes, Accessibility statement
- [ ] **Filter pills** — shared by documents + news

## Open questions
- Registration has three states (Not yet open / Open / Closed): date-driven setting in Site-Wide Settings, or manually swapped blocks?
- Flags on people cards: country field or image?
- Filtering on Ref Docs / News: client-side JS or WP query args?
- Mobile frames show different markup in places (organiser accordions, 2-col people grid) — confirm CSS-only.
