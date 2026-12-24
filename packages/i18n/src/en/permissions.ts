/** Asking for the device's permissions, in both apps: our explanation, a refusal, how to allow it later. */
export default {
  allow: "Allow",
  later: "Not now",
  openSettings: "Open settings",
  retry: "Check again",
  without: "Without it: {{fallback}}",
  kinds: {
    location: {
      name: "Location",
      title: "Use your location?",
      body: "We use where you are right now. Whether friends see it is a separate choice, so no worries!",
      fallback: "You can pick a place on the map or by searching.",
    },
    backgroundLocation: {
      name: "Location (always)",
      title: "Keep sharing when the app is closed?",
      body: "Friends keep seeing where you are on their map while the app is closed. Ghost mode stops it any time!",
      fallback: "Sharing only while the app is open.",
    },
    camera: {
      name: "Camera",
      title: "Use your camera?",
      body: "To take photos and videos right here. Nothing goes anywhere until you send it!",
      fallback: "You can choose from your library.",
    },
    microphone: {
      name: "Microphone",
      title: "Use your microphone?",
      body: "To talk and to record videos with sound. Only while you are talking!",
      fallback: "You can still listen and type.",
    },
    notifications: {
      name: "Notifications",
      title: "Turn on notifications?",
      body: "We tell you right away about messages and friend requests. Choose what in the settings!",
      fallback: "You will see everything in your notifications when you open the app.",
    },
    contacts: {
      name: "Contacts",
      title: "Use your contacts?",
      body: "We look for friends on Tokuly by the email addresses in your contacts. They are sent in a form nobody can read, and the server does not keep them.",
      fallback: "You can add friends by handle or invite link.",
    },
    photos: {
      name: "Photos",
      title: "Let you choose photos?",
      body: "Only the photos and videos you choose are sent. Nothing is read without asking!",
      fallback: "You can take one with the camera instead.",
    },
    savePhotos: {
      name: "Saving to Photos",
      title: "Save to your device?",
      body: "It puts the photo or video you chose in your device's album. We don't look at your other photos!",
      fallback: "You can keep it with “Send to another app” too.",
    },
    motion: {
      name: "Motion sensors",
      title: "Use your phone's motion?",
      body: "For bumps: tap phones together to become friends.",
      fallback: "You can also become friends with a QR code.",
    },
    bluetooth: {
      name: "Bluetooth",
      title: "Use Bluetooth?",
      body: "To talk through earphones or a headset.",
      fallback: "You can talk with the phone's speaker and microphone.",
    },
  },
  denied: {
    title: "{{name}} is off",
    app: "Turn on {{name}} for this app in the Settings app to use it.",
    unsupported: "This device or browser cannot use {{name}}.",
  },
  browser: {
    chrome:
      "Tap the icon left of the address bar (such as 🔒), open Permissions or Site settings, and set {{name}} to Allow.",
    edge: "Tap 🔒 left of the address bar, open Permissions for this site, and set {{name}} to Allow.",
    samsung:
      "Open the menu (≡), Settings, Sites and downloads, Site permissions, and allow {{name}} for this site.",
    firefox: "Tap 🔒 left of the address bar and remove the block on {{name}}.",
    safariIos:
      "Tap “aA” in the address bar, Website Settings, and set {{name}} to Allow. You can also change it in the Settings app under Safari.",
    otherIos: "Open this browser in the Settings app, turn on {{name}}, then reload the page.",
    safariMac: "In the Safari menu, open Settings, Websites, {{name}}, and set this site to Allow.",
    installed: "Open the device's Settings, Apps, Tokuly, Permissions, and allow {{name}}.",
    other: "Allow {{name}} for this site in your browser's site settings.",
  },
};
