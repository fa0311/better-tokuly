export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

export type JsonObject = { [key: string]: JsonValue };

export type AccessTokenProvider = () => string | undefined | Promise<string | undefined>;

export interface TokulyClientOptions {
  /** Base URL of the Tokuly API, for example https://api.tokuly.com */
  baseUrl: string;
  /** Static bearer token or a provider called before each request. */
  accessToken?: string | AccessTokenProvider;
  /** Request timeout in milliseconds. */
  timeoutMs?: number;
  /** Value sent as the x-tokuly-client header. */
  clientPlatform?: string;
  /** Custom fetch implementation. Defaults to global fetch. */
  fetch?: typeof fetch;
  /** Extra headers added to every request. */
  headers?: HeadersInit;
}

export interface CallOptions {
  /** Per-call timeout in milliseconds. Overrides client timeoutMs. */
  timeoutMs?: number;
  /** Per-call headers. */
  headers?: HeadersInit;
  /** Abort signal for the request. */
  signal?: AbortSignal;
}

export interface AuthCapabilities {
  passkeysAvailable: boolean;
  [key: string]: unknown;
}

export interface GetAuthCapabilitiesResponse {
  capabilities?: AuthCapabilities;
  [key: string]: unknown;
}

export interface CheckHandleRequest {
  handle: string;
}

export interface CheckHandleResponse {
  available: boolean;
  normalized: string;
  reason: string;
  [key: string]: unknown;
}

export interface RequestPasswordResetRequest {
  email: string;
}

export interface RequestPasswordResetResponse {
  [key: string]: unknown;
}
