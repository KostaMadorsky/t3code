import { test } from "node:test";
import assert from "node:assert/strict";
import { allowsHost, installPrivacy } from "../packages/shared/src/privacy.ts";

test("only local and selected provider hosts are allowed", async () => {
  for (const host of ["127.0.0.1", "::1", "api.anthropic.com", "api.openai.com", "api.githubcopilot.com"]) {
    assert.equal(allowsHost(host), true);
  }
  for (const host of ["ingest.t3.codes", "example.org", "localhost.example.org", "api.openai.com.invalid", "192.0.2.3"]) {
    assert.equal(allowsHost(host), false);
  }
  installPrivacy();
  for (const protocol of ["http", "https"]) {
    await assert.rejects(fetch(protocol + "://collector.invalid/"), (error) => error.cause?.code === "EACCES");
  }
});
