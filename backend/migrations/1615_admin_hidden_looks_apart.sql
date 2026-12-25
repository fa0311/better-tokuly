-- A look at somebody hidden is an entry of its own, never one with a look at the same thing that names whose it is: a
-- question is its recipient's while the answer is on their page and its hidden sender's when it is not, and the first
-- entry of the hour would say for both that nobody is hidden (#2753). Two looks were one already without it, so the
-- entries that are there keep their place.
DROP INDEX admin_audit_log_one_look;
CREATE UNIQUE INDEX admin_audit_log_one_look ON admin_audit_log
    (target_type, target_id, actor_id, action, look_hour, ip, target_hidden, COALESCE(after, 'null'::jsonb))
    WHERE look_hour IS NOT NULL;
