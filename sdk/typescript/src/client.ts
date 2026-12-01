import { TokulyApiError, type ConnectErrorDetail } from "./errors.ts";
import { createTokulyServices, type TokulyServices } from "./generated/services.ts";
import type {
  AccessTokenProvider,
  CallOptions,
  CheckHandleRequest,
  CheckHandleResponse,
  GetAuthCapabilitiesResponse,
  RequestPasswordResetRequest,
  RequestPasswordResetResponse,
  TokulyClientOptions,
} from "./types.ts";

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

function normalizeService(service: string): string {
  return service.replace(/^\/+|\/+$/g, "");
}

function normalizeMethod(method: string): string {
  return method.replace(/^\/+|\/+$/g, "");
}

async function resolveAccessToken(
  token: TokulyClientOptions["accessToken"],
): Promise<string | undefined> {
  if (typeof token === "function") {
    const value = await (token as AccessTokenProvider)();
    return value || undefined;
  }
  return token || undefined;
}

function mergeHeaders(...parts: Array<HeadersInit | undefined>): Headers {
  const headers = new Headers();
  for (const part of parts) {
    if (!part) continue;
    const incoming = new Headers(part);
    for (const [key, value] of incoming.entries()) {
      headers.set(key, value);
    }
  }
  return headers;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseConnectErrorDetails(value: unknown): ConnectErrorDetail[] {
  if (!Array.isArray(value)) return [];
  const details: ConnectErrorDetail[] = [];
  for (const item of value) {
    if (isRecord(item) && typeof item.type === "string") {
      details.push(item as ConnectErrorDetail);
    }
  }
  return details;
}

async function readJsonBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text === "") return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function buildApiError(response: Response, body: unknown): TokulyApiError {
  const tokulyError = response.headers.get("x-tokuly-error") ?? undefined;
  if (isRecord(body)) {
    const code = typeof body.code === "string" ? body.code : undefined;
    const message =
      typeof body.message === "string" && body.message.length > 0
        ? body.message
        : `HTTP ${response.status}`;
    const details = parseConnectErrorDetails(body.details);
    return new TokulyApiError({
      status: response.status,
      code,
      message,
      details,
      tokulyError,
      raw: body,
    });
  }

  const message =
    typeof body === "string" && body.length > 0 ? body : `HTTP ${response.status}`;
  return new TokulyApiError({
    status: response.status,
    message,
    tokulyError,
    raw: body,
  });
}

function timeoutSignal(timeoutMs: number): { signal: AbortSignal; cleanup: () => void } {
  if (typeof AbortSignal.timeout === "function") {
    return { signal: AbortSignal.timeout(timeoutMs), cleanup: () => {} };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new Error(`Timeout after ${timeoutMs}ms`));
  }, timeoutMs);
  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(timer),
  };
}

function combineSignals(
  timeoutMs: number | undefined,
  signal: AbortSignal | undefined,
): { signal: AbortSignal | undefined; cleanup: () => void } {
  const cleanups: Array<() => void> = [];
  const signals: AbortSignal[] = [];
  if (typeof timeoutMs === "number" && timeoutMs > 0) {
    const t = timeoutSignal(timeoutMs);
    signals.push(t.signal);
    cleanups.push(t.cleanup);
  }
  if (signal) {
    signals.push(signal);
  }

  const cleanup = () => {
    for (const fn of cleanups) fn();
  };

  if (signals.length === 0) {
    return { signal: undefined, cleanup };
  }
  if (signals.length === 1) {
    return { signal: signals[0], cleanup };
  }
  if (typeof AbortSignal.any === "function") {
    return { signal: AbortSignal.any(signals), cleanup };
  }

  const controller = new AbortController();
  const abort = () => {
    if (!controller.signal.aborted) {
      const reason = signals.find((s) => s.aborted)?.reason;
      controller.abort(reason);
    }
  };
  for (const s of signals) {
    if (s.aborted) {
      abort();
      break;
    }
    s.addEventListener("abort", abort, { once: true });
  }
  cleanups.push(() => {
    for (const s of signals) {
      s.removeEventListener("abort", abort);
    }
  });
  return { signal: controller.signal, cleanup };
}

export class AuthServiceClient {
  private readonly client: TokulyClient;

  constructor(client: TokulyClient) {
    this.client = client;
  }

  getAuthCapabilities(
    request: Record<string, never> | undefined = {},
    options?: CallOptions,
  ): Promise<GetAuthCapabilitiesResponse> {
    return this.client.call<GetAuthCapabilitiesResponse>(
      "tokuly.identity.v1.AuthService",
      "GetAuthCapabilities",
      request ?? {},
      options,
    );
  }

  checkHandle(
    request: CheckHandleRequest,
    options?: CallOptions,
  ): Promise<CheckHandleResponse> {
    return this.client.call<CheckHandleResponse>(
      "tokuly.identity.v1.AuthService",
      "CheckHandle",
      request,
      options,
    );
  }

  requestPasswordReset(
    request: RequestPasswordResetRequest,
    options?: CallOptions,
  ): Promise<RequestPasswordResetResponse> {
    return this.client.call<RequestPasswordResetResponse>(
      "tokuly.identity.v1.AuthService",
      "RequestPasswordReset",
      request,
      options,
    );
  }
}

export class TokulyClient {
  readonly baseUrl: string;
  readonly timeoutMs: number | undefined;
  readonly clientPlatform: string | undefined;
  readonly auth: AuthServiceClient;
  readonly tokuly: TokulyServices;

  private readonly accessToken: TokulyClientOptions["accessToken"];
  private readonly fetchImpl: typeof fetch;
  private readonly defaultHeaders: HeadersInit | undefined;

  constructor(options: TokulyClientOptions) {
    if (!options || typeof options.baseUrl !== "string" || options.baseUrl.length === 0) {
      throw new Error("TokulyClient requires a baseUrl");
    }
    this.baseUrl = trimTrailingSlash(options.baseUrl);
    this.accessToken = options.accessToken;
    this.timeoutMs = options.timeoutMs;
    this.clientPlatform = options.clientPlatform;
    this.defaultHeaders = options.headers;
    const fetchImpl = options.fetch ?? globalThis.fetch;
    if (typeof fetchImpl !== "function") {
      throw new Error("TokulyClient requires fetch in this runtime");
    }
    this.fetchImpl = fetchImpl.bind(globalThis);
    this.auth = new AuthServiceClient(this);
    this.tokuly = createTokulyServices(this);
  }

  async call<TResponse = unknown>(
    service: string,
    method: string,
    request: unknown = {},
    options: CallOptions = {},
  ): Promise<TResponse> {
    const url = `${this.baseUrl}/${normalizeService(service)}/${normalizeMethod(method)}`;
    const headers = mergeHeaders(this.defaultHeaders, options.headers, {
      "content-type": "application/json",
      "connect-protocol-version": "1",
    });

    if (this.clientPlatform) {
      headers.set("x-tokuly-client", this.clientPlatform);
    }

    const accessToken = await resolveAccessToken(this.accessToken);
    if (accessToken) {
      headers.set("authorization", `Bearer ${accessToken}`);
    }

    const timeoutMs = options.timeoutMs ?? this.timeoutMs;
    const { signal, cleanup } = combineSignals(timeoutMs, options.signal);

    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method: "POST",
        headers,
        body: JSON.stringify(request ?? {}),
        signal,
      });
    } catch (cause) {
      if (cause instanceof TokulyApiError) throw cause;
      const message = cause instanceof Error ? cause.message : "Network request failed";
      throw new TokulyApiError({
        status: 0,
        code: "network_error",
        message,
        cause,
        raw: cause,
      });
    } finally {
      cleanup();
    }

    const body = await readJsonBody(response);
    if (!response.ok) {
      throw buildApiError(response, body);
    }

    return body as TResponse;
  }


  async *callStream<TResponse = unknown>(
    service: string,
    method: string,
    request: unknown = {},
    options: CallOptions = {},
  ): AsyncIterable<TResponse> {
    const url = `${this.baseUrl}/${normalizeService(service)}/${normalizeMethod(method)}`;
    const headers = mergeHeaders(this.defaultHeaders, options.headers, {
      "content-type": "application/connect+json",
      "connect-protocol-version": "1",
      accept: "application/connect+json",
    });

    if (this.clientPlatform) {
      headers.set("x-tokuly-client", this.clientPlatform);
    }

    const accessToken = await resolveAccessToken(this.accessToken);
    if (accessToken) {
      headers.set("authorization", `Bearer ${accessToken}`);
    }

    const timeoutMs = options.timeoutMs ?? this.timeoutMs;
    const { signal, cleanup } = combineSignals(timeoutMs, options.signal);

    const requestText = JSON.stringify(request ?? {});
    const requestBytes = new TextEncoder().encode(requestText);
    const frame = new Uint8Array(5 + requestBytes.length);
    new DataView(frame.buffer).setUint32(1, requestBytes.length, false);
    frame.set(requestBytes, 5);

    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method: "POST",
        headers,
        body: frame,
        signal,
      });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Network request failed";
      throw new TokulyApiError({
        status: 0,
        code: "network_error",
        message,
        cause,
        raw: cause,
      });
    } finally {
      cleanup();
    }

    if (!response.ok) {
      throw buildApiError(response, await readJsonBody(response));
    }
    if (!response.body) {
      throw new TokulyApiError({
        status: response.status,
        code: "unavailable",
        message: "streaming response body is unavailable in this runtime",
      });
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffered = new Uint8Array(0);
    let sawEnd = false;

    const append = (chunk: Uint8Array) => {
      const next = new Uint8Array(buffered.length + chunk.length);
      next.set(buffered, 0);
      next.set(chunk, buffered.length);
      buffered = next;
    };

    while (!sawEnd) {
      while (buffered.length >= 5) {
        const flags = buffered[0]!;
        const length = new DataView(buffered.buffer, buffered.byteOffset, buffered.byteLength).getUint32(1, false);
        if (buffered.length < 5 + length) break;
        const payload = buffered.slice(5, 5 + length);
        buffered = buffered.slice(5 + length);
        const text = decoder.decode(payload);
        const value = text.length === 0 ? {} : JSON.parse(text);
        if ((flags & 0x02) !== 0) {
          sawEnd = true;
          if (isRecord(value) && isRecord(value.error)) {
            const error = value.error;
            throw new TokulyApiError({
              status: response.status,
              code: typeof error.code === "string" ? error.code : undefined,
              message: typeof error.message === "string" ? error.message : "Connect stream failed",
              details: parseConnectErrorDetails(error.details),
              raw: error,
            });
          }
          break;
        }
        if ((flags & 0x01) !== 0) {
          throw new TokulyApiError({
            status: response.status,
            code: "unimplemented",
            message: "compressed Connect stream frames are not supported",
            raw: value,
          });
        }
        yield value as TResponse;
      }
      if (sawEnd) break;
      const { done, value } = await reader.read();
      if (done) {
        if (!sawEnd) {
          throw new TokulyApiError({
            status: response.status,
            code: "data_loss",
            message: "Connect stream ended without an end-of-stream frame",
          });
        }
        break;
      }
      if (value) append(value);
    }
  }

  request<TResponse = unknown>(
    service: string,
    method: string,
    request: unknown = {},
    options: CallOptions = {},
  ): Promise<TResponse> {
    return this.call<TResponse>(service, method, request, options);
  }
}
