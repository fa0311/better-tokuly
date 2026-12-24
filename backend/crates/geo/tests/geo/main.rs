//! The integration tests of `tokuly-geo` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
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
mod place_audience;
mod places;
mod revocation;
mod safety;
mod shares;
mod trips;
mod workers;
