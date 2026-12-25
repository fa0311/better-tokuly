//! The Studio's windows: the main one, and the chat's beside a game or OBS.
//!
//! The chat's window has no page of its own. The main page opens it empty (`window.open`) and draws
//! into it, so one page holds the session and the keychain has one reader; the shell gives the new
//! window its frame, keeps it on top, and refuses every other window a page asks for
//! (`../src/lib/second-window.ts` is the page's side).

use tauri::webview::{NewWindowFeatures, NewWindowResponse, PageLoadEvent};
use tauri::{AppHandle, Emitter as _, Manager as _, Runtime, Url, WebviewUrl, WebviewWindowBuilder, WindowEvent};

use crate::clock::Clocks;

pub const MAIN: &str = "main";
pub const CHAT: &str = "chat";

/// Tells the main page that the chat's window is gone.
const CLOSED: &str = "second-window-closed";

/// Opens the main window as `tauri.conf.json` describes it.
pub fn open_main<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<()> {
    let windows = &app.config().app.windows;
    let config = windows.iter().find(|window| window.label == MAIN).ok_or(tauri::Error::WindowNotFound)?;
    let handle = app.clone();
    WebviewWindowBuilder::from_config(app, config)?
        .on_new_window(move |url, features| open_chat(&handle, &url, features))
        // Another page has nothing in the window the one before it drew into, nor its clocks.
        .on_page_load(|main, load| {
            if load.event() != PageLoadEvent::Started {
                return;
            }
            main.state::<Clocks>().stop_all();
            if let Some(chat) = main.get_webview_window(CHAT) {
                let _ = chat.destroy();
            }
        })
        .build()?;
    Ok(())
}

/// The empty window the main page asked for. Pages with an address go to the browser instead.
fn open_chat<R: Runtime>(app: &AppHandle<R>, url: &Url, features: NewWindowFeatures) -> NewWindowResponse<R> {
    if url.as_str() != "about:blank" || app.get_webview_window(CHAT).is_some() {
        return NewWindowResponse::Deny;
    }
    let window = WebviewWindowBuilder::new(app, CHAT, WebviewUrl::External(url.clone()))
        .window_features(features)
        .title("Tokuly Studio")
        .inner_size(400.0, 640.0)
        .min_inner_size(320.0, 360.0)
        .always_on_top(true)
        .on_document_title_changed(|window, title| {
            let _ = window.set_title(&title);
        })
        .build();
    match window {
        Ok(window) => NewWindowResponse::Create { window },
        Err(error) => {
            eprintln!("the chat's window could not open: {error}");
            NewWindowResponse::Deny
        }
    }
}

pub fn on_event<R: Runtime>(window: &tauri::Window<R>, event: &WindowEvent) {
    if !matches!(event, WindowEvent::Destroyed) {
        return;
    }
    match window.label() {
        // The chat lives in the main page: it cannot outlast it.
        MAIN => window.app_handle().exit(0),
        CHAT => {
            let _ = window.emit_to(MAIN, CLOSED, ());
        }
        _ => {}
    }
}
