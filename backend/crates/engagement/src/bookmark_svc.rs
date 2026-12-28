//! `BookmarkService`: saved subjects and the collections they are kept in.
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::engagement::*;

use crate::{
    Engagement,
    bookmarks::{CollectionChange, Named},
    page_of,
    subjects::{SubjectKey, preview_of},
};

const PAGE: i64 = 30;
const PAGE_MAX: i64 = 100;
/// Most collections of a person listed at once.
const COLLECTIONS_MAX: i64 = 50;

impl Engagement {
    async fn bookmark_count(&self, key: SubjectKey) -> AppResult<i64> {
        Ok(self.stats_for(None, &[key]).await?.of(key).bookmark_count)
    }
}

#[protovalidate_buffa::connect_impl]
impl BookmarkService for Engagement {
    async fn add_bookmark(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, AddBookmarkRequest>,
    ) -> ServiceResult<AddBookmarkResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let request = request.to_owned_message();
            let named = Named::of(parse_opt_id(&request.collection_id)?, request.collection_kind.as_known());
            let subject = self.requested_subject(request.subject.as_option(), Some(user_id)).await?;
            Engagement::add_bookmark(self, user_id, &subject, named).await?;
            ok(AddBookmarkResponse { bookmark_count: self.bookmark_count(subject.key).await?, ..Default::default() })
        })
        .await
    }

    async fn remove_bookmark(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RemoveBookmarkRequest>,
    ) -> ServiceResult<RemoveBookmarkResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let request = request.to_owned_message();
            let named = Named::of(parse_opt_id(&request.collection_id)?, request.collection_kind.as_known());
            let subject = self.requested_subject_loose(request.subject.as_option(), user_id).await?;
            let bookmarked = Engagement::remove_bookmark(self, user_id, &subject, named).await?;
            // The numbers of a subject the caller can no longer see are not theirs to read.
            let bookmark_count = match subject.subject {
                Some(_) => self.bookmark_count(subject.key).await?,
                None => 0,
            };
            ok(RemoveBookmarkResponse { bookmarked, bookmark_count, ..Default::default() })
        })
        .await
    }

    async fn list_bookmarks(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListBookmarksRequest>,
    ) -> ServiceResult<ListBookmarksResponse> {
        handle(async {
            let viewer = ctx.maybe_user_id()?;
            let request = request.to_owned_message();
            let named = Named::of(parse_opt_id(&request.collection_id)?, request.collection_kind.as_known());
            if let Named::Shelf(_) = named {
                ctx.user_id()?; // what the caller has
            }
            let page = page_of(request.page.as_option(), PAGE, PAGE_MAX);
            let (rows, info) = self.bookmarks(viewer, named, request.subject_type.to_i32(), &page).await?;
            let mut bookmarks: Vec<Bookmark> = rows
                .into_iter()
                .map(|(row, subject)| Bookmark {
                    subject: preview_of(row.key(), subject.as_ref()).into(),
                    saved_at: ts(row.created_at),
                    ..Default::default()
                })
                .collect();
            let previews = bookmarks.iter_mut().filter_map(|bookmark| bookmark.subject.as_option_mut());
            self.finish_previews(viewer, &self.core.reply_language(&ctx).await?, previews).await;
            ok(ListBookmarksResponse { bookmarks, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn list_collections(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListCollectionsRequest>,
    ) -> ServiceResult<ListCollectionsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let request = request.to_owned_message();
            let subject = match request.subject.as_option() {
                Some(subject) => Some(self.requested_subject_loose(Some(subject), user_id).await?.key),
                None => None,
            };
            ok(ListCollectionsResponse { collections: self.collections(user_id, subject).await?, ..Default::default() })
        })
        .await
    }

    async fn list_public_collections(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListPublicCollectionsRequest>,
    ) -> ServiceResult<ListPublicCollectionsResponse> {
        handle(async {
            let page = Page::from_view(request.page.as_option(), COLLECTIONS_MAX);
            let owner_id = parse_id(request.user_id)?;
            let (collections, info) = self.public_collections_of(ctx.maybe_user_id()?, owner_id, &page).await?;
            ok(ListPublicCollectionsResponse { collections, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn list_subject_collections(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListSubjectCollectionsRequest>,
    ) -> ServiceResult<ListSubjectCollectionsResponse> {
        handle(async {
            let viewer = ctx.maybe_user_id()?;
            let request = request.to_owned_message();
            let page = page_of(request.page.as_option(), PAGE, COLLECTIONS_MAX);
            let subject = self.requested_subject(request.subject.as_option(), viewer).await?;
            let (collections, info) = self.collections_holding(viewer, subject.key, &page).await?;
            ok(ListSubjectCollectionsResponse { collections, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn get_collection(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetCollectionRequest>,
    ) -> ServiceResult<GetCollectionResponse> {
        handle(async {
            let collection = self.collection(ctx.maybe_user_id()?, parse_id(request.collection_id)?).await?;
            ok(GetCollectionResponse { collection: collection.into(), ..Default::default() })
        })
        .await
    }

    async fn create_collection(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreateCollectionRequest>,
    ) -> ServiceResult<CreateCollectionResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let collection =
                Engagement::create_collection(self, user_id, request.name, request.description, request.public).await?;
            ok(CreateCollectionResponse { collection: collection.into(), ..Default::default() })
        })
        .await
    }

    async fn update_collection(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdateCollectionRequest>,
    ) -> ServiceResult<UpdateCollectionResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let change = CollectionChange::validate(request.name, request.description, request.public)?;
            let collection =
                Engagement::update_collection(self, user_id, parse_id(request.collection_id)?, change).await?;
            ok(UpdateCollectionResponse { collection: collection.into(), ..Default::default() })
        })
        .await
    }

    async fn delete_collection(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeleteCollectionRequest>,
    ) -> ServiceResult<DeleteCollectionResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            Engagement::delete_collection(self, user_id, parse_id(request.collection_id)?).await?;
            ok(DeleteCollectionResponse::default())
        })
        .await
    }
}
