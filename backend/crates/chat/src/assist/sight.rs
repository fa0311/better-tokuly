//! The pictures Tokuly Bot is shown.
//!
//! Only what the asker shows it: the pictures of the question, of the message the question replies to,
//! and in its direct conversation those the asker sent without a word right before. Everything else
//! that has a picture is marked as such in the conversation ([`has_picture`]), so that the bot can say how
//! to show it one.
//!
//! A picture is the words of whoever sent it: it goes with their yes and across no block, like the text it
//! came with ([`super::consent`]), and it goes as `Media::picture_for_outside` makes it. What the bot is
//! not shown it is told of in one line that is the same whatever the reason, since a group reads what
//! it answers: a missing yes, a block, a check that found something or is not over, a file that is gone.
//! In the asker's own conversation it is told when their AI service is what cannot look at pictures.
use std::{fmt::Write as _, time::Duration};

use tokuly_core::{prelude::*, text::excerpt};
use tokuly_media::Media;
use tokuly_proto::media::AssetKind;

use super::bot::{CONTEXT_CHARS, Speakers};
use crate::{
    Chat,
    model::{ConversationRow, MSG, MessageRow, msg},
};

/// The longer side of a picture that is sent. Anthropic's standard models look at no more than 1568
/// pixels, OpenAI's at a shorter side of 768 or at 2500 patches of 32 pixels, which this fills; a phone's
/// screenshot stays readable.
const EDGE: u32 = 1568;
/// Pictures one question may show.
const MOST: usize = 4;
/// What one picture counts for in the hourly limits, where a question counts for one: at [`EDGE`] it is
/// 1500 to 3100 tokens, a usual question with its instructions and the messages before it about 1500.
pub(crate) const PICTURE_COUNTS: u32 = 2;
/// Pictures sent without a word belong to the question that follows within this time.
const BEFORE_QUESTION: chrono::Duration = chrono::Duration::minutes(10);
/// Messages before the question that are looked through for them.
const WORDLESS: i64 = 10;
/// How long an answer waits for a picture that was only just sent to be screened.
const SCREENED_WITHIN: Duration = Duration::from_secs(10);

const UNSEEN: &str = "There is a picture that you cannot look at.";
const UNSEEN_BY_SERVICE: &str =
    "There is a picture that you cannot look at, because the AI service the asker chose cannot look at pictures.";
const TOO_MANY: &str = "There are more pictures than you can look at at once.";
const VIDEO: &str = "There is a video. You cannot watch videos.";

/// What is sent to the model for one question.
#[derive(Default)]
pub(crate) struct Prompt {
    /// JPEGs, in the order `text` counts them.
    pub pictures: Vec<Vec<u8>>,
    pub text: String,
    /// `text` for when the service turns out not to look at pictures.
    pub without_pictures: String,
}

impl Prompt {
    /// Puts `lines` before everything else.
    pub(crate) fn begin_with(&mut self, lines: &str) {
        self.text.insert_str(0, lines);
        self.without_pictures.insert_str(0, lines);
    }
}

/// What the question comes with: the pictures, and the lines that say so.
#[derive(Default)]
pub(crate) struct Attached {
    pub pictures: Vec<Vec<u8>>,
    pub lines: String,
    pub lines_without_pictures: String,
}

/// The pictures and the number of videos of a message. None of one that is for the people it was sent to: a
/// picture that opens once and a secret one are of other kinds, the answer to a POV is not.
fn seen_in(row: &MessageRow) -> (Vec<Uuid>, usize) {
    if !matches!(row.kind, msg::TEXT | msg::MEDIA) || row.pov_request_id.is_some() {
        return (Vec::new(), 0);
    }
    let attachments = row.attachments();
    let is = |attachment: &tokuly_proto::media::Attachment, kinds: &[AssetKind]| {
        attachment.kind.as_known().is_some_and(|kind| kinds.contains(&kind))
    };
    let pictures = attachments
        .iter()
        .filter(|one| is(one, &[AssetKind::ASSET_KIND_IMAGE, AssetKind::ASSET_KIND_ANIMATION]))
        .filter_map(|one| Uuid::parse_str(&one.asset_id).ok())
        .collect();
    (pictures, attachments.iter().filter(|one| is(one, &[AssetKind::ASSET_KIND_VIDEO])).count())
}

pub(crate) fn has_picture(row: &MessageRow) -> bool {
    !seen_in(row).0.is_empty()
}

/// Something of the row is to be looked at.
fn shows(row: &MessageRow) -> bool {
    let (pictures, videos) = seen_in(row);
    !pictures.is_empty() || videos > 0
}

/// Something that may show the bot pictures, for [`Chat::attached`].
pub(crate) struct Showing<'a> {
    /// Who sent it, as the model knows them ([`Speakers`]).
    pub by: Option<Uuid>,
    pub pictures: Vec<Uuid>,
    pub videos: usize,
    /// It is the question itself.
    pub question: bool,
    /// Its words, where the model does not read them elsewhere.
    pub words: Option<&'a str>,
}

impl<'a> Showing<'a> {
    /// `quoted`: its words are in the conversation the model reads.
    pub(crate) fn message(row: &'a MessageRow, question: bool, quoted: bool) -> Self {
        let (pictures, videos) = seen_in(row);
        let words = (!question && !quoted && !row.text.is_empty()).then_some(row.text.as_str());
        Self { by: row.sender_id, pictures, videos, question, words }
    }
}

impl Chat {
    /// Lets Tokuly Bot look at pictures, which `media` hands out. Without it the bot sees none.
    pub fn show_bot_pictures(&self, media: Media) {
        let _ = self.bot_sight.set(media);
    }

    /// The messages besides `question` whose pictures it shows, oldest first (see the module), as far as
    /// everybody the answer is for can open them (`from_seq`).
    pub(crate) async fn shown_with(
        &self,
        conv: &ConversationRow,
        question: &MessageRow,
        from_seq: i64,
    ) -> AppResult<Vec<MessageRow>> {
        let before: Vec<MessageRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {MSG} FROM chat_live_messages x
             WHERE x.conversation_id = $1 AND x.seq > $2 AND x.seq < $3 AND x.deleted_at IS NULL
               AND (x.id = $4 OR ($5 AND x.seq >= $3 - $6))
             ORDER BY x.seq DESC"
        )))
        .bind(question.conversation_id)
        .bind(from_seq)
        .bind(question.seq)
        .bind(question.reply_to_id)
        .bind(conv.is_direct())
        .bind(WORDLESS)
        .fetch_all(&self.core.db)
        .await?;
        let (replied_to, before): (Vec<_>, Vec<_>) =
            before.into_iter().partition(|row| Some(row.id) == question.reply_to_id);
        let mut shown: Vec<MessageRow> = before
            .into_iter()
            .take_while(|row| {
                row.sender_id == question.sender_id
                    && row.kind == msg::MEDIA
                    && row.text.is_empty()
                    && row.created_at > question.created_at - BEFORE_QUESTION
            })
            .chain(replied_to)
            .filter(|row| row.sender_id.is_some() && shows(row))
            .collect();
        shown.sort_by_key(|row| row.seq);
        Ok(shown)
    }

    /// Waits for the pictures `question` shows to be screened, a little. True when it had any: what
    /// was read before is old by now.
    pub(crate) async fn wait_for_pictures(&self, conv: &ConversationRow, question: &MessageRow) -> AppResult<bool> {
        if self.bot_sight.get().is_none() {
            return Ok(false);
        }
        let mut pictures = seen_in(question).0;
        for row in self.shown_with(conv, question, 0).await? {
            pictures.extend(seen_in(&row).0);
        }
        if pictures.is_empty() {
            return Ok(false);
        }
        self.wait_until_screened(&pictures).await?;
        Ok(true)
    }

    pub(super) async fn wait_until_screened(&self, pictures: &[Uuid]) -> AppResult<()> {
        match self.bot_sight.get() {
            Some(media) => media.wait_screened(pictures, SCREENED_WITHIN).await.map(drop),
            None => Ok(()),
        }
    }

    /// What goes with a question: the pictures of `shown`, the question first, which may be sent;
    /// `left_out`: there were more, which may not. `service_sees`: the AI service looks at pictures.
    pub(crate) async fn attached(
        &self,
        shown: Vec<Showing<'_>>,
        left_out: bool,
        service_sees: bool,
        speakers: &mut Speakers,
    ) -> Attached {
        let direct = speakers.direct;
        let mut attached = Attached::default();
        let (mut unseen, mut videos, mut too_many) = (left_out, false, false);
        for one in shown {
            videos |= one.videos > 0;
            for asset_id in one.pictures {
                if attached.pictures.len() == MOST {
                    too_many = true;
                    break;
                }
                let picture = if service_sees { self.picture_for_bot(asset_id).await } else { None };
                let Some(picture) = picture else {
                    unseen = true;
                    continue;
                };
                attached.pictures.push(picture);
                let number = attached.pictures.len();
                let _ = write!(attached.lines, "Picture {number}: sent by {}", speakers.name(one.by));
                attached.lines.push_str(if one.question { " with the question" } else { " before the question" });
                if let Some(words) = one.words {
                    let _ = write!(attached.lines, ", with the words: {}", excerpt(words, CONTEXT_CHARS));
                }
                attached.lines.push('\n');
            }
        }
        let blind = if direct { UNSEEN_BY_SERVICE } else { UNSEEN };
        let any = !attached.pictures.is_empty() || unseen || too_many;
        // Which of two reasons it was is not worth a second line.
        let line = if service_sees { UNSEEN } else { blind };
        for (lines, says) in [
            (&mut attached.lines, [unseen.then_some(line), too_many.then_some(TOO_MANY)]),
            (&mut attached.lines_without_pictures, [any.then_some(blind), None]),
        ] {
            for line in says.into_iter().flatten().chain(videos.then_some(VIDEO)) {
                lines.push_str(line);
                lines.push('\n');
            }
        }
        attached
    }

    async fn picture_for_bot(&self, asset_id: Uuid) -> Option<Vec<u8>> {
        match self.bot_sight.get()?.picture_for_outside(asset_id, EDGE).await {
            Ok(picture) => picture,
            Err(error) => {
                tracing::warn!(%asset_id, %error, "a picture for Tokuly Bot could not be read");
                None
            }
        }
    }
}
