// The home-screen widget's name, description and picture in the launcher's picker: Japanese on a
// Japanese phone, English on any other, in the app's own words (`packages/i18n`). The library's
// plugin knows one language, so `app.config.ts` hands it the names of these strings and the
// English picture, and this config plugin writes the rest.
const fs = require("node:fs");
const path = require("node:path");
const { AndroidConfig, withDangerousMod, withStringsXml, XML } = require("expo/config-plugins");

/** The words of `language` as Android string resources, by name. */
function words(language) {
  const { default: strings } = require(`../../../packages/i18n/src/${language}/mobile.ts`);
  const { title, description } = strings.widget;
  return { friends_widget_title: title, friends_widget_words: description };
}

const items = (language) =>
  Object.entries(words(language)).map(([name, text]) => ({
    $: { name },
    // An apostrophe ends a string resource unless it is escaped.
    _: text.replace(/'/g, "\\'"),
  }));

function withWidgetWords(config) {
  const english = withStringsXml(config, (config) => {
    config.modResults = AndroidConfig.Strings.setStringItem(items("en"), config.modResults);
    return config;
  });
  return withDangerousMod(english, [
    "android",
    async (config) => {
      const { projectRoot, platformProjectRoot } = config.modRequest;
      const resources = path.join(platformProjectRoot, "app/src/main/res");
      for (const folder of ["values-ja", "drawable-ja"])
        fs.mkdirSync(path.join(resources, folder), { recursive: true });

      await XML.writeXMLAsync({
        path: path.join(resources, "values-ja/friends_widget.xml"),
        xml: AndroidConfig.Strings.setStringItem(items("ja"), { resources: {} }),
      });
      fs.copyFileSync(
        path.join(projectRoot, "assets/widget-preview-ja.png"),
        path.join(resources, "drawable-ja/friends_preview.png"),
      );
      return config;
    },
  ]);
}

module.exports = { withWidgetWords };
