//! `EngagementService`: every number of a subject at once, and shares.
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use futures::StreamExt as _;
use tokuly_core::prelude::*;
use tokuly_proto::engagement::*;

use crate::{
    Engagement,
    reactions::{self, Pictures},
    shares,
    subjects::{Subject, SubjectKey, requested_type},
};

/// Subjects of a batch resolved at once.
const RESOLVE_CONCURRENCY: usize = 8;

impl Engagement {
    /// The engagement of subjects the viewer may see, in the given order.
    /// Each comes with the ID the request named it by. `map_of`: whose map is
    /// asked whether it shows them ([`map_reader`]).
    async fn engagement_of(
        &self,
        subjects: Vec<(String, Subject)>,
        viewer: Option<Uuid>,
        map_of: Option<Uuid>,
    ) -> AppResult<Vec<SubjectEngagement>> {
        let keys: Vec<SubjectKey> = subjects.iter().map(|(_, subject)| subject.key).collect();
        let numbers = self.stats_for(viewer, &keys).await?;
        let (mut own_reactions, saved) = match viewer {
            Some(viewer) => {
                (reactions::of_user(&self.core, viewer, &keys).await?, self.saved_among(viewer, &keys).await?)
            }
            None => Default::default(),
        };
        let on_map = match map_of {
            Some(viewer) => {
                let asked: Vec<_> = keys.iter().map(|key| (key.kind, key.id)).collect();
                self.core.wheres.on_map(viewer, &asked).await?
            }
            None => Default::default(),
        };
        let resolved: Vec<&Subject> = subjects.iter().map(|(_, subject)| subject).collect();
        let rules = self.rules_of(&resolved).await?;
        let mut summaries: Vec<ReactionSummary> = subjects
            .iter()
            .map(|(_, subject)| {
                let key = subject.key;
                let mut summary = numbers.reactions(key, &own_reactions.remove(&key).unwrap_or_default());
                summary.rules = rules.get(&key).map(|rules| rules.to_proto()).into();
                summary
            })
            .collect();
        let pictures = Pictures::for_summaries(&self.core, viewer, &summaries.iter().collect::<Vec<_>>()).await?;
        summaries.iter_mut().for_each(|summary| pictures.dress_summary(summary));
        Ok(subjects
            .into_iter()
            .zip(summaries)
            .map(|((requested_id, subject), reactions)| {
                let key = subject.key;
                let row = numbers.of(key);
                let place = on_map.get(&(key.kind, key.id));
                SubjectEngagement {
                    subject: key.to_ref().into(),
                    requested_id,
                    reactions: reactions.into(),
                    comment_count: row.comment_count,
                    comment_count_apart: row.comment_count_apart,
                    bookmark_count: row.bookmark_count,
                    share_count: row.share_count,
                    bookmarked: saved.contains(&key),
                    interactions_enabled: subject.info.interactions_enabled,
                    where_id: place.map(|(id, _)| id.to_string()).unwrap_or_default(),
                    where_read_number: place.map(|(_, read)| read.0).unwrap_or_default(),
                    ..Default::default()
                }
            })
            .collect())
    }
}

/// Whose map a post may be said to stand on: a signed-in session's own. That
/// a friend's post is on it says that the caller saw where they were, which
/// is not an application's to know from what people think of a post.
fn map_reader(ctx: &RequestContext) -> AppResult<Option<Uuid>> {
    Ok(ctx.maybe_auth()?.filter(|auth| auth.is_session()).map(|auth| auth.user_id))
}

#[protovalidate_buffa::connect_impl]
impl EngagementService for Engagement {
    async fn get_engagement(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetEngagementRequest>,
    ) -> ServiceResult<GetEngagementResponse> {
        handle(async {
            let viewer = ctx.maybe_user_id()?;
            let request = request.to_owned_message();
            let subject = self.subject_to_read(&ctx, request.subject.as_option()).await?;
            let requested_id = request.subject.as_option().map(|subject| subject.id.clone()).unwrap_or_default();
            let engagement = self.engagement_of(vec![(requested_id, subject)], viewer, map_reader(&ctx)?).await?.pop();
            ok(GetEngagementResponse { engagement: engagement.into(), ..Default::default() })
        })
        .await
    }

    async fn batch_get_engagement(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, BatchGetEngagementRequest>,
    ) -> ServiceResult<BatchGetEngagementResponse> {
        handle(async {
            let viewer = ctx.maybe_user_id()?;
            let request = request.to_owned_message();
            let mut wanted = Vec::with_capacity(request.subjects.len());
            for subject in request.subjects {
                wanted.push((requested_type(subject.r#type)?, subject.id));
            }
            // One cached lookup of the viewer's blocks instead of one query per subject.
            let hidden = self.hidden_from(viewer).await?;
            let mut resolving = futures::stream::iter(wanted)
                .map(|(kind, id)| async move {
                    let resolved = self.subject_unguarded(kind, &id, viewer).await;
                    (id, resolved)
                })
                .buffered(RESOLVE_CONCURRENCY);
            let mut visible = Vec::new();
            while let Some((id, resolved)) = resolving.next().await {
                match resolved {
                    Ok(subject) if !hidden.contains(&subject.info.owner_id) => visible.push((id, subject)),
                    Ok(_) => {}
                    // Not there, or not for this viewer: left out. A type no
                    // domain serves is the caller's mistake and fails the call.
                    Err(error) if error.is_not_found() => {}
                    Err(error) => return Err(error),
                }
            }
            drop(resolving);
            ok(BatchGetEngagementResponse {
                engagements: self.engagement_of(visible, viewer, map_reader(&ctx)?).await?,
                ..Default::default()
            })
        })
        .await
    }

    async fn record_share(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RecordShareRequest>,
    ) -> ServiceResult<RecordShareResponse> {
        handle(async {
            let viewer = ctx.maybe_user_id()?;
            let request = request.to_owned_message();
            let target = shares::requested_target(request.target)?;
            let subject = self.requested_subject(request.subject.as_option(), viewer).await?;
            let share_count = Engagement::record_share(self, viewer, &ctx.client().ip, &subject, target).await?;
            ok(RecordShareResponse { share_count, url: self.core.web_url(&subject.info.path), ..Default::default() })
        })
        .await
    }

    async fn resolve_links(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ResolveLinksRequest>,
    ) -> ServiceResult<ResolveLinksResponse> {
        handle(async {
            let viewer = ctx.maybe_user_id()?;
            let request = request.to_owned_message();
            let targets = Engagement::resolve_links(
                self,
                viewer,
                &ctx.client().ip,
                &self.core.reply_language(&ctx).await?,
                request.urls,
            )
            .await?;
            ok(ResolveLinksResponse { targets, ..Default::default() })
        })
        .await
    }

    async fn get_share_stats(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetShareStatsRequest>,
    ) -> ServiceResult<GetShareStatsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let request = request.to_owned_message();
            let subject = self.requested_subject(request.subject.as_option(), Some(user_id)).await?;
            ensure!(
                subject.is_owned_by(user_id),
                denied,
                "NOT_SUBJECT_OWNER",
                "only the owner of the content can see this"
            );
            let (share_count, targets) = self.share_stats(&subject).await?;
            ok(GetShareStatsResponse { share_count, targets, ..Default::default() })
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use tokuly_core::{
        api_tokens::{ApiToken, ApiTokenKind, RateTier, Scopes},
        auth::{AuthContext, AuthState},
    };

    use super::*;

    #[test]
    fn only_a_session_is_told_what_is_on_its_map() {
        let token = ApiToken {
            kind: ApiTokenKind::Personal,
            id: Uuid::now_v7(),
            name: "test".into(),
            user_id: Uuid::now_v7(),
            app_id: None,
            scopes: Scopes::new(["engagement:read", "feed:read", "geo:read"]),
            expires_at: None,
            rate: RateTier { name: "standard".into(), per_minute: 60 },
        };
        let caller = AuthContext::from_api_token(token);
        let session = AuthContext { api_token: None, ..caller.clone() };
        let reader = |state| {
            let mut ctx = RequestContext::default();
            ctx.extensions_mut().insert(state);
            map_reader(&ctx).unwrap()
        };
        assert_eq!(reader(AuthState::Authenticated(session)), Some(caller.user_id));
        assert_eq!(reader(AuthState::Authenticated(caller)), None);
        assert_eq!(reader(AuthState::Anonymous), None);
    }
}
