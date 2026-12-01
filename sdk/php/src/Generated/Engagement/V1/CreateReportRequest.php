<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.CreateReportRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateReportRequest extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.CreateReportRequest';

    public ?SubjectRef $subject = null;
    /** @var string|int|null ReportCategory name */
    public string|int|null $category = null;
    public ?string $text = null;
    public ?bool $forward_to_remote = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subject', 'subject', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['category', 'category', 2, 'enum', 'optional', ['enum', ReportCategory::class]],
        ['text', 'text', 3, 'string', 'optional', null],
        ['forward_to_remote', 'forwardToRemote', 4, 'bool', 'optional', null],
        ];
    }
}
