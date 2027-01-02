import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { stamp } from "@tokuly/api";
import { packChanged, STAMP_META_FIELDS, stampTextChanges } from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { Crown, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { changedFrom, savedWhole, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS } from "../data";
import { StampMetaFields } from "../meta-form";
import { StampImage } from "../stamp-image";
import { useStudioWrite } from "./data";

/** One stamp of a pack in a sheet: its name and search words, whether it is the cover, or its end. */
export function StampEditor({
  item,
  packId,
  openAs,
  locked,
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
  const stampId = ref?.id ?? "";
  const failed = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: NS }));
  };
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value, formApi }) => {
      try {
        const saved = await write((account) =>
          account.api
            .service(stamp.StampStudioService)
            .updateStamp({ stampId, ...stampTextChanges(changedFrom(formApi, opened), value) }),
        );
        if (!saved || savedWhole(formApi, value)) onClose();
        if (!saved) return;
        // The answer carries only the stamp: its pack is read again.
        void packChanged(queryClient, undefined);
        say(STAMPS_ANSWERS, "toast.renamed");
      } catch (error) {
        showRefusal(formApi, error, STAMP_META_FIELDS, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const typed = useStore(
    form.store,
    (state) => Object.keys(stampTextChanges(changedFrom(form, opened), state.values)).length > 0,
  );
  const changed =
    (said: "toast.coverSet" | "toast.stampRemoved", close: boolean) =>
    (answer: { pack?: stamp.Pack } | undefined) => {
      if (close) onClose();
      if (!answer) return;
      void packChanged(queryClient, answer.pack, openAs);
      say(STAMPS_ANSWERS, said);
    };
  const cover = useMutation({
    mutationFn: () =>
      write((account) =>
        account.api.service(stamp.StampStudioService).updatePack({ packId, coverStampId: stampId }),
      ),
    // What was typed is still to be saved.
    onSuccess: changed("toast.coverSet", !typed),
    onError: failed,
  });
  const remove = useMutation({
    mutationFn: () =>
      write((account) => account.api.service(stamp.StampStudioService).removeStamp({ stampId })),
    onSuccess: changed("toast.stampRemoved", true),
    onError: failed,
  });
  const askRemove = () =>
    void confirm({
      title: t("studio.pack.removeStampTitle"),
      description: t("studio.pack.removeStampBody"),
      confirmLabel: t("studio.pack.removeStamp"),
      danger: true,
      send: () => remove.mutateAsync(),
    });

  const busy = submitting || cover.isPending || remove.isPending;

  return (
    <Sheet visible onClose={onClose} dismissible={!busy} testID="stamp-editor">
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
        footer={
          !locked && (
            <form.AppForm>
              <form.SubmitButton
                testID="stamp-save"
                block
                disabled={cover.isPending || remove.isPending}
              >
                {t("common:actions.save")}
              </form.SubmitButton>
            </form.AppForm>
          )
        }
      >
        <Heading level={3} centered>
          {t("studio.pack.editStamp")}
        </Heading>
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
        {locked && (
          <Text className="pb-4 text-center text-sm font-bold text-ink-soft">
            {t("studio.pack.lockedInReview")}
          </Text>
        )}
        {/* Nothing is typed while an answer is awaited: the sheet closes with it. */}
        {!locked && <StampMetaFields form={form} sending={busy} />}
        {!locked && (
          <View className="flex-row flex-wrap justify-center gap-2">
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
            <Button
              testID="stamp-remove"
              size="sm"
              variant="ghost"
              tint="danger"
              icon={<Trash2 size={16} color={colors["word-danger"]} />}
              disabled={busy}
              loading={remove.isPending}
              onPress={askRemove}
            >
              {t("studio.pack.removeStamp")}
            </Button>
          </View>
        )}
      </FormScrollView>
    </Sheet>
  );
}
