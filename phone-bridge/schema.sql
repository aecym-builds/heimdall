-- phone-bridge schema (D1 / SQLite)
-- The commands table is also the audit log required by the spec:
-- every row records which AI, what command, when, and the result.

CREATE TABLE IF NOT EXISTS commands (
  id          TEXT PRIMARY KEY,
  ai          TEXT NOT NULL,               -- doom | chatgpt | claude
  cmd         TEXT NOT NULL,               -- tree | tap | swipe | pinch | scroll | set_text | wait_node | screenshot
  params      TEXT NOT NULL DEFAULT '{}',
  status      TEXT NOT NULL DEFAULT 'pending',  -- pending | picked | done | expired
  created_at  INTEGER NOT NULL,            -- epoch ms: when the AI queued it
  picked_at   INTEGER,                     -- epoch ms: when the phone took it
  finished_at INTEGER,                     -- epoch ms: when the phone answered
  ok          INTEGER,                     -- 1 / 0 / NULL
  result      TEXT,                        -- JSON blob returned by the phone
  error       TEXT
);

CREATE INDEX IF NOT EXISTS idx_commands_status_created ON commands (status, created_at);
CREATE INDEX IF NOT EXISTS idx_commands_ai_created     ON commands (ai, created_at);
