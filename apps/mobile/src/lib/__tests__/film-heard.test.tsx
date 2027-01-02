import { act, render } from "@testing-library/react-native";
import { NavigationContext, NavigationRouteContext } from "expo-router/react-navigation";
import { useFilmHeard } from "../film-heard";

/** The pages of the app, under each other: which is in front, and what each page's film was told. */
let front = "";
const told = new Map<string, Set<() => void>>();
const bring = (page: string) =>
  act(async () => {
    const was = front;
    front = page;
    for (const tell of told.get(`${was}:blur`) ?? []) tell();
    for (const tell of told.get(`${page}:focus`) ?? []) tell();
  });
const navigation = (page: string) => ({
  isFocused: () => front === page,
  addListener: (event: string, listener: () => void) => {
    const key = `${page}:${event}`;
    told.set(key, (told.get(key) ?? new Set()).add(listener));
    return () => told.get(key)?.delete(listener);
  },
});
const heard = new Set<string>();
function Film({ page, has }: { page: string; has?: boolean }) {
  if (useFilmHeard(has)) heard.add(page);
  else heard.delete(page);
  return null;
}
const Pages = ({ films }: { films: { page: string; has?: boolean; made?: number }[] }) =>
  films.map(({ page, has, made = 0 }) => (
    <NavigationContext.Provider key={page} value={navigation(page) as never}>
      <NavigationRouteContext.Provider value={{ key: page, name: page }}>
        <Film key={made} page={page} has={has} />
      </NavigationRouteContext.Provider>
    </NavigationContext.Provider>
  ));
beforeEach(() => {
  front = "";
  told.clear();
  heard.clear();
});

it("leaves the sound where it is while the page in front has no film, or one without a sound", async () => {
  front = "party";
  const view = await render(<Pages films={[{ page: "party" }]} />);
  await bring("stream");
  await view.rerender(<Pages films={[{ page: "party" }, { page: "stream", has: false }]} />);
  expect([...heard]).toEqual(["party"]);
  await view.rerender(<Pages films={[{ page: "party" }, { page: "stream", has: true }]} />);
  expect([...heard]).toEqual(["stream"]);
});

it("is still a page's when its film is another one, also while a page without one lies over it", async () => {
  front = "party";
  const view = await render(<Pages films={[{ page: "party" }]} />);
  await bring("talk");
  await view.rerender(<Pages films={[{ page: "party", made: 1 }]} />);
  expect([...heard]).toEqual(["party"]);
});

it("is not taken by a film that is made anew under another one", async () => {
  front = "party";
  const view = await render(<Pages films={[{ page: "party" }]} />);
  await bring("video");
  await view.rerender(<Pages films={[{ page: "party" }, { page: "video" }]} />);
  expect([...heard]).toEqual(["video"]);
  await view.rerender(<Pages films={[{ page: "party", made: 1 }, { page: "video" }]} />);
  expect([...heard]).toEqual(["video"]);
});

it("is heard again when a film that lay over it is gone, whichever page is in front", async () => {
  front = "party";
  const view = await render(<Pages films={[{ page: "party" }]} />);
  await bring("note");
  await view.rerender(<Pages films={[{ page: "party" }, { page: "note" }]} />);
  expect([...heard]).toEqual(["note"]);
  await view.rerender(<Pages films={[{ page: "party" }]} />);
  expect(heard.has("party")).toBe(true);
});
