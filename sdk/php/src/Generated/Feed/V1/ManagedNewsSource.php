<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.ManagedNewsSource`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ManagedNewsSource extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.ManagedNewsSource';

    public ?string $id = null;
    public ?string $name = null;
    public ?string $feed_url = null;
    public ?string $site_url = null;
    public ?string $favicon_url = null;
    public ?string $language = null;
    /** @var list<string> */
    public array $default_tags = [];
    public ?bool $enabled = null;
    public ?bool $from_config = null;
    public ?\DateTimeImmutable $last_fetched_at = null;
    public ?\DateTimeImmutable $last_success_at = null;
    public ?string $last_error = null;
    public ?int $consecutive_failures = null;
    public ?\DateTimeImmutable $next_fetch_at = null;
    public ?int $article_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;
    public ?bool $configured = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['feed_url', 'feedUrl', 3, 'string', 'optional', null],
        ['site_url', 'siteUrl', 4, 'string', 'optional', null],
        ['favicon_url', 'faviconUrl', 5, 'string', 'optional', null],
        ['language', 'language', 6, 'string', 'optional', null],
        ['default_tags', 'defaultTags', 7, 'string', 'repeated', null],
        ['enabled', 'enabled', 8, 'bool', 'optional', null],
        ['from_config', 'fromConfig', 9, 'bool', 'optional', null],
        ['last_fetched_at', 'lastFetchedAt', 10, 'message', 'optional', 'timestamp'],
        ['last_success_at', 'lastSuccessAt', 11, 'message', 'optional', 'timestamp'],
        ['last_error', 'lastError', 12, 'string', 'optional', null],
        ['consecutive_failures', 'consecutiveFailures', 13, 'int32', 'optional', null],
        ['next_fetch_at', 'nextFetchAt', 14, 'message', 'optional', 'timestamp'],
        ['article_count', 'articleCount', 15, 'int32', 'optional', null],
        ['created_at', 'createdAt', 16, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 17, 'message', 'optional', 'timestamp'],
        ['configured', 'configured', 18, 'bool', 'optional', null],
        ];
    }
}
