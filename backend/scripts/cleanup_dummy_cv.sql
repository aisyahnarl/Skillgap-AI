-- SKRIP PEMBERSIHAN TERPISAH (JANGAN DIJALANKAN OTOMATIS TANPA PERSETUJUAN)
-- Tujuan: Mengecek dan membersihkan baris CV dummy (mis. CV_Aisyah_Nurul_Ilmi_Prianto_Beasiswa.pdf)
-- pada database produksi jika ada akun lama yang terlanjur terisi data contoh.

-- 1. Cek jumlah dokumen dummy terlebih dahulu:
SELECT COUNT(*) AS jumlah_cv_dummy
FROM uploaded_documents
WHERE file_name ILIKE '%CV_Aisyah%'
   OR file_name ILIKE '%Beasiswa.pdf%';

-- 2. Hapus hanya baris CV dummy setelah mendapat persetujuan:
-- DELETE FROM uploaded_documents
-- WHERE file_name ILIKE '%CV_Aisyah%'
--    OR file_name ILIKE '%Beasiswa.pdf%';
