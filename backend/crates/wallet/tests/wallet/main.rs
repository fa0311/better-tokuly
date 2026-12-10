//! The integration tests of `tokuly-wallet` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod admin;
mod common;
mod daily_bonus;
mod events;
mod ledger;
mod ledger_tx;
mod payouts;
mod purchases;
mod spending_limit;
mod wallet;
