//! The integration tests of `tokuly-geo` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod assistant;
mod checkins;
mod claims;
mod common;
mod concurrency;
mod external;
mod footprints;
mod gatherings;
mod ghost;
mod ghost_property;
mod gone;
mod happenings;
mod history;
mod hooks;
mod imports;
mod locations;
mod outage;
mod place_audience;
mod places;
mod revocation;
mod safety;
mod shares;
mod sharing_written_down_migration;
mod telling;
mod trips;
mod workers;
