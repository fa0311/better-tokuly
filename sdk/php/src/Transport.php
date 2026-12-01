<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

/** The HTTP boundary. Swap this out for tests or a custom HTTP stack. */
interface Transport
{
    /**
     * @param array<string, string> $headers
     * @throws ApiException when the server cannot be reached
     */
    public function send(string $url, array $headers, string $body): HttpResponse;

    /**
     * Sends a request and passes each response chunk to $onChunk as it arrives.
     *
     * @param array<string, string> $headers
     * @param callable(string): void $onChunk
     */
    public function sendStreaming(string $url, array $headers, string $body, callable $onChunk): HttpResponse;
}
