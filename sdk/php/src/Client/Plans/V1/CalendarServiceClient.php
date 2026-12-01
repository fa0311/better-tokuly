<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Plans\V1\GetCalendarRequest;
use Tokuly\Sdk\Generated\Plans\V1\GetCalendarResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.plans.v1.CalendarService`.
 */
final class CalendarServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.plans.v1.CalendarService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetCalendar' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.CalendarService/GetCalendar', 'request' => GetCalendarRequest::class, 'response' => GetCalendarResponse::class],
    ];

    /**
     * @param GetCalendarRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCalendar(GetCalendarRequest|array $request, array $headers = []): GetCalendarResponse
    {
        return $this->callUnary('GetCalendar', $request, GetCalendarRequest::class, GetCalendarResponse::class, $headers);
    }
}
