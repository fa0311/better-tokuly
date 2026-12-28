//! The integration tests of `tokuly-wallet` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod admin;
mod agreed_price;
mod common;
mod daily_bonus;
mod events;
mod failing_checkout;
mod gift_holds;
mod ledger;
mod ledger_tx;
mod payouts;
mod purchases;
mod refund_memos_migration;
mod spending_limit;
mod unanswered;
mod wallet;
mod workers;
