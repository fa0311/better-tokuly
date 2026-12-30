import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ConfigContext, ExpoConfig } from "expo/config";
import {
  AndroidConfig,
  type ConfigPlugin,
  withAndroidColorsNight,
  withAndroidManifest,
  withAndroidStyles,
  withAppBuildGradle,
} from "expo/config-plugins";

/** The app's languages (`packages/i18n`): each is a file, and says whether the app is offered in it. */
const locales = join(__dirname, "../../packages/i18n/src/locales");
const languages = readdirSync(locales)
  .filter((file) => JSON.parse(readFileSync(join(locales, file), "utf8")).active)
  .map((file) => file.replace(/\.json$/, ""));

/**
 * The open-source notices the app shows (Settings → licences), written from
 * what this build bundles every time the config is read: by every build,
 * export and dev server (`scripts/licenses.js`).
 */
const { writeLicenses } = require("./scripts/licenses.js") as { writeLicenses(): number };
writeLicenses();

/**
 * The server this build offers (`src/lib/config.ts`): people choose theirs on
 * first launch. A build for a plain-http server (a development or test stack)
 * talks to it without asking, and only such a build may send plain HTTP; a
 * debug build may anyway (its own manifest), for the web dev server.
 */
/**
 * The APK published on GitHub's releases (`EXPO_PUBLIC_SELF_UPDATE=github`, set by `release.yml`):
 * it downloads and installs its own updates (`src/features/app-update/`). Store builds never do.
 */
const selfUpdate = process.env.EXPO_PUBLIC_SELF_UPDATE === "github";
const plainHttpBuild = process.env.EXPO_PUBLIC_TOKULY_URL?.startsWith("http://") ?? false;

/**
 * Links to the server's pages (`https://<server>/chat/<id>`, `/u/<handle>`, `/invite/<code>`)
 * open the app instead of the browser when the build is for an https server: Android App Links
 * and iOS Universal Links. Which pages: the first path segments the app has screens of its own
 * for (`@tokuly/core/links`' `app-paths.json`, kept in step with the app's link targets by a
 * test), each as the page itself and everything under it.
 *
 * The server proves the link on both sides, from its settings (`docs/operate/configuration.md`):
 * `/.well-known/assetlinks.json` names this build's signing key, and
 * `/.well-known/apple-app-site-association` its Apple app ID. The same proof lets a password
 * manager offer the credentials saved for the server's web pages at sign-in (Android's
 * `get_login_creds` relation; iOS's `webcredentials` associated domain). iOS also needs the builder's
 * Apple team (`TOKULY_IOS_TEAM_ID`): without it the build has no associated domain, and the
 * web's 「アプリで開く」 (`tokuly://…`) is the way in.
 */
const appPaths = require("../../packages/core/src/links/app-paths.json") as string[];
// `URL` gives a name in another alphabet as `xn--…`, the one spelling Android and Apple verify.
const linkHost = (() => {
  const server = process.env.EXPO_PUBLIC_TOKULY_URL;
  if (!server?.startsWith("https://")) return null;
  try {
    return new URL(server).host.replace(/\.$/, "");
  } catch {
    return null;
  }
})();

const iosTeamId = process.env.TOKULY_IOS_TEAM_ID?.trim() || null;

/**
 * Push goes through the phones' own services, not Expo's: FCM on Android
 * (the Firebase project's `google-services.json`, given by path in
 * `GOOGLE_SERVICES_JSON`; without it the build has no push and the app says
 * so) and APNs on iOS (`EXPO_PUBLIC_APNS_ENV`: `production` for store builds).
 */
const googleServicesFile = process.env.GOOGLE_SERVICES_JSON;
const apnsMode = process.env.EXPO_PUBLIC_APNS_ENV === "production" ? "production" : "development";

/**
 * A release names its version (`TOKULY_APP_VERSION`, the tag's) and, on
 * Android, a version code that grows with every release (`TOKULY_ANDROID_VERSION_CODE`):
 * a phone installs an update only over a smaller code.
 */
const appVersion = process.env.TOKULY_APP_VERSION ?? "0.1.0";
const versionCode = Number(process.env.TOKULY_ANDROID_VERSION_CODE ?? 1);

/**
 * Bluetooth headsets before Android 12 need the old BLUETOOTH permission;
 * from 12 on, BLUETOOTH_CONNECT (asked from the headset button of a call or a room) replaces it.
 * LiveKit's libraries declare BLUETOOTH for every version, and Expo's build
 * drops a maxSdkVersion that another manifest leaves out: the app's own
 * declaration replaces theirs.
 */
const withLegacyBluetooth: ConfigPlugin = (config) =>
  withAndroidManifest(config, (config) => {
    const name = "android.permission.BLUETOOTH";
    const manifest = AndroidConfig.Manifest.ensureToolsAvailable(config.modResults).manifest;
    // Expo's manifest types know neither attribute; Android's merger reads both.
    const legacy = { "android:name": name, "android:maxSdkVersion": "30", "tools:node": "replace" };
    manifest["uses-permission"] = [
      ...(manifest["uses-permission"] ?? []).filter((entry) => entry.$["android:name"] !== name),
      { $: legacy },
    ];
    return config;
  });

/**
 * SQLCipher's cryptography on Android is OpenSSL, which `expo-sqlite` builds against but leaves to the
 * app to bring. (`react-native-quick-crypto` has the same release linked into itself, out of others'
 * reach.) iOS uses the system's.
 */
const withOpenSsl: ConfigPlugin = (config) =>
  withAppBuildGradle(config, (config) => {
    const line = '    implementation("io.github.ronickg:openssl:3.6.2-3")';
    const { contents } = config.modResults;
    if (!contents.includes(line))
      config.modResults.contents = contents.replace(/^dependencies \{$/m, `$&\n${line}`);
    if (!config.modResults.contents.includes(line))
      throw new Error("no dependencies in build.gradle");
    return config;
  });

/**
 * A foldable's two screens may differ in density, and so may the screens a window is moved between:
 * without `density` Android starts the activity over at such a change, and the page, what was typed
 * and a playing video are lost. Expo's template lists every other change that a fold, a turn or a
 * split screen brings.
 */
const withDensityKept: ConfigPlugin = (config) =>
  withAndroidManifest(config, (config) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(config.modResults).$;
    const kept = new Set((activity["android:configChanges"] ?? "").split("|").filter(Boolean));
    activity["android:configChanges"] = [...kept.add("density")].join("|");
    return config;
  });

/**
 * No grey band behind a text that can be copied. Such a text takes the focus, a window gives its focus
 * to the first that does before it knows that it is touched, and Android marks it for as long as the
 * window is open: the first value of every sheet with facts had it. A theme's text style is the one place
 * that turns the mark off; React Native has no property for it. Fields and buttons have styles of their own.
 */
const withoutFocusMarkOnText: ConfigPlugin = (config) =>
  withAndroidStyles(config, (config) => {
    const { resources } = config.modResults;
    const name = "Tokuly.Text";
    const item = { $: { name: "android:defaultFocusHighlightEnabled" }, _: "false" };
    resources.style = [
      ...(resources.style ?? []).filter((style) => style.$.name !== name),
      { $: { name, parent: "Widget.AppCompat.TextView" }, item: [item] },
    ];
    config.modResults = AndroidConfig.Styles.assignStylesValue(config.modResults, {
      add: true,
      parent: AndroidConfig.Styles.getAppThemeGroup(),
      name: "android:textViewStyle",
      value: `@style/${name}`,
    });
    return config;
  });

/** The two grounds of the app, `bg` of the tokens (`@tokuly/core/tokens`): what is there before anything is drawn. */
const GROUND = { light: "#f4f1ff", dark: "#0d0b14" };

/**
 * The ground of the app's window in the dark too: `backgroundColor` writes one colour for both, and between the
 * splash and the first page a dark phone lit up.
 */
const withDarkWindow: ConfigPlugin = (config) =>
  withAndroidColorsNight(config, (config) => {
    config.modResults = AndroidConfig.Colors.assignColorValue(config.modResults, {
      name: "activityBackground",
      value: GROUND.dark,
    });
    return config;
  });

/** What Android itself says for the app (the widget's picker, the notice of a shared screen), in the language chosen for it or the phone's. */
const { withAndroidWords } = require("./scripts/android-words.js") as {
  withAndroidWords: ConfigPlugin;
};

/**
 * GWP-ASan off. Android 14 turns it on for about one start in a hundred of every app that says
 * nothing about it, and there it can end the app: it notes who frees memory by following frame pointers, and
 * on the separate stack Hermes compiles on it follows them out of mapped memory (x86_64;
 * https://github.com/meta/hermes/issues/2225). Hermes has no release without this yet; once it has,
 * this goes.
 */
const withoutGwpAsan: ConfigPlugin = (config) =>
  withAndroidManifest(config, (config) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(config.modResults);
    // Expo's manifest types do not know the attribute.
    Object.assign(application.$, { "android:gwpAsanMode": "never" });
    return config;
  });

/** What the build needs beyond the plugins' own work. */
const withBuildFixes: ConfigPlugin = (config) =>
  withAndroidWords(
    withDarkWindow(
      withoutFocusMarkOnText(
        withOpenSsl(withoutGwpAsan(withDensityKept(withLegacyBluetooth(config)))),
      ),
    ),
  );

/**
 * The native projects are generated (`expo prebuild`, Continuous Native
 * Generation) from this file: everything native is a config plugin here.
 */
export default ({ config }: ConfigContext): ExpoConfig =>
  withBuildFixes({
    ...config,
    name: "Tokuly",
    slug: "tokuly",
    scheme: "tokuly",
    icon: "./assets/icon.png",
    version: appVersion,
    // Upright on phones, set at run time by the window's size: a foldable's inner screen and a
    // tablet turn and are never letterboxed (`platform/orientation.ts`).
    orientation: "default",
    userInterfaceStyle: "automatic",
    backgroundColor: GROUND.light,
    ios: {
      bundleIdentifier: "app.tokuly.mobile",
      supportsTablet: true,
      ...(iosTeamId ? { appleTeamId: iosTeamId } : {}),
      ...(linkHost && iosTeamId
        ? { associatedDomains: [`applinks:${linkHost}`, `webcredentials:${linkHost}`] }
        : {}),
      infoPlist: {
        // Rooms and hangouts keep sounding with the screen off.
        UIBackgroundModes: ["location", "audio"],
      },
    },
    android: {
      package: "app.tokuly.mobile",
      versionCode,
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon-foreground.png",
        backgroundColor: "#17122b",
        monochromeImage: "./assets/monochrome-icon.png",
      },
      permissions: [
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION",
        "CAMERA",
        "RECORD_AUDIO",
        // Rooms and hangouts (WebRTC): the route of the sound, Bluetooth headsets.
        "MODIFY_AUDIO_SETTINGS",
        "BLUETOOTH_CONNECT",
        "POST_NOTIFICATIONS",
        // Showing the screen in a call: the service Android asks for meanwhile.
        "FOREGROUND_SERVICE",
        "FOREGROUND_SERVICE_MEDIA_PROJECTION",
        // Only the APK on GitHub updates itself; a store build never asks to install apps.
        ...(selfUpdate ? ["REQUEST_INSTALL_PACKAGES"] : []),
      ],
      // LiveKit's library asks for it too; the app never scans for or pairs devices.
      blockedPermissions: [
        "android.permission.BLUETOOTH_ADMIN",
        // The contacts library declares it; the app only reads the address book.
        "android.permission.WRITE_CONTACTS",
        // The gallery library declares it for picking single photos to read; the app only adds.
        "android.permission.READ_MEDIA_VISUAL_USER_SELECTED",
        // The sensors library declares it for its step counter; the app only feels a shake.
        "android.permission.ACTIVITY_RECOGNITION",
      ],
      ...(linkHost
        ? {
            intentFilters: [
              {
                action: "VIEW",
                autoVerify: true,
                // `/chat` and everything under `/chat/`, never `/chatter`.
                data: appPaths.flatMap((segment) => [
                  { scheme: "https", host: linkHost, path: `/${segment}` },
                  { scheme: "https", host: linkHost, pathPrefix: `/${segment}/` },
                ]),
                category: ["BROWSABLE", "DEFAULT"],
              },
            ],
          }
        : {}),
      ...(googleServicesFile ? { googleServicesFile } : {}),
    },
    plugins: [
      // The development client shows nothing of its own over the app: its floating button sits on
      // the top-right header button of every screen (where screens put their actions), and its
      // introduction covers the first screen of every fresh start. The developer menu still opens
      // with a shake or `adb shell input keyevent 82`. A release has no menu at all.
      ["expo-dev-client", { toolsButton: false, skipOnboarding: true, showMenuAtLaunch: false }],
      "expo-router",
      // Secure storage holds the sessions' tokens without Face ID: no prompt for it.
      ["expo-secure-store", { faceIDPermission: false }],
      // Secret talks: MLS runs on this module's WebCrypto (`src/features/chat/secret`).
      "react-native-quick-crypto",
      // What they keep lies in an encrypted database (SQLCipher); no text search in it.
      ["expo-sqlite", { useSQLCipher: true, enableFTS: false }],
      // The languages Android offers for the app in its own settings (`modules/tokuly-app-language`).
      ["expo-localization", { supportedLocales: { android: languages } }],
      "expo-web-browser",
      [
        "expo-splash-screen",
        {
          image: "./assets/splash-icon.png",
          imageWidth: 120,
          resizeMode: "contain",
          backgroundColor: GROUND.light,
          dark: { backgroundColor: GROUND.dark },
        },
      ],
      "@maplibre/maplibre-react-native",
      // Long videos keep playing in a small window (and on the lock screen) outside the app.
      ["expo-video", { supportsPictureInPicture: true, supportsBackgroundPlayback: true }],
      // Rooms and hangouts: LiveKit's WebRTC set up for voice chat. A call may show the phone's screen.
      [
        "@livekit/react-native-expo-plugin",
        { android: { audioType: "communication", enableScreenShareService: true } },
      ],
      ["expo-notifications", { mode: apnsMode, color: "#7c5cff" }],
      // Calls ring on the system's call screen (Android's ConnectionService; CallKit on iOS).
      "@config-plugins/react-native-callkeep",
      // The camera of stories and shorts is VisionCamera; these texts are the system's
      // prompts for it and for the library (the image picker's plugin writes them).
      [
        "expo-image-picker",
        {
          photosPermission:
            "トークで送る写真や、記憶・ショートにする写真と動画をえらぶために使います。/ Lets you pick photos and videos for chats, stories and shorts.",
          cameraPermission:
            "トークの写真や、記憶・ショート・いまの瞬間を撮るために使います。/ Lets you take photos and videos for chats, stories, shorts and Moments.",
          microphonePermission:
            "トークでボイスメッセージを送るとき、ルームやたまり場で話すとき、記憶やショートの動画に音を入れるときに使うよ！/ Lets you send voice messages, talk in rooms and hangouts, and record sound with the videos of your stories and shorts.",
        },
      ],
      // 「デバイスに保存」 only ever adds to the gallery: nothing here asks to read it.
      [
        "expo-media-library",
        {
          savePhotosPermission:
            "トークやノートの写真と動画を、デバイスに保存するために使います。/ Lets you save photos and videos from chats and notes to your device.",
          granularPermissions: [],
        },
      ],
      [
        "expo-location",
        {
          locationWhenInUsePermission:
            "ともだちのマップにあなたのいまを表示したり、いまの瞬間を撮った場所をシェアしたりするために使います。/ Shows where you are on your friends' map and lets you share where you took a Moment.",
          locationAlwaysAndWhenInUsePermission:
            "アプリを閉じている間も、ともだちにいまを届けるために使います。/ Keeps your friends up to date while the app is closed.",
          locationAlwaysPermission:
            "アプリを閉じている間も、ともだちにいまを届けるために使います。/ Keeps your friends up to date while the app is closed.",
          locationFullAccuracyPermission:
            "ともだちのマップにあなたのいまを正確に表示したり、いまの瞬間を撮った場所をシェアしたりするために使います。/ Shows your friends exactly where you are and lets you share where you took a Moment.",
          // The background task pauses while the phone stays still.
          motionUsagePermission:
            "止まっている間は位置の送信をお休みして、電池を長持ちさせるために使います。/ Pauses location updates while you stay still, to save battery.",
          isIosBackgroundLocationEnabled: true,
          isAndroidBackgroundLocationEnabled: true,
          isAndroidForegroundServiceEnabled: true,
        },
      ],
      // 連絡先からさがす reads the address book's email addresses, and never writes to it.
      [
        "expo-contacts",
        {
          contactsPermission:
            "連絡先のメールアドレスから、Tokulyにいるともだちをさがすために使います。/ Lets you find friends on Tokuly by the email addresses in your contacts.",
        },
      ],
      // Tokuly in the system's share sheet: pictures, a video, a file, a link or text shared
      // from another app open the share chooser (`src/features/share`). On iOS that is a share
      // extension, which hands the content over through an app group (the default one,
      // `group.<bundle ID>`: the builder's provisioning must allow it).
      [
        "expo-sharing",
        {
          ios: {
            enabled: true,
            activationRule: {
              supportsText: true,
              supportsWebUrlWithMaxCount: 1,
              supportsImageWithMaxCount: 10,
              supportsMovieWithMaxCount: 1,
              supportsFileWithMaxCount: 4,
            },
          },
          android: {
            enabled: true,
            singleShareMimeTypes: ["text/plain", "image/*", "video/*", "audio/*", "application/*"],
            multipleShareMimeTypes: ["image/*", "video/*"],
          },
        },
      ],
      // The friends on the map as a home-screen widget (`src/features/widget`).
      [
        "react-native-android-widget",
        {
          widgets: [
            {
              name: "Friends",
              label: "@string/friends_widget_title",
              description: "@string/friends_widget_words",
              // Three cells by one at the least: a face, a name and a place.
              minWidth: "180dp",
              minHeight: "40dp",
              targetCellWidth: 4,
              targetCellHeight: 2,
              resizeMode: "horizontal|vertical",
              previewImage: "./assets/widget-preview-en.png",
              // The least Android allows.
              updatePeriodMillis: 30 * 60_000,
            },
          ],
        },
      ],
      [
        "expo-build-properties",
        {
          android: {
            usesCleartextTraffic: plainHttpBuild,
            // R8 shrinks but renames nothing: a crash's frames name their class and function
            // (modules/tokuly-crash-log), and the source is public anyway.
            extraProguardRules: "-dontobfuscate",
          },
        },
      ],
    ],
    experiments: { reactCompiler: true },
  });
