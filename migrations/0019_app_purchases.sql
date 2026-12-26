-- GrantTap is a paid download. Apple's verified app transaction gives its account lifetime relay access;
-- each app transaction belongs to one account.
CREATE TABLE IF NOT EXISTS account_app_purchases (
  app_transaction_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  original_purchase_date INTEGER NOT NULL,
  receipt_created_at INTEGER NOT NULL,
  recorded_at INTEGER NOT NULL,
  revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS app_purchase_account ON account_app_purchases(account_id,revoked_at,recorded_at);
