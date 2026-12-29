# Web

PoliNetwork's public website, [polinetwork.org](https://polinetwork.org).

## Stack info

- [TanStack Start](https://tanstack.com/start) (React, server-rendered) on [Vite+](https://viteplus.dev), served by Nitro
- [Tailwind CSS](https://tailwindcss.com) with shadcn components
- TRPC to connect to backend

## Development

```sh
pnpm install
cp .env.example .env   # then fill in the IdP variables
pnpm dev               # http://localhost:3002
```

`pnpm build` writes the production server to `.output`; `pnpm start` runs it. `pnpm check`, `pnpm typecheck` and
`pnpm test` are what CI runs.

## Images

Photos and logos in `src/assets` are imported with `?img` and rendered with `Image` (`src/components/image.tsx`). The
site serves resized WebP copies that sit next to each file (`photo.640w.webp`…), not the file itself. They are written
by `pnpm images` and committed: list a new image in `scripts/optimize-images.mjs`, run the script, commit the copies.
Images uploaded from the admin dashboard (project and association logos) are shown as uploaded.

## Backend authentication

Backend calls are server-only (`src/lib/backend.server.ts`) and carry a service token for the `website` client (scope
`backend:public:read`): the backend refuses calls without one. These variables are required (see `.env.example`):

- `IDP_PUBLIC_URL`, and optionally `IDP_INTERNAL_URL` for in-cluster token requests
- `OAUTH_BACKEND_RESOURCE_URI`: the backend's resource identifier, the token's audience
- `OAUTH_WEBSITE_CLIENT_ID` and `OAUTH_WEBSITE_PRIVATE_JWK` (secret): the client and its private signing key as a JWK

The procedures and their types come from the `@polinetwork/backend` package, through the typed `trpc` client. When the
site needs a procedure or a field the installed version lacks, update the package once the backend releases it,
instead of copying the backend's shapes into the site.

## Contributing
If you are contributing, you may check [GUIDES.md](./GUIDES.md)

## Group links

The site links a group by its `joinUrl`, the permanent short URL (`https://polinet.cc/g/<code>`), and never by its
Telegram or WhatsApp invite: anyone could collect those from the pages. The functions in `src/queries/*.server.ts` pass on
only the fields the site shows, and leave out a group that has no short URL yet. Broken-link reports send the short URL
with the group's ID and platform. `tests/invite-links.test.mjs` starts the built site and fails if a page contains an
invite, so run `pnpm build` before `pnpm test`; without a build it is skipped (never in CI).

Links that editors write themselves (FAQs, projects, associations, events) are shown as written: use the group's short
URL there too. Public usernames such as `t.me/polinetwork` are fine.

## Freshman content

`/matricole` reads resources, Telegram links and the five selected FAQs from `web.freshman.getContent`
through the existing server-only website client. The route renders at request time so admin changes are
visible on subsequent page loads. Titles, introductory text, group headings and responsive layout remain fixed.
Cards resolve their icons from the backend's allowlist; empty destinations remain non-clickable placeholders.
FAQ answers are rendered as text in the existing accordion. If content cannot be loaded, the page keeps its
intro and displays an unavailable message instead of static fallback data.

This integration requires a running backend with the Freshman router and migration.

## Thanks page

`/ringraziamenti` reads `web.acknowledgements.list` at request time: the projects edited in the admin dashboard
(Web › Ringraziamenti), each with its people directly under it or in sections, and an optional tag under each name.
A project with sections is a full-width card with its sections side by side; one without is a narrower card in a
grid. A project's name links to the URL set for it in the dashboard, in both views; until an editor sets one it is
plain text. "Persona" groups people by name, ignoring spacing and case. Picking a person in the project view opens it
on them. When the backend can't be reached the page says so, and the consulting section stays.

Deploy the website, dashboard and [backend #199](https://github.com/PoliNetworkOrg/backend/pull/199) together. The
backend applies migration `0061_web_acknowledgement_projects` and replaces the procedures used by the earlier
website and dashboard.
