//! Work on many things in one run of a job, of which one may fail.
use std::fmt;

use crate::error::{AppError, AppResult};

/// Gives each of many things its turn, whether or not another's fails: a
/// failure is logged with what it was about, and the first one is returned at
/// the end, so that the job fails, is counted and is tried again.
///
/// ```ignore
/// let mut turns = Turns::new("erasing an account");
/// for user_id in due {
///     turns.took(user_id, self.erase(user_id).await);
/// }
/// turns.end()
/// ```
///
/// What failed is still there on the next run. A list that is read up to a
/// limit is therefore read on from where the page before ended, not from its
/// start again: as many failing things as the limit would keep all others from
/// their turn for good.
#[must_use = "`end` says whether something failed"]
#[derive(Debug)]
pub struct Turns {
    /// What is done to each, for the log.
    work: &'static str,
    failures: usize,
    first: Option<AppError>,
}

impl Turns {
    pub fn new(work: &'static str) -> Self {
        Self { work, failures: 0, first: None }
    }

    /// Takes down how the turn of `thing` (an ID, or the name of a step) went.
    pub fn took<T>(&mut self, thing: impl fmt::Display, went: AppResult<T>) -> Option<T> {
        match went {
            Ok(value) => Some(value),
            Err(e) => {
                tracing::error!(work = self.work, %thing, error = %e, "one of many failed; the others have their turn");
                self.failures += 1;
                self.first.get_or_insert(e);
                None
            }
        }
    }

    /// The first failure, if there was one.
    pub fn end(self) -> AppResult<()> {
        let Some(first) = self.first else { return Ok(()) };
        if self.failures > 1 {
            tracing::error!(work = self.work, failures = self.failures, "several of many failed");
        }
        Err(first)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_failure_keeps_no_other_from_its_turn_and_shows_at_the_end() {
        let mut turns = Turns::new("a test");
        let went = [Ok(1), Err(AppError::not_found("FIRST", "a")), Err(AppError::not_found("SECOND", "b")), Ok(4)];
        let done: Vec<i32> = went.into_iter().enumerate().filter_map(|(thing, went)| turns.took(thing, went)).collect();
        assert_eq!(done, [1, 4]);
        assert_eq!(turns.end().unwrap_err().reason, "FIRST");
    }

    #[test]
    fn without_a_failure_the_end_is_good() {
        let mut turns = Turns::new("a test");
        turns.took("one", Ok(()));
        turns.end().unwrap();
    }
}
