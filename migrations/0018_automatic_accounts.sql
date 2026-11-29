-- An account a computer created for itself, with no passkey and no password yet. origin_hash is a keyed
-- hash of the creating address, kept only to review abuse; it is null when no storage key is configured.
CREATE TABLE IF NOT EXISTS account_automatic (
  account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  origin_hash TEXT
);
CREATE INDEX IF NOT EXISTS account_automatic_created ON account_automatic(created_at);

-- One-use account grants a computer seals into its pairing QR. The account is the machine's at redemption.
CREATE TABLE IF NOT EXISTS account_pairing_grants (
  grant_hash TEXT PRIMARY KEY,
  machine_id TEXT NOT NULL REFERENCES account_machines(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS account_pairing_grants_machine ON account_pairing_grants(machine_id, expires_at);
CREATE INDEX IF NOT EXISTS account_pairing_grants_expiry ON account_pairing_grants(expires_at);

-- An account merged away, so Apple receipts bound to its UUID still reach the account it became.
CREATE TABLE IF NOT EXISTS account_aliases (
  alias_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  merged_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS account_aliases_account ON account_aliases(account_id);

-- Whether an account is automatic, and what a merge moves, is looked up by account.
CREATE INDEX IF NOT EXISTS passkeys_account ON passkeys(account_id);
CREATE INDEX IF NOT EXISTS sessions_account ON sessions(account_id);
