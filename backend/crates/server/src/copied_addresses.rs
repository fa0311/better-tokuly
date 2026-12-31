//! An upload whose audience is narrowed gets new addresses, and media writes them where the domains said that they
//! store some (`tokuly_core::copies`). What they said is SQL, so it is asked of the database, with every domain there.
//! And the database is asked for the columns nobody said anything about.
use crate::testing::every_domain;

/// Names of columns that hold no address of an upload, in whatever table.
const OTHER_THINGS: &[&str] = &[
    // Settings, texts and records.
    "answers",
    "appearance",
    "attachment_details",
    "attempts",
    "attrs",
    "body",
    "chapters",
    "chat",
    "content",
    "credential",
    "details",
    "fields",
    "frozen",
    "hints",
    "keywords",
    "layout",
    "links",
    "location",
    "look",
    "looked_up",
    "memo",
    "mentions",
    "meta",
    "newest",
    "newest_security",
    "notice",
    "pinned_song",
    "privacy",
    "record",
    "route",
    "rules",
    "settings",
    "system",
    "theme",
    "value",
    "words",
    // Pages, and the cards made of them.
    "base_url",
    "canonical_url",
    "checkout_url",
    "feed_url",
    "homepage_url",
    "launch_url",
    "link_preview",
    "link_url",
    "live_launch_url",
    "online_url",
    "pin_url",
    "privacy_policy_url",
    "profile_url",
    "site_url",
];

/// Columns that may hold addresses which media does not bring up to date, and why that is right.
const LEFT_ALONE: &[(&str, &[&str])] = &[
    ("media's own", &["media_assets.image", "media_assets.url", "media_assets.video"]),
    (
        "of other servers",
        &[
            "federation_interactions.url",
            "federation_remote_actors.avatar_url",
            "federation_remote_actors.emojis",
            "federation_remote_actors.header_url",
            "link_previews.preview",
            "link_previews.url",
            "media_remote_files.url",
            "moderation_cases.original_url",
            "news_articles.image_url",
            "news_articles.url",
            "news_sources.favicon_url",
            "note_remote_authors.avatar_url",
            "note_remote_authors.emojis",
            "note_remote_notes.images",
            "note_remote_notes.media",
            "note_remote_notes.url",
            "note_remote_polls.emojis",
            "notifications.emojis",
            "notify_edits.emojis",
        ],
    ),
    ("links a person or a program gave", &["dev_webhooks.url", "profile_links.url", "profile_oshi.url"]),
    (
        "what was sent, or is about to be",
        &["dev_webhook_deliveries.payload", "federation_deliveries.activity", "outbox.data"],
    ),
    ("what everyone can find; the rest is not in the index", &["search_documents.doc"]),
    ("pictures of emojis and stamps, which are for everyone", &["notifications.data", "watch_party_messages.stamp"]),
    (
        "no upload",
        &[
            "activities.data",
            "announcements.image",
            "federation_held_notes.publication",
            "media_looks.look",
            "quest_badges.data",
        ],
    ),
    (
        "a mini app's words and paths on its own origin: its cards and its commands",
        &[
            "chat_messages.mini_app_card",
            "community_replies.mini_app_card",
            "community_threads.mini_app_card",
            "dev_mini_apps.commands",
            "dev_mini_apps.live_commands",
        ],
    ),
    ("compared with what was sent, to the letter; no address in it is ever opened", &["moderation_reports.opened"]),
    ("the record of what staff did", &["admin_audit_log.after", "admin_audit_log.before"]),
];

#[tokio::test]
async fn every_domain_says_where_it_copies_addresses() {
    let (app, _domains) = every_domain().await;
    let mistakes = tokuly_media::testing::mistakes_in_copies(&app.core).await;
    assert!(mistakes.is_empty(), "{}", mistakes.join("\n"));

    let columns: Vec<(String, String)> = sqlx::query_as(
        "SELECT c.table_name::text, c.column_name::text
         FROM information_schema.columns c JOIN information_schema.tables t USING (table_schema, table_name)
         WHERE t.table_type = 'BASE TABLE' AND c.table_schema = current_schema()
           AND (c.data_type = 'jsonb' OR (c.data_type = 'text' AND c.column_name LIKE '%url'))
         ORDER BY 1, 2",
    )
    .fetch_all(&app.core.db)
    .await
    .unwrap();
    let registered = app.core.copies.all();
    let left_alone: Vec<&str> = LEFT_ALONE.iter().flat_map(|(_, columns)| *columns).copied().collect();
    let forgotten: Vec<String> = columns
        .iter()
        .filter(|(table, column)| {
            let mut copied = registered.iter().filter(|one| one.table == table);
            !copied.any(|one| one.json.iter().chain(one.text).any(|name| name == column))
                && !OTHER_THINGS.contains(&column.as_str())
        })
        .map(|(table, column)| format!("{table}.{column}"))
        .filter(|name| !left_alone.contains(&name.as_str()))
        .collect();
    assert!(
        forgotten.is_empty(),
        "does it hold addresses of uploads? Then its domain registers it (`core.copies.register`), else it has its \
         line above: {}",
        forgotten.join(", ")
    );
}
