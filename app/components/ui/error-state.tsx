'use client';

type ErrorStateProps = {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
};

export function ErrorState({
  title = 'Gagal Memuat Data',
  message = 'Terjadi kendala saat mengambil data dari server. Silakan coba lagi.',
  onRetry,
  retryLabel = 'Coba Lagi',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[28px] border border-red-200 bg-red-50/70 p-8 text-center"
    >
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-xl text-red-600">
        !
      </span>
      <h3 className="text-lg font-black text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-5 py-2.5 text-xs font-bold text-white shadow-soft transition hover:brightness-105"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
