import { render, screen } from "@testing-library/react-native";
import { ShortText } from "#/components/short-text";
import { keptWhole } from "#/lib/phrases";

jest.unmock("#/lib/phrases");

const TITLE = "いまどこ？をシェアしよう！";

it("breaks a title between its phrases, and says it as it is written", async () => {
  await render(<ShortText numberOfLines={2}>{TITLE}</ShortText>);
  expect(screen.getByLabelText(TITLE)).toHaveTextContent(keptWhole(TITLE));
});

it.each([
  ["what is copied", { selectable: true, children: TITLE }],
  ["what has one line", { numberOfLines: 1, children: TITLE }],
  ["a text to read", { children: TITLE.repeat(3) }],
])("draws %s as it is", async (_, props) => {
  await render(<ShortText {...props} />);
  expect(screen.getByText(props.children)).toBeTruthy();
  expect(screen.queryByLabelText(props.children)).toBeNull();
});
