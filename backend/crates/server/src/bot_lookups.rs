//! What Tokuly Bot can look up for the person it answers (`tokuly_chat::BotLookup`),
//! from the domains that own it: each asks its domain's read API for assistants,
//! which answers with what that person's own screens show, and says whose each part
//! is. Leave, consent and what a group may read are the chat domain's.
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use chrono::{DateTime, NaiveDate, Utc};
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::{Value, json};
use tokuly_chat::{BotLookup, Found, NoArguments, Thing};
use tokuly_core::prelude::*;
use tokuly_geo::assistant::AssistantPlace;
use tokuly_proto::{
    chat::BotTool,
    geo::{Activity, PlaceLabel},
    school::{ClassStatus, DayKind},
};
use tokuly_school::assistant::{AssistantClass, AssistantDay, AssistantTimetable};

use crate::app::Domains;

/// Gives the bot its tools. Called once, by [`crate::bridges::connect`].
pub(crate) fn connect(core: &Core, domains: &Domains) {
    let chat = &domains.chat;
    chat.add_bot_lookup(Arc::new(MyPlans { plans: domains.plans.clone() }));
    chat.add_bot_lookup(Arc::new(MyTimetable { school: domains.school.clone() }));
    chat.add_bot_lookup(Arc::new(FriendTimetables { core: core.clone(), school: domains.school.clone() }));
    chat.add_bot_lookup(Arc::new(FriendsOnMap { core: core.clone(), geo: domains.geo.clone() }));
    chat.add_bot_lookup(Arc::new(Places { geo: domains.geo.clone() }));
}

/// The names of `people` as the app shows them; whoever is gone is missing.
async fn names_of(core: &Core, people: &[Uuid]) -> AppResult<HashMap<Uuid, String>> {
    let users = tokuly_identity::summaries(core, people).await?;
    Ok(users.into_iter().filter(|(_, user)| !user.deleted).map(|(id, user)| (id, user.display_name)).collect())
}

/// The asker's plans.
struct MyPlans {
    plans: tokuly_plans::Plans,
}

#[async_trait]
impl BotLookup for MyPlans {
    type Arguments = NoArguments;

    fn leave(&self) -> BotTool {
        BotTool::BOT_TOOL_PLANS
    }

    fn name(&self) -> &'static str {
        "my_plans"
    }

    fn description(&self) -> &'static str {
        "The asker's own plans (予定) that are not over yet, and those that ended since yesterday, soonest first: \
         what, when (in the plan's time zone), where, the asker's answer and whether they host it. Use it when the \
         asker asks about their plans: when or where to meet, what is coming up. `now` is the current time in UTC."
    }

    async fn look_up(&self, asker: Uuid, _: NoArguments) -> AppResult<Found> {
        use tokuly_plans::PlanAnswer;
        let plans = self.plans.plans_for_assistant(asker).await?;
        let things = plans
            .into_iter()
            .map(|plan| {
                let answer = match plan.answer {
                    PlanAnswer::Invited => "invited",
                    PlanAnswer::Going => "going",
                    PlanAnswer::Maybe => "maybe",
                    PlanAnswer::Waitlisted => "waitlisted",
                };
                Thing::own()
                    .with("when", plan.when.describe())
                    .with("my_answer", answer)
                    .with("hosting", plan.hosting)
                    .by(&plan.title_authors, [("title", plan.title.into()), ("emoji", plan.emoji.into())])
                    .by(
                        &plan.place_authors,
                        [("place", plan.place_name.into()), ("address", plan.place_address.into())],
                    )
            })
            .collect();
        Ok(Found { list: "plans", things, ..Found::default() })
    }
}

#[derive(Deserialize, JsonSchema)]
struct TimetableDays {
    /// The first date, YYYY-MM-DD. Today when left out.
    #[schemars(with = "Option<String>")]
    from: Option<NaiveDate>,
    /// How many days from then on, 1 to 14. 7 when left out.
    days: Option<i64>,
}

/// The asker's own timetable.
struct MyTimetable {
    school: tokuly_school::School,
}

#[async_trait]
impl BotLookup for MyTimetable {
    type Arguments = TimetableDays;

    fn leave(&self) -> BotTool {
        BotTool::BOT_TOOL_TIMETABLE
    }

    fn name(&self) -> &'static str {
        "my_timetable"
    }

    fn description(&self) -> &'static str {
        "The asker's own school timetable (時間割), day by day: the classes with their period number (1限, 2限…), times, \
         subject, teacher, room and the asker's note, and whether a day is a holiday or has no school. A period between \
         two classes that is not listed is free. `status` is there when a class is not as usual: cancelled, replaced, \
         extra, moved_away or moved_here. Times are in `time_zone`; `today` is the asker's date. Use it when the asker \
         asks about their classes, rooms or free periods."
    }

    async fn look_up(&self, asker: Uuid, TimetableDays { from, days }: TimetableDays) -> AppResult<Found> {
        let timetable = self.school.timetable_for_assistant(asker, from, days.unwrap_or(7)).await?;
        let mut found = Found { list: "days", ..Found::default() };
        if let Some(AssistantTimetable { time_zone, today, days, .. }) = timetable {
            found.beside.insert("today".to_owned(), weekday(today).into());
            found.beside.insert("time_zone".to_owned(), time_zone.into());
            found.things = days
                .iter()
                .map(|day| match day_of(day) {
                    Value::Object(fields) => {
                        fields.into_iter().fold(Thing::own(), |thing, (name, value)| thing.with(&name, value))
                    }
                    _ => Thing::own(),
                })
                .collect();
        }
        Ok(found)
    }
}

#[derive(Deserialize, JsonSchema)]
struct FriendDays {
    /// The first date, YYYY-MM-DD. Today when left out.
    #[schemars(with = "Option<String>")]
    from: Option<NaiveDate>,
    /// How many days from then on, 1 to 3. 1 when left out.
    days: Option<i64>,
}

/// The timetables friends show the asker.
struct FriendTimetables {
    core: Core,
    school: tokuly_school::School,
}

#[async_trait]
impl BotLookup for FriendTimetables {
    type Arguments = FriendDays;

    fn leave(&self) -> BotTool {
        BotTool::BOT_TOOL_TIMETABLE
    }

    fn name(&self) -> &'static str {
        "friend_timetables"
    }

    fn description(&self) -> &'static str {
        "The school timetables that the asker's friends share with them, by the friend's name, for up to three days, in \
         the form of my_timetable. A friend who is not in the list does not share a timetable with the asker, or does \
         not let AI services see it; you cannot tell which. Use it when the asker asks about a friend's classes, or who \
         is free when."
    }

    async fn look_up(&self, asker: Uuid, FriendDays { from, days }: FriendDays) -> AppResult<Found> {
        let timetables = self.school.friend_timetables_for_assistant(asker, from, days.unwrap_or(1)).await?;
        let mut names = names_of(&self.core, &timetables.iter().map(|one| one.owner).collect::<Vec<_>>()).await?;
        let things = timetables
            .into_iter()
            .filter_map(|one| {
                let name = names.remove(&one.owner)?;
                Some(
                    Thing::about(one.owner)
                        .with("friend", name)
                        .with("today", weekday(one.today))
                        .with("time_zone", one.time_zone)
                        .with("days", one.days.iter().map(day_of).collect::<Vec<_>>()),
                )
            })
            .collect();
        Ok(Found { list: "friends", things, ..Found::default() })
    }
}

/// The asker's friends on the map.
struct FriendsOnMap {
    core: Core,
    geo: tokuly_geo::Geo,
}

#[async_trait]
impl BotLookup for FriendsOnMap {
    type Arguments = NoArguments;

    fn leave(&self) -> BotTool {
        BotTool::BOT_TOOL_MAP
    }

    fn name(&self) -> &'static str {
        "friends_on_map"
    }

    fn description(&self) -> &'static str {
        "Where the asker's friends are, as the asker's own map shows them, by the friend's name: the area, a shared badge \
         (home, work or school) or place, what they are doing, how far from the asker (`distance_meters`, rounded), how \
         many minutes ago the position was updated and how long they have been there. `approximate`: the friend shows \
         the asker a rough area only, so say it is rough. `sharing_paused`, or an old update: that is where they were, \
         not where they are now; say so. A friend who is not in the list shows no position to the asker, or does not \
         let AI services see it; you cannot tell which. Use it when the asker asks where a friend is or who is nearby."
    }

    async fn look_up(&self, asker: Uuid, _: NoArguments) -> AppResult<Found> {
        let friends = self.geo.friends_for_assistant(asker).await?;
        let mut names = names_of(&self.core, &friends.iter().map(|one| one.user_id).collect::<Vec<_>>()).await?;
        let things = friends
            .into_iter()
            .filter_map(|one| {
                let name = names.remove(&one.user_id)?;
                let thing = Thing::about(one.user_id)
                    .with("friend", name)
                    .with("area", one.area)
                    .with("at", badge_of(one.badge))
                    .with("doing", if one.sleeping { "sleeping" } else { doing(one.activity) })
                    .with("approximate", one.approximate.then_some(true))
                    .with("sharing_paused", one.sharing_paused.then_some(true))
                    .with("distance_meters", one.distance_meters)
                    .with("updated_minutes_ago", one.recorded_at.map(minutes_since))
                    .with("there_for_minutes", one.there_since.map(minutes_since));
                // A place on the map may be somebody else's, who named it.
                Some(match one.place {
                    Some((place, owner)) => thing.by(&[owner], [("place", place.into())]),
                    None => thing,
                })
            })
            .collect();
        Ok(Found { list: "friends", things, ..Found::default() })
    }
}

#[derive(Deserialize, JsonSchema)]
struct PlaceQuery {
    /// What to search for, at most 100 characters, such as 渋谷駅 or カフェ.
    query: Option<String>,
}

/// Places: the asker's own, those they saved, and what the map's search finds.
struct Places {
    geo: tokuly_geo::Geo,
}

#[async_trait]
impl BotLookup for Places {
    type Arguments = PlaceQuery;

    fn leave(&self) -> BotTool {
        BotTool::BOT_TOOL_MAP
    }

    fn name(&self) -> &'static str {
        "places"
    }

    fn description(&self) -> &'static str {
        "Places on the asker's map. Without `query`: the places the asker made (`list`: \"own\") and those they saved \
         (\"saved\"). With `query`: what the map's search finds for a name, a kind of place or an address (\"found\"), \
         near the asker when their position is known. Each with its name, category, address and how far it is from the \
         asker (`distance_meters`, rounded). There are no opening hours, prices or reviews: never make them up."
    }

    async fn look_up(&self, asker: Uuid, PlaceQuery { query }: PlaceQuery) -> AppResult<Found> {
        let query: String = query.unwrap_or_default().trim().chars().take(100).collect();
        let lists = if query.is_empty() {
            let places = self.geo.places_for_assistant(asker).await?;
            vec![("own", places.own), ("saved", places.saved)]
        } else {
            vec![("found", self.geo.place_search_for_assistant(asker, &query).await?)]
        };
        let things = lists
            .into_iter()
            .flat_map(|(list, places)| places.into_iter().map(move |place| place_in(list, asker, place)))
            .collect();
        Ok(Found { list: "places", things, ..Found::default() })
    }
}

/// A place of somebody else is theirs whole: its name and address are what they wrote.
fn place_in(list: &str, asker: Uuid, place: AssistantPlace) -> Thing {
    match place.owner.filter(|owner| *owner != asker) {
        Some(owner) => Thing::about(owner),
        None => Thing::own(),
    }
    .with("list", list)
    .with("name", place.name)
    .with("at", badge_of(place.badge))
    .with("category", place.category)
    .with("address", place.address)
    .with("distance_meters", place.distance_meters)
}

fn minutes_since(at: DateTime<Utc>) -> i64 {
    (Utc::now() - at).num_minutes().max(0)
}

fn badge_of(badge: PlaceLabel) -> &'static str {
    match badge {
        PlaceLabel::PLACE_LABEL_HOME => "home",
        PlaceLabel::PLACE_LABEL_WORK => "work",
        PlaceLabel::PLACE_LABEL_SCHOOL => "school",
        _ => "",
    }
}

fn doing(activity: Activity) -> &'static str {
    match activity {
        Activity::ACTIVITY_STILL => "staying",
        Activity::ACTIVITY_WALKING => "walking",
        Activity::ACTIVITY_RUNNING => "running",
        Activity::ACTIVITY_CYCLING => "cycling",
        Activity::ACTIVITY_DRIVING => "in a car",
        Activity::ACTIVITY_TRAIN => "on a train",
        Activity::ACTIVITY_FLYING => "on a plane",
        Activity::ACTIVITY_BOAT => "on a boat",
        _ => "",
    }
}

/// `2026-04-13 (Mon)`.
fn weekday(date: NaiveDate) -> String {
    date.format("%Y-%m-%d (%a)").to_string()
}

/// One day of a timetable, as the model reads it.
fn day_of(day: &AssistantDay) -> Value {
    let school = match day.kind {
        DayKind::DAY_KIND_HOLIDAY => "holiday",
        DayKind::DAY_KIND_DAY_OFF => "no classes",
        DayKind::DAY_KIND_OUT_OF_TERM => "no timetable for this date",
        _ => "",
    };
    without_empty(json!({
        "date": weekday(day.date),
        "school": school,
        "label": day.label,
        "classes": day.classes.iter().map(class_of).collect::<Vec<_>>(),
    }))
}

fn class_of(class: &AssistantClass) -> Value {
    let status = match class.status {
        ClassStatus::CLASS_STATUS_CANCELLED => "cancelled",
        ClassStatus::CLASS_STATUS_REPLACED => "replaced",
        ClassStatus::CLASS_STATUS_EXTRA => "extra",
        ClassStatus::CLASS_STATUS_MOVED_AWAY => "moved_away",
        ClassStatus::CLASS_STATUS_MOVED_HERE => "moved_here",
        _ => "",
    };
    without_empty(json!({
        "period": class.period,
        "time": format!("{}–{}", class.starts, class.ends),
        "subject": class.subject,
        "teacher": class.teacher,
        "room": class.room,
        "note": class.memo,
        "status": status,
    }))
}

/// An object without its empty texts: they say nothing and would only be read.
fn without_empty(value: Value) -> Value {
    match value {
        Value::Object(fields) => {
            Value::Object(fields.into_iter().filter(|(_, value)| value.as_str() != Some("")).collect())
        }
        value => value,
    }
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    /// What the model is told it may ask with is what its call is read into.
    #[test]
    fn a_tool_is_asked_with_what_its_schema_says() {
        let schema = rig_core::tool::args_schema::<TimetableDays>();
        assert_eq!(
            schema["properties"],
            json!({
                "from": { "type": "string", "description": "The first date, YYYY-MM-DD. Today when left out." },
                "days": { "type": "integer", "description": "How many days from then on, 1 to 14. 7 when left out." },
            })
        );
        assert!(schema.get("required").is_none(), "all of it can be left out: {schema}");
        let asked: TimetableDays = serde_json::from_value(json!({ "from": "2026-04-06", "days": 3 })).unwrap();
        assert_eq!((asked.from, asked.days), (NaiveDate::from_ymd_opt(2026, 4, 6), Some(3)));
        let nothing: TimetableDays = serde_json::from_value(json!({})).unwrap();
        assert_eq!((nothing.from, nothing.days), (None, None));
        assert!(serde_json::from_value::<TimetableDays>(json!({ "from": "あした" })).is_err());
    }
}
