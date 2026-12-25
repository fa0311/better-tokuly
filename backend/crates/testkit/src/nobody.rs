//! An address where nobody listens.
use std::{net::SocketAddr, sync::OnceLock};

/// An address of this machine that refuses every connection at once. A port
/// picked by hand does not: Windows answers nothing at its low ones to a
/// program under WSL, which then waits until its own limit, and a port that
/// was free a moment ago may be somebody's by now. This one is taken for as
/// long as the process lives, by a socket that does not listen.
pub fn nobody_listens() -> SocketAddr {
    static TAKEN: OnceLock<(tokio::net::TcpSocket, SocketAddr)> = OnceLock::new();
    let (_, address) = TAKEN.get_or_init(|| {
        let socket = tokio::net::TcpSocket::new_v4().expect("testkit: a socket");
        socket.bind(SocketAddr::from(([127, 0, 0, 1], 0))).expect("testkit: a free port");
        let address = socket.local_addr().expect("testkit: the port it got");
        (socket, address)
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
