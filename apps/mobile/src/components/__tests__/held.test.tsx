import { render, screen } from "@testing-library/react-native";
import { useEffect } from "react";
import { Text } from "react-native";
import { FillsDown, Held, HeldBack, HeldScope, useHeld, usePlace } from "../held";
import { NotRead, Page, Section } from "../page";

function Part({ isLoading }: { isLoading: boolean }) {
  useHeld({ isLoading });
  return <Text>{isLoading ? "late" : "there"}</Text>;
}
function Named({ name, isLoading }: { name: string; isLoading: boolean }) {
  useHeld({ isLoading });
  return <Text>{name}</Text>;
}
const page = (...loading: boolean[]) => (
  <HeldScope>
    <Text>top</Text>
    <HeldBack placeholder={<Text>placeholder</Text>}>
      {loading.map((isLoading, index) => (
        <Part key={String(index)} isLoading={isLoading} />
      ))}
      <Text>under</Text>
    </HeldBack>
  </HeldScope>
);

it("shows everything at once with nothing to wait for", async () => {
  await render(page(false));
  expect(screen.getByText("under")).toBeVisible();
  expect(screen.queryByText("placeholder")).toBeNull();
});

it("shows what is above at once, and what is under once every size is known", async () => {
  await render(page(true, true));
  expect(screen.getByText("top")).toBeVisible();
  expect(screen.getByText("placeholder")).toBeVisible();
  expect(screen.getByText("under", { includeHiddenElements: true })).not.toBeVisible();
  await screen.rerender(page(false, true));
  expect(screen.getByText("under", { includeHiddenElements: true })).not.toBeVisible();
  await screen.rerender(page(false, false));
  expect(screen.getByText("under")).toBeVisible();
  expect(screen.queryByText("placeholder")).toBeNull();
});

it("fills from the top down: a part waits for every one over it and for none under it", async () => {
  const column = (...parts: [string, boolean][]) => (
    <FillsDown>
      {parts.map(([name, isLoading]) => (
        <Named key={name} name={name} isLoading={isLoading} />
      ))}
    </FillsDown>
  );
  const seen = (name: string) => screen.getByText(name, { includeHiddenElements: true });
  await render(column(["first", false], ["second", true], ["third", false]));
  expect(seen("first")).toBeVisible();
  expect(seen("second")).toBeVisible();
  expect(seen("third")).not.toBeVisible();
  await screen.rerender(column(["first", false], ["second", false], ["third", true]));
  expect(seen("third")).toBeVisible();
});

it("keeps every part mounted while others come and go", async () => {
  const mounted = jest.fn();
  function Counts() {
    useEffect(() => mounted(), []);
    return <Text>kept</Text>;
  }
  const column = (first: boolean, isLoading: boolean) => (
    <FillsDown>
      {first && <Text>first</Text>}
      <Named name="second" isLoading={isLoading} />
      <Counts />
    </FillsDown>
  );
  await render(column(false, true));
  await screen.rerender(column(true, true));
  await screen.rerender(column(true, false));
  await screen.rerender(column(false, false));
  expect(screen.getByText("kept")).toBeVisible();
  expect(mounted).toHaveBeenCalledTimes(1);
});

it("holds back what is under a column in which something waits", async () => {
  const column = (isLoading: boolean) => (
    <FillsDown>
      <FillsDown>
        <Named name="inner" isLoading={isLoading} />
        <Text>inner under</Text>
      </FillsDown>
      <Text>outer under</Text>
    </FillsDown>
  );
  const seen = (name: string) => screen.getByText(name, { includeHiddenElements: true });
  await render(column(true));
  expect(seen("inner under")).not.toBeVisible();
  expect(seen("outer under")).not.toBeVisible();
  await screen.rerender(column(false));
  expect(seen("inner under")).toBeVisible();
  expect(seen("outer under")).toBeVisible();
});

it("puts nothing round a part in sight, which would take a gap where the part draws nothing", async () => {
  await render(
    <FillsDown>
      <Text>in sight</Text>
    </FillsDown>,
  );
  expect(screen.getByText("in sight").parent).toHaveStyle({ display: "contents" });
});

const failed = {
  isPending: false,
  isFetching: false,
  isLoadingError: true,
  error: new Error("offline"),
  refetch: async () => {},
};

it("a page, and the groups in it, fill from the top down", async () => {
  const seen = (name: string) => screen.getByText(name, { includeHiddenElements: true });
  const column = (isLoading: boolean) => (
    <Page>
      <Section title="group">
        {isLoading && <Held />}
        <Text>row under</Text>
      </Section>
      <Text>part under</Text>
    </Page>
  );
  await render(column(true));
  expect(seen("group")).toBeVisible();
  expect(seen("row under")).not.toBeVisible();
  expect(seen("part under")).not.toBeVisible();
  await screen.rerender(column(false));
  expect(seen("row under")).toBeVisible();
  expect(seen("part under")).toBeVisible();
});

it("a read that failed holds nothing back, though its wait is drawn unseen for its room", async () => {
  await render(
    <Page>
      <NotRead compact query={failed} loading={<Held />} />
      <Text>under</Text>
    </Page>,
  );
  expect(screen.getByText("under")).toBeVisible();
});

it.each([true, false])(
  "while a read that failed is read again what is under it waits, and the failure stays (compact: %s)",
  async (compact) => {
    const refetch = jest.fn();
    const query = (now: object) => ({ ...failed, refetch, ...now });
    const column = (read: typeof failed | undefined) => (
      <Page>
        {read ? (
          <NotRead
            compact={compact}
            query={read}
            testID="failure"
            loading={
              <Held>
                <Text>wait</Text>
              </Held>
            }
          />
        ) : (
          <Text>content</Text>
        )}
        <Text>under</Text>
      </Page>
    );
    const under = () => screen.getByText("under", { includeHiddenElements: true });
    await render(column(query({ isFetching: false })));
    expect(under()).toBeVisible();
    // By itself, or by the button: it is the same read.
    await screen.rerender(column(query({ isFetching: true })));
    expect(under()).not.toBeVisible();
    expect(screen.getByTestId("failure")).toBeVisible();
    expect(screen.queryByText("wait")).toBeNull();
    // It failed once more.
    await screen.rerender(column(query({ isFetching: false })));
    expect(under()).toBeVisible();
    await screen.rerender(column(query({ isFetching: true })));
    await screen.rerender(column(undefined));
    expect(screen.getByText("content")).toBeVisible();
    expect(under()).toBeVisible();
  },
);

it("a failed read that held nothing back the first time holds nothing back when it is read again", async () => {
  await render(
    <Page>
      <NotRead compact query={{ ...failed, isFetching: true }} loading={<Text>room</Text>} />
      <Text>under</Text>
    </Page>,
  );
  expect(screen.getByText("under")).toBeVisible();
});

describe("a part the page is whole without", () => {
  type Read = Parameters<typeof usePlace>[0];
  const asked = { isPending: true, isLoadingError: false, isFetching: true };
  const missed = { isPending: false, isLoadingError: true, isFetching: false };
  const answered = { isPending: false, isLoadingError: false, isFetching: false };
  function Late({ read }: { read: Read }) {
    const place = usePlace(read);
    return <Text>{`part ${place}`}</Text>;
  }
  const column = (read: Read) => (
    <FillsDown>
      <Late read={read} />
      <Text>under</Text>
    </FillsDown>
  );
  const under = () => screen.getByText("under", { includeHiddenElements: true });

  it("has its place while the page fills", async () => {
    await render(column(asked));
    expect(screen.getByText("part waiting")).toBeVisible();
    expect(under()).not.toBeVisible();
    await screen.rerender(column(answered));
    expect(screen.getByText("part here")).toBeVisible();
    expect(under()).toBeVisible();
  });

  it("stays out once its read failed, also when the answer comes after all", async () => {
    await render(column(asked));
    await screen.rerender(column(missed));
    expect(screen.getByText("part missed")).toBeVisible();
    expect(under()).toBeVisible();
    // The connection is back: it is read again, and answered.
    await screen.rerender(column({ ...missed, isFetching: true }));
    expect(screen.getByText("part missed")).toBeVisible();
    expect(under()).toBeVisible();
    await screen.rerender(column(answered));
    expect(screen.getByText("part missed")).toBeVisible();
  });

  it("is asked again when the page is opened anew, and has its place then", async () => {
    await render(column({ ...missed, isFetching: true }));
    expect(screen.getByText("part waiting")).toBeVisible();
    expect(under()).not.toBeVisible();
  });

  it("is there in any case when no read tells of it", async () => {
    await render(column(undefined));
    expect(screen.getByText("part here")).toBeVisible();
    expect(under()).toBeVisible();
  });
});
