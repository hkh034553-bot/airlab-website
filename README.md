# AIR Lab website

The website of the Artificial Intelligence Research Lab, NED University: a React site (`src/`) with an Express and MongoDB backend (`server/`), deployed on Vercel.

## Run it

```bash
npm install
npm run dev               # website, API and a private local database: http://localhost:5190
npm run dev -- --fresh    # copy the public content from the live site again
npm run dev:live          # website only, showing the live site's content read-only
npm run build             # type-check and build into dist/
```

Nothing done under `npm run dev` reaches the live site. See `server/README.md` for the details.

## Deployments

- **Production** (`main`) runs the whole backend through `api/index.ts`.
- **Previews** (any other branch) show the live site's public content and refuse every write, so they cannot change the live database. See `server/src/preview.ts`.

## Where things are

| Path | What it holds |
|---|---|
| `src/content/site.ts` | Approved wording, research areas and contact details |
| `src/content/corrections.ts` | Fixes for records that are still wrong in the database |
| `src/content/dots.json` | The dot artwork, built by `node scripts/build-dots.mjs` |
| `src/lib/motion.ts` | Reveals, scroll progress, smooth scrolling and the logo intro |
| `src/components/PhotoStrip.tsx` | The lab photo slideshow in the hero |
| `src/components/Ribbon.tsx` | The announcement banner above the header; its text is set in the admin panel |
| `src/components/ApplyForm.tsx` | The application form, as a dialog and at `/apply` |
| `sheets-extension/Code.gs` | The "Update website" button for the lab's Google Sheet |

Visitors who ask their device for reduced motion get a still version of every page.
