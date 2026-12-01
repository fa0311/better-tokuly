<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

use RuntimeException;

/** A refused call. Every field is kept as the server sent it. */
final class ApiException extends RuntimeException
{
    /**
     * @param array<int, mixed> $details Connect error details (protobuf `Any` in JSON), unchanged
     * @param array<string, string> $headers Response headers, lower-cased
     */
    public function __construct(
        public readonly int $status,
        public readonly ?string $connectCode,
        string $message,
        public readonly array $details = [],
        public readonly ?string $reason = null,
        public readonly array $headers = [],
    ) {
        parent::__construct($message);
    }

    /** Compare with the machine-readable reason (`x-tokuly-error`), e.g. `HANDLE_TAKEN`. */
    public function is(string $reason): bool
    {
        return $this->reason === $reason;
    }
}
