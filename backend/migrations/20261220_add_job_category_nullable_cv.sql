-- Migration: Tambah kolom job_category (nullable, tanpa default) pada tabel users
-- dan pastikan kolom file_name / file_url pada uploaded_documents tidak memiliki nilai DEFAULT.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS job_category VARCHAR(150);

ALTER TABLE uploaded_documents
  ALTER COLUMN file_name DROP DEFAULT,
  ALTER COLUMN file_path DROP DEFAULT,
  ALTER COLUMN file_url DROP DEFAULT;
