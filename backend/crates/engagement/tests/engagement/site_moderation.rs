//! What site moderation reads under a subject its role opens, and what stays
//! with those who may see the subject.
use serde_json::{Value, json};
use tokuly_core::staff_looks::{Look, LookKind};

use crate::common::*;

#[tokio::test]
async fn what_stands_under_a_closed_subject_is_read_by_the_role_and_recorded() {
    let ctx = start().await;
    let (owner, member, stranger) =
        (ctx.app.user("owner").await, ctx.app.user("member").await, ctx.app.user("stranger").await);
    let moderator = ctx.app.user_with_roles("moderator", &["moderator"]).await;
    let closed = ctx.videos.add(owner.id, "会員だけのもの");
    let comment = ctx.comment(&member, &closed, "会員のコメント").await;
    ctx.reply(&member, &comment.id, "返信").await;
    let subject = json!({ "type": closed.subject_ref().r#type.to_i32(), "id": closed.id });
    let reads = [
        ("CommentService", "ListComments", json!({ "subject": subject })),
        ("CommentService", "GetComment", json!({ "commentId": comment.id })),
        ("CommentService", "ListReplies", json!({ "commentId": comment.id })),
        ("EngagementService", "GetEngagement", json!({ "subject": subject })),
        ("ReactionService", "ListReactions", json!({ "subject": subject })),
    ];
    let ask = async |user, (service, method, request): &(&str, &str, Value)| {
        ctx.call::<_, Value>(service, method, Some(user), request).await
    };
    // Where everybody may read it, so does a moderator.
    for read in &reads {
        ask(&moderator, read).await.unwrap_or_else(|err| panic!("{}: {err:?}", read.1));
    }
    assert!(ctx.app.looks_of(&moderator).is_empty());

    ctx.videos.update(closed.id, |subject| subject.audience = Audience::Only(vec![member.id]));
    let look = Look::at_community(LookKind::Community, closed.id);
    for (n, read) in reads.iter().enumerate() {
        assert!(ask(&stranger, read).await.is_err(), "{}", read.1);
        ask(&member, read).await.unwrap();
        ask(&moderator, read).await.unwrap_or_else(|err| panic!("{}: {err:?}", read.1));
        assert_eq!(ctx.app.looks_of(&moderator), vec![look.clone(); n + 1], "{}", read.1);
    }
    // Reading is all the role does.
    let write = json!({ "subject": subject, "text": "書けない" });
    assert!(ctx.call::<_, Value>("CommentService", "CreateComment", Some(&moderator), &write).await.is_err());
    let like = json!({ "subject": subject, "reaction": { "kind": "REACTION_KIND_LIKE" } });
    assert!(ctx.call::<_, Value>("ReactionService", "SetReaction", Some(&moderator), &like).await.is_err());
    assert_eq!(ctx.app.looks_of(&moderator).len(), reads.len());
}
