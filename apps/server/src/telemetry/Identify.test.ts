import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as Identify from "./Identify.ts";

it.effect("requires no disk or secret store for analytics", () =>
  Effect.gen(function* () {
    assert.deepEqual(yield* Identify.getTelemetryIdentity, { installId: null, distinctId: null });
    assert.deepEqual(yield* Identify.getServerOwners, []);
  }),
);
