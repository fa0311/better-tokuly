// The words Android itself shows for the app, Japanese on a Japanese phone and English on any
// other, in the app's own words (`packages/i18n`): the home-screen widget's name, description and
// picture in the launcher's picker, and the notice while the screen is shown in a call. The
// libraries' plugins know one language, so `app.config.ts` hands them the names of these strings
// and the English picture, and this config plugin writes the rest.
const fs = require("node:fs");
const path = require("node:path");
const { AndroidConfig, withDangerousMod, withStringsXml, XML } = require("expo/config-plugins");

/** The words of `language` as Android string resources, by name. */
function words(language) {
  const { default: strings } = require(`../../../packages/i18n/src/${language}/mobile.ts`);
  const { title, description } = strings.widget;
  const { sharing, sharingBody, sharingChannel } = strings.chat.call;
  return {
    friends_widget_title: title,
    friends_widget_words: description,
    // The names LiveKit's WebRTC gives them: the app's take the place of the library's.
    media_projection_notification_title: sharing,
    media_projection_notification_text: sharingBody,
    ongoing_notification_channel_name: sharingChannel,
  };
}

const items = (language) =>
  Object.entries(words(language)).map(([name, text]) => ({ $: { name }, _: text }));

function withAndroidWords(config) {
  const english = withStringsXml(config, (config) => {
    config.modResults = AndroidConfig.Strings.setStringItem(items("en"), config.modResults);
    return config;
  });
  return withDangerousMod(english, [
    "android",
    async (config) => {
      const { projectRoot, platformProjectRoot } = config.modRequest;
      const resources = path.join(platformProjectRoot, "app/src/main/res");
      for (const folder of ["values-ja", "drawable-ja", "drawable"])
        fs.mkdirSync(path.join(resources, folder), { recursive: true });

      await XML.writeXMLAsync({
        path: path.join(resources, "values-ja/friends_widget.xml"),
        xml: AndroidConfig.Strings.setStringItem(items("ja"), { resources: {} }),
      });
      fs.copyFileSync(
        path.join(projectRoot, "assets/widget-preview-ja.png"),
        path.join(resources, "drawable-ja/friends_preview.png"),
      );
      // LiveKit's WebRTC looks for its notice's picture under this name; without one Android puts
      // a notice of its own, with none of the words above, in its place.
      fs.copyFileSync(
        path.join(projectRoot, "assets/screen-notice.xml"),
        path.join(resources, "drawable/ic_notification.xml"),
      );
      return config;
    },
  ]);
}

module.exports = { withAndroidWords };
