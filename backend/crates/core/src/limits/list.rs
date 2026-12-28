//! Every rate limit there is, by domain. A limit cannot be used without
//! standing here under one of the two kinds; which one a limit belongs to is
//! said in the [module's documentation](super).
use super::Limit;

macro_rules! limits {
    ($(
        $domain:ident {
            refuses { $($refusing:ident = $refusing_name:literal,)* }
            lets_through { $($passing:ident = $passing_name:literal,)* }
        }
    )*) => {
        $(
            $(pub const $refusing: Limit = Limit::refuses($refusing_name);)*
            $(pub const $passing: Limit = Limit::lets_through($passing_name);)*
        )*

        /// Every limit, with the name of its constant.
        #[cfg(test)]
        pub(super) const ALL: &[(&str, Limit)] = &[$(
            $((stringify!($refusing), $refusing),)*
            $((stringify!($passing), $passing),)*
        )*];
    };
}

limits! {
    admin {
        refuses {
            ADMIN_ADDRESSES = "admin-addresses",
            ADMIN_REVEALS = "admin-reveals",
            APPEAL_TOKEN_IP = "appeal-token:ip",
        }
        lets_through {
            ADMIN_DEAD_LETTERS = "admin-dead-letters",
            ADMIN_DEAD_LETTERS_REDRIVE = "admin-dead-letters-redrive",
            ADMIN_SANCTION = "admin-sanction",
            ADMIN_SETTINGS = "admin:settings",
            ADMIN_STATS = "admin-stats",
            ANNOUNCEMENTS = "announcements",
            APPEALS = "appeals",
            CLIENT_ERRORS = "client-errors",
        }
    }
    ask {
        refuses {
            ASK_HINT = "ask:hint",
        }
        lets_through {
            ASK_ANSWER = "ask:answer",
            ASK_BLOCK = "ask:block",
            ASK_BOX = "ask:box",
            ASK_PAIR = "ask:pair",
            ASK_PROMPT = "ask:prompt",
            ASK_ROUND = "ask:round",
            ASK_SEND = "ask:send",
        }
    }
    chat {
        refuses {
            CHAT_AI = "chat-ai",
            CHAT_BOT = "chat-bot",
            CHAT_BOT_CONVERSATION = "chat-bot-conversation",
            CHAT_BOT_SUMMARY = "chat-bot-summary",
        }
        lets_through {
            CHAT_ADD_MEMBERS = "chat-add-members",
            CHAT_AI_KEY = "chat-ai-key",
            CHAT_BOT_INSTRUCTIONS = "chat-bot-instructions",
            CHAT_BOT_MEMORY = "chat-bot-memory",
            CHAT_CALL = "chat-call",
            CHAT_DISAPPEARING = "chat-disappearing",
            CHAT_GROUP_CREATE = "chat-group-create",
            CHAT_GROUP_UPDATE = "chat-group-update",
            CHAT_INVITE_CANCEL = "chat-invite-cancel",
            CHAT_INVITE_CREATE = "chat-invite-create",
            CHAT_INVITE_JOIN = "chat-invite-join",
            CHAT_INVITE_PREVIEW = "chat-invite-preview",
            CHAT_JOIN = "chat-join",
            CHAT_JOIN_ASK = "chat-join-ask",
            CHAT_JOIN_RESPOND = "chat-join-respond",
            CHAT_NOTICE = "chat-notice",
            CHAT_OPEN = "chat-open",
            CHAT_PERSONA = "chat-persona",
            CHAT_PIN = "chat-pin",
            CHAT_POV = "chat-pov",
            CHAT_POV_GROUP = "chat-pov-group",
            CHAT_PRESENCE = "chat-presence",
            CHAT_REACT = "chat-react",
            CHAT_VOTE = "chat-vote",
            CHAT_ROLE = "chat-role",
            CHAT_SEARCH = "chat-search",
            CHAT_SEARCH_ALL = "chat-search-all",
            CHAT_SECRET_CLAIM = "chat-secret-claim",
            CHAT_SECRET_COMMIT = "chat-secret-commit",
            CHAT_SECRET_DEVICE = "chat-secret-device",
            CHAT_SECRET_KP = "chat-secret-kp",
            CHAT_SECRET_START = "chat-secret-start",
            CHAT_SEND = "chat-send",
            CHAT_SILENCE = "chat-silence",
            CHAT_TYPING = "chat-typing",
        }
    }
    community {
        refuses {
            COMMUNITY_REVEAL = "community:reveal",
        }
        lets_through {
            COMMUNITY_ANNOUNCE = "community:announce",
            COMMUNITY_CHECK_IN = "community:check-in",
            COMMUNITY_CHECK_IN_BY_HAND = "community:check-in-by-hand",
            COMMUNITY_COMMUNITY_EDIT = "community:community-edit",
            COMMUNITY_CREATE = "community:create",
            COMMUNITY_DIRECTORY = "community:directory",
            COMMUNITY_EDIT = "community:edit",
            COMMUNITY_EVENT = "community:event",
            COMMUNITY_EVENT_EDIT = "community:event-edit",
            COMMUNITY_HANDLE = "community:handle",
            COMMUNITY_INVITE = "community:invite",
            COMMUNITY_INVITE_PREVIEW = "community:invite-preview",
            COMMUNITY_JOIN = "community:join",
            COMMUNITY_JOIN_REQUEST = "community:join-request",
            COMMUNITY_MEMBER_SEARCH = "community:member-search",
            COMMUNITY_MENTION = "community:mention",
            COMMUNITY_MENTIONS = "community:mentions",
            COMMUNITY_POST = "community:post",
            COMMUNITY_POST_HOUR = "community:post-hour",
            COMMUNITY_ROLE = "community:role",
            COMMUNITY_RSVP = "community:rsvp",
            COMMUNITY_SANCTION = "community:sanction",
            COMMUNITY_STAFF = "community:staff",
            COMMUNITY_TRANSFER = "community:transfer",
            COMMUNITY_VISIBILITY = "community:visibility",
            COMMUNITY_VOTE = "community:vote",
        }
    }
    core {
        refuses {}
        lets_through {
            ALL_ADDR = "all:addr",
            ALL_NET = "all:net",
            ALL_USER = "all:user",
            API = "api",
        }
    }
    dev {
        refuses {
            DEV_APP_PAYMENT = "dev-app-payment",
            DEV_CONSENT_APPROVE = "dev-consent-approve",
            DEV_DEVICE_START = "dev-device-start",
            DEV_MINI_APP_AUTHORIZE = "dev-mini-app-authorize",
            DEV_OAUTH = "dev-oauth",
            DEV_TOKEN_CREATE = "dev-token-create",
            DEV_USER_CODE = "dev-user-code",
            DEV_WEBHOOK_CHALLENGE = "dev-webhook-challenge",
            DEV_WEBHOOK_CHALLENGE_HOST = "dev-webhook-challenge-host",
            DEV_WEBHOOK_CREATE = "dev-webhook-create",
            DEV_WEBHOOK_HOST = "dev-webhook-host",
            DEV_WEBHOOK_OUT = "dev-webhook-out",
            DEV_WEBHOOK_PING = "dev-webhook-ping",
            DEV_WEBHOOK_REPLAY = "dev-webhook-replay",
            DEV_WEBHOOK_UPDATE = "dev-webhook-update",
        }
        lets_through {
            DEV_APP_CREATE = "dev-app-create",
            DEV_APP_UPDATE = "dev-app-update",
            DEV_BOT_CREATE = "dev-bot-create",
            DEV_BOT_HANDLE = "dev-bot-handle",
            DEV_BOT_OFFER = "dev-bot-offer",
            DEV_BOT_SWITCH = "dev-bot-switch",
            DEV_BOT_UPDATE = "dev-bot-update",
            DEV_CONSENT_MINI_APP_MINE = "dev-consent-mini-app-mine",
            DEV_CONSENT_MINI_APP_OPEN = "dev-consent-mini-app-open",
            DEV_CONSENT_MINI_APP_STORE = "dev-consent-mini-app-store",
            DEV_CONSENT_MINI_APP_STORE_TOKEN = "dev-consent-mini-app-store-token",
            DEV_CONSENT_MINI_APP_VIEW = "dev-consent-mini-app-view",
            DEV_CONSENT_MINI_APP_VIEW_TOKEN = "dev-consent-mini-app-view-token",
            DEV_CONSENT_VIEW = "dev-consent-view",
            DEV_DESCRIPTOR = "dev-descriptor",
            DEV_MINI_APP_PEOPLE = "dev-mini-app-people",
            DEV_MINI_APP_REVIEW = "dev-mini-app-review",
            DEV_MINI_APP_SUBMIT = "dev-mini-app-submit",
            DEV_MINI_APP_UPDATE = "dev-mini-app-update",
            DEV_MODE = "dev-mode",
            DEV_REFERENCE = "dev-reference",
            DEV_SECRET_ROTATE = "dev-secret-rotate",
            DEV_USAGE = "dev-usage",
            DEV_WEBHOOK_ROTATE = "dev-webhook-rotate",
        }
    }
    emoji {
        refuses {}
        lets_through {
            EMOJI_CATALOG = "emoji-catalog",
            EMOJI_CHANGES = "emoji-changes",
            EMOJI_DECIDE = "emoji-decide",
            EMOJI_DECK = "emoji-deck",
            EMOJI_EDIT = "emoji-edit",
            EMOJI_EXPORT = "emoji-export",
            EMOJI_IMPORT = "emoji-import",
            EMOJI_NAME = "emoji-name",
            EMOJI_READ = "emoji-read",
            EMOJI_SEARCH = "emoji-search",
            EMOJI_SUBMIT = "emoji-submit",
            EMOJI_TRUST = "emoji-trust",
            EMOJI_USE = "emoji-use",
        }
    }
    engagement {
        refuses {}
        lets_through {
            ENGAGEMENT_BOOKMARK = "engagement:bookmark",
            ENGAGEMENT_COMMENT_BLOCK = "engagement:comment:block",
            ENGAGEMENT_COMMENT_EDIT = "engagement:comment:edit",
            ENGAGEMENT_COMMENT_HOUR = "engagement:comment:hour",
            ENGAGEMENT_COMMENT_MINUTE = "engagement:comment:minute",
            ENGAGEMENT_COMMENT_SETTINGS = "engagement:comment:settings",
            ENGAGEMENT_LINKS = "engagement:links",
            ENGAGEMENT_REACTION = "engagement:reaction",
            ENGAGEMENT_REACTION_SETTINGS = "engagement:reaction-settings",
            ENGAGEMENT_REPORT = "engagement:report",
            ENGAGEMENT_SHARE = "engagement:share",
        }
    }
    federation {
        refuses {
            FEDERATION_FETCH = "federation:fetch",
        }
        lets_through {
            FEDERATION_ALIASES = "federation:aliases",
            FEDERATION_ANSWERS = "federation:answers",
            FEDERATION_DECISIONS = "federation:decisions",
            FEDERATION_FOLLOWS = "federation:follows",
            FEDERATION_FOLLOW_PAIR = "federation:follow-pair",
            FEDERATION_HIDES = "federation:hides",
            FEDERATION_INBOX_HOST = "federation:inbox:host",
            FEDERATION_INBOX_IP = "federation:inbox:ip",
            FEDERATION_LOOKUPS = "federation:lookups",
            FEDERATION_MOVE = "federation:move",
            FEDERATION_MOVES = "federation:moves",
            FEDERATION_MOVE_CHECKS = "federation:move-checks",
            FEDERATION_POSTS = "federation:posts",
            FEDERATION_READ = "federation:read",
            FEDERATION_READS = "federation:reads",
            FEDERATION_REMOVE = "federation:remove",
            FEDERATION_ROTATE = "federation:rotate",
            FEDERATION_SETTING = "federation:setting",
            FEDERATION_TAKEN_BACK = "federation:taken-back",
            FEDERATION_UNDO_MOVE = "federation:undo-move",
            FEDERATION_VOTES = "federation:votes",
        }
    }
    feed {
        refuses {
            FEED_NEWS_REFRESH = "feed:news-refresh",
        }
        lets_through {
            FEED_CLEAR = "feed:clear",
            FEED_KIND_VISIBILITY = "feed:kind-visibility",
            FEED_NEWS_CLICK = "feed:news-click",
            FEED_NEWS_FEEDBACK = "feed:news-feedback",
            FEED_OPENED = "feed:opened",
            FEED_RECAP_COMPUTE = "feed:recap-compute",
            FEED_STORY_SEEN = "feed:story-seen",
        }
    }
    geo {
        refuses {
            GEO_DIRECTIONS = "geo-directions",
            GEO_GEOCODE = "geo-geocode",
            GEO_PLACE_SEARCH = "geo-place-search",
        }
        lets_through {
            GEO_ALERT = "geo-alert",
            GEO_CHECKIN = "geo-checkin",
            GEO_DELETE_HISTORY = "geo-delete-history",
            GEO_DROP = "geo-drop",
            GEO_DROP_OPEN = "geo-drop-open",
            GEO_GHOST = "geo-ghost",
            GEO_IMPORT = "geo-import",
            GEO_LEADERBOARD = "geo-leaderboard",
            GEO_PLACE = "geo-place",
            GEO_REPORT = "geo-report",
            GEO_SHARE = "geo-share",
            GEO_SHARE_VIEW = "geo-share-view",
            GEO_SHARE_WATCH = "geo-share-watch",
            GEO_SOS = "geo-sos",
            GEO_TRIP = "geo-trip",
            GEO_TURF = "geo-turf",
            GEO_WATCH = "geo-watch",
        }
    }
    identity {
        refuses {
            CHALLENGE_IP = "challenge:ip",
            CONFIRM_PW = "confirm-pw",
            CONFIRM_PW_DAY = "confirm-pw-day",
            DEVCODE_USER = "devcode:user",
            DEVLOGIN_IP = "devlogin:ip",
            DEVPOLL = "devpoll",
            EMAIL_CHANGE = "email-change",
            HANDOFF = "handoff",
            HANDOFF_IP = "handoff:ip",
            LINK_CHECK_NEW = "link-check-new",
            LINK_RECHECK = "link-recheck",
            PASSKEY_FINISH_IP = "passkey:finish:ip",
            PASSKEY_IP = "passkey:ip",
            RESET_FINISH_IP = "reset:finish:ip",
            RESET_IP = "reset:ip",
            RESET_USER = "reset:user",
            SIGNIN_ID = "signin:id",
            SIGNIN_IP = "signin:ip",
            SIGNIN_USER = "signin:user",
            SIGNUP = "signup",
            SIGNUP_INVITE = "signup:invite",
            SWITCH_IP = "switch:ip",
            SWITCH_SESSION = "switch:session",
            TOTP = "totp",
            TOTP_DAY = "totp-day",
            VERIFY_MAIL = "verify-mail",
        }
        lets_through {
            CHANGE_BIRTHDATE = "change-birthdate",
            DEVICE_ACCOUNTS = "device-accounts",
            EXPORT = "export",
            HANDLE_CHANGE = "handle-change",
            HANDLE_CHECK = "handle:check",
            PIN_SONG = "pin-song",
            PROFILE_EXTRAS = "profile-extras",
            SET_BIRTHDATE = "set-birthdate",
            TAG_SUGGEST = "tag-suggest",
            USER_SEARCH = "user-search",
        }
    }
    invites {
        refuses {}
        lets_through {
            INVITES_JOIN = "invites:join",
            INVITES_MAKE = "invites:make",
            INVITES_PREVIEW = "invites:preview",
        }
    }
    live {
        refuses {
            LIVE_GIFT = "live-gift",
        }
        lets_through {
            LIVE_ANALYTICS = "live-analytics",
            LIVE_APPOINT = "live-appoint",
            LIVE_CHAT = "live-chat",
            LIVE_CLIP = "live-clip",
            LIVE_CLIP_EDIT = "live-clip-edit",
            LIVE_CREATE = "live-create",
            LIVE_DASHBOARD = "live-dashboard",
            LIVE_HOOK_FAILURES = "live:hook-failures",
            LIVE_KEY = "live-key",
            LIVE_LISTS = "live-lists",
            LIVE_MODERATE = "live-moderate",
            LIVE_OVERLAY = "live-overlay",
            LIVE_OVERLAY_EDIT = "live-overlay-edit",
            LIVE_POLL = "live-poll",
            LIVE_RAID = "live-raid",
            LIVE_RAID_SETTINGS = "live-raid-settings",
            LIVE_REMINDER = "live-reminder",
            LIVE_REPLAY = "live-replay",
            LIVE_START = "live-start",
            LIVE_TEST_ALERT = "live-test-alert",
            LIVE_UPDATE = "live-update",
            LIVE_VOTE = "live-vote",
            LIVE_WATCH = "live-watch",
        }
    }
    media {
        refuses {
            MEDIA_LINK_IMAGE_HOST = "media:link-image-host",
            MEDIA_PREVIEW_HOST = "media:preview-host",
            MEDIA_REMOTE_AV_HOST = "media:remote-av-host",
            MEDIA_REMOTE_ICON_HOST = "media:remote-icon-host",
            MEDIA_REMOTE_IMAGE_HOST = "media:remote-image-host",
            MEDIA_REMOTE_VIDEO_HOST = "media:remote-video-host",
            MEDIA_TEXT_WALK = "media:text-walk",
        }
        lets_through {
            MEDIA_CARD_IMAGE_CLIENT = "media:card-image-client",
            MEDIA_COMPLETE = "media:complete",
            MEDIA_CUTOUT = "media:cutout",
            MEDIA_LINK_IMAGE_CLIENT = "media:link-image-client",
            MEDIA_PREVIEW = "media:preview",
            MEDIA_REMOTE_AV_CLIENT = "media:remote-av-client",
            MEDIA_REMOTE_NEW_CLIENT = "media:remote-new-client",
            MEDIA_TEXT_LINK = "media:text-link",
            MEDIA_UPLOAD = "media:upload",
        }
    }
    moments {
        refuses {}
        lets_through {
            MOMENTS_DELETE = "moments-delete",
            MOMENTS_POST = "moments-post",
            MOMENTS_REACT = "moments-react",
            MOMENTS_REACTED = "moments-reacted",
            MOMENTS_READ = "moments-read",
            MOMENTS_REALMOJI = "moments-realmoji",
            MOMENTS_SETTINGS = "moments-settings",
            MOMENTS_VLOG_DELETE = "moments-vlog-delete",
            MOMENTS_VLOG_POST = "moments-vlog-post",
            MOMENTS_VLOG_READ = "moments-vlog-read",
        }
    }
    notes {
        refuses {}
        lets_through {
            NOTES_ANTENNA_CHANGE = "notes:antenna-change",
            NOTES_ASK_AGAIN = "notes:ask-again",
            NOTES_CHANNEL_CREATE = "notes:channel-create",
            NOTES_CHANNEL_FOLLOW = "notes:channel-follow",
            NOTES_CHANNEL_MODERATORS = "notes:channel-moderators",
            NOTES_CHANNEL_PIN = "notes:channel-pin",
            NOTES_CHANNEL_REMOVE = "notes:channel-remove",
            NOTES_CHANNEL_UPDATE = "notes:channel-update",
            NOTES_DRAFT = "notes:draft",
            NOTES_EDIT = "notes:edit",
            NOTES_HASHTAG_SEARCH = "notes:hashtag-search",
            NOTES_LIST_CHANGE = "notes:list-change",
            NOTES_LIST_CREATE = "notes:list-create",
            NOTES_LIST_FOLLOW = "notes:list-follow",
            NOTES_LIST_NOTICES = "notes:list-notices",
            NOTES_MUTES = "notes:mutes",
            NOTES_POST = "notes:post",
            NOTES_POST_DAY = "notes:post-day",
            NOTES_REACT = "notes:react",
            NOTES_STORY = "notes:story",
            NOTES_STORY_REACT = "notes:story-react",
            NOTES_VIEWS = "notes:views",
            NOTES_VISIBILITY = "notes:visibility",
            NOTES_VOTE = "notes:vote",
        }
    }
    notify {
        refuses {}
        lets_through {
            NOTIFY_MUTE = "notify-mute",
            NOTIFY_PUSH = "notify-push",
            NOTIFY_PUSH_PAIR = "notify-push-pair",
            NOTIFY_URGENT_PAIR = "notify-urgent-pair",
            PUSH_REGISTER = "push-register",
            PUSH_TEST = "push-test",
        }
    }
    plans {
        refuses {}
        lets_through {
            PLANS_CHECKLIST = "plans:checklist",
            PLANS_COUNTDOWN = "plans:countdown",
            PLANS_COUNTER = "plans:counter",
            PLANS_COUNTER_PAIR = "plans:counter-pair",
            PLANS_COUNTER_UPDATE = "plans:counter:update",
            PLANS_COUPLE_INVITE = "plans:couple:invite",
            PLANS_COUPLE_INVITE_PAIR = "plans:couple:invite-pair",
            PLANS_CREATE = "plans:create",
            PLANS_EXPENSE = "plans:expense",
            PLANS_FREE_ALERT = "plans:free:alert",
            PLANS_FREE_ANSWER = "plans:free:answer",
            PLANS_FREE_ANSWER_PAIR = "plans:free:answer-pair",
            PLANS_FREE_SET = "plans:free:set",
            PLANS_INVITATIONS = "plans:invitations",
            PLANS_INVITE = "plans:invite",
            PLANS_INVITE_PAIR = "plans:invite-pair",
            PLANS_MANAGE = "plans:manage",
            PLANS_POLL_ANSWER = "plans:poll:answer",
            PLANS_POLL_CREATE = "plans:poll:create",
            PLANS_POLL_MANAGE = "plans:poll:manage",
            PLANS_POLL_REMIND = "plans:poll:remind",
            PLANS_RSVP = "plans:rsvp",
            PLANS_RSVP_HOUR = "plans:rsvp:hour",
            PLANS_SETTLE = "plans:settle",
            PLANS_UPDATE = "plans:update",
            PLANS_UPDATE_ANNOUNCED = "plans:update:announced",
        }
    }
    quest {
        refuses {
            QUEST_CLAIM = "quest:claim",
            QUEST_RESTORE = "quest:restore",
        }
        lets_through {
            QUEST_BOARD = "quest:board",
            QUEST_LOOKUP = "quest:lookup",
            QUEST_LOOKUP_IP = "quest:lookup:ip",
            QUEST_PREFS = "quest:prefs",
            QUEST_REROLL = "quest:reroll",
            QUEST_SHOWCASE = "quest:showcase",
            QUEST_TITLE = "quest:title",
        }
    }
    school {
        refuses {}
        lets_through {
            SCHOOL_CHEER = "school:cheer",
            SCHOOL_CHEER_PAIR = "school:cheer-pair",
            SCHOOL_COPY = "school:copy",
            SCHOOL_FREE = "school:free",
            SCHOOL_FRIENDS = "school:friends",
            SCHOOL_HEARTBEAT = "school:heartbeat",
            SCHOOL_LOG = "school:log",
            SCHOOL_READ = "school:read",
            SCHOOL_ROOMS = "school:rooms",
            SCHOOL_ROOM_CHANGE = "school:room-change",
            SCHOOL_ROOM_CREATE = "school:room-create",
            SCHOOL_ROOM_INVITE = "school:room-invite",
            SCHOOL_ROOM_JOIN = "school:room-join",
            SCHOOL_ROOM_REACTION = "school:room-reaction",
            SCHOOL_ROOM_TIMER = "school:room-timer",
            SCHOOL_SESSION_EDIT = "school:session-edit",
            SCHOOL_SETTINGS = "school:settings",
            SCHOOL_START = "school:start",
            SCHOOL_STATS = "school:stats",
            SCHOOL_TIMER = "school:timer",
            SCHOOL_WRITE = "school:write",
        }
    }
    search {
        refuses {}
        lets_through {
            SEARCH = "search",
        }
    }
    shorts {
        refuses {}
        lets_through {
            SHORTS_ANALYTICS = "shorts-analytics",
            SHORTS_COVER = "shorts-cover",
            SHORTS_CREATE = "shorts-create",
            SHORTS_FORYOU = "shorts-foryou",
            SHORTS_FORYOU_BATCH = "shorts-foryou-batch",
            SHORTS_HIDE = "shorts-hide",
            SHORTS_MENTION = "shorts-mention",
            SHORTS_REPORT = "shorts-report",
            SHORTS_SHARE = "shorts-share",
            SHORTS_SHARE_IP = "shorts-share:ip",
            SHORTS_SUGGEST = "shorts-suggest",
            SHORTS_UPDATE = "shorts-update",
        }
    }
    social {
        refuses {
            MATCH_CONTACTS = "match-contacts",
            MATCH_CONTACTS_DAY = "match-contacts-day",
            MATCH_CONTACTS_DISTINCT = "match-contacts-distinct",
        }
        lets_through {
            BLOCK = "block",
            BUMP = "bump",
            BUZZ = "buzz",
            BUZZ_PAIR = "buzz-pair",
            CIRCLE_CREATE = "circle-create",
            CIRCLE_EDIT = "circle-edit",
            CIRCLE_MEMBERS = "circle-members",
            FOLLOW = "follow",
            FOLLOW_DAY = "follow-day",
            FOLLOW_PAIR = "follow-pair",
            FOLLOW_PREFS = "follow-prefs",
            FOLLOW_SETTINGS = "follow-settings",
            FOLLOW_SUGGESTIONS = "follow-suggestions",
            FORGET_CONTACTS = "forget-contacts",
            FRIEND_REQUEST = "friend-request",
            FRIEND_REQUEST_DAY = "friend-request-day",
            FRIEND_REQUEST_PAIR = "friend-request-pair",
            INVITE_RESET = "invite-reset",
            INVITE_RESOLVE = "invite-resolve",
            KNOCK = "knock",
            KNOCK_PAIR = "knock-pair",
            MAP_REACTION = "map-reaction",
            MAP_REACTION_PAIR = "map-reaction-pair",
            MAP_VIEW = "map-view",
            NEARBY = "nearby",
            REMOVE_FOLLOWER = "remove-follower",
            SUGGESTIONS = "suggestions",
        }
    }
    spaces {
        refuses {}
        lets_through {
            SPACES_CREATE = "spaces-create",
            SPACES_DISCOVER = "spaces-discover",
            SPACES_HAND = "spaces-hand",
            SPACES_HANGOUT_CREATE = "spaces-hangout-create",
            SPACES_HANGOUT_INVITE = "spaces-hangout-invite",
            SPACES_HANGOUT_MANAGE = "spaces-hangout-manage",
            SPACES_INVITE = "spaces-invite",
            SPACES_INVITE_PAIR = "spaces-invite-pair",
            SPACES_JOIN = "spaces-join",
            SPACES_LIVE = "spaces-live",
            SPACES_MODERATE = "spaces-moderate",
            SPACES_PIN = "spaces-pin",
            SPACES_REACT = "spaces-react",
            SPACES_REMINDER = "spaces-reminder",
            SPACES_ROOM_HANDS = "spaces-room-hands",
            SPACES_ROOM_REACT = "spaces-room-react",
            SPACES_STAGE_PAIR = "spaces-stage-pair",
            SPACES_UPDATE = "spaces-update",
        }
    }
    stamp {
        refuses {
            STAMP_BUY = "stamp-buy",
        }
        lets_through {
            STAMP_ADD = "stamp-add",
            STAMP_INSTALL = "stamp-install",
            STAMP_LIBRARY_SEARCH = "stamp-library-search",
            STAMP_PACK_CREATE = "stamp-pack-create",
            STAMP_PERSONAL = "stamp-personal",
            STAMP_SAVE = "stamp-save",
            STAMP_SEARCH = "stamp-search",
            STAMP_SUBMIT = "stamp-submit",
        }
    }
    video {
        refuses {}
        lets_through {
            VIDEO_CHANNEL_CREATE = "video-channel-create",
            VIDEO_CREATE = "video-create",
            VIDEO_GAMES = "video-games",
            VIDEO_HANDLE_CHECK = "video-handle-check",
            VIDEO_HOME = "video-home",
            VIDEO_PARTY_CHAT = "video-party-chat",
            VIDEO_PARTY_CONTROL = "video-party-control",
            VIDEO_PARTY_CREATE = "video-party-create",
            VIDEO_PARTY_INVITE = "video-party-invite",
            VIDEO_PARTY_JOIN = "video-party-join",
            VIDEO_PARTY_PREVIEW = "video-party-preview",
            VIDEO_PLAY = "video-play",
            VIDEO_PLAYLIST_CREATE = "video-playlist-create",
            VIDEO_PLAYLIST_ITEMS = "video-playlist-items",
            VIDEO_RATE = "video-rate",
            VIDEO_REPLACE = "video-replace",
            VIDEO_REPORT = "video-report",
            VIDEO_SUBSCRIBE = "video-subscribe",
            VIDEO_SUBTITLE = "video-subtitle",
        }
    }
    wallet {
        refuses {
            WALLET_CONFIRM = "wallet:confirm",
            WALLET_DAILY_BONUS = "wallet:daily-bonus",
            WALLET_PAYOUT_REQUEST = "wallet:payout-request",
            WALLET_PURCHASE = "wallet:purchase",
            WALLET_SPENDING_LIMIT = "wallet:spending-limit",
        }
        lets_through {}
    }
}
