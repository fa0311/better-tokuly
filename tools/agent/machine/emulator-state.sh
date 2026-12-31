# The state every run finds an emulator in (`android.sh use`), whatever the run before did to it and however it ended.
# Run on the device: `adb shell sh -s <language> [only] < emulator-state.sh` (`only`: the language alone). It prints a line for each thing it put back, and
# `language` when the system has to start again for it. What is as it should be is left alone: a look takes half a second.
#   language                en-US, or the one the run asked for (`use --language ja-JP`); the keyboard is in the same
#   theme                   light
#   navigation              gestures
#   font size, display size the device's own (1.0)
#   animations              on, at their own speed
#   rotation                upright, turning with the device
#   network                 on, no airplane mode, no proxy
#   accessibility           no service, no inverted or high-contrast colours
#   "… keeps stopping"      not shown, and one shown is closed, as on CI: the image's own services (Bluetooth, the launcher) end
#                           now and then, and the dialog lies over whatever runs. A crash of the app is in `logcat -b crash`
#   the app                 in the system's language
# The app itself and its data are not part of it: a flow says itself whether it starts from nothing (`clearState`).
language=${1:-en-US} app=app.tokuly.mobile
# A setting nobody has touched is `null`, which is as good as the device's own value.
want() { # namespace key value
  local now; now=$(settings get "$1" "$2" </dev/null)
  [ "$now" = null ] || [ "$now" = "$3" ] || { settings put "$1" "$2" "$3" </dev/null; echo "$2 was $now"; }
}
absent() { # namespace key
  local now; now=$(settings get "$1" "$2" </dev/null)
  case "$now" in null | '' | 0 | :0) ;; *) settings delete "$1" "$2" </dev/null >/dev/null; echo "$2 was $now" ;; esac
}
if [ "${2:-}" != only ]; then
want system font_scale 1.0
want system accelerometer_rotation 1
want system user_rotation 0
for scale in window_animation_scale transition_animation_scale animator_duration_scale; do want global $scale 1; done
absent global http_proxy
absent secure enabled_accessibility_services
absent secure accessibility_display_inversion_enabled
absent secure high_text_contrast_enabled
case "$(settings get global hide_error_dialogs </dev/null)" in 1) ;; *)
  settings put global hide_error_dialogs 1 </dev/null; echo "dialogs about crashes were shown" ;;
esac
case "$(dumpsys window windows </dev/null)" in *'Application Error: '*)
  am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS </dev/null >/dev/null; echo "a crash dialog was in front" ;;
esac
case "$(settings get global airplane_mode_on </dev/null)" in 1) cmd connectivity airplane-mode disable </dev/null; echo "airplane mode was on" ;; esac
case "$(settings get global wifi_on </dev/null)" in 0) svc wifi enable </dev/null; echo "Wi-Fi was off" ;; esac
case "$(settings get global mobile_data </dev/null)" in 0) svc data enable </dev/null; echo "mobile data was off" ;; esac
case "$(cmd uimode night </dev/null)" in *yes* | *auto* | *custom*) cmd uimode night no </dev/null >/dev/null; echo "the theme was dark" ;; esac
case "$(settings get secure navigation_mode </dev/null)" in 2 | null) ;; *)
  cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.gestural </dev/null; echo "the navigation was by buttons" ;;
esac
case "$(wm size </dev/null)" in *Override*) wm size reset </dev/null; echo "the display had another size" ;; esac
case "$(wm density </dev/null)" in *Override*) wm density reset </dev/null; echo "the display had another density" ;; esac
case "$(cmd locale get-app-locales $app --user 0 </dev/null 2>/dev/null)" in '' | *'[]'*) ;; *)
  cmd locale set-app-locales $app --user 0 --locales '' </dev/null >/dev/null; echo "the app had a language of its own" ;;
esac
fi
# What the system runs in (`config: …-en-rUS-…`), and what is written down for its next start: a run stopped between the two
# leaves them apart, and the system would come up in the other one whenever it starts again. Nothing written is en-US.
now=$(am get-config </dev/null | sed -n 's/^config: .*\([a-z][a-z]\)-r\([A-Z][A-Z]\)-.*/\1-\2/p' | head -1)
written=$(getprop persist.sys.locale </dev/null) listed=$(settings get system system_locales </dev/null)
[ "$listed" != null ] || listed=
next=$language
for each in "${written:-en-US}" "${listed:-en-US}"; do [ "$each" = "$language" ] || next=$each; done
if [ "$now" != "$language" ] || [ "$next" != "$language" ]; then
  su 0 setprop persist.sys.locale "$language"
  settings put system system_locales "$language" </dev/null
  # It counts before the property, and is on the disk two seconds later.
  sleep 3
fi
if [ "$now" != "$language" ]; then
  echo "the language was ${now:-unknown}"
  echo language
elif [ "$next" != "$language" ]; then
  echo "the language of the next start was $next"
fi
