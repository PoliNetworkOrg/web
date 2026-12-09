# Published association registry

The association listing accepts the optional `extraLinks` field from the reviewed backend registry and falls back to the legacy `links` for older or malformed responses. Links use the same icon-only presentation as the legacy listing. Repeated links stay separate and keep their own accessible names and tooltips. Platforms without a dedicated icon use the globe. Public email remains a mail link.

The association cards keep the same layout as the public site: logo, name, description, and link icons.

## Upcoming events

`getUpcomingEvents` (`src/queries/associations.server.ts`) calls `web.associations.getUpcomingEvents`, which the published SDK does not type yet, through an untyped view of the same client; `src/lib/association-events.ts` validates each event and drops malformed ones. With a backend that lacks the procedure the call fails, the page logs it and shows no events section. The section "Prossimi eventi" ("Upcoming events") lists up to six approved or cancelled events, soonest first (times in Europe/Rome, written in the page language); each links to `/associazioni?associazione=<id>#associazione-<id>` (`/en/associazioni…` in English), which opens and scrolls to that association. The event cards scroll horizontally when they do not fit in one row. The page text lives in `src/i18n/messages/{it,en}/associazioni.json`.

Cancelled events stay listed with an "Annullato" ("Cancelled") badge and a struck-through title until they would have ended. Co-organizing associations are named next to the owner ("con …"). Venues are free text; `campus` is still read but the backend sends `null`. Fields an older backend lacks default to an approved event without co-organizers.

The dedicated `/eventi` page uses the same public feed without the carousel limit. The month calendar sits above a chronological list of event cards. Selecting a marked day filters the list. Selecting it again or clearing the date restores the full list. The academic calendar remains a separate page.

`pnpm test` runs the Node tests in `tests/` (including published payload parsing).

The public page links representatives to `/dashboard/associations` on `ADMIN_URL` (default `https://admin.polinetwork.org`). Registration, representative approvals, private evidence and draft content belong to the backend/admin portal; this website receives only the approved public version.

Reviewed external logo URLs are loaded by the browser as they are: the site has no server-side image optimizer, so it never fetches arbitrary remote images. Bundled static images keep their pre-resized copies.

## Companions and release

- Backend: PoliNetworkOrg/backend#186 (`feat/association-roles`, the portal, migration `0062_association_portal`) and the calendar events (`feat/association-events`, migration `0063_association_events`, `web.associations.getUpcomingEvents`).
- Admin: PoliNetworkOrg/admin#210 (the portal at `/dashboard/associations`) and the calendar events (`feat/association-events`).
- Nothing changes in PoliNetwork Auth: representatives act through their approved representation.

The website stays compatible with the current backend response, so it can deploy first: without `extraLinks` the legacy `links` are rendered as today; without `getUpcomingEvents` there is no events section. With #186 the page renders the reviewed `extraLinks` (the legacy `links` keep only the first link of each platform, so they are not added on top); with the events backend it also shows the calendar. Once the backend SDK is republished with `extraLinks` and `getUpcomingEvents`, the untyped reads in `src/queries/associations.server.ts` can use the typed client.

Run `pnpm check`, `pnpm typecheck`, `pnpm build` and `pnpm test`. The backend tests cover publication gating, preservation of existing associations and numeric IDs. In staging, confirm existing associations, repeated platform links and labels, and logo display after content approval.
