#!/usr/bin/env bash
# Boots a simulator for the end-to-end flows, with three of the system's own questions answered
# beforehand: they come up over the app when they like, and one that a flow leaves open covers
# every flow after it.
#
#   tools/ci/ios-simulator.sh <udid>
#
# Password AutoFill is off (Settings, Passwords): no "Save Password?" over the map after a sign-in,
# and no second keyboard bar that loads while a flow types into the form. `tokuly://` links that
# `simctl openurl` opens go to the app without "Open in Tokuly?". The keyboard's first lesson
# ("Speed up your typing by sliding your finger") counts as seen: it lies over the keys.
set -euo pipefail
udid="$1"
data="$HOME/Library/Developer/CoreSimulator/Devices/$udid/data"

# The first boot makes the files.
xcrun simctl boot "$udid"
xcrun simctl bootstatus "$udid" -b
xcrun simctl spawn "$udid" defaults write com.apple.launchservices.schemeapproval \
  "com.apple.CoreSimulator.CoreSimulatorBridge-->tokuly" app.tokuly.mobile
xcrun simctl spawn "$udid" defaults write com.apple.keyboard.preferences \
  DidShowContinuousPathIntroduction -bool true
xcrun simctl shutdown "$udid"

# What the switch in the Settings app changes.
for file in \
  Containers/Shared/SystemGroup/systemgroup.com.apple.configurationprofiles/Library/ConfigurationProfiles/UserSettings.plist \
  Library/UserConfigurationProfiles/EffectiveUserSettings.plist \
  Library/UserConfigurationProfiles/PublicInfo/PublicEffectiveUserSettings.plist; do
  if [ ! -f "$data/$file" ]; then
    echo "::warning::no $file on this simulator: password AutoFill may still be on"
    continue
  fi
  plutil -extract restrictedBool.allowPasswordAutoFill xml1 -o /dev/null "$data/$file" 2>/dev/null ||
    plutil -insert restrictedBool.allowPasswordAutoFill -dictionary "$data/$file"
  plutil -replace restrictedBool.allowPasswordAutoFill.value -bool NO "$data/$file"
done

xcrun simctl boot "$udid"
xcrun simctl bootstatus "$udid" -b
