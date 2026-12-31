//! A mini app's card in a message or a post (`common.v1.MiniAppCard`): as it is stored, and as the plain text whatever
//! reads text only gets of it.
//!
//! The rules of its fields are the proto's. Whether the mini app can be opened is asked for each viewer when they see
//! the card (`GetMiniApp`), as with a link to it.
use serde_json::Value;
use tokuly_proto::common::{MiniAppCard, MiniAppCardButton};
use url::form_urlencoded;

use crate::{
    error::{AppError, AppResult},
    ids::parse_id,
    pages,
};

/// A card about to be posted.
#[derive(Debug, Clone)]
pub struct NewCard(MiniAppCard);

impl NewCard {
    /// The card of a request, which passed the rules of the proto.
    pub fn from_input(input: &MiniAppCard) -> AppResult<Self> {
        Ok(Self(MiniAppCard {
            app_id: parse_id(&input.app_id)?.to_string(),
            title: input.title.trim().to_owned(),
            text: input.text.trim().to_owned(),
            path: input.path.clone(),
            buttons: input
                .buttons
                .iter()
                .map(|button| MiniAppCardButton {
                    label: button.label.trim().to_owned(),
                    path: button.path.clone(),
                    ..Default::default()
                })
                .collect(),
            ..Default::default()
        }))
    }

    /// Its words, then the link that opens it (`miniAppHref` of `@tokuly/core/miniapps`).
    pub fn plain_text(&self, public_url: &str) -> AppResult<String> {
        let card = &self.0;
        let page = pages::mini_app(parse_id(&card.app_id)?);
        let path = Some(card.path.as_str()).filter(|path| !matches!(*path, "" | "/"));
        let query = path.map(|path| form_urlencoded::Serializer::new(String::new()).append_pair("p", path).finish());
        let link = format!("{public_url}{page}{}", query.map(|query| format!("?{query}")).unwrap_or_default());
        Ok([card.title.as_str(), card.text.as_str(), link.as_str()]
            .into_iter()
            .filter(|line| !line.is_empty())
            .collect::<Vec<_>>()
            .join("\n"))
    }

    /// What the buttons say.
    pub fn labels(&self) -> impl Iterator<Item = &str> {
        self.0.buttons.iter().map(|button| button.label.as_str())
    }

    pub fn to_json(&self) -> AppResult<Value> {
        serde_json::to_value(&self.0).map_err(|e| AppError::internal(anyhow::anyhow!("card encode: {e}")))
    }
}

/// The card a stored message or post has.
pub fn stored(value: Option<&Value>) -> Option<MiniAppCard> {
    serde_json::from_value(value?.clone()).ok()
}

/// All that people read of a message or a post: its text, and what the buttons of its card say. For whoever judges
/// it (a report, the versions kept of it).
pub fn all_words(text: &str, card: Option<&Value>) -> String {
    let labels = stored(card).into_iter().flat_map(|card| card.buttons).map(|button| format!("［{}］", button.label));
    let labels = labels.collect::<Vec<_>>().join(" ");
    if labels.is_empty() { text.to_owned() } else { format!("{text}\n{labels}") }
}

#[cfg(test)]
mod tests {
    use super::*;

    const APP: &str = "0190b3a4-5c6d-7e8f-9a0b-1c2d3e4f5a6b";

    fn card(path: &str, labels: &[&str]) -> NewCard {
        let buttons = labels.iter().map(|label| MiniAppCardButton {
            label: (*label).to_owned(),
            path: "/?a=1".to_owned(),
            ..Default::default()
        });
        NewCard::from_input(&MiniAppCard {
            app_id: APP.to_uppercase(),
            title: " 焼肉 ".to_owned(),
            text: "3人\n".to_owned(),
            path: path.to_owned(),
            buttons: buttons.collect(),
            ..Default::default()
        })
        .unwrap()
    }

    /// The same text the web made of a card before it was one: `cardMessage` in `@tokuly/core/miniapps`.
    #[test]
    fn a_card_reads_as_its_words_and_its_link() {
        let link = format!("https://tokuly.example/miniapps/{APP}");
        assert_eq!(card("/", &[]).plain_text("https://tokuly.example").unwrap(), format!("焼肉\n3人\n{link}"));
        assert_eq!(
            card("/?t=1200&w=割 勘", &["払った"]).plain_text("https://tokuly.example").unwrap(),
            format!("焼肉\n3人\n{link}?p=%2F%3Ft%3D1200%26w%3D%E5%89%B2+%E5%8B%98")
        );
    }

    #[test]
    fn whoever_judges_a_card_reads_its_buttons_too() {
        let stored = card("/", &["行ける", " 行けない "]).to_json().unwrap();
        assert_eq!(all_words("焼肉", Some(&stored)), "焼肉\n［行ける］ ［行けない］");
        assert_eq!(all_words("焼肉", None), "焼肉");
    }
}
