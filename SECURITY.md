# Security model

Stockky 2 is a local, client-only simulation. It has no account endpoint, server
mutation, database access, analytics, external fetch, or LLM integration. These
absences are deliberate security boundaries: there is currently nothing to
brute-force, no SQL execution sink, and no prompt interpreter.

## Deployment boundary

- The provided Compose deployment publishes a minimal gateway only on
  `127.0.0.1:3000`. Set `STOCKKY_HOST_PORT` when that local port is already
  occupied.
- The application container is reachable only through an internal Docker
  network with no outbound route. The gateway adds connection/request limits and
  is the only container attached to the loopback-published edge network.
- Both containers run as unprivileged users with all Linux capabilities
  dropped, read-only filesystems, process limits, `no-new-privileges`, and
  `noexec,nosuid,nodev` temporary filesystems.
- `ALLOWED_HOSTS` is a comma-separated hostname allowlist. Loopback hosts are
  always allowed. Add a hostname only when a trusted private reverse proxy needs
  it; never use a wildcard.
- Set `SECURE_TRANSPORT=true` only when TLS terminates at this process or at a
  trusted reverse proxy. It enables HSTS, which must not be sent from plain HTTP.
- Do not expose the container directly to a public interface. Remote access
  should use an authenticated private overlay or VPN and a gateway that provides
  rate limiting and preferably mutual TLS.

## Application boundary

The loopback gateway limits each source to 30 requests/second with a bounded
burst and 32 concurrent connections. `proxy.ts` then rejects unknown hosts,
cross-site traffic, mutation methods,
oversized request targets, and oversized or malformed bodies. It also creates a
per-request CSP nonce. The production script policy has no `unsafe-inline` or
`unsafe-eval`, and framing, plugins, forms, workers, and external connections are
disabled.

React text rendering must remain the only way untrusted text reaches the DOM.
`pnpm run security:check` rejects common executable HTML and JavaScript sinks.

## Rules for future server features

- Validate input with an allowlist schema at the trust boundary; constrain
  length, type, range, and cardinality before business logic.
- Use database parameter binding exclusively. Never concatenate identifiers,
  values, sort clauses, or filters into SQL. Keep the database role
  least-privileged and separate migration credentials from runtime credentials.
- Put authentication at a reviewed gateway or use a mature identity provider.
  Add per-account and per-source throttling, exponential backoff, generic failure
  messages, MFA, session rotation, and security-event logging. In-memory rate
  limits are not sufficient for a multi-instance deployment.
- Treat retrieved documents, user content, model output, and tool output as
  untrusted data. Keep system instructions outside user-controlled text, use
  typed tool schemas and explicit tool allowlists, require authorization checks
  in code for every side effect, and validate model output before rendering or
  executing it. A prompt must never grant authority.
- Do not add outbound network access globally. Allowlist exact destinations at
  the network layer and defend URL-fetching code against redirects, private
  addresses, alternate IP encodings, and DNS rebinding.

## Verification

Run before deployment:

```sh
pnpm run security:check
pnpm run test:security
pnpm run typecheck
pnpm run build
pnpm audit --prod --audit-level high
docker compose -f build/docker-compose.yml config
```
