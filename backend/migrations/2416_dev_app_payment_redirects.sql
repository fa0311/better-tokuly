-- Where the person goes after they answered a payment on Tokuly's own page (docs/domains/dev.md, "Payments"):
-- one of the application's registered redirect addresses, as the application wrote it when it asked. NULL for
-- a payment that leads nowhere, which is what a mini app's sheet needs, and what every payment so far is.

ALTER TABLE dev_app_payments
    ADD COLUMN redirect_uri text;
