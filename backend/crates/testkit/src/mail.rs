//! A mail server for tests about mails that are really sent: it keeps what it
//! takes, and can be away.
use std::{
    sync::{
        Arc,
        atomic::{AtomicBool, AtomicUsize, Ordering},
    },
    time::Duration,
};

use parking_lot::Mutex;
use tokio::{
    io::{AsyncBufReadExt as _, AsyncWriteExt as _, BufReader},
    net::{TcpListener, TcpStream},
};

#[derive(Clone)]
pub struct MailServer {
    port: u16,
    state: Arc<State>,
}

#[derive(Default)]
struct State {
    away: AtomicBool,
    asked: AtomicUsize,
    taken: Mutex<Vec<(String, String)>>,
}

impl MailServer {
    pub async fn start() -> Self {
        let listener = TcpListener::bind("127.0.0.1:0").await.expect("testkit: a port for the mail server");
        let server = Self { port: listener.local_addr().unwrap().port(), state: Arc::default() };
        let state = server.state.clone();
        tokio::spawn(async move {
            while let Ok((stream, _)) = listener.accept().await {
                tokio::spawn(talk(stream, state.clone()));
            }
        });
        server
    }

    /// For `smtp_url` of the configuration.
    pub fn url(&self) -> String {
        format!("smtp://127.0.0.1:{}", self.port)
    }

    /// Whether it asks everyone to come back later.
    pub fn set_away(&self, away: bool) {
        self.state.away.store(away, Ordering::SeqCst);
    }

    /// How often it was asked to take a mail.
    pub fn asked(&self) -> usize {
        self.state.asked.load(Ordering::SeqCst)
    }

    /// The mails taken for `to`, with their headers, soft line breaks undone.
    pub fn sent_to(&self, to: &str) -> Vec<String> {
        self.state
            .taken
            .lock()
            .iter()
            .filter(|(address, _)| address.eq_ignore_ascii_case(to))
            .map(|(_, mail)| mail.clone())
            .collect()
    }

    /// The first `count` mails for `to`, once they have come.
    pub async fn wait_for(&self, to: &str, count: usize) -> Vec<String> {
        let deadline = tokio::time::Instant::now() + Duration::from_secs(30);
        loop {
            let mails = self.sent_to(to);
            if mails.len() >= count {
                return mails;
            }
            assert!(tokio::time::Instant::now() < deadline, "{} of {count} mails came", mails.len());
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
    }
}

async fn talk(stream: TcpStream, state: Arc<State>) {
    let (read, mut write) = stream.into_split();
    let mut lines = BufReader::new(read).lines();
    let (mut to, mut body) = (String::new(), None::<String>);
    if write.write_all(b"220 test\r\n").await.is_err() {
        return;
    }
    while let Ok(Some(line)) = lines.next_line().await {
        if let Some(mail) = &mut body {
            if line != "." {
                // Quoted-printable: a line that ends in `=` goes on in the next.
                match line.strip_suffix('=') {
                    Some(part) => mail.push_str(part),
                    None => {
                        mail.push_str(&line);
                        mail.push('\n');
                    }
                }
                continue;
            }
            state.taken.lock().push((to.clone(), body.take().unwrap_or_default().replace("=3D", "=")));
        }
        let command = line.to_ascii_uppercase();
        let answer = if command.starts_with("RCPT TO:") {
            state.asked.fetch_add(1, Ordering::SeqCst);
            to = line.split(['<', '>']).nth(1).unwrap_or_default().to_ascii_lowercase();
            if state.away.load(Ordering::SeqCst) { format!("451 not now for <{to}>") } else { "250 ok".to_owned() }
        } else if command == "DATA" {
            body = Some(String::new());
            "354 go on".to_owned()
        } else if command == "QUIT" {
            "221 bye".to_owned()
        } else {
            "250 ok".to_owned()
        };
        if write.write_all(format!("{answer}\r\n").as_bytes()).await.is_err() {
            return;
        }
    }
}
