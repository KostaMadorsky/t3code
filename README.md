# Privacy edition of T3 Code

Independent fork of pingdotgg/t3code at 75ed8a1edb. Build from this checkout. The upstream installers, hosted client, mobile apps and npm release do not contain these changes.

## Run locally

On Windows after building, double-click **Start Privacy.cmd**. It opens Electron with a separate `%USERPROFILE%\.t3-privacy` server directory.

Use Node 26.14.0 and pnpm 12.26.0. From the repository root run

```sh
pnpm --filter 't3...' --filter '@t3tools/desktop...' --filter '@t3tools/web...' --filter '@t3tools/monorepo' --filter '@t3tools/scripts...' --filter './oxlint-plugin-t3code' install --frozen-lockfile --ignore-scripts
pnpm exec vp run build:desktop
node apps/desktop/node_modules/electron/install.js
pnpm --filter @t3tools/desktop start
```

For a browser client run `node apps/server/dist/bin.mjs --host 127.0.0.1`. Set T3CODE_HOME to a new directory before starting either client to keep data separate. Use already installed provider CLIs. In-app package downloads and third-party integrations can be blocked by the network policy.

## What can leave the machine

The server no longer sends product analytics or user feedback. Browser tracing, relay tracing, OTLP export, managed cloud connections and automatic app updates are disabled. The Node host restricts new TCP connections to loopback and a [short model host list](packages/shared/src/privacy.ts). The bundled web page restricts network resources through a Content Security Policy. This edition still supports direct clients when explicitly exposed. Only use trusted clients running the same fork.

Model providers receive the requests you send them, including prompts and context. External programs such as provider CLIs, agent tools, Git, terminals, embedded previews, and OS services have their own network access. The app requests telemetry opt-outs for provider processes where supported. These controls do not sandbox child processes. Local chat history, diagnostic files and resource statistics can contain sensitive information.

The supported builds here are the Node server, bundled web client and Electron shell. Upstream infrastructure, mobile clients and marketing sources are retained for reference. Update this checkout manually and review upstream changes before rebuilding.

Run `node --test scripts/privacy.test.mjs` with the pinned Node version to check the TCP policy. See [LICENSE](LICENSE) and [TRADEMARK.md](TRADEMARK.md).
