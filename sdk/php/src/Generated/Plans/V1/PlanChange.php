<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.plans.v1.PlanChange`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class PlanChange
{
    public const PLAN_CHANGE_UNSPECIFIED = 0;
    public const PLAN_CHANGE_INVITED = 1;
    public const PLAN_CHANGE_UPDATED = 2;
    public const PLAN_CHANGE_CANCELLED = 3;
    public const PLAN_CHANGE_PARTICIPANTS = 4;
    public const PLAN_CHANGE_REMOVED = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'PLAN_CHANGE_UNSPECIFIED' => 0,
        'PLAN_CHANGE_INVITED' => 1,
        'PLAN_CHANGE_UPDATED' => 2,
        'PLAN_CHANGE_CANCELLED' => 3,
        'PLAN_CHANGE_PARTICIPANTS' => 4,
        'PLAN_CHANGE_REMOVED' => 5,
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
