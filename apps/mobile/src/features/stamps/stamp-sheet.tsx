import { useStore } from "@tanstack/react-form";
import { type UseQueryResult, useQuery, useQueryClient } from "@tanstack/react-query";
import { type common, stamp } from "@tokuly/api";
import {
  patchStamp,
  refreshHoldings,
  STAMP_META_FIELDS,
  stampKeys,
  stampQueries,
  stampTextChanges,
} from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { ChevronRight, Download, Heart, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { refuseFields, useAppForm, useSubmitting } from "#/components/form";
import { Gone, LoadFailed, NotRead, notRead, Skeleton } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { useWrite } from "#/features/session/use-write";
import { errorMessage, notThere } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { NS, setFavorite, storeClient } from "./data";
import { StampMetaFields } from "./meta-form";
import { openPack, PackCover, PriceTag, useCreatorName } from "./parts";
import { StampImage } from "./stamp-image";

/**
 * A stamp opened large, as the web's `StampSheet`: with the favourite mark, "save" when the person
 * does not have it yet, and the pack it is from. One of their own has its name and search words
 * here, and its end. Opened from a grid it is the grid's own row (`item`); one that was sent
 * (`SentStamp`) is known by its reference only, and the rest is read here. Rendered while a stamp
 * is open.
 */
export function StampSheet({
  stamp: ref,
  item: known,
  inPack = false,
  onLeave,
  onClose,
}: {
  stamp: common.StampRef;
  /** The stamp as the grid it was opened from holds it. */
  item?: stamp.Stamp;
  /** Opened on its pack's page: the pack is not offered again. */
  inPack?: boolean;
  /** The person went on to the pack: what the sheet was opened over closes too. */
  onLeave?(): void;
  onClose(): void;
}) {
  // The row says what the stamp looks like; whether it can be saved, and its pack, are read here.
  const read = useQuery({
    ...stampQueries.stamp(storeClient, ref.id),
    staleTime: 0,
    enabled: !(known && isOwn(known)),
  });
  // Whether the person made it decides what the sheet is: not known yet of a sent stamp without a
  // pack, and the sheet waits with it instead of turning into another one.
  const item = known ?? read.data?.stamp;
  const [busy, setBusy] = useState(false);
  return (
    <Sheet visible onClose={onClose} dismissible={!busy} testID="stamp-sheet">
      {item && isOwn(item) ? (
        <PersonalStamp item={item} onBusy={setBusy} onClose={onClose} />
      ) : !item && !ref.packId && notRead(read) ? (
        <NotRead
          compact
          query={read}
          namespace={NS}
          loading={
            <View className="items-center gap-4 px-2 pt-1 pb-2">
              <Skeleton className="size-48 rounded-card" />
              <Skeleton className="h-11 w-56 rounded-full" />
            </View>
          }
        />
      ) : (
        <OthersStamp
          stamp={ref}
          item={item}
          read={read}
          inPack={inPack}
          onBusy={setBusy}
          onLeave={onLeave}
          onClose={onClose}
        />
      )}
    </Sheet>
  );
}

/** One the person made. */
const isOwn = (item: stamp.Stamp) => item.personal && item.usable;

/** Tells the sheet while a change is on its way: it cannot be put away then. */
function useBusy(busy: boolean, onBusy: (busy: boolean) => void): void {
  useEffect(() => {
    onBusy(busy);
    return () => onBusy(false);
  }, [busy, onBusy]);
}

/** Marks the stamp as a favourite or takes the mark off, at once. */
function FavoriteButton({
  item,
  disabled,
  onProblem,
}: {
  item: stamp.Stamp;
  disabled: boolean;
  /** What went wrong, or `undefined` when it is tried anew: over an open sheet it stands in the sheet. */
  onProblem(problem: string | undefined): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [favorited, setFavorited] = useState(item.favorited);
  const mark = async () => {
    onProblem(undefined);
    setFavorited(!favorited);
    try {
      await setFavorite(queryClient, item.stampRef?.id ?? "", !favorited);
    } catch (error) {
      setFavorited(favorited);
      onProblem(errorMessage(error, { namespace: NS }));
    }
  };
  return (
    <Button
      testID="stamp-favorite"
      size="sm"
      variant="secondary"
      icon={
        <Heart
          size={16}
          color={favorited ? colors.pink : colors.ink}
          fill={favorited ? colors.pink : "none"}
        />
      }
      disabled={disabled}
      onPress={() => void mark()}
    >
      {t(favorited ? "stamp.unfavorite" : "stamp.favorite")}
    </Button>
  );
}

/** A stamp of a pack, or one somebody else made. */
function OthersStamp({
  stamp: ref,
  item,
  read,
  inPack,
  onBusy,
  onLeave,
  onClose,
}: {
  stamp: common.StampRef;
  /** Not there until it is read, for a stamp that was sent. */
  item: stamp.Stamp | undefined;
  read: UseQueryResult<stamp.GetStampResponse>;
  inPack: boolean;
  onBusy(busy: boolean): void;
  onLeave?(): void;
  onClose(): void;
}) {
  const creatorName = useCreatorName();
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const stampId = ref.id;
  const pack = read.data?.pack;
  const [problem, setProblem] = useState<string>();
  const save = useWrite({
    scope: "stamp-save",
    namespace: NS,
    once: true,
    send: (account, _asked: undefined) =>
      account.api.service(stamp.StampLibraryService).saveStamp({ stampId }),
    done: ({ outcome, pack: from }) => {
      void refreshHoldings(queryClient);
      void queryClient.invalidateQueries({ queryKey: stampKeys.stamp(stampId) });
      // Paid since it was opened: its page asks for the coins.
      if (outcome === stamp.SaveOutcome.PURCHASE_REQUIRED) {
        if (from) leaveTo(from);
        return;
      }
      onClose();
      if (outcome === stamp.SaveOutcome.PACK_INSTALLED)
        say(STAMPS_ANSWERS, "toast.savedPack", { name: from?.name ?? "" });
      else if (outcome === stamp.SaveOutcome.SAVED_AS_PERSONAL)
        say(STAMPS_ANSWERS, "toast.savedPersonal");
      else say(STAMPS_ANSWERS, "toast.alreadySaved");
    },
    failed: (error) => setProblem(errorMessage(error, { namespace: NS })),
  });
  const leaveTo = (to: stamp.PackSummary) => {
    onClose();
    onLeave?.();
    openPack(to);
  };
  useBusy(save.isPending, onBusy);
  if (read.isLoadingError && notThere(read.error)) return <Gone compact />;
  return (
    <ScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2">
      <Text accessibilityRole="header" className="text-center text-lg font-black text-ink">
        {ref.name || t("stamp.unnamed")}
      </Text>
      <View className="items-center rounded-card bg-surface-2 py-6">
        <StampImage stamp={ref} size={192} />
      </View>
      {item && (item.emoji !== "" || item.keywords.length > 0) && (
        <View className="flex-row flex-wrap justify-center gap-1.5">
          {[item.emoji, ...item.keywords].filter(Boolean).map((word) => (
            <Text
              key={word}
              className="rounded-full bg-surface-2 px-3 py-1 text-xs font-bold text-ink-soft"
            >
              {word}
            </Text>
          ))}
        </View>
      )}
      {item?.usable && (
        <View className="flex-row justify-center">
          <FavoriteButton item={item} disabled={save.isPending} onProblem={setProblem} />
        </View>
      )}
      {item?.personal && (
        <Text className="text-center text-sm text-ink-soft">{t("stamp.personalOfOther")}</Text>
      )}
      <FormError>{problem}</FormError>
      {read.isPending && !inPack && <Skeleton className="h-20 w-full rounded-card" />}
      {read.isLoadingError && (
        <LoadFailed compact error={read.error} retry={() => void read.refetch()} namespace={NS} />
      )}
      {read.data?.canSave && (
        <Button
          testID="stamp-save"
          variant="lime"
          block
          icon={<Download size={18} color={INK_ON_BRIGHT} />}
          loading={save.isPending}
          onPress={() => {
            setProblem(undefined);
            save.write(undefined);
          }}
        >
          {t("stamp.save")}
        </Button>
      )}
      {pack && !inPack && (
        <Pressable
          testID="stamp-pack-open"
          accessibilityRole="link"
          accessibilityLabel={pack.name}
          disabled={save.isPending}
          onPress={() => leaveTo(pack)}
          className="flex-row items-center gap-3 rounded-card border-2 border-line p-3 active:bg-surface-2"
        >
          <PackCover pack={pack} size={56} />
          <View className="min-w-0 flex-1 gap-0.5">
            <Text numberOfLines={1} className="font-black text-ink">
              {pack.name}
            </Text>
            <Text numberOfLines={1} className="text-xs text-ink-soft">
              {creatorName(t, pack)}
            </Text>
            <PriceTag pack={pack} />
          </View>
          <ChevronRight size={20} color={colors["ink-faint"]} />
        </Pressable>
      )}
    </ScrollView>
  );
}

/** One of the person's own stamps: its name and search words, the favourite mark, or its end. */
function PersonalStamp({
  item,
  onBusy,
  onClose,
}: {
  item: stamp.Stamp;
  onBusy(busy: boolean): void;
  onClose(): void;
}) {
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
      say(STAMPS_ANSWERS, "toast.renamed");
    },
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
      say(STAMPS_ANSWERS, "toast.deleted");
    },
    failed,
  });
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      setProblem(undefined);
      try {
        await save.send(stampTextChanges(before, value));
      } catch (error) {
        setProblem(refuseFields(formApi, error, STAMP_META_FIELDS, NS));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const busy = submitting || remove.isPending;
  const unchanged = useStore(
    form.store,
    (state) => Object.keys(stampTextChanges(before, state.values)).length === 0,
  );
  useBusy(busy, onBusy);
  return (
    <FormScrollView testID="personal-stamp" contentContainerClassName="gap-4 px-2 pt-1 pb-2">
      {ref && (
        <View className="items-center rounded-card bg-surface-2 py-4">
          <StampImage stamp={ref} size={136} />
        </View>
      )}
      <StampMetaFields form={form} sending={busy} />
      <View className="flex-row flex-wrap justify-center gap-2">
        <FavoriteButton item={item} disabled={busy} onProblem={setProblem} />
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
      <FormError>{problem}</FormError>
      <form.AppForm>
        <form.SubmitButton testID="personal-save" block disabled={remove.isPending || unchanged}>
          {t("common:actions.save")}
        </form.SubmitButton>
      </form.AppForm>
    </FormScrollView>
  );
}
