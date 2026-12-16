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

export function installPrivacy(): void {
  Object.assign(process.env, {
    DO_NOT_TRACK: "1",
    OTEL_SDK_DISABLED: "true",
    T3CODE_TELEMETRY_ENABLED: "false",
    T3CODE_OTEL_SDK_DISABLED: "true",
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
    DISABLE_TELEMETRY: "1",
    DISABLE_ERROR_REPORTING: "1",
    COPILOT_TELEMETRY_ENABLED: "false",
  });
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
