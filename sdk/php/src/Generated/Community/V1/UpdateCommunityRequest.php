<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.UpdateCommunityRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateCommunityRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.UpdateCommunityRequest';

    public ?string $community_id = null;
    public ?string $name = null;
    public ?string $handle = null;
    public ?string $description = null;
    /** @var string|int|null CommunityCategory name */
    public string|int|null $category = null;
    /** @var string|int|null CommunityVisibility name */
    public string|int|null $visibility = null;
    public ?string $language = null;
    public ?StringList $tags = null;
    public ?RuleList $rules = null;
    public ?StringList $join_questions = null;
    public ?string $icon_asset_id = null;
    public ?string $banner_asset_id = null;
    public ?string $school_name = null;
    public ?CommunitySettings $settings = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['community_id', 'communityId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['handle', 'handle', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['category', 'category', 5, 'enum', 'optional', ['enum', CommunityCategory::class]],
        ['visibility', 'visibility', 6, 'enum', 'optional', ['enum', CommunityVisibility::class]],
        ['language', 'language', 7, 'string', 'optional', null],
        ['tags', 'tags', 8, 'message', 'optional', ['message', StringList::class]],
        ['rules', 'rules', 9, 'message', 'optional', ['message', RuleList::class]],
        ['join_questions', 'joinQuestions', 10, 'message', 'optional', ['message', StringList::class]],
        ['icon_asset_id', 'iconAssetId', 11, 'string', 'optional', null],
        ['banner_asset_id', 'bannerAssetId', 12, 'string', 'optional', null],
        ['school_name', 'schoolName', 13, 'string', 'optional', null],
        ['settings', 'settings', 14, 'message', 'optional', ['message', CommunitySettings::class]],
        ];
    }
}
