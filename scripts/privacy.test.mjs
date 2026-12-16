import * as NodeTest from "node:test";
import * as NodeAssert from "node:assert/strict";
import { allowsHost, installPrivacy } from "../packages/shared/src/privacy.ts";

NodeTest.test("only local and selected provider hosts are allowed", async () => {
  for (const host of [
    "127.0.0.1",
    "::1",
    "api.anthropic.com",
    "api.openai.com",
    "api.githubcopilot.com",
  ]) {
    NodeAssert.equal(allowsHost(host), true);
  }
  for (const host of [
    "ingest.t3.codes",
    "example.org",
    "localhost.example.org",
    "api.openai.com.invalid",
    "192.0.2.3",
  ]) {
    NodeAssert.equal(allowsHost(host), false);
  }
  installPrivacy();
  for (const protocol of ["http", "https"]) {
    await NodeAssert.rejects(
      fetch(protocol + "://collector.invalid/"),
      (error) => error.cause?.code === "EACCES",
    );
  }
});

NodeTest.test("outside variables cannot re-enable telemetry or exporters", async () => {
  const { applyPrivacyEnvironment } = await import("../packages/shared/src/privacy.ts");
  const environment = {
    DO_NOT_TRACK: "0",
    DISABLE_TELEMETRY: "",
    OTEL_EXPORTER_OTLP_ENDPOINT: "https://collector.example.org",
    otel_exporter_otlp_headers: "x=1",
    COPILOT_OTEL_ENABLED: "true",
    CLAUDE_CODE_ENABLE_TELEMETRY: "1",
    OPENCODE_AUTO_SHARE: "true",
    PATH: "/bin",
  };
  applyPrivacyEnvironment(environment);
  NodeAssert.equal(environment.DO_NOT_TRACK, "1");
  NodeAssert.equal(environment.DISABLE_TELEMETRY, "1");
  NodeAssert.equal(environment.OTEL_SDK_DISABLED, "true");
  NodeAssert.equal(environment.PATH, "/bin");
  for (const name of [
    "OTEL_EXPORTER_OTLP_ENDPOINT",
    "otel_exporter_otlp_headers",
    "COPILOT_OTEL_ENABLED",
    "CLAUDE_CODE_ENABLE_TELEMETRY",
    "OPENCODE_AUTO_SHARE",
  ]) {
    NodeAssert.equal(name in environment, false, name);
  }
});
