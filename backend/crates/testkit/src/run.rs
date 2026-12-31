//! A test run: one test binary process, and the names of what it creates on
//! the shared infrastructure.
//!
//! Every name testkit gives a resource carries the run's tag, the Unix time
//! the run started and a random id: `tokuly_test_1795702429_ab12cd` (a
//! database), `T1795702429_ab12cd_EVENTS` (a stream),
//! `tokuly-test-1795702429-ab12cd-media` (a bucket). The tag is how testkit
//! knows a name is its own, and how old it is.
use std::{
    sync::OnceLock,
    time::{Duration, SystemTime, UNIX_EPOCH},
};

/// Leftovers of runs that started longer ago than this belong to a run that
/// was killed, even where no file says so ([`crate::machine`]). No test binary
/// runs this long, so a sweep never takes what a live run still uses.
pub(crate) const STALE_AFTER: Duration = Duration::from_secs(6 * 60 * 60);

const ID_LEN: usize = 6;

pub(crate) fn unix_now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).expect("clock after 1970").as_secs()
}

#[derive(Clone, Debug)]
pub(crate) struct Run {
    /// The run whose names this one's lie under ([`Self::inside`]).
    outer: Option<Box<Run>>,
    started: u64,
    id: String,
}

impl Run {
    pub(crate) fn new() -> Self {
        Self::started_at(unix_now())
    }

    pub(crate) fn started_at(started: u64) -> Self {
        Self { outer: None, started, id: tokuly_core::ids::random_base62(ID_LEN).to_ascii_lowercase() }
    }

    /// A made-up run that started at `started`, for the tests of what happens to old runs. What it names is
    /// `outer`'s to every other test program, which sweeps by the same names whenever it starts: left alone while
    /// `outer` runs, and taken with it once it is gone.
    #[cfg(test)]
    pub(crate) fn inside(outer: &Run, started: u64) -> Self {
        Self { outer: Some(Box::new(outer.clone())), ..Self::started_at(started) }
    }

    /// `<head><started><sep><id>`, the name of one of the run's resources.
    pub(crate) fn name(&self, head: &str, sep: char) -> String {
        let head = self.outer.as_ref().map_or_else(|| head.to_owned(), |outer| outer.head_inside(head, sep));
        format!("{head}{}{sep}{}", self.started, self.id)
    }

    /// What the names of the runs [`Self::inside`] this one start with.
    pub(crate) fn head_inside(&self, head: &str, sep: char) -> String {
        format!("{}{sep}", self.name(head, sep))
    }

    /// The run itself, whatever the resource.
    pub(crate) fn tag(&self) -> String {
        self.name("", '_')
    }

    pub(crate) fn age(&self, now: u64) -> Duration {
        Duration::from_secs(now.saturating_sub(self.started))
    }

    /// The run that owns `name`, if `name` is one testkit gave out with `head`
    /// and `sep` ([`Self::name`], optionally followed by `<sep><more>`);
    /// `None` for every other name.
    pub(crate) fn of_name(name: &str, head: &str, sep: char) -> Option<Self> {
        let (started, rest) = name.strip_prefix(head)?.split_once(sep)?;
        let id = rest.get(..ID_LEN)?;
        let tail = &rest[ID_LEN..];
        let is_tag = started.len() == 10
            && started.bytes().all(|b| b.is_ascii_digit())
            && id.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit())
            && (tail.is_empty() || tail.starts_with(sep));
        if is_tag { Some(Self { outer: None, started: started.parse().ok()?, id: id.to_owned() }) } else { None }
    }
}

static AT_EXIT: OnceLock<Box<dyn Fn() + Send + Sync>> = OnceLock::new();

/// Runs `hook` when the process exits. libtest exits through `exit(3)` both
/// when every test passed and when some panicked, so the hook runs either
/// way; a process that is killed never runs it (the next run
/// removes what it left). Only the first hook registered counts.
pub(crate) fn at_exit(hook: impl Fn() + Send + Sync + 'static) {
    if AT_EXIT.set(Box::new(hook)).is_ok() {
        register_at_exit();
    }
}

extern "C" fn run_at_exit_hook() {
    if let Some(hook) = AT_EXIT.get() {
        // Unwinding out of an `extern "C"` function aborts the process.
        let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(hook));
    }
}

#[allow(unsafe_code)]
fn register_at_exit() {
    // SAFETY: `atexit` only stores the pointer to a plain `extern "C" fn()`,
    // which lives as long as the process; the function touches nothing but
    // a `'static` and catches its own panics.
    let status = unsafe { libc::atexit(run_at_exit_hook) };
    if status != 0 {
        eprintln!("testkit: cannot register the clean-up at exit; leftovers are swept by a later run");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_name_tells_its_run() {
        let run = Run::started_at(1_795_702_429);
        let names = [
            (run.name("tokuly_test_", '_'), "tokuly_test_", '_'),
            (format!("{}_EVENTS", run.name("T", '_')), "T", '_'),
            (format!("{}-media", run.name("tokuly-test-", '-')), "tokuly-test-", '-'),
        ];
        for (name, head, sep) in names {
            let owner = Run::of_name(&name, head, sep).expect("testkit's own");
            assert_eq!(owner.tag(), run.tag(), "{name}");
            assert_eq!(owner.age(1_795_702_489), Duration::from_secs(60), "{name}");
        }
    }

    #[test]
    fn names_that_are_not_testkit_s_are_never_claimed() {
        for name in [
            "tokuly",
            "tokuly_dev",
            "tokuly_auditadmin",
            "tokuly_test",
            "tokuly_test_1795702429",
            "tokuly_test_1795702429_ab12c",
            "tokuly_test_1795702429_AB12CD",
            "tokuly_test_1795702429_ab12cdx",
            "tokuly_test_179570242_ab12cd",
            "tokuly_test_17957024290_ab12cd",
            "EVENTS",
            "auditadmin_EVENTS",
            "Tfoo_ab12cd_EVENTS",
            "tokuly-media",
            "tokuly-private",
        ] {
            for (head, sep) in [("tokuly_test_", '_'), ("T", '_'), ("tokuly-test-", '-')] {
                assert!(Run::of_name(name, head, sep).is_none(), "{name} claimed as {head}");
            }
        }
    }
}
