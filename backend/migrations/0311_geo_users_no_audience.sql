-- Who shows their footprints is asked of the setting itself (users.privacy) at
-- every read; its copy, which followed an event, goes.
ALTER TABLE geo_users DROP COLUMN footprints_audience;
