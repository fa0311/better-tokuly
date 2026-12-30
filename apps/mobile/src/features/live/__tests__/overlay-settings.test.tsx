import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, live } from "@tokuly/api";
import { useState } from "react";
import { OverlaySettingsFields } from "../studio/overlay-settings";

let kept: live.OverlaySettings;
function Alerts() {
  const [settings, setSettings] = useState(
    create(live.OverlaySettingsSchema, {
      widget: { case: "alertBox", value: { durationSeconds: 6 } },
    }),
  );
  kept = settings;
  return <OverlaySettingsFields settings={settings} onChange={setSettings} />;
}

const seconds = () => (kept.widget.value as live.AlertBoxSettings).durationSeconds;

it("a number stands as typed until its field is left, and is within its bounds", async () => {
  await render(<Alerts />);
  const field = () => screen.getByTestId("overlay-duration");
  await fireEvent.changeText(field(), "1");
  expect([field().props.value, seconds()]).toEqual(["1", 2]);
  await fireEvent.changeText(field(), "12");
  expect([field().props.value, seconds()]).toEqual(["12", 12]);
  await fireEvent.changeText(field(), "99");
  expect([field().props.value, seconds()]).toEqual(["99", 30]);
  await fireEvent(field(), "blur");
  expect(field().props.value).toBe("30");
  await fireEvent.changeText(field(), "");
  await fireEvent(field(), "blur");
  expect([field().props.value, seconds()]).toEqual(["30", 30]);
});
