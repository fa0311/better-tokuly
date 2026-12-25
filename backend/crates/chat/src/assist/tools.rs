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
//! says who each part of its answer comes from ([`Thing`]) and gives all it
//! has; here, in the one place every answer passes ([`Looking::answer`]), a
//! part goes to the AI service only when everyone it comes from, the asker
//! aside, said yes ([`Chat::ai_message_use_allowed`]), and only then is a
//! long list cut ([`Fits`]).
//!
//! What was looked up is kept with the bot's answer ([`LookedUp`]). An
//! earlier answer goes along with a later question only while the same lookup
//! would still give what it gave: the same check asks ([`super::consent`]).
//!
//! What a tool is asked with is written by the model and what it answers was
//! written by people: neither decides anything here. The arguments choose
//! among what the asker may see, never whose eyes it is seen with.
use std::{
    collections::{BTreeMap, BTreeSet, HashMap, HashSet},
    fmt,
    sync::{Arc, Mutex, PoisonError},
};

use async_trait::async_trait;
use buffa::Enumeration as _;
use connectrpc::ErrorCode;
use futures::future::BoxFuture;
use rig_core::{
    message::ToolName,
    schemars::JsonSchema,
    tool::{DynamicTool, ToolErrorKind, ToolExecutionError, ToolOutput, args_schema, decode_args},
};
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use serde_json::{Map, Value};
use tokuly_core::prelude::*;
use tokuly_proto::chat::BotTool;

use super::consent::{MessageUse, Origin};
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
    /// answer is something `asker` could open themselves. It gives everything there is, uncut
    /// ([`Found::fits`]), and is asked again with the same arguments to learn whether an earlier
    /// answer may still go along. An error of the kind "invalid" is told to the model in its words.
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

/// What the model is told of a failure: why its arguments were refused, and of anything else no details.
fn failed(tool: &str, error: &AppError) -> ToolExecutionError {
    if error.code == ErrorCode::InvalidArgument {
        return ToolExecutionError::new(ToolErrorKind::InvalidArgs, error.message.clone());
    }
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
    /// How much of the list is sent; `None`: all of it.
    pub fits: Option<Fits>,
    /// The lookup was asked about somebody by name. Whether they are there but did not allow AI use
    /// is then theirs alone to tell, so the model reads the same words whatever the reason.
    pub by_name: bool,
}

/// How much of a list is sent to the model. Applied to what may be sent, so that nobody is
/// missing for want of room who the model would take for somebody without a yes.
#[derive(Debug, Clone, Copy)]
pub struct Fits {
    /// Of each group ([`Thing::within`]).
    pub most: usize,
    /// Told when there is more: how to ask for the rest.
    pub more: &'static str,
    /// The lookup stopped reading before the end: there may be more than it found.
    pub stopped: bool,
}

/// What the model reads after asking about somebody by name.
const NOT_LISTED: &str = "a friend with this name who is not listed does not share this with the asker, or has not \
allowed AI use; you cannot tell which";

/// The rest of a thing ([`Thing::filled`]).
#[derive(Debug, Clone, Default)]
pub struct Rest {
    pub fields: Map<String, Value>,
    /// Which of what the thing was [`Thing::granted`] the fields are from.
    pub from: Vec<String>,
}

/// Fields that are read only once the thing is known to be sent.
#[derive(Clone)]
struct Later(Arc<dyn Fn() -> BoxFuture<'static, AppResult<Option<Rest>>> + Send + Sync>);

impl fmt::Debug for Later {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("Later")
    }
}

/// One thing a lookup found: fields, each group of them with the people it
/// comes from.
#[derive(Debug, Clone, Default)]
pub struct Thing {
    /// What it is known by when the same lookup is made again; nil for one of the asker's own.
    id: Uuid,
    group: &'static str,
    /// Whom all of it is about, when that is not the asker: left out whole without their yes.
    about: Option<Uuid>,
    /// See [`Self::granted`].
    granted: BTreeSet<String>,
    parts: Vec<(Vec<Uuid>, Map<String, Value>)>,
    later: Option<Later>,
}

impl Thing {
    /// A thing of the asker's own.
    pub fn own() -> Self {
        Self::default()
    }

    /// A thing the asker shares with others, who hold it or wrote parts of it ([`Self::by`]).
    pub fn shared(id: Uuid) -> Self {
        Self { id, ..Self::default() }
    }

    /// Somebody else, as they show themselves to the asker.
    pub fn about(person: Uuid) -> Self {
        Self::of(person, person)
    }

    /// The thing `id` of `person`, who shows it to the asker.
    pub fn of(id: Uuid, person: Uuid) -> Self {
        Self { id, about: Some(person), ..Self::default() }
    }

    /// What whoever it is about lets the asker see of it, by name, where they can take back a part and
    /// leave the rest (the exact position, one term of a timetable). An answer made from a part goes
    /// along only while that part is there; one that was not there before takes nothing away.
    pub fn granted(mut self, parts: impl IntoIterator<Item = impl Into<String>>) -> Self {
        self.granted.extend(parts.into_iter().map(Into::into));
        self
    }

    /// Puts it into a group of the list, which [`Fits::most`] counts by itself.
    pub fn within(mut self, group: &'static str) -> Self {
        self.group = group;
        self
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

    /// More fields of whom it is about, read only when the thing is sent (a list may be long, and
    /// most of it not go). `None` from `read`: it is not shown to the asker any more.
    pub fn filled<F>(mut self, read: impl Fn() -> F + Send + Sync + 'static) -> Self
    where
        F: Future<Output = AppResult<Option<Rest>>> + Send + 'static,
    {
        self.later = Some(Later(Arc::new(move || Box::pin(read()))));
        self
    }

    fn people(&self) -> impl Iterator<Item = Uuid> {
        self.about.iter().chain(self.parts.iter().flat_map(|(authors, _)| authors)).copied()
    }

    /// The thing as it may be sent, naming the fields held back (`withheld`), with whoever else is in
    /// it and what it is from; `None`: it is gone since it was listed. Whom it is about was asked before.
    async fn sent(self, asker: Uuid, allowed: &MessageUse) -> AppResult<Option<(Value, ShownOf)>> {
        let mut people: BTreeSet<Uuid> = self.about.into_iter().collect();
        let mut granted = self.granted;
        let mut out = Map::new();
        let mut withheld: Vec<String> = Vec::new();
        for (authors, fields) in self.parts {
            if allowed.may_send(&authors) {
                people.extend(authors);
                out.extend(fields);
            } else {
                withheld.extend(fields.into_iter().map(|(name, _)| name));
            }
        }
        if let Some(Later(read)) = self.later {
            let Some(rest) = read().await? else { return Ok(None) };
            out.extend(rest.fields);
            granted = rest.from.into_iter().collect();
        }
        if !withheld.is_empty() {
            out.insert("withheld".to_owned(), withheld.into());
        }
        people.remove(&asker);
        Ok(Some((Value::Object(out), ShownOf { people, granted })))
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

/// What went of one thing.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
struct ShownOf {
    /// The others whose words or whereabouts went with it.
    people: BTreeSet<Uuid>,
    /// What of it that was ([`Thing::granted`]).
    #[serde(default, skip_serializing_if = "BTreeSet::is_empty")]
    granted: BTreeSet<String>,
}

impl ShownOf {
    fn add(&mut self, more: Self) {
        self.people.extend(more.people);
        self.granted.extend(more.granted);
    }
}

/// The things in an answer that are not the asker's alone.
type Shown = BTreeMap<Uuid, ShownOf>;

/// A lookup an answer of the bot drew on, kept with the answer (`chat_bot_replies.looked_up`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub(crate) struct LookedUp {
    tool: String,
    arguments: Value,
    /// Empty: the asker's own things only.
    shown: Shown,
}

impl LookedUp {
    pub(crate) fn same_call(&self, other: &Self) -> bool {
        self.tool == other.tool && self.arguments == other.arguments
    }

    /// Adds `more` to `all`, once per call.
    pub(crate) fn merge(all: &mut Vec<Self>, more: impl IntoIterator<Item = Self>) {
        for one in more {
            match all.iter_mut().find(|known| known.same_call(&one)) {
                Some(known) => {
                    for (thing, of) in one.shown {
                        known.shown.entry(thing).or_default().add(of);
                    }
                }
                None => all.push(one),
            }
        }
    }
}

/// Earlier lookups made again for the person who asks now.
#[derive(Default)]
pub(crate) struct LookedAgain {
    /// The tools they allow.
    tools: HashSet<&'static str>,
    found: Vec<(LookedUp, Found)>,
}

impl LookedAgain {
    /// Whether `earlier` would give now all it gave then. What only showed the asker's own things
    /// needs no more than their leave.
    pub(crate) fn gives(&self, earlier: &LookedUp) -> bool {
        self.tools.contains(earlier.tool.as_str())
            && (earlier.shown.is_empty()
                || self.found.iter().any(|(call, found)| call.same_call(earlier) && found.still_has(&earlier.shown)))
    }
}

impl Found {
    /// Whether all that was `shown` is in it, with everyone who was in it and all it was from.
    fn still_has(&self, shown: &Shown) -> bool {
        let mut there = Shown::new();
        for thing in &self.things {
            let of = ShownOf { people: thing.people().collect(), granted: thing.granted.clone() };
            there.entry(thing.id).or_default().add(of);
        }
        shown.iter().all(|(id, of)| {
            there.get(id).is_some_and(|now| of.people.is_subset(&now.people) && of.granted.is_subset(&now.granted))
        })
    }

    /// It as the model reads it: what may be sent of it, whether whole things were left out for want
    /// of a yes (never whose or how many, as for messages), and whether there are more than fit. And
    /// whom it shows.
    async fn answer(self, asker: Uuid, allowed: &MessageUse) -> AppResult<(Value, Shown)> {
        let Self { list, things, beside, fits, by_name } = self;
        let found = things.len();
        let mut may: Vec<Thing> = things.into_iter().filter(|thing| allowed.may_send(thing.about.as_slice())).collect();
        let left_out = may.len() < found;
        let mut more = false;
        if let Some(fits) = fits {
            let mut taken: HashMap<&str, usize> = HashMap::new();
            let before = may.len();
            may.retain(|thing| {
                let taken = taken.entry(thing.group).or_default();
                *taken += 1;
                *taken <= fits.most
            });
            more = fits.stopped || may.len() < before;
        }
        let mut shown = Shown::new();
        let mut sent = Vec::with_capacity(may.len());
        for thing in may {
            let id = thing.id;
            let Some((value, of)) = thing.sent(asker, allowed).await? else { continue };
            if !id.is_nil() || !of.people.is_empty() {
                shown.entry(id).or_default().add(of);
            }
            sent.push(value);
        }
        let mut answer = beside;
        answer.insert("now".to_owned(), chrono::Utc::now().format("%Y-%m-%d %H:%M UTC").to_string().into());
        if by_name {
            answer.insert("not_listed".to_owned(), NOT_LISTED.into());
        } else if left_out {
            answer.insert("some_left_out".to_owned(), true.into());
        }
        if let Some(fits) = fits.filter(|_| more) {
            answer.insert("more_than_fit".to_owned(), fits.more.into());
        }
        answer.insert(list.to_owned(), sent.into());
        Ok((Value::Object(answer), shown))
    }
}

/// A lookup at work for one question.
#[derive(Clone)]
struct Looking {
    lookup: Arc<dyn AnyLookup>,
    chat: Chat,
    asker: Uuid,
    /// What was looked up so far, with whom the model was shown: the answer may repeat them.
    looked_up: Arc<Mutex<Vec<LookedUp>>>,
}

impl Looking {
    async fn answer(&self, arguments: Value) -> Result<ToolOutput, ToolExecutionError> {
        let tool = self.lookup.name();
        let found = self.lookup.look_up(self.asker, arguments.clone()).await?;
        let people = Origin::from(found.things.iter().flat_map(Thing::people).collect::<Vec<_>>());
        let allowed = self.chat.ai_message_use_allowed(self.asker, [&people]).await.map_err(|e| failed(tool, &e))?;
        let (answer, shown) = found.answer(self.asker, &allowed).await.map_err(|e| failed(tool, &e))?;
        let looked_up = LookedUp { tool: tool.to_owned(), arguments, shown };
        LookedUp::merge(&mut self.looked_up.lock().unwrap_or_else(PoisonError::into_inner), [looked_up]);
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
    /// What changes the bot's memory ([`super::memory`]); no lookups.
    pub(crate) memory: Vec<DynamicTool>,
    looked_up: Arc<Mutex<Vec<LookedUp>>>,
}

impl BotTools {
    pub(crate) fn all(&self) -> Vec<DynamicTool> {
        self.tools.iter().chain(&self.memory).cloned().collect()
    }

    /// The names of the lookups.
    pub(crate) fn names(&self) -> Vec<String> {
        self.tools.iter().map(|tool| tool.name().to_string()).collect()
    }

    /// How many lookups this run made so far.
    pub(crate) fn lookups(&self) -> usize {
        self.looked_up.lock().unwrap_or_else(PoisonError::into_inner).len()
    }

    /// Where the answer of this run comes from as far as the tools go.
    pub(crate) fn origin(&self) -> Origin {
        let looked_up = self.looked_up.lock().unwrap_or_else(PoisonError::into_inner).clone();
        let people =
            looked_up.iter().flat_map(|one| one.shown.values()).flat_map(|of| of.people.iter().copied()).collect();
        Origin { people, looked_up }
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

    /// The lookups `asker` allowed that this server can serve.
    async fn lookups_for(&self, asker: Uuid) -> AppResult<Vec<Arc<dyn AnyLookup>>> {
        let allowed = self.bot_tools_allowed(asker).await?;
        let lookups = self.bot_lookups.read().unwrap_or_else(PoisonError::into_inner).clone();
        Ok(lookups.into_iter().filter(|lookup| allowed.contains(&lookup.leave())).collect())
    }

    /// The tools of a run answering `asker`.
    pub(crate) async fn bot_tools_for(&self, asker: Uuid) -> AppResult<BotTools> {
        let looked_up = Arc::default();
        let tools = self
            .lookups_for(asker)
            .await?
            .into_iter()
            .map(|lookup| Looking { lookup, chat: self.clone(), asker, looked_up: Arc::clone(&looked_up) }.tool())
            .collect::<AppResult<Vec<_>>>()?;
        Ok(BotTools { tools, memory: Vec::new(), looked_up })
    }

    /// Makes `earlier` lookups again as `asker`. One that is switched off, refused or fails gives nothing.
    pub(crate) async fn look_again(&self, asker: Uuid, earlier: Vec<LookedUp>) -> AppResult<LookedAgain> {
        if earlier.is_empty() {
            return Ok(LookedAgain::default());
        }
        let lookups = self.lookups_for(asker).await?;
        let looking = earlier.into_iter().filter(|call| !call.shown.is_empty()).filter_map(|call| {
            let lookup = lookups.iter().find(|lookup| lookup.name() == call.tool)?;
            Some(async move {
                let found = lookup.look_up(asker, call.arguments.clone()).await.ok()?;
                Some((call, found))
            })
        });
        let found = futures::future::join_all(looking).await.into_iter().flatten().collect();
        Ok(LookedAgain { tools: lookups.iter().map(|lookup| lookup.name()).collect(), found })
    }
}
