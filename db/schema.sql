-- PostgreSQL schema for Propsure enquiries. Run with a least-privilege DB role.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL CHECK (char_length(trim(name)) >= 2),
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(32),
  property_city VARCHAR(120) NOT NULL,
  property_type VARCHAR(60) NOT NULL,
  service_interest VARCHAR(80) NOT NULL,
  message TEXT CHECK (message IS NULL OR char_length(message) <= 1500),
  consent_at TIMESTAMPTZ NOT NULL,
  source VARCHAR(40) NOT NULL DEFAULT 'website',
  status VARCHAR(24) NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','qualified','closed','spam')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS leads_status_created_at_idx ON leads (status, created_at DESC);
CREATE INDEX IF NOT EXISTS leads_email_idx ON leads (lower(email));

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS leads_updated_at_trigger ON leads;
CREATE TRIGGER leads_updated_at_trigger BEFORE UPDATE ON leads
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Production note: define a retention schedule, backups, access controls and
-- a process for data access/deletion requests before accepting real enquiries.
