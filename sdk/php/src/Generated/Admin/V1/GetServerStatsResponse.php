<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.GetServerStatsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetServerStatsResponse extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.GetServerStatsResponse';

    public ?UserStats $users = null;
    /** @var list<ContentCount> */
    public array $content = [];
    public ?ModerationStats $moderation = null;
    public ?QueueStats $queues = null;
    /** @var list<DependencyStatus> */
    public array $dependencies = [];
    public ?\DateTimeImmutable $generated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['users', 'users', 1, 'message', 'optional', ['message', UserStats::class]],
        ['content', 'content', 2, 'message', 'repeated', ['message', ContentCount::class]],
        ['moderation', 'moderation', 3, 'message', 'optional', ['message', ModerationStats::class]],
        ['queues', 'queues', 4, 'message', 'optional', ['message', QueueStats::class]],
        ['dependencies', 'dependencies', 5, 'message', 'repeated', ['message', DependencyStatus::class]],
        ['generated_at', 'generatedAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
