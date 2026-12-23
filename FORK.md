# Parsec

Parsec is a fork of [It's a Plan](https://github.com/croffasia/itsaplan)
(itsaplan), licensed under AGPL-3.0.

Modified since October 2026 by nafdo. Based on itsaplan v2.1.0. Notable
changes:

- Rebranding from "It's a Plan" to "Parsec". Since v2.0 upstream derives the
  product name from one place, so the fork sets it there: `APP_NAME` in
  `apps/web/src/utils/app.ts` (web, manifest, sidebar), `PRODUCT_NAME` and
  `PRODUCT_EMAIL_LOGO` in `packages/auth/src/mail.ts` (email site name and
  logo when the God settings leave them empty), the API title and health
  name in `apps/api/src/app.ts`, the passkey name in
  `packages/auth/src/index.ts`, and the product mark
  (`apps/web/src/ce/BrandMark.tsx`, `ParsecMark.tsx`). The logo, favicon,
  Apple and PWA icons are ours (`apps/web/public/`, `src/app/favicon.ico`).
  Brand sources are in `assets/parsec/`.
- Emails use upstream's template system (`packages/mailer/src/templates`).
  The fork only changes its default layout (`DEFAULT_HTML` and `DEFAULT_CSS`
  in `templates/layout.ts`) to the Parsec look modelled on Plane's email
  templates: dark header with the logo, a white card with the content,
  button and fallback link, and a footer. God can still replace it in God
  mode under Email. The logo is `apps/web/public/parsec-email-logo-v2.png`.
- The CLA workflow is removed: it asks contributors to sign upstream's
  Contributor License Agreement, which does not apply to this fork. The
  "Model prices" workflow is removed too: it opens a weekly pull request
  with a token only upstream has.
- `publish-images.yml` lowercases the repository name for the GHCR image
  names (`ghcr.io/nuenni/parsec-api`, `-web`, `-worker`, `-bot`).
- Migration deviations, because production ran our own migrations before
  upstream shipped the same features. drizzle checks no hashes and only runs
  an entry whose `when` is later than the newest one it has applied:
  - `0171_share_expiry` uses `ADD COLUMN IF NOT EXISTS` (share links that
    expire, upstream croffasia/itsaplan#786, see PA-15).
  - `0175_document_share` keeps our idempotent SQL and our `when`
    (1793885792908): production applied it under that timestamp. Upstream
    merged document sharing as croffasia/itsaplan#803 with an earlier one.
  - `0176_sharing_controls` has its `when` raised to 1793885792909 in
    `meta/_journal.json`. Upstream's value is earlier than our `0175`, so
    drizzle would skip it on production and the `sharing_*` columns would
    be missing. Keep every later entry later than this one.
  Leave all three that way, and check the order again on every upstream
  merge that touches `packages/db/drizzle`.
- A "Source code" link to this repository sits in the rail of the app
  sidebar (`SidebarSourceLink.tsx`, rendered by `SidebarRailTools.tsx`) and
  in the footer of every public share page (`PublicShareFrame.tsx`), both
  using `SOURCE_CODE_URL` in `apps/web/src/utils/app.ts`. AGPL-3.0 section 13
  asks a modified version used over a network to offer its source to its
  users; the share pages reach people outside the team. Fork only, upstream
  runs unmodified code. The strings are `nav.sourceCode`,
  `common.share.sourceCode` and `common.share.openSource` in every locale.

Texts that name upstream's paid products ("It's a Plan Pro", "It's a Plan
Cloud") and the one-time request to list the company on itsaplan.dev keep
upstream's name: they mean those products, not this instance.

No Pro advert in the sidebar: `apps/web/src/ce/SidebarFooterAction.tsx` renders
nothing, so the yellow "Upgrade to Pro" button above the product mark is gone
for the instance owner. Hints on locked features (settings, dashboards, agent
tools) stay, they explain why something is not available.

Upstream now contains what the fork built for sharing: expiring links,
document sharing with subpages and linked issues, the green globe, the
Public page of a project and the team From address. Those files follow
upstream unchanged.

The complete source code of the running instance lives in this repository.

The name and logo "Parsec" are not part of the AGPL licensing. This
project is not affiliated with, and is not endorsed by, the authors of
It's a Plan. The paid "Pro" images of It's a Plan are not used and their
features are not unlocked here; what we need beyond the core we build
ourselves.

### About the name

A parsec is the distance at which one astronomical unit subtends an angle
of one arcsecond: you measure an angle and get a distance. The logo does
not try to explain that. It is a geometric mark: four bars on the edges of
a square, each shifted by one corner, with no accent colour. A quarter turn
maps it onto itself, so the loading indicator is the same shape turning.
Details in `assets/parsec/README.md`.

## Contract with FeedbackOS

FeedbackOS (hub.payglue.io, PayGlue/FeedbackOS#25) creates and links
issues through the API and follows their state through webhooks. Nothing
in the code is changed for it, but the following must stay as it is.
Changing any of it breaks the integration silently: it only shows when a
state no longer arrives in the hub.

Webhook headers and signature

- `X-Itsaplan-Signature: t=<seconds>,v1=<hex>`, HMAC-SHA256 over
  `<t>.<raw body>` with the webhook secret (`signPayload` in
  `packages/crypto`). The worker signs every attempt anew, and the hub
  rejects timestamps more than 300 seconds off, so the server clock must be
  right.
- **Do not rename the `X-Itsaplan-*` headers during branding.** If they
  should ever read `X-Parsec-*`, FeedbackOS has to accept both names first.

Webhook payload (`issue.state_changed`)

- Top level: `event`, `createdAt`.
- In `data`: `identifier` (e.g. `PG-42`), `projectId`, `state.name`.

API (header `x-api-key`)

- `GET /projects`: `id`, `ref`, `key`, `name`.
- `GET /projects/{ref}`: `columns` with `id`, `name`, `stateType`,
  `position`.
- `POST /projects/{ref}/issues` with `columnId`, `title`, `description`;
  the response carries `identifier`.
- `POST /projects/{ref}/webhooks` with `url`, `events`; the response
  carries `id` and `secret`.
- `DELETE /webhooks/{id}`.

Web address

- The hub links issues as `<web>/<team>/issue/<KEY-n>`. If that route
  changes, the links in the hub die (the sync keeps working).

Check this list on every upstream merge (PA-11).

## Branches

- `parsec-main`: the default branch and the code that runs. Our changes
  go in here through pull requests.
- `main`: a mirror of upstream `main`, kept for comparison. No own commits.

## Releases and images

A Parsec release is a tag on `parsec-main` named after the upstream release
it is based on, e.g. `v2.1.0-parsec.1`. Run the "Publish images" workflow
with that tag. Coolify runs the images with `VERSION` set to the version
without the `v` (`2.1.0-parsec.1`). Prerelease-style tags do not move
`latest`.

## GitHub Actions on a fork

Workflows do not run in a fork until they are enabled once by hand, on the
repository's Actions tab: a banner reading "Workflows aren't being run on this
forked repository" with a green button, "I understand my workflows, go ahead and
enable them". Nothing else sets it, and nothing in the API shows it. While the
fork is in that state:

    GET  /repos/Nuenni/Parsec/actions/permissions   -> {"enabled": true, ...}
    GET  /repos/Nuenni/Parsec/actions/workflows/... -> {"state": "active"}
    POST /repos/Nuenni/Parsec/actions/.../dispatches
         -> HTTP 422: Actions has been disabled for this repository.

So the API says yes three times and the dispatch still fails. Turning Actions off
and on again under Settings -> Actions does not clear it; it puts the fork back
into that state, so toggling makes it worse rather than better.

Two checks that tell this apart from a billing block or a GitHub incident, both
of which produce the same 422: a non-forked repository of the same account still
runs its workflows, and githubstatus.com reports all systems operational. If both
hold, it is the fork button.

Found on 05.11.2026, when v1.10.0-parsec.1 could not be built (PA-15).

## Working with upstream

Upstream updates are **merged, not rebased**. Rebasing rewrites our history
and makes `rerere` useless. Merge release tags (`git merge v2.1.0`), not
upstream `main`, so the running code always matches a published release
plus our changes.

Set this once after cloning:

    git remote add upstream https://github.com/croffasia/itsaplan.git
    git remote set-url --push upstream DISABLED
    git config rerere.enabled true
    git config merge.ours.driver true

`rerere` remembers resolved merge conflicts and reapplies the resolution on
the next upstream merge. `merge.ours` is needed for the `merge=ours` entries
in `.gitattributes`: binary brand files and `README.md` always keep our
version. Code and text files are never `merge=ours`, because that discards
the whole file on either side, including real upstream fixes. Our code
changes are kept small (the brand seam `@/cloud`, `APP_NAME`) so upstream
merges conflict rarely.

Cadence for upstream merges: immediately for security updates, otherwise
occasionally as needed.

Where possible, our own extensions are also offered upstream as a pull
request, so the fork stays small.
