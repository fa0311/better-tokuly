# Tokuly Studio

The desktop app for streamers: go live from OBS and run the stream from here — the stream key,
the chat with its moderation, the numbers and the OBS widgets (overlays) with their live preview.
Tauri 2 (the system's webview) · React 19 · Vite 8 · Tailwind 4 · TanStack Query · Connect RPC.

```sh
pnpm install
pnpm --filter @tokuly/api run generate                 # TypeScript API from proto/
pnpm --filter @tokuly/studio tauri dev                 # the app, against VITE_TOKULY_URL
pnpm --filter @tokuly/studio tauri build --no-bundle   # a release binary (drop --no-bundle for installers)
pnpm --filter @tokuly/studio e2e                       # the front end in Chrome against a running stack
```

Linux needs the webview's development packages: `libwebkit2gtk-4.1-dev`, `libsoup-3.0-dev`,
`librsvg2-dev`, `libayatana-appindicator3-dev` and the GTK, D-Bus and xdo headers listed in the
`studio-shell` job of `.github/workflows/ci.yml`.

The e2e tests take `VITE_TOKULY_URL` to be the server's public URL (its `TOKULY_PUBLIC_URL`):
the studio previews only widget pages of its own server, and the server links them on its public
URL. Run them against a production build of the web app, since the preview loads its widget page.
How the tests fit with the rest: [`docs/develop/testing.md`](../../docs/develop/testing.md#web).

**The server.** The person chooses it on first launch (`src/features/server/`), as in Misskey and
Mastodon clients, and can change it from the sign-in screen: one origin for the API under `/api`,
the realtime endpoints and the web app. It is checked to be a Tokuly server before it is kept, and
each server keeps its own sign-in. A release takes `https` only; its content security policy lets
it connect to any server over TLS. `VITE_TOKULY_URL` (read at build time) is only the address
offered; a development build talks to it, or to the web dev server at `http://localhost:3000`,
without asking. A production server lists the studio's origins (`tauri://localhost`,
`http://tauri.localhost`) in `TOKULY_CORS_ORIGINS` and `TOKULY_RT_ALLOWED_ORIGINS`
([`docs/operate/configuration.md`](../../docs/operate/configuration.md)); development servers allow
them already.

**The macOS bundle** is signed ad hoc (`signingIdentity` `-` in `tauri.conf.json`): no Apple account is
needed, and the bundle is sealed with its entitlements. Without that line Tauri leaves the bundle
unsealed, its signature does not verify and it carries no entitlement for the camera. macOS warns about it (the release notes
say how to open it), and takes each version for another app: after an update it asks for the login
password before the keychain gives the sign-in back. The command line tools are enough to build it;
Xcode is not needed.

## Signing in

Device login (`StartDeviceLogin`): the studio shows a code and opens the person's browser on the
web app's approval page, where they are signed in already (passkey, second factor and all); the
studio polls until the server hands it the tokens in the answer. No password is typed into the
studio and no token travels through a URL.

The refresh token goes to the OS keychain (Keychain, Credential Manager, the Secret Service) through
the shell's own commands (`src-tauri/src/keychain.rs`), one entry per server; the access token lives
in memory. The commands run beside the main thread, since the keychain may wait for the person, and
the store asks for one at a time. When it takes longer than a moment (`KEYCHAIN_MOMENT_MS`), the
window says what the system is asking and why, and signing in again works meanwhile: a sign-in from
before an update is kept for whoever would rather type the password than approve a code. Without a
keychain the person stays signed in until the app closes. Nothing is written to a file or to the
webview's storage, except the mark below.

**The studio starts only with the session it last had.** The keychain can hold another one: the
person signed out while it or the server was out of reach, signed in as somebody else before it answered, or a
renewed token could not be kept. A mark says so, and the next start asks for a sign-in. It is a yes
per server, and nothing about whose the session is. It goes with the webview's storage, and the
choice of the server with it: whoever empties that chooses the server again, and goes on with what
the keychain holds.

- Signing out names the session by its refresh token, so it ends however long ago the access token
  ran out. The entry goes once the server said that it is over; until then it is a session that was
  left, like the others here.
- Leaving an account ends its session, as signing out does. As soon as the keychain gives the old
  token out (in the same run, at the next start at the latest) its session is ended on the server
  (`src/lib/end-session.ts`), and then the entry is deleted.
- If the server does not answer, the entry stays, unused, and is tried again when the next token is
  to be kept and at the next start. Until then a new sign-in is not remembered: there is one entry.
- What the person does not let the keychain give out cannot be ended from here: the entry is deleted
  unread, which macOS does without asking (`keychain.rs`). The session is in that account's list of
  sessions, where its owner can end it, and it runs out by itself (`session_days` after its last
  use). The same goes for a token that was renewed more than once since it was kept: signing out
  knows a session by its last two.

## The chat's own window

The chat can have a window of its own, which the shell keeps on top. It is not a second app: the main
window opens it empty and draws into it (`src/lib/second-window.ts`), so there is one session, one
realtime connection and one reader of the keychain. It goes when the main window goes.

## Layout

```
src/features/app-update/  the screen for a studio and a server of different versions
src/features/server/      choosing the server
src/features/session/     device login, the sign-in screen
src/features/streams/     the channel's streams, creating and editing one, the stream key and ingest, publishing, raids, how the streams went
src/features/chat/        the chat of a stream, its settings, the stamp picker, and the realtime room it lives in, its own window
src/features/moderation/  restrictions and the moderation view
src/features/audience/    viewers and gifts
src/features/polls/       a stream's polls
src/features/clips/       cutting clips from a stream or its archive, the channel's clips
src/features/notices/     the system's notifications while the window is behind others, and their switch
src/features/overlays/    the OBS widgets: their URLs, options, test alerts, the widget's own page as preview
src/components/           what the views share: buttons, dialogs, form fields
src/lib/                  the signed-in account, api, realtime, i18n, the desktop (keychain, browser, clipboard), theme
src/i18n/{ja,en}/         the studio's own strings; streaming words come from @tokuly/i18n `live`
src-tauri/                the shell: windows, keychain commands, notifications, capabilities
```

Logic shared with the web and phone apps comes from `@tokuly/core` (live keys, the chat cache and
its pushes, who may moderate a line, the widgets' kinds and defaults); the UI is the studio's own.
What a screen shows follows the client contract in
[`docs/domains/realtime.md`](../../docs/domains/realtime.md#client-contract): a stream's topic is
read again on every `onSubscribed`, the user's own events on every `Welcome`.
