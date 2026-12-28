import { useQueryClient } from "@tanstack/react-query";
import { stamp } from "@tokuly/api";
import { refreshHoldings, stampKeys } from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text } from "react-native";
import { LoadFailed, Spinner } from "#/components/page";
import { Sortable } from "#/components/sortable";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { useWrite } from "#/features/session/use-write";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { NS, usePersonal } from "./data";
import { useStampMaker } from "./maker";
import { StampImage } from "./stamp-image";
import { StampSheet } from "./stamp-sheet";

/** Makes a stamp of the person's own out of a picture; `made` runs once it is there. */
export function usePersonalStampMaker(made?: () => void) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  return useStampMaker({
    title: t("editor.personalTitle"),
    submitLabel: t("editor.personalSubmit"),
    send: (account, stampMade) =>
      account.api.service(stamp.StampLibraryService).createPersonalStamp(stampMade),
    done: () => {
      say(STAMPS_ANSWERS, "toast.personalCreated");
      void refreshHoldings(queryClient);
      made?.();
    },
  });
}

/**
 * The person's own stamps, as the web's tab: made here out of a picture, opened with a tap to
 * name, mark or delete one, held and dragged into another order.
 */
export function PersonalStamps({
  maker,
}: {
  /** The maker, which the screen's header opens. */
  maker: ReturnType<typeof usePersonalStampMaker>;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const personal = usePersonal();
  const [opened, setOpened] = useState<stamp.Stamp>();
  const reorder = useWrite({
    scope: "stamp-personal-order",
    namespace: NS,
    send: (account, ordered: stamp.Stamp[]) =>
      account.api
        .service(stamp.StampLibraryService)
        .reorderPersonalStamps({ stampIds: ordered.map((item) => item.stampRef?.id ?? "") }),
    done: () => void queryClient.invalidateQueries({ queryKey: stampKeys.libraryHome }),
    failed: (error) => {
      toast.error(errorMessage(error, { namespace: NS }));
      void queryClient.invalidateQueries({ queryKey: stampKeys.personal });
    },
  });
  if (personal.isPending) return <Spinner />;
  if (personal.isLoadingError)
    return (
      <LoadFailed error={personal.error} retry={() => void personal.refetch()} namespace={NS} />
    );
  const stamps = personal.data ?? [];
  return (
    <>
      {stamps.length === 0 ? (
        <Nothing of="ownStamps" runs={{ makeStamp: maker.open }} />
      ) : (
        <ScrollView contentContainerClassName="gap-3 px-3 py-3">
          <Text className="px-1 text-xs font-bold text-ink-soft">
            {t(stamps.length > 1 ? "library.personalHint" : "library.personalLead")}
          </Text>
          <Sortable
            testID="stamp-personal"
            items={stamps}
            getKey={(item) => item.stampRef?.id ?? ""}
            onReorder={(ordered) => {
              queryClient.setQueryData(stampKeys.personal, ordered);
              reorder.write(ordered);
            }}
            columns={4}
            gap={4}
          >
            {(item) => (
              <Pressable
                testID={`stamp-personal-open-${item.stampRef?.id}`}
                accessibilityRole="button"
                accessibilityLabel={item.stampRef?.name || t("stamp.unnamed")}
                onPress={() => setOpened(item)}
                className="aspect-square items-center justify-center rounded-2xl active:bg-surface-2"
              >
                {item.stampRef && <StampImage stamp={item.stampRef} size={72} />}
              </Pressable>
            )}
          </Sortable>
        </ScrollView>
      )}
      {opened?.stampRef && (
        <StampSheet stamp={opened.stampRef} item={opened} onClose={() => setOpened(undefined)} />
      )}
    </>
  );
}
