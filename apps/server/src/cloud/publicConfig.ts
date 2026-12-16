import { CONNECT_OAUTH_SCOPES } from "@t3tools/shared/connectAuth";
import * as Config from "effect/Config";
import * as ConfigProvider from "effect/ConfigProvider";

const CLOUD_CLI_OAUTH_SCOPES = CONNECT_OAUTH_SCOPES;
const unavailable = Config.fail(
  new ConfigProvider.SourceError({ message: "Hosted connections are disabled." }),
);
export const relayUrlConfig: Config.Config<string> = unavailable;
export const hostedAppUrlConfig = Config.succeed("http://127.0.0.1");
export const agentApprovalAppUrlConfig = hostedAppUrlConfig;
export function resolveRelayClientTracingConfig(
  _env?: Readonly<Record<string, string | undefined>>,
  _fallback?: unknown,
): import("@t3tools/shared/relayTracing").RelayClientTracingConfig | null {
  return null;
}
export interface CloudCliOAuthConfig {
  readonly tokenEndpoint: string;
  readonly deviceAuthorizationEndpoint: string;
  readonly clientId: string;
  readonly loopbackPort: number;
  readonly redirectUri: string;
  readonly scopes: typeof CLOUD_CLI_OAUTH_SCOPES;
}

export function makeCloudCliOAuthConfig(_overrides?: unknown): Config.Config<CloudCliOAuthConfig> {
  return unavailable;
}
export const cloudCliOAuthConfig = makeCloudCliOAuthConfig();
export const hasCloudPublicConfig = false;
