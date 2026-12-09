import { cloneElement, type MouseEvent, useState } from "react";
import { toast } from "sonner";
import { onDemand } from "#/components/on-demand";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import type { EmojiPickerProps, EmojiPicker as LoadedPicker } from "./picker";

export type { EmojiPickerProps } from "./picker";

// The picker (its grids and tabs, the popover and the sheet it opens in) loads the first time one
// is opened. Whatever shows a name draws from this feature (`EmojiText`), so loaded with it the
// picker was part of every page.
let loaded: typeof LoadedPicker | undefined;
const load = () =>
  loadNow(() => import("./picker")).then((module) => {
    loaded = module.EmojiPicker;
    return loaded;
  });

/**
 * The emoji picker (`./picker`), behind its trigger: until one has been
 * opened in this visit the trigger stands alone, and its first press loads
 * the picker and opens it. Pointing at the trigger, or focusing it, starts
 * the load early.
 */
export function EmojiPicker(props: EmojiPickerProps) {
  const [Picker, setPicker] = useState(() => loaded);
  const [opened, setOpened] = useState(false);
  if (Picker) return <Picker {...props} startsOpen={opened} />;

  const { trigger, onOpenChange } = props;
  const early = () => void load().catch(() => {});
  return cloneElement(trigger, {
    "aria-haspopup": "dialog",
    "aria-expanded": false,
    onPointerEnter: early,
    onFocus: early,
    onClick(event: MouseEvent) {
      (trigger.props.onClick as ((event: MouseEvent) => void) | undefined)?.(event);
      load().then(
        (picker) => {
          setOpened(true);
          setPicker(() => picker);
          onOpenChange?.(true);
        },
        (error: unknown) => toast.error(errorMessage(error)),
      );
    },
  });
}

/**
 * The inside of the picker (search, tabs, grids) for a surface that brings
 * its own frame, such as a dialog opened from a menu. It fills its parent,
 * which must be a column with a height:
 *
 *   <div className="flex h-96 flex-col"><EmojiPickerPanel onPick={(emoji) => react(emoji)} unicodeOnly /></div>
 */
export const EmojiPickerPanel = onDemand(
  () => import("./picker").then((module) => module.EmojiPickerPanel),
  "notice",
  "spinner",
);
