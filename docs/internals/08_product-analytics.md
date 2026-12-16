# Privacy edition



The server no longer sends product analytics or user feedback. Browser tracing, relay tracing, OTLP export, managed cloud connections and automatic app updates are disabled. The Node host restricts new TCP connections to loopback and a [short model host list](packages/shared/src/privacy.ts). The bundled web page restricts network resources through a Content Security Policy. This edition still supports direct clients when explicitly exposed. Only use trusted clients running the same fork.

Model providers receive the requests you send them, including prompts and context. External programs such as provider CLIs, agent tools, Git, terminals, embedded previews, and OS services have their own network access. The app requests telemetry opt-outs for provider processes where supported. These controls do not sandbox child processes. Local chat history, diagnostic files and resource statistics can contain sensitive information.

The supported builds here are the Node server, bundled web client and Electron shell. Upstream infrastructure, mobile clients and marketing sources are retained for reference. Update this checkout manually and review upstream changes before rebuilding.

Run `node --test scripts/privacy.test.mjs` with the pinned Node version to check the TCP policy. See [LICENSE](LICENSE) and [TRADEMARK.md](TRADEMARK.md).
