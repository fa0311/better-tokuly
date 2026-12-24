-- A mention tells whoever it names, whoever wrote it: nothing decides that per mention any more.
UPDATE shorts
SET mentions = (SELECT jsonb_agg(entry - 'reached' ORDER BY place)
                FROM jsonb_array_elements(mentions) WITH ORDINALITY AS m (entry, place))
WHERE jsonb_path_exists(mentions, '$[*].reached');
