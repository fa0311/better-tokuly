//! Every topic is emitted with one kind of key, the one the table of
//! `docs/develop/backend/cross-domain.md` gives it. The order of the events of
//! an entity (`tokuly_core::events`) is theirs only while every producer of a
//! topic names the same entity, and the compiler cannot see that: the calls of
//! `emit` are read from the sources.
use std::{
    collections::{BTreeMap, BTreeSet},
    fs,
    path::{Path, PathBuf},
};

/// Events written by a statement of their own instead of `emit`: the file,
/// the topic and the kind of its `key` column.
const WRITTEN_BY_SQL: &[(&str, &str, &str)] = &[
    ("core/src/outbound.rs", "subject.deleted", "subject"),
    ("identity/src/totp.rs", "identity.user.recovery_codes_revoked", "user"),
];

/// Functions that emit the topic they are given, always with one kind of key: the file, the call and
/// the kind. The topics are read where they are called, in the same crate.
const HELPERS: &[(&str, &str, &str)] = &[("media/src/events.rs", "tell(", "asset")];

/// Where `emit` itself, its wrapper and the helper of the tests are.
const NO_PRODUCERS: &[&str] = &["core/src/events.rs", "core/src/core.rs", "testkit/src/lib.rs"];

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
    match argument.strip_prefix("Key::") {
        Some(key) if key.starts_with("pair(") => "pair".to_owned(),
        Some(key) if key.starts_with("none(") => "none".to_owned(),
        Some(key) if key.starts_with("of(\"") => literals(key)[0].clone(),
        _ => panic!("{at}: the key is written where the event is emitted, as `Key::of(\"kind\", id)`: {argument}"),
    }
}

fn emitted() -> Keys {
    let crates = crates_dir();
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
            for (start, call) in source.match_indices("emit(") {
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
                if let Some((.., of)) = HELPERS.iter().find(|(file, ..)| file == name)
                    && arguments[0] == "topic"
                {
                    assert_eq!(kind(&arguments[1], &at), *of, "{at}: the kind of key of a helper");
                    continue;
                }
                for topic in topics(&arguments[0], before, &constants, &at) {
                    keys.entry(topic).or_default().insert(kind(&arguments[1], &at));
                }
            }
            for (file, call, of) in HELPERS {
                if name.split('/').next() != file.split('/').next() {
                    continue;
                }
                for (start, _) in source.match_indices(call) {
                    let before = &source[..start];
                    if before.ends_with("fn ") || before.ends_with(|c: char| c.is_alphanumeric() || c == '_') {
                        continue;
                    }
                    let at = format!("{name}:{}", before.lines().count());
                    // After the connection.
                    let topic = &arguments(&source[start + call.len()..])[1];
                    for topic in topics(topic, before, &constants, &at) {
                        keys.entry(topic).or_default().insert((*of).to_owned());
                    }
                }
            }
            for (start, insert) in source.match_indices("INSERT INTO outbox (") {
                let columns = source[start + insert.len()..].split(')').next().unwrap();
                assert!(columns.split(", ").any(|column| column == "key"), "{name}: an event is written without `key`");
                sql.insert(name.clone());
            }
        }
    }
    assert!(calls > 150, "only {calls} calls of `emit` found: the test no longer sees them");
    let listed: BTreeSet<String> = WRITTEN_BY_SQL.iter().map(|(file, ..)| (*file).to_owned()).collect();
    assert_eq!(sql, listed, "the files that insert into the outbox themselves");
    for (_, topic, kind) in WRITTEN_BY_SQL {
        keys.entry((*topic).to_owned()).or_default().insert((*kind).to_owned());
    }
    keys
}

/// The table of the documentation: topic and kind of key, both in
/// backquotes, in the first two columns. A cell may name several topics.
fn documented() -> Keys {
    let doc = crates_dir().join("../../docs/develop/backend/cross-domain.md");
    let doc = fs::read_to_string(doc).unwrap();
    let table = doc
        .split_once("<!-- event-keys:start -->")
        .and_then(|(_, rest)| rest.split_once("<!-- event-keys:end -->"))
        .expect("the table of event keys")
        .0;
    let mut keys = Keys::new();
    for row in table.lines().filter(|line| line.starts_with("| `")) {
        let cells: Vec<&str> = row.split('|').collect();
        let quoted = |cell: &str| cell.split('`').skip(1).step_by(2).map(str::to_owned).collect::<Vec<_>>();
        let kind = quoted(cells[2]).join(" or ");
        for topic in quoted(cells[1]) {
            assert!(keys.insert(topic.clone(), BTreeSet::from([kind.clone()])).is_none(), "{topic} is listed twice");
        }
    }
    keys
}

#[test]
fn every_topic_has_one_kind_of_key_and_the_documentation_says_which() {
    let emitted = emitted();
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
