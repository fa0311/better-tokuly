import { durationLimit } from "@tokuly/core/errors";
import { MEDIA_ANSWERS } from "@tokuly/core/media/answers";
import { Camera, Images } from "lucide-react-native";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActionSheet } from "#/components/action-sheet";
import { FullScreenModal } from "#/components/full-screen-modal";
import { toast } from "#/components/toast";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { CameraScreen } from "./camera-screen";
import { PictureEditor } from "./editor-screen";
import { pickFromLibrary } from "./pick";
import type { LocalMedia } from "./posts";
import { aspectShape, type MediaRules, toolsFor } from "./rules";
import { useTrimmer } from "./trim-screen";

export interface AddMediaOptions {
  rules: MediaRules;
  /**
   * What was taken or chosen, edited, within the rules, for the account that opened the sheet
   * (still the active one, on a screen still open: what comes back after another account took
   * over is dropped).
   */
  onAdd(media: [LocalMedia, ...LocalMedia[]], account: Account): void;
}

export interface AddMedia {
  /** Opens the add-media sheet: 撮る, ライブラリから選ぶ. */
  open(): void;
  /** Opens the camera straight away (a surface's own camera button). */
  openCamera(): void;
  /** Opens the library straight away. */
  openLibrary(): void;
  /** The sheet, the camera, the editor and the trimmer: render it once, anywhere. */
  node: ReactNode;
}

type EditorAnswer = LocalMedia | "skip" | "skipRest" | null;

/**
 * The one way to add media on every surface of the app, as on the web (docs/develop/ui.md,
 * "Adding media"): a sheet offering 撮る (the camera, with zoom) and ライブラリから選ぶ, with the
 * surface's limits shown before choosing; pictures go through the editor (turn, cut to the
 * frame, cut out of the background; skippable), videos longer than the limit through the trimmer, then to `onAdd`.
 */
export function useAddMedia({ rules, onAdd }: AddMediaOptions): AddMedia {
  const { t, i18n } = useTranslation("media");
  const { colors } = useTheme();
  const limits = useLimitsText(rules);
  const [sheet, setSheet] = useState(false);
  const [camera, setCamera] = useState(false);
  const [editing, setEditing] = useState<{
    picture: LocalMedia;
    cutout: boolean;
    index: number;
    count: number;
    resolve(answer: EditorAnswer): void;
  } | null>(null);
  const trimmer = useTrimmer();
  const account = useRef<Account | null>(null);
  const closed = useRef(false);
  useEffect(() => {
    closed.current = false;
    return () => {
      closed.current = true;
    };
  }, []);

  const begin = () => {
    account.current = currentAccount() ?? null;
    return account.current !== null;
  };
  const stillHere = (owner: Account) => !closed.current && isActive(owner);

  const edit = (picture: LocalMedia, cutout: boolean, index: number, count: number) =>
    new Promise<EditorAnswer>((resolve) => setEditing({ picture, cutout, index, count, resolve }));
  const answer = (value: EditorAnswer) => {
    editing?.resolve(value);
    setEditing(null);
  };

  /** Checks what came back against the rules, edits it, and hands it on. */
  const take = async (incoming: LocalMedia[]) => {
    const owner = account.current;
    if (!owner || !stillHere(owner) || incoming.length === 0) return;
    const usable = incoming.filter((media) => rules.kinds.includes(media.kind));
    if (usable.length < incoming.length) say(MEDIA_ANSWERS, "add.wrongKind");
    const room = Math.max(0, rules.max);
    if (usable.length > room) say(MEDIA_ANSWERS, "add.tooMany", { count: room });
    const kept = usable.slice(0, room);
    const done: LocalMedia[] = [];
    let editRest = true;
    for (const [index, media] of kept.entries()) {
      const tools = toolsFor(rules, media);
      if (media.kind === "video") {
        const limit = rules.maxVideoSeconds;
        if (limit && media.duration !== undefined && media.duration > limit + 0.5) {
          // Too long for the surface: cut it here, or leave it out.
          if (!tools.includes("trim")) {
            say(MEDIA_ANSWERS, "add.tooLong", { limit: durationLimit(i18n, limit) });
            continue;
          }
          const trimmed = await trimmer.trim(media, limit);
          if (trimmed) done.push(trimmed);
          continue;
        }
        done.push(media);
        continue;
      }
      if (!editRest || !tools.includes("crop")) {
        done.push(media);
        continue;
      }
      const edited = await edit(media, tools.includes("cutout"), index, kept.length);
      if (edited === null) return;
      if (edited === "skipRest") editRest = false;
      done.push(typeof edited === "string" ? media : edited);
    }
    const [first, ...rest] = done;
    if (first && stillHere(owner)) onAdd([first, ...rest], owner);
  };

  const fromLibrary = async () => {
    if (!begin()) return;
    const kinds = rules.kinds.map((kind): "images" | "videos" =>
      kind === "image" ? "images" : "videos",
    );
    const result = await pickFromLibrary({ kinds, limit: Math.max(1, rules.max) });
    if (!result) return;
    await take(result.media);
  };
  const openLibrary = () =>
    void fromLibrary().catch((error: unknown) => toast.error(errorMessage(error)));
  const openCamera = () => {
    if (begin()) setCamera(true);
  };

  const video = rules.kinds.includes("video");
  const node = (
    <>
      <ActionSheet
        visible={sheet}
        onClose={() => setSheet(false)}
        title={t("add.title")}
        description={limits}
        actions={[
          {
            key: "take",
            label: `${t("add.take")} · ${t(video ? "add.takeMedia" : "add.takePhoto")}`,
            icon: <Camera color={colors.ink} size={22} />,
            onPress: openCamera,
          },
          {
            key: "library",
            label: t("add.library"),
            icon: <Images color={colors.ink} size={22} />,
            onPress: openLibrary,
          },
        ]}
      />
      <FullScreenModal visible={camera} onClose={() => setCamera(false)}>
        {camera && (
          <CameraScreen
            limitSeconds={rules.maxVideoSeconds ?? 60}
            photos={rules.kinds.includes("image")}
            photoOnly={!video}
            initialPosition={rules.facing}
            onChooseImage={() => {
              setCamera(false);
              openLibrary();
            }}
            onCapture={(media) => {
              setCamera(false);
              void take([media]).catch((error: unknown) => toast.error(errorMessage(error)));
            }}
            onClose={() => setCamera(false)}
          />
        )}
      </FullScreenModal>
      <FullScreenModal visible={editing !== null} onClose={() => answer(null)}>
        {editing && (
          <PictureEditor
            key={`${editing.index}-${editing.picture.uri}`}
            picture={editing.picture}
            aspect={rules.aspect}
            cutout={editing.cutout}
            index={editing.index}
            count={editing.count}
            onDone={(edited) => answer(edited)}
            onSkip={() => answer("skip")}
            onSkipRest={editing.count - editing.index > 1 ? () => answer("skipRest") : undefined}
            onCancel={() => answer(null)}
          />
        )}
      </FullScreenModal>
      {trimmer.element}
    </>
  );

  return {
    open: () => setSheet(true),
    openCamera,
    openLibrary,
    node,
  };
}

/** The surface's limits in one line: what, how many, how long, which frame (as on the web). */
export function useLimitsText(rules: MediaRules): string {
  const { t, i18n } = useTranslation("media");
  const kinds = rules.kinds.includes("video")
    ? rules.kinds.includes("image")
      ? t("add.limits.media")
      : t("add.limits.video")
    : t("add.limits.photo");
  const parts = [kinds, t("add.limits.count", { count: rules.max })];
  if (rules.kinds.includes("video") && rules.maxVideoSeconds)
    parts.push(t("add.limits.length", { limit: durationLimit(i18n, rules.maxVideoSeconds) }));
  if (rules.aspect) parts.push(t(`add.limits.${aspectShape(rules.aspect)}`));
  return parts.join(" · ");
}
