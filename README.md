# SLAY AWARDS 2026 — frontend prototype

## Run locally
1. Install Node.js (18+).
2. In this folder run `npm install`.
3. Run `npm run dev`.
4. Open the local URL shown by Vite.

## Included
- Responsive React + Vite website.
- Hero, nominees gallery, eight nomination cards, voting explainer, about/footer.
- Nomination detail modal with candidate list.
- Candidate profile modal.
- Demo vote selection stored in this browser's `localStorage`.

## Important before public launch
This is a frontend prototype. Demo votes are stored only in the visitor's browser and are NOT secure or shared between visitors. Before publishing a real public vote, connect Supabase (database + server-side validation / RLS), decide the voting rules, and add authentication or another anti-abuse mechanism.

## Replace nominee data
Edit `nominees` in `src/App.jsx`. Add each portrait to `public/images/` and set its `image` field, then update `name` and `about`. The first uploaded portrait is included as `public/images/nominee-01.webp`.
