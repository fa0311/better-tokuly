//! Everything the admin domain says to users: notification requests and the
//! suspension emails, in Japanese and English.
//!
//! Suspended users are signed out and cannot read their inbox, so suspensions
//! (and their lifting) are announced by email instead of a notification.
use askama::Template;
use chrono::{DateTime, Utc};
use tokuly_core::{
    outbound::{Localized, NotificationRequest},
    takedown::{Return, Waits},
    text::shorten,
};
use tokuly_proto::{
    admin::{AppealOutcome, ModerationActionKind},
    common::SubjectType,
};
use uuid::Uuid;

use crate::{actions::ActionRow, sanctions::Target};

pub(crate) const KIND_WARNING: &str = "system.warning";
pub(crate) const KIND_CONTENT_REMOVED: &str = "system.content_removed";
pub(crate) const KIND_MARKED_ADULTS_ONLY: &str = "system.marked_adults_only";
pub(crate) const KIND_CONTENT_HELD: &str = "system.content_held";
pub(crate) const KIND_CONTENT_RELEASED: &str = "system.content_released";
pub(crate) const KIND_BIRTHDATE_CORRECTED: &str = "system.birthdate_corrected";
pub(crate) const KIND_APPEAL_ANSWERED: &str = "system.appeal_answered";
pub(crate) const KIND_BIRTHDATE_CHANGED: &str = "system.birthdate_changed";
pub(crate) const KIND_BIRTHDATE_KEPT: &str = "system.birthdate_kept";
pub(crate) const KIND_REPORT_RESOLVED: &str = "system.report_resolved";
pub(crate) const KIND_SECURITY_RELEASE: &str = "system.security_release";
/// Not a `system.` kind on purpose: notify files `announcement.*` under the
/// "feed" category, which users can switch off and which does not wake a
/// sleeping device. Product news should not be as loud as a warning.
pub(crate) const KIND_ANNOUNCEMENT: &str = "announcement.published";

/// Where a notice without a page of its own leads.
const INBOX_PATH: tokuly_core::pages::PagePath = tokuly_core::pages::NOTIFICATIONS;

/// Longest content title quoted inside a notification.
const QUOTED_TITLE_CHARS: usize = 40;

/// The page of a decision: what was decided, why, and the appeal against it.
fn decision_path(action_id: Uuid) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::decision(action_id)
}

/// "You were warned" — inbox and push.
pub(crate) fn warning(user_id: Uuid, action_id: Uuid, reason: &str) -> NotificationRequest {
    NotificationRequest::new(
        user_id,
        KIND_WARNING,
        Localized::new("運営からの警告です", "A warning from the Tokuly team"),
        Localized::new(
            format!("コミュニティルールに反する行為が確認されました。理由: {reason}"),
            format!("Something on your account goes against the community rules. Reason: {reason}"),
        ),
        decision_path(action_id),
    )
}

/// "Your date of birth was corrected" — inbox and push. Without the date: a
/// push is read on a lock screen, and the settings show it.
pub(crate) fn birthdate_corrected(user_id: Uuid) -> NotificationRequest {
    NotificationRequest::new(
        user_id,
        KIND_BIRTHDATE_CORRECTED,
        Localized::new("生年月日が修正されました", "Your date of birth was corrected"),
        Localized::new(
            "運営が登録内容を確認し、生年月日を修正しました。年齢に応じて、表示される内容や、ひと月に使える金額の上限が変わることがあります。",
            "The Tokuly team reviewed your account and corrected your date of birth. What you are shown and how much you may spend a month may change with your age.",
        ),
        INBOX_PATH,
    )
}

/// "The date of birth you asked for is on record" — inbox and push, without
/// the date.
pub(crate) fn birthdate_changed(user_id: Uuid) -> NotificationRequest {
    NotificationRequest::new(
        user_id,
        KIND_BIRTHDATE_CHANGED,
        Localized::new("生年月日の変更が完了しました", "Your date of birth was changed"),
        Localized::new(
            "運営が内容を確認し、申請のとおりに変更しました。公開範囲などの設定は、ご自身で変更するまでそのままです。",
            "The Tokuly team reviewed your request and made the change. Your settings stay as they are until you change them.",
        ),
        INBOX_PATH,
    )
}

/// "Your date of birth stays as it was" — inbox and push, without the date.
pub(crate) fn birthdate_kept(user_id: Uuid, reason: &str) -> NotificationRequest {
    let (ja, en) = match reason {
        "" => (String::new(), String::new()),
        reason => (format!("理由: {reason}"), format!(" Reason: {reason}")),
    };
    NotificationRequest::new(
        user_id,
        KIND_BIRTHDATE_KEPT,
        Localized::new("生年月日は変更されませんでした", "Your date of birth was not changed"),
        Localized::new(
            format!("運営が内容を確認しましたが、変更できませんでした。登録済みの生年月日のままです。{ja}"),
            format!(
                "The Tokuly team reviewed your request and could not make the change. The date on record stays.{en}"
            ),
        ),
        INBOX_PATH,
    )
}

/// "Your content was taken down" — inbox and push. `title` is the content's
/// title or excerpt and may be empty.
pub(crate) fn content_removed(
    user_id: Uuid,
    action_id: Uuid,
    subject: (i32, Uuid),
    title: &str,
    reason: &str,
) -> NotificationRequest {
    let quoted = shorten(title.trim(), QUOTED_TITLE_CHARS);
    let body = if quoted.is_empty() {
        Localized::new(
            format!("あなたの投稿はコミュニティルールに違反していたため削除されました。理由: {reason}"),
            format!("Your content was removed for breaking the community rules. Reason: {reason}"),
        )
    } else {
        Localized::new(
            format!("「{quoted}」はコミュニティルールに違反していたため削除されました。理由: {reason}"),
            format!("\"{quoted}\" was removed for breaking the community rules. Reason: {reason}"),
        )
    };
    let mut request = NotificationRequest::new(
        user_id,
        KIND_CONTENT_REMOVED,
        Localized::new("投稿が削除されました", "Your content was removed"),
        body,
        decision_path(action_id),
    );
    // Set directly: the type arrives as a number from another domain and may
    // be newer than the enum this crate was built with.
    request.subject = Some(subject);
    request
}

/// "Your post is for adults only now" — inbox and push. `title` may be empty.
pub(crate) fn marked_adults_only(
    user_id: Uuid,
    action_id: Uuid,
    subject: (i32, Uuid),
    title: &str,
    reason: &str,
) -> NotificationRequest {
    let quoted = shorten(title.trim(), QUOTED_TITLE_CHARS);
    let (what_ja, what_en) = if quoted.is_empty() {
        ("あなたの投稿".to_owned(), "Your post".to_owned())
    } else {
        (format!("「{quoted}」"), format!("\"{quoted}\""))
    };
    let mut request = NotificationRequest::new(
        user_id,
        KIND_MARKED_ADULTS_ONLY,
        Localized::new("投稿を18歳以上向けにしました", "Your post is for adults only now"),
        Localized::new(
            format!("{what_ja}は18歳以上の人だけに表示されます。理由: {reason}"),
            format!("{what_en} is shown to people of 18 and over only. Reason: {reason}"),
        ),
        decision_path(action_id),
    );
    request.subject = Some(subject);
    request
}

/// "Your picture is being reviewed" — inbox and push. Says neither what was
/// found nor how, and the same to everyone.
pub(crate) fn content_held(user_id: Uuid, action_id: Uuid, subject: (i32, Uuid)) -> NotificationRequest {
    let mut request = NotificationRequest::new(
        user_id,
        KIND_CONTENT_HELD,
        Localized::new("アップロードした画像・動画を確認しています", "Your picture or video is being reviewed"),
        Localized::new(
            "運営による確認が終わるまで、ほかの人には表示されません。確認が終わりましたらお知らせします。",
            "Nobody else can see it until the Tokuly team has reviewed it. We will let you know when that is done.",
        ),
        decision_path(action_id),
    );
    request.subject = Some(subject);
    request
}

/// "Not for everyone yet" — inbox and push. The people who see the upload keep
/// seeing it; it may have been someone else who meant to show it to everyone
/// (who answers a question shows its picture), so nothing is said of a try.
pub(crate) fn content_not_open_yet(user_id: Uuid, subject: (i32, Uuid)) -> NotificationRequest {
    let mut request = NotificationRequest::new(
        user_id,
        KIND_CONTENT_HELD,
        Localized::new(
            "画像・動画をみんなに公開できるか確認しています",
            "We are checking whether your picture or video can be shown to everyone",
        ),
        Localized::new(
            "運営による確認が終わるまで、みんなには公開できません。いま見られる人には、これまでどおり表示されます。確認が終わりましたらお知らせします。",
            "It cannot be shown to everyone until the Tokuly team has reviewed it. The people who can see it now still can. We will let you know when that is done.",
        ),
        INBOX_PATH,
    );
    request.subject = Some(subject);
    request
}

/// The outcome of [`content_not_open_yet`] — inbox and push.
pub(crate) fn content_open_now(user_id: Uuid, subject: (i32, Uuid)) -> NotificationRequest {
    let mut request = NotificationRequest::new(
        user_id,
        KIND_CONTENT_RELEASED,
        Localized::new("画像・動画の確認が終わりました", "Your picture or video has been reviewed"),
        Localized::new(
            "確認の結果、みんなに公開できるようになりました。公開する場合は、もう一度公開範囲を選んでください。お待たせいたしました。",
            "It can be shown to everyone. To do that, please choose who can see it again. Thank you for waiting.",
        ),
        INBOX_PATH,
    );
    request.subject = Some(subject);
    request
}

/// "Your picture is back" — inbox and push.
pub(crate) fn content_released(user_id: Uuid, subject: (i32, Uuid)) -> NotificationRequest {
    let mut request = NotificationRequest::new(
        user_id,
        KIND_CONTENT_RELEASED,
        Localized::new("画像・動画の確認が終わりました", "Your picture or video has been reviewed"),
        Localized::new(
            "確認の結果、もとの公開範囲で表示できるようになりました。まだ投稿や設定をしていなかった場合は、もう一度選んでお使いください。お待たせいたしました。",
            "It can be shown to everyone it was meant for. If you had not posted or set it yet, please choose it again. Thank you for waiting.",
        ),
        INBOX_PATH,
    );
    request.subject = Some(subject);
    request
}

/// "Your appeal was answered" — inbox and push. `answer` is empty when a case
/// was dismissed without a word.
pub(crate) fn appeal_answered(
    user_id: Uuid,
    action_id: Uuid,
    decided: ModerationActionKind,
    outcome: AppealOutcome,
    answer: &str,
    content: Option<Return>,
) -> NotificationRequest {
    let result = appeal_result(decided, outcome, content);
    let body = if answer.is_empty() {
        result
    } else {
        Localized::new(
            format!("{} 運営からの回答: {answer}", result.ja),
            format!("{} The team's answer: {answer}", result.en),
        )
    };
    NotificationRequest::new(
        user_id,
        KIND_APPEAL_ANSWERED,
        Localized::new("異議申し立てに回答しました", "Your appeal has been answered"),
        body,
        decision_path(action_id),
    )
}

/// What the answer to an appeal comes to, in a sentence or two.
fn appeal_result(decided: ModerationActionKind, outcome: AppealOutcome, content: Option<Return>) -> Localized {
    use ModerationActionKind::{MODERATION_ACTION_KIND_HOLD as HOLD, MODERATION_ACTION_KIND_REMOVE_CONTENT as REMOVED};
    let result = match (outcome, decided) {
        (AppealOutcome::APPEAL_OUTCOME_REVERSED, HOLD) => Localized::new(
            "確認の結果、画像・動画をもとの公開範囲で表示できるようにしました。",
            "We looked again, and your picture or video can be shown to everyone it was meant for.",
        ),
        (AppealOutcome::APPEAL_OUTCOME_REVERSED, REMOVED) => Localized::new(
            "もう一度確認し、削除の判断を取り消しました。",
            "We looked again and took the decision back.",
        ),
        (AppealOutcome::APPEAL_OUTCOME_REVERSED, _) => Localized::new(
            "もう一度確認し、判断を取り消しました。ご迷惑をおかけしました。",
            "We looked again and took the decision back. We are sorry for the trouble.",
        ),
        (AppealOutcome::APPEAL_OUTCOME_CHANGED, _) => Localized::new(
            "もう一度確認し、判断をより軽いものに変更しました。",
            "We looked again and changed the decision to a milder one.",
        ),
        (AppealOutcome::APPEAL_OUTCOME_UPHELD | AppealOutcome::APPEAL_OUTCOME_UNSPECIFIED, _) => Localized::new(
            "もう一度確認しましたが、判断は変わりませんでした。",
            "We looked again, and the decision stays.",
        ),
    };
    let Some(content) = content else { return result };
    let of_content = content_result(content);
    let (mut ja, mut en) = (format!("{}{}", result.ja, of_content.ja), format!("{} {}", result.en, of_content.en));
    // (That it cannot be brought back is said with an apology of its own.)
    if outcome == AppealOutcome::APPEAL_OUTCOME_REVERSED && content != Return::Never {
        ja.push_str("ご迷惑をおかけしました。");
        en.push_str(" We are sorry for the trouble.");
    }
    Localized::new(ja, en)
}

/// What becomes of content whose removal was taken back. The decision page
/// says the same (`packages/i18n/src/{ja,en}/decisions.ts`).
fn content_result(content: Return) -> Localized {
    const RECEIVED: i32 = SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION as i32;
    match content {
        Return::Now => Localized::new("削除した内容はもとに戻ります。", "What was removed comes back."),
        Return::Waits(Waits { stands_on: Some(RECEIVED), .. }) => Localized::new(
            "この内容のもとになった質問・回答も、いまは削除されています。それがもとに戻ったときに、この内容ももとに戻ります。",
            "The question or response it belongs to is removed at the moment too. When that comes back, this comes back with it.",
        ),
        Return::Waits(Waits { stands_on: Some(_), .. }) => Localized::new(
            "この内容のもとになった投稿・コメントも、いまは削除されています。それがもとに戻ったときに、この内容ももとに戻ります。",
            "The post or comment it belongs to is removed at the moment too. When that comes back, this comes back with it.",
        ),
        Return::Waits(Waits { stands_on: None, .. }) => Localized::new(
            "同じ内容を削除した別の判断が残っています。それも取り消されたときに、もとに戻ります。",
            "Another decision that removed the same content still stands. It comes back when that is taken back too.",
        ),
        Return::Never => Localized::new(
            "申し訳ありませんが、削除した内容をもとに戻すことはできません。",
            "We are sorry: what was removed cannot be brought back.",
        ),
    }
}

/// "We handled your report" — inbox only, it is not urgent.
pub(crate) fn report_resolved(reporter_id: Uuid, case_id: Uuid, action_taken: bool) -> NotificationRequest {
    let body = if action_taken {
        Localized::new(
            "通報してくれた内容を確認して、対応したよ。Tokulyを安心して楽しめる場所にしてくれてありがとう！",
            "We reviewed what you reported and took action. Thanks for helping keep Tokuly safe!",
        )
    } else {
        Localized::new(
            "通報してくれた内容を確認したけど、今回はルール違反にはあたらなかったよ。",
            "We reviewed what you reported and found that it does not break our rules this time.",
        )
    };
    NotificationRequest::new(
        reporter_id,
        KIND_REPORT_RESOLVED,
        Localized::new("通報ありがとう！", "Thanks for your report!"),
        body,
        INBOX_PATH,
    )
    .inbox_only()
    .collapse(format!("report-resolved:{case_id}"))
    .data(serde_json::json!({ "case_id": case_id, "action_taken": action_taken }))
}

/// "The account you reported is deleted" — inbox only. Nobody decided about it, and the notice says so.
pub(crate) fn reported_account_deleted(reporter_id: Uuid, case_id: Uuid) -> NotificationRequest {
    NotificationRequest::new(
        reporter_id,
        KIND_REPORT_RESOLVED,
        Localized::new("通報ありがとう！", "Thanks for your report!"),
        Localized::new(
            "通報してくれたアカウントは削除されたよ。もうTokulyにいないから、通報の確認はここで終わりにするね。",
            "The account you reported has been deleted. It is no longer on Tokuly, so your report is closed.",
        ),
        INBOX_PATH,
    )
    .inbox_only()
    .collapse(format!("report-resolved:{case_id}"))
    .data(serde_json::json!({ "case_id": case_id, "account_deleted": true }))
}

/// "Update this server" — to its admins, inbox and push.
pub(crate) fn security_release(admin_id: Uuid, version: &str) -> NotificationRequest {
    NotificationRequest::new(
        admin_id,
        KIND_SECURITY_RELEASE,
        Localized::new("セキュリティの更新があるよ", "A security update is out"),
        Localized::new(
            format!("Tokuly {version} で安全にかかわる問題が直ったよ。このサーバーを早めに更新してね。"),
            format!("Tokuly {version} fixes a vulnerability. Update this server soon."),
        ),
        tokuly_core::pages::ADMIN,
    )
    .collapse(format!("security-release:{version}"))
}

/// "There is news" — sent to every active user when an announcement is
/// published with the notify option.
pub(crate) fn announcement(
    user_id: Uuid,
    announcement_id: Uuid,
    title: Localized,
    summary: Localized,
    image_url: Option<&str>,
) -> NotificationRequest {
    let request = NotificationRequest::new(
        user_id,
        KIND_ANNOUNCEMENT,
        title,
        summary,
        tokuly_core::pages::announcement(announcement_id),
    )
    .collapse(format!("announcement:{announcement_id}"))
    .data(serde_json::json!({ "announcement_id": announcement_id }));
    match image_url {
        Some(url) => request.image(url),
        None => request,
    }
}

/// An email as `core.mail.send` wants it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub(crate) struct Mail {
    pub subject: String,
    pub text: String,
    pub html: String,
}

/// A notice mail's HTML part: one paragraph each, line breaks kept, escaped.
#[derive(Template)]
#[template(path = "notice.html")]
struct HtmlPart<'a> {
    paragraphs: &'a [String],
}

/// A notice mail's text part, from the same paragraphs.
#[derive(Template)]
#[template(path = "notice.txt")]
struct TextPart<'a> {
    paragraphs: &'a [String],
}

impl Mail {
    fn from_paragraphs(subject: &str, paragraphs: &[String]) -> Self {
        // Rendering fails only when a value's `Display` does, and a `String`'s never does.
        let text = TextPart { paragraphs }.render().expect("strings render");
        let html = HtmlPart { paragraphs }.render().expect("strings render");
        Self { subject: subject.to_owned(), text, html }
    }
}

fn is_japanese(locale: &str) -> bool {
    locale.to_ascii_lowercase().starts_with("ja")
}

/// `expires_at` in the user's time zone, e.g. `2026-12-01 09:00 (Asia/Tokyo)`.
fn local_time(at: DateTime<Utc>, time_zone: &str) -> String {
    match time_zone.parse::<chrono_tz::Tz>() {
        Ok(tz) => format!("{} ({time_zone})", tokuly_core::calendar::clocks_at(at, tz).format("%Y-%m-%d %H:%M")),
        Err(_) => format!("{} (UTC)", at.format("%Y-%m-%d %H:%M")),
    }
}

/// The email telling a user their account was suspended or banned, and that
/// they can appeal by signing in at `sign_in`.
pub(crate) fn suspension_mail(target: &Target, action: &ActionRow, sign_in: &str) -> Mail {
    let (time_zone, reason, expires_at) = (target.time_zone.as_str(), &action.reason, action.expires_at);
    let deadline = action.appeal_until.map(|until| local_time(until, time_zone));
    if is_japanese(&target.locale) {
        let period = match expires_at {
            Some(at) => format!("停止期間: {} まで", local_time(at, time_zone)),
            None => "停止期間: 無期限".to_owned(),
        };
        Mail::from_paragraphs(
            "【Tokuly】アカウントが停止されました",
            &[
                "いつもTokulyをご利用いただきありがとうございます。".to_owned(),
                "コミュニティルールに違反する行為が確認されたため、あなたのアカウントを停止しました。停止中はログインできません。".to_owned(),
                format!("理由: {reason}\n{period}"),
                match deadline {
                    Some(until) => format!(
                        "この判断に納得できない場合は、{until} までに1回、異議を申し立てることができます。次のページでログインの操作をすると、内容の確認と申し立てができます。\n{sign_in}"
                    ),
                    None => format!("次のページでログインの操作をすると、内容を確認できます。\n{sign_in}"),
                },
            ],
        )
    } else {
        let period = match expires_at {
            Some(at) => format!("Suspended until: {}", local_time(at, time_zone)),
            None => "Suspended: permanently".to_owned(),
        };
        Mail::from_paragraphs(
            "Your Tokuly account has been suspended",
            &[
                "Thank you for using Tokuly.".to_owned(),
                "We found activity on your account that breaks the community rules, so the account has been suspended. You cannot sign in while it is suspended.".to_owned(),
                format!("Reason: {reason}\n{period}"),
                match deadline {
                    Some(until) => format!(
                        "If you think this is wrong, you can appeal once, until {until}. Sign in on this page to see the decision and to appeal:\n{sign_in}"
                    ),
                    None => format!("Sign in on this page to see the decision:\n{sign_in}"),
                },
            ],
        )
    }
}

/// What an account may do once an appeal was answered.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Standing {
    Free,
    SuspendedUntil(DateTime<Utc>),
    Banned,
}

/// The answer to an appeal, for somebody who is or was suspended.
pub(crate) fn appeal_answered_mail(
    locale: &str,
    time_zone: &str,
    decided: ModerationActionKind,
    outcome: AppealOutcome,
    answer: &str,
    content: Option<Return>,
    standing: Standing,
) -> Mail {
    let result = appeal_result(decided, outcome, content);
    if is_japanese(locale) {
        let mut paragraphs = vec!["いつもTokulyをご利用いただきありがとうございます。".to_owned(), result.ja];
        if !answer.is_empty() {
            paragraphs.push(format!("運営からの回答: {answer}"));
        }
        paragraphs.push(match standing {
            Standing::Free => "アカウントは停止されていません。Tokulyにログインできます。".to_owned(),
            Standing::SuspendedUntil(until) => {
                format!("アカウントは {} まで停止されています。", local_time(until, time_zone))
            }
            Standing::Banned => "アカウントは無期限で停止されています。".to_owned(),
        });
        Mail::from_paragraphs("【Tokuly】異議申し立てへの回答", &paragraphs)
    } else {
        let mut paragraphs = vec!["Thank you for using Tokuly.".to_owned(), result.en];
        if !answer.is_empty() {
            paragraphs.push(format!("The team's answer: {answer}"));
        }
        paragraphs.push(match standing {
            Standing::Free => "Your account is not suspended. You can sign in to Tokuly.".to_owned(),
            Standing::SuspendedUntil(until) => {
                format!("Your account is suspended until {}.", local_time(until, time_zone))
            }
            Standing::Banned => "Your account is suspended permanently.".to_owned(),
        });
        Mail::from_paragraphs("The answer to your Tokuly appeal", &paragraphs)
    }
}

/// The email telling a user they can sign in again.
pub(crate) fn suspension_lifted_mail(locale: &str) -> Mail {
    if is_japanese(locale) {
        Mail::from_paragraphs(
            "【Tokuly】アカウントの停止が解除されました",
            &[
                "アカウントの停止が解除されました。またTokulyにログインできます！".to_owned(),
                "これからもコミュニティルールを守って、Tokulyを楽しんでくださいね。".to_owned(),
            ],
        )
    } else {
        Mail::from_paragraphs(
            "Your Tokuly account is active again",
            &[
                "The suspension of your account has been lifted. You can sign in to Tokuly again!".to_owned(),
                "Please keep the community rules in mind, and enjoy Tokuly.".to_owned(),
            ],
        )
    }
}

#[cfg(test)]
mod tests {
    use tokuly_proto::common::SubjectType;

    use super::*;

    fn answered(locale: &str, decided: ModerationActionKind, standing: Standing) -> Mail {
        let outcome = AppealOutcome::APPEAL_OUTCOME_REVERSED;
        let content = (decided == ModerationActionKind::MODERATION_ACTION_KIND_REMOVE_CONTENT).then_some(Return::Now);
        appeal_answered_mail(locale, "Asia/Tokyo", decided, outcome, "<確認>しました", content, standing)
    }

    fn suspended(locale: &str, time_zone: &str, reason: &str, until: Option<DateTime<Utc>>) -> Mail {
        let target = Target {
            id: Uuid::nil(),
            roles: Vec::new(),
            email: None,
            locale: locale.into(),
            time_zone: time_zone.into(),
            banned_at: None,
        };
        let day = |day| DateTime::parse_from_rfc3339(day).unwrap().with_timezone(&Utc);
        let action = ActionRow {
            reason: reason.into(),
            expires_at: until,
            appeal_until: Some(day("2026-11-30T00:00:00Z")),
            ..ActionRow::sample(ModerationActionKind::MODERATION_ACTION_KIND_SUSPEND)
        };
        suspension_mail(&target, &action, "https://tokuly.example/login")
    }

    #[test]
    fn warning_goes_to_inbox_and_push_with_the_reason() {
        let user = Uuid::now_v7();
        let n = warning(user, Uuid::nil(), "スパム投稿");
        assert_eq!((n.user_id, n.kind.as_str()), (user, KIND_WARNING));
        assert!(n.inbox && n.push && n.actor_id.is_none());
        assert!(n.body.ja.contains("スパム投稿") && n.body.en.contains("スパム投稿"));
    }

    #[test]
    fn content_removed_quotes_a_shortened_title_when_there_is_one() {
        let subject = (SubjectType::SUBJECT_TYPE_NOTE as i32, Uuid::now_v7());
        let long_title = "あ".repeat(100);
        let n = content_removed(Uuid::now_v7(), Uuid::nil(), subject, &long_title, "違反");
        assert_eq!(n.subject, Some(subject));
        assert!(n.body.ja.contains(&format!("「{}…」", "あ".repeat(QUOTED_TITLE_CHARS - 1))));
        let n = content_removed(Uuid::now_v7(), Uuid::nil(), subject, "  ", "違反");
        assert!(n.body.ja.starts_with("あなたの投稿は") && !n.body.ja.contains('「'));
    }

    #[test]
    fn report_resolved_is_inbox_only_and_says_whether_action_was_taken() {
        let case_id = Uuid::now_v7();
        let acted = report_resolved(Uuid::now_v7(), case_id, true);
        let dismissed = report_resolved(Uuid::now_v7(), case_id, false);
        assert!(acted.inbox && !acted.push);
        assert_eq!(acted.kind, KIND_REPORT_RESOLVED);
        assert_ne!(acted.body.ja, dismissed.body.ja);
        assert_eq!(acted.data["action_taken"], true);
        assert_eq!(dismissed.data["action_taken"], false);
    }

    #[test]
    fn announcement_links_to_the_news_page() {
        let id = Uuid::now_v7();
        let n = announcement(
            Uuid::now_v7(),
            id,
            Localized::new("新機能！", "New!"),
            Localized::same("s"),
            Some("https://x/i.webp"),
        );
        assert_eq!(n.path, format!("/announcements/{id}"));
        assert_eq!(n.image_url.as_deref(), Some("https://x/i.webp"));
        assert_eq!(n.collapse_key.as_deref(), Some(format!("announcement:{id}").as_str()));
    }

    #[test]
    fn suspension_mail_is_localized_and_escapes_html() {
        let until = DateTime::parse_from_rfc3339("2026-12-01T00:00:00Z").unwrap().with_timezone(&Utc);
        let ja = suspended("ja-JP", "Asia/Tokyo", "<b>スパム</b>", Some(until));
        assert!(ja.subject.contains("停止"));
        assert!(ja.text.contains("2026-12-01 09:00 (Asia/Tokyo)"), "{}", ja.text);
        assert!(ja.html.contains("&#60;b&#62;スパム&#60;/b&#62;") && !ja.html.contains("<b>"));

        let en = suspended("en", "Nowhere/Invalid", "spam", None);
        assert!(en.subject.contains("suspended") && en.text.contains("permanently"));
        let en = suspended("en", "Nowhere/Invalid", "spam", Some(until));
        assert!(en.text.contains("2026-12-01 00:00 (UTC)"));

        assert!(suspension_lifted_mail("ja").subject.contains("解除"));
        assert!(suspension_lifted_mail("fr").subject.contains("active again"));
    }

    #[test]
    fn mails_render_as_before() {
        let until = DateTime::parse_from_rfc3339("2026-12-01T00:00:00Z").unwrap().with_timezone(&Utc);
        for (name, mail) in [
            ("suspension_ja", suspended("ja", "Asia/Tokyo", "スパム & <宣伝>", Some(until))),
            ("suspension_en", suspended("en", "UTC", "spam", None)),
            ("suspension_lifted_ja", suspension_lifted_mail("ja")),
            ("appeal_reversed_ja", answered("ja", ModerationActionKind::MODERATION_ACTION_KIND_BAN, Standing::Free)),
            (
                "appeal_reversed_en",
                answered(
                    "en",
                    ModerationActionKind::MODERATION_ACTION_KIND_REMOVE_CONTENT,
                    Standing::SuspendedUntil(until),
                ),
            ),
        ] {
            insta::assert_snapshot!(format!("{name}_text"), mail.text);
            insta::assert_snapshot!(format!("{name}_html"), mail.html);
        }
    }
}
