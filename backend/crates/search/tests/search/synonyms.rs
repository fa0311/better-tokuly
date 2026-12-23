//! Synonym groups of `SearchAdminService`. Synonyms are a setting of the
//! index, and setting the indexes up writes the ones of the caller's own
//! database: this test has a database (a module of its own) and indexes (a
//! prefix of its own, deleted with the binary's others at exit) that no
//! other test sets up.
use tokuly_proto::search::*;

use crate::{
    admin::{admin, admin_call},
    common::*,
};

#[tokio::test]
async fn synonym_groups_make_words_find_each_other() {
    let ctx = start_with(|cfg| cfg.index_prefix = format!("{}_synonyms", *PREFIX)).await;
    ctx.search.ensure_indexes().await.unwrap();
    let admin = admin(&ctx).await;
    let (stamp, sticker, seal) = (unique("stamp"), unique("sticker"), unique("seal"));
    let pack = doc("stamp_pack", None, &format!("{stamp} collection"));
    ctx.index(std::slice::from_ref(&pack)).await;
    assert!(ctx.find(None, &sticker).await.hits.is_empty());
    let save = async |id: &str, words: Vec<String>| {
        admin_call::<_, SaveSynonymGroupResponse>(
            &ctx,
            "SaveSynonymGroup",
            Some(&admin),
            &SaveSynonymGroupRequest { id: id.to_owned(), words, ..Default::default() },
        )
        .await
    };
    // What the `search.synonyms.apply` job does in a worker.
    let apply = async || {
        ctx.search.ensure_indexes().await.unwrap();
        ctx.search.wait_until_idle(std::time::Duration::from_secs(60)).await.unwrap();
    };

    let group = save("", vec![stamp.to_uppercase(), sticker.clone(), sticker.clone()])
        .await
        .unwrap()
        .group
        .as_option()
        .cloned()
        .unwrap();
    assert_eq!(group.words, vec![stamp.clone(), sticker.clone()], "normalized and deduplicated");
    assert!(!group.id.is_empty() && group.updated_at.as_option().is_some());
    apply().await;
    assert_eq!(
        hit_ids(&ctx.find(None, &sticker).await.hits),
        vec![pack.id.to_string()],
        "a synonym finds the document"
    );
    // The job once more, as after a worker that died at the end of it: the
    // engine is not asked to do anything.
    let asked = async || {
        let mut tasks = meilisearch_sdk::tasks::TasksSearchQuery::new(&ctx.app.core.search);
        let index = ctx.search.index_uid(tokuly_search::kinds::by_name("stamp_pack").unwrap());
        tasks.with_index_uids([index.as_str()]);
        tasks.execute().await.unwrap().total
    };
    let before = asked().await;
    apply().await;
    assert_eq!(asked().await, before);
    assert!(ctx.find(None, &seal).await.hits.is_empty());

    // Replacing the words of the group.
    let updated = save(&group.id, vec![stamp.clone(), seal.clone()]).await.unwrap().group.as_option().cloned().unwrap();
    assert_eq!((updated.id.as_str(), updated.words.clone()), (group.id.as_str(), vec![stamp.clone(), seal.clone()]));
    apply().await;
    assert_eq!(ctx.find(None, &seal).await.hits.len(), 1);
    assert!(ctx.find(None, &sticker).await.hits.is_empty());

    let listed: ListSynonymGroupsResponse =
        admin_call(&ctx, "ListSynonymGroups", Some(&admin), &ListSynonymGroupsRequest::default()).await.unwrap();
    assert_eq!(listed.groups.iter().find(|g| g.id == group.id).unwrap().words, vec![stamp.clone(), seal.clone()]);

    // Deleting the group takes the synonyms away.
    let _: DeleteSynonymGroupResponse = admin_call(
        &ctx,
        "DeleteSynonymGroup",
        Some(&admin),
        &DeleteSynonymGroupRequest { id: group.id.clone(), ..Default::default() },
    )
    .await
    .unwrap();
    apply().await;
    assert!(ctx.find(None, &seal).await.hits.is_empty());
    assert_eq!(ctx.find(None, &stamp).await.hits.len(), 1);

    // Validation.
    let missing = admin_call::<_, DeleteSynonymGroupResponse>(
        &ctx,
        "DeleteSynonymGroup",
        Some(&admin),
        &DeleteSynonymGroupRequest { id: group.id.clone(), ..Default::default() },
    )
    .await
    .unwrap_err();
    assert_eq!((missing.code.as_str(), missing.reason.as_str()), ("not_found", "SYNONYM_GROUP_NOT_FOUND"));
    assert_eq!(save(&group.id, vec![stamp.clone(), seal.clone()]).await.unwrap_err().reason, "SYNONYM_GROUP_NOT_FOUND");
    assert_eq!(save("not-an-id", vec![stamp.clone(), seal.clone()]).await.unwrap_err().reason, "INVALID_ID");
    assert_eq!(save("", vec![stamp.clone()]).await.unwrap_err().reason, "SYNONYMS_INVALID");
    assert_eq!(save("", vec![stamp.clone(), "  ".to_owned()]).await.unwrap_err().reason, "SYNONYMS_INVALID");
    let many: Vec<String> = (0..21).map(|n| format!("{stamp}{n}")).collect();
    assert_eq!(save("", many).await.unwrap_err().reason, "SYNONYMS_INVALID");
}
