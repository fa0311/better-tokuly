import { useQueryClient } from "@tanstack/react-query";
import { putConversation } from "@tokuly/core/chat";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { openTargets, type Target, TargetPicker } from "./target-picker";

/**
 * Finds the one chat something goes on in (what another app shared), as the web's `PickChat`:
 * the conversations and friends of `TargetPicker`. `onPicked` gets the conversation, opened first
 * where the two never talked.
 */
export function FindChat({
  open,
  onClose,
  onPicked,
}: {
  open: boolean;
  onClose(): void;
  onPicked(conversationId: string): Promise<void>;
}) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const [picked, setPicked] = useState<Target[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) setPicked([]);
  }, [open]);

  const pick = async () => {
    setBusy(true);
    try {
      const answer = await asAccount((account) => openTargets(account, picked));
      if (!answer) return;
      for (const conversation of answer.opened) putConversation(queryClient, conversation);
      const [id] = answer.conversationIds;
      if (!id) return;
      onClose();
      await onPicked(id);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet visible={open} onClose={onClose} dismissible={!busy} testID="find-chat" height={0.75}>
      <View className="px-5 pb-2">
        <Heading>{t("shareIn.pick")}</Heading>
      </View>
      <TargetPicker testID="find" selected={picked} onChange={setPicked} limit={1} />
      <View className="px-4 pt-2">
        <Button
          block
          testID="find-open"
          loading={busy}
          disabled={picked.length !== 1}
          onPress={() => void pick()}
        >
          {t("shareIn.open")}
        </Button>
      </View>
    </Sheet>
  );
}
