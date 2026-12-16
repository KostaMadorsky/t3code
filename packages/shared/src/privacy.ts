import * as NodeNet from "node:net";

// The server serves direct clients on their inbound sockets. Only the local
// backend and model APIs need new outbound TCP connections from the host.
const destinations = new Set([
  "localhost",
  "127.0.0.1",
  "::1",
  "[::1]",
  "::ffff:127.0.0.1",
  "api.openai.com",
  "auth.openai.com",
  "chatgpt.com",
  "api.anthropic.com",
  "claude.ai",
  "platform.claude.com",
  "api.githubcopilot.com",
  "api.individual.githubcopilot.com",
  "api.business.githubcopilot.com",
  "api.enterprise.githubcopilot.com",
]);

export function allowsHost(host: string): boolean {
  return destinations.has(host.toLowerCase());
}

// Agent CLIs, their tools and terminals inherit these. Each provider name was checked
// against the CLI that reads it; Copilot has no telemetry switch short of COPILOT_OFFLINE.
export const PRIVACY_ENVIRONMENT: Readonly<Record<string, string>> = {
  DO_NOT_TRACK: "1",
  OTEL_SDK_DISABLED: "true",
  T3CODE_TELEMETRY_ENABLED: "false",
  T3CODE_OTEL_SDK_DISABLED: "true",
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  DISABLE_TELEMETRY: "1",
  DISABLE_ERROR_REPORTING: "1",
  DISABLE_AUTOUPDATER: "1",
  COPILOT_AUTO_UPDATE: "false",
  OPENCODE_DISABLE_AUTOUPDATE: "1",
  OPENCODE_DISABLE_MODELS_FETCH: "1",
  NO_UPDATE_NOTIFIER: "1",
  NPM_CONFIG_UPDATE_NOTIFIER: "false",
  GH_NO_UPDATE_NOTIFIER: "1",
  DOTNET_CLI_TELEMETRY_OPTOUT: "1",
  POWERSHELL_TELEMETRY_OPTOUT: "1",
  POWERSHELL_UPDATECHECK: "Off",
  AZURE_CORE_COLLECT_TELEMETRY: "0",
  FUNCTIONS_CORE_TOOLS_TELEMETRY_OPTOUT: "1",
  SAM_CLI_TELEMETRY: "0",
  HOMEBREW_NO_ANALYTICS: "1",
  CHECKPOINT_DISABLE: "1",
  HF_HUB_DISABLE_TELEMETRY: "1",
  NEXT_TELEMETRY_DISABLED: "1",
  NUXT_TELEMETRY_DISABLED: "1",
  ASTRO_TELEMETRY_DISABLED: "1",
  GATSBY_TELEMETRY_DISABLED: "1",
  TURBO_TELEMETRY_DISABLED: "1",
  STORYBOOK_DISABLE_TELEMETRY: "1",
  NG_CLI_ANALYTICS: "false",
  YARN_ENABLE_TELEMETRY: "0",
  SCARF_ANALYTICS: "false",
  VERCEL_TELEMETRY_DISABLED: "1",
  WRANGLER_SEND_METRICS: "false",
};

// OpenTelemetry exporters (read by Claude Code and Copilot), Claude Code's telemetry
// switch and OpenCode's automatic session sharing must not be inherited.
const removedPrefixes = ["OTEL_", "T3CODE_OTLP_", "COPILOT_OTEL_"];
const removedNames = new Set(["CLAUDE_CODE_ENABLE_TELEMETRY", "OPENCODE_AUTO_SHARE"]);

/** Call again after merging variables from outside, such as a login shell. */
export function applyPrivacyEnvironment(environment: NodeJS.ProcessEnv): void {
  for (const name of Object.keys(environment)) {
    const upper = name.toUpperCase();
    if (removedNames.has(upper) || removedPrefixes.some((prefix) => upper.startsWith(prefix))) {
      delete environment[name];
    }
  }
  Object.assign(environment, PRIVACY_ENVIRONMENT);
}

export function installPrivacy(): void {
  applyPrivacyEnvironment(process.env);
  // Node passes either connect(port,host), connect(options) or a normalized
  // [options, callback] pair. Keep Unix sockets and Windows named pipes local.
  NodeNet.Socket.prototype.connect = new Proxy(NodeNet.Socket.prototype.connect, {
    apply(target, socket: NodeNet.Socket, args: unknown[]) {
      const first: unknown = Array.isArray(args[0]) ? args[0][0] : args[0];
      const host =
        typeof first === "object" && first !== null && "host" in first ? first.host : args[1];
      if (typeof host === "string" && !allowsHost(host)) {
        const error = Object.assign(new Error("Outbound connection blocked by privacy policy"), {
          code: "EACCES",
        });
        queueMicrotask(() => socket.destroy(error));
        return socket;
      }
      return Reflect.apply(target, socket, args);
    },
  });
}
