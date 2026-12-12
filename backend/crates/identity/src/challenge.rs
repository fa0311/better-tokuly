//! The challenge an operator can put in front of sign-up, the password reset
//! mail and a sign-in after repeated failures (`challenge`).
//!
//! [`ChallengeProvider`] is the seam: what is handed to the client and how
//! its answer is checked. The one provider is [`ProofOfWork`], ALTCHA's
//! proof of work (the `altcha` crate, its official Rust implementation):
//! the device computes, nobody is shown anything, and no third party learns
//! who visits. A hosted provider (a widget and a token checked with its
//! service) is another implementation of the trait.
//!
//! A proof of work does not tell a person from a program; it makes each
//! request cost its sender time, which a browser pays once and a script
//! pays for every account it makes.
use std::time::Duration;

use altcha::{
    Challenge as PowChallenge, CreateChallengeOptions, Payload, VerifySolutionOptions, create_challenge,
    verify_solution,
};
use async_trait::async_trait;
use chrono::Utc;
use tokuly_core::prelude::*;
use tokuly_proto::identity::ChallengeKind;

use crate::{Identity, config::Challenge};

/// How long a challenge may be answered.
const ANSWER_WITHIN: Duration = Duration::from_secs(300);
/// Failed sign-ins (from one address, or for one account) before the next needs an answer.
const FAILED_SIGN_INS_BEFORE_CHALLENGE: i64 = 3;
/// How long failed sign-ins count.
const FAILED_SIGN_INS_WINDOW: Duration = Duration::from_secs(900);

/// What stands in front of a request: handed out by `GetChallenge`,
/// answered in `challenge_response`.
#[async_trait]
pub trait ChallengeProvider: Send + Sync + 'static {
    fn kind(&self) -> ChallengeKind;

    /// A fresh challenge, as the client is handed it.
    fn issue(&self) -> AppResult<String>;

    /// Whether `response` answers a challenge of this provider that has not
    /// been answered before.
    async fn verify(&self, core: &Core, response: &str) -> AppResult<bool>;
}

/// ALTCHA's proof of work (v2) with iterated SHA-256, the one algorithm of
/// the protocol a phone's JavaScript computes fast enough without native
/// code. The challenge names a counter the server chose at random below
/// `work`: the client tries counters from zero until the key matches, so
/// the work has an upper bound.
pub struct ProofOfWork {
    /// Signs the challenge, so that only ours are answered.
    secret: String,
    /// Signs the key of the solution, so that checking an answer derives nothing.
    key_secret: String,
    work: u32,
}

impl ProofOfWork {
    pub fn new(core: &Core, work: u32) -> Self {
        Self {
            secret: hex::encode(core.keys.derive("identity.challenge")),
            key_secret: hex::encode(core.keys.derive("identity.challenge.key")),
            // What a phone still computes, and what is still work.
            work: work.clamp(1_000, 20_000_000),
        }
    }
}

#[async_trait]
impl ChallengeProvider for ProofOfWork {
    fn kind(&self) -> ChallengeKind {
        ChallengeKind::CHALLENGE_KIND_POW
    }

    fn issue(&self) -> AppResult<String> {
        let challenge = create_challenge(CreateChallengeOptions {
            algorithm: "SHA-256".to_owned(),
            cost: 1,
            // The upper half: no challenge is answered at the first tries.
            counter: Some(rand::random_range(self.work / 2..=self.work)),
            expires_at: Some((Utc::now() + ANSWER_WITHIN).timestamp()),
            hmac_signature_secret: Some(self.secret.clone()),
            hmac_key_signature_secret: Some(self.key_secret.clone()),
            ..Default::default()
        })
        .map_err(|e| AppError::internal(anyhow::anyhow!("challenge: {e}")))?;
        serde_json::to_string(&challenge).map_err(|e| AppError::internal(anyhow::anyhow!("challenge: {e}")))
    }

    async fn verify(&self, core: &Core, response: &str) -> AppResult<bool> {
        let Ok(Payload { challenge, solution }) = serde_json::from_str::<Payload>(response) else {
            return Ok(false);
        };
        if !self.solved(&challenge, &solution) {
            return Ok(false);
        }
        // Once: a solved challenge is not a pass for five minutes of requests.
        core.cache.set_nx(&format!("challenge:used:{}", challenge.parameters.nonce), "1", ANSWER_WITHIN * 2).await
    }
}

impl ProofOfWork {
    /// Whether `solution` solves `challenge`, one of ours that has not expired.
    fn solved(&self, challenge: &PowChallenge, solution: &altcha::Solution) -> bool {
        // An unsigned challenge is anyone's: the signature is what makes it ours.
        if challenge.signature.is_none() || challenge.parameters.key_signature.is_none() {
            return false;
        }
        verify_solution(VerifySolutionOptions {
            hmac_key_signature_secret: Some(self.key_secret.clone()),
            ..VerifySolutionOptions::new(challenge, solution, &self.secret)
        })
        .is_ok_and(|result| result.verified)
    }
}

impl Identity {
    /// The provider the operator chose, `None` when nothing is asked.
    pub(crate) fn challenge_provider(&self) -> Option<Box<dyn ChallengeProvider>> {
        match self.cfg.challenge {
            Challenge::Off => None,
            Challenge::Pow => Some(Box::new(ProofOfWork::new(&self.core, self.cfg.challenge_work))),
        }
    }

    /// Refuses with `CHALLENGE_REQUIRED` unless `response` answers a
    /// challenge of ours, where the operator asks for one.
    pub(crate) async fn require_challenge(&self, response: &str) -> AppResult<()> {
        let Some(provider) = self.challenge_provider() else { return Ok(()) };
        let answered = !response.is_empty() && provider.verify(&self.core, response).await?;
        ensure!(answered, precondition, "CHALLENGE_REQUIRED", "answer the challenge first (AuthService.GetChallenge)");
        Ok(())
    }

    /// [`Self::require_challenge`] for a sign-in: only after failed ones
    /// from `ip` or for `identifier` ([`Self::count_failed_sign_in`]).
    pub(crate) async fn require_challenge_after_failures(
        &self,
        response: &str,
        ip: &str,
        identifier: &str,
    ) -> AppResult<()> {
        if self.challenge_provider().is_none() {
            return Ok(());
        }
        for key in failed_sign_in_keys(ip, identifier) {
            let failed: Option<i64> = redis::cmd("GET").arg(&key).query_async(&mut self.core.cache.conn()).await?;
            if failed.unwrap_or(0) >= FAILED_SIGN_INS_BEFORE_CHALLENGE {
                return self.require_challenge(response).await;
            }
        }
        Ok(())
    }

    /// Counts a failed sign-in against its address and the account named.
    pub(crate) async fn count_failed_sign_in(&self, ip: &str, identifier: &str) {
        if self.challenge_provider().is_none() {
            return;
        }
        for key in failed_sign_in_keys(ip, identifier) {
            let counted: Result<(), redis::RedisError> = redis::pipe()
                .cmd("INCR")
                .arg(&key)
                .ignore()
                .cmd("EXPIRE")
                .arg(&key)
                .arg(FAILED_SIGN_INS_WINDOW.as_secs())
                .ignore()
                .query_async(&mut self.core.cache.conn())
                .await;
            if let Err(e) = counted {
                tracing::warn!(error = %e, "failed sign-in not counted");
            }
        }
    }

    /// A sign-in that succeeded: the account's failures are forgotten (the
    /// address's are not: it may be trying many accounts).
    pub(crate) async fn forget_failed_sign_ins(&self, identifier: &str) {
        if self.challenge_provider().is_some() {
            let _ = self.core.cache.del(&format!("signin:failed:id:{identifier}")).await;
        }
    }
}

fn failed_sign_in_keys(ip: &str, identifier: &str) -> [String; 2] {
    [format!("signin:failed:ip:{ip}"), format!("signin:failed:id:{identifier}")]
}

#[cfg(test)]
mod tests {
    use altcha::{SolveChallengeOptions, solve_challenge};

    use super::*;

    fn provider(secret: &str) -> ProofOfWork {
        ProofOfWork { secret: secret.to_owned(), key_secret: format!("{secret}-key"), work: 2_000 }
    }

    fn solve(challenge: &str) -> (PowChallenge, altcha::Solution) {
        let challenge: PowChallenge = serde_json::from_str(challenge).unwrap();
        let solution = solve_challenge(SolveChallengeOptions::new(&challenge)).unwrap().unwrap();
        (challenge, solution)
    }

    #[test]
    fn a_challenge_is_solved_within_its_work_and_only_ours_counts() {
        let ours = provider("ours");
        let (challenge, solution) = solve(&ours.issue().unwrap());
        assert_eq!(challenge.parameters.algorithm, "SHA-256");
        assert!((1_000..=2_000).contains(&solution.counter), "{}", solution.counter);
        assert!(ours.solved(&challenge, &solution));

        // A key that was not found (the prefix the challenge names, the rest guessed), another
        // server's challenge, one without a signature.
        let guessed = format!("{}{}", challenge.parameters.key_prefix, "0".repeat(32));
        let wrong = altcha::Solution { derived_key: guessed, ..solution.clone() };
        assert!(!ours.solved(&challenge, &wrong));
        assert!(!provider("theirs").solved(&challenge, &solution));
        let unsigned = PowChallenge { signature: None, ..challenge.clone() };
        assert!(!ours.solved(&unsigned, &solution));
    }

    /// The vector the clients' solver is tested with
    /// (`packages/core/src/session/challenge.test.ts`): both compute the
    /// key the same way.
    #[test]
    fn the_key_of_a_counter_is_the_one_the_clients_compute() {
        let key = "215125078bf4740bd6d3d33bdb11917757c7ef7033703ae013f739d1612f7c85";
        let challenge = PowChallenge {
            parameters: altcha::ChallengeParameters {
                algorithm: "SHA-256".to_owned(),
                cost: 1,
                data: None,
                expires_at: None,
                key_length: 32,
                key_prefix: key[..32].to_owned(),
                key_signature: None,
                memory_cost: None,
                nonce: "101112131415161718191a1b1c1d1e1f".to_owned(),
                parallelism: None,
                salt: "000102030405060708090a0b0c0d0e0f".to_owned(),
            },
            signature: None,
        };
        let solution = solve_challenge(SolveChallengeOptions::new(&challenge)).unwrap().unwrap();
        assert_eq!((solution.counter, solution.derived_key.as_str()), (1234, key));
    }

    #[test]
    fn an_expired_challenge_is_not_answered() {
        let ours = provider("ours");
        let (mut challenge, solution) = solve(&ours.issue().unwrap());
        // Moving the expiry breaks the signature; an honestly expired one is refused by its date.
        challenge.parameters.expires_at = Some(Utc::now().timestamp() + 3_600);
        assert!(!ours.solved(&challenge, &solution));
        let past = create_challenge(CreateChallengeOptions {
            algorithm: "SHA-256".to_owned(),
            cost: 1,
            counter: Some(10),
            expires_at: Some(Utc::now().timestamp() - 1),
            hmac_signature_secret: Some(ours.secret.clone()),
            hmac_key_signature_secret: Some(ours.key_secret.clone()),
            ..Default::default()
        })
        .unwrap();
        let solution = solve_challenge(SolveChallengeOptions::new(&past)).unwrap().unwrap();
        assert!(!ours.solved(&past, &solution));
    }
}
