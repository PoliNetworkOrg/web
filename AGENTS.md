# Agent instructions

## Git commits

Use Conventional Commits for every commit message:

```text
<type>[optional scope][!]: <description>
```

Choose an accurate type such as `feat`, `fix`, `docs`, `refactor`, `test`,
`build`, `ci`, or `chore`. Add a body when the change needs context. Mark
breaking changes with `!` or a `BREAKING CHANGE:` footer.

## Pull requests

- Never make a PR unless the developer explicitly asks you to do so.
- Conventional commit titles, plain language: `fix(web): new threads no longer spike CPU`.
- Body: the problem in a sentence or two, then how you fixed it. In Verification, list your proof (including ephemeral repro output or captures); End with the model and harness that did the work.
- UI changes need before/after images; motion or timing needs a short video. Upload PR evidence to GitHub—never commit PR-only screenshots or assets.
- One request is one PR. Split only when asked.
- When babysitting: in T3code, call `watch_pull_request` and end your turn. Do not poll or sleep. Verify each bot finding against the source, fix real ones, dismiss false positives with a written reason. Stay quiet when nothing is new; stop when bots are green on the latest commit.

## Framework

The site runs on [TanStack Start](https://tanstack.com/start) (React, file routes in `src/routes`) built with Vite+.
Its APIs change often: read the guides shipped with the installed version before writing code, under
`node_modules/@tanstack/*/skills/` (start with `react-start` and `router-core`).

- Every component runs on the server and in the browser. Code that must stay on the server (the backend client, the
  environment, secrets) lives in `*.server.ts` files, which the build refuses to put in the browser bundle, and is
  reached through the server functions in `src/queries/functions.ts`.
- A route loads its data in `loader` by calling a server function, sets its `<head>` with `pageMeta` from
  `src/lib/seo.ts`, and answers 404 by throwing `notFound()` from the loader.
- Import images with `?img` and render them with `Image` from `src/components/image.tsx`; link inside the site with
  `Link` from `src/components/link.tsx`.
- The site is in Italian and English: no visible text is written in a component, it goes in the messages under
  `src/i18n/messages/{it,en}/`. See "How to write text for the site" in `GUIDES.md`.
- After adding or replacing a photo in `src/assets`, list it in `scripts/optimize-images.mjs` and run `pnpm images`.

## Docs

- [docs/associations.md](docs/associations.md): the published association registry
