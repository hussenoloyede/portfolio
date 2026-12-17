# Portfolio

My personal portfolio site, built with Next.js. It follows a "talking-video portfolio" design: a hero with a short intro video, then one section each for about, skills, work, certifications, experience, achievements and contact.

Status: in progress. The public page and the admin panel both work on my PC. Content lives in a PostgreSQL database and is edited at `/admin`, behind GitHub sign-in. Certifications and Achievements still use plain first-version layouts. The site deploys to Vercel from the `main` branch. The list under "What comes next" says what is still to build.

## Rules I hold the site to

- Nothing on screen is made up. Every line traces back to my GitHub, my LinkedIn, a project's own docs, or something I typed into the admin panel.
- Every section is always on the page. A section with no entries says so in one honest line.
- A button only exists when its link exists.

## Run it locally

You need Node.js 20.9 or newer (I use 22) and Docker Desktop for the database.

```
copy .env.example .env.local
docker compose up -d --wait
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Then open http://localhost:3000. The admin panel is at http://localhost:3000/admin and needs the sign-in settings described under "Admin sign-in" below.

Without a `DATABASE_URL` the public page still runs: it shows the starting content from `src/lib/seed-data.ts`, and the admin panel is unavailable.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build, with type checking |
| `npm run start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm run db:generate` | Writes a new SQL migration file after `src/db/schema.ts` changes |
| `npm run db:migrate` | Applies the migration files in `drizzle/` to the database |
| `npm run db:seed` | Adds the starting content and the logo library. It leaves existing content alone unless run with `-- --reset` |
| `npm run db:deploy` | Run by Vercel before each build: migrations, then the seed. Does nothing outside a production build |

## Environment variables

`.env.example` lists every name. Real values go in `.env.local` on my PC and in Vercel's settings for the live site. Neither is in the repo.

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. Locally it points at the Docker container from `compose.yaml` |
| `AUTH_SECRET` | Random string that signs the session cookie. `npx auth secret` creates it |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | From the GitHub OAuth app used for sign-in |
| `ADMIN_GITHUB_ID` | My numeric GitHub user id. The only account allowed in |
| `BLOB_READ_WRITE_TOKEN` or `BLOB_STORE_ID` | Vercel Blob storage, set by Vercel when a store is connected. Empty on my PC, where uploads go to `.data/uploads` |

## Sections

| # | Section | What it shows | State |
| --- | --- | --- | --- |
| | Hero | A short looping intro video of my 3D character, my name, role and one line about how I work. A round button switches the voice on and off | Done |
| 01 | About | Summary and links, an ID card on a lanyard that swings in and flips, quick facts | Done |
| 02 | Skills | A periodic table of the tools I have used in a project that is in a repo. Pick a family to dim the rest; hover a tile to see its logo | Done |
| 03 | Work | An expanding gallery: one project open, the rest folded into spines. Each project has its status, real links, and a screenshot or a drawing labelled "Illustrative UI" | Done |
| 04 | Certifications | Certificates, each with its issuer, date, a link to the credential and the certificate file | Plain version. Empty state until I add entries |
| 05 | Experience | Education and experience on one path. The line draws itself as the page scrolls, and it ends with what I am looking for next | Done |
| 06 | Achievements | Proud moments: competitions, awards, events, each with an optional picture and certificate | Plain version. Empty state until I add entries |
| 07 | Contact | LinkedIn and GitHub links, and a form that sends me a message. Without a database the form is left out | Done |

## The admin panel

`/admin` is where I change the site without touching code. Nothing on the public page links to it.

| Page | What I can do there |
| --- | --- |
| Messages | Read what people sent through the contact form, reply by email, mark as read, delete |
| Profile and bio | Name, role, tagline, bio, quick facts, GitHub and LinkedIn links, email and phone (each hidden unless I tick its box), résumé PDF, ID card photo and text |
| Skills | Add, edit, reorder, hide, delete. A search box looks through about 3,700 brand logos and one click picks a logo. I can also upload my own image or use a line icon |
| Projects | Title, description, features, tech stack (tick boxes of my skills), status, GitHub and live demo links, up to six screenshots |
| Education and experience | Entries with start and end dates. The timeline sorts itself by start date, so a new 2023 entry lands beside the other 2023 entry |
| Certifications | Title, issuer, date, credential link, certificate file (PDF or image) |
| Proud moments | Title, caption, description, picture, certificate file |

### Admin sign-in

Sign-in uses Auth.js (the `next-auth` package, version 5) with GitHub as the only provider.

- `src/auth.ts` compares the numeric id of the GitHub account with `ADMIN_GITHUB_ID`. Any other account is refused before a session is created and sees "Not allowed".
- Every admin page calls `requireAdmin()` and so does every Server Action except the contact form's, because a Server Action is a public HTTP endpoint and can be called without visiting the page.
- To set it up: create an OAuth app at GitHub > Settings > Developer settings > OAuth Apps with the callback URL `http://localhost:3000/api/auth/callback/github`, then put its client id and secret in `.env.local`, run `npx auth secret`, and set `ADMIN_GITHUB_ID` to the `id` shown at `https://api.github.com/users/<username>`.

### How a save reaches the public page

The home page is prerendered and its database read is cached under the tag `content` (`src/db/queries.ts`). Each save is a Server Action: it checks the session, validates the form with Zod, writes to the database, then calls `updateTag("content")`. The next request for the home page reads fresh data. No rebuild and no redeploy.

### The contact form

`src/app/contact-actions.ts` receives the form. It is the one Server Action open to everyone, so all it can do is add a row to the `messages` table.

- Name, email and message are checked again on the server, with a length limit on each.
- A hidden field catches simple spam bots: people never see it, and a message that fills it in is dropped.
- At most 20 messages are accepted per hour, from everyone together, so a script can't fill the database. No visitor address is stored.
- Messages are read at `/admin/messages`. No email is sent when one arrives.

### Uploads

- Accepted: PDF, PNG, JPEG and WebP, up to 4 MB each. Vercel refuses request bodies over 4.5 MB, so the cap sits just under that.
- The type is decided from the file's first bytes, not from its name. A renamed `.exe` is refused (`src/lib/uploads.ts`).
- File names are cleaned and given a random prefix. Files go to Vercel Blob on the live site and to `.data/uploads` on my PC (`src/lib/storage.ts`).

## Deploying

The site runs on Vercel, in the Singapore region (`sin1`, set in `vercel.json`). Every push to `main` deploys.

- Database: Neon Postgres, added through Vercel's Storage tab. It sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
- Files: a public Vercel Blob store, also from the Storage tab.
- Sign-in: a separate GitHub OAuth app for the live address, with its own `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` and `AUTH_SECRET`, typed into Vercel's Environment Variables.
- `vercel.json` sets the build command to `npm run db:deploy && npm run build`. `scripts/deploy-db.ts` applies new migrations and runs the seed on production builds only, so the live database never needs its address copied to my PC.
- The live database starts with the content in `seed-data.ts`. What I enter in the admin on my PC stays in my local database.

## How the code is laid out

| Path | Contents |
| --- | --- |
| `src/app/layout.tsx` | Root layout: fonts, metadata, global CSS |
| `src/app/page.tsx` | The home page. Loads the content and hands each section its part |
| `src/app/globals.css` | Design tokens (colours, easing, gutter), shared classes, reveal-on-scroll |
| `src/components/Navigation.tsx` | Floating nav, active-section indicator, progress bar, phone menu |
| `src/components/SmoothScroll.tsx` | Starts Lenis smooth scrolling |
| `src/components/hero/` | The hero. `HeroVideo.tsx` plays the clip and handles the voice |
| `scripts/build-hero-assets.py` | Turns the raw intro video into the looping hero clip and its stills |
| `public/hero/` | The files that script writes |
| `src/components/sections/` | One file per section |
| `src/components/ui/` | Small shared pieces: section heading, empty state, reveal observer, `TechLogo` |
| `public/logos/` | Brand logos for the starting skills, with their licence files |
| `src/db/schema.ts` | The database tables, written with Drizzle ORM |
| `drizzle/` | SQL migration files generated from the schema |
| `src/db/client.ts`, `src/db/queries.ts` | The database connection, and the one cached read the public page makes |
| `scripts/seed.ts` | Fills an empty database with the starting content and the logo library |
| `scripts/deploy-db.ts`, `vercel.json` | What Vercel runs before each build, and the Vercel settings kept in the repo |
| `compose.yaml` | The local PostgreSQL container |
| `src/lib/content.ts` | The TypeScript types for all content, `buildContent()` and `getContent()` |
| `src/lib/seed-data.ts` | The starting content |
| `src/auth.ts`, `src/lib/admin.ts` | GitHub sign-in, and `requireAdmin()` |
| `src/lib/uploads.ts`, `src/lib/storage.ts` | Upload checks, and where files are stored |
| `src/app/uploads/` | Serves files from `.data/uploads` on my PC |
| `src/app/admin/` | The admin panel. `(panel)/` holds one folder per section: a list page, a form, and `actions.ts` with its Server Actions. `_components/` and `_lib/` hold what the forms share |
| `src/lib/hooks.ts` | `useScrollProgress`: how far the page has scrolled through an element |
| `src/lib/placeholders.ts` | Labelled dummy entries for layout checks on my own PC. They appear only when `SHOW_PLACEHOLDERS=1` is set, which never happens on the live site |
| `src/fonts/` | The three fonts and their licence |

Server and client components: most components render on the server and reach the browser as plain HTML. The ones that need the browser for state, hover or scroll (`Navigation`, `SmoothScroll`, `RevealObserver`, `HeroVideo`, `IdCard`, `Skills`, `Work`, `Experience`, `ContactForm`, and the admin forms) each start with `"use client"`.

The admin has its own stylesheet and its own components, so none of its code is sent to visitors of the public page.

## Rebuilding the hero video

The hero clip is made from one source file, `inputs/intro.mp4`: a short video of the character standing on a plain white backdrop. The `inputs` folder is not in the repo.

```
python scripts/build-hero-assets.py
```

It needs Python 3 with numpy, and ffmpeg on the PATH. The script:

1. finds the figure and crops tightly around it, in a 4:5 shape
2. scales the crop to 768 x 960 and pushes the off-white backdrop to pure white
3. cross-fades the last moments into the first, picture and sound, so the loop has no jump and no click
4. writes `public/hero/hero.webm` and `hero.mp4`
5. writes the stills: `hero-poster.jpg`, `portrait-bust.webp` (the character's head and shoulders) and `public/og.jpg`
6. crops my photo, `inputs/Hussein.png`, to the ID card's frame and writes `portrait-photo.webp`

On the page the video is blended with `mix-blend-mode: multiply`, which is why a pure white backdrop matters: white leaves the page colour unchanged, so only the figure shows.

How the voice behaves: browsers block sound until a visitor interacts with the page. The video starts silently, the voice switches on at the first click, key press or touch, and it pauses whenever the hero is mostly scrolled out of view. Visitors who ask their device for reduced motion see a still image until they press the button.

## Design system

- Colours: warm off-white paper `#f4f2ee`, white cards, near-black ink `#0d0d0d`, and greys. No accent colours.
- Type: Inter Tight for headings and text, JetBrains Mono for small labels and numbers, and Instrument Serif italic for the single word "Next" that ends the timeline.
- Motion: CSS transitions, `IntersectionObserver` and Lenis for smooth scrolling. No other animation library. People who set "reduce motion" on their device get a still page.

## Credits and licences

- Fonts: Inter Tight, Instrument Serif and JetBrains Mono, all under the SIL Open Font License 1.1. The files are the Latin subsets from the Fontsource project. Licence text: `src/fonts/LICENSE.txt`.
- Brand logos in `public/logos/`: the "original" versions from Devicon (MIT licence) and two from Simple Icons (CC0). Each logo belongs to its owner and is shown only to name the tool. Details and licence files: `public/logos/README.md`.
- The admin's logo search reads from a table that `scripts/seed.ts` fills from the `devicon` (MIT) and `simple-icons` (CC0) npm packages. Both are development dependencies: the public page never loads them.
- Line icons for skills with no brand logo (SQL, EF Core, Spring Modulith, managed identity, xUnit, Testcontainers, wireframing) are drawn in `src/components/ui/TechLogo.tsx`.
- Design direction: the "Build your own talking-video portfolio" guide by @SL_Tech_Journal.

## What comes next

1. The other full section components: ink-flood certifications list, pinned achievements gallery
2. Real screenshots for the work gallery, in place of the illustrative drawings
3. Quality checks: accessibility, performance, phone layouts
