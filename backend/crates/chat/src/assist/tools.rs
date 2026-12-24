//! What Tokuly Bot may look at for the person it answers (`BotTool`), with
//! their leave: a row per switch in `chat_bot_tool_consents`, none until they
//! turn one on. A tool runs only in the asker's own direct conversation with
//! the bot ([`super::bot`]): in a group its answer would show everyone there
//! what the asker holds or may see.
//!
//! The things themselves live in other domains, which this one does not
//! depend on: each tool is a [`BotLookup`] that `crates/server/src/bridges.rs`
//! implements over the owning domain's read API for assistants
//! (`tokuly_plans::Plans::plans_for_assistant`), which answers with what the
//! asker's own screens would show them and decides nothing anew. A lookup
//! says who each part of its answer comes from ([`Thing`]); here, in the one
//! place every answer passes ([`Looking::answer`]), a part goes to the AI
//! service only when everyone it comes from, the asker aside, said yes
//! ([`Chat::ai_message_use_allowed`]).
//!
//! What a tool is asked with is written by the model and what it answers was
//! written by people: neither decides anything here. The arguments choose
//! among what the asker may see, never whose eyes it is seen with.
use std::{
    collections::HashSet,
    sync::{Arc, Mutex, PoisonError},
};

use async_trait::async_trait;
use buffa::Enumeration as _;
use rig_core::{
    message::ToolName,
    schemars::JsonSchema,
    tool::{DynamicTool, ToolErrorKind, ToolExecutionError, ToolOutput, args_schema, decode_args},
};
use serde::{Deserialize, de::DeserializeOwned};
use serde_json::{Map, Value};
use tokuly_core::prelude::*;
use tokuly_proto::chat::BotTool;

use super::consent::MessageUse;
use crate::Chat;

/// One tool of the bot: something of the asker's it can look up.
#[async_trait]
pub trait BotLookup: Send + Sync + 'static {
    /// What the model asks with ([`NoArguments`]: nothing). The JSON Schema it is told, and what its call is read
    /// into: a call that does not fit is told to the model and looks up nothing.
    type Arguments: DeserializeOwned + JsonSchema + Send;
    /// The switch the asker turns on for it. Several tools may share one.
    fn leave(&self) -> BotTool;
    /// What the model calls it.
    fn name(&self) -> &'static str;
    /// What it gives and when to use it, for the model.
    fn description(&self) -> &'static str;
    /// Looks it up as `asker` may see it. `arguments` come from the model: whatever they hold, the
    /// answer is something `asker` could open themselves.
    async fn look_up(&self, asker: Uuid, arguments: Self::Arguments) -> AppResult<Found>;
}

/// The arguments of a tool that is asked with nothing.
#[derive(Debug, Deserialize, JsonSchema)]
#[schemars(crate = "rig_core::schemars")]
pub struct NoArguments {}

/// A [`BotLookup`] whatever its arguments are.
#[async_trait]
pub(crate) trait AnyLookup: Send + Sync {
    fn leave(&self) -> BotTool;
    fn name(&self) -> &'static str;
    fn description(&self) -> &'static str;
    fn parameters(&self) -> Value;
    async fn look_up(&self, asker: Uuid, arguments: Value) -> Result<Found, ToolExecutionError>;
}

#[async_trait]
impl<L: BotLookup> AnyLookup for L {
    fn leave(&self) -> BotTool {
        BotLookup::leave(self)
    }

    fn name(&self) -> &'static str {
        BotLookup::name(self)
    }

    fn description(&self) -> &'static str {
        BotLookup::description(self)
    }

    fn parameters(&self) -> Value {
        args_schema::<L::Arguments>()
    }

    async fn look_up(&self, asker: Uuid, arguments: Value) -> Result<Found, ToolExecutionError> {
        let arguments = decode_args(&arguments).map_err(|e| {
            ToolExecutionError::new(ToolErrorKind::InvalidArgs, format!("the arguments do not fit: {e}"))
        })?;
        BotLookup::look_up(self, asker, arguments).await.map_err(|e| failed(BotLookup::name(self), &e))
    }
}

/// What the model is told of a failure: no details.
fn failed(tool: &str, error: &AppError) -> ToolExecutionError {
    tracing::warn!(tool, %error, "the bot could not look something up");
    ToolExecutionError::new(ToolErrorKind::Other, "this could not be looked up right now")
}

/// What a lookup found, before consent.
#[derive(Debug, Clone, Default)]
pub struct Found {
    /// What the list is called in the answer ("plans").
    pub list: &'static str,
    pub things: Vec<Thing>,
    /// Facts beside the list, the asker's own ("today").
    pub beside: Map<String, Value>,
}

/// One thing a lookup found: fields, each group of them with the people it
/// comes from.
#[derive(Debug, Clone, Default)]
pub struct Thing {
    /// Whom all of it is about, when that is not the asker: left out whole without their yes.
    about: Vec<Uuid>,
    parts: Vec<(Vec<Uuid>, Map<String, Value>)>,
}

impl Thing {
    /// A thing of the asker's own.
    pub fn own() -> Self {
        Self::default()
    }

    /// A thing about somebody else, who shows it to the asker.
    pub fn about(person: Uuid) -> Self {
        Self { about: vec![person], parts: Vec::new() }
    }

    /// A field that repeats nobody else's words. Empty ones are left out.
    pub fn with(self, name: &str, value: impl Into<Value>) -> Self {
        self.by(&[], [(name, value.into())])
    }

    /// Fields that `authors` wrote, sent together or not at all.
    pub fn by<'a>(mut self, authors: &[Uuid], fields: impl IntoIterator<Item = (&'a str, Value)>) -> Self {
        let fields: Map<String, Value> = fields
            .into_iter()
            .filter(|(_, value)| !says_nothing(value))
            .map(|(name, value)| (name.to_owned(), value))
            .collect();
        if !fields.is_empty() {
            self.parts.push((authors.to_vec(), fields));
        }
        self
    }

    fn people(&self) -> impl Iterator<Item = Uuid> {
        self.about.iter().chain(self.parts.iter().flat_map(|(authors, _)| authors)).copied()
    }

    /// The thing as it may be sent, naming the fields held back (`withheld`), with whoever is in
    /// it added to `shown`; `None`: none of it may be.
    fn sent(self, allowed: &MessageUse, shown: &mut HashSet<Uuid>) -> Option<Value> {
        if !allowed.may_send(&self.about) {
            return None;
        }
        shown.extend(self.about);
        let mut out = Map::new();
        let mut withheld: Vec<String> = Vec::new();
        for (authors, fields) in self.parts {
            if allowed.may_send(&authors) {
                shown.extend(authors);
                out.extend(fields);
            } else {
                withheld.extend(fields.into_iter().map(|(name, _)| name));
            }
        }
        if !withheld.is_empty() {
            out.insert("withheld".to_owned(), withheld.into());
        }
        Some(Value::Object(out))
    }
}

fn says_nothing(value: &Value) -> bool {
    match value {
        Value::Null => true,
        Value::String(text) => text.is_empty(),
        Value::Array(items) => items.is_empty(),
        _ => false,
    }
}

/// `found` as the model reads it: what may be sent of it, and whether whole things were left out
/// (never whose or how many, as for messages).
fn answer_of(found: Found, allowed: &MessageUse, shown: &mut HashSet<Uuid>) -> Value {
    let Found { list, things, beside } = found;
    let before = things.len();
    let things: Vec<Value> = things.into_iter().filter_map(|thing| thing.sent(allowed, shown)).collect();
    let mut answer = beside;
    answer.insert("now".to_owned(), chrono::Utc::now().format("%Y-%m-%d %H:%M UTC").to_string().into());
    if things.len() < before {
        answer.insert("some_left_out".to_owned(), true.into());
    }
    answer.insert(list.to_owned(), things.into());
    Value::Object(answer)
}

/// A lookup at work for one question.
#[derive(Clone)]
struct Looking {
    lookup: Arc<dyn AnyLookup>,
    chat: Chat,
    asker: Uuid,
    /// Whose words and things the model was shown: the answer may repeat them, so it goes along
    /// with a later question only while they still say yes (`chat_bot_replies.source_user_ids`).
    shown: Arc<Mutex<HashSet<Uuid>>>,
}

impl Looking {
    async fn answer(&self, arguments: Value) -> Result<ToolOutput, ToolExecutionError> {
        let found = self.lookup.look_up(self.asker, arguments).await?;
        let people: Vec<Uuid> = found.things.iter().flat_map(Thing::people).collect();
        let allowed =
            self.chat.ai_message_use_allowed(self.asker, people).await.map_err(|e| failed(self.lookup.name(), &e))?;
        let mut shown = HashSet::new();
        let answer = answer_of(found, &allowed, &mut shown);
        self.shown.lock().unwrap_or_else(PoisonError::into_inner).extend(shown);
        Ok(ToolOutput::text(answer.to_string()))
    }

    fn tool(self) -> AppResult<DynamicTool> {
        let name = ToolName::new(self.lookup.name()).map_err(|e| AppError::internal(anyhow::anyhow!("{e}")))?;
        let (description, parameters) = (self.lookup.description(), self.lookup.parameters());
        Ok(DynamicTool::new(name, description, parameters, move |arguments| {
            let looking = self.clone();
            Box::pin(async move { looking.answer(arguments).await })
        }))
    }
}

/// The tools of one run: none unless the asker allowed them.
#[derive(Default)]
pub(crate) struct BotTools {
    tools: Vec<DynamicTool>,
    shown: Arc<Mutex<HashSet<Uuid>>>,
}

impl BotTools {
    pub(crate) fn all(&self) -> Vec<DynamicTool> {
        self.tools.clone()
    }

    pub(crate) fn names(&self) -> Vec<String> {
        self.tools.iter().map(|tool| tool.name().to_string()).collect()
    }

    /// Everyone whose words and things the tools showed the model in this run.
    pub(crate) fn sources(&self) -> Vec<Uuid> {
        self.shown.lock().unwrap_or_else(PoisonError::into_inner).iter().copied().collect()
    }
}

/// A `BotTool` the server knows, or BOT_TOOL_INVALID.
pub(crate) fn known_tool(tool: &buffa::EnumValue<BotTool>) -> AppResult<BotTool> {
    tool.as_known()
        .filter(|tool| *tool != BotTool::BOT_TOOL_UNSPECIFIED)
        .ok_or_else(|| AppError::invalid("BOT_TOOL_INVALID", "unknown tool"))
}

impl Chat {
    /// Gives the bot a tool (see the module). Called while the server is put together.
    pub fn add_bot_lookup(&self, lookup: Arc<impl BotLookup>) {
        self.bot_lookups.write().unwrap_or_else(PoisonError::into_inner).push(lookup);
    }

    /// What `user_id` lets the bot use, in the order of `BotTool`. What they
    /// allowed while too young is void (`tokuly_identity::answers`).
    pub(crate) async fn bot_tools_allowed(&self, user_id: Uuid) -> AppResult<Vec<BotTool>> {
        let tools: Vec<(i16, Time)> =
            sqlx::query_as("SELECT tool, created_at FROM chat_bot_tool_consents WHERE user_id = $1 ORDER BY tool")
                .bind(user_id)
                .fetch_all(&self.core.db)
                .await?;
        let answers = self.identity.answers_by(user_id).await?;
        Ok(tools
            .into_iter()
            .filter(|(_, allowed_at)| answers.counts(Some(*allowed_at)))
            .filter_map(|(tool, _)| BotTool::from_i32(i32::from(tool)))
            .collect())
    }

    /// Turns one of `user_id`'s tools on or off.
    pub(crate) async fn save_bot_tool_allowed(&self, user_id: Uuid, tool: BotTool, allowed: bool) -> AppResult<()> {
        let tool =
            i16::try_from(tool.to_i32()).map_err(|_| AppError::internal(anyhow::anyhow!("a BotTool past i16")))?;
        let query = if allowed {
            "INSERT INTO chat_bot_tool_consents (user_id, tool) VALUES ($1, $2)
             ON CONFLICT (user_id, tool) DO UPDATE SET created_at = EXCLUDED.created_at"
        } else {
            "DELETE FROM chat_bot_tool_consents WHERE user_id = $1 AND tool = $2"
        };
        sqlx::query(query).bind(user_id).bind(tool).execute(&self.core.db).await?;
        Ok(())
    }

    /// The tools of a run answering `asker`: those they allowed that this
    /// server can serve.
    pub(crate) async fn bot_tools_for(&self, asker: Uuid) -> AppResult<BotTools> {
        let allowed = self.bot_tools_allowed(asker).await?;
        let lookups = self.bot_lookups.read().unwrap_or_else(PoisonError::into_inner).clone();
        let shown = Arc::default();
        let tools = lookups
            .into_iter()
            .filter(|lookup| allowed.contains(&lookup.leave()))
            .map(|lookup| Looking { lookup, chat: self.clone(), asker, shown: Arc::clone(&shown) }.tool())
            .collect::<AppResult<Vec<_>>>()?;
        Ok(BotTools { tools, shown })
    }
}
