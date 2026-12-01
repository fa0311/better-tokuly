<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

/** Connect error codes, as sent in the JSON `code` field. */
final class ConnectCode
{
    public const CANCELED = 'canceled';
    public const UNKNOWN = 'unknown';
    public const INVALID_ARGUMENT = 'invalid_argument';
    public const DEADLINE_EXCEEDED = 'deadline_exceeded';
    public const NOT_FOUND = 'not_found';
    public const ALREADY_EXISTS = 'already_exists';
    public const PERMISSION_DENIED = 'permission_denied';
    public const RESOURCE_EXHAUSTED = 'resource_exhausted';
    public const FAILED_PRECONDITION = 'failed_precondition';
    public const ABORTED = 'aborted';
    public const OUT_OF_RANGE = 'out_of_range';
    public const UNIMPLEMENTED = 'unimplemented';
    public const INTERNAL = 'internal';
    public const UNAVAILABLE = 'unavailable';
    public const DATA_LOSS = 'data_loss';
    public const UNAUTHENTICATED = 'unauthenticated';

    private function __construct()
    {
    }
}
