import { useQuery, useQueryClient } from "@tanstack/react-query";
import { stamp } from "@tokuly/api";
import {
  patchStamp,
  refreshHoldings,
  stampKeys,
  stampQueries,
  stampTextChanges,
} from "@tokuly/core/stamps";
import { Heart, Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, ErrorNote, LoadFailed, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { Sortable } from "#/components/sortable";
import { toast } from "#/components/toast";
import { useWrite } from "#/features/session/use-write";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { libraryClient, NS, setFavorite } from "./data";
import { useStampMaker } from "./maker";
import { useStampMeta } from "./meta-form";
import { StampImage } from "./stamp-image";

/**
 * The person's own stamps, as the web's tab: made here out of a picture, opened with a tap to
 * name, mark or delete one, held and dragged into another order.
 */
export function PersonalStamps() {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const personal = useQuery(stampQueries.personal(libraryClient));
  const [opened, setOpened] = useState<stamp.Stamp>();
  const maker = useStampMaker({
    title: t("editor.personalTitle"),
    submitLabel: t("editor.personalSubmit"),
    send: (account, made) =>
      account.api.service(stamp.StampLibraryService).createPersonalStamp(made),
    done: () => {
      toast.success(t("toast.personalCreated"));
      void refreshHoldings(queryClient);
    },
  });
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
  const make = (label: string) => (
    <Button
      testID="stamp-make"
      size="sm"
      variant="lime"
      icon={<Plus size={16} color={INK_ON_BRIGHT} />}
      onPress={maker.open}
    >
      {label}
    </Button>
  );
  return (
    <>
      {stamps.length === 0 ? (
        <EmptyState
          emoji="✂️"
          title={t("library.personalEmpty")}
          body={t("library.personalEmptyBody")}
          action={make(t("library.makeFirst"))}
        />
      ) : (
        <ScrollView contentContainerClassName="gap-3 px-3 py-3">
          <View className="flex-row items-center gap-3">
            <Text className="flex-1 px-1 text-xs font-bold text-ink-soft">
              {t(stamps.length > 1 ? "library.personalHint" : "library.personalLead")}
            </Text>
            {make(t("library.make"))}
          </View>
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
      {maker.node}
      {opened && <PersonalStampSheet item={opened} onClose={() => setOpened(undefined)} />}
    </>
  );
}

/** One of the person's own stamps: its name and search words, the favourite mark, or its end. */
function PersonalStampSheet({ item, onClose }: { item: stamp.Stamp; onClose(): void }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const ref = item.stampRef;
  const stampId = ref?.id ?? "";
  // The stamp as it was when the sheet opened: a save sends only what differs from it.
  const [before] = useState({
    name: ref?.name ?? "",
    emoji: item.emoji,
    keywords: item.keywords.join(" "),
  });
  const [favorited, setFavorited] = useState(item.favorited);
  // Over an open sheet a toast is not seen: what went wrong stands above the button.
  const [problem, setProblem] = useState<string>();
  const failed = (error: unknown) => setProblem(errorMessage(error, { namespace: NS }));
  const save = useWrite({
    scope: "stamp-personal",
    namespace: NS,
    once: true,
    send: (account, changes: ReturnType<typeof stampTextChanges>) =>
      account.api.service(stamp.StampLibraryService).updatePersonalStamp({ stampId, ...changes }),
    done: ({ stamp: saved }) => {
      if (saved) patchStamp(queryClient, stampId, saved);
      void refreshHoldings(queryClient);
      onClose();
      toast.success(t("toast.renamed"));
    },
    failed: (error) => setProblem(form.refuse(error)),
  });
  const remove = useWrite({
    scope: "stamp-personal",
    namespace: NS,
    once: true,
    send: (account, _asked: undefined) =>
      account.api.service(stamp.StampLibraryService).deletePersonalStamp({ stampId }),
    done: () => {
      void refreshHoldings(queryClient);
      onClose();
      toast.success(t("toast.deleted"));
    },
    failed,
  });
  const busy = save.isPending || remove.isPending;
  const form = useStampMeta(before);
  const changes = stampTextChanges(before, form.meta);
  const mark = async () => {
    setProblem(undefined);
    setFavorited(!favorited);
    try {
      await setFavorite(queryClient, stampId, !favorited);
    } catch (error) {
      setFavorited(favorited);
      failed(error);
    }
  };
  return (
    <Sheet visible onClose={onClose} dismissible={!busy} testID="personal-stamp">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        {ref && (
          <View className="items-center rounded-card bg-surface-2 py-4">
            <StampImage stamp={ref} size={136} />
          </View>
        )}
        {form.fields(!busy)}
        <View className="flex-row flex-wrap justify-center gap-2">
          <Button
            testID="personal-favorite"
            size="sm"
            variant="secondary"
            icon={
              <Heart
                size={16}
                color={favorited ? colors.pink : colors.ink}
                fill={favorited ? colors.pink : "none"}
              />
            }
            disabled={busy}
            onPress={() => void mark()}
          >
            {t(favorited ? "stamp.unfavorite" : "stamp.favorite")}
          </Button>
          <Button
            testID="personal-delete"
            size="sm"
            variant="ghost"
            tint="danger"
            icon={<Trash2 size={16} color={colors.danger} />}
            disabled={busy}
            loading={remove.isPending}
            onPress={() => {
              setProblem(undefined);
              remove.ask(
                {
                  title: t("stamp.deleteTitle"),
                  description: t("stamp.deleteBody"),
                  confirmLabel: t("common:actions.delete"),
                  danger: true,
                },
                undefined,
              );
            }}
          >
            {t("common:actions.delete")}
          </Button>
        </View>
        {problem && <ErrorNote>{problem}</ErrorNote>}
        <Button
          testID="personal-save"
          block
          disabled={form.wrong || busy || Object.keys(changes).length === 0}
          loading={save.isPending}
          onPress={() => {
            setProblem(undefined);
            save.write(changes);
          }}
        >
          {t("common:actions.save")}
        </Button>
      </ScrollView>
    </Sheet>
  );
}
