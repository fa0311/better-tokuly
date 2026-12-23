//! The weights of the models this crate runs: not in the repository, but
//! fetched once from a pinned URL, checked against a pinned SHA-256 and kept
//! in a directory of the operator's.
use std::{
    io::Write as _,
    path::{Path, PathBuf},
};

use sha2::{Digest as _, Sha256};

/// A model's weights: where they come from and what they must hash to.
pub(crate) struct Weights {
    pub file: &'static str,
    pub url: &'static str,
    pub sha256: &'static str,
}

impl Weights {
    /// The file in `dir`, fetched and checked the first time.
    pub async fn fetch(&self, dir: &Path) -> anyhow::Result<PathBuf> {
        let path = dir.join(self.file);
        if tokio::fs::try_exists(&path).await? {
            return Ok(path);
        }
        tokio::fs::create_dir_all(dir).await?;
        tracing::info!(url = self.url, "fetching a model");
        let partial = dir.join(format!("{}.part", self.file));
        let mut response = reqwest::get(self.url).await?.error_for_status()?;
        // A volume Docker created before the image had this directory is root's: chown it to our uid.
        let mut file = std::fs::File::create(&partial)
            .map_err(|e| anyhow::anyhow!("{} must be writable by this user: {e}", dir.display()))?;
        let mut hash = Sha256::new();
        while let Some(chunk) = response.chunk().await? {
            hash.update(&chunk);
            file.write_all(&chunk)?;
        }
        file.sync_all()?;
        let digest = hex::encode(hash.finalize());
        if digest != self.sha256 {
            let _ = tokio::fs::remove_file(&partial).await;
            anyhow::bail!("{} hashed to {digest}, not the pinned {}", self.url, self.sha256);
        }
        tokio::fs::rename(&partial, &path).await?;
        Ok(path)
    }
}
