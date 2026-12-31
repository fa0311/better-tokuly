import { type common, create, media } from "@tokuly/api";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, type ViewStyle } from "react-native";
import { OwnPicture } from "#/components/being-checked";
import { MediaViewer } from "#/features/media/viewer";
import { pictureUrl } from "#/lib/picture";

/**
 * A picture that belongs to something written (a comment's, a question's, an answer's) in the room it is given, which
 * is there before it loads and while it is withheld; tapped, it opens full screen. It is only looked at: keeping a
 * picture is offered for messages and notes.
 */
export function LookedAtPicture({
  image,
  mine = false,
  size,
  style,
  className = "",
  testID,
}: {
  image: common.Image;
  /** The viewer uploaded it: withheld, it says so. */
  mine?: boolean;
  /** The longest side it is drawn at, in points. */
  size: number;
  /** Its room. */
  style: ViewStyle;
  className?: string;
  testID: string;
}) {
  const { t } = useTranslation("comments");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="imagebutton"
        accessibilityLabel={t("item.openImage")}
        onPress={() => setOpen(true)}
        className={`max-w-full overflow-hidden rounded-2xl bg-surface-3 ${className}`}
        style={style}
      >
        <OwnPicture
          image={image}
          mine={mine}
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
      <MediaViewer
        attachments={[
          create(media.AttachmentSchema, {
            assetId: image.assetId,
            kind: media.AssetKind.IMAGE,
            status: media.AssetStatus.READY,
            url: image.url,
            image,
          }),
        ]}
        index={open ? 0 : undefined}
        mine={mine}
        said={() => undefined}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
