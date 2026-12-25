//! Tokuly Studio: the web front end in `../src`, in a window of the system's
//! webview. The shell adds what a page cannot do on its own: opening the
//! browser (to approve the sign-in), keeping the refresh token in the OS
//! keychain, showing the system's notifications, giving the chat a window of
//! its own and telling a hidden page the time.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod clock;
mod keychain;
mod windows;

/// The shell's plugins and commands, on any runtime (the tests use the mock one).
fn shell<R: tauri::Runtime>(builder: tauri::Builder<R>) -> tauri::Builder<R> {
    builder
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .manage(clock::Clocks::default())
        .setup(|app| Ok(windows::open_main(app.handle())?))
        .on_window_event(windows::on_event)
        .invoke_handler(tauri::generate_handler![
            keychain::read_refresh_token,
            keychain::keep_refresh_token,
            keychain::forget_refresh_token,
            clock::start_clock,
            clock::stop_clock
        ])
}

/// `tauri.conf.json`, the capabilities and the front end, built in. Once: on macOS the macro defines a
/// symbol of the program (`Info.plist`), which there can be only one of.
fn context<R: tauri::Runtime>() -> tauri::Context<R> {
    tauri::generate_context!()
}

fn main() {
    shell(tauri::Builder::default()).run(context()).expect("Tokuly Studio could not start");
}

/// Held by every test that starts the app or reaches the system, so that the
/// one that changes `PATH` never runs beside another.
#[cfg(test)]
static SERIAL: std::sync::Mutex<()> = std::sync::Mutex::new(());

#[cfg(test)]
mod tests {
    use super::{SERIAL, context, shell, windows};
    use tauri::Manager as _;
    use tauri::ipc::{CallbackFn, InvokeBody};
    use tauri::test::{INVOKE_KEY, MockRuntime, get_ipc_response, mock_builder};
    use tauri::webview::InvokeRequest;

    /// Calls `cmd` from `window`'s page, through the app's real capabilities.
    fn invoke(
        window: &tauri::WebviewWindow<MockRuntime>,
        cmd: &str,
        args: serde_json::Value,
    ) -> Result<(), serde_json::Value> {
        get_ipc_response(
            window,
            InvokeRequest {
                cmd: cmd.into(),
                callback: CallbackFn(0),
                error: CallbackFn(1),
                url: "tauri://localhost".parse().unwrap(),
                body: InvokeBody::Json(args),
                headers: Default::default(),
                invoke_key: INVOKE_KEY.to_owned(),
            },
        )
        .map(|_| ())
    }

    /// Asks the shell to open `url` in the browser, as `openInBrowser` does.
    #[cfg(target_os = "linux")]
    fn open_url(window: &tauri::WebviewWindow<MockRuntime>, url: &str) -> Result<(), serde_json::Value> {
        invoke(window, "plugin:opener|open_url", serde_json::json!({ "url": url }))
    }

    /// The person chooses the server, so a release may connect to any, and frame its pages (an
    /// OBS widget's preview) and play its recordings, but only over TLS. HLS plays from `blob:`.
    #[test]
    fn the_release_connects_to_servers_over_tls_only() {
        let context: tauri::Context<MockRuntime> = context();
        let csp = context.config().app.security.csp.as_ref().map(ToString::to_string).unwrap();
        let directive = |name: &str| csp.split("; ").find(|directive| directive.starts_with(name)).unwrap().to_owned();
        assert_eq!(directive("connect-src"), "connect-src 'self' ipc: http://ipc.localhost https: wss:");
        assert_eq!(directive("frame-src"), "frame-src https:");
        assert_eq!(directive("media-src"), "media-src 'self' blob: https:");
    }

    #[test]
    fn only_the_main_window_reaches_the_keychain() {
        let _serial = SERIAL.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let app = shell(mock_builder()).build(context()).unwrap();
        windows::open_main(app.handle()).unwrap();
        let main = app.get_webview_window(windows::MAIN).unwrap();
        let other = tauri::WebviewWindowBuilder::new(&app, windows::CHAT, Default::default()).build().unwrap();
        // Not an origin: the command itself refuses, before the keychain is asked.
        let args = serde_json::json!({ "server": "file:///etc/passwd" });
        assert_eq!(invoke(&main, "read_refresh_token", args.clone()), Err("not a server origin".into()));
        for cmd in ["read_refresh_token", "keep_refresh_token", "forget_refresh_token"] {
            let refused = invoke(&other, cmd, args.clone()).unwrap_err();
            assert!(refused.to_string().contains("not allowed"), "{cmd}: {refused}");
        }
    }

    #[test]
    fn only_the_main_window_has_clocks() {
        let _serial = SERIAL.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let app = shell(mock_builder()).build(context()).unwrap();
        windows::open_main(app.handle()).unwrap();
        let main = app.get_webview_window(windows::MAIN).unwrap();
        let other = tauri::WebviewWindowBuilder::new(&app, windows::CHAT, Default::default()).build().unwrap();
        let clock = |seconds: u32| serde_json::json!({ "seconds": seconds, "ticks": "__CHANNEL__:7" });
        assert_eq!(invoke(&main, "start_clock", clock(0)), Err("not an interval".into()));
        assert_eq!(invoke(&main, "start_clock", clock(3600)), Ok(()));
        assert_eq!(invoke(&main, "stop_clock", serde_json::json!({ "id": 7 })), Ok(()));
        for (cmd, args) in [("start_clock", clock(15)), ("stop_clock", serde_json::json!({ "id": 7 }))] {
            assert!(invoke(&other, cmd, args).unwrap_err().to_string().contains("not allowed"), "{cmd}");
        }
    }

    /// The main window may show notifications, and nothing else of what the plugin can do.
    #[test]
    fn only_the_main_window_notifies() {
        let _serial = SERIAL.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let app = shell(mock_builder()).build(context()).unwrap();
        windows::open_main(app.handle()).unwrap();
        let main = app.get_webview_window(windows::MAIN).unwrap();
        let other = tauri::WebviewWindowBuilder::new(&app, windows::CHAT, Default::default()).build().unwrap();
        let ask = |window, cmd: &str| invoke(window, &format!("plugin:notification|{cmd}"), serde_json::json!({}));
        for cmd in ["is_permission_granted", "request_permission"] {
            assert_eq!(ask(&main, cmd), Ok(()), "{cmd}");
        }
        // Allowed, and refused only for having nothing to show.
        assert!(!ask(&main, "notify").unwrap_err().to_string().contains("not allowed"));
        assert!(ask(&main, "register_action_types").unwrap_err().to_string().contains("not allowed"));
        for cmd in ["is_permission_granted", "request_permission", "notify"] {
            assert!(ask(&other, cmd).unwrap_err().to_string().contains("not allowed"), "{cmd}");
        }
    }

    /// Linux: the opener hands URLs to `xdg-open`, which the test stands in for.
    #[cfg(target_os = "linux")]
    #[test]
    fn opens_web_pages_in_the_browser_and_nothing_else() {
        let _serial = SERIAL.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        // A stand-in browser: the only program on the PATH, it notes what it was asked to open.
        let bin = std::env::temp_dir().join(format!("tokuly-studio-opener-{}", std::process::id()));
        std::fs::create_dir_all(&bin).unwrap();
        let opened = bin.join("opened");
        let browser = bin.join("xdg-open");
        std::fs::write(&browser, "#!/bin/sh\necho \"$1\" >> \"${0%/*}/opened\"\n").unwrap();
        std::fs::set_permissions(&browser, std::os::unix::fs::PermissionsExt::from_mode(0o755)).unwrap();
        // SAFETY: no other test runs meanwhile (`SERIAL`), and this one has no other threads yet.
        let path = std::env::var_os("PATH");
        unsafe { std::env::set_var("PATH", &bin) };

        let app = shell(mock_builder()).build(context()).unwrap();
        windows::open_main(app.handle()).unwrap();
        let window = app.get_webview_window(windows::MAIN).unwrap();

        for url in ["https://tokuly.example/device?code=ABCD-2345", "http://localhost:3000/device?code=ABCD-2345"] {
            assert!(open_url(&window, url).is_ok(), "{url} should open");
        }
        for url in ["file:///etc/passwd", "javascript:alert(1)", "smb://host/share", "http://192.0.2.1/"] {
            assert!(open_url(&window, url).is_err(), "{url} must not open");
        }
        // The browser runs detached: give it a moment to write down what it opened.
        for _ in 0..50 {
            if std::fs::read_to_string(&opened).is_ok_and(|text| text.lines().count() == 2) {
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(100));
        }
        let text = std::fs::read_to_string(&opened).unwrap_or_default();
        let _ = std::fs::remove_dir_all(&bin);
        // SAFETY: as above; the browser stand-ins have finished.
        unsafe { std::env::set_var("PATH", path.unwrap_or_default()) };
        assert_eq!(
            text.lines().collect::<Vec<_>>(),
            ["https://tokuly.example/device?code=ABCD-2345", "http://localhost:3000/device?code=ABCD-2345"]
        );
    }
}
