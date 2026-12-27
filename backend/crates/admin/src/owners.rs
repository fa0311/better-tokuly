//! Owners the subject resolvers do not name.
//!
//! A report says who owns what was reported, and the owner is who a warning,
//! a suspension or a ban is for. Some content is reported without one: a
//! post in an anonymous channel resolves with nobody as its owner, on
//! purpose, so that nothing a member can do tells them who wrote it. The
//! domain that keeps such content knows the author, and this domain must not
//! depend on it — so the server hands in a lookup ([`HiddenOwners`]).
//!
//! It answers two questions apart ([`Authorship`]): whether the content hides its
//! author, which the content says and which stays true when the account is
//! erased, and who that is, which nobody is from then on. The first alone
//! decides who is kept out of a case: whoever reported it is somebody of the
//! same thread or group, whether or not there still is an author to name. An
//! empty owner never says that nothing is hidden.
//!
//! Both are stored with the case (`moderation_cases.owner_hidden`,
//! `subject_owner_id`), and from there it is handled the way the keeping domain
//! handles it itself:
//!
//! - **Nobody unmasks someone they have a quarrel with.** A moderator who
//!   reported the post, or is otherwise involved in it (the lookup knows:
//!   wrote in that thread, is mentioned or answered by its author), is not
//!   shown the author. The case tells them so, and they can neither resolve
//!   it nor take the post down: another moderator has to.
//! - **Every reveal leaves a trace.** Lists and the answers to changes never
//!   name a hidden owner. `GetCase` does, for a moderator who is not
//!   involved, and writes `case.author_revealed` to the audit log each time.
//!   A resolution or takedown that reaches the author is in the audit log
//!   as every resolution is.
//!
//! Nothing a member can call reaches the lookup.
use std::sync::Arc;

use async_trait::async_trait;
use sqlx::PgConnection;
use tokuly_core::{prelude::*, subject::Authorship};
use tokuly_proto::common::SubjectType;

use crate::Admin;

/// Who answers for content whose resolver names no owner.
#[async_trait]
pub trait HiddenOwners: Send + Sync + 'static {
    /// Whether `subject_id` hides its author, and who that is. The default when
    /// the subject type is not one the implementation knows, or there is no such
    /// subject.
    async fn authorship(&self, subject_type: SubjectType, subject_id: Uuid) -> AppResult<Authorship>;

    /// Whether `user_id` is involved in the subject beyond having written
    /// it: took part in the same conversation, is mentioned or answered by
    /// its author there, reported it inside the keeping domain. Such a
    /// moderator must not learn who the author is. Asked on the transaction
    /// that decides about the subject, where there is one.
    async fn is_party(
        &self,
        conn: &mut PgConnection,
        subject_type: SubjectType,
        subject_id: Uuid,
        user_id: Uuid,
    ) -> AppResult<bool>;
}

impl Admin {
    /// Hands in the lookup for content reported without an owner (see
    /// [`HiddenOwners`]). Call once at startup; a second call is ignored.
    pub fn set_hidden_owners(&self, owners: Arc<dyn HiddenOwners>) {
        let _ = self.hidden_owners.set(owners);
    }

    /// Whose a subject is and whether it hides them: `named` where a report, a
    /// finding or a resolver says whose it is, else what the keeping domain
    /// answers (nothing without a lookup, and for subject types this build does
    /// not know). The one place where that is concluded. No erased account is
    /// among it; one that is erased from here on is left out by whoever writes
    /// it down (`existing_account`).
    pub(crate) async fn authorship(
        &self,
        named: Option<Uuid>,
        subject_type: i32,
        subject_id: Uuid,
    ) -> AppResult<Authorship> {
        let known = match (named.filter(|owner_id| !owner_id.is_nil()), self.hidden_owners.get()) {
            (Some(owner_id), _) => Authorship::named(Some(owner_id)),
            (None, Some(owners)) => match buffa::EnumValue::<SubjectType>::from(subject_type).as_known() {
                Some(subject_type) => owners.authorship(subject_type, subject_id).await?,
                None => Authorship::default(),
            },
            (None, None) => Authorship::default(),
        };
        let account = match known.account {
            Some(account) => self.existing_user(account).await?,
            None => None,
        };
        Ok(Authorship { account, ..known })
    }

    /// Whether `staff_id` must not learn the hidden owner of a subject:
    /// they reported it to site moderation, or the keeping domain says they
    /// are involved. Without a lookup there is nobody to ask, and the answer
    /// is yes.
    pub(crate) async fn is_party_to_hidden(
        &self,
        conn: &mut PgConnection,
        staff_id: Uuid,
        subject_type: i32,
        subject_id: Uuid,
    ) -> AppResult<bool> {
        let reported: bool = sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM moderation_reports r JOIN moderation_cases c ON c.id = r.case_id
                           WHERE c.subject_type = $1 AND c.subject_id = $2 AND r.reporter_id = $3)",
        )
        .bind(subject_type)
        .bind(subject_id)
        .bind(staff_id)
        .fetch_one(&mut *conn)
        .await?;
        if reported {
            return Ok(true);
        }
        let (Some(owners), Some(subject_type)) =
            (self.hidden_owners.get(), buffa::EnumValue::<SubjectType>::from(subject_type).as_known())
        else {
            return Ok(true);
        };
        owners.is_party(conn, subject_type, subject_id, staff_id).await
    }
}
