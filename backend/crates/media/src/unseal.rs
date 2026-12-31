//! A file of a secret talk that came with a report: the server has its
//! encrypted bytes, and the reporter handed in the key of this one file. It is
//! decrypted into an upload of the report's own, which nobody but the moderators
//! of the case can open (`AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE`).
//!
//! What it must be was committed to when the message was sent
//! (`tokuly_core::subject::SealedFile`). A file that is anything else becomes
//! FAILED with [`NOT_WHAT_WAS_SENT`]. It is only ever decrypted: that it opens
//! the way the talk's devices open it is what makes it the same file, so it is
//! read by the same rules (RFC 8188), whoever encrypted it and with what padding.
use std::{
    fs::File,
    io::{self, BufReader, BufWriter, Read, Write},
    path::Path,
};

use aes_gcm::{Aes128Gcm, KeyInit as _, Nonce, aead::AeadInOut as _};
use hkdf::Hkdf;
use serde::{Deserialize, Serialize};
use sha2::{Digest as _, Sha256};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    keys::Sealed,
    prelude::*,
    storage::Bucket,
    subject::SealedFile,
};
use tokuly_proto::media::{AssetKind, AssetPurpose, AssetStatus};

use crate::{
    Media,
    assets::{AssetRow, STORED_COLUMNS},
    holders, lifecycle,
    process::ProcessError,
    recipe,
    screening::placement,
    store,
};

/// Why a file failed that is not what its message commits to.
pub(crate) const NOT_WHAT_WAS_SENT: &str = "SEALED_MISMATCH";

const LABEL: &str = "media/unseal";

pub struct Unseal;

impl Kind for Unseal {
    type Payload = UnsealJob;
    const KIND: JobKind = JobKind::media("media.unseal");

    fn key(job: &UnsealJob) -> Option<String> {
        Some(job.asset_id.to_string())
    }
}

#[derive(Serialize, Deserialize)]
pub struct UnsealJob {
    /// What the file becomes.
    asset_id: Uuid,
    /// The upload as the talk stored it.
    from: Uuid,
    /// The key goes with the job.
    committed: Sealed<Committed>,
}

/// No `Debug`: the key.
#[derive(Serialize, Deserialize)]
struct Committed {
    key: Vec<u8>,
    content_hash: [u8; 32],
    size: i64,
}

/// Has the upload `from` of a secret talk decrypted for a report of `reporter_id`, which keeps the result
/// as `holder`. Answers the ID of the upload it becomes. On the transaction that files the report.
pub async fn open_for_report(
    core: &Core,
    tx: &mut Transaction<'_, Postgres>,
    from: Uuid,
    file: SealedFile,
    reporter_id: Uuid,
    holder: &str,
) -> AppResult<Uuid> {
    let asset_id = new_id();
    let file_name = recipe::sanitize_file_name(&file.file_name);
    sqlx::query(
        "INSERT INTO media_assets (id, owner_id, purpose, kind, status, content_type, size_bytes, file_name, original_key, attrs)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)",
    )
    .bind(asset_id)
    // Not the sender's: they are told of what becomes of their uploads.
    .bind(reporter_id)
    .bind(AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE as i32)
    .bind(AssetKind::ASSET_KIND_FILE as i32)
    .bind(AssetStatus::ASSET_STATUS_UPLOADING as i32)
    // Looked for in the file; what the sender says of it is no more than that.
    .bind(recipe::OCTET_STREAM)
    .bind(file.size)
    .bind(&file_name)
    .bind(store::original_key(asset_id, &recipe::extension_of(&file_name)))
    .bind(recipe::new_asset_attrs(None, true))
    .execute(&mut **tx)
    .await?;
    // It is withdrawn when it is there: no recipe runs for one that is.
    holders::keep(&mut **tx, asset_id, holder).await?;
    let committed = Committed { key: file.key, content_hash: file.content_hash, size: file.size };
    let job = UnsealJob { asset_id, from, committed: Sealed::new(&core.keys, LABEL, &committed)? };
    jobs::enqueue(tx, Unseal, &job, EnqueueOptions::default()).await?;
    Ok(asset_id)
}

impl Media {
    /// Handles one `media.unseal` job. What was done before is not done again.
    pub(crate) async fn unseal(&self, job: UnsealJob) -> AppResult<()> {
        let Some(mut asset) = self.stored(job.asset_id).await? else { return Ok(()) };
        if asset.has_status(AssetStatus::ASSET_STATUS_UPLOADING) {
            let committed = job.committed.open(&self.core.keys, LABEL)?;
            // Unsent since, it moves, or is about to.
            placement::place_now(&self.core, job.from).await?;
            let Some(sealed) = self.stored(job.from).await? else {
                // The report holds it, so only a takedown can have removed it. That says nothing about anybody.
                lifecycle::fail(&self.core, asset.id, "SEALED_GONE").await?;
                return Ok(());
            };
            if !self.fill(&asset, &sealed, committed).await? {
                tracing::info!(asset_id = %asset.id, "a file that came with a report is not what was sent");
                lifecycle::fail(&self.core, asset.id, NOT_WHAT_WAS_SENT).await?;
                return Ok(());
            }
            self.process_unclaimed(asset.id).await?;
            match self.stored(job.asset_id).await? {
                Some(now) => asset = now,
                None => return Ok(()),
            }
        }
        if asset.has_status(AssetStatus::ASSET_STATUS_PROCESSING) {
            self.process_unclaimed(asset.id).await?;
            // By another run, or not yet: this comes again for the rest.
            return Err(AppError::internal(anyhow::anyhow!("the file is still being processed")));
        }
        let mut tx = self.core.db.begin().await?;
        holders::withdraw_kept(&mut tx, asset.id).await?;
        tx.commit().await?;
        Ok(())
    }

    async fn stored(&self, asset_id: Uuid) -> AppResult<Option<AssetRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {STORED_COLUMNS} FROM media_assets WHERE id = $1 AND deleted_at IS NULL"
        )))
        .bind(asset_id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// Decrypts `sealed` and stores it as the original of `asset`; `false` when it is not what was sent.
    async fn fill(&self, asset: &AssetRow, sealed: &AssetRow, committed: Committed) -> AppResult<bool> {
        let scratch = self.scratch_dir(asset.id).map_err(ProcessError::into_app_error)?;
        let (encrypted, plain) = (scratch.path().join("sealed"), scratch.path().join("plain"));
        let key = placement::place_of(sealed, Bucket::Private, &sealed.original_key).1;
        self.core.storage.download(Bucket::Private, &key, &encrypted).await?;
        let to = plain.clone();
        let opened = tokio::task::spawn_blocking(move || open(&encrypted, &to, &committed)).await;
        match opened.map_err(AppError::internal)? {
            Ok(()) => {}
            Err(Unopened::Broken) => return Ok(false),
            Err(Unopened::Io(error)) => return Err(AppError::internal(anyhow::anyhow!("media scratch i/o: {error}"))),
        }
        let mut prefix = Vec::with_capacity(recipe::SNIFF_BYTES);
        File::open(&plain)
            .and_then(|file| file.take(recipe::SNIFF_BYTES as u64).read_to_end(&mut prefix))
            .map_err(AppError::internal)?;
        let content_type = recipe::sniff(&prefix).content_type;
        self.originals.put_file(&self.core, &asset.original_key, &plain, &content_type).await?;
        let kind = AssetKind::ASSET_KIND_FILE;
        if lifecycle::mark_uploaded(&self.core, asset.id, kind, &content_type, None, true).await?.is_none()
            && self.stored(asset.id).await?.is_none()
        {
            // Let go of meanwhile, and its objects were removed before this one was there.
            self.core.storage.delete(Bucket::Private, &asset.original_key).await?;
        }
        Ok(true)
    }
}

/// Why a file could not be decrypted. Says nothing of what is in it.
#[derive(Debug)]
enum Unopened {
    /// It is not the file, not of this key, or not whole.
    Broken,
    Io(io::Error),
}

impl From<io::Error> for Unopened {
    fn from(error: io::Error) -> Self {
        Self::Io(error)
    }
}

fn open(from: &Path, to: &Path, committed: &Committed) -> Result<(), Unopened> {
    let mut encrypted = Hashed { from: BufReader::new(File::open(from)?), hash: Sha256::new() };
    let mut plain = BufWriter::new(File::create(to)?);
    let limit = u64::try_from(committed.size).map_err(|_| Unopened::Broken)?;
    let size = decrypt(&mut encrypted, &mut plain, &committed.key, limit)?;
    plain.flush()?;
    if size != limit || encrypted.hash.finalize()[..] != committed.content_hash {
        return Err(Unopened::Broken);
    }
    Ok(())
}

/// Hashes what is read through it.
struct Hashed<R> {
    from: R,
    hash: Sha256,
}

impl<R: Read> Read for Hashed<R> {
    fn read(&mut self, into: &mut [u8]) -> io::Result<usize> {
        let read = self.from.read(into)?;
        self.hash.update(&into[..read]);
        Ok(read)
    }
}

const SALT_BYTES: usize = 16;
const TAG_BYTES: usize = 16;
/// The largest record the talk's devices open (`RECORD_BYTES` of `@tokuly/core/chat/sealed`).
const MAX_RECORD: usize = 1024 * 1024;

/// Decrypts the content coding `aes128gcm` (RFC 8188) from `from` to `to`, a record at a time and to the
/// end, and answers how many bytes there were. Stops at more than `limit`.
fn decrypt(from: &mut impl Read, to: &mut impl Write, key: &[u8], limit: u64) -> Result<u64, Unopened> {
    let mut head = [0; SALT_BYTES + 5];
    if fill(from, &mut head)? < head.len() {
        return Err(Unopened::Broken);
    }
    let (salt, rest) = head.split_at(SALT_BYTES);
    let record = u32::from_be_bytes([rest[0], rest[1], rest[2], rest[3]]) as usize;
    if !(TAG_BYTES + 2..=MAX_RECORD).contains(&record) {
        return Err(Unopened::Broken);
    }
    // The name of the key: nothing here needs it.
    let mut name = vec![0; rest[4].into()];
    if fill(from, &mut name)? < name.len() {
        return Err(Unopened::Broken);
    }
    let derived = Hkdf::<Sha256>::new(Some(salt), key);
    let (mut content_key, mut base) = ([0; 16], [0; 12]);
    derived.expand(b"Content-Encoding: aes128gcm\0", &mut content_key).map_err(|_| Unopened::Broken)?;
    derived.expand(b"Content-Encoding: nonce\0", &mut base).map_err(|_| Unopened::Broken)?;
    let cipher = Aes128Gcm::new(&content_key.into());

    let (mut written, mut buffer) = (0, Vec::with_capacity(record));
    for number in 0u64.. {
        buffer.resize(record, 0);
        let read = fill(from, &mut buffer)?;
        buffer.truncate(read);
        let mut nonce = base;
        for (byte, count) in nonce[4..].iter_mut().zip(number.to_be_bytes()) {
            *byte ^= count;
        }
        cipher.decrypt_in_place(&Nonce::from(nonce), b"", &mut buffer).map_err(|_| Unopened::Broken)?;
        // Behind the content a delimiter, which says whether this is the last record, and zeros.
        let end = buffer.iter().rposition(|byte| *byte != 0).ok_or(Unopened::Broken)?;
        written += end as u64;
        if written > limit {
            return Err(Unopened::Broken);
        }
        to.write_all(&buffer[..end])?;
        match buffer[end] {
            1 if read == record => {}
            2 if fill(from, &mut [0])? == 0 => return Ok(written),
            _ => return Err(Unopened::Broken),
        }
    }
    Err(Unopened::Broken)
}

/// Reads until `into` is full or there is no more; how much that was.
fn fill(from: &mut impl Read, into: &mut [u8]) -> io::Result<usize> {
    let mut filled = 0;
    while filled < into.len() {
        match from.read(&mut into[filled..]) {
            Ok(0) => break,
            Ok(read) => filled += read,
            Err(error) if error.kind() == io::ErrorKind::Interrupted => {}
            Err(error) => return Err(error),
        }
    }
    Ok(filled)
}

#[cfg(test)]
mod tests {
    use base64::{Engine as _, engine::general_purpose::URL_SAFE_NO_PAD as B64};

    use super::*;

    fn opened(sealed: &[u8], key: &[u8], limit: u64) -> Option<Vec<u8>> {
        let mut plain = Vec::new();
        decrypt(&mut &sealed[..], &mut plain, key, limit).ok().map(|size| {
            assert_eq!(size, plain.len() as u64);
            plain
        })
    }

    /// RFC 8188, section 3.1: one record.
    const ONE: (&str, &str) =
        ("I1BsxtFttlv3u_Oo94xnmwAAEAAA-NAVub2qFgBEuQKRapoZu-IxkIva3MEB1PD-ly8Thjg", "yqdlZ-tYemfogSmv7Ws5PQ");
    /// Section 3.2: records of 25 bytes, the first with padding, under a key that has a name.
    const PADDED: (&str, &str) = (
        "uNCkWiNYzKTnBN9ji3-qWAAAABkCYTHOG8chz_gnvgOqdGYovxyjuqRyJFjEDyoF1Fvkj6hQPdPHI51OEUKEpgz3SsLWIqS_uA",
        "BO3ZVPxUlnLORbVGMpbT1Q",
    );

    #[test]
    fn the_examples_of_the_rfc_open_and_nothing_near_them() {
        for (sealed, key) in [ONE, PADDED] {
            let (sealed, key) = (B64.decode(sealed).unwrap(), B64.decode(key).unwrap());
            assert_eq!(opened(&sealed, &key, 15).as_deref(), Some(&b"I am the walrus"[..]));
            assert_eq!(opened(&sealed, &key, 14), None, "more than was announced");
            for at in 0..sealed.len() {
                let mut other = sealed.clone();
                other[at] ^= 1;
                let found = opened(&other, &key, 15);
                // The size of the records and the name of the key are not protected, and change nothing where
                // it still opens. (What is stored as a whole is held to its hash.)
                let named = sealed[20] as usize;
                let unprotected = (16..21 + named).contains(&at);
                assert!(found.is_none() || (unprotected && found.unwrap() == b"I am the walrus"), "byte {at}");
                assert_eq!(opened(&sealed[..at], &key, 15), None, "cut at {at}");
            }
            assert_eq!(opened(&[&sealed[..], b"x"].concat(), &key, 15), None, "something after the end");
            assert_eq!(opened(&sealed, &[0; 16], 15), None, "another key");
        }
    }

    /// As `packages/secret-talk` stores it.
    #[test]
    fn a_file_is_what_was_committed_to_or_nothing() {
        let sealed = B64.decode("v4TGX95x3NqHbAxmf9uBWwAQAAAA56Y4XqO41H3dNorW5cjmSvmkNMhburYA7ETsh_ho").unwrap();
        let dir = tempfile::tempdir().unwrap();
        let (from, to) = (dir.path().join("sealed"), dir.path().join("plain"));
        std::fs::write(&from, &sealed).unwrap();
        let committed = |key: &str, size, sealed: &[u8]| Committed {
            key: B64.decode(key).unwrap(),
            content_hash: Sha256::digest(sealed).into(),
            size,
        };
        let key = "bunz7Hp8MNc4YeSlX9sYpQ";
        open(&from, &to, &committed(key, 13, &sealed)).unwrap();
        assert_eq!(std::fs::read(&to).unwrap(), b"what was sent");
        for other in [committed(key, 12, &sealed), committed(key, 14, &sealed), committed(key, 13, b"another file")] {
            assert!(matches!(open(&from, &to, &other), Err(Unopened::Broken)));
        }
    }
}
