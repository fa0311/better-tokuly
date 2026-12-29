import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import { TextInput } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StartTogether } from "../start-together";

const mockGiven = jest.fn();
/** The fields of one kind: one line to write in, and what it was opened with. */
function mockFields(id: string) {
  return function Fields(props: object) {
    mockGiven(id, props);
    const [text, setText] = useState("");
    return <TextInput testID={`fields-${id}`} value={text} onChangeText={setText} />;
  };
}
jest.mock("#/features/spaces/space-form", () => ({ SpaceFields: mockFields("room") }));
jest.mock("#/features/spaces/hangout-form", () => ({ NewHangoutFields: mockFields("hangout") }));
jest.mock("#/features/school/new-room", () => ({ NewRoomFields: mockFields("study") }));
jest.mock("#/features/video/party/party-form", () => ({ NewPartyFields: mockFields("party") }));

it("opens with the kind chosen, and keeps what was written while another is looked at", async () => {
  const friend = { id: "u1" } as never;
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <StartTogether starting={{ kind: "hangout", invited: [friend] }} onClose={() => {}} />
    </SafeAreaProvider>,
  );
  expect(screen.getByTestId("start-hangout")).toBeSelected();
  await fireEvent.changeText(screen.getByTestId("fields-hangout"), "いつメン");
  for (const id of ["room", "study", "party"]) {
    await act(async () => fireEvent.press(screen.getByTestId(`start-${id}`)));
    expect(screen.getByTestId(`fields-${id}`)).toBeVisible();
    expect(screen.queryByTestId("fields-hangout")).toBeNull();
  }
  // Who was chosen before it opened is asked along whatever the kind.
  expect(mockGiven).toHaveBeenCalledWith("room", expect.objectContaining({ invited: [friend] }));
  expect(mockGiven).toHaveBeenCalledWith("study", expect.objectContaining({ invited: [friend] }));
  await act(async () => fireEvent.press(screen.getByTestId("start-hangout")));
  expect(screen.getByTestId("fields-hangout").props.value).toBe("いつメン");
});
