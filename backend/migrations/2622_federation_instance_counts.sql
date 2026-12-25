-- How many accounts of each server are known here, how many of them follow someone here, are followed from here, and
-- what they did to notes here. A server's number is the sum of its rows: a change adds a row and waits for nobody,
-- because every activity of a large server would otherwise queue for the one row of it, and changes of several servers
-- could wait for each other in a circle. `federation.fold_counts` makes one row of many. Kept by 2623.
CREATE TABLE federation_instance_counts (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    host         text   NOT NULL,
    accounts     bigint NOT NULL DEFAULT 0,
    followers    bigint NOT NULL DEFAULT 0,
    following    bigint NOT NULL DEFAULT 0,
    interactions bigint NOT NULL DEFAULT 0
);
CREATE INDEX federation_instance_counts_host ON federation_instance_counts (host);
