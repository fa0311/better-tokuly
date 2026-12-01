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
}
