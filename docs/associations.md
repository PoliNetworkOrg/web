# Published association registry

The association listing accepts the optional `extraLinks` field from the reviewed backend registry and falls back to the legacy `links` for older or malformed responses. Links use the same icon-only presentation as the legacy listing. Repeated links stay separate and keep their own accessible names and tooltips. Platforms without a dedicated icon use the globe. Public email remains a mail link.

The association cards keep the same layout as the public site: logo, name, description, and link icons.

## Upcoming events

`getUpcomingEvents` (`src/queries/associations.server.ts`) calls `web.associations.getUpcomingEvents`, which the published SDK does not type yet, through an untyped view of the same client; `src/lib/association-events.ts` validates each event and drops malformed ones. With a backend that lacks the procedure the call fails, the page logs it and shows no events section. The section "Prossimi eventi" ("Upcoming events") lists up to six approved events, soonest first (times in Europe/Rome, written in the page language); each links to `/associazioni?associazione=<id>#associazione-<id>` (`/en/associazioni…` in English), which opens and scrolls to that association. The event cards scroll horizontally when they do not fit in one row. The page text lives in `src/i18n/messages/{it,en}/associazioni.json`.

The Events tab on `/calendario` (`?vista=eventi`) reads the same public feed without the carousel limit. It uses the same board and dates as the academic tab, with event counts on the days that have events. Events appear on their start date in Europe/Rome. Select a marked day to open the day's schedule.

`pnpm test` runs the Node tests in `tests/` (including published payload parsing).

The public page links representatives to `/dashboard/associations` on `ADMIN_URL` (default `https://admin.polinetwork.org`). Registration, representative approvals, private evidence and draft content belong to the backend/admin portal; this website receives only the approved public version.

Reviewed external logo URLs are loaded by the browser as they are: the site has no server-side image optimizer, so it never fetches arbitrary remote images. Bundled static images keep their pre-resized copies.

## Companions and release

- Backend: PoliNetworkOrg/backend#186 (`feat/association-roles`, the portal, migration `0055_association_portal`) and PoliNetworkOrg/backend#158 (`feat/association-portal-extras`: programmes, campuses, contacts, events; migrations 0056–0059 once rebased on #186).
- Admin: PoliNetworkOrg/admin#210 (the portal at `/dashboard/associations`) and PoliNetworkOrg/admin#183 (the extras).
- Auth: PoliNetworkOrg/auth#116 (the association representative role).

The website stays compatible with the current backend response, so it can deploy first: without `extraLinks` the legacy `links` are rendered as today; without `getUpcomingEvents` there is no events section. With #186 the page renders the reviewed `extraLinks` (the legacy `links` keep only the first link of each platform, so they are not added on top); with #158 it also shows events. Once the backend SDK is republished with `extraLinks`, the registry fields and `getUpcomingEvents`, the untyped reads in `src/queries/associations.server.ts` can use the typed client.

Run `pnpm check`, `pnpm typecheck`, `pnpm build` and `pnpm test`. The backend tests cover publication gating, preservation of existing associations and numeric IDs. In staging, confirm existing associations, repeated platform links and labels, and logo display after content approval.
