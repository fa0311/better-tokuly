//! A clock for the page. A system webview slows the timers of a page whose window is hidden or
//! minimised (Chromium's, on Windows, to one a minute), and only macOS has a setting against it. What
//! has to go on meanwhile is told the time from here: a message from the shell is no timer, and the
//! page does the work itself, with the session only it has (`../src/lib/clock.ts` is the page's side).

use std::collections::HashMap;
use std::sync::mpsc::{RecvTimeoutError, Sender, channel};
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::Duration;

use tauri::State;
use tauri::ipc::Channel;

/// The clocks that run, by the channel they tell. Dropping the sender stops the clock.
#[derive(Default)]
pub struct Clocks(Mutex<HashMap<u32, Sender<()>>>);

impl Clocks {
    fn running(&self) -> MutexGuard<'_, HashMap<u32, Sender<()>>> {
        self.0.lock().unwrap_or_else(PoisonError::into_inner)
    }

    fn start(&self, every: Duration, ticks: Channel<()>) {
        let (running, stopped) = channel();
        self.running().insert(ticks.id(), running);
        std::thread::spawn(move || {
            while let Err(RecvTimeoutError::Timeout) = stopped.recv_timeout(every) {
                if ticks.send(()).is_err() {
                    break;
                }
            }
        });
    }

    /// Stops every clock: the page they told is gone.
    pub fn stop_all(&self) {
        self.running().clear();
    }
}

/// Tells `ticks` every `seconds` until `stop_clock`.
#[tauri::command]
pub fn start_clock(clocks: State<'_, Clocks>, seconds: u32, ticks: Channel<()>) -> Result<(), String> {
    if !(1..=3600).contains(&seconds) {
        return Err("not an interval".to_owned());
    }
    clocks.start(Duration::from_secs(seconds.into()), ticks);
    Ok(())
}

/// Stops the clock that tells the channel `id`.
#[tauri::command]
pub fn stop_clock(clocks: State<'_, Clocks>, id: u32) {
    clocks.running().remove(&id);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_clock_ticks_until_it_is_stopped() {
        const EVERY: Duration = Duration::from_millis(10);
        const LONG: Duration = Duration::from_secs(10);
        let clocks = Clocks::default();
        let (told, heard) = channel();
        let ticks = Channel::new(move |_| {
            let _ = told.send(());
            Ok(())
        });
        clocks.start(EVERY, ticks);
        for _ in 0..3 {
            heard.recv_timeout(LONG).expect("a tick");
        }
        clocks.stop_all();
        // The thread ends and drops the channel: nothing can tick any more.
        loop {
            match heard.recv_timeout(LONG) {
                Ok(()) => {}
                Err(RecvTimeoutError::Disconnected) => break,
                Err(RecvTimeoutError::Timeout) => panic!("the clock did not stop"),
            }
        }
    }
}
