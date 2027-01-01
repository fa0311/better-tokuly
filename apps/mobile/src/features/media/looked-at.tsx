import type { common } from "@tokuly/api";
import { type ReactElement, type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, type ViewStyle } from "react-native";
import { OwnPicture } from "#/components/being-checked";
import { MediaViewer, picturesToView } from "#/features/media/viewer";
import { pictureUrl } from "#/lib/picture";

/**
 * Pictures that belong to something written, full screen: `open` the one that was tapped, and render `viewer` once.
 * They are only looked at: keeping a picture is offered for messages and notes.
 */
export function usePicturesLookedAt(
  images: readonly common.Image[],
  mine: boolean,
): { open(index: number): void; viewer: ReactNode } {
  const [at, setAt] = useState<number>();
  return {
    open: setAt,
    viewer: (
      <MediaViewer
        attachments={picturesToView(images)}
        index={at}
        mine={mine}
        said={() => undefined}
        onClose={() => setAt(undefined)}
      />
    ),
  };
}

/** One such picture in the room it is given, which is there before it loads and while it is withheld. */
export function PictureToOpen({
  image,
  mine,
  size,
  label,
  checked,
  onPress,
  onLongPress,
  style,
  className = "",
  testID,
}: {
  image: common.Image;
  /** The viewer uploaded it: withheld, it says so. */
  mine: boolean;
  /** The longest side it is drawn at, in points. */
  size: number;
  label: string;
  /** What is said in its place while it is withheld, where that is not `BeingChecked` as it is. */
  checked?: ReactElement;
  onPress(): void;
  /** The menu of what it is in: a press on a picture does not reach that. */
  onLongPress?(): void;
  /** Its room. */
  style: ViewStyle;
  className?: string;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="imagebutton"
      accessibilityLabel={label}
      onPress={onPress}
      onLongPress={onLongPress}
      className={`max-w-full overflow-hidden rounded-2xl bg-surface-3 ${className}`}
      style={style}
    >
      <OwnPicture
        image={image}
        mine={mine}
        checked={checked}
        source={pictureUrl(image, size)}
        contentFit="cover"
        accessibilityIgnoresInvertColors
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: image.dominantColor || undefined,
        }}
      />
    </Pressable>
  );
}

/** The one picture of something written (a comment's, a question's, an answer's); tapped, it opens full screen. */
export function LookedAtPicture({
  image,
  mine = false,
  size,
  style,
  className,
  testID,
}: {
  image: common.Image;
  mine?: boolean;
  size: number;
  style: ViewStyle;
  className?: string;
  testID: string;
}) {
  const { t } = useTranslation("comments");
  const { open, viewer } = usePicturesLookedAt([image], mine);
  return (
    <>
      <PictureToOpen
        image={image}
        mine={mine}
        size={size}
        label={t("item.openImage")}
        onPress={() => open(0)}
        style={style}
        className={className}
        testID={testID}
      />
      {viewer}
    </>
  );
}
