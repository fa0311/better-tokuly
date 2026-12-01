<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

use RuntimeException;

/** cURL transport for unary Connect JSON calls. No third-party packages. */
final class CurlTransport implements Transport
{
    public function __construct(private readonly float $timeout = 30.0)
    {
        if (!extension_loaded('curl')) {
            throw new RuntimeException('The PHP curl extension is required (php-curl).');
        }
        if ($timeout <= 0) {
            throw new \InvalidArgumentException('timeout must be a positive number of seconds');
        }
    }

    public function send(string $url, array $headers, string $body): HttpResponse
    {
        $handle = curl_init($url);
        if ($handle === false) {
            throw new RuntimeException('curl_init failed');
        }

        $responseHeaders = [];
        curl_setopt_array($handle, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => self::headerLines($headers),
            CURLOPT_TIMEOUT_MS => max(1, (int) ceil($this->timeout * 1000)),
            CURLOPT_FOLLOWLOCATION => false, // never replay a bearer token to another host
            CURLOPT_HEADERFUNCTION => static function ($curl, string $line) use (&$responseHeaders): int {
                $length = strlen($line);
                $colon = strpos($line, ':');
                if ($colon !== false) {
                    $name = strtolower(trim(substr($line, 0, $colon)));
                    $value = trim(substr($line, $colon + 1));
                    if ($name !== '') {
                        $responseHeaders[$name] = isset($responseHeaders[$name])
                            ? $responseHeaders[$name] . ', ' . $value
                            : $value;
                    }
                }
                return $length;
            },
        ]);

        $raw = curl_exec($handle);
        $status = (int) curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
        $error = curl_error($handle);
        // No curl_close(): deprecated since PHP 8.5 and a no-op since PHP 8.0.

        if ($raw === false) {
            throw new ApiException(
                $status,
                ConnectCode::UNAVAILABLE,
                $error !== '' ? $error : 'request failed',
                [],
                'UNREACHABLE',
                $responseHeaders,
            );
        }
        return new HttpResponse($status, $responseHeaders, $raw);
    }


    public function sendStreaming(string $url, array $headers, string $body, callable $onChunk): HttpResponse
    {
        $handle = curl_init($url);
        if ($handle === false) {
            throw new \RuntimeException('curl_init failed');
        }

        $responseHeaders = [];
        $errorBody = '';
        $callbackError = null;
        curl_setopt_array($handle, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_HTTPHEADER => self::headerLines($headers),
            CURLOPT_TIMEOUT_MS => max(1, (int) ceil($this->timeout * 1000)),
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_HEADERFUNCTION => static function ($curl, string $line) use (&$responseHeaders): int {
                $length = strlen($line);
                $colon = strpos($line, ':');
                if ($colon !== false) {
                    $name = strtolower(trim(substr($line, 0, $colon)));
                    $value = trim(substr($line, $colon + 1));
                    if ($name !== '') {
                        $responseHeaders[$name] = isset($responseHeaders[$name])
                            ? $responseHeaders[$name] . ', ' . $value
                            : $value;
                    }
                }
                return $length;
            },
            CURLOPT_WRITEFUNCTION => static function ($curl, string $chunk) use ($onChunk, &$errorBody, &$callbackError): int {
                try {
                    $onChunk($chunk);
                } catch (\Throwable $e) {
                    $callbackError = $e;
                    return 0;
                }
                if (strlen($errorBody) < 1048576) {
                    $errorBody .= $chunk;
                }
                return strlen($chunk);
            },
        ]);

        $result = curl_exec($handle);
        $status = (int) curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
        $error = curl_error($handle);
        if ($callbackError instanceof \Throwable) {
            throw new ApiException($status, ConnectCode::INTERNAL, 'stream callback failed: ' . $callbackError->getMessage(), [], 'STREAM_CALLBACK_FAILED', $responseHeaders);
        }
        if ($result === false) {
            throw new ApiException($status, ConnectCode::UNAVAILABLE, $error !== '' ? $error : 'request failed', [], 'UNREACHABLE', $responseHeaders);
        }
        return new HttpResponse($status, $responseHeaders, $errorBody);
    }

    /** @param array<string, string> $headers @return list<string> */
    private static function headerLines(array $headers): array
    {
        $lines = [];
        foreach ($headers as $name => $value) {
            $lines[] = $name . ': ' . $value;
        }
        return $lines;
    }
}
