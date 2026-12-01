<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.dev.v1.MiniAppReviewState`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class MiniAppReviewState
{
    public const MINI_APP_REVIEW_STATE_UNSPECIFIED = 0;
    public const MINI_APP_REVIEW_STATE_DRAFT = 1;
    public const MINI_APP_REVIEW_STATE_IN_REVIEW = 2;
    public const MINI_APP_REVIEW_STATE_APPROVED = 3;
    public const MINI_APP_REVIEW_STATE_REJECTED = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'MINI_APP_REVIEW_STATE_UNSPECIFIED' => 0,
        'MINI_APP_REVIEW_STATE_DRAFT' => 1,
        'MINI_APP_REVIEW_STATE_IN_REVIEW' => 2,
        'MINI_APP_REVIEW_STATE_APPROVED' => 3,
        'MINI_APP_REVIEW_STATE_REJECTED' => 4,
    ];

    private function __construct()
    {
    }

    public static function nameFor(int $number): ?string
    {
        $name = array_search($number, self::VALUES, true);
        return $name === false ? null : (string) $name;
    }

    public static function valueFor(string $name): ?int
    {
        return self::VALUES[$name] ?? null;
    }
}
