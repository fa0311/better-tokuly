//! An address where nobody listens.
use std::{
    net::{Ipv4Addr, SocketAddr, TcpListener, TcpStream},
    sync::OnceLock,
};

/// An address of this machine that refuses every connection at once: the port
/// from which a connection that stays open for as long as the process lives was
/// made. It is taken, so nobody else gets it, and a connection to it belongs to no
/// socket, which every system answers with a reset (RFC 9293, 3.10.7.1).
///
/// Others do not do: one that is bound and does not listen is refused by Linux,
/// while macOS answers nothing; one that was bound and closed again may be somebody's
/// by now; and Windows answers nothing at its low ones to a program under WSL.
pub fn nobody_listens() -> SocketAddr {
    static TAKEN: OnceLock<(TcpStream, TcpStream, SocketAddr)> = OnceLock::new();
    let (.., address) = TAKEN.get_or_init(|| {
        let listener = TcpListener::bind((Ipv4Addr::LOCALHOST, 0)).expect("testkit: a free port");
        let made = TcpStream::connect(listener.local_addr().expect("testkit: the port it got"))
            .expect("testkit: a connection to itself");
        let (accepted, address) = listener.accept().expect("testkit: the connection to itself");
        (made, accepted, address)
    });
    *address
}

#[cfg(test)]
mod tests {
    use std::{io::ErrorKind, time::Duration};

    use super::*;

    #[tokio::test]
    async fn a_connection_is_refused_and_does_not_wait() {
        for _ in 0..2 {
            let connected =
                tokio::time::timeout(Duration::from_secs(5), tokio::net::TcpStream::connect(nobody_listens()));
            let refused = connected.await.expect("an answer at once").expect_err("nobody listens");
            assert_eq!(refused.kind(), ErrorKind::ConnectionRefused);
        }
    }
}
