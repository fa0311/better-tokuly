import { screen } from "@testing-library/react-native";

/** What React Native's test renderer says of an element, as far as this needs it. */
interface Drawn {
  props: { testID?: string; accessibilityRole?: string };
  children: (Drawn | string)[];
}

/**
 * The buttons inside `testID`, in the order they are drawn: compared before and after a state
 * changes, it says whether one came, went or changed places (`docs/develop/ui.md`, "Nothing moves
 * once it is shown"). Tests have no layout: what the pixels do is for the screenshot gallery.
 */
export function buttonsIn(testID: string): string[] {
  const found: string[] = [];
  const visit = (node: Drawn) => {
    if (node.props.accessibilityRole === "button") found.push(node.props.testID ?? "?");
    for (const child of node.children) if (typeof child !== "string") visit(child);
  };
  visit(screen.getByTestId(testID) as unknown as Drawn);
  return found;
}
