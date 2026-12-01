<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.engagement.v1.ReportCategory`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ReportCategory
{
    public const REPORT_CATEGORY_UNSPECIFIED = 0;
    public const REPORT_CATEGORY_SPAM = 1;
    public const REPORT_CATEGORY_HARASSMENT = 2;
    public const REPORT_CATEGORY_HATE = 3;
    public const REPORT_CATEGORY_SEXUAL = 4;
    public const REPORT_CATEGORY_VIOLENCE = 5;
    public const REPORT_CATEGORY_SELF_HARM = 6;
    public const REPORT_CATEGORY_ILLEGAL = 7;
    public const REPORT_CATEGORY_IMPERSONATION = 8;
    public const REPORT_CATEGORY_COPYRIGHT = 9;
    public const REPORT_CATEGORY_OTHER = 10;

    /** @var array<string,int> */
    public const VALUES = [
        'REPORT_CATEGORY_UNSPECIFIED' => 0,
        'REPORT_CATEGORY_SPAM' => 1,
        'REPORT_CATEGORY_HARASSMENT' => 2,
        'REPORT_CATEGORY_HATE' => 3,
        'REPORT_CATEGORY_SEXUAL' => 4,
        'REPORT_CATEGORY_VIOLENCE' => 5,
        'REPORT_CATEGORY_SELF_HARM' => 6,
        'REPORT_CATEGORY_ILLEGAL' => 7,
        'REPORT_CATEGORY_IMPERSONATION' => 8,
        'REPORT_CATEGORY_COPYRIGHT' => 9,
        'REPORT_CATEGORY_OTHER' => 10,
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
