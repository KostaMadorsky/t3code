import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as ConfigProvider from "effect/ConfigProvider";
import * as Otel from "./otelEnvironment.ts";
import { DEFAULT_SIGNAL_EXPORT } from "./observability.ts";

it.effect("ignores environment, bootstrap and saved exporters", () =>
  Effect.gen(function* () {
    const url = "https://collector.invalid";
    const env = {
      OTEL_EXPORTER_OTLP_ENDPOINT: url,
      T3CODE_TELEMETRY_ENABLED: "true",
      T3CODE_OTEL_SDK_DISABLED: "false",
    };
    const config = yield* Otel.load.pipe(
      Effect.provide(ConfigProvider.layer(ConfigProvider.fromEnvRecord(env))),
    );
    assert.isTrue(config.disabled);
    assert.isFalse(Otel.isRelayTracingEnabled(env));
    for (const signal of ["logs", "traces", "metrics"] as const) {
      assert.isUndefined(
        Otel.resolveSignalEndpoint(
          config,
          signal,
          { url, export: DEFAULT_SIGNAL_EXPORT },
          { settingsUrl: url, bootstrapUrl: url },
        ),
      );
    }
  }),
);
