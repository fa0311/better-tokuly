//! Takes out of a report what could say whom an error happened to.
//!
//! The clients clean the same way before they send
//! (`packages/core/src/client-errors/scrub.ts`); `scrub-cases.json` beside it
//! holds both to the same answers. Here it is done again because a report is
//! whatever its sender wrote.
use std::{
    collections::HashMap,
    fmt::{self, Write as _},
    sync::LazyLock,
};

use regex::{Captures, Regex};

const MAX_FRAMES: usize = 40;

/// A pattern of this file; all of them are compiled by the tests.
macro_rules! pattern {
    ($name:ident, $pattern:expr) => {
        static $name: LazyLock<Regex> = LazyLock::new(|| Regex::new($pattern).expect("a valid pattern"));
    };
}

// A file somebody has: its name, and before it a path, whose folders and name may hold spaces.
pattern!(
    PERSONS_FILE,
    r#"(?i)[^\s"'`「」『』“”‘’]*(?:[/\\][^\n:"'`「」『』“”‘’]*)?\.(?:jpe?g|png|gif|webp|avif|hei[cf]|bmp|tiff?|svg|mp4|m4v|mov|webm|mkv|3gp|mp3|m4a|aac|wav|ogg|opus|flac|pdf|docx?|xlsx?|pptx?|txt|csv|zip)(?-u:\b)"#
);
pattern!(ADDRESS, r#"[^\s"'`「」『』“”‘’]*[@/\\=&%][^\s"'`「」『』“”‘’]*"#);
pattern!(NOT_ASCII, r"[^\x00-\x7F…「」『』“”‘’]+");
pattern!(ELLIPSES, "…{2,}");
pattern!(TOKEN, "[0-9A-Za-z_-]{12,}");
pattern!(NUMBER, "[0-9]+");
pattern!(NAME, r"^[A-Za-z_$][0-9A-Za-z_$.]{0,99}$");
pattern!(SYSTEM, r"^([A-Za-z]{1,20})(?: ([0-9]{1,4}(?:\.[0-9]{1,4}){0,3}))?$");
// `at name (file:1:2)`, `at file:1:2` and Hermes' `at name (address at file:1:2)`.
pattern!(
    V8_FRAME,
    r"^at (?:(?:async |new )*(?<name>[^\s()]+)(?: \[as [^\]\s]+\])? \((?<code>address at )?(?<file>[^\s()]+?)(?<at>(?::[0-9]{1,9}){1,2})\)|(?<bare_code>address at )?(?<bare_file>[^\s()]+?)(?<bare_at>(?::[0-9]{1,9}){1,2}))$"
);
// `name@file:1:2` (Firefox, Safari).
pattern!(GECKO_FRAME, r"^(?<name>[^\s@]*)@(?<file>[^\s@]+?)(?<at>(?::[0-9]{1,9}){1,2})$");
// `at package.Class.method(File.kt:12)` (Android).
pattern!(
    JVM_FRAME,
    r"^at (?<name>[0-9A-Za-z_$.<>-]+)\((?:(?<file>[0-9A-Za-z_$-]+\.(?:kt|java))(?::(?<line>[0-9]{1,9}))?|[^()]*)\)$"
);
pattern!(FUNCTION, r"^[0-9A-Za-z_$.<>#]{1,120}$");
pattern!(PROGRAM_FILE, r"(?:^|[/\\])([0-9A-Za-z_$.+-]{1,100}\.(?:js|mjs|cjs|jsx|ts|tsx|bundle|jsbundle|hbc))$");

fn closing(open: char) -> Option<char> {
    Some(match open {
        '"' | '\'' | '`' => open,
        '「' => '」',
        '『' => '』',
        '“' => '”',
        '‘' => '’',
        _ => return None,
    })
}

/// `text` with every quotation emptied. One runs to the last mark that can
/// close it, since what is quoted may hold the same marks (`"she said "see
/// you" to me"`); one that never closes takes the rest with it.
fn without_quotations(text: &str) -> String {
    let chars: Vec<char> = text.chars().collect();
    let word = |i: Option<usize>| i.and_then(|i| chars.get(i)).is_some_and(char::is_ascii_alphanumeric);
    // The apostrophe of "Can't" neither opens nor closes.
    let apostrophe = |i: usize| chars[i] == '\'' && word(i.checked_sub(1)) && word(Some(i + 1));
    let last: HashMap<char, usize> =
        chars.iter().enumerate().filter(|(i, _)| !apostrophe(*i)).map(|(i, c)| (*c, i)).collect();
    let mut out = String::with_capacity(text.len());
    let mut i = 0;
    while let Some(&c) = chars.get(i) {
        out.push(c);
        if let Some(close) = closing(c).filter(|_| !apostrophe(i)) {
            out.push('…');
            let Some(&end) = last.get(&close).filter(|end| **end > i) else { break };
            out.push(close);
            i = end;
        }
        i += 1;
    }
    out
}

/// `text` without what could name a person or a place: quoted text, files
/// of theirs, words that hold an address, a handle, a path or a query,
/// everything that is not plain ASCII (what people write here mostly is not), long tokens and IDs, and
/// every number. What is left says what kind of error it was.
pub(super) fn message(text: &str) -> String {
    let text = without_quotations(text);
    let text = PERSONS_FILE.replace_all(&text, "<redacted>");
    let text = ADDRESS.replace_all(&text, "<redacted>");
    let text = NOT_ASCII.replace_all(&text, "…");
    let text = ELLIPSES.replace_all(&text, "…");
    let text = TOKEN.replace_all(&text, |token: &Captures<'_>| {
        let token = &token[0];
        let secret = token.len() >= 32 || token.contains(|c: char| c.is_ascii_digit());
        if secret { "<redacted>".to_owned() } else { token.to_owned() }
    });
    NUMBER.replace_all(&text, "0").into_owned()
}

/// An error's class (`TypeError`, `java.lang.IllegalStateException`);
/// anything else is `Error`.
pub(super) fn name(name: &str) -> &str {
    if NAME.is_match(name) { name } else { "Error" }
}

/// A system and its version (`Android 15`); nothing for anything else.
pub(super) fn system(os: &str) -> Option<(&str, Option<&str>)> {
    let found = SYSTEM.captures(os)?;
    Some((found.get(1)?.as_str(), found.get(2).map(|version| version.as_str())))
}

/// One frame of a stack: a function and a position in the program's own files.
#[derive(Debug, Clone, PartialEq, Eq)]
pub(super) struct Frame {
    pub function: String,
    /// `/assets/index-0a1b.js`, `index.android.bundle`, `Trimmer.kt`.
    pub file: Option<String>,
    pub line: Option<u32>,
    pub column: Option<u32>,
    /// The column is an offset in Hermes' bytecode, counted from 0.
    pub bytecode: bool,
    /// Kotlin or Java, whose frames have no column.
    pub jvm: bool,
}

impl fmt::Display for Frame {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "at {}{}(", self.function, if self.jvm { "" } else { " " })?;
        if self.bytecode {
            f.write_str("address at ")?;
        }
        f.write_str(self.file.as_deref().unwrap_or("Unknown Source"))?;
        for position in [self.line, self.column].into_iter().flatten() {
            write!(f, ":{position}")?;
        }
        f.write_char(')')
    }
}

/// A program's own file by its name, and the web's under `/assets/`; nothing
/// for any other address (a page's, say, which may name whom it shows).
fn program_file(address: &str) -> Option<String> {
    let path = address.split(['?', '#']).next()?;
    let file = PROGRAM_FILE.captures(path)?.get(1)?.as_str();
    let built = format!("/assets/{file}");
    Some(if path.ends_with(&built) { built } else { file.to_owned() })
}

fn frame(line: &str) -> Option<Frame> {
    if let Some(found) = JVM_FRAME.captures(line)
        && found["name"].contains('.')
    {
        return Some(Frame {
            function: found["name"].chars().take(200).collect(),
            file: found.name("file").map(|file| file.as_str().to_owned()),
            line: found.name("line").and_then(|line| line.as_str().parse().ok()),
            column: None,
            bytecode: false,
            jvm: true,
        });
    }
    let v8 = V8_FRAME.captures(line);
    let found = v8.or_else(|| GECKO_FRAME.captures(line))?;
    let file = program_file(found.name("file").or_else(|| found.name("bare_file"))?.as_str())?;
    let function = found.name("name").map_or("", |name| name.as_str());
    let mut at = found.name("at").or_else(|| found.name("bare_at"))?.as_str().split(':').skip(1);
    let mut next = || at.next().and_then(|number| number.parse().ok());
    Some(Frame {
        function: if FUNCTION.is_match(function) { function.to_owned() } else { "<anonymous>".to_owned() },
        file: Some(file),
        line: next(),
        column: next(),
        bytecode: line.contains("address at "),
        jvm: false,
    })
}

/// The frames of a stack, the innermost first. What is not a frame of the
/// program goes: the first lines of a stack repeat the message, and a script
/// in a page is named by the page's address.
pub(super) fn stack(stack: &str) -> Vec<Frame> {
    stack.lines().filter_map(|line| frame(line.trim())).take(MAX_FRAMES).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// What the clients are held to as well.
    #[derive(serde::Deserialize)]
    struct Cases {
        messages: Vec<(String, String)>,
        names: Vec<(String, String)>,
        systems: Vec<(String, String)>,
        stacks: Vec<(String, String)>,
    }

    fn written(frames: &[Frame]) -> String {
        frames.iter().map(ToString::to_string).collect::<Vec<_>>().join("\n")
    }

    #[test]
    fn scrubbing_takes_out_what_could_name_someone() {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../../packages/core/src/client-errors/scrub-cases.json");
        let cases: Cases = serde_json::from_str(&std::fs::read_to_string(path).unwrap()).unwrap();
        for (given, kept) in &cases.messages {
            assert_eq!(&message(given), kept, "{given}");
            assert_eq!(&message(kept), kept, "cleaned twice");
        }
        for (given, kept) in &cases.names {
            assert_eq!(name(given), kept);
        }
        for (given, kept) in &cases.systems {
            let (os, version) = system(given).unwrap_or_default();
            assert_eq!([os, version.unwrap_or_default()].join(" ").trim(), kept);
        }
        for (given, kept) in &cases.stacks {
            assert_eq!(&written(&stack(given)), kept, "{given}");
            assert_eq!(&written(&stack(kept)), kept, "cleaned twice");
        }
    }
}
