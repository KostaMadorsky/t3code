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
