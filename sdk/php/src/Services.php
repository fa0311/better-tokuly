<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

/** Fully-qualified Connect service names, from proto/tokuly/**. */
final class Services
{
    public const AUTH = 'tokuly.identity.v1.AuthService';
    public const ACCOUNT = 'tokuly.identity.v1.AccountService';
    public const PROFILE = 'tokuly.identity.v1.ProfileService';
    public const NOTES = 'tokuly.notes.v1.NoteService';

    public const GET_AUTH_CAPABILITIES = 'GetAuthCapabilities';
    public const CHECK_HANDLE = 'CheckHandle';

    private function __construct()
    {
    }
}
