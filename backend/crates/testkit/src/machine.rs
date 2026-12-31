//! What the test runs of one machine share: the PostgreSQL server's
//! connections, and the knowledge which runs are still alive.
//!
//! Several agents test on one machine at once, against one server. Left
//! alone, each run opens as many connections as its test threads want, and
//! together they use the server up. So a test takes a [`Seat`] before it opens
//! any connection, and there are only as many seats, for all runs together, as
//! the server carries ([`seats_of`]) beside the servers people run on it. A
//! seat is an exclusive lock on a file: the system lets go of it when the
//! process ends, however it ends, so a killed run never keeps one.
//!
//! In the same way each run holds a lock on a file that lists what it named
//! ([`Presence`]). A file nobody holds belongs to a run that was killed, and
//! what it lists is removed by the next run that starts.
use std::{
    collections::{BTreeMap, HashSet},
    fs::{File, OpenOptions, TryLockError},
    io::{Read as _, Seek as _, Write as _},
    path::{Path, PathBuf},
    sync::{Mutex, OnceLock},
    time::{Duration, Instant},
};

use crate::run::{Run, STALE_AFTER};

/// The most connections one test holds: three cores with a pool of
/// [`POOL`](crate::postgres::POOL) each, and one that listens. Most hold two
/// to four, but a seat is worth what any test may take, so that nobody waits
/// in the middle of a test.
pub(crate) const OF_A_TEST: usize = 16;

/// The runs' own housekeeping, one for a moment each.
const HOUSEKEEPING: usize = 6;

/// What stays for servers beside the tests however small the limit is: two of
/// them, 22 each, and the housekeeping.
const OF_OTHERS: usize = 2 * 22 + HOUSEKEEPING;

/// How long a test waits for a seat before it says who has them.
const SAY_AFTER: Duration = Duration::from_secs(20);
const LOOK_EVERY: Duration = Duration::from_millis(10);

/// A test may wait for a second run beside its own (`tests/testkit/at_exit.rs`): with one seat it would
/// wait for itself.
const FEWEST: usize = 2;

/// The connections of a PostgreSQL server, as a run finds it.
#[derive(Clone, Copy)]
pub(crate) struct Room {
    pub max_connections: usize,
    /// Those that something else than a test has: servers people run.
    pub held: usize,
}

/// How many tests may run at once, on all of the machine: a quarter of the
/// connections stays for others, and more when they already have more.
fn seats_of(Room { max_connections, held }: Room) -> usize {
    let others = (max_connections / 4).max(OF_OTHERS).max(held + HOUSEKEEPING);
    (max_connections.saturating_sub(others) / OF_A_TEST).max(FEWEST)
}

/// The machine's directory for the test runs against the server of
/// `database_url`: among the development infrastructure's own files where it
/// has any, so that every checkout finds the same one.
fn directory(database_url: &str) -> PathBuf {
    let home = std::env::var_os("TOKULY_DEV_HOME")
        .map(PathBuf::from)
        .or_else(|| std::env::home_dir().map(|home| home.join("tokuly-dev")))
        .map(|home| home.join("run"))
        .filter(|run| run.is_dir())
        .unwrap_or_else(std::env::temp_dir);
    home.join("tokuly-tests").join(server_of(database_url))
}

/// `127.0.0.1-5432`: host and port of a PostgreSQL URL, as a file name.
fn server_of(database_url: &str) -> String {
    let rest = database_url.split_once("://").map_or(database_url, |(_, rest)| rest);
    let authority = rest.split(['/', '?']).next().unwrap_or_default();
    let host = authority.rsplit_once('@').map_or(authority, |(_, host)| host);
    let host = if host.contains(':') { host.to_owned() } else { format!("{host}:5432") };
    host.replace("localhost", "127.0.0.1").replace(|c: char| !c.is_ascii_alphanumeric() && c != '.', "-")
}

fn open(path: &Path) -> std::io::Result<File> {
    OpenOptions::new().read(true).write(true).create(true).truncate(false).open(path)
}

/// Whether the lock was free and is now `file`'s.
fn lock_now(file: &File) -> std::io::Result<bool> {
    match file.try_lock() {
        Ok(()) => Ok(true),
        Err(TryLockError::WouldBlock) => Ok(false),
        Err(TryLockError::Error(e)) => Err(e),
    }
}

/// The right to open connections; given back when it is dropped.
pub(crate) struct Seat(#[expect(dead_code, reason = "the lock is what counts")] File);

pub(crate) struct Machine {
    directory: PathBuf,
    /// Of the threads of this process, one looks for a seat at a time.
    turn: tokio::sync::Mutex<()>,
    seats: OnceLock<usize>,
}

impl Machine {
    pub(crate) fn of(database_url: &str) -> std::io::Result<Self> {
        Self::at(directory(database_url))
    }

    fn at(directory: PathBuf) -> std::io::Result<Self> {
        for kind in ["seats", "runs"] {
            std::fs::create_dir_all(directory.join(kind))?;
        }
        Ok(Self { directory, turn: tokio::sync::Mutex::new(()), seats: OnceLock::new() })
    }

    /// Waits until fewer tests run than the server carries. `room` asks the
    /// server; one process of the machine asks at a time.
    pub(crate) async fn seat<F: Future<Output = Room>>(&self, room: impl FnOnce() -> F) -> Seat {
        let _turn = self.turn.lock().await;
        let seats = match self.seats.get() {
            Some(seats) => *seats,
            None => {
                let door = self.door().await;
                let seats = seats_of(room().await);
                drop(door);
                *self.seats.get_or_init(|| seats)
            }
        };
        let started = Instant::now();
        let mut said = false;
        loop {
            // From a random one on: the runs share them evenly.
            let first = rand::random_range(0..seats);
            for n in (0..seats).map(|n| (first + n) % seats) {
                let mut file = open(&self.seat_file(n)).expect("testkit: the file of a seat");
                if lock_now(&file).expect("testkit: the lock of a seat") {
                    // Who sits here, for those who wait.
                    let _ = file.set_len(0).and_then(|()| file.write_all(whoami().as_bytes()));
                    return Seat(file);
                }
            }
            if !said && started.elapsed() > SAY_AFTER {
                said = true;
                eprintln!(
                    "testkit: waits for its turn at PostgreSQL, which {seats} tests of this machine have at once: {}",
                    self.holders(seats)
                );
            }
            tokio::time::sleep(LOOK_EVERY).await;
        }
    }

    fn seat_file(&self, n: usize) -> PathBuf {
        self.directory.join("seats").join(n.to_string())
    }

    /// `pid 71 in /work/a (4), pid 80 in /work/b (2)`
    fn holders(&self, seats: usize) -> String {
        let mut holders = BTreeMap::<String, usize>::new();
        for n in 0..seats {
            *holders.entry(std::fs::read_to_string(self.seat_file(n)).unwrap_or_default()).or_default() += 1;
        }
        let holders: Vec<String> = holders.into_iter().map(|(who, held)| format!("{who} ({held})")).collect();
        holders.join(", ")
    }

    /// A lock for what one process of the machine does at a time, briefly.
    async fn door(&self) -> File {
        let door = open(&self.directory.join("door")).expect("testkit: the file of the door");
        while !lock_now(&door).expect("testkit: the lock of the door") {
            tokio::time::sleep(LOOK_EVERY).await;
        }
        door
    }

    /// Announces this process, and claims what killed runs left: nobody else
    /// gets the same [`Gone`] while it is held.
    pub(crate) async fn enter(&self, now: u64) -> (Presence, Gone) {
        // Behind the door, so that no file is seen before its owner locked it.
        let _door = self.door().await;
        let runs = self.directory.join("runs");
        let mut gone = Gone { tags: HashSet::new(), files: Vec::new(), now, inside: None };
        for path in std::fs::read_dir(&runs).into_iter().flatten().flatten().map(|entry| entry.path()) {
            let Ok(mut file) = open(&path) else { continue };
            let mut tags = String::new();
            if lock_now(&file).unwrap_or(false) && file.read_to_string(&mut tags).is_ok() {
                gone.tags.extend(tags.lines().map(str::to_owned));
                gone.files.push((path, file));
            }
        }
        let path = runs.join(format!("{}-{}", std::process::id(), crate::random_suffix(6)));
        let file = open(&path).expect("testkit: the file of this run");
        assert!(lock_now(&file).expect("testkit: the lock of this run"), "testkit: a new file is nobody else's");
        (Presence { path, file: Mutex::new(file) }, gone)
    }
}

fn whoami() -> String {
    let directory = std::env::current_dir().unwrap_or_default();
    format!("pid {} in {}", std::process::id(), directory.display())
}

/// This process as the others see it: alive for as long as it holds the file.
pub(crate) struct Presence {
    path: PathBuf,
    file: Mutex<File>,
}

impl Presence {
    /// Notes `run` as this process's, before anything carries its name.
    pub(crate) fn owns(&self, run: &Run) {
        let mut file = self.file.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let _ = file.seek(std::io::SeekFrom::End(0));
        writeln!(file, "{}", run.tag()).expect("testkit: note the run");
    }

    /// Everything of this process is removed: there is nothing to look for.
    pub(crate) fn leave(&self) {
        let _ = std::fs::remove_file(&self.path);
    }
}

/// Runs whose process ended without removing what it created.
pub(crate) struct Gone {
    tags: HashSet<String>,
    files: Vec<(PathBuf, File)>,
    now: u64,
    /// Only the runs inside this one ([`Run::inside`]) are looked at.
    inside: Option<Run>,
}

impl Gone {
    /// Only what is old by its name.
    #[cfg(test)]
    pub(crate) fn nobody(now: u64) -> Self {
        Self { tags: HashSet::new(), files: Vec::new(), now, inside: None }
    }

    /// [`Self::nobody`] among the made-up runs inside `outer`.
    #[cfg(test)]
    pub(crate) fn nobody_inside(outer: &Run, now: u64) -> Self {
        Self { inside: Some(outer.clone()), ..Self::nobody(now) }
    }

    /// Whether `name` ([`Run::name`]) belongs to such a run. One no file tells
    /// of (another machine's, say) is taken for gone after [`STALE_AFTER`].
    pub(crate) fn has(&self, name: &str, head: &str, sep: char) -> bool {
        let head = self.inside.as_ref().map_or_else(|| head.to_owned(), |outer| outer.head_inside(head, sep));
        Run::of_name(name, &head, sep)
            .is_some_and(|run| self.tags.contains(&run.tag()) || run.age(self.now) > STALE_AFTER)
    }

    /// What they left is removed. (Otherwise the next run tries again.)
    pub(crate) fn forget(self) {
        for (path, _locked) in &self.files {
            let _ = std::fs::remove_file(path);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn machine() -> Machine {
        let directory = std::env::temp_dir().join(format!("tokuly-machine-{}", crate::random_suffix(8)));
        Machine::at(directory).expect("a directory for the test")
    }

    /// The same machine as another process sees it: a lock is of the opened
    /// file, so a second opening competes as another process does.
    fn beside(machine: &Machine) -> Machine {
        Machine::at(machine.directory.clone()).expect("the same directory")
    }

    /// A server nobody is connected to.
    fn quiet(max_connections: usize) -> Room {
        Room { max_connections, held: 0 }
    }

    #[test]
    fn servers_that_run_already_keep_what_they_have() {
        for servers in 0..=3 {
            let room = Room { max_connections: 100, held: servers * 22 };
            assert!(seats_of(room) * OF_A_TEST + room.held <= 100, "{servers} servers");
        }
        assert_eq!(seats_of(Room { max_connections: 500, held: 66 }), seats_of(quiet(500)), "a quarter is enough");
        assert_eq!(seats_of(Room { max_connections: 100, held: 95 }), FEWEST);
    }

    #[test]
    fn the_tests_leave_room_for_servers() {
        for max_connections in [100, 200, 300, 400, 500, 1000] {
            let taken = seats_of(quiet(max_connections)) * OF_A_TEST;
            assert!(max_connections - taken >= OF_OTHERS.max(max_connections / 4), "{max_connections}: {taken}");
        }
        assert_eq!(seats_of(quiet(100)), 3);
        assert_eq!(seats_of(quiet(500)), 23);
        // However small the server, a test and what it starts run.
        assert_eq!(seats_of(quiet(20)), FEWEST);
    }

    #[test]
    fn a_server_is_told_by_its_host_and_port() {
        assert_eq!(server_of("postgres://tokuly@127.0.0.1:5432/tokuly"), "127.0.0.1-5432");
        assert_eq!(server_of("postgres://u:p@localhost/tokuly?sslmode=disable"), "127.0.0.1-5432");
        assert_eq!(server_of("postgres://u:p@[::1]:55439/tokuly"), "---1--55439");
        assert_ne!(server_of("postgres://h:1/a"), server_of("postgres://h:2/a"));
    }

    #[tokio::test]
    async fn no_more_tests_than_seats_run_whatever_process_they_are_of() {
        let one = machine();
        let other = beside(&one);
        let mut seats = Vec::new();
        for n in 0..3 {
            seats.push(if n % 2 == 0 {
                one.seat(async || quiet(100)).await
            } else {
                other.seat(async || quiet(100)).await
            });
        }
        let waits = tokio::time::timeout(Duration::from_millis(200), other.seat(async || quiet(100))).await;
        assert!(waits.is_err(), "all three seats are taken");
        assert!(one.holders(3).contains(&format!("pid {}", std::process::id())));
        seats.pop();
        tokio::time::timeout(Duration::from_secs(5), other.seat(async || quiet(100)))
            .await
            .expect("a seat is free again");
        let _ = std::fs::remove_dir_all(&one.directory);
    }

    #[tokio::test]
    async fn what_a_run_named_is_claimed_once_and_only_when_it_is_gone() {
        let machine = machine();
        let now = crate::run::unix_now();
        let run = Run::new();
        let name = run.name("tokuly_test_", '_');
        let has = |gone: &Gone| gone.has(&name, "tokuly_test_", '_');

        let (alive, gone) = machine.enter(now).await;
        alive.owns(&run);
        assert!(!has(&gone));
        let (_second, gone) = beside(&machine).enter(now).await;
        assert!(!has(&gone), "its process runs");
        // The process ends without cleaning up.
        drop(alive);
        let (_third, claimed) = beside(&machine).enter(now).await;
        assert!(has(&claimed));
        let (_fourth, gone) = beside(&machine).enter(now).await;
        assert!(!has(&gone), "somebody else is at it");
        claimed.forget();
        let (_fifth, gone) = beside(&machine).enter(now).await;
        assert!(!has(&gone), "it is done");
        let _ = std::fs::remove_dir_all(&machine.directory);
    }

    /// The tests of the sweeps make old runs up while other test programs start.
    #[test]
    fn a_made_up_old_run_is_its_maker_s_to_everybody_else() {
        let now = 1_795_702_429;
        let maker = Run::started_at(now - 60);
        let old = Run::inside(&maker, now - STALE_AFTER.as_secs() - 60).name("tokuly_test_", '_');
        let recent = Run::inside(&maker, now - 60).name("tokuly_test_", '_');
        let another_program = Gone::nobody(now);
        assert!(!another_program.has(&old, "tokuly_test_", '_') && !another_program.has(&recent, "tokuly_test_", '_'));
        let the_test_itself = Gone::nobody_inside(&maker, now);
        assert!(the_test_itself.has(&old, "tokuly_test_", '_') && !the_test_itself.has(&recent, "tokuly_test_", '_'));
        assert!(!the_test_itself.has(&maker.name("tokuly_test_", '_'), "tokuly_test_", '_'));
        // Its maker was killed: what it left goes as everything else of it does.
        let later = Gone::nobody(now + STALE_AFTER.as_secs());
        assert!(later.has(&old, "tokuly_test_", '_') && later.has(&recent, "tokuly_test_", '_'));
    }

    #[test]
    fn a_run_no_file_tells_of_is_gone_after_a_while() {
        let now = 1_795_702_429;
        let gone = Gone::nobody(now);
        let old = Run::started_at(now - STALE_AFTER.as_secs() - 1).name("tokuly_test_", '_');
        let recent = Run::started_at(now - 60).name("tokuly_test_", '_');
        assert!(gone.has(&old, "tokuly_test_", '_'));
        assert!(!gone.has(&recent, "tokuly_test_", '_'));
        assert!(!gone.has("tokuly_dev", "tokuly_test_", '_'));
    }
}
