import { community, toMillis } from "@tokuly/api";
import { currentText, ROLE_KEYS, STAFF_REASON_LENGTH } from "@tokuly/core/community";
import { REASON_FIELD_OF_REASON, staffReasonRule } from "@tokuly/core/community/rules";
import { Eye } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { ConfirmDialog } from "#/components/confirm";
import { refuseFields, submitForm, useAppForm, useSubmitting } from "#/components/form";
import { RoleChip, UserRow } from "#/components/identity";
import { Notice } from "#/components/notice";
import { NotRead, RowBlock, Skeleton } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useTheme } from "#/lib/theme";
import { NS, useContentHistory } from "../data";
import { useWhen } from "../parts";
import { useStaffWrite } from "./write";

/**
 * A question of the staff that takes a reason (a removal, a timeout, a ban), as the web's
 * `ReasonDialog`. A refusal is said in it. Mounted for one question.
 */
export function ReasonDialog({
  title,
  description,
  confirmLabel,
  required = false,
  danger = true,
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
  /** Rejects when the server refuses it: the dialog stays and says why. */
  onConfirm(reason: string): Promise<unknown>;
  onClose(): void;
  /** More fields above the reason (a duration). */
  children?: ReactNode;
  testID: string;
}) {
  const { t } = useTranslation(NS);
  const [error, setError] = useState<string>();
  const form = useAppForm({
    defaultValues: { reason: "" },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        await onConfirm(value.reason.trim());
      } catch (e) {
        setError(refuseFields(formApi, e, REASON_FIELD_OF_REASON, NS));
      }
    },
  });
  const { submitting, blocked } = useSubmitting(form);
  return (
    <ConfirmDialog
      open
      testID={testID}
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      danger={danger}
      loading={submitting}
      confirmDisabled={blocked}
      onConfirm={() => void submitForm(form)}
    >
      {children}
      <form.AppField name="reason" validators={{ onChange: staffReasonRule(required) }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID={`${testID}-reason`}
            label={required ? t("reason.required") : t("reason.optional")}
            maxLength={STAFF_REASON_LENGTH}
            multiline
          />
        )}
      </form.AppField>
      <FormError testID={`${testID}-error`}>{error}</FormError>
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
  const [error, setError] = useState<string>();
  const [found, setFound] = useState<community.RevealAuthorResponse>();
  const reveal = useStaffWrite(
    `reveal-${post.value}`,
    (account, why: string) =>
      account.api
        .service(community.CommunityModerationService)
        .revealAuthor({ post: { post }, reason: why }),
    setFound,
    { forget: true },
  );
  const form = useAppForm({
    defaultValues: { reason: "" },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        await reveal.send(value.reason.trim());
      } catch (e) {
        setError(refuseFields(formApi, e, REASON_FIELD_OF_REASON, NS));
      }
    },
  });
  return (
    <Sheet visible onClose={onClose} dismissible={!reveal.isPending} testID="reveal-sheet">
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
        footer={
          found ? (
            <Button testID="reveal-close" block variant="secondary" onPress={onClose}>
              {t("close")}
            </Button>
          ) : (
            <form.AppForm>
              <form.SubmitButton
                testID="reveal-confirm"
                block
                icon={<Eye size={18} color={colors["on-brand"]} />}
              >
                {t("reveal.confirm")}
              </form.SubmitButton>
            </form.AppForm>
          )
        }
      >
        <Heading level={3} centered>
          {t("reveal.title")}
        </Heading>
        {found ? (
          <>
            <RowBlock card testID="reveal-author">
              <UserRow user={found.author}>
                <RoleChip personRole={ROLE_KEYS[found.role]} />
              </UserRow>
            </RowBlock>
            {!found.role && <Text className="text-sm text-ink-soft">{t("reveal.notMember")}</Text>}
            <Notice>{t("reveal.shownOnce")}</Notice>
          </>
        ) : (
          <>
            <Notice tone="warn">{t("reveal.warning")}</Notice>
            <form.AppField name="reason" validators={{ onChange: staffReasonRule(true) }}>
              {(field) => (
                <field.TextField
                  namespace={NS}
                  testID="reveal-reason"
                  label={t("reveal.reason")}
                  maxLength={STAFF_REASON_LENGTH}
                  multiline
                />
              )}
            </form.AppField>
            <FormError testID="reveal-error">{error}</FormError>
          </>
        )}
      </FormScrollView>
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
        <Heading level={3} centered>
          {t("history.title")}
        </Heading>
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
        ) : (
          <NotRead
            compact
            testID="history-error"
            query={query}
            namespace={NS}
            loading={<Skeleton className="h-32 w-full" />}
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
  const emojiText = useEmojiText();
  return (
    <View className={`gap-1 rounded-2xl p-3 ${current ? "border-2 border-line" : "bg-surface-2"}`}>
      <Text className={`text-xs font-black ${current ? "text-brand" : "text-ink-soft"}`}>
        {heading}
      </Text>
      {title !== "" && (
        <Text selectable className="font-bold text-ink">
          {emojiText(title, 18)}
        </Text>
      )}
      <Text selectable className={`text-sm leading-5 ${body ? "text-ink" : "text-ink-faint"}`}>
        {body ? emojiText(body, 16) : t("history.noText")}
      </Text>
    </View>
  );
}
