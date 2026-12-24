//! What Tokuly Bot can look up for the person it answers (`tokuly_chat::BotLookup`),
//! from the domains that own it: each asks its domain's read API for assistants,
//! which answers with what that person's own screens show, and says whose each part
//! is. Leave, consent and what a group may read are the chat domain's.
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use chrono::NaiveDate;
use serde_json::{Value, json};
use tokuly_chat::{BotLookup, Found, Thing};
use tokuly_core::prelude::*;
use tokuly_proto::{
    chat::BotTool,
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
}

/// A date the model wrote; anything else is none.
fn date_in(arguments: &Value, name: &str) -> Option<NaiveDate> {
    arguments[name].as_str()?.trim().parse().ok()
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

    async fn look_up(&self, asker: Uuid, _: &Value) -> AppResult<Found> {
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

/// The asker's own timetable.
struct MyTimetable {
    school: tokuly_school::School,
}

#[async_trait]
impl BotLookup for MyTimetable {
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

    fn parameters(&self) -> Value {
        json!({
            "type": "object",
            "properties": {
                "from": { "type": "string", "description": "The first date, YYYY-MM-DD. Today when left out." },
                "days": { "type": "integer", "description": "How many days from then on, 1 to 14. 7 when left out." },
            },
        })
    }

    async fn look_up(&self, asker: Uuid, arguments: &Value) -> AppResult<Found> {
        let days = arguments["days"].as_i64().unwrap_or(7);
        let timetable = self.school.timetable_for_assistant(asker, date_in(arguments, "from"), days).await?;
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

/// The timetables friends show the asker.
struct FriendTimetables {
    core: Core,
    school: tokuly_school::School,
}

#[async_trait]
impl BotLookup for FriendTimetables {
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

    fn parameters(&self) -> Value {
        json!({
            "type": "object",
            "properties": {
                "from": { "type": "string", "description": "The first date, YYYY-MM-DD. Today when left out." },
                "days": { "type": "integer", "description": "How many days from then on, 1 to 3. 1 when left out." },
            },
        })
    }

    async fn look_up(&self, asker: Uuid, arguments: &Value) -> AppResult<Found> {
        let days = arguments["days"].as_i64().unwrap_or(1);
        let timetables = self.school.friend_timetables_for_assistant(asker, date_in(arguments, "from"), days).await?;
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
