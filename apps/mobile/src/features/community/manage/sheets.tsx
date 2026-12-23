import { community, toMillis } from "@tokuly/api";
import { currentText, STAFF_REASON_LENGTH } from "@tokuly/core/community";
import { Eye } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ConfirmDialog } from "#/components/confirm";
import { UserRow } from "#/components/identity";
import { LoadFailed, Skeleton } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { NS, useContentHistory } from "../data";
import { Notice, RoleChip, useWhen } from "../parts";
import { useStaffWrite } from "./write";

/** A refusal inside a sheet, above its button: a toast is drawn under an open sheet. */
export function SheetError({ children, testID }: { children?: string; testID: string }) {
  if (!children) return null;
  return (
    <Text
      testID={testID}
      accessibilityLiveRegion="polite"
      className="text-center text-sm font-bold text-danger"
    >
      {children}
    </Text>
  );
}

/**
 * A question of the staff that takes a reason (a removal, a timeout, a ban), as the web's
 * `ReasonDialog`. A refusal is said in it. Mounted for one question.
 */
export function ReasonDialog({
  title,
  description,
  confirmLabel,
  required,
  danger = true,
  loading,
  error,
  onConfirm,
  onClose,
  children,
  testID,
}: {
  title: string;
  description?: string;
  confirmLabel: string;
  /** The reason must be given. */
  required?: boolean;
  danger?: boolean;
  loading: boolean;
  error?: string;
  onConfirm(reason: string): void;
  onClose(): void;
  /** More fields above the reason (a duration). */
  children?: ReactNode;
  testID: string;
}) {
  const { t } = useTranslation(NS);
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState(false);
  return (
    <ConfirmDialog
      open
      testID={testID}
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      danger={danger}
      loading={loading}
      onConfirm={() => {
        if (required && !reason.trim()) setMissing(true);
        else onConfirm(reason.trim());
      }}
    >
      {children}
      <TextField
        testID={`${testID}-reason`}
        label={required ? t("reason.required") : t("reason.optional")}
        value={reason}
        maxLength={STAFF_REASON_LENGTH}
        error={missing ? t("reason.missing") : undefined}
        editable={!loading}
        multiline
        onChangeText={(text) => {
          setReason(text);
          setMissing(false);
        }}
      />
      <SheetError testID={`${testID}-error`}>{error}</SheetError>
    </ConfirmDialog>
  );
}

/**
 * Looking up who wrote an anonymous post. The staff member gives a reason; the lookup is logged and
 * announced to the rest of the staff. The answer is shown here once and kept nowhere: it lives in
 * this sheet and goes with it. Mounted for one post.
 */
export function RevealSheet({
  post,
  onClose,
}: {
  post: community.PostRef["post"];
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [reason, setReason] = useState("");
  const [found, setFound] = useState<community.RevealAuthorResponse>();
  const reveal = useStaffWrite(
    `reveal-${post.value}`,
    (account, why: string) =>
      account.api
        .service(community.CommunityModerationService)
        .revealAuthor({ post: { post }, reason: why }),
    setFound,
    { once: true, forget: true, failed: () => {} },
  );
  return (
    <Sheet visible onClose={onClose} dismissible={!reveal.isPending} testID="reveal-sheet">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {t("reveal.title")}
        </Text>
        {found ? (
          <>
            <View testID="reveal-author" className="overflow-hidden rounded-card">
              <UserRow user={found.author} onOpen={onClose}>
                <RoleChip role={found.role} />
              </UserRow>
            </View>
            {!found.role && <Text className="text-sm text-ink-soft">{t("reveal.notMember")}</Text>}
            <Notice>{t("reveal.shownOnce")}</Notice>
            <Button testID="reveal-close" block variant="secondary" onPress={onClose}>
              {t("close")}
            </Button>
          </>
        ) : (
          <>
            <Notice warn>{t("reveal.warning")}</Notice>
            <TextField
              testID="reveal-reason"
              label={t("reveal.reason")}
              value={reason}
              maxLength={STAFF_REASON_LENGTH}
              editable={!reveal.isPending}
              multiline
              onChangeText={setReason}
            />
            <SheetError testID="reveal-error">
              {reveal.error ? errorMessage(reveal.error, { namespace: NS }) : undefined}
            </SheetError>
            <Button
              testID="reveal-confirm"
              block
              icon={<Eye size={18} color={colors["on-brand"]} />}
              loading={reveal.isPending}
              disabled={!reason.trim()}
              onPress={() => reveal.write(reason.trim())}
            >
              {t("reveal.confirm")}
            </Button>
          </>
        )}
      </ScrollView>
    </Sheet>
  );
}

/**
 * A thread, a reply or an event as the staff may read it: what it says now (also after it was
 * removed, while it is retained) and what it said before each edit. Authors of anonymous posts stay
 * pseudonyms.
 */
export function HistorySheet({
  content,
  onClose,
}: {
  content: community.ContentRef["content"];
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const when = useWhen();
  const query = useContentHistory(content);
  const { data } = query;
  return (
    <Sheet visible onClose={onClose} testID="history-sheet">
      <ScrollView contentContainerClassName="gap-3 px-2 pt-1 pb-2">
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {t("history.title")}
        </Text>
        {data ? (
          <>
            <Revision
              current
              heading={
                data.removedAt
                  ? t("history.removedAt", { time: when(toMillis(data.removedAt)) })
                  : t("history.now")
              }
              {...currentText(data.current)}
            />
            {[...data.revisions].reverse().map((revision, index) => (
              <Revision
                key={index}
                heading={t("history.until", {
                  time: revision.replacedAt ? when(toMillis(revision.replacedAt)) : "—",
                })}
                title={revision.title}
                body={revision.body}
              />
            ))}
            {data.revisions.length === 0 && (
              <Text className="text-center text-sm text-ink-faint">{t("history.noEdits")}</Text>
            )}
          </>
        ) : query.isPending ? (
          <Skeleton className="h-32 w-full" />
        ) : (
          <LoadFailed
            compact
            testID="history-error"
            error={query.error}
            namespace={NS}
            retry={() => void query.refetch()}
          />
        )}
      </ScrollView>
    </Sheet>
  );
}

function Revision({
  heading,
  title,
  body,
  current,
}: {
  heading: ReactNode;
  title: string;
  body: string;
  current?: boolean;
}) {
  const { t } = useTranslation(NS);
  return (
    <View className={`gap-1 rounded-2xl p-3 ${current ? "border-2 border-line" : "bg-surface-2"}`}>
      <Text className={`text-xs font-black ${current ? "text-brand" : "text-ink-soft"}`}>
        {heading}
      </Text>
      {title !== "" && (
        <Text selectable className="font-bold text-ink">
          {title}
        </Text>
      )}
      <Text selectable className={`text-sm leading-5 ${body ? "text-ink" : "text-ink-faint"}`}>
        {body || t("history.noText")}
      </Text>
    </View>
  );
}
