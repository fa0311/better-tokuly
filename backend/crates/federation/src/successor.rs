//! The account another one moves to: elsewhere, or one of this server's. Both ways of a move ask the same of it
//! ([`crate::leaving`] for an account here that moves, [`crate::moving`] for one elsewhere).
use tokuly_core::prelude::*;
use tokuly_media::remote::{self as remote_files, Kind};
use tokuly_proto::{
    common::Image,
    federation::{MoveTarget, RemoteAccountRef},
};

use crate::{
    Federation,
    documents::LocalActor,
    remote::{FetchError, RemoteActor, authority, parse_address, shown_address},
};

/// An account that others can move to.
#[derive(Debug, Clone)]
pub(crate) enum Successor {
    /// On another server.
    There(Box<RemoteActor>),
    /// On this one.
    Here(Box<LocalActor>),
}

/// Why an account cannot be moved to.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Unfit {
    /// It is the account that moves.
    Itself,
    /// Suspended by its own server.
    Suspended,
    /// It moved on itself.
    Moved,
    /// It does not say that it is the account that moves (`alsoKnownAs`).
    NotLinked,
}

impl From<Unfit> for AppError {
    fn from(unfit: Unfit) -> Self {
        match unfit {
            Unfit::Itself => Self::invalid("MOVE_TARGET_IS_SELF", "that is the account that moves"),
            Unfit::Suspended => Self::not_found("REMOTE_ACCOUNT_SUSPENDED", "its own server suspended the account"),
            Unfit::Moved => Self::precondition("MOVE_TARGET_MOVED", "that account moved to another one itself"),
            Unfit::NotLinked => Self::precondition(
                "MOVE_TARGET_NOT_LINKED",
                "that account does not name this one as its owner's (alsoKnownAs)",
            ),
        }
    }
}

impl Successor {
    /// Whether the account at `old` can move here.
    pub(crate) fn fit_for(&self, old: &str, own_uri: &str) -> Result<(), Unfit> {
        let (suspended, moved, aliases) = match self {
            Self::There(actor) => (actor.suspended_there_at.is_some(), actor.moved_at.is_some(), &actor.also_known_as),
            Self::Here(actor) => (actor.suspended, actor.moved.is_some(), &actor.also_known_as),
        };
        if own_uri == old {
            Err(Unfit::Itself)
        } else if suspended {
            Err(Unfit::Suspended)
        } else if moved {
            Err(Unfit::Moved)
        } else if !aliases.iter().any(|alias| alias == old) {
            Err(Unfit::NotLinked)
        } else {
            Ok(())
        }
    }

    /// Its user, when it is one of this server's.
    pub(crate) fn user_id(&self) -> Option<Uuid> {
        match self {
            Self::There(_) => None,
            Self::Here(actor) => Some(actor.id),
        }
    }
}

impl Federation {
    pub(crate) fn uri_of(&self, successor: &Successor) -> String {
        match successor {
            Successor::There(actor) => actor.uri.clone(),
            Successor::Here(actor) => self.urls.actor(actor.actor_id),
        }
    }

    /// `@name@host`.
    pub(crate) fn address_of(&self, successor: &Successor) -> String {
        match successor {
            Successor::There(actor) => actor.address(),
            Successor::Here(actor) => self.urls.address(&actor.handle),
        }
    }

    /// [`Self::address_of`] as a person is shown it.
    pub(crate) fn shown_address_of(&self, successor: &Successor) -> String {
        match successor {
            Successor::There(actor) => actor.shown_address(),
            Successor::Here(actor) => shown_address(&actor.handle, self.urls.host()),
        }
    }

    /// The page of the app that shows it.
    pub(crate) fn path_of(&self, successor: &Successor) -> tokuly_core::pages::PagePath {
        match successor {
            Successor::There(actor) => tokuly_core::pages::fediverse(actor.address()),
            Successor::Here(actor) => tokuly_core::pages::USER.path(&actor.handle),
        }
    }

    pub(crate) fn successor_ref(&self, successor: &Successor) -> RemoteAccountRef {
        RemoteAccountRef {
            actor_url: self.uri_of(successor),
            address: self.address_of(successor),
            handle: match successor {
                Successor::There(_) => String::new(),
                Successor::Here(actor) => actor.handle.clone(),
            },
            ..Default::default()
        }
    }

    pub(crate) fn successor_view(&self, successor: &Successor) -> MoveTarget {
        let (display_name, avatar) = match successor {
            Successor::There(actor) => {
                let url = &actor.avatar_url;
                let avatar = (!url.is_empty()).then(|| remote_files::proxy_url(&self.core, Kind::Icon, url));
                (actor.display_name.clone(), avatar)
            }
            Successor::Here(actor) => (actor.display_name.clone(), actor.avatar_url.clone()),
        };
        MoveTarget {
            actor_url: self.uri_of(successor),
            address: self.address_of(successor),
            display_name,
            avatar: avatar.map(|url| Image { url, ..Default::default() }).into(),
            ..Default::default()
        }
    }

    /// The account at an actor's address, as it is now (`fresh`: asked of its server) or as it was within a day.
    /// `Gone` for one here that does not federate.
    pub(crate) async fn successor_at(
        &self,
        uri: &str,
        fresh: bool,
        requester: Option<&str>,
    ) -> Result<Successor, FetchError> {
        if let Some(actor_id) = self.urls.actor_id(uri) {
            let account = self.presented_actor(actor_id).await.map_err(|e| FetchError::Failed(e.to_string()))?;
            return account.map(|account| Successor::Here(Box::new(account))).ok_or(FetchError::Gone);
        }
        let actor = match fresh {
            true => self.actor_now(uri, requester).await?.0,
            false => self.actor_at(uri, requester).await?,
        };
        Ok(Successor::There(Box::new(actor)))
    }

    /// The account a person names by its address (`@name@host`), its profile's or its actor's, as it is now.
    pub(crate) async fn successor_named(&self, typed: &str, requester: Option<&str>) -> AppResult<Successor> {
        let typed = typed.trim();
        let is_url = typed.starts_with("https://") || typed.starts_with("http://");
        let not_had = crate::following::not_found;
        if is_url {
            let url = url::Url::parse(typed)
                .map_err(|_| AppError::invalid("INVALID_ADDRESS", "that is not the address of an account"))?;
            if authority(&url).as_deref() == Some(self.urls.host()) {
                // As parsed: the server's name may be typed in Japanese, and an actor's id has it as it travels.
                if self.urls.actor_id(url.as_str()).is_some() {
                    return self.successor_at(url.as_str(), true, None).await.map_err(not_had);
                }
                let handle = self.urls.handle_of_page(&url).ok_or_else(|| not_had(FetchError::Gone))?;
                return self.here(&handle).await;
            }
            let uri = self.actor_uri_of_page(typed, requester).await.map_err(not_had)?;
            return self.successor_at(&uri, true, requester).await.map_err(not_had);
        }
        let (name, host) = parse_address(typed)
            .ok_or_else(|| AppError::invalid("INVALID_ADDRESS", "an address looks like @name@host"))?;
        if self.urls.is_host(&host) {
            return self.here(&name).await;
        }
        let known = self.actor_by_address(&name, &host, requester).await.map_err(not_had)?;
        self.successor_at(&known.uri, true, requester).await.map_err(not_had)
    }

    async fn here(&self, handle: &str) -> AppResult<Successor> {
        match self.presented_by_handle(handle).await? {
            Some(account) => Ok(Successor::Here(Box::new(account))),
            None => Err(crate::following::not_found(FetchError::Gone)),
        }
    }

    /// Whether nobody here newly follows it: its server is limited.
    pub(crate) async fn takes_no_follows(&self, successor: &Successor) -> AppResult<bool> {
        match successor {
            Successor::There(actor) => Ok(self.policy_of(&actor.host).await?.refuses_follows()),
            Successor::Here(_) => Ok(false),
        }
    }

    /// Whether `user_id` and it are in a block.
    pub(crate) async fn in_a_block(&self, user_id: Uuid, successor: &Successor) -> AppResult<bool> {
        match successor {
            Successor::There(actor) => Ok(sqlx::query_scalar(
                "SELECT EXISTS (SELECT 1 FROM federation_blocked_actors WHERE user_id = $1 AND actor_uri = $2)
                     OR EXISTS (SELECT 1 FROM federation_blocked_by WHERE user_id = $1 AND actor_uri = $2)",
            )
            .bind(user_id)
            .bind(&actor.uri)
            .fetch_one(&self.core.db)
            .await?),
            Successor::Here(actor) => self.people().in_a_block(user_id, actor.id).await,
        }
    }

    /// `user_id`, who blocked the account that moved, blocks it.
    pub(crate) async fn block_successor(&self, user_id: Uuid, successor: &Successor) -> AppResult<()> {
        match successor {
            Successor::There(actor) => {
                let mut tx = self.core.db.begin().await?;
                self.block_in(&mut tx, user_id, &actor.uri).await?;
                tx.commit().await?;
                tokuly_social::admission::elsewhere_changed(&self.core, user_id).await;
                Ok(())
            }
            Successor::Here(actor) => self.people().block(user_id, actor.id).await,
        }
    }

    /// `user_id` follows it in place of an account here: `false` when they cannot (they do not federate and it is
    /// elsewhere, one of the two blocked the other, it takes no follow from them). Following it already is no error.
    pub(crate) async fn follow_successor(&self, user_id: Uuid, successor: &Successor) -> AppResult<bool> {
        let actor = match successor {
            Successor::There(actor) => actor,
            Successor::Here(actor) => return self.people().follow_instead(user_id, actor.id).await,
        };
        let Some(me) = self.federating(user_id).await?.filter(|me| me.moved.is_none()) else { return Ok(false) };
        if self.in_a_block(user_id, successor).await? {
            return Ok(false);
        }
        let mut tx = self.core.db.begin().await?;
        Self::lock_following(&mut tx, user_id).await?;
        let already: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $2)",
        )
        .bind(user_id)
        .bind(&actor.uri)
        .fetch_one(&mut *tx)
        .await?;
        if !already {
            self.ask_to_follow(&mut tx, user_id, me.actor_id, actor).await?;
        }
        tx.commit().await?;
        Ok(true)
    }
}
