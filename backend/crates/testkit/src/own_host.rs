//! Ports for a server that a test starts as a program of its own.
use std::net::{IpAddr, Ipv4Addr, TcpListener, UdpSocket};

/// A loopback address that belongs to one test, and ports of it.
///
/// A test that listens itself binds port 0 and keeps what it got. A program has to be
/// told its ports, so they are let go before it takes them, and on 127.0.0.1 any
/// connection made on the machine in between may get one. On an address nobody else
/// uses nobody does. Linux routes all of 127.0.0.0/8 to `lo`; elsewhere only 127.0.0.1
/// is there, and that risk stays.
pub struct OwnHost(Ipv4Addr);

impl OwnHost {
    #[allow(clippy::new_without_default)] // each is another one
    pub fn new() -> Self {
        if !cfg!(target_os = "linux") {
            return Self(Ipv4Addr::LOCALHOST);
        }
        let [a, b, c, ..] = uuid::Uuid::new_v4().into_bytes();
        // Not 127.0 and 127.1, where servers of the machine and of other tests are.
        Self(Ipv4Addr::new(127, 2 + a % 250, b, c))
    }

    pub fn ip(&self) -> IpAddr {
        self.0.into()
    }

    /// `N` different TCP ports nobody listens on.
    pub fn tcp_ports<const N: usize>(&self) -> [u16; N] {
        let held: [_; N] = std::array::from_fn(|_| TcpListener::bind((self.0, 0)).expect("testkit: a free port"));
        held.map(|socket| socket.local_addr().expect("testkit: the port it got").port())
    }

    /// The same for UDP.
    pub fn udp_ports<const N: usize>(&self) -> [u16; N] {
        let held: [_; N] = std::array::from_fn(|_| UdpSocket::bind((self.0, 0)).expect("testkit: a free port"));
        held.map(|socket| socket.local_addr().expect("testkit: the port it got").port())
    }
}
