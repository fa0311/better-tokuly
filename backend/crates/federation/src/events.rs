//! Event topics and payloads of the federation domain (see
//! `docs/domains/federation.md`). Written in the transaction of the change
//! they describe.
use serde::{Deserialize, Serialize};
use tokuly_core::{
    outbound::{Emojis, Localized},
    prelude::*,
};

/// A reply or mention from another server no longer counts: its post was
/// deleted there or narrowed to an audience, or its account is gone.
/// Payload: [`InteractionWithdrawn`]. Lets its notifications (named by
/// `data.interaction_id`) be withdrawn.
pub const INTERACTION_WITHDRAWN: &str = "federation.interaction.withdrawn";
/// The post of a reply or mention from another server was edited there.
/// Payload: [`InteractionEdited`]. Lets its notifications quote it as it
/// reads now (its content warning, when it gained one).
pub const INTERACTION_EDITED: &str = "federation.interaction.edited";

/// A request of an account elsewhere to follow a locked account here is gone
/// without the owner's answer: taken back, or ended by a block, a suspension
/// or the end of either account. Payload: [`FollowRequestWithdrawn`]. Lets its
/// notification (named by `data.request_id`) be withdrawn.
pub const FOLLOW_REQUEST_WITHDRAWN: &str = "federation.follow_request.withdrawn";

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, sqlx::FromRow)]
pub struct FollowRequestWithdrawn {
    pub request_id: Uuid,
    /// The account here that was asked.
    pub user_id: Uuid,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct InteractionWithdrawn {
    pub interaction_id: Uuid,
    /// The account here it was for.
    pub user_id: Uuid,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InteractionEdited {
    pub interaction_id: Uuid,
    /// The account here it is for.
    pub user_id: Uuid,
    /// What its notifications show now.
    pub body: Localized,
    /// The custom emoji of its server the body names, their pictures served by this one.
    pub emojis: Emojis,
    /// The version: the post's `updated` (never later than when it came).
    pub edited_at: Time,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_payloads_keep_their_shape() {
        let (interaction_id, user_id) = (Uuid::now_v7(), Uuid::now_v7());
        let edited_at = now();
        assert_eq!(
            serde_json::to_value(InteractionWithdrawn { interaction_id, user_id }).unwrap(),
            serde_json::json!({ "interaction_id": interaction_id, "user_id": user_id })
        );
        assert_eq!(
            serde_json::to_value(FollowRequestWithdrawn { request_id: interaction_id, user_id }).unwrap(),
            serde_json::json!({ "request_id": interaction_id, "user_id": user_id })
        );
        assert_eq!(
            serde_json::to_value(InteractionEdited {
                interaction_id,
                user_id,
                body: Localized::same(":cat:"),
                emojis: [("cat".to_owned(), "/remote/1".to_owned())].into(),
                edited_at
            })
            .unwrap(),
            serde_json::json!({
                "interaction_id": interaction_id,
                "user_id": user_id,
                "body": { "ja": ":cat:", "en": ":cat:" },
                "emojis": { "cat": "/remote/1" },
                "edited_at": edited_at,
            })
        );
    }
}
