-- Counts the changes of a trip, so that a client can tell which of two readings of it is the later one, in whatever
-- order they arrive (docs/domains/realtime.md, "Client contract", rule 4). Its own and not one of `geo_read_numbers`: a
-- trip that is read again and again would show how much is read for everybody else, a friend who is frozen among them.
ALTER TABLE geo_trips ADD COLUMN revision bigint NOT NULL DEFAULT 1;
