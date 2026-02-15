-- ============================================================
-- Search Indexes for Tri-Cities Business Directory
-- Run this after Payload CMS has created the initial tables.
-- ============================================================

-- Full-text search index on business name and description.
-- Payload CMS names the businesses table "businesses" by default.
-- Uses English text search configuration for stemming.
CREATE INDEX IF NOT EXISTS idx_businesses_search
  ON businesses
  USING GIN (
    to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, ''))
  );

-- B-tree indexes for common filter columns
-- (Payload may already create some of these from `index: true` in the config,
--  but these are idempotent so safe to run regardless.)
CREATE INDEX IF NOT EXISTS idx_businesses_status ON businesses (status);
CREATE INDEX IF NOT EXISTS idx_businesses_city ON businesses (city_id);
CREATE INDEX IF NOT EXISTS idx_businesses_category ON businesses (category_id);
CREATE INDEX IF NOT EXISTS idx_businesses_is_premium ON businesses (is_premium);
CREATE INDEX IF NOT EXISTS idx_businesses_google_rating ON businesses ((gbp_google_rating)) WHERE gbp_google_rating IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_businesses_created_at ON businesses (created_at DESC);

-- Composite index for the default sort (premium first, then rating)
CREATE INDEX IF NOT EXISTS idx_businesses_premium_rating
  ON businesses (is_premium DESC, gbp_google_rating DESC NULLS LAST);

-- Category and city slug indexes for filter lookups
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories (slug);
CREATE INDEX IF NOT EXISTS idx_cities_slug ON cities (slug);

-- Name indexes for typeahead/autocomplete (trigram would be ideal but
-- requires pg_trgm extension; these pattern-ops indexes support LIKE 'prefix%')
CREATE INDEX IF NOT EXISTS idx_businesses_name_pattern ON businesses (name text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_categories_name_pattern ON categories (name text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cities_name_pattern ON cities (name text_pattern_ops);
