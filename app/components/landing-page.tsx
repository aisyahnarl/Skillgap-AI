'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const HERO_NODES = [
  {
    id: 'skill',
    label: 'Pemetaan Skill',
    badge: 'Analisis Gap',
    description: 'Bandingkan kompetensi Anda dengan standar industri digital.',
    metric: 'Cosine + AI',
    cx: 95,
    cy: 75,
  },
  {
    id: 'cv',
    label: 'Ekstraksi CV',
    badge: 'Multimodal PDF',
    description: 'Kenali keahlian dan pengalaman kerja otomatis dari dokumen.',
    metric: 'PDF & DOCX',
    cx: 325,
    cy: 75,
  },
  {
    id: 'roadmap',
    label: 'Roadmap Belajar',
    badge: 'Tahap Terstruktur',
    description: 'Susun langkah belajar mingguan yang terukur dan bertahap.',
    metric: '4 Fase Aktif',
    cx: 95,
    cy: 235,
  },
  {
    id: 'minat',
    label: 'Minat & Bakat',
    badge: 'Adaptif Jenjang',
    description: 'Sesuaikan rekomendasi studi dan karier untuk pelajar maupun mahasiswa.',
    metric: '4 Peran',
    cx: 325,
    cy: 235,
  },
] as const;

const FEATURES = [
  {
    title: 'Autentikasi Aman',
    text: 'Akses akun personal dengan enkripsi token terverifikasi.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
  {
    title: 'Registrasi Berjenjang',
    text: 'Alur profil disesuaikan untuk pelajar, mahasiswa, dan pembimbing.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    title: 'Unggah CV Fleksibel',
    text: 'Dukung dokumen PDF atau DOCX untuk pemetaan kompetensi.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    title: 'Ekstraksi Skill AI',
    text: 'Kenali keahlian dan pengalaman otomatis dari berkas CV.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    title: 'Jalur Minat Pelajar',
    text: 'Pemetaan minat, bakat, dan rapor khusus siswa SMA/SMK.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    ),
  },
  {
    title: 'Kuesioner Adaptif',
    text: 'Pertanyaan kesiapan karier yang relevan dengan jenjang Anda.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
];

const STEPS = [
  { title: 'Buat Akun', text: 'Pilih peran dan jenjang pendidikan.' },
  { title: 'Lengkapi Profil', text: 'Isi kuesioner minat atau unggah CV.' },
  { title: 'Analisis AI', text: 'Sistem memetakan skor dan gap skill.' },
  { title: 'Ikuti Roadmap', text: 'Jalankan target belajar bertahap.' },
];

const ROADMAP_TABS = [
  {
    key: 'data',
    label: 'Data Science',
    match: '87%',
    duration: '12 minggu',
    points: [
      'Kuasai query SQL relasional dan pembersihan dataset Python',
      'Bangun proyek eksplorasi data hingga dashboard visual',
      'Latih penyampaian insight bisnis berbasis metrik',
    ],
  },
  {
    key: 'web',
    label: 'Web',
    match: '84%',
    duration: '10 minggu',
    points: [
      'Perdalam TypeScript, React, dan arsitektur App Router',
      'Rancang REST API aman dengan validasi skema dan database',
      'Terapkan pengujian otomatis serta optimasi performa web',
    ],
  },
  {
    key: 'mobile',
    label: 'Mobile',
    match: '81%',
    duration: '10 minggu',
    points: [
      'Susun komponen antarmuka responsif di layar kecil',
      'Integrasikan autentikasi token dan penyimpanan aman perangkat',
      'Uji alur navigasi serta rilis APK siap pasang',
    ],
  },
  {
    key: 'cloud',
    label: 'Cloud',
    match: '79%',
    duration: '12 minggu',
    points: [
      'Pahami Linux, jaringan dasar, dan kontainerisasi Docker',
      'Otomatiskan pipeline CI/CD dan pemantauan layanan',
      'Terapkan keamanan environment serta manajemen database cloud',
    ],
  },
];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

function RevealOnScroll({
  children,
  className = '',
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: reducedMotion ? '0ms' : `${delayMs}ms` }}
      className={`transition-all duration-200 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState<(typeof HERO_NODES)[number]['id']>('skill');
  const [flowStep, setFlowStep] = useState(0);
  const [activeTab, setActiveTab] = useState(ROADMAP_TABS[0]!);

  const flowRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const activeNode = HERO_NODES.find((n) => n.id === activeNodeId) ?? HERO_NODES[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = flowRef.current;
    if (!el || typeof IntersectionObserver === 'undefined' || reducedMotion) {
      setFlowStep(STEPS.length);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFlowStep(1);
          const timers = [1, 2, 3].map((stepIdx) =>
            setTimeout(() => setFlowStep(stepIdx + 1), stepIdx * 220)
          );
          obs.disconnect();
          return () => timers.forEach(clearTimeout);
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reducedMotion]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#f5f7ff_0%,_#edf4ff_35%,_#f8fafc_100%)] text-slate-800">
      {/* 1. NAVBAR */}
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
          scrolled
            ? 'border-slate-200/90 bg-white/85 shadow-sm backdrop-blur-xl'
            : 'border-slate-200/60 bg-white/70 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-lg font-black text-white shadow-soft">
              S
            </span>
            <span className="text-lg font-black tracking-tight text-slate-900">
              SkillGap.AI
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex"
          >
            <Link href="#fitur" className="transition duration-150 hover:text-indigo-600">
              Fitur
            </Link>
            <Link href="#alur" className="transition duration-150 hover:text-indigo-600">
              Alur
            </Link>
            <Link href="#roadmap" className="transition duration-150 hover:text-indigo-600">
              Roadmap
            </Link>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition duration-150 hover:border-indigo-200 hover:text-indigo-600 active:scale-[0.98]"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-soft transition duration-150 hover:brightness-105 active:scale-[0.98]"
            >
              Daftar
            </Link>
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition duration-150 hover:border-indigo-200 hover:text-indigo-600 md:hidden"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-3 text-sm font-semibold text-slate-700">
              <Link href="#fitur" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-50">
                Fitur
              </Link>
              <Link href="#alur" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-50">
                Alur
              </Link>
              <Link href="#roadmap" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-50">
                Roadmap
              </Link>
              <div className="mt-2 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                <Link
                  href="/login"
                  className="rounded-full border border-slate-200 bg-white py-2.5 text-center text-sm font-semibold text-slate-700"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Daftar
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* 2. HERO (Centered + Interactive Workspace Background) */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-[radial-gradient(circle_at_top,_#eef2ff_0%,_#f0f9ff_45%,_#f8fafc_100%)]">
        {/* Subtle workspace dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-8 h-72 w-72 rounded-full bg-sky-200/60 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
          {/* Floating Interactive Cards on Desktop (Left & Right) */}
          <div className="pointer-events-none absolute inset-0 hidden lg:block">
            {HERO_NODES.map((node, idx) => {
              const isSelected = node.id === activeNodeId;
              const posClasses = [
                'left-4 top-10 -rotate-3',
                'right-4 top-10 rotate-3',
                'left-8 bottom-12 rotate-2',
                'right-8 bottom-12 -rotate-2',
              ][idx];

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNodeId(node.id)}
                  onMouseEnter={() => setActiveNodeId(node.id)}
                  className={`pointer-events-auto absolute ${posClasses} w-56 rounded-2xl border p-4 text-left shadow-soft transition-all duration-200 hover:scale-105 hover:rotate-0 ${
                    isSelected
                      ? 'border-indigo-400 bg-white ring-2 ring-indigo-500/20'
                      : 'border-slate-200/90 bg-white/90 backdrop-blur-md hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
                      {node.badge}
                    </span>
                    <span className="text-[11px] font-bold text-sky-600">{node.metric}</span>
                  </div>
                  <p className="mt-2 text-sm font-black text-slate-900">{node.label}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{node.description}</p>
                </button>
              );
            })}
          </div>

          {/* Centered Hero Content */}
          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-indigo-200 bg-white/90 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-indigo-700 shadow-2xs">
              Panduan Karier AI
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-[-0.04em] text-slate-900 sm:text-5xl lg:text-6xl">
              Petakan Skill, Raih Karier Impian dengan AI.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Ukur kesiapan kompetensi, temukan kesenjangan skill, dan susun roadmap belajar personal dalam hitungan menit.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/register"
                className="rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 px-7 py-3.5 text-sm font-bold text-white shadow-soft transition duration-150 hover:brightness-105 active:scale-[0.98]"
              >
                Mulai sekarang
              </Link>
              <Link
                href="/assessment"
                className="rounded-full border border-slate-200 bg-white px-7 py-3.5 text-sm font-bold text-slate-700 transition duration-150 hover:border-indigo-200 hover:text-indigo-600 active:scale-[0.98]"
              >
                Coba assessment
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {['Mahasiswa', 'Pelajar', 'Dosen', 'Guru BK'].map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {role}
                </span>
              ))}
            </div>

            {/* Interactive Module Selector & Preview Bar */}
            <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-indigo-100 bg-white/90 p-4 text-left shadow-soft backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-center gap-1.5 border-b border-slate-100 pb-3 lg:hidden">
                {HERO_NODES.map((node) => {
                  const selected = node.id === activeNodeId;
                  return (
                    <button
                      key={`mob-${node.id}`}
                      type="button"
                      onClick={() => setActiveNodeId(node.id)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        selected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'
                      }`}
                    >
                      {node.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-4 pt-2 lg:pt-0">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">
                    {activeNode.badge} • {activeNode.label}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">{activeNode.description}</p>
                </div>
                <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                  {activeNode.metric}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FITUR (Grid 3x2) */}
      <section id="fitur" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <RevealOnScroll className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">
            Fitur Utama
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Pemetaan Kompetensi dalam Satu Platform
          </h2>
        </RevealOnScroll>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {FEATURES.map((feature, idx) => (
            <RevealOnScroll key={feature.title} delayMs={idx * 50}>
              <article className="group h-full rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-black text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{feature.text}</p>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 5. ALUR KERJA (4 Langkah) */}
      <section id="alur" ref={flowRef} className="bg-slate-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="mb-12 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-indigo-300">
              Alur Kerja
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Empat Langkah Menuju Roadmap Karier
            </h2>
          </RevealOnScroll>

          <div className="relative grid gap-6 md:grid-cols-4">
            <div
              className="pointer-events-none absolute left-10 right-10 top-8 hidden h-0.5 bg-white/10 md:block"
              aria-hidden="true"
            >
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-sky-400 transition-all duration-700"
                style={{ width: `${(flowStep / STEPS.length) * 100}%` }}
              />
            </div>

            {STEPS.map((step, index) => {
              const active = flowStep > index;
              return (
                <div
                  key={step.title}
                  className={`relative rounded-[24px] border p-6 transition-all duration-300 ${
                    active
                      ? 'border-indigo-400/50 bg-white/10 shadow-lg'
                      : 'border-white/10 bg-white/5 opacity-70'
                  }`}
                >
                  <div
                    className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black transition-colors duration-300 ${
                      active
                        ? 'bg-gradient-to-br from-indigo-500 to-sky-500 text-white'
                        : 'bg-white/10 text-indigo-200'
                    }`}
                  >
                    0{index + 1}
                  </div>
                  <h3 className="text-base font-bold text-white">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-300">{step.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. ROADMAP / REKOMENDASI INTERAKTIF */}
      <section id="roadmap" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">
                  Contoh Roadmap
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                  Rekomendasi Belajar Sesuai Bidang Pilihan
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">
                  Pilih bidang karier untuk melihat simulasi fokus belajar yang disusun otomatis oleh AI.
                </p>

                <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Pilih bidang roadmap">
                  {ROADMAP_TABS.map((tab) => {
                    const selected = activeTab.key === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveTab(tab)}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition duration-150 active:scale-[0.97] ${
                          selected
                            ? 'bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-soft'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-200 hover:text-indigo-600'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 to-sky-500 p-6 text-white shadow-soft transition-all duration-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-100">
                    Prioritas Bidang
                  </span>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    Cocok {activeTab.match} • {activeTab.duration}
                  </span>
                </div>
                <h3 className="mt-3 text-3xl font-black">{activeTab.label}</h3>
                <ul className="mt-4 space-y-3 text-sm text-indigo-50">
                  {activeTab.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* 7. CTA PENUTUP */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="rounded-[32px] bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 px-6 py-12 text-center text-white shadow-soft sm:px-10">
            <h2 className="mx-auto max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">
              Siap Mengetahui Peta Skill dan Arah Kariermu?
            </h2>
            <div className="mt-7">
              <Link
                href="/register"
                className="inline-flex rounded-full bg-white px-7 py-3.5 text-sm font-bold text-indigo-700 shadow-soft transition duration-150 hover:bg-indigo-50 active:scale-[0.98]"
              >
                Daftar Gratis Sekarang
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* 8. FOOTER RINGKAS */}
      <footer className="border-t border-slate-200 bg-white/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-slate-600 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p>© 2026 SkillGap.AI. Platform Pemetaan Kompetensi Karier.</p>
          <div className="flex items-center gap-6 font-medium">
            <Link href="/login" className="transition hover:text-indigo-600">
              Masuk
            </Link>
            <Link href="/register" className="transition hover:text-indigo-600">
              Daftar
            </Link>
            <Link href="/assessment" className="transition hover:text-indigo-600">
              Asesmen
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
