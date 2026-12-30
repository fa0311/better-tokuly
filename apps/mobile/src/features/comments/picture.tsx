import { type common, create, media } from "@tokuly/api";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";
import { OwnPicture } from "#/components/being-checked";
import { MediaViewer } from "#/features/media/viewer";
import { pictureUrl } from "#/lib/picture";

/** The highest a comment's picture is drawn, as on the web. */
const HEIGHT = 240;

/** The room of the picture, known before it loads and kept while it is withheld. */
function pictureBox({ width, height }: common.Image) {
  if (!width || !height) return { width: HEIGHT, aspectRatio: 1 };
  return { width: width * Math.min(1, HEIGHT / height), aspectRatio: width / height };
}

/** A comment's picture in its own shape; tapped, it opens full screen. */
export function CommentPicture({ image, mine }: { image: common.Image; mine: boolean }) {
  const { t } = useTranslation("comments");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        testID="comment-picture"
        accessibilityRole="imagebutton"
        accessibilityLabel={t("item.openImage")}
        onPress={() => setOpen(true)}
        className="mt-1.5 max-w-full overflow-hidden rounded-2xl bg-surface-3"
        style={pictureBox(image)}
      >
        <OwnPicture
          image={image}
          mine={mine}
          source={pictureUrl(image, HEIGHT)}
          contentFit="cover"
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
        // Keeping a picture is offered for messages and notes; a comment's is only looked at.
        said={() => undefined}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
