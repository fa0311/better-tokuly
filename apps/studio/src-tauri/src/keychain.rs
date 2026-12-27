//! The session's refresh token in the OS keychain, one entry per server the
//! studio signs in to. Only this token is kept, and only here: never in a
//! file, never in the webview's storage. The access token lives in memory.

/// The keychain service every entry of the studio is filed under.
const SERVICE: &str = "jp.tokuly.studio";

/// The entry for `server` (the origin the person chose), so that each server
/// keeps its own session and switching back finds it.
fn entry(server: &str) -> Result<keyring::Entry, String> {
    if !(server.starts_with("https://") || server.starts_with("http://")) || server.len() > 200 {
        return Err("not a server origin".to_owned());
    }
    keyring::Entry::new(SERVICE, server).map_err(|error| error.to_string())
}

/// The refresh token kept for `server`, if any.
#[tauri::command(async)]
pub fn read_refresh_token(server: String) -> Result<Option<String>, String> {
    match entry(&server)?.get_password() {
        Ok(token) => Ok(Some(token)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(error) => Err(error.to_string()),
    }
}

/// Keeps `token` for `server`, replacing the one before (refresh tokens rotate).
#[tauri::command(async)]
pub fn keep_refresh_token(server: String, token: String) -> Result<(), String> {
    entry(&server)?.set_password(&token).map_err(|error| error.to_string())
}

/// Forgets the token of `server` (signed out, or the server ended the session).
#[tauri::command(async)]
pub fn forget_refresh_token(server: String) -> Result<(), String> {
    match delete(&entry(&server)?, &server) {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(error) => Err(error.to_string()),
    }
}

#[cfg(not(target_os = "macos"))]
fn delete(entry: &keyring::Entry, _server: &str) -> keyring::Result<()> {
    entry.delete_credential()
}

/// Deletes the entry without reading it. `keyring` reads the token first, for which macOS asks the
/// person when another version of the app wrote it (again, when they have just said no), and does
/// not tell when the delete itself failed. A delete alone asks nothing.
#[cfg(target_os = "macos")]
fn delete(_entry: &keyring::Entry, server: &str) -> keyring::Result<()> {
    security_framework::passwords::delete_generic_password(SERVICE, server).map_err(keyring::macos::decode_error)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn refuses_anything_but_an_origin() {
        assert!(read_refresh_token("file:///etc/passwd".to_owned()).is_err());
        assert!(read_refresh_token(format!("https://{}", "a".repeat(300))).is_err());
    }

    /// Needs a Secret Service (a desktop session); `cargo test -- --ignored`.
    #[test]
    #[ignore]
    fn keeps_rotates_and_forgets_a_token() {
        let _serial = crate::SERIAL.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let server = "http://keychain-test.invalid".to_owned();
        keep_refresh_token(server.clone(), "first".to_owned()).unwrap();
        keep_refresh_token(server.clone(), "rotated".to_owned()).unwrap();
        assert_eq!(read_refresh_token(server.clone()).unwrap().as_deref(), Some("rotated"));
        forget_refresh_token(server.clone()).unwrap();
        forget_refresh_token(server.clone()).unwrap();
        assert_eq!(read_refresh_token(server).unwrap(), None);
    }

    /// What an update leaves: an entry macOS gives to this build only when the person says so. It is
    /// deleted without asking them, and then the entry is this build's own. Nothing can appear on
    /// the screen: what would ask fails instead.
    #[cfg(target_os = "macos")]
    #[test]
    #[ignore]
    fn forgets_the_entry_of_another_build_without_asking() {
        use security_framework::os::macos::keychain::SecKeychain;
        let _serial = crate::SERIAL.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let _silent = SecKeychain::disable_user_interaction().unwrap();
        let server = "http://keychain-other-build.invalid".to_owned();
        let security = |command: &str, more: &[&str]| {
            let mut security = std::process::Command::new("/usr/bin/security");
            security.args([command, "-s", SERVICE, "-a", &server]).args(more).output().unwrap().status.success()
        };
        assert!(security("add-generic-password", &["-w", "of-another-build", "-T", ""]));
        let read = read_refresh_token(server.clone());
        let forgotten = forget_refresh_token(server.clone());
        let kept = keep_refresh_token(server.clone(), "of-this-build".to_owned());
        let own = read_refresh_token(server.clone());
        let last = forget_refresh_token(server.clone());
        // Whatever failed, nothing of the test stays in the keychain.
        assert!(!security("delete-generic-password", &[]), "the entry was still there");
        assert!(read.is_err(), "macOS gave it out without asking");
        assert_eq!((forgotten, kept, last), (Ok(()), Ok(()), Ok(())));
        assert_eq!(own.unwrap().as_deref(), Some("of-this-build"));
    }
}
