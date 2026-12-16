import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as AnalyticsService from "./AnalyticsService.ts";

it.effect("needs no HTTP client and refuses usage and feedback", () =>
  Effect.gen(function* () {
    const service = yield* AnalyticsService.make;
    assert.isFalse(yield* service.record("client.turn.requested"));
    assert.isFalse(
      yield* service.record("agent.feedback", { trace: "synthetic" }, { anonymous: true }),
    );
    yield* service.flush;
  }),
);
