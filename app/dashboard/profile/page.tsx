'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { authService, type UserProfile } from '../../services/auth-service';
import { Toast, DashboardCard, LoadingState, ErrorState, SectionHeader } from '../../components/ui';

const IT_JOB_OPTIONS = [
  'Frontend Developer',
  'Backend Developer',
  'Fullstack Developer',
  'Mobile Developer',
  'Data Analyst',
  'Data Scientist',
  'Machine Learning / AI Engineer',
  'UI/UX Designer',
  'DevOps / Cloud Engineer',
  'Cybersecurity Specialist',
  'QA / Software Tester',
  'Database Administrator',
  'Network / IT Support',
  'System Analyst',
  'IT Project Manager',
  'Lainnya',
] as const;

const JENJANG_OPTIONS = [
  'SMA / SMK Sederajat',
  'D3 / Diploma',
  'D4 / S1',
  'S2 / Magister',
  'S3 / Doktor',
  'Umum / Profesional',
] as const;

const MAX_CV_BYTES = 5 * 1024 * 1024; // 5 MB

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [name, setName] = useState('');
  const [jenjang, setJenjang] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [customJob, setCustomJob] = useState('');
  const [jobSearch, setJobSearch] = useState('');
  const [jobDropdownOpen, setJobDropdownOpen] = useState(false);

  const [cvName, setCvName] = useState<string | null>(null);
  const [cvError, setCvError] = useState('');
  const [isUploadingCv, setIsUploadingCv] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const applyJobValue = useCallback((rawJob: string | null | undefined) => {
    const clean = (rawJob ?? '').trim();
    if (!clean) {
      setSelectedJob('');
      setCustomJob('');
      return;
    }
    if ((IT_JOB_OPTIONS as readonly string[]).includes(clean) && clean !== 'Lainnya') {
      setSelectedJob(clean);
      setCustomJob('');
    } else {
      setSelectedJob('Lainnya');
      setCustomJob(clean === 'Lainnya' ? '' : clean);
    }
  }, []);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');

    const localUser = authService.getCurrentUser();
    if (!localUser) {
      router.push('/login');
      return;
    }

    setUser(localUser);
    setName(localUser.name || '');
    setJenjang(
      (JENJANG_OPTIONS as readonly string[]).includes(localUser.jenjang)
        ? localUser.jenjang
        : ''
    );
    applyJobValue(localUser.jobCategory);

    try {
      const token = localStorage.getItem('skillgap-token');
      const res = await fetch('/api/profile', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.status === 401) {
        setIsLoading(false);
        return;
      }

      if (!res.ok) {
        throw new Error('Gagal memuat data profil dari server.');
      }

      const data = await res.json();
      if (data.profile) {
        const nextUser: UserProfile = {
          ...localUser,
          name: data.profile.name || localUser.name,
          jenjang: data.profile.jenjang ?? '',
          jobCategory: data.profile.jobCategory ?? null,
        };
        setUser(nextUser);
        setName(nextUser.name);
        setJenjang(
          (JENJANG_OPTIONS as readonly string[]).includes(nextUser.jenjang)
            ? nextUser.jenjang
            : ''
        );
        applyJobValue(nextUser.jobCategory);
      }

      // Hanya tampilkan CV milik user yang sedang login (dari database atau cache terisolasi email)
      const userCvKey = `skillgap-cv:${localUser.email.toLowerCase()}`;
      if (data.cv?.fileName) {
        setCvName(data.cv.fileName);
        localStorage.setItem(userCvKey, JSON.stringify({ name: data.cv.fileName }));
      } else {
        const scopedRaw = localStorage.getItem(userCvKey);
        if (scopedRaw) {
          const parsed = JSON.parse(scopedRaw) as { name?: string };
          setCvName(parsed.name || null);
        } else {
          setCvName(null);
        }
      }
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat profil.');
    } finally {
      setIsLoading(false);
    }
  }, [applyJobValue, router]);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setJobDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredJobOptions = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    if (!q) return IT_JOB_OPTIONS;
    return IT_JOB_OPTIONS.filter((opt) => opt.toLowerCase().includes(q));
  }, [jobSearch]);

  const resolvedJobLabel = useMemo(() => {
    if (!selectedJob) return '';
    if (selectedJob === 'Lainnya') {
      return customJob.trim() ? `Lainnya: ${customJob.trim()}` : 'Lainnya';
    }
    return selectedJob;
  }, [selectedJob, customJob]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setFormError('');
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      setFormError('Nama lengkap minimal 2 karakter.');
      return;
    }

    if (selectedJob === 'Lainnya' && customJob.trim().length < 2) {
      setFormError('Tuliskan jenis pekerjaan IT Anda pada kolom Lainnya.');
      return;
    }

    const finalJobCategory =
      selectedJob === 'Lainnya'
        ? customJob.trim()
        : selectedJob || null;

    setIsSaving(true);
    try {
      const token = localStorage.getItem('skillgap-token');
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: cleanName,
          jenjang: jenjang || null,
          jobCategory: finalJobCategory,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.message || 'Gagal menyimpan perubahan profil.');
        return;
      }

      authService.updateUser(user.email, {
        name: cleanName,
        jenjang: jenjang || user.jenjang,
        jobCategory: finalJobCategory,
      });

      setUser((prev) =>
        prev
          ? {
              ...prev,
              name: cleanName,
              jenjang: jenjang || prev.jenjang,
              jobCategory: finalJobCategory,
            }
          : null
      );
      setToastMessage('Profil berhasil diperbarui.');
    } catch {
      setFormError('Gagal terhubung ke server saat menyimpan profil.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCvSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !user) return;

    setCvError('');
    const ext = file.name.toLowerCase().split('.').pop() ?? '';
    if (!['pdf', 'docx', 'doc'].includes(ext)) {
      setCvError('Format berkas harus PDF atau DOCX.');
      return;
    }

    if (file.size > MAX_CV_BYTES) {
      setCvError('Ukuran berkas CV maksimal 5 MB.');
      return;
    }

    setIsUploadingCv(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append(
        'targetRole',
        selectedJob === 'Lainnya' ? customJob.trim() || 'IT Specialist' : selectedJob || 'IT Specialist'
      );

      const token = localStorage.getItem('skillgap-token');
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setCvError(data.message || 'Gagal mengunggah berkas CV.');
        return;
      }

      const uploadedName = data?.data?.fileName || file.name;
      setCvName(uploadedName);
      localStorage.setItem(
        `skillgap-cv:${user.email.toLowerCase()}`,
        JSON.stringify({ name: uploadedName, size: file.size })
      );
      setToastMessage(`Berkas "${uploadedName}" berhasil diunggah.`);
    } catch {
      setCvError('Terjadi kendala jaringan saat mengunggah CV.');
    } finally {
      setIsUploadingCv(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    router.push('/login');
  };

  if (isLoading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingState message="Memuat profil pengguna..." rows={4} />
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState message={loadError} onRetry={() => void fetchProfile()} />
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />

      <div className="mb-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-700"
        >
          ← Kembali ke Dashboard
        </Link>
      </div>

      <SectionHeader
        eyebrow="Pengaturan Akun"
        title="Profil Saya"
        description="Kelola identitas akun, bidang pekerjaan IT, dan dokumen CV Anda."
        action={
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
          >
            Keluar Akun
          </button>
        }
      />

      <div className="space-y-6">
        <DashboardCard title="Informasi Identitas" subtitle="Data Pribadi">
          <form onSubmit={handleSave} className="space-y-4" noValidate>
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
              >
                {formError}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Nama Lengkap
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Email Akun
                </label>
                <input
                  id="profile-email"
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 p-3 text-sm text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-role"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Peran (Role)
                </label>
                <input
                  id="profile-role"
                  type="text"
                  disabled
                  value={user.role}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 p-3 text-sm font-bold text-slate-700"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-jenjang"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Jenjang Pendidikan
                </label>
                <select
                  id="profile-jenjang"
                  value={jenjang}
                  onChange={(e) => setJenjang(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:bg-white"
                >
                  <option value="">Pilih jenjang pendidikan</option>
                  {JENJANG_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Searchable Dropdown Jenis Pekerjaan / Bidang IT */}
            <div ref={dropdownRef} className="relative">
              <label
                htmlFor="profile-job-trigger"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                Jenis Pekerjaan / Bidang IT
              </label>
              <button
                id="profile-job-trigger"
                type="button"
                aria-expanded={jobDropdownOpen}
                aria-haspopup="listbox"
                onClick={() => setJobDropdownOpen((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-sm transition hover:border-indigo-300 focus:bg-white"
              >
                <span className={resolvedJobLabel ? 'font-medium text-slate-900' : 'text-slate-400'}>
                  {resolvedJobLabel || 'Pilih bidang IT'}
                </span>
                <span className="text-xs text-slate-500">▾</span>
              </button>

              {jobDropdownOpen && (
                <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 p-2.5">
                    <input
                      type="text"
                      value={jobSearch}
                      onChange={(e) => setJobSearch(e.target.value)}
                      placeholder="Cari bidang IT..."
                      aria-label="Cari bidang IT"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:bg-white"
                    />
                  </div>
                  <ul role="listbox" className="max-h-60 overflow-y-auto py-1">
                    {filteredJobOptions.length === 0 ? (
                      <li className="px-4 py-3 text-xs text-slate-500">
                        Bidang IT tidak ditemukan.
                      </li>
                    ) : (
                      filteredJobOptions.map((option) => {
                        const isSelected = selectedJob === option;
                        return (
                          <li key={option}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setSelectedJob(option);
                                if (option !== 'Lainnya') {
                                  setCustomJob('');
                                }
                                setJobDropdownOpen(false);
                                setJobSearch('');
                              }}
                              className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition ${
                                isSelected
                                  ? 'bg-indigo-50 font-bold text-indigo-700'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span>{option}</span>
                              {isSelected && <span className="text-xs">✓</span>}
                            </button>
                          </li>
                        );
                      })
                    )}
                  </ul>
                </div>
              )}

              {selectedJob === 'Lainnya' && (
                <div className="mt-3">
                  <label
                    htmlFor="profile-job-custom"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Tuliskan Bidang IT Anda
                  </label>
                  <input
                    id="profile-job-custom"
                    type="text"
                    value={customJob}
                    onChange={(e) => setCustomJob(e.target.value)}
                    placeholder="Contoh: Blockchain Engineer"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:bg-white"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-5 py-2.5 text-xs font-bold text-white shadow-soft transition hover:brightness-105 disabled:opacity-60"
              >
                {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </DashboardCard>

        {/* Dokumen Portofolio / CV */}
        <DashboardCard title="Dokumen Portofolio / CV" subtitle="Berkas Terunggah">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc"
            className="hidden"
            onChange={(e) => void handleCvSelected(e)}
          />

          {cvError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
            >
              {cvError}
            </div>
          )}

          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg ${
                  cvName
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-slate-200 text-slate-500'
                }`}
                aria-hidden="true"
              >
                📄
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {cvName ?? 'Belum ada CV yang diunggah'}
                </p>
                <p className="text-xs text-slate-500">
                  Unggah CV (PDF/DOCX, maks. 5 MB) agar analisis kecocokan profil & skill bisa berjalan.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isUploadingCv}
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-2.5 text-center text-xs font-bold text-white shadow-soft transition hover:brightness-105 disabled:opacity-60"
            >
              {isUploadingCv
                ? 'Mengunggah...'
                : cvName
                  ? 'Ganti File CV'
                  : 'Unggah CV'}
            </button>
          </div>
        </DashboardCard>
      </div>
    </main>
  );
}
