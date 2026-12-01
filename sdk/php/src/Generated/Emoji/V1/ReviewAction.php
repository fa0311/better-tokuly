<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.emoji.v1.ReviewAction`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ReviewAction
{
    public const REVIEW_ACTION_UNSPECIFIED = 0;
    public const REVIEW_ACTION_SUBMITTED = 1;
    public const REVIEW_ACTION_APPROVED = 2;
    public const REVIEW_ACTION_REJECTED = 3;
    public const REVIEW_ACTION_DISABLED = 4;
    public const REVIEW_ACTION_ENABLED = 5;
    public const REVIEW_ACTION_ADDED = 6;
    public const REVIEW_ACTION_IMPORTED = 7;
    public const REVIEW_ACTION_EDITED = 8;
    public const REVIEW_ACTION_TAKEN_DOWN = 9;

    /** @var array<string,int> */
    public const VALUES = [
        'REVIEW_ACTION_UNSPECIFIED' => 0,
        'REVIEW_ACTION_SUBMITTED' => 1,
        'REVIEW_ACTION_APPROVED' => 2,
        'REVIEW_ACTION_REJECTED' => 3,
        'REVIEW_ACTION_DISABLED' => 4,
        'REVIEW_ACTION_ENABLED' => 5,
        'REVIEW_ACTION_ADDED' => 6,
        'REVIEW_ACTION_IMPORTED' => 7,
        'REVIEW_ACTION_EDITED' => 8,
        'REVIEW_ACTION_TAKEN_DOWN' => 9,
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
