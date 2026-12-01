<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

/** A raw HTTP response returned by a {@see Transport}. */
final class HttpResponse
{
    /**
     * @param array<string, string> $headers Lower-cased header name => value. Repeated headers are joined with ", ".
     */
    public function __construct(
        public readonly int $status,
        public readonly array $headers,
        public readonly string $body,
    ) {
    }
}
