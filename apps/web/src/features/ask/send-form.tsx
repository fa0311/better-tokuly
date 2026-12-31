import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ask } from "@tokuly/api";
import { askKeys, charCount, QUESTION_MAX } from "@tokuly/core/ask";
import { QUESTION_FIELD_OF_REASON, questionRule } from "@tokuly/core/ask/rules";
import { draftKey } from "@tokuly/core/drafts";
import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { useBurst } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { useDraft } from "#/lib/use-draft";
import { useTranslation } from "#/lib/use-translation";
import { boxClient } from "./api";
import { Counter, ImageAttachmentField, Segmented, useImageAttachment } from "./parts";

export interface SendFormProps {
  /** Who receives it: named in the lines about what they will see. */
  recipientName: string;
  /** Whether a signature is accepted (a box can turn it off). */
  allowSigned: boolean;
  allowImages: boolean;
  placeholder: string;
  submitLabel: string;
  /** What it answers or whom it asks: the words are kept until they are sent (`draftKey`). */
  draft: string;
  initialText?: string;
  /** Sends it; the form clears itself once this resolves. */
  onSend(input: { text: string; signed: boolean; imageAssetId: string }): Promise<unknown>;
}

/**
 * The form for sending something to a person — a question to their box, a
 * response to their prompt: 300 characters, an optional picture, anonymous
 * unless the sender chooses to sign, and a plain line about what the
 * recipient will and will not see.
 */
export function SendForm({
  recipientName,
  allowSigned,
  allowImages,
  placeholder,
  submitLabel,
  draft: key,
  initialText = "",
  onSend,
}: SendFormProps) {
  const { t } = useTranslation("ask");
  const image = useImageAttachment();
  const { fire, burst } = useBurst(["💌", "✨", "💜"]);
  const draft = useDraft(key);
  // Words brought from before signing in are kept like those typed here.
  useEffect(() => {
    if (initialText) draft.save(initialText);
  }, []);
  const [defaultValues] = useState({ text: initialText || draft.text, signed: false });
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value, formApi }) => {
      try {
        await onSend({
          text: value.text.trim(),
          signed: allowSigned && value.signed,
          imageAssetId: image.assetId ?? "",
        });
        draft.save("");
        fire();
        formApi.reset({ text: "", signed: value.signed }, { keepDefaultValues: true });
        image.clear();
      } catch (error) {
        showRefusal(formApi, error, QUESTION_FIELD_OF_REASON, "ask");
      }
    },
  });
  const { text, signed } = useStore(form.store, (state) => state.values);
  const length = charCount(text.trim());
  const named = allowSigned && signed;

  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-3">
        <form.AppField name="text" validators={{ onChange: questionRule }}>
          {(field) => (
            <div>
              <div className="rounded-control border-2 border-line bg-surface transition-colors focus-within:border-brand">
                <textarea
                  value={field.state.value}
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                    draft.save(event.target.value);
                  }}
                  data-kept={draft.kept ? "" : undefined}
                  onBlur={field.handleBlur}
                  placeholder={placeholder}
                  aria-label={placeholder}
                  rows={4}
                  className="block w-full resize-none bg-transparent px-4 pt-3 text-[15px] leading-relaxed placeholder:text-ink-faint focus:outline-none"
                />
                <div className="flex items-end gap-2 px-2 pb-2">
                  {allowImages && (
                    <ImageAttachmentField
                      attachment={image}
                      addLabel={t("askForm.addImage")}
                      removeLabel={t("askForm.removeImage")}
                    />
                  )}
                  <span className="flex-1" />
                  <span className="pr-2 pb-1">
                    <Counter text={text.trim()} max={QUESTION_MAX} />
                  </span>
                </div>
              </div>
              <field.Errors namespace="ask" />
            </div>
          )}
        </form.AppField>
        {allowImages && image.previewUrl && (
          <p className="px-1 text-xs text-ink-soft">{t("askForm.imageNote")}</p>
        )}

        {allowSigned && (
          <Segmented
            label={t("askForm.anonymous")}
            value={signed ? "signed" : "anonymous"}
            onChange={(value) => form.setFieldValue("signed", value === "signed")}
            options={[
              {
                value: "anonymous",
                label: t("askForm.anonymous"),
                icon: <span aria-hidden>🙈</span>,
              },
              { value: "signed", label: t("askForm.signed"), icon: <span aria-hidden>🙋</span> },
            ]}
          />
        )}
        <div
          className="grid rounded-2xl bg-surface-2 px-4 py-3 text-sm leading-relaxed"
          data-testid="privacy-note"
        >
          {/* Both in one place, so the button under it stays where it is when the choice changes. */}
          <div inert={named} className={cn("col-start-1 row-start-1", named && "invisible")}>
            <p className="font-bold">{t("askForm.anonymousNote")}</p>
            <p className="mt-1 text-xs text-ink-soft">{t("askForm.anonymousNote2")}</p>
          </div>
          {allowSigned && (
            <p
              inert={!named}
              className={cn("col-start-1 row-start-1 font-bold", !named && "invisible")}
            >
              {t("askForm.signedNote", { name: recipientName })}
            </p>
          )}
        </div>

        <span className="relative self-stretch">
          <form.SubmitButton
            block
            size="lg"
            icon={<Send className="size-5" />}
            disabled={length === 0 || length > QUESTION_MAX || image.busy}
          >
            {image.busy ? t("askForm.uploading") : submitLabel}
          </form.SubmitButton>
          {burst}
        </span>
      </form.Form>
    </form.AppForm>
  );
}

/** Asking a question on someone's box, with the "sent!" moment afterwards. */
export function AskForm({ box, initialText }: { box: ask.QuestionBox; initialText?: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const [sent, setSent] = useState(false);
  const owner = box.owner!;

  // The form keeps its room under what is said after it, so the page below stays where it is.
  return (
    <div className="grid">
      <div inert={sent} className={cn("col-start-1 row-start-1 min-w-0", sent && "invisible")}>
        <SendForm
          recipientName={nameOf({ user: owner })}
          allowSigned={box.allowSigned}
          allowImages={box.allowImages}
          placeholder={t("askForm.placeholder")}
          submitLabel={t("askForm.send")}
          draft={draftKey.question(owner.id)}
          initialText={initialText}
          onSend={async (input) => {
            await boxClient().askQuestion({ user: owner.id, ...input });
            void queryClient.invalidateQueries({ queryKey: askKeys.asked });
            setSent(true);
          }}
        />
      </div>
      {sent && (
        <div
          className="col-start-1 row-start-1 flex animate-pop-in flex-col items-center justify-center gap-2 py-4 text-center"
          data-testid="ask-sent"
        >
          <div className="text-5xl">💌</div>
          <p className="text-lg font-black">{t("askForm.sent")}</p>
          <p className="text-sm text-ink-soft">{t("askForm.sentBody")}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setSent(false)}>
              {t("askForm.another")}
            </Button>
            <Link
              to="/ask/sent"
              className="pressable sticker inline-flex h-9 items-center rounded-full bg-surface px-4 text-sm font-bold"
            >
              {t("askForm.seeSent")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
