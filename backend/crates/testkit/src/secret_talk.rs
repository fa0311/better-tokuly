//! Messages of secret talks as a client sends them, without the cryptography
//! that no server looks into.
use hmac::{Hmac, KeyInit as _, Mac as _};
use sha2::Sha256;

/// An `MLSMessage` (RFC 9420, section 6) with a `PrivateMessage` that nobody can decrypt and that has
/// `aad` as its authenticated data (up to 63 bytes).
pub fn private_message(aad: &[u8]) -> Vec<u8> {
    let length = u8::try_from(aad.len()).ok().filter(|length| *length < 64).expect("a length of one byte");
    let mut message = vec![0, 1, 0, 2];
    // The group's ID, the epoch, application data.
    message.extend([1, 7, 0, 0, 0, 0, 0, 0, 0, 1, 1, length]);
    message.extend(aad);
    // The sender and the content, encrypted.
    message.extend([2, 8, 8, 3, 9, 9, 9]);
    message
}

/// The authenticated data that commits to `said` under `salt`.
pub fn commitment(said: &str, salt: &[u8]) -> Vec<u8> {
    let mut mac = Hmac::<Sha256>::new_from_slice(salt).expect("any length");
    mac.update(said.as_bytes());
    [&[35, 0x80, 0x20, 32][..], &mac.finalize().into_bytes()].concat()
}

/// A message that says `said`.
pub fn saying(said: &str, salt: &[u8]) -> Vec<u8> {
    private_message(&commitment(said, salt))
}
