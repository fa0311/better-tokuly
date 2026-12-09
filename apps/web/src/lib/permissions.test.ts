import { describe, expect, it } from "vitest";
import { browserFamily } from "./permissions";

const UA = {
  androidChrome:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  samsung:
    "Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36",
  edge: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
  firefox: "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0",
  iphoneSafari:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  iphoneChrome:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1",
  macSafari:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
};

describe("browserFamily", () => {
  it("names the browser whose steps to show", () => {
    expect(browserFamily(UA.androidChrome, false)).toBe("chrome");
    expect(browserFamily(UA.samsung, false)).toBe("samsung");
    expect(browserFamily(UA.edge, false)).toBe("edge");
    expect(browserFamily(UA.firefox, false)).toBe("firefox");
    expect(browserFamily(UA.iphoneSafari, false)).toBe("safariIos");
    expect(browserFamily(UA.iphoneChrome, false)).toBe("otherIos");
    expect(browserFamily(UA.macSafari, false)).toBe("safariMac");
    expect(browserFamily("Something/1.0", false)).toBe("other");
  });

  it("sends an installed app on Android to the system's app settings, but not on iOS", () => {
    expect(browserFamily(UA.androidChrome, true)).toBe("installed");
    expect(browserFamily(UA.iphoneSafari, true)).toBe("safariIos");
  });
});
