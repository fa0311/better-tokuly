import { engagement } from "@tokuly/api";
import { COMMENTS_ANSWERS } from "@tokuly/core/comments/answers";
import { draftKey } from "@tokuly/core/drafts";
import {
  COMMENT_INPUT_MAX,
  COMMENT_MAX,
  commentLength,
  commentRefusal,
} from "@tokuly/core/engagement/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Heading } from "#/components/block";
import { MessageComposer, useComposerField, usePeopleSuggestions } from "#/components/message";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { say } from "#/lib/say";
import type { useCommentActions } from "./data";

/** New words for one's own comment; its stamp and its picture stay. */
export function EditCommentSheet({
  comment: opened,
  save,
  onClose,
}: {
  comment: engagement.Comment;
  save: ReturnType<typeof useCommentActions>["edit"];
  onClose(): void;
}) {
  const { t } = useTranslation(["comments", "message"]);
  // As it is by now: what is typed while it is being saved is a further change of that.
  const [comment, setComment] = useState(opened);
  const field = useComposerField({
    draft: draftKey.change("comment", comment.id),
    initial: comment.text,
    completes: { mentions: "handles" },
  });
  const suggestions = usePeopleSuggestions(field);
  const [saving, setSaving] = useState(false);
  const refusal = commentRefusal(field.text, Boolean(comment.stamp || comment.image));
  const send = async () => {
    setSaving(true);
    const saved = await save(comment, field.text.trim());
    setSaving(false);
    if (!saved) return;
    // The new words may have tripped the owner's filters.
    if (
      comment.status === engagement.CommentStatus.PUBLISHED &&
      saved.comment?.status === engagement.CommentStatus.HELD
    )
      say(COMMENTS_ANSWERS, "composer.held");
    if (saved.comment) setComment(saved.comment);
    if (field.saved()) onClose();
  };
  return (
    <Sheet visible onClose={onClose} dismissible={!saving} testID="comment-edit">
      <FormScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2">
        <Heading level={3} centered>
          {t("composer.editing")}
        </Heading>
        <MessageComposer
          look="box"
          rows={3}
          autoFocus
          field={field}
          label={t("message:actions.edit")}
          sendLabel={t("composer.save")}
          max={COMMENT_MAX}
          length={commentLength(field.text)}
          inputMax={COMMENT_INPUT_MAX}
          suggestions={suggestions}
          canSend={refusal === undefined && field.text.trim() !== comment.text.trim()}
          sending={saving}
          onSend={() => void send()}
        />
      </FormScrollView>
    </Sheet>
  );
}
