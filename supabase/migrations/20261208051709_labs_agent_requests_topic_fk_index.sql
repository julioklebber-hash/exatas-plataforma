-- Advisor INFO "unindexed_foreign_keys": private.lab_agent_requests.topic_id
-- references lab_theory_topics without a leading-column index. Deleting or
-- republishing a topic would scan the whole request table under lock.
-- Additive and idempotent; does not change data, grants or RLS.
create index if not exists lab_agent_requests_topic_idx
  on private.lab_agent_requests(topic_id);
