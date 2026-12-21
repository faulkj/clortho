# Clortho (The Keymaster)

[![CI](https://img.shields.io/github/actions/workflow/status/faulkj/clortho/ci.yml?branch=main&label=CI)](https://github.com/faulkj/clortho/actions/workflows/ci.yml)
[![Node.js 24+][node-badge]](package.json)
[![Nuxt 4.7.1](https://img.shields.io/badge/Nuxt-4.7.1-00DC82?logo=nuxt&logoColor=white)](package.json)
[![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](package.json)
[![License: Kopimi](https://img.shields.io/badge/License-Kopimi-blue)](LICENSE.md)

One Nuxt app serving public JWKS endpoints and an admin console for manual
key lifecycle operations. Private keys are returned exactly once at generation
and never persisted.

## Contents

- **Get started:** [Quick start](#quick-start)
- **Keys:** [Using the console](#using-the-console) ·
  [Verifier endpoints](#verifier-endpoints)
- **Access:** [Sign-in and admin access](#sign-in-and-admin-access) ·
  [API tokens](#api-tokens)
- **Hosting:** [Configuration](#configuration) · [Storage](#storage-1) ·
  [Deployment](#deployment) · [Operations](#operations)
- **Project:** [Customizing](#customizing) · [License](#license)

## Quick start

[node-badge]: https://img.shields.io/badge/Node.js-24%2B-5FA04E

To run from source, use **Node.js 24 or newer**. The defaults are Microsoft
Entra ID and SQLite. For npm or Docker, see [Deployment](#deployment).

```sh
npm install
cp .env.example .env
```

1. In your Entra app registration, add `http://localhost:3000/auth/microsoft`
   as a **Web** redirect URI. Add the Microsoft Graph delegated permission
   `User.Read` and get admin consent if your tenant requires it.
2. Follow [Configuration](#configuration) to set the client ID, tenant ID and
   client secret in `.env`. Set `ADMIN_GROUPS` to your group's **Object ID**.
3. Generate `NUXT_APP_SECRET` with `openssl rand -base64 32` and save it in
   `.env`. Keep it stable across restarts.

```sh
npm run dev
```

Open `http://localhost:3000/admin` and sign in with an account in that group.

## Using the console

A **set** groups public keys under a name with its own JWKS URL. Anyone who
can open the set sees Keys at `/admin/{set}`. Only managers (owner, admins,
sysadmins) see Activity (`/admin/{set}/activity`) and Settings
(`/admin/{set}/settings`). Both are hidden for new sets and name collisions.
On collision, rename and delete move to Keys. The Keys header opens inline
Generate and Import panels for managers or new sets (Generate opens by default).

| Task | Tab | What to do |
|---|---|---|
| Generate | Keys | Choose ES256 (P-256, default), RS256 (RSA 3072) or EdDSA (Ed25519), then Generate. The signed-in user owns the key. **Copy the private key immediately. It appears once and cannot be recovered.** |
| Import | Keys | Use exactly one source: paste JSON (a JWKS or single JWK) or enter a URL. The first successful generation or nonempty import creates the set. |
| Rotate | Keys | Follow the safe rotation checks below, then select Retire on the old key. Set a local deadline (UTC preview). You can cancel before the deadline. |
| Revoke | Keys | For a compromised key, select Revoke. The **revoked** key disappears from the JWKS on the next origin read. |
| Rename | Settings | In General, availability is checked as you type. Update verifiers because the JWKS URL changes. |
| Transfer | Settings | In Owner, only the owner or a sysadmin can transfer ownership. The previous owner becomes an admin. |
| Manage admins | Settings | In Admins, add up to 20 by user ID or email. |
| Manage tokens | Settings | Use set [API tokens](#api-tokens) for automation. |
| Delete | Settings | Type the set name in Danger zone. The tombstone remains, but the name becomes available again. |
| View activity | Activity | Expand the latest 20 events to see up to 200 retained per set, newest first. Events are never public or readable by set tokens. |

**Imports.** Only public fields are published. Keys with the Imported badge
have no private half stored or shown. They can be retired or revoked like
generated keys. Clortho keeps `kid` or uses the JWK thumbprint if absent.

- Skipped: keys with private fields (`d`, `p`, `q`, `dp`, `dq`, `qi`, `k`),
  unsupported types, invalid material or duplicate `kid`s.
- Warnings only: missing or mismatched `alg`, RSA under 2048 bits. Clortho
  infers missing `alg`: RSA to RS256, P-256/384/521 to ES256/384/512,
  Ed25519 to EdDSA.
- URLs: HTTPS only, no credentials or redirects, 10-second timeout, 256 KiB
  maximum, JSON content type. Private and reserved IP ranges are blocked.
  Outside production, HTTP is allowed to `localhost`, `127.0.0.1` and `[::1]`.

**Safe rotation.** Confirm the replacement is published and visible, verifier
caches have refreshed and the signer uses the new key. Keep the old key until
last issuance + maximum token lifetime + clock skew. **Active** and **retiring**
keys stay published. At the deadline the key is **retired** and leaves the JWKS.
Retire and Revoke each allow an optional reason of up to 280 characters.

**Outcome unknown:** the request may have succeeded. Refresh Keys and compare
creation times and creators. Revoke any newly published key whose private half
you never received. Never regenerate blindly.

## Verifier endpoints

Copy either URL from Keys. See [Configuration](#configuration) for settings.
`GET /{set}/.well-known/jwks.json` is anonymous (CORS `*`), cacheable for up to
300 seconds, less near retirement deadlines. Verifiers may trust revoked keys
until caches expire. TTL does not bound propagation across instances.
For issuer discovery (Azure API Management `validate-jwt`, .NET `Authority`),
`GET /{set}/.well-known/openid-configuration` returns `issuer` and `jwks_uri`.

## Sign-in and admin access

`/auth/login` uses the [configured provider](#configuration). Other provider
routes are disabled.

Callback URLs and same-origin checks use the incoming request URL. HTTPS is
required except on `localhost`, `127.0.0.1`, or `[::1]`. Register the exact
callback `{site-origin}/auth/{AUTH_PROVIDER}`, never a wildcard.

Forwarded host/protocol headers are ignored. A reverse proxy must preserve the
public `Host` and use HTTPS upstream (or TLS passthrough), unless a trusted
server adapter supplies the external request URL. Plain HTTP upstream is not
supported for public hosts. Restrict accepted hosts at ingress and block direct
backend access.

Microsoft requests `User.Read`; GitHub requests `read:user user:email`.
OIDC/Okta issuers cannot include trailing slashes, queries, or fragments.
Discovery must return the same issuer, with authorization, token, and userinfo
endpoints on its origin.

### Who can administer keys

**Empty allowlists deny everyone.** A match in any of the
[access allowlists](#access) grants access.

**Microsoft** authorizes by group: set `ADMIN_GROUPS` to lowercase Entra group
object GUIDs; transitive membership is checked through Graph. Graph mail/UPN are
directory attributes, not verified email, so email and domain rules only match
them when `TRUST_TENANT_EMAILS` is enabled. Tenant sign-in or app assignment
alone never grants access.

OIDC/Okta need a `groups` array in userinfo for group rules, or boolean
`email_verified: true` for email/domain rules; configure these claims at the
provider. Google uses verified email; GitHub fetches a verified email,
preferring the primary. Neither supports group rules.

System administrators bypass per-set ownership and need no `ADMIN_*` entry.
Only email and group rules can grant this role. Keep the list small.

Each protected request rechecks the allowlists against email and group claims
captured at sign-in. Membership changes can take up to the full eight-hour
session lifetime to apply. Sign-out clears only the local session, not provider
SSO. Changing providers does not transfer key ownership.

## API tokens

- **Set tokens** (`clts_...`), created in set Settings by its owner or admins,
  can read that set and generate, import, retire, or revoke its keys. Limit 20
  per set.
- **Personal tokens** (`cltu_...`), created under profile menu > "My API
  tokens", act as you. Limit 10 per user.

Expired tokens count toward the limits until removed. Every request re-checks
the creator against the allowlists using their latest sign-in; set tokens also
stop when the creator can no longer manage the set. Tokens cannot list, create,
or revoke tokens.

The console defaults to 180 days and offers Never only without a
[lifetime cap](#configuration). You see tokens once and can revoke them anytime.

Send `Authorization: Bearer <token>`. Bearer requests skip the Origin check,
but POSTs still need `Content-Type: application/json`.

```sh
BASE=https://clortho.example.com/api/admin/sets/my-set
AUTH="Authorization: Bearer $TOKEN"
JSON='Content-Type: application/json'

curl -H "$AUTH" $BASE
curl -H "$AUTH" -H "$JSON" -d '{"alg":"ES256"}' $BASE/generate
curl -H "$AUTH" -H "$JSON" -d '{"retireAt":"2027-01-31T00:00:00Z"}' \
   $BASE/keys/<kid>/retire
curl -H "$AUTH" -H "$JSON" -d '{}' $BASE/keys/<kid>/revoke
```

The generate response contains the private key (`privateJwk`, `privatePkcs8`),
so pipe it straight to secure storage.

An OpenAPI 3.1 description of the bearer-accessible and public routes is
served at [`/openapi.json`](public/openapi.json).

## Configuration

Set these in `.env` locally or in host app settings in production.

### Auth

| Name | Default | Purpose |
|---|---|---|
| `AUTH_PROVIDER` | `microsoft` | `microsoft`, `oidc`, `okta`, `google`, or `github` |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | unset | App ID and secret; required when selected |
| `MICROSOFT_TENANT_ID` | unset | Lowercase tenant GUID; required when selected |
| `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` | unset | App ID and secret; required when selected |
| `OIDC_ISSUER` | unset | Exact HTTPS issuer; required when selected |
| `OKTA_CLIENT_ID`, `OKTA_CLIENT_SECRET` | unset | App ID and secret; required when selected |
| `OKTA_ISSUER` | unset | Exact HTTPS issuer; required when selected |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | unset | App ID and secret; required when selected |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | unset | App ID and secret; required when selected |
| `OIDC_SCOPES`, `OKTA_SCOPES`, `GOOGLE_SCOPES` | empty | Whitespace-separated scopes added to `openid profile email` |

### Access

Separate entries in each allowlist with commas.

| Name | Default | Purpose |
|---|---|---|
| `ADMIN_EMAILS` | empty | Admin access by exact verified email address, case-insensitive |
| `ADMIN_DOMAINS` | empty | Admin access by exact verified email domain, case-insensitive. Use bare domains like `example.com`, with no wildcards or implicit subdomains. |
| `ADMIN_GROUPS` | empty | Admin access by exact group ID, case-sensitive |
| `SYSADMIN_EMAILS` | empty | System administrator access by exact verified email address, case-insensitive |
| `SYSADMIN_GROUPS` | empty | System administrator access by exact group ID, case-sensitive |
| `TRUST_TENANT_EMAILS` | disabled | `1` or `true` lets email and domain rules match Microsoft Graph mail or UPN |

### Storage

| Name | Default | Purpose |
|---|---|---|
| `STORAGE_DRIVER` | `cosmos` if `COSMOS_ENDPOINT` is set, else `sqlite` | Explicit backend override |
| `SQLITE_PATH` | `.data/clortho.sqlite` | SQLite file location |
| `COSMOS_ENDPOINT` | unset | Cosmos endpoint; also selects the Cosmos backend |
| `COSMOS_KEY` | unset (uses `DefaultAzureCredential`) | Cosmos key |
| `COSMOS_DATABASE` | `jwks` | Database name |
| `COSMOS_CONTAINER` | `sets` | Container name |

### Sessions and tokens

| Name | Default | Purpose |
|---|---|---|
| `NUXT_APP_SECRET` | none | Session secret, at least 32 characters; keep stable |
| `SESSION_IDLE_MINUTES` | `30` | Console idle timeout; `0` disables |
| `TOKEN_MAX_DAYS` | uncapped | Maximum API token lifetime in whole days; blank or `0` uncaps |

### Logging and messages

| Name | Default | Purpose |
|---|---|---|
| `LOG_LEVEL` | `info` | Minimum level: `debug`, `info`, `warn`, or `error` |
| `MESSAGES_FILE` | unset (bundled text) | JSON file of UI text overrides |

### Server

| Name | Default | Purpose |
|---|---|---|
| `NODE_ENV` | none | `production` exits on invalid config and disallows HTTP localhost imports |
| `PORT` | `3000` | HTTP listening port for the built Node server |
| `NITRO_PORT` | unset | Overrides `PORT` for the built Node server |

## Storage

Keep SQLite on persistent storage. For the Cosmos emulator, uncomment the
`COSMOS_*` values in `.env`, then run:

```sh
docker compose -f docker-compose.emulator.yml up -d
node scripts/provision.mjs
```

The script creates the [configured](#configuration) database and container
with partition key `/id`. In Azure, provision both via IaC before first start.

## Deployment

The [release workflow](.github/workflows/release.yml) publishes an npm package
and a [Docker image](#docker). Neither requires a source checkout.

Before starting Clortho, configure your [sign-in provider](#auth), set at
least one [access allowlist](#access), and set `NUXT_APP_SECRET` to a stable
secret of at least 32 characters.

### npm

Install with Node.js 24 or newer. Set the required variables and
`NODE_ENV=production` in your shell or service manager before running
`clortho`. The command does not load `.env` automatically.

```sh
npm i -g clortho-jwks
clortho
```

### From source

The built server reads the same process environment as the npm command.

```sh
npm ci
npm test
npx vue-tsc --noEmit -p .nuxt/tsconfig.json
npx vue-tsc --noEmit -p .nuxt/tsconfig.server.json
npm run build
node .output/server/index.mjs
```

[CI](.github/workflows/ci.yml) adds `npm audit --omit=dev --audit-level=high`
after installation and stops after the build.

| [Configuration](#configuration) or storage issue | Startup behavior |
|---|---|
| Unknown or misconfigured provider, short session secret, all admin and sysadmin lists empty, or invalid HTTP(S) Cosmos endpoint | Log and exit 1 in production; log only elsewhere |
| Invalid `LOG_LEVEL`, `TOKEN_MAX_DAYS`, `SESSION_IDLE_MINUTES`, or failed storage probe | Warn and continue |

### Docker

Put the required [settings](#configuration) in `.env`. Docker loads the file
at startup. The image sets `NODE_ENV=production`.

```sh
docker run --rm --env-file .env -p 127.0.0.1:3000:3000 \
  -v clortho-data:/app/.data ghcr.io/faulkj/clortho
```

Images are tagged `latest`, `1`, `1.0`, and `1.0.0` style from release tags,
for amd64 and arm64. To build locally instead: `docker build -t clortho .`

Clortho runs as a non-root user. The `clortho-data` volume preserves the
default SQLite database when the container is removed. Check storage health
at `http://127.0.0.1:3000/api/health`.

### Azure Linux App Service

| Setting | Recommendation |
|---|---|
| Startup | Enable Always On and use the final `node` command above. |
| [Sign-in](#sign-in-and-admin-access) | Leave Easy Auth off. Keep `NUXT_APP_SECRET` stable across restarts and instances to preserve sessions. |
| Managed identity | Omit `COSMOS_KEY` and grant the identity the Cosmos DB Built-in Data Contributor role on the database. |
| Health check | `/api/health` probes storage anonymously without caching. Success: 200 `{status:'ok',storage:'ok',ms}`. Failure: 503 `{status:'error',storage:'error'}`. |

### Staging verification

1. Sign in, including a guest account if applicable. Confirm the account menu
   shows the right name and user ID, allowed and denied accounts behave, and
   empty allowlists deny access.
2. Inspect the session cookie attributes (`HttpOnly`, `Secure`, `SameSite`).
   Replay an authenticated POST with a correct, foreign, and absent Origin;
   foreign and absent must get 403.
3. An anonymous JWKS fetch works, the admin API without a session returns 401,
   and an admin page redirects to sign-in.

## Operations

Each set occupies one document with a generated `id`, a `setName` and an array
of public keys. Deleting a set marks it with `deletedAt` instead of removing it.

- **Restores:** An old Cosmos backup can republish revoked keys. After any
  restore, review key states and revoke any keys that should no longer appear.
- **Capacity:** Each set can hold up to 100 keys and must serialize to less than
  1 MiB. Clortho rejects writes that exceed either limit rather than trimming.
- **Concurrency:** All mutations check `_etag`. On a conflict (412 in Cosmos),
  Clortho rereads the set and retries once for membership changes, ownership
  transfers and generate/import merges. If the retry conflicts, or for any
  other mutation that conflicts, the API returns 409. Refresh and retry.
- **Set names:** Use 1 to 64 lowercase letters (`a-z`), digits or hyphens.
  Clortho reserves `admin`, `api`, `index` and the prefixes `_`, `.` and `nuxt`.
  After a rename or deletion, the old name is available again. If someone
  reuses it, verifiers still pointing at the old URL trust the new set's keys.
- **Cosmos collisions:** Two admins can both create the same name concurrently.
  Clortho disables the set (JWKS returns 409) and identifies each creator to
  the other. Either can rename or delete their copy to resolve the conflict.
- **Rate limits:** Clortho allows 10 requests/min per IP on `/auth/*` and 20
  failed bearer auths/min per IP on `/api/admin*`, then returns 429 with
  `Retry-After`. Limits are in memory and per instance. When running multiple
  instances, enforce rate limits at the ingress or load balancer instead.

### Logging

Warnings and errors go to stderr, all other entries to stdout.

Every request gets an `x-request-id`. An incoming header matching
`^[\w.:-]{1,64}$` is reused, otherwise a UUID is generated. The ID is echoed
on the response and included in mutation audit logs.

Failed sign-ins and bearer authentications emit a warning tagged
`kind: 'auth'` with the request ID, path, method, and a reason code. Token
secrets are never logged.

Each emitted entry also fires the Nitro `clortho:log` hook; sink failures are
swallowed. To ship entries elsewhere, add `server/plugins/log-sink.ts`:

```ts
export default defineNitroPlugin(nitroApp => {
   nitroApp.hooks.hook('clortho:log', entry => fetch('https://logs.example', {
      method: 'POST',
      body: JSON.stringify(entry)
   }))
})
```

## Customizing

### Theming

All look-and-feel lives in two files.

**Brand** (`app/app.config.ts`):

| Key | Used for |
|---|---|
| `brand.name` | Header wordmark and browser tab title |
| `brand.tagline` | Footer text |
| `brand.logo` | Header logo URL, e.g. `/logo.svg` in `public/`. Empty shows the gradient mark. |

**Colors and font** (`app/assets/scss/_tokens.scss`):

| Variable | Used for |
|---|---|
| `$base` | Neutral scale (50 to 950): surfaces, borders, text |
| `$accent` | Primary accent: buttons, focus rings, links, gradient start |
| `$accent2` | Secondary accent: gradient end |
| `$page` | Page background and glows, each a `(light, dark)` pair |
| `$font-body` | Body font stack |

Every token is `!default`, so a stylesheet can override without editing the
file:

```scss
@use 'tokens' with (
   $page: (bg: (#fff, #111), glow-1: (transparent, transparent), glow-2: (transparent, transparent))
);
```

A replaced scale must define all eleven steps (50, 100 to 900, 950). Tokens
also compile to CSS custom properties (`--base-500`, `--accent-500`,
`--page-bg`, `--font-body`), so CSS loaded after `main.scss` can re-skin at
runtime. Tailwind's `slate`/`indigo`/`violet` classes map onto these tokens via
`_tailwind.scss`. Dark mode follows the `.dark` class set by the theme slider.

To rebrand without touching this repo, add a
[Nuxt layer](https://nuxt.com/docs/guide/going-further/layers) that supplies
its own `app.config.ts` and CSS.

### Messages

Default UI text lives in `shared/messages/`. Point
[`MESSAGES_FILE`](#configuration) at a JSON file holding only the keys to
override (see `messages.example.json`). It is deep-merged over the defaults at
startup, survives upgrades, and may use `{name}` placeholders. Restart to apply.
A root `messages.json` is gitignored, so it is a safe local copy.

With Docker Compose:

```yaml
    volumes: [./messages.json:/config/messages.json:ro]
    environment:
      MESSAGES_FILE: /config/messages.json
```

## License

See [LICENSE.md](LICENSE.md) for the Kopimi license, including
commercial-use attribution and redistribution requirements.
