import { Trash2 } from "lucide-react-native";
import { useTheme } from "#/lib/theme";
import { Button, type ButtonProps } from "./button";

/** Takes away what a form edits: the line under its save, as in the web's `FormDialog` (`aside`). */
export function RemoveButton(
  props: Pick<ButtonProps, "children" | "testID" | "loading" | "disabled" | "onPress">,
) {
  const { colors } = useTheme();
  return (
    <Button
      {...props}
      variant="ghost"
      block
      tint="danger"
      icon={<Trash2 size={16} color={colors["word-danger"]} />}
    />
  );
}
