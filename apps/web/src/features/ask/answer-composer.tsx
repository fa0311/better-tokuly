import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ask, type common } from "@tokuly/api";
import {
  ANSWER_MAX,
  charCount,
  dropFromInbox,
  editedPicture,
  refreshAnswers,
} from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { ANSWER_FOR } from "@tokuly/core/audience/ask";
import { draftKey } from "@tokuly/core/drafts";
import { Sticker } from "lucide-react";
import { useState } from "react";
import { AudienceField } from "#/components/audience-field";
import { OwnPicture } from "#/components/being-checked";
import { useComposerField } from "#/components/message";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { StampImage, StampPicker } from "#/features/stamps";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { boxClient } from "./api";
import {
  ADD_TILE,
  AttachedTile,
  Counter,
  ImageAttachmentField,
  Picture,
  Sender,
  toastError,
  useImageAttachment,
} from "./parts";

/**
 * Answering a question of one's own box, or editing that answer: text, one
 * picture or one stamp, and who may read it. Rendered only while open, so
 * every opening starts from the question's current state.
 */
export function AnswerComposer({ question, onClose }: { question: ask.Question; onClose(): void }) {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const existing = question.answer;
  // An answer not sent yet is kept; one that is there already is only changed.
  const field = useComposerField({
    draft: existing ? undefined : draftKey.answer(question.id),
    initial: existing?.text,
  });
  const { text } = field;
  const [audience, setAudience] = useState(existing?.audience || ask.AnswerAudience.PUBLIC);
  const [stamp, setStamp] = useState<common.StampRef | undefined>(existing?.stamp);
  // The picture already on the answer stays until it is taken out or replaced.
  const [keepImage, setKeepImage] = useState(Boolean(existing?.image));
  const image = useImageAttachment();
  const map = useOnTheMap();

  const length = charCount(text.trim());
  const hasContent = length > 0 || Boolean(stamp) || keepImage || Boolean(image.assetId);

  const send = async () => {
    const body = {
      questionId: question.id,
      text: text.trim(),
      stampId: stamp?.id ?? "",
      audience,
    };
    if (!existing)
      return (
        await boxClient().answerQuestion({
          ...body,
          imageAssetId: image.assetId ?? "",
          onMap: map.onMap,
        })
      ).question!;
    return (
      await boxClient().updateAnswer({
        ...body,
        imageAssetId: editedPicture(
          existing.image?.assetId,
          image.assetId ?? (keepImage ? existing.image?.assetId : undefined),
        ),
      })
    ).question!;
  };
  const submit = useMutation({
    mutationFn: async () => {
      const answered = await send();
      if (!existing) field.put("");
      // Here, where the words are still those that were sent.
      return { answered, closes: !existing || field.saved() };
    },
    onSuccess: ({ answered, closes }) => {
      if (!existing) dropFromInbox(queryClient, question.id);
      refreshAnswers(queryClient, answered);
      say(ASK_ANSWERS, existing ? "answer.saved" : "answer.done");
      // What is changed while it is being saved stays, for another save.
      if (closes) onClose();
    },
    onError: toastError,
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={existing ? t("answer.editTitle") : t("answer.title")}
      footer={
        <Button
          block
          size="lg"
          loading={submit.isPending}
          disabled={!hasContent || length > ANSWER_MAX || image.busy}
          onClick={() => submit.mutate()}
        >
          {existing ? t("answer.save") : t("answer.submit")}
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Drawn by hand: the question that is being answered, in its own bubble. */}
        <div className="rounded-2xl bg-brand-soft px-4 py-3">
          <Sender anonymous={question.anonymous} user={question.asker} />
          <p className="mt-1 leading-snug font-black break-words whitespace-pre-wrap">
            {question.text}
          </p>
          {question.image && <Picture image={question.image} className="mt-2 max-w-40" />}
        </div>

        <div className="rounded-control border-2 border-line bg-surface transition-colors focus-within:border-brand">
          <textarea
            ref={field.input}
            value={text}
            onChange={(event) => field.typed(event.target.value, event.target.selectionStart)}
            data-kept={field.kept ? "" : undefined}
            placeholder={t("answer.placeholder")}
            aria-label={t("answer.placeholder")}
            rows={4}
            autoFocus
            className="block w-full resize-none bg-transparent px-4 pt-3 text-[15px] leading-relaxed placeholder:text-ink-faint focus:outline-none"
          />
          {/* A picture or a stamp, never both: what adds the other keeps its place meanwhile. */}
          <div className="flex items-end gap-3 px-3 pt-2 pb-2">
            {keepImage && existing?.image && !image.previewUrl ? (
              <AttachedTile
                removeLabel={t("answer.removeAttachment")}
                onRemove={() => setKeepImage(false)}
              >
                <OwnPicture
                  image={existing.image}
                  mine
                  checkedClassName="rounded-2xl"
                  src={pictureUrl(existing.image, 80)}
                  alt=""
                  className="size-20 rounded-2xl border-2 border-ink object-cover"
                />
              </AttachedTile>
            ) : (
              <ImageAttachmentField
                attachment={image}
                addLabel={t("answer.image")}
                removeLabel={t("answer.removeAttachment")}
                disabled={stamp !== undefined}
              />
            )}
            {stamp ? (
              <AttachedTile
                removeLabel={t("answer.removeAttachment")}
                onRemove={() => setStamp(undefined)}
              >
                <StampImage stamp={stamp} size={80} />
              </AttachedTile>
            ) : (
              <StampPicker
                trigger={
                  <button
                    type="button"
                    aria-label={t("answer.stamp")}
                    title={t("answer.stamp")}
                    disabled={keepImage || image.previewUrl !== undefined}
                    className={ADD_TILE}
                  >
                    <Sticker className="size-6" />
                  </button>
                }
                onPick={setStamp}
              />
            )}
            <span className="flex-1" />
            <span className="pr-2 pb-1">
              <Counter text={text.trim()} max={ANSWER_MAX} />
            </span>
          </div>
        </div>

        <AudienceField
          offer={ANSWER_FOR}
          value={audience}
          onChange={setAudience}
          note={audience === ask.AnswerAudience.PUBLIC ? t("answer.publicNote") : undefined}
        />
        {/* Where it was given is where it is first given: an edit moves nothing. */}
        {!existing && <OnTheMapSwitch place={map} />}
      </div>
    </Dialog>
  );
}
