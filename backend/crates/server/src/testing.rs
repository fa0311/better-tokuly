//! What the tests of this binary share: the whole server in one process.
use clap::Parser;
use tokuly_testkit::TestApp;

use crate::app::{DomainConfigs, Domains};

#[derive(Parser)]
pub struct Settings {
    #[command(flatten)]
    pub domains: DomainConfigs,
}

pub const MIGRATIONS: &[&str] = &[
    "0001", "0100", "0200", "0300", "0400", "0500", "0600", "0700", "0800", "0900", "1000", "1100", "1200", "1300",
    "1400", "1500", "1600", "1700", "1800", "1900", "2000", "2100", "2200", "2300", "2400", "2500", "2600", "2700",
    "2800", "2900",
];

/// Every domain with the default settings (and what the shell sets), behind
/// the calls of [`TestApp`].
pub async fn every_domain() -> (TestApp, Domains) {
    every_domain_with(|_| {}).await
}

/// [`every_domain`] with changed settings.
pub async fn every_domain_with(change: impl FnOnce(&mut DomainConfigs)) -> (TestApp, Domains) {
    let mut slot = None;
    let app = TestApp::start(MIGRATIONS, |core, _, _| {
        let mut cfg = Settings::try_parse_from(["tokuly"]).expect("default settings").domains;
        change(&mut cfg);
        let domains = Domains::new(core.clone(), cfg).expect("domains");
        let router = domains.connect_router();
        slot = Some(domains);
        router
    })
    .await;
    (app, slot.expect("the domains were built"))
}
