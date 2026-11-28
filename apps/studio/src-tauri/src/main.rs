//! Tokuly Studio: the web front end in `../src`, in a window of the system's
//! webview. The shell adds what a page cannot do on its own: opening the
//! browser (to approve the sign-in) and keeping the refresh token in the OS
//! keychain.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod keychain;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            keychain::read_refresh_token,
            keychain::keep_refresh_token,
            keychain::forget_refresh_token
        ])
        .run(tauri::generate_context!())
        .expect("Tokuly Studio could not start");
}
