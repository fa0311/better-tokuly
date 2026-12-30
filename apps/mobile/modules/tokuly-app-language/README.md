# tokuly-app-language

A local Expo module (autolinked from `apps/mobile/modules`, Android only) that gives the language chosen in the app to
Android, so that what Android draws for the app (the calendar, the clock and the wheels, the widget's words) speaks it
too, also on a phone in another language. The JS side is `src/platform/app-language.android.ts`; `src/lib/language.ts`
decides.

From Android 13 on, the system remembers an app's language and has a picker for it in its settings
(`LocaleManager`, [per-app language preferences](https://developer.android.com/guide/topics/resources/app-languages)):
the app's setting and the system's are then one choice, and `onChange` says when it, or the device's language, was
changed outside. The languages in that picker are `supportedLocales` of `expo-localization` in `app.config.ts`. Before
Android 13 the app remembers the choice itself and hands it over at each start (`AppCompatDelegate`), which changes
the open window and the process's default language without starting the window over: the calendar, the clock and the
wheels follow, as they read those two. What the system reads from outside the window stays in the phone's
language there, the notice of a shared screen among it, and the system's settings have no page for an app's language.

`expo-localization` reads languages and sets none, and once an app has its own it names that one and no longer the
device's: `device` is for "as on this device".

No third-party code: AndroidX's `appcompat`, which React Native already brings.
