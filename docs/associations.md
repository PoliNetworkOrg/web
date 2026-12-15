# Published association registry

The association listing accepts the optional `extraLinks` field from the reviewed backend registry and falls back to the legacy `links` for older or malformed responses. Links use the same icon-only presentation as the legacy listing. Repeated links stay separate; one with its own label is named "Platform: label". Platforms without a dedicated icon use the globe. Public email remains a mail link.

The association cards keep the same layout as the public site: logo, name, description, and link icons.

## Upcoming events

`getUpcomingEvents` (`src/queries/associations.server.ts`) calls `web.associations.getUpcomingEvents`, which the published SDK does not type yet, through an untyped view of the same client; `src/lib/association-events.ts` validates each event and drops malformed ones. With a backend that lacks the procedure the call fails with NOT_FOUND: the server warns once and the page shows no events section. The section "Prossimi eventi" ("Upcoming events") lists up to six approved or cancelled events that are not over yet, soonest first, an event in progress marked "In corso" ("Happening now") and a multi-day one with its dates (times in Europe/Rome, written in the page language). An association's event links to `/associazioni?associazione=<id>#associazione-<id>` (`/en/associazioni…` in English), which opens and scrolls to that association. PoliNetwork's own events, which the Direttivo creates from the dashboard, come with `associationId: null` and `associationName` "PoliNetwork": they are listed with the name and no link. The event cards scroll horizontally when they do not fit in one row. The page text lives in `src/i18n/messages/{it,en}/associazioni.json`.

Cancelled events stay listed with an "Annullato" ("Cancelled") badge and a struck-through title until they would have ended. Co-organizing associations are named next to the owner ("con …"). Venues are free text, shown next to "Online" for an online event that has one; `campus` is still read but the backend sends `null`. "Today" and "in progress" come from the server's clock, so the page reads the same before and after hydration.

The dedicated `/eventi` page uses the same public feed without the carousel limit. The month calendar sits above a chronological list of event cards. The list shows each event once, under the first day it takes place on from today, so an event in progress sits under today. The calendar marks every day an event takes place on, a multi-day event on each of its days. Selecting a marked day lists every event on that day. Selecting it again or clearing the date restores the full list. The academic calendar remains a separate page.

`pnpm test` runs the Node tests in `tests/` (including published payload parsing).

The public page links representatives to `/dashboard/associations` on `ADMIN_URL` (default `https://admin.polinetwork.org`). Registration, representative approvals, private evidence and draft content belong to the backend/admin portal; this website receives only the approved public version.

Reviewed external logo URLs are loaded by the browser as they are: the site has no server-side image optimizer, so it never fetches arbitrary remote images. Bundled static images keep their pre-resized copies.

## Companions and release

- Backend: PoliNetworkOrg/backend#186 (`feat/association-roles`, the portal, migration `0062_association_portal`) and the calendar events (`feat/association-events`, migration `0063_association_events`, `web.associations.getUpcomingEvents`).
- Admin: PoliNetworkOrg/admin#210 (the portal at `/dashboard/associations`) and the calendar events (`feat/association-events`).
- Nothing changes in PoliNetwork Auth: representatives act through their approved representation.

Deploy order: PoliNetworkOrg/backend#201, then PoliNetworkOrg/admin#226, then this website. The website reads the current backend response without failing (without `extraLinks` the legacy `links` are rendered as today; without `getUpcomingEvents` there is no events section), but `/eventi` is in the header and the sitemap and would only say that events are unavailable, so it goes last. With #186 the page renders the reviewed `extraLinks` (the legacy `links` keep only the first link of each platform, so they are not added on top); a link whose label only repeats its platform, as the imported ones do ("website", "telegram"), is named after the platform. Once the backend SDK is republished with `extraLinks` and `getUpcomingEvents`, the untyped reads in `src/queries/associations.server.ts` can use the typed client.

Run `pnpm check`, `pnpm typecheck`, `pnpm build` and `pnpm test`. The backend tests cover publication gating, preservation of existing associations and numeric IDs. In staging, confirm existing associations, repeated platform links and labels, and logo display after content approval.
