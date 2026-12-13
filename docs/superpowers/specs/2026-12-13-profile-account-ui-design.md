# Profile and account UI pass

Date: 2026-12-13. Status: approved.

## Why

The profile (`/[username]`) and account (`/account`) pages work but look unfinished. On wide screens half of each page is empty, and the account form is a plain stack under heavy black rules. References come from Mobbin (Contra, Midjourney, Upwork, Pi, Air, Loom, Discord).

## Decisions

- **Profile top:** the badge and the name stay. A cover band goes above them, and the badge overlaps its bottom edge (Midjourney).
- **Cover:** the author uploads it in `/account`. Without a cover, the band shows a collage of the author's latest document covers (Contra showcase). Without any covers, it is a plain textured band. It is never empty.
- **API:** new nullable `profiles.cover_url`, returned with `avatarUrl` and nulled in the redacted private copy. Uploads reuse the `editor` purpose.
- **Account:** a visual pass plus small fixes, with no new features.
  - Identity at the top of the menu.
  - Grouped nav (Conta, Plataforma).
  - Wider content and thin rules.
  - Rows with the label on the left and the control on the right.
  - Theme picked by thumbnails.
  - The avatar URL field hides behind "Colar link".
  - The save bar no longer covers the form.

## Approaches considered

- **Showcase only:** needs no API change, but no personal image.
- **Banner only:** needs the API change, and is empty until the author uploads.
- **Fixed column (Upwork):** rejected, because it changes the top the owner likes.
- **Chosen:** banner with a showcase fallback.

## Out of scope

- Pinned works.
- Banner filters or textures.
- Books in the collage.
- Follower list pagination.
