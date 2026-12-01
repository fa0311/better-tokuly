<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.school.v1.AssignmentUrgency`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class AssignmentUrgency
{
    public const ASSIGNMENT_URGENCY_UNSPECIFIED = 0;
    public const ASSIGNMENT_URGENCY_OVERDUE = 1;
    public const ASSIGNMENT_URGENCY_TODAY = 2;
    public const ASSIGNMENT_URGENCY_TOMORROW = 3;
    public const ASSIGNMENT_URGENCY_THIS_WEEK = 4;
    public const ASSIGNMENT_URGENCY_LATER = 5;
    public const ASSIGNMENT_URGENCY_DONE = 6;

    /** @var array<string,int> */
    public const VALUES = [
        'ASSIGNMENT_URGENCY_UNSPECIFIED' => 0,
        'ASSIGNMENT_URGENCY_OVERDUE' => 1,
        'ASSIGNMENT_URGENCY_TODAY' => 2,
        'ASSIGNMENT_URGENCY_TOMORROW' => 3,
        'ASSIGNMENT_URGENCY_THIS_WEEK' => 4,
        'ASSIGNMENT_URGENCY_LATER' => 5,
        'ASSIGNMENT_URGENCY_DONE' => 6,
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
