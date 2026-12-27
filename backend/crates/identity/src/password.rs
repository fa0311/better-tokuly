//! Passwords: whether a new one is hard enough to guess (zxcvbn), and hashing
//! (Argon2id), run off the async executor.
use argon2::{
    Argon2,
    password_hash::{PasswordHasher as _, PasswordVerifier as _, phc::PasswordHash},
};
use sqlx::PgConnection;
use tokuly_core::{events, prelude::*};

use crate::maintenance::UserRef;

/// The least zxcvbn score (0 to 4) a new password needs: 2, which is about
/// 10^6 guesses. Eight random characters have it, and guessing at sign-in is
/// limited long before; a higher bar would only turn away passwords that are
/// good enough. The clients are told it (`AuthCapabilities.password_min_score`).
pub const MIN_SCORE: u8 = 2;

/// Whose password it is: what others know about them is guessed first.
#[derive(Debug, Clone, Copy, Default)]
pub struct Owner<'a> {
    pub handle: &'a str,
    pub display_name: &'a str,
    pub email: &'a str,
}

impl<'a> From<&'a crate::users::UserRow> for Owner<'a> {
    fn from(user: &'a crate::users::UserRow) -> Self {
        Self {
            handle: &user.handle,
            display_name: &user.display_name,
            email: user.email.as_deref().unwrap_or_default(),
        }
    }
}

impl Owner<'_> {
    /// The words a password must not lean on: the product's name, then the
    /// handle, the name and the address before its `@`, each whole and by its
    /// parts, from three characters on. `passwordWords` of `@tokuly/core` makes the same
    /// list (`passwords.json` holds both to it).
    fn words(&self) -> Vec<String> {
        let mailbox = self.email.rsplit_once('@').map_or(self.email, |(mailbox, _)| mailbox);
        let mut words: Vec<String> = Vec::new();
        for text in ["tokuly", self.handle, self.display_name, mailbox] {
            let text = text.trim().to_lowercase();
            for word in std::iter::once(text.as_str()).chain(text.split(|c: char| !c.is_alphanumeric())) {
                if word.chars().count() >= 3 && !words.iter().any(|known| known == word) {
                    words.push(word.to_owned());
                }
            }
        }
        words
    }
}

/// How hard `password` is to guess, from 0 to 4.
fn score(password: &str, owner: Owner<'_>) -> u8 {
    let words = owner.words();
    zxcvbn::zxcvbn(password, &words.iter().map(String::as_str).collect::<Vec<_>>()).score().into()
}

/// Gives an account another password (`hash`: of [`hash_new`]) and tells the
/// other domains in the same transaction. Every change goes through here:
/// what was made under the old password hangs on the event.
pub(crate) async fn replace(tx: &mut PgConnection, user_id: Uuid, hash: &str) -> AppResult<()> {
    sqlx::query("UPDATE users SET password_hash = $2 WHERE id = $1").bind(user_id).bind(hash).execute(&mut *tx).await?;
    events::emit(
        &mut *tx,
        "identity.user.password_changed",
        Key::of("user", user_id),
        Some(user_id),
        &UserRef { user_id },
    )
    .await?;
    Ok(())
}

/// Judges a password someone chose and hashes it into a PHC string. The only
/// way to a hash, so no password is stored that was not judged. Its length is
/// the request's rule (`identity.proto`). Passwords from before are not judged
/// again: `verify` only compares.
pub async fn hash_new(password: &str, owner: Owner<'_>) -> AppResult<String> {
    let password = password.to_owned();
    let (handle, display_name, email) =
        (owner.handle.to_owned(), owner.display_name.to_owned(), owner.email.to_owned());
    tokio::task::spawn_blocking(move || {
        // The estimate takes under a millisecond, but a text made for it a fifth of a second.
        let owner = Owner { handle: &handle, display_name: &display_name, email: &email };
        ensure!(
            score(&password, owner) >= MIN_SCORE,
            invalid,
            "PASSWORD_TOO_WEAK",
            "this password is easy to guess: it is close to common words or patterns, or to the account's own name"
        );
        Argon2::default()
            .hash_password(password.as_bytes())
            .map(|h| h.to_string())
            .map_err(|e| AppError::internal(anyhow::anyhow!("password hash: {e}")))
    })
    .await
    .map_err(|e| AppError::internal(anyhow::anyhow!("password hash task: {e}")))?
}

/// Verifies a password. `stored` of `None` (unknown user, or an account
/// without a password) still performs a hash so timing does not reveal which.
pub async fn verify(password: &str, stored: Option<&str>) -> bool {
    // PHC string of a throwaway password, used only to burn comparable time.
    const DUMMY: &str =
        "$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHRzb21lc2FsdA$Z2KmMbTmM0LZj2pP3YBBDX0LPsgqtTNT0EXW4bXDq1g";
    let password = password.to_owned();
    let (hash, real) = match stored {
        Some(h) => (h.to_owned(), true),
        None => (DUMMY.to_owned(), false),
    };
    tokio::task::spawn_blocking(move || {
        let ok = PasswordHash::new(&hash)
            .map(|parsed| Argon2::default().verify_password(password.as_bytes(), &parsed).is_ok())
            .unwrap_or(false);
        ok && real
    })
    .await
    .unwrap_or(false)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn hash_then_verify() {
        let h = hash_new("correct horse battery", Owner::default()).await.unwrap();
        assert!(h.starts_with("$argon2id$"));
        assert!(verify("correct horse battery", Some(&h)).await);
        assert!(!verify("wrong", Some(&h)).await);
        assert!(!verify("anything", None).await);
        assert!(!verify("anything", Some("not-a-phc-string")).await);
    }

    #[derive(serde::Deserialize)]
    struct Shared {
        words: Vec<WordsCase>,
        scores: Vec<ScoreCase>,
    }
    #[derive(serde::Deserialize)]
    struct WordsCase {
        owner: SharedOwner,
        words: Vec<String>,
    }
    #[derive(serde::Deserialize)]
    struct ScoreCase {
        password: String,
        #[serde(default)]
        owner: SharedOwner,
        score: u8,
    }
    #[derive(serde::Deserialize, Default)]
    #[serde(rename_all = "camelCase", default)]
    struct SharedOwner {
        handle: String,
        display_name: String,
        email: String,
    }
    impl SharedOwner {
        fn owner(&self) -> Owner<'_> {
            Owner { handle: &self.handle, display_name: &self.display_name, email: &self.email }
        }
    }

    /// The clients' tests read the same file (`password-strength.test.ts`).
    #[test]
    fn the_shared_passwords_score_as_in_the_clients() {
        let shared: Shared =
            serde_json::from_str(include_str!("../../../../packages/core/src/session/passwords.json")).unwrap();
        for case in &shared.words {
            assert_eq!(case.owner.owner().words(), case.words);
        }
        for case in &shared.scores {
            assert_eq!(score(&case.password, case.owner.owner()), case.score, "{}", case.password);
        }
    }

    #[tokio::test]
    async fn a_guessable_password_gets_no_hash() {
        let owner = Owner { handle: "haru_0412", ..Default::default() };
        for weak in ["iloveyou1", "tokuly123", "haru_0412", "Haru2010"] {
            assert_eq!(hash_new(weak, owner).await.unwrap_err().reason, "PASSWORD_TOO_WEAK", "{weak}");
        }
        // Somebody else's handle is no reason.
        assert!(hash_new("kX9#vQ2m", owner).await.is_ok());
    }
}
