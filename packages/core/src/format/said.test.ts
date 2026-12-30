import { expect, it } from "vitest";
import { listed, quoted } from "./said";

it("quotes and lists as the language does", () => {
  expect(quoted("ja", "放課後ひま！")).toBe("「放課後ひま！」");
  expect(quoted("en", "Free!")).toBe("“Free!”");
  expect(listed("ja-JP", ["あおい", "れん"])).toBe("あおい、れん");
  expect(listed("en-GB", ["Aoi", "Ren"])).toBe("Aoi, Ren");
});
