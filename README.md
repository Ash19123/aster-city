# The Amazing World of Aasritha

An explorable comic-book city (Aster City) that doubles as a portfolio.
React, TypeScript, Vite, Tailwind, Three.js / React Three Fiber, Zustand, Motion, React Hook Form and Zod.

## Run it

```powershell
npm install
```

```powershell
npm run dev
```

`npm test` runs the physics and auto-swing tests. `npm run build` writes the static site to `dist/`.

## Edit your content

| File | What it holds |
|---|---|
| `src/data/profile.ts` | Name, links, about, education, leadership, security, future goals |
| `src/data/projects.ts` | Project dossiers (add one object to add a project) |
| `src/data/skills.ts` | Ability cards and which projects use them |
| `src/data/achievements.ts` | Recognition |
| `src/data/locations.ts` | Location names and where they sit in the city |

Search `src/data` for `{P}` and `PLACEHOLDER` to find everything still to be filled in. The site hides them until they are filled in.

## Contact form

Copy `.env.example` to `.env.local` and set `VITE_FORM_ENDPOINT` (Formspree form URL, or
`https://api.web3forms.com/submit` plus `VITE_FORM_ACCESS_KEY`), then restart. Until then the button opens the
visitor's email app and the site says that nothing has been sent.

## Before publishing

- The Resume button is hidden. To show it, add a PDF you are happy to make public to `public/` and set `resume` in `src/data/profile.ts`.
- Check every placeholder.
- UncertaFace images use MUG500+ skull data (CC BY 4.0); keep the credit.

## How it is put together

- `src/systems/` physics (`SwingPhysics.ts`), collision, auto-swing (`MovementController.ts`), city layout, input actions. No rendering.
- `src/scenes/` and `src/components/city/` the 3D world. `src/components/character/` hero and camera.
- `src/components/projects/Sections.tsx` portfolio content, shared by the 3D panels and the classic view.
- `src/pages/` city and classic view. The 3D code only loads for the city.

The swing is a fixed-step (120 Hz) pendulum: gravity plus a rope that pulls but never pushes. Auto-swing drives the
same body, with some steering help and a "backpack booster" so it always arrives.

Add `?nowebgl` to the address to preview the no-3D fallback.
