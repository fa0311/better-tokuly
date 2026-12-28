import type { ask } from "@tokuly/api";
import {
  type AnswerCard,
  answerShareUrl,
  type BoxCard,
  boxShareUrl,
  CARD_HEIGHT,
  CARD_WIDTH,
} from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { ownAddress } from "@tokuly/core/hosts";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import { Download, Link2, Send, Share2 } from "lucide-react-native";
import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { useNameOf } from "#/components/identity";
import { askPermission } from "#/components/permission";
import { type PictureHandle, pictureFile } from "#/components/picture-file";
import { Sheet } from "#/components/sheet";
import { useMe } from "#/features/session/store";
import { copyAndSay } from "#/lib/clipboard";
import { SERVER_URL } from "#/lib/config";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { addToGallery } from "#/platform/gallery";
import { CardPicture } from "./card-picture";
import { useSettings } from "./data";

/** Everything of a card except the QR choice, which the sheet offers itself. */
type Shared = Omit<BoxCard, "withQr"> | AnswerCard;

/**
 * The share sheet of a question box or of one answer, as the web's: the link, and its picture for
 * stories, to save, to hand to another app, or the link to send to a friend in chat.
 */
function ShareSheet({ card, title, onClose }: { card: Shared; title: string; onClose(): void }) {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const picture = useRef<PictureHandle>(null);
  const [withQr, setWithQr] = useState(true);
  const [busy, setBusy] = useState<"save" | "share" | null>(null);

  const withFile = async (kind: "save" | "share", use: (uri: string) => Promise<unknown>) => {
    if (!picture.current || busy) return;
    setBusy(kind);
    try {
      await use(
        await pictureFile(picture.current, `tokuly-${card.handle}.png`, {
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
        }),
      );
    } catch {
      say(ASK_ANSWERS, "share.imageFailed");
    } finally {
      setBusy(null);
    }
  };
  const save = async () => {
    if (!(await askPermission("savePhotos"))) return;
    await withFile("save", async (uri) => {
      await addToGallery(uri);
      say(ASK_ANSWERS, "share.saved");
    });
  };
  const toChat = () => {
    onClose();
    router.push({
      pathname: "/share-chat",
      params: { url: card.url, title: card.kind === "box" ? card.prompt : card.question },
    });
  };
  return (
    <Sheet visible onClose={onClose} testID="ask-share-sheet">
      <ScrollView contentContainerClassName="gap-3 px-4 pb-6">
        <Text accessibilityRole="header" className="text-lg font-black text-ink">
          {title}
        </Text>
        <Text className="text-sm text-ink-soft">{t("share.lead")}</Text>
        <View className="self-center overflow-hidden rounded-2xl">
          <CardPicture
            ref={picture}
            card={card.kind === "box" ? { ...card, withQr } : card}
            width={176}
            label={t("share.imageAlt")}
          />
        </View>
        {card.kind === "box" && (
          <View className="-mx-4">
            <SwitchRow
              testID="ask-share-qr"
              label={t("share.qr")}
              value={withQr}
              onChange={setWithQr}
            />
          </View>
        )}
        <Text
          testID="ask-share-url"
          numberOfLines={1}
          className="rounded-2xl bg-surface-2 px-3 py-2.5 text-sm font-bold text-ink-soft"
        >
          {ownAddress(card.url)}
        </Text>
        <Button
          testID="ask-share-copy"
          block
          icon={<Link2 size={18} color={colors["on-brand"]} />}
          onPress={() => void copyAndSay(card.url, "engagement:share.copied")}
        >
          {t("share.copy")}
        </Button>
        <Button
          testID="ask-share-image"
          block
          variant="lime"
          icon={<Share2 size={18} color={INK_ON_BRIGHT} />}
          loading={busy === "share"}
          onPress={() =>
            void withFile("share", (uri) =>
              Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: title }),
            )
          }
        >
          {t("share.shareImage")}
        </Button>
        <Button
          testID="ask-share-save"
          block
          variant="secondary"
          icon={<Download size={18} color={colors.ink} />}
          loading={busy === "save"}
          onPress={() => void save()}
        >
          {t("share.save")}
        </Button>
        <Button
          testID="ask-share-chat"
          block
          variant="secondary"
          icon={<Send size={18} color={colors.ink} />}
          onPress={toChat}
        >
          {t("share.toChat")}
        </Button>
      </ScrollView>
    </Sheet>
  );
}

/** The share sheet of one published answer. */
export function AnswerShareSheet({
  question,
  onClose,
}: {
  question: ask.Question;
  onClose(): void;
}) {
  const { t } = useTranslation("ask");
  const nameOf = useNameOf();
  const handle = question.owner?.handle ?? "";
  return (
    <ShareSheet
      title={t("share.answerTitle")}
      onClose={onClose}
      card={{
        kind: "answer",
        label:
          !question.anonymous && question.asker
            ? t("share.answerCardLabelSigned", { name: nameOf({ user: question.asker }) })
            : t("share.answerCardLabelAnonymous"),
        question: question.text,
        answer: question.answer?.text ?? "",
        handle,
        callToAction: t("share.answerCardCta"),
        url: answerShareUrl(handle, question.id, SERVER_URL),
      }}
    />
  );
}

/** Shares the viewer's own box: its public page, which needs no account to read. */
export function ShareBoxButton({ block }: { block?: boolean }) {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const share = useShareBox();
  return (
    <>
      <Button
        testID="ask-share"
        block={block}
        icon={<Share2 size={18} color={colors["on-brand"]} />}
        onPress={share.open}
      >
        {t("inbox.share")}
      </Button>
      {share.sheet}
    </>
  );
}

/** The share sheet of one's own box; `sheet` is rendered once beside what opens it. */
export function useShareBox(): { open(): void; sheet: ReactNode } {
  const { t } = useTranslation("ask");
  const handle = useMe()?.user?.handle ?? "";
  const prompt = useSettings().data?.boxPrompt;
  const [open, setOpen] = useState(false);
  return {
    open: () => setOpen(true),
    sheet: open && (
      <ShareSheet
        title={t("share.title")}
        onClose={() => setOpen(false)}
        card={{
          kind: "box",
          label: t("share.cardLabel"),
          prompt: prompt || t("settings.promptPlaceholder"),
          handle,
          callToAction: t("share.cardCta"),
          url: boxShareUrl(handle, SERVER_URL),
        }}
      />
    ),
  };
}
