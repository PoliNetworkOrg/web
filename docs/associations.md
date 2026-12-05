# Published association registry

The association listing accepts the optional `extraLinks` field from the reviewed backend registry. It validates the additive payload and keeps the existing `links` fallback for older backend deployments. Visible labels are shown only for repeated platforms and for platforms without an icon of their own (Twitch, "other", anything the site does not know yet); single links with an icon keep the icon-only look; an invalid `extraLinks` payload falls back to the legacy `links` for that association instead of emptying the list. Multiple entries for the same platform have their own visible labels, including unsupported platforms with a generic web icon. Public email remains a mail link.

## Programmes, campuses and contacts

The backend may add `programmes` and `campuses` (each `{ slug, nameIt, nameEn }`), `crossProgramme` and approved public `contacts` (`function`, `label`, `email`, optional `name` and `phone`). `src/lib/association-registry.ts` validates each field on its own: an absent field (current backend, or the published SDK types) or a malformed one is dropped, never the association. Names follow the page language (`nameEn` on English pages, `nameIt` when it is empty). The page offers "Tutti i corsi" and "Tutte le sedi" ("All programmes", "All campuses") filters only when some association lists them; options come from the published associations. Filters live in the URL (`?corso=…&sede=…`) and are applied on the server; an unknown value is ignored. A cross-programme association matches every programme; an association that lists nothing for a filtered dimension does not match it. Programmes, campuses and public contacts appear under the description.

## Upcoming events

`getUpcomingEvents` (`src/queries/associations.server.ts`) calls `web.associations.getUpcomingEvents`, which the published SDK does not type yet, through an untyped view of the same client; `src/lib/association-events.ts` validates each event and drops malformed ones. With a backend that lacks the procedure the call fails, the page logs it and shows no events section. The section "Prossimi eventi" ("Upcoming events") lists approved events soonest first (times in Europe/Rome, written in the page language); each links to `/associazioni?associazione=<id>#associazione-<id>` (`/en/associazioni…` in English), which opens and scrolls to that association. The page text lives in `src/i18n/messages/{it,en}/associazioni.json`.

`pnpm test` runs the Node tests in `tests/` (parsing and filters included).

The public page links representatives to `/dashboard/associations` on `ADMIN_URL` (default `https://admin.polinetwork.org`). Registration, representative approvals, private evidence and draft content belong to the backend/admin portal; this website receives only the approved public version.

Reviewed external logo URLs are loaded by the browser as they are: the site has no server-side image optimizer, so it never fetches arbitrary remote images. Bundled static images keep their pre-resized copies.

## Companions and release

- Backend: PoliNetworkOrg/backend#186 (`feat/association-roles`, the portal, migration `0055_association_portal`) and PoliNetworkOrg/backend#158 (`feat/association-portal-extras`: programmes, campuses, contacts, events; migrations 0056–0059 once rebased on #186).
- Admin: PoliNetworkOrg/admin#210 (the portal at `/dashboard/associations`) and PoliNetworkOrg/admin#183 (the extras).
- Auth: PoliNetworkOrg/auth#116 (the association representative role).

The website stays compatible with the current backend response, so it can deploy first: without `extraLinks` the legacy `links` are rendered as today; without `programmes`, `campuses` and `contacts` there are no filters or contacts; without `getUpcomingEvents` there is no events section. With #186 the page renders the reviewed `extraLinks` (the legacy `links` keep only the first link of each platform, so they are not added on top); with #158 it also shows filters, contacts and events. Once the backend SDK is republished with `extraLinks`, the registry fields and `getUpcomingEvents`, the untyped reads in `src/queries/associations.server.ts` can use the typed client.

Run `pnpm check`, `pnpm typecheck`, `pnpm build` and `pnpm test`. The backend tests cover publication gating, preservation of existing associations and numeric IDs. In staging, confirm existing associations, repeated platform links and labels, and logo display after content approval.
