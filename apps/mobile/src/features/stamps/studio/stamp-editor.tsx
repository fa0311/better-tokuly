import { useMutation, useQueryClient } from "@tanstack/react-query";
import { stamp } from "@tokuly/api";
import { packChanged, STAMP_META_FIELDS, stampTextChanges } from "@tokuly/core/stamps";
import { stampEmojiRule, stampKeywordsRule, stampNameRule } from "@tokuly/core/stamps/rules";
import { Crown, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { refusal, ruleProblem } from "#/lib/field-error";
import { useTheme } from "#/lib/theme";
import { NS } from "../data";
import { StampImage } from "../stamp-image";
import { useStudioWrite } from "./data";

type MetaField = (typeof STAMP_META_FIELDS)[keyof typeof STAMP_META_FIELDS];
const RULES = { name: stampNameRule, emoji: stampEmojiRule, keywords: stampKeywordsRule };

/** One stamp of a pack in a sheet: its name and search words, whether it is the cover, or its end. */
export function StampEditor({
  item,
  packId,
  openAs,
  locked,
  fixed,
  isCover,
  allPending,
  onClose,
}: {
  item: stamp.Stamp;
  packId: string;
  /** The id the page was opened by, whose cache holds the pack. */
  openAs: string;
  /** The pack is in review: nothing can be changed. */
  locked: boolean;
  /** Published by someone the store takes nothing from: the stamp can only be taken out. */
  fixed: boolean;
  isCover: boolean;
  /** Every stamp of the pack awaits review, so saying it of this one tells nothing. */
  allPending: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const write = useStudioWrite();
  const [ref] = useState(item.stampRef);
  // The stamp as it was when the sheet opened: a save sends only what differs from it.
  const [opened] = useState({
    name: ref?.name ?? "",
    emoji: item.emoji,
    keywords: item.keywords.join(" "),
  });
  const [meta, setMeta] = useState(opened);
  const changes = stampTextChanges(opened, meta);
  const [refused, setRefused] = useState<{ field: MetaField; message: string }>();
  const stampId = ref?.id ?? "";
  const failed = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: NS }));
  };

  const save = useMutation({
    mutationFn: () =>
      write(async (account) => {
        await account.api.service(stamp.StampStudioService).updateStamp({
          stampId,
          ...changes,
        });
        return true;
      }),
    onSuccess: (saved) => {
      onClose();
      if (!saved) return;
      // The answer carries only the stamp: its pack is read again.
      void packChanged(queryClient, undefined);
      toast.success(t("toast.renamed"));
    },
    onError: (error) => {
      const { field, message } = refusal(error, STAMP_META_FIELDS, NS);
      if (field) setRefused({ field, message });
      else toast.error(message);
    },
  });
  const changed = (said: string, close: boolean) => (answer: { pack?: stamp.Pack } | undefined) => {
    if (close) onClose();
    if (!answer) return;
    void packChanged(queryClient, answer.pack, openAs);
    toast.success(said);
  };
  const cover = useMutation({
    mutationFn: () =>
      write((account) =>
        account.api.service(stamp.StampStudioService).updatePack({ packId, coverStampId: stampId }),
      ),
    // What was typed is still to be saved.
    onSuccess: changed(t("toast.coverSet"), Object.keys(changes).length === 0),
    onError: failed,
  });
  const remove = useMutation({
    mutationFn: () =>
      write((account) => account.api.service(stamp.StampStudioService).removeStamp({ stampId })),
    onSuccess: changed(t("toast.stampRemoved"), true),
    onError: failed,
  });
  const askRemove = () =>
    void confirm({
      title: t("studio.pack.removeStampTitle"),
      description: t("studio.pack.removeStampBody"),
      confirmLabel: t("studio.pack.removeStamp"),
      danger: true,
      onConfirm: () => remove.mutate(),
    });

  const busy = save.isPending || cover.isPending || remove.isPending;
  const field = (name: MetaField) => ({
    testID: `stamp-${name}`,
    label: t(`meta.${name}`),
    value: meta[name],
    // Nothing is typed while an answer is awaited: the sheet closes with it.
    editable: !busy,
    onChangeText: (text: string) => {
      if (refused?.field === name) setRefused(undefined);
      setMeta((current) => ({ ...current, [name]: text }));
    },
    error:
      ruleProblem(RULES[name], meta[name], NS) ??
      (refused?.field === name ? refused.message : undefined),
  });
  const wrong = (Object.keys(RULES) as MetaField[]).some((name) =>
    ruleProblem(RULES[name], meta[name], NS),
  );

  return (
    <Sheet visible onClose={onClose} dismissible={!busy} testID="stamp-editor">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {t("studio.pack.editStamp")}
        </Text>
        {ref && (
          <View className="items-center rounded-card bg-surface-2 py-4">
            <StampImage stamp={ref} size={136} />
          </View>
        )}
        {item.pendingReview && !allPending && (
          <Text className="overflow-hidden rounded-2xl bg-sun px-3 py-2 text-center text-sm font-bold text-[#17122b]">
            {t("studio.pack.stampPending")}
          </Text>
        )}
        {(locked || fixed) && (
          <Text className="pb-4 text-center text-sm font-bold text-ink-soft">
            {t(locked ? "studio.pack.lockedInReview" : "studio.pack.lockedKept")}
          </Text>
        )}
        {!locked && !fixed && (
          <>
            <TextField {...field("name")} placeholder={t("meta.namePlaceholder")} />
            <TextField {...field("emoji")} placeholder="😆" maxLength={16} />
            <TextField
              {...field("keywords")}
              placeholder={t("meta.keywordsPlaceholder")}
              maxLength={200}
              autoCapitalize="none"
              hint={t("meta.hint")}
            />
          </>
        )}
        {!locked && (
          <View className="flex-row flex-wrap justify-center gap-2">
            {!fixed && (
              <Button
                testID="stamp-cover"
                size="sm"
                variant="ghost"
                icon={<Crown size={16} color={colors.ink} />}
                disabled={isCover || busy}
                loading={cover.isPending}
                onPress={() => cover.mutate()}
              >
                {t(isCover ? "studio.pack.isCover" : "studio.pack.setCover")}
              </Button>
            )}
            <Button
              testID="stamp-remove"
              size="sm"
              variant="ghost"
              tint="danger"
              icon={<Trash2 size={16} color={colors.danger} />}
              disabled={busy}
              loading={remove.isPending}
              onPress={askRemove}
            >
              {t("studio.pack.removeStamp")}
            </Button>
          </View>
        )}
        {!locked && !fixed && (
          <Button
            testID="stamp-save"
            block
            disabled={wrong || busy}
            loading={save.isPending}
            onPress={() => save.mutate()}
          >
            {t("common:actions.save")}
          </Button>
        )}
      </ScrollView>
    </Sheet>
  );
}
