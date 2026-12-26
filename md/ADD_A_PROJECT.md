# How to add a project

You only touch two places. No pages or components.

## 1. Add the images
Create a folder `apps/public/public/projects/<slug>/`, for example `apps/public/public/projects/my-city-map/`.
Put your screenshots in it: `cover.webp`, `01.webp`, `02.webp`, ...

- Best size: 1920x1080 (16:9). `.png`, `.jpg` and `.webp` all work.
- Keep each file under about 1 MB.
- File names are case-sensitive: `Cover.PNG` is not `cover.png`.

On GitHub: **Add file → Upload files**, then drag the whole `public` folder into the `apps/public` folder.

## 2. Add one entry
Open `apps/public/src/content/projects.ts` and paste this inside `entries = [ ... ]`.
Replace every value with your real content.

```ts
  {
    slug: "my-city-map",            // same as the folder name: a-z, 0-9, hyphens
    category: "map",                // "game", "map" or "system"
    layers: ["world"],              // any of "world", "systems", "interface"
    thumbnail: "cover.webp",        // optional
    gallery: ["01.webp", "02.webp"], // optional
    // mapUrl: "https://www.roblox.com/games/...",  // optional: your real link
    featured: true,                 // optional: show on the homepage (first 3)
    order: 1,                       // optional: lower comes first
    text: {
      id: { title: "Judul", summary: "Satu kalimat.", body: "Cerita lengkap.", features: ["Fitur"] },
      en: { title: "Title", summary: "One sentence.", body: "The full story.", features: ["Feature"] },
    },
  },
```

`features` is optional. To describe an image for screen readers, write
`{ file: "01.webp", alt: { id: "Pusat kota", en: "City centre" } }` instead of `"01.webp"`.

## 3. Publish
Upload to a **new branch**, open the Vercel preview, check it, then merge into `main`
(anything on `main` goes live immediately).

## What happens by itself
- The card, the detail page (`/id/work/<slug>` and `/en/work/<slug>`) and previous/next links appear.
- On the Works page it lands in the Maps, Systems or Games section, according to `category`.
- The three sample entries disappear once you add one real project.
- A `game` card opens a popup with "View project details", plus "Play game" when `mapUrl` (the Roblox link) is set.
- `map` and `system` cards open their detail page directly.

## If the build fails
Read the Vercel build log for `Portfolio data problem`. It names the wrong slug or missing file.
A missing language or misspelled field shows up as a TypeScript error with the line number.
