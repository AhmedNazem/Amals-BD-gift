CREATE TABLE customer_code (
  email text PRIMARY KEY,
  digest text NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  window_start timestamptz NOT NULL DEFAULT now(),
  send_count integer NOT NULL DEFAULT 1,
  attempts integer NOT NULL DEFAULT 0
);
CREATE INDEX customer_code_age ON customer_code (window_start);

CREATE TABLE customer_session (
  token_hash text PRIMARY KEY,
  email text NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX customer_session_expiry ON customer_session (expires_at);

-- Keep the historical quote and correspondence when a work is edited or removed.
CREATE TABLE customer_enquiry (
  id uuid PRIMARY KEY,
  request_id uuid NOT NULL,
  email text NOT NULL,
  artwork_id text NOT NULL,
  title text NOT NULL,
  dimensions text NOT NULL,
  price text NOT NULL,
  currency text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  UNIQUE (email, request_id)
);
CREATE INDEX customer_enquiry_inbox ON customer_enquiry (created_at DESC, id DESC);
