//! Every topic is emitted with one kind of key, the one the table of
//! `docs/develop/backend/cross-domain.md` gives it. The order of the events of
//! an entity (`tokuly_core::events`) is theirs only while every producer of a
//! topic names the same entity, and the compiler cannot see that: the calls of
//! `emit` and `emit_all` are read from the sources.
//!
//! And every topic has somebody who reads it, or stands with its reason in
//! the second table there: an event for nobody is written, relayed and kept
//! for nothing. Who reads what is asked of the consumers the workers make.
use std::{
    collections::{BTreeMap, BTreeSet},
    fs,
    path::{Path, PathBuf},
    time::Duration,
};

use futures::TryStreamExt as _;
use tokuly_core::bus::STREAM_EVENTS;

/// Events written by a statement of their own instead of `emit`: the file,
/// the topic and the kind of its `key` column.
const WRITTEN_BY_SQL: &[(&str, &str, &str)] =
    &[("identity/src/totp.rs", "identity.user.recovery_codes_revoked", "user")];

/// Events a trigger writes: the migration it is from, the topic and the kind of its `key` column.
const WRITTEN_BY_TRIGGERS: &[(&str, &str, &str)] = &[("0739_notes_answers.sql", "notes.note.answer_removed", "note")];

/// Where `emit` itself, its wrapper, the helper of the tests and this test are.
const NO_PRODUCERS: &[&str] =
    &["core/src/events.rs", "core/src/core.rs", "testkit/src/lib.rs", "server/src/event_keys.rs"];

type Keys = BTreeMap<String, BTreeSet<String>>;

fn crates_dir() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).parent().unwrap().to_owned()
}

fn rust_files(dir: &Path, found: &mut Vec<PathBuf>) {
    for entry in fs::read_dir(dir).unwrap() {
        let path = entry.unwrap().path();
        if path.is_dir() {
            rust_files(&path, found);
        } else if path.extension().is_some_and(|extension| extension == "rs") {
            found.push(path);
        }
    }
}

/// The arguments of a call, from just after its opening parenthesis.
fn arguments(source: &str) -> Vec<String> {
    let mut found = vec![String::new()];
    let (mut depth, mut quoted, mut escaped) = (0, false, false);
    for c in source.chars() {
        match c {
            _ if escaped => escaped = false,
            '\\' if quoted => escaped = true,
            '"' => quoted = !quoted,
            _ if quoted => {}
            '(' | '[' | '{' => depth += 1,
            ')' | ']' | '}' if depth == 0 => break,
            ')' | ']' | '}' => depth -= 1,
            ',' if depth == 0 => {
                found.push(String::new());
                continue;
            }
            _ => {}
        }
        found.last_mut().unwrap().push(c);
    }
    found.into_iter().map(|argument| argument.trim().to_owned()).filter(|argument| !argument.is_empty()).collect()
}

fn literals(text: &str) -> Vec<String> {
    text.split('"').skip(1).step_by(2).map(str::to_owned).collect()
}

/// The string constants of a crate by name, with those of core, which a crate
/// may emit as well.
fn constants(sources: &[(String, String)], of_core: &BTreeMap<String, String>) -> BTreeMap<String, String> {
    let mut found = of_core.clone();
    for (_, source) in sources {
        for (at, _) in source.match_indices("const ") {
            let Some((name, rest)) = source[at + 6..].split_once(": &str =") else { continue };
            if name.bytes().all(|b| b.is_ascii_uppercase() || b.is_ascii_digit() || b == b'_') {
                let end = rest.find(';').unwrap_or(rest.len());
                if let [value] = literals(&rest[..end]).as_slice() {
                    found.insert(name.to_owned(), value.clone());
                }
            }
        }
    }
    found
}

/// The constants an expression names, each as its value.
fn named(text: &str, constants: &BTreeMap<String, String>, at: &str) -> Vec<String> {
    text.split(|c: char| !c.is_ascii_alphanumeric() && c != '_')
        .filter(|word| word.contains('_') && word.bytes().all(|b| b == b'_' || b.is_ascii_uppercase()))
        .map(|name| constants.get(name).unwrap_or_else(|| panic!("{at}: cannot tell the topic {name}")).clone())
        .collect()
}

/// The topics an argument stands for: a literal, a constant, or a variable
/// set just before to literals or constants (one for each branch of an `if`
/// or a `match`).
fn topics(argument: &str, before: &str, constants: &BTreeMap<String, String>, at: &str) -> Vec<String> {
    let written = literals(argument);
    if !written.is_empty() {
        return written;
    }
    let name = argument.rsplit("::").next().unwrap();
    if let Some(value) = constants.get(name) {
        return vec![value.clone()];
    }
    let set = before.rfind(&format!("let {name} =")).map(|from| {
        let set = before[from..].split(';').next().unwrap();
        [literals(set), named(set, constants, at)].concat()
    });
    set.filter(|found| !found.is_empty()).unwrap_or_else(|| panic!("{at}: cannot tell the topic {argument}"))
}

fn kind(argument: &str, at: &str) -> String {
    if argument.starts_with("about(") {
        return "subject or none".to_owned(); // `core::outbound`: a request that may be about something
    }
    // `emit_all` is told how to tell the key of each: `|change| Key::of("kind", change.id)`.
    let key = argument.strip_prefix('|').and_then(|of_each| of_each.split_once("| ")).map_or(argument, |(_, key)| key);
    match key.strip_prefix("Key::") {
        Some(key) if key.starts_with("pair(") => "pair".to_owned(),
        Some(key) if key.starts_with("none(") => "none".to_owned(),
        Some(key) if key.starts_with("of(\"") => literals(key)[0].clone(),
        _ => panic!("{at}: the key is written where the event is emitted, as `Key::of(\"kind\", id)`: {argument}"),
    }
}

/// What the sources of the crates say.
struct Written {
    /// The topics emitted, each with the kinds of its keys.
    keys: Keys,
    /// How many consumers of events the crates start.
    consumers: usize,
}

fn written() -> Written {
    let crates = crates_dir();
    let mut consumers = 0;
    let mut keys = Keys::new();
    let mut sql = BTreeSet::new();
    let mut calls = 0;
    let mut core = Vec::new();
    rust_files(&crates.join("core/src"), &mut core);
    let core: Vec<(String, String)> =
        core.iter().map(|file| (String::new(), fs::read_to_string(file).unwrap())).collect();
    let of_core = constants(&core, &BTreeMap::new());
    for entry in fs::read_dir(&crates).unwrap() {
        let mut files = Vec::new();
        let sources = entry.unwrap().path().join("src");
        if sources.is_dir() {
            rust_files(&sources, &mut files);
        }
        let sources: Vec<(String, String)> = files
            .iter()
            .map(|file| (file.strip_prefix(&crates).unwrap().display().to_string(), fs::read_to_string(file).unwrap()))
            .filter(|(name, _)| !NO_PRODUCERS.contains(&name.as_str()))
            .collect();
        let constants = constants(&sources, &of_core);
        for (name, source) in &sources {
            consumers += source.matches("events::consume(").count() + source.matches("bus::consume(").count();
            for (start, call) in source.match_indices("emit(").chain(source.match_indices("emit_all(")) {
                let before = &source[..start];
                // Definitions, and other things called `emit` (geo's import).
                let on_the_bus = ["events::", "bus::"].iter().any(|path| before.ends_with(path));
                let on_core = before.ends_with("core.");
                if !on_the_bus && !on_core {
                    continue;
                }
                calls += 1;
                let at = format!("{name}:{}", before.lines().count());
                let arguments = arguments(&source[start + call.len()..]);
                let arguments = &arguments[usize::from(on_the_bus)..];
                for topic in topics(&arguments[0], before, &constants, &at) {
                    keys.entry(topic).or_default().insert(kind(&arguments[1], &at));
                }
            }
            for (start, insert) in source.match_indices("INSERT INTO outbox (") {
                let columns = source[start + insert.len()..].split(')').next().unwrap();
                assert!(columns.split(", ").any(|column| column == "key"), "{name}: an event is written without `key`");
                sql.insert(name.clone());
            }
        }
    }
    assert!(calls > 100, "only {calls} calls of `emit` found: the test no longer sees them");
    let listed: BTreeSet<String> = WRITTEN_BY_SQL.iter().map(|(file, ..)| (*file).to_owned()).collect();
    assert_eq!(sql, listed, "the files that insert into the outbox themselves");
    // The others of the migrations write once, as they run.
    let mut triggers = BTreeSet::new();
    for file in fs::read_dir(crates.join("../migrations")).unwrap().map(|entry| entry.unwrap().path()) {
        let source = fs::read_to_string(&file).unwrap();
        if source.contains("CREATE TRIGGER") && source.contains("INSERT INTO outbox") {
            let name = file.file_name().unwrap().display().to_string();
            assert!(source.contains("INSERT INTO outbox (topic, key, "), "{name}: an event is written without `key`");
            triggers.insert(name);
        }
    }
    let listed: BTreeSet<String> = WRITTEN_BY_TRIGGERS.iter().map(|(file, ..)| (*file).to_owned()).collect();
    assert_eq!(triggers, listed, "the migrations whose triggers insert into the outbox");
    for (_, topic, kind) in WRITTEN_BY_SQL.iter().chain(WRITTEN_BY_TRIGGERS) {
        keys.entry((*topic).to_owned()).or_default().insert((*kind).to_owned());
    }
    Written { keys, consumers }
}

/// A table of the documentation, between the comments that name it: the
/// topics in backquotes of the first column, and the second column.
fn table(name: &str) -> Vec<(Vec<String>, String)> {
    let doc = crates_dir().join("../../docs/develop/backend/cross-domain.md");
    let doc = fs::read_to_string(doc).unwrap();
    let table = doc
        .split_once(&format!("<!-- {name}:start -->"))
        .and_then(|(_, rest)| rest.split_once(&format!("<!-- {name}:end -->")))
        .unwrap_or_else(|| panic!("the table {name}"))
        .0;
    table
        .lines()
        .filter(|line| line.starts_with("| `"))
        .map(|row| {
            let cells: Vec<&str> = row.split('|').collect();
            (quoted(cells[1]), cells[2].trim().to_owned())
        })
        .collect()
}

fn quoted(cell: &str) -> Vec<String> {
    cell.split('`').skip(1).step_by(2).map(str::to_owned).collect()
}

/// The table of keys: topic and kind of key.
fn documented() -> Keys {
    let mut keys = Keys::new();
    for (topics, kind) in table("event-keys") {
        let kind = quoted(&kind).join(" or ");
        for topic in topics {
            assert!(keys.insert(topic.clone(), BTreeSet::from([kind.clone()])).is_none(), "{topic} is listed twice");
        }
    }
    keys
}

#[test]
fn every_topic_has_one_kind_of_key_and_the_documentation_says_which() {
    let emitted = written().keys;
    let torn: Vec<_> = emitted.iter().filter(|(_, kinds)| kinds.len() > 1).collect();
    assert!(torn.is_empty(), "topics emitted with different kinds of key, which have no order: {torn:#?}");
    let documented = documented();
    let missing: Vec<_> = emitted.iter().filter(|(topic, kinds)| documented.get(*topic) != Some(kinds)).collect();
    let stale: Vec<_> = documented.keys().filter(|topic| !emitted.contains_key(*topic)).collect();
    assert!(
        missing.is_empty() && stale.is_empty(),
        "the table of event keys in docs/develop/backend/cross-domain.md\nlacks or contradicts: {missing:#?}\nlists what nobody emits: {stale:#?}"
    );
}

/// The topics the consumers of the running workers filter for, once there
/// are as many as the sources start.
async fn consumed(expected: usize) -> BTreeSet<String> {
    let (app, domains) = crate::testing::every_domain().await;
    let (core, bus) = (&app.core, &app.core.bus);
    crate::app::spawn_workers(core, &domains);
    let stream = bus.js.get_stream(bus.stream_name(STREAM_EVENTS)).await.unwrap();
    // One partition is enough: each has the same topics.
    let first = |name: &str| name.strip_suffix("-p0").map(str::to_owned);
    let started = std::time::Instant::now();
    let found = loop {
        let consumers: Vec<_> = stream.consumers().try_collect().await.unwrap();
        let found: BTreeMap<String, Vec<String>> = consumers
            .into_iter()
            .filter_map(|consumer| Some((first(&consumer.name)?, consumer.config.filter_subjects)))
            .collect();
        if found.len() >= expected {
            break found;
        }
        let names: Vec<_> = found.keys().collect();
        assert!(started.elapsed() < Duration::from_secs(60), "{expected} consumers are started, not only {names:?}");
        tokio::time::sleep(Duration::from_millis(200)).await;
    };
    core.shutdown.cancel();
    assert_eq!(found.len(), expected, "consumers the sources do not show: {:?}", found.keys());
    found
        .into_values()
        .flatten()
        .map(|subject| {
            let topic = bus.plain_subject(&subject).strip_prefix("evt.0.").expect("a topic of partition 0").to_owned();
            assert!(
                !topic.contains(['*', '>']),
                "{topic}: a consumer names its topics, or nobody can tell who reads one"
            );
            topic
        })
        .collect()
}

#[tokio::test]
async fn every_topic_is_read_by_somebody_or_says_why_not() {
    let written = written();
    let consumed = consumed(written.consumers).await;
    let mut excused = BTreeSet::new();
    for (topics, reason) in table("unread-events") {
        assert!(!reason.is_empty(), "no reason is given for {topics:?}");
        excused.extend(topics);
    }
    let unread: BTreeSet<String> = written.keys.keys().filter(|topic| !consumed.contains(*topic)).cloned().collect();
    let missing: Vec<_> = unread.difference(&excused).collect();
    let stale: Vec<_> = excused.difference(&unread).collect();
    assert!(
        missing.is_empty() && stale.is_empty(),
        "emitted for nobody (remove the event, or give the reason in docs/develop/backend/cross-domain.md): {missing:#?}\nexcused there, but read or not emitted: {stale:#?}"
    );
}
