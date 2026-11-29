//! A verified sign-in for a mini app's server (`docs/miniapps.md`, #916): a
//! one-time authorization code the page receives through the bridge and the
//! mini app's server redeems at the token endpoint with its PKCE verifier
//! and client secret.
//!
//! Codes are the OAuth authorization server's (`oauth-as`, #720), so a code
//! is redeemed like any other. This crate's mini-app side decides whether a
//! person may sign in; the server issues the code through [`SignInCodes`],
//! which the authorization server provides once it is in place. Until then
//! sign-in is unavailable (`SIGN_IN_UNAVAILABLE`).
use async_trait::async_trait;
use tokuly_core::prelude::*;

/// The scope a sign-in code is issued for: it opens no Tokuly API, only
/// says who the person is to this mini app (`sub` = their ID for it).
pub const SIGN_IN_SCOPE: &str = "miniapp:account";

/// What a sign-in code is issued for.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SignInCode {
    /// The mini app's application, the OAuth client that redeems the code.
    pub client_id: Uuid,
    /// The person as this mini app knows them (`MiniAppPerson.app_user_id`):
    /// never a Tokuly user ID.
    pub subject: String,
    /// The page's PKCE challenge (RFC 7636 `S256`).
    pub code_challenge: String,
}

#[async_trait]
pub trait SignInCodes: Send + Sync + 'static {
    /// An authorization code for `code`, for [`SIGN_IN_SCOPE`]: short-lived
    /// and redeemable once, by `client_id` with the verifier of the challenge.
    async fn issue(&self, code: SignInCode) -> AppResult<String>;
}

/// Whether `challenge` is an RFC 7636 `S256` challenge: the unpadded
/// base64url of a SHA-256 digest (43 characters of the base64url alphabet).
pub(crate) fn is_s256_challenge(challenge: &str) -> bool {
    challenge.len() == 43 && challenge.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_an_s256_challenge_is_taken() {
        // RFC 7636 appendix B.
        assert!(is_s256_challenge("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"));
        for bad in [
            "",
            "plain-verifier",
            "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-c",
            "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw+cM",
            "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM=",
        ] {
            assert!(!is_s256_challenge(bad), "{bad:?}");
        }
    }
}
