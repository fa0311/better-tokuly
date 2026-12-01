<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Tests;

use RuntimeException;
use Tokuly\Sdk\HttpResponse;
use Tokuly\Sdk\Transport;

/** Records requests and replays queued responses. Never opens a socket. */
final class MockTransport implements Transport
{
    /** @var list<array{url: string, headers: array<string, string>, body: string}> */
    public array $requests = [];

    /** @var list<HttpResponse> */
    private array $responses;

    /** @param list<HttpResponse> $responses */
    public function __construct(array $responses)
    {
        $this->responses = array_values($responses);
    }

    public function send(string $url, array $headers, string $body): HttpResponse
    {
        $this->requests[] = ['url' => $url, 'headers' => $headers, 'body' => $body];
        if ($this->responses === []) {
            throw new RuntimeException('MockTransport has no queued response');
        }
        return array_shift($this->responses);
    }

    public function sendStreaming(string $url, array $headers, string $body, callable $onChunk): HttpResponse
    {
        $response = $this->send($url, $headers, $body);
        if ($response->body !== '') {
            $onChunk($response->body);
        }
        return $response;
    }
}
