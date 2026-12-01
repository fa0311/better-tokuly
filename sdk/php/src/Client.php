<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

use InvalidArgumentException;
use JsonException;

/** Tokuly client: Connect RPC unary calls and server-streaming calls over HTTP POST. */
final class Client
{
    private readonly string $baseUrl;
    private readonly ?string $accessToken;
    private readonly mixed $tokenProvider;
    private readonly float $timeout;
    private readonly ?string $clientName;
    private readonly Transport $transport;

    /**
     * @param array{
     *   baseUrl: string,
     *   accessToken?: string|callable|null,
     *   timeout?: float,
     *   client?: string|null,
     *   transport?: Transport|null
     * } $options
     */
    public function __construct(array $options = [])
    {
        $baseUrl = $options['baseUrl'] ?? null;
        if (!is_string($baseUrl) || preg_match('#^https?://#i', $baseUrl) !== 1) {
            throw new InvalidArgumentException('baseUrl must be an http(s) URL');
        }
        $this->baseUrl = rtrim($baseUrl, '/');

        $token = $options['accessToken'] ?? null;
        $this->accessToken = is_string($token) ? $token : null;
        $this->tokenProvider = is_callable($token) && !is_string($token) ? $token : null;
        if ($token !== null && $this->accessToken === null && $this->tokenProvider === null) {
            throw new InvalidArgumentException('accessToken must be a string or a callable token provider');
        }

        $timeout = $options['timeout'] ?? 30.0;
        if ((!is_int($timeout) && !is_float($timeout)) || $timeout <= 0) {
            throw new InvalidArgumentException('timeout must be a positive number of seconds');
        }
        $this->timeout = (float) $timeout;

        $clientName = $options['client'] ?? null;
        if ($clientName !== null && !is_string($clientName)) {
            throw new InvalidArgumentException('client must be a string');
        }
        $this->clientName = $clientName !== null && $clientName !== '' ? $clientName : null;

        $transport = $options['transport'] ?? new CurlTransport($this->timeout);
        if (!$transport instanceof Transport) {
            throw new InvalidArgumentException('transport must implement ' . Transport::class);
        }
        $this->transport = $transport;
    }

    /**
     * Call any unary RPC. The request is a JSON-like array/map (or an object);
     * fields must use protoJSON lowerCamelCase names.
     *
     * @param array<string, mixed>|object|null $request
     * @return array<string, mixed> Decoded protoJSON response
     */
    public function call(string $service, string $method, array|object|null $request = null): array
    {
        self::assertIdentifier($service, 'service');
        self::assertIdentifier($method, 'method', true);

        try {
            $body = json_encode(
                is_array($request) ? (object) $request : ($request ?? new \stdClass()),
                JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE,
            );
        } catch (JsonException $e) {
            throw new InvalidArgumentException('request is not JSON encodable: ' . $e->getMessage(), 0, $e);
        }

        $headers = [
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
            'Connect-Protocol-Version' => '1',
            'Connect-Timeout-Ms' => (string) (int) ceil($this->timeout * 1000),
        ];
        $token = $this->token();
        if ($token !== null && $token !== '') {
            $headers['Authorization'] = 'Bearer ' . $token;
        }
        if ($this->clientName !== null) {
            $headers['x-tokuly-client'] = $this->clientName;
        }

        $response = $this->transport->send(
            $this->baseUrl . '/' . $service . '/' . $method,
            $headers,
            $body,
        );
        $json = json_decode($response->body, true);
        $decoded = is_array($json) ? $json : [];

        if ($response->status < 200 || $response->status >= 300) {
            throw new ApiException(
                $response->status,
                is_string($decoded['code'] ?? null) ? $decoded['code'] : null,
                is_string($decoded['message'] ?? null) ? $decoded['message'] : '',
                is_array($decoded['details'] ?? null) ? $decoded['details'] : [],
                self::reason($response->headers),
                $response->headers,
            );
        }
        if (!is_array($json)) {
            throw new ApiException(
                $response->status,
                ConnectCode::INTERNAL,
                $service . '/' . $method . ': invalid JSON response',
                [],
                self::reason($response->headers),
                $response->headers,
            );
        }
        return $json;
    }


    /**
     * Starts a server-streaming RPC and invokes $onMessage for each decoded protoJSON frame.
     *
     * @param array<string, mixed>|object|null $request
     * @param callable(array<string, mixed>): void $onMessage
     */
    public function callStream(string $service, string $method, array|object|null $request, callable $onMessage): void
    {
        self::assertIdentifier($service, 'service');
        self::assertIdentifier($method, 'method', true);
        $json = json_encode(
            is_array($request) ? (object) $request : ($request ?? new \stdClass()),
            JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE,
        );
        $frame = "\0" . pack('N', strlen($json)) . $json;
        $headers = [
            'Content-Type' => 'application/connect+json',
            'Accept' => 'application/connect+json',
            'Connect-Protocol-Version' => '1',
        ];
        $token = $this->token();
        if ($token !== null && $token !== '') {
            $headers['Authorization'] = 'Bearer ' . $token;
        }
        if ($this->clientName !== null) {
            $headers['x-tokuly-client'] = $this->clientName;
        }

        $buffer = '';
        $finished = false;
        $protocolError = null;
        $response = $this->transport->sendStreaming(
            $this->baseUrl . '/' . $service . '/' . $method,
            $headers,
            $frame,
            static function (string $chunk) use (&$buffer, &$finished, &$protocolError, $onMessage): void {
                $buffer .= $chunk;
                while (!$finished && strlen($buffer) >= 5) {
                    $flags = ord($buffer[0]);
                    $length = unpack('N', substr($buffer, 1, 4))[1];
                    if (strlen($buffer) < 5 + $length) {
                        return;
                    }
                    $payload = substr($buffer, 5, $length);
                    $buffer = substr($buffer, 5 + $length);
                    if (($flags & 1) !== 0) {
                        $protocolError = 'compressed Connect stream frames are not supported';
                        return;
                    }
                    $decoded = json_decode($payload === '' ? '{}' : $payload, true);
                    if (!is_array($decoded)) {
                        $protocolError = 'invalid JSON in Connect stream frame';
                        return;
                    }
                    if (($flags & 2) !== 0) {
                        $finished = true;
                        if (isset($decoded['error']) && is_array($decoded['error'])) {
                            $protocolError = is_string($decoded['error']['message'] ?? null)
                                ? $decoded['error']['message']
                                : 'Connect stream failed';
                        }
                        return;
                    }
                    $onMessage($decoded);
                }
            },
        );

        if ($response->status < 200 || $response->status >= 300) {
            $decoded = json_decode($response->body, true);
            $error = is_array($decoded) ? $decoded : [];
            throw new ApiException(
                $response->status,
                is_string($error['code'] ?? null) ? $error['code'] : null,
                is_string($error['message'] ?? null) ? $error['message'] : 'Connect stream failed',
                is_array($error['details'] ?? null) ? $error['details'] : [],
                self::reason($response->headers),
                $response->headers,
            );
        }
        if ($protocolError !== null) {
            throw new ApiException($response->status, ConnectCode::INTERNAL, $protocolError, [], null, $response->headers);
        }
        if (!$finished) {
            throw new ApiException($response->status, ConnectCode::INTERNAL, 'Connect stream ended without an end-of-stream frame', [], null, $response->headers);
        }
    }

    /** Generated dynamic wrappers for every service in proto/tokuly. */
    public function generated(): GeneratedServices
    {
        return new GeneratedServices($this);
    }

    /** `tokuly.identity.v1.AuthService/GetAuthCapabilities` — works anonymously. */
    public function getAuthCapabilities(): AuthCapabilities
    {
        return AuthCapabilities::fromJson($this->call(Services::AUTH, Services::GET_AUTH_CAPABILITIES));
    }

    /** `tokuly.identity.v1.AuthService/CheckHandle` — works anonymously. */
    public function checkHandle(string $handle): CheckHandleResult
    {
        return CheckHandleResult::fromJson($this->call(
            Services::AUTH,
            Services::CHECK_HANDLE,
            ['handle' => $handle],
        ));
    }

    private function token(): ?string
    {
        $token = $this->tokenProvider === null ? $this->accessToken : ($this->tokenProvider)();
        return is_string($token) && $token !== '' ? $token : null;
    }

    private static function assertIdentifier(string $value, string $label, bool $method = false): void
    {
        $part = '[A-Za-z][A-Za-z0-9_]*';
        $pattern = $method ? '/^' . $part . '$/' : '/^' . $part . '(\.' . $part . ')*$/';
        if (preg_match($pattern, $value) !== 1) {
            throw new InvalidArgumentException('Invalid ' . $label . ': ' . $value);
        }
    }

    /** @param array<string, string> $headers */
    private static function reason(array $headers): ?string
    {
        foreach ($headers as $name => $value) {
            if (strtolower($name) === 'x-tokuly-error') {
                $first = trim(explode(',', $value)[0]);
                return $first !== '' ? $first : null;
            }
        }
        return null;
    }
}
