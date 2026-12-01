<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.Community`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Community extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.Community';

    public ?string $id = null;
    public ?string $handle = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?Image $icon = null;
    public ?Image $banner = null;
    /** @var list<Rule> */
    public array $rules = [];
    /** @var list<string> */
    public array $tags = [];
    /** @var string|int|null CommunityCategory name */
    public string|int|null $category = null;
    public ?string $language = null;
    /** @var string|int|null CommunityVisibility name */
    public string|int|null $visibility = null;
    public ?string $school_name = null;
    public ?int $member_count = null;
    public ?int $thread_count = null;
    public ?UserSummary $owner = null;
    /** @var list<string> */
    public array $join_questions = [];
    public ?CommunitySettings $settings = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $last_activity_at = null;
    public ?int $max_members = null;
    public ?CommunityViewer $viewer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['handle', 'handle', 2, 'string', 'optional', null],
        ['name', 'name', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['icon', 'icon', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['banner', 'banner', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['rules', 'rules', 7, 'message', 'repeated', ['message', Rule::class]],
        ['tags', 'tags', 8, 'string', 'repeated', null],
        ['category', 'category', 9, 'enum', 'optional', ['enum', CommunityCategory::class]],
        ['language', 'language', 10, 'string', 'optional', null],
        ['visibility', 'visibility', 11, 'enum', 'optional', ['enum', CommunityVisibility::class]],
        ['school_name', 'schoolName', 12, 'string', 'optional', null],
        ['member_count', 'memberCount', 13, 'int32', 'optional', null],
        ['thread_count', 'threadCount', 14, 'int32', 'optional', null],
        ['owner', 'owner', 15, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['join_questions', 'joinQuestions', 16, 'string', 'repeated', null],
        ['settings', 'settings', 17, 'message', 'optional', ['message', CommunitySettings::class]],
        ['created_at', 'createdAt', 18, 'message', 'optional', 'timestamp'],
        ['last_activity_at', 'lastActivityAt', 19, 'message', 'optional', 'timestamp'],
        ['max_members', 'maxMembers', 20, 'int32', 'optional', null],
        ['viewer', 'viewer', 21, 'message', 'optional', ['message', CommunityViewer::class]],
        ];
    }
}
