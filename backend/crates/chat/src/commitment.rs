//! What a message of a secret talk commits to, and whether an opening of it
//! that came with a report is what was sent (docs/domains/chat.md#secret-talk).
//!
//! Beside the ciphertext of an MLS message (RFC 9420) stands its authenticated
//! data, in the clear, which nobody can change without the message becoming
//! unreadable. Tokuly's clients put a commitment there: HMAC-SHA256, under a
//! random salt that only the talk's devices have, of what the message says. It
//! tells this server nothing. A report that brings the words and the salt can
//! be compared with it, and a sender cannot make two openings of one message.
use base64::{Engine as _, alphabet, engine};
use hmac::{Hmac, KeyInit as _, Mac as _};
use openmls::framing::{ContentType, MlsMessageBodyIn, MlsMessageIn, SafeAad};
use sha2::{Digest as _, Sha256};
use sqlx::PgConnection;
use tls_codec::Deserialize as _;
use tokuly_core::{
    prelude::*,
    subject::{Opened, OpenedFile, Opening, SealedCheck, SealedFile},
};

use crate::model::msg;

/// Whose item of the Safe AAD (draft-ietf-mls-extensions-10, section 4.9) the commitment is. From the
/// range for private use: MIMI's franking (0x0020, draft-ietf-mimi-protocol) commits to all of the
/// encrypted content, this to what is said without the keys of its files, and whoever knows the
/// former would find every message of ours forged.
const COMPONENT: u16 = 0x8020;

type Commitment = [u8; 32];

const SALT_BYTES: usize = 16;

/// Padded or not, and with whatever in the bits that are left over: as the clients read it.
const BASE64: engine::GeneralPurpose = engine::GeneralPurpose::new(
    &alphabet::STANDARD,
    engine::GeneralPurposeConfig::new()
        .with_decode_allow_trailing_bits(true)
        .with_decode_padding_mode(engine::DecodePaddingMode::Indifferent),
);

/// What an MLS message commits to; `None` when it is no application message or does not say.
/// Anybody may send anything here: `tls_codec`'s other trait, `DeserializeBytes`, stops a debug
/// build at a length that is too long, where this one returns an error in every build.
pub(crate) fn of(ciphertext: &[u8]) -> Option<Commitment> {
    let MlsMessageBodyIn::PrivateMessage(message) = MlsMessageIn::tls_deserialize_exact(ciphertext).ok()?.extract()
    else {
        return None;
    };
    if message.content_type() != ContentType::Application {
        return None;
    }
    let data = SafeAad::tls_deserialize_exact(message.aad()).ok()?;
    match data.items() {
        [item] if item.component_id() == COMPONENT => item.data().try_into().ok(),
        _ => None,
    }
}

/// Whether `said` under `salt` is what was committed to. Compared in constant time.
fn opens(commitment: &Commitment, said: &str, salt: &[u8]) -> bool {
    if salt.len() != SALT_BYTES {
        return false;
    }
    let mut mac = Hmac::<Sha256>::new_from_slice(salt).expect("HMAC accepts any key length");
    mac.update(said.as_bytes());
    mac.verify_slice(commitment).is_ok()
}

/// A row of the reported message, or of one that is said to be an edit of it.
#[derive(sqlx::FromRow)]
struct Row {
    id: Uuid,
    conversation_id: Uuid,
    sender_id: Option<Uuid>,
    kind: i16,
    mls_ciphertext: Option<Vec<u8>>,
}

/// `SubjectResolver::check_openings` for the message `id`.
pub(crate) async fn check(conn: &mut PgConnection, id: Uuid, openings: Vec<Opening>) -> AppResult<Vec<Opened>> {
    let ids: Vec<Uuid> = openings.iter().map(|opening| opening.message_id).chain([id]).collect();
    let rows: Vec<Row> = sqlx::query_as(
        "SELECT id, conversation_id, sender_id, kind, mls_ciphertext FROM chat_messages WHERE id = ANY($1)",
    )
    .bind(&ids)
    .fetch_all(&mut *conn)
    .await?;
    let attached: Vec<Uuid> = sqlx::query_scalar("SELECT asset_id FROM chat_message_assets WHERE message_id = $1")
        .bind(id)
        .fetch_all(conn)
        .await?;
    let row_of = |id: Uuid| rows.iter().find(|row| row.id == id);
    let reported = row_of(id);
    Ok(openings.into_iter().map(|opening| compare(opening, id, reported, &row_of, &attached)).collect())
}

fn compare<'a>(
    opening: Opening,
    id: Uuid,
    reported: Option<&Row>,
    row_of: &impl Fn(Uuid) -> Option<&'a Row>,
    attached: &[Uuid],
) -> Opened {
    let edit = opening.message_id != id;
    // Only who sent a message edits it, and in the same talk.
    let related = |row: &Row| {
        reported.is_some_and(|it| {
            it.sender_id.is_some() && (it.conversation_id, it.sender_id) == (row.conversation_id, row.sender_id)
        })
    };
    let row = row_of(opening.message_id).filter(|row| row.kind == msg::ENCRYPTED && (!edit || related(row)));
    let check = match row {
        None => SealedCheck::DoesNotMatch,
        // From before messages committed to anything, or unsent as it was being reported.
        Some(row) => match row.mls_ciphertext.as_deref().and_then(of) {
            None => SealedCheck::NotChecked,
            Some(commitment) if opens(&commitment, &opening.said, &opening.salt) => SealedCheck::Checked,
            Some(_) => SealedCheck::DoesNotMatch,
        },
    };
    let said: Option<serde_json::Value> = serde_json::from_str(&opening.said).ok();
    let check =
        if edit && !said.as_ref().is_some_and(|said| edits(said, id)) { SealedCheck::DoesNotMatch } else { check };
    if edit || check != SealedCheck::Checked {
        return Opened { edit, ..Opened::of(opening, check) };
    }
    let files = opening.files.into_iter().map(|(asset_id, key)| {
        let sealed = attached.contains(&asset_id).then_some(said.as_ref()).flatten();
        OpenedFile { asset_id, sealed: sealed.and_then(|said| file(said, asset_id, key)) }
    });
    Opened { files: files.collect(), message_id: opening.message_id, said: opening.said, check, edit }
}

/// Whether `said` is an edit of the message `id`.
fn edits(said: &serde_json::Value, id: Uuid) -> bool {
    said["t"] == "edit" && said["target"].as_str().and_then(|target| target.parse().ok()) == Some(id)
}

/// The file `asset_id` as `said`, which is what was sent, names it, if `key` is the one that was sent.
fn file(said: &serde_json::Value, asset_id: Uuid, key: Vec<u8>) -> Option<SealedFile> {
    let items = said["items"].as_array()?;
    let part = items
        .iter()
        .flat_map(|item| [&item["file"], &item["preview"]])
        .find(|part| part["url"].as_str().and_then(|url| url.parse().ok()) == Some(asset_id))?;
    let key_hash = BASE64.decode(part["keyHash"].as_str()?).ok()?;
    if part["contentEncoding"] != "aes128gcm" || Sha256::digest(&key)[..] != key_hash[..] {
        return None;
    }
    Some(SealedFile {
        key,
        content_hash: BASE64.decode(part["contentHash"].as_str()?).ok()?.try_into().ok()?,
        size: part["size"].as_i64().filter(|size| *size > 0)?,
        file_name: part["filename"].as_str().unwrap_or_default().to_owned(),
    })
}

pub(crate) fn required() -> AppError {
    AppError::invalid("COMMITMENT_REQUIRED", "the message does not commit to what it says; update the app")
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A message as `packages/secret-talk` sends it, made by ts-mls.
    const SENT: &str = "AAEAAhArxxJjDoHHYbWU//UQo09tAAAAAAAAAAEBJCOAICCzh/Mil2lKPBOmeAQBdsphuFL+HUFE4/H8aTvdia64WBznQWDx+MqDq1Kw91KnzhTzgFJlfZ2YY892c636QRBCSW67ysRbFBRpQ8bSERNVp1rCw2ZUirxt6A6Tam5Ev6zuq9rpZoToQYc1vxwkZjM5lhv7B4TP0qTXN6fyYLi5Z10PW1EZj9bzopjvuIGfEuGJCv5Ry37Oy+uY1HX47XnnaiQn/V/tyYi4IrV8Dx8h1TtRlcRMj4to5yN2j82N/RTiMdleZws6OiEqCNU4jXwLQE3n+3MSkqs6LPInHeaPaUiubaW1iGEWLs7VWYxOdexpxGRcTZHsdHJVjFSg2gXhogQ+sb1N5lFZ1/5sKvlvQS49xsf16ivNZ07ZpKnhbFk2G5LRhvnMgw7/jcNQT30FCs+2FWxQ89VPx7Q4AzDpuXJpyueaMnVL8FnB9VMKsQ==";
    const SAID: &str = r#"{"t":"text","text":"やあ 👋"}"#;
    const SALT: &str = "nODqc3N5e8PRekptyxF6aA==";

    #[test]
    fn what_a_client_sends_opens_with_what_its_receivers_hand_in() {
        let commitment = of(&BASE64.decode(SENT).unwrap()).expect("a commitment");
        let salt = BASE64.decode(SALT).unwrap();
        assert!(opens(&commitment, SAID, &salt));
        assert!(!opens(&commitment, &SAID.replace("やあ", "いや"), &salt), "other words");
        assert!(!opens(&commitment, &format!("{SAID} "), &salt), "the same, written another way");
        assert!(!opens(&commitment, SAID, &[7; 16]), "another salt");
        // HMAC fills a short key with zeros: the salt has one length, or there would be two that open.
        assert!(!opens(&commitment, SAID, &[&salt[..], &[0]].concat()));
        assert!(!opens(&commitment, SAID, &[]));
        assert_eq!(of(b""), None);
    }

    #[test]
    fn no_bytes_stop_the_server() {
        let sent = BASE64.decode(SENT).unwrap();
        for at in 0..sent.len() {
            assert_eq!(of(&sent[..at]), None, "cut at {at}");
            for byte in [0, 1, 0x3f, 0x40, 0x7f, 0x80, 0xbf, 0xff] {
                let mut changed = sent.clone();
                changed[at] = byte;
                of(&changed);
                of(&[&changed[..=at], &[0xff; 8]].concat());
            }
        }
    }
}
