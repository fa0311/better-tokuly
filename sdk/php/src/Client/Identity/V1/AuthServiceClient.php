<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Identity\V1\ApproveDeviceLoginRequest;
use Tokuly\Sdk\Generated\Identity\V1\ApproveDeviceLoginResponse;
use Tokuly\Sdk\Generated\Identity\V1\AuthResponse;
use Tokuly\Sdk\Generated\Identity\V1\BeginPasskeyRegistrationRequest;
use Tokuly\Sdk\Generated\Identity\V1\BeginPasskeyRegistrationResponse;
use Tokuly\Sdk\Generated\Identity\V1\BeginPasskeySignInRequest;
use Tokuly\Sdk\Generated\Identity\V1\BeginPasskeySignInResponse;
use Tokuly\Sdk\Generated\Identity\V1\CheckHandleRequest;
use Tokuly\Sdk\Generated\Identity\V1\CheckHandleResponse;
use Tokuly\Sdk\Generated\Identity\V1\CreateWebHandoffRequest;
use Tokuly\Sdk\Generated\Identity\V1\CreateWebHandoffResponse;
use Tokuly\Sdk\Generated\Identity\V1\FinishPasskeyRegistrationRequest;
use Tokuly\Sdk\Generated\Identity\V1\FinishPasskeyRegistrationResponse;
use Tokuly\Sdk\Generated\Identity\V1\FinishPasskeySignInRequest;
use Tokuly\Sdk\Generated\Identity\V1\GetAuthCapabilitiesRequest;
use Tokuly\Sdk\Generated\Identity\V1\GetAuthCapabilitiesResponse;
use Tokuly\Sdk\Generated\Identity\V1\GetDeviceLoginRequest;
use Tokuly\Sdk\Generated\Identity\V1\GetDeviceLoginResponse;
use Tokuly\Sdk\Generated\Identity\V1\ListDeviceAccountsRequest;
use Tokuly\Sdk\Generated\Identity\V1\ListDeviceAccountsResponse;
use Tokuly\Sdk\Generated\Identity\V1\PollDeviceLoginRequest;
use Tokuly\Sdk\Generated\Identity\V1\PollDeviceLoginResponse;
use Tokuly\Sdk\Generated\Identity\V1\RefreshTokenRequest;
use Tokuly\Sdk\Generated\Identity\V1\RemoveDeviceAccountRequest;
use Tokuly\Sdk\Generated\Identity\V1\RemoveDeviceAccountResponse;
use Tokuly\Sdk\Generated\Identity\V1\RequestEmailVerificationRequest;
use Tokuly\Sdk\Generated\Identity\V1\RequestEmailVerificationResponse;
use Tokuly\Sdk\Generated\Identity\V1\RequestPasswordResetRequest;
use Tokuly\Sdk\Generated\Identity\V1\RequestPasswordResetResponse;
use Tokuly\Sdk\Generated\Identity\V1\ResetPasswordRequest;
use Tokuly\Sdk\Generated\Identity\V1\ResetPasswordResponse;
use Tokuly\Sdk\Generated\Identity\V1\SignInRequest;
use Tokuly\Sdk\Generated\Identity\V1\SignOutRequest;
use Tokuly\Sdk\Generated\Identity\V1\SignOutResponse;
use Tokuly\Sdk\Generated\Identity\V1\SignUpRequest;
use Tokuly\Sdk\Generated\Identity\V1\StartDeviceLoginRequest;
use Tokuly\Sdk\Generated\Identity\V1\StartDeviceLoginResponse;
use Tokuly\Sdk\Generated\Identity\V1\SwitchAccountRequest;
use Tokuly\Sdk\Generated\Identity\V1\VerifyEmailRequest;
use Tokuly\Sdk\Generated\Identity\V1\VerifyEmailResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.identity.v1.AuthService`.
 */
final class AuthServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.identity.v1.AuthService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'SignUp' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/SignUp', 'request' => SignUpRequest::class, 'response' => AuthResponse::class],
        'SignIn' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/SignIn', 'request' => SignInRequest::class, 'response' => AuthResponse::class],
        'RefreshToken' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/RefreshToken', 'request' => RefreshTokenRequest::class, 'response' => AuthResponse::class],
        'SignOut' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/SignOut', 'request' => SignOutRequest::class, 'response' => SignOutResponse::class],
        'CheckHandle' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/CheckHandle', 'request' => CheckHandleRequest::class, 'response' => CheckHandleResponse::class],
        'GetAuthCapabilities' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/GetAuthCapabilities', 'request' => GetAuthCapabilitiesRequest::class, 'response' => GetAuthCapabilitiesResponse::class],
        'BeginPasskeyRegistration' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/BeginPasskeyRegistration', 'request' => BeginPasskeyRegistrationRequest::class, 'response' => BeginPasskeyRegistrationResponse::class],
        'FinishPasskeyRegistration' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/FinishPasskeyRegistration', 'request' => FinishPasskeyRegistrationRequest::class, 'response' => FinishPasskeyRegistrationResponse::class],
        'BeginPasskeySignIn' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/BeginPasskeySignIn', 'request' => BeginPasskeySignInRequest::class, 'response' => BeginPasskeySignInResponse::class],
        'FinishPasskeySignIn' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/FinishPasskeySignIn', 'request' => FinishPasskeySignInRequest::class, 'response' => AuthResponse::class],
        'RequestEmailVerification' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/RequestEmailVerification', 'request' => RequestEmailVerificationRequest::class, 'response' => RequestEmailVerificationResponse::class],
        'VerifyEmail' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/VerifyEmail', 'request' => VerifyEmailRequest::class, 'response' => VerifyEmailResponse::class],
        'RequestPasswordReset' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/RequestPasswordReset', 'request' => RequestPasswordResetRequest::class, 'response' => RequestPasswordResetResponse::class],
        'ResetPassword' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/ResetPassword', 'request' => ResetPasswordRequest::class, 'response' => ResetPasswordResponse::class],
        'StartDeviceLogin' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/StartDeviceLogin', 'request' => StartDeviceLoginRequest::class, 'response' => StartDeviceLoginResponse::class],
        'PollDeviceLogin' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/PollDeviceLogin', 'request' => PollDeviceLoginRequest::class, 'response' => PollDeviceLoginResponse::class],
        'GetDeviceLogin' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/GetDeviceLogin', 'request' => GetDeviceLoginRequest::class, 'response' => GetDeviceLoginResponse::class],
        'ApproveDeviceLogin' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/ApproveDeviceLogin', 'request' => ApproveDeviceLoginRequest::class, 'response' => ApproveDeviceLoginResponse::class],
        'ListDeviceAccounts' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/ListDeviceAccounts', 'request' => ListDeviceAccountsRequest::class, 'response' => ListDeviceAccountsResponse::class],
        'SwitchAccount' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/SwitchAccount', 'request' => SwitchAccountRequest::class, 'response' => AuthResponse::class],
        'RemoveDeviceAccount' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/RemoveDeviceAccount', 'request' => RemoveDeviceAccountRequest::class, 'response' => RemoveDeviceAccountResponse::class],
        'CreateWebHandoff' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AuthService/CreateWebHandoff', 'request' => CreateWebHandoffRequest::class, 'response' => CreateWebHandoffResponse::class],
    ];

    /**
     * @param SignUpRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function signUp(SignUpRequest|array $request, array $headers = []): AuthResponse
    {
        return $this->callUnary('SignUp', $request, SignUpRequest::class, AuthResponse::class, $headers);
    }

    /**
     * @param SignInRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function signIn(SignInRequest|array $request, array $headers = []): AuthResponse
    {
        return $this->callUnary('SignIn', $request, SignInRequest::class, AuthResponse::class, $headers);
    }

    /**
     * @param RefreshTokenRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function refreshToken(RefreshTokenRequest|array $request, array $headers = []): AuthResponse
    {
        return $this->callUnary('RefreshToken', $request, RefreshTokenRequest::class, AuthResponse::class, $headers);
    }

    /**
     * @param SignOutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function signOut(SignOutRequest|array $request, array $headers = []): SignOutResponse
    {
        return $this->callUnary('SignOut', $request, SignOutRequest::class, SignOutResponse::class, $headers);
    }

    /**
     * @param CheckHandleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function checkHandle(CheckHandleRequest|array $request, array $headers = []): CheckHandleResponse
    {
        return $this->callUnary('CheckHandle', $request, CheckHandleRequest::class, CheckHandleResponse::class, $headers);
    }

    /**
     * @param GetAuthCapabilitiesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getAuthCapabilities(GetAuthCapabilitiesRequest|array $request, array $headers = []): GetAuthCapabilitiesResponse
    {
        return $this->callUnary('GetAuthCapabilities', $request, GetAuthCapabilitiesRequest::class, GetAuthCapabilitiesResponse::class, $headers);
    }

    /**
     * @param BeginPasskeyRegistrationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function beginPasskeyRegistration(BeginPasskeyRegistrationRequest|array $request, array $headers = []): BeginPasskeyRegistrationResponse
    {
        return $this->callUnary('BeginPasskeyRegistration', $request, BeginPasskeyRegistrationRequest::class, BeginPasskeyRegistrationResponse::class, $headers);
    }

    /**
     * @param FinishPasskeyRegistrationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function finishPasskeyRegistration(FinishPasskeyRegistrationRequest|array $request, array $headers = []): FinishPasskeyRegistrationResponse
    {
        return $this->callUnary('FinishPasskeyRegistration', $request, FinishPasskeyRegistrationRequest::class, FinishPasskeyRegistrationResponse::class, $headers);
    }

    /**
     * @param BeginPasskeySignInRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function beginPasskeySignIn(BeginPasskeySignInRequest|array $request, array $headers = []): BeginPasskeySignInResponse
    {
        return $this->callUnary('BeginPasskeySignIn', $request, BeginPasskeySignInRequest::class, BeginPasskeySignInResponse::class, $headers);
    }

    /**
     * @param FinishPasskeySignInRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function finishPasskeySignIn(FinishPasskeySignInRequest|array $request, array $headers = []): AuthResponse
    {
        return $this->callUnary('FinishPasskeySignIn', $request, FinishPasskeySignInRequest::class, AuthResponse::class, $headers);
    }

    /**
     * @param RequestEmailVerificationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function requestEmailVerification(RequestEmailVerificationRequest|array $request, array $headers = []): RequestEmailVerificationResponse
    {
        return $this->callUnary('RequestEmailVerification', $request, RequestEmailVerificationRequest::class, RequestEmailVerificationResponse::class, $headers);
    }

    /**
     * @param VerifyEmailRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function verifyEmail(VerifyEmailRequest|array $request, array $headers = []): VerifyEmailResponse
    {
        return $this->callUnary('VerifyEmail', $request, VerifyEmailRequest::class, VerifyEmailResponse::class, $headers);
    }

    /**
     * @param RequestPasswordResetRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function requestPasswordReset(RequestPasswordResetRequest|array $request, array $headers = []): RequestPasswordResetResponse
    {
        return $this->callUnary('RequestPasswordReset', $request, RequestPasswordResetRequest::class, RequestPasswordResetResponse::class, $headers);
    }

    /**
     * @param ResetPasswordRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function resetPassword(ResetPasswordRequest|array $request, array $headers = []): ResetPasswordResponse
    {
        return $this->callUnary('ResetPassword', $request, ResetPasswordRequest::class, ResetPasswordResponse::class, $headers);
    }

    /**
     * @param StartDeviceLoginRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startDeviceLogin(StartDeviceLoginRequest|array $request, array $headers = []): StartDeviceLoginResponse
    {
        return $this->callUnary('StartDeviceLogin', $request, StartDeviceLoginRequest::class, StartDeviceLoginResponse::class, $headers);
    }

    /**
     * @param PollDeviceLoginRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pollDeviceLogin(PollDeviceLoginRequest|array $request, array $headers = []): PollDeviceLoginResponse
    {
        return $this->callUnary('PollDeviceLogin', $request, PollDeviceLoginRequest::class, PollDeviceLoginResponse::class, $headers);
    }

    /**
     * @param GetDeviceLoginRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getDeviceLogin(GetDeviceLoginRequest|array $request, array $headers = []): GetDeviceLoginResponse
    {
        return $this->callUnary('GetDeviceLogin', $request, GetDeviceLoginRequest::class, GetDeviceLoginResponse::class, $headers);
    }

    /**
     * @param ApproveDeviceLoginRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function approveDeviceLogin(ApproveDeviceLoginRequest|array $request, array $headers = []): ApproveDeviceLoginResponse
    {
        return $this->callUnary('ApproveDeviceLogin', $request, ApproveDeviceLoginRequest::class, ApproveDeviceLoginResponse::class, $headers);
    }

    /**
     * @param ListDeviceAccountsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listDeviceAccounts(ListDeviceAccountsRequest|array $request, array $headers = []): ListDeviceAccountsResponse
    {
        return $this->callUnary('ListDeviceAccounts', $request, ListDeviceAccountsRequest::class, ListDeviceAccountsResponse::class, $headers);
    }

    /**
     * @param SwitchAccountRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function switchAccount(SwitchAccountRequest|array $request, array $headers = []): AuthResponse
    {
        return $this->callUnary('SwitchAccount', $request, SwitchAccountRequest::class, AuthResponse::class, $headers);
    }

    /**
     * @param RemoveDeviceAccountRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeDeviceAccount(RemoveDeviceAccountRequest|array $request, array $headers = []): RemoveDeviceAccountResponse
    {
        return $this->callUnary('RemoveDeviceAccount', $request, RemoveDeviceAccountRequest::class, RemoveDeviceAccountResponse::class, $headers);
    }

    /**
     * @param CreateWebHandoffRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createWebHandoff(CreateWebHandoffRequest|array $request, array $headers = []): CreateWebHandoffResponse
    {
        return $this->callUnary('CreateWebHandoff', $request, CreateWebHandoffRequest::class, CreateWebHandoffResponse::class, $headers);
    }
}
