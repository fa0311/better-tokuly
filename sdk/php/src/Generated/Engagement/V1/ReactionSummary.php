<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.ReactionSummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReactionSummary extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.ReactionSummary';

    public string|int|null $like_count = null;
    public string|int|null $dislike_count = null;
    /** @var list<EmojiCount> */
    public array $emoji_counts = [];
    public string|int|null $emoji_total = null;
    public ?int $distinct_emoji = null;
    public ?Reaction $viewer_reaction = null;
    /** @var list<Reaction> */
    public array $viewer_reactions = [];
    public ?ReactionRules $rules = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['like_count', 'likeCount', 1, 'int64', 'optional', null],
        ['dislike_count', 'dislikeCount', 2, 'int64', 'optional', null],
        ['emoji_counts', 'emojiCounts', 3, 'message', 'repeated', ['message', EmojiCount::class]],
        ['emoji_total', 'emojiTotal', 4, 'int64', 'optional', null],
        ['distinct_emoji', 'distinctEmoji', 8, 'int32', 'optional', null],
        ['viewer_reaction', 'viewerReaction', 5, 'message', 'optional', ['message', Reaction::class]],
        ['viewer_reactions', 'viewerReactions', 6, 'message', 'repeated', ['message', Reaction::class]],
        ['rules', 'rules', 7, 'message', 'optional', ['message', ReactionRules::class]],
        ];
    }
}
