//! The version of the API (`proto/VERSION`) and which clients a server of it
//! serves.
//!
//! One version for the whole API, `MAJOR.MINOR` with the meaning semantic
//! versioning gives the two: `docs/develop/proto.md`. A crate of its own, so
//! that raising it rebuilds what asks for it and not every domain.
use std::{fmt, str::FromStr};

/// The version this server speaks.
pub const API_VERSION: ApiVersion = match ApiVersion::read(include_str!("../../../../proto/VERSION").trim_ascii_end()) {
    Some(version) => version,
    None => panic!("proto/VERSION is not MAJOR.MINOR"),
};

/// The header in which a client says the version it was built for, and every
/// answer the server's. Lower case, as HTTP/2 has them.
pub const HEADER: &str = "tokuly-api-version";

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct ApiVersion {
    pub major: u32,
    pub minor: u32,
}

/// Why a client is not served: which of the two sides has to be updated.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Mismatch {
    /// It was built for a MAJOR before the server's.
    ClientOutdated,
    /// It was built for calls the server does not have.
    ServerOutdated,
}

impl Mismatch {
    /// The reason a refusal carries.
    pub const fn reason(self) -> &'static str {
        match self {
            Self::ClientOutdated => "CLIENT_OUTDATED",
            Self::ServerOutdated => "SERVER_OUTDATED",
        }
    }
}

impl ApiVersion {
    pub const fn new(major: u32, minor: u32) -> Self {
        Self { major, minor }
    }

    /// Whether a server of this version serves a client of version `client`:
    /// one of its own MAJOR that knows no more than the server does.
    pub fn serves(self, client: Self) -> Result<(), Mismatch> {
        if client.major < self.major {
            Err(Mismatch::ClientOutdated)
        } else if client > self {
            Err(Mismatch::ServerOutdated)
        } else {
            Ok(())
        }
    }

    /// [`Self::serves`] for the version as a client sends it. Who says none
    /// (another server, a crawler, somebody's script) is no client this rule
    /// is about, unless it says that it is `our_web`: then it is a page from
    /// before pages named one. A version that cannot be read is none known
    /// here, which only an update of the client mends.
    pub fn serves_sent(self, client: Option<&str>, our_web: bool) -> Result<(), Mismatch> {
        match client {
            None | Some("") if our_web => Err(Mismatch::ClientOutdated),
            None | Some("") => Ok(()),
            Some(sent) => self.serves(sent.parse().map_err(|Unreadable| Mismatch::ClientOutdated)?),
        }
    }

    const fn read(text: &str) -> Option<Self> {
        let bytes = text.as_bytes();
        let mut dot = 0;
        while dot < bytes.len() && bytes[dot] != b'.' {
            dot += 1;
        }
        if dot == bytes.len() {
            return None;
        }
        let (major, rest) = bytes.split_at(dot);
        let (_, minor) = rest.split_at(1);
        match (number(major), number(minor)) {
            (Some(major), Some(minor)) => Some(Self { major, minor }),
            _ => None,
        }
    }
}

/// A decimal number, without the sign `from_str_radix` would take.
const fn number(digits: &[u8]) -> Option<u32> {
    if digits.is_empty() || digits[0] == b'+' {
        return None;
    }
    let Ok(text) = str::from_utf8(digits) else { return None };
    match u32::from_str_radix(text, 10) {
        Ok(number) => Some(number),
        Err(_) => None,
    }
}

/// Not a version.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Unreadable;

impl FromStr for ApiVersion {
    type Err = Unreadable;

    fn from_str(text: &str) -> Result<Self, Unreadable> {
        Self::read(text).ok_or(Unreadable)
    }
}

impl fmt::Display for ApiVersion {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}.{}", self.major, self.minor)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const SERVER: ApiVersion = ApiVersion::new(3, 4);

    #[test]
    fn a_server_serves_its_major_up_to_its_own_minor() {
        for (client, answer) in [
            ("3.4", Ok(())),
            ("3.0", Ok(())),
            ("2.9", Err(Mismatch::ClientOutdated)),
            ("2.4", Err(Mismatch::ClientOutdated)),
            ("3.5", Err(Mismatch::ServerOutdated)),
            ("4.0", Err(Mismatch::ServerOutdated)),
            // Numbers, not text.
            ("3.10", Err(Mismatch::ServerOutdated)),
            ("10.0", Err(Mismatch::ServerOutdated)),
        ] {
            assert_eq!(SERVER.serves_sent(Some(client), false), answer, "{client}");
        }
    }

    #[test]
    fn who_names_no_version_is_served_and_what_cannot_be_read_is_not() {
        for none in [None, Some("")] {
            assert_eq!(SERVER.serves_sent(none, false), Ok(()));
            assert_eq!(SERVER.serves_sent(none, true), Err(Mismatch::ClientOutdated));
        }
        for client in ["3", "3.", ".4", "3.4.1", "v3.4", "+3.4", "3.-4", " 3.4", "3.99999999999"] {
            assert_eq!(SERVER.serves_sent(Some(client), false), Err(Mismatch::ClientOutdated), "{client}");
        }
    }

    #[test]
    fn a_version_reads_as_it_is_written() {
        assert_eq!(API_VERSION.to_string().parse(), Ok(API_VERSION));
    }
}
