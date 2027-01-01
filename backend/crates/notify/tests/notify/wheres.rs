//! Notifications that say where somebody was (a check-in's): the place is in
//! the inbox, the push and the export only while the recipient may have it.
use std::{
    collections::{HashMap, HashSet},
    sync::{Arc, Mutex},
};

use async_trait::async_trait;
use sqlx::PgConnection;
use tokuly_core::{
    AppResult,
    outbound::{Localized, NotificationRequest, TellsWhere},
    time::Time,
    wheres::{NamedPlace, ReadNumber, Source, Spot, SubjectKey, Where, Whereabouts},
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

/// Stands in for the geo domain: who may have which `Where`.
#[derive(Default, Clone)]
struct Sight(Arc<Mutex<HashSet<(Uuid, Uuid)>>>);

#[async_trait]
impl Whereabouts for Sight {
    async fn read_number(&self) -> AppResult<ReadNumber> {
        unreachable!()
    }
    async fn here(&self, _: Uuid, _: Time) -> AppResult<Option<Spot>> {
        unreachable!()
    }
    fn named(&self, _: NamedPlace) -> Option<Spot> {
        unreachable!()
    }
    async fn inherited(&self, _: Uuid, _: SubjectKey) -> AppResult<Option<Spot>> {
        unreachable!()
    }
    async fn record(&self, _: &mut PgConnection, _: Uuid, _: Option<SubjectKey>, _: Spot, _: bool) -> AppResult<Uuid> {
        unreachable!()
    }
    async fn recorded(&self, _: &mut PgConnection, _: Uuid, _: SubjectKey) -> AppResult<Option<Uuid>> {
        unreachable!()
    }
    async fn finish(&self, _: &mut PgConnection, _: Uuid, _: SubjectKey) -> AppResult<()> {
        unreachable!()
    }
    async fn rename(&self, _: &mut PgConnection, _: SubjectKey, _: Spot) -> AppResult<Vec<Uuid>> {
        unreachable!()
    }
    async fn forget(&self, _: &mut PgConnection, _: SubjectKey) -> AppResult<()> {
        unreachable!()
    }
    async fn seen(&self, viewer: Uuid, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Where>> {
        let sight = self.0.lock().unwrap();
        let seen = ids.iter().filter(|id| sight.contains(&(viewer, **id)));
        Ok(seen
            .map(|id| {
                let place = Where {
                    id: *id,
                    owner_id: Uuid::nil(),
                    subject: None,
                    source: Source::OwnPosition,
                    point: (0.0, 0.0),
                    place_id: None,
                    place_name: String::new(),
                    route: None,
                    trip_id: None,
                    recap: false,
                    at: chrono::Utc::now(),
                };
                (*id, place)
            })
            .collect())
    }
    async fn of_subjects(&self, _: Uuid, _: i32, _: &[Uuid]) -> AppResult<HashMap<Uuid, Where>> {
        unreachable!()
    }
}

fn checked_in(to: &TestUser, from: &TestUser, where_id: Uuid) -> NotificationRequest {
    NotificationRequest::new(
        to.id,
        "geo.checkin",
        Localized::same("Aoi checked in at Mocha"),
        Localized::same("hello from the mocha"),
        tokuly_core::pages::map_place("mocha"),
    )
    .actor(from.id)
    .collapse(format!("geo.checkin:{}", from.id))
    .telling_where(TellsWhere {
        where_id,
        title: Localized::same("Aoi checked in"),
        path: tokuly_core::pages::map_friend("aoi"),
    })
}

#[tokio::test]
async fn a_place_is_named_only_while_the_recipient_may_have_it() {
    let ctx = start_insecure().await;
    let sight = Sight::default();
    ctx.app.core.wheres.plug_in(Arc::new(sight.clone()));
    let (ren, aoi) = (ctx.app.user("ren").await, ctx.app.user("aoi").await);
    let stub = Stub::accepting().await;
    let subscription = Subscription::new(&format!("{}/push/ren", stub.url));
    ctx.register(&ren, &subscription.request()).await;
    let first = async || {
        let inbox = ctx.inbox(&ren).await;
        assert_eq!((inbox.notifications.len(), unread_of(&inbox)), (1, 1), "the entry and the number stay");
        (inbox.notifications[0].title.clone(), inbox.notifications[0].path.clone())
    };
    let pushed = async |job, times| {
        assert_eq!(ctx.notify.deliver_push(job).await.unwrap().delivered, 1);
        assert_eq!(stub.requests_to("/push/ren").len(), times);
        subscription.decrypt(&stub.requests_to("/push/ren").last().unwrap().body).to_string()
    };
    let exported = async || {
        let exporters = ctx.app.core.exporters.all();
        let notify = exporters.iter().find(|exporter| exporter.name() == "notify").unwrap();
        notify.export(ren.id).await.unwrap().to_string()
    };
    let named = ("Aoi checked in at Mocha".to_owned(), "/map?place=mocha".to_owned());
    let placeless = ("Aoi checked in".to_owned(), "/map?friend=aoi".to_owned());

    let where_id = Uuid::now_v7();
    sight.0.lock().unwrap().insert((ren.id, where_id));
    let job = ctx.deliver_for_push(&checked_in(&ren, &aoi, where_id)).await;
    assert_eq!(first().await, named);
    assert!(pushed(&job, 1).await.contains("Mocha"));
    assert!(exported().await.contains("Mocha"));

    // Aoi hides from Ren while a push still waits.
    let job = ctx.deliver_for_push(&checked_in(&ren, &aoi, where_id)).await;
    sight.0.lock().unwrap().clear();
    assert_eq!(first().await, placeless);
    let late = pushed(&job, 2).await;
    assert!(late.contains("Aoi checked in") && !late.to_lowercase().contains("mocha"), "{late}");
    let export = exported().await;
    assert!(export.contains("Aoi checked in") && !export.to_lowercase().contains("mocha"), "{export}");

    // Seen again, named again; a newer check-in replaces the entry with its own `Where`.
    sight.0.lock().unwrap().insert((ren.id, where_id));
    assert_eq!(first().await, named);
    ctx.deliver(&checked_in(&ren, &aoi, Uuid::now_v7())).await;
    assert_eq!(first().await, placeless);
}
