"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function MarkAsCompleteButton({
  moduleId,
  courseId,
}: {
  moduleId: string;
  courseId: string;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const router = useRouter();

  // 1. Tombol ini SEKARANG bertanggung jawab atas timer
  const startTimeRef = useRef(Date.now());

  // 2. Setel flag global ke 'false' saat komponen dimuat
  // (window as any) adalah cara cepat di TypeScript untuk mengakses 'window'
  useEffect(() => {
    (window as any).hasSentModuleStats = false;
  }, []);

  const handleClick = async () => {
    setIsLoading(true);
    setError(null);

    // 3. Hitung durasi
    const durationInSeconds = Math.round(
      (Date.now() - startTimeRef.current) / 1000
    );

    // 4. Set flag global. Ini memberitahu 'ActivityTracker'
    // untuk TIDAK mengirim data duplikat.
    (window as any).hasSentModuleStats = true;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/learning/activity`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            moduleId,
            type: "MODULE_COMPLETED",
            durationInSeconds: durationInSeconds,
          }),
        }
      );

      if (!res.ok) throw new Error("Gagal menandai modul sebagai selesai");

      setIsCompleted(true);

      setTimeout(() => {
        router.push(`/app/courses/${courseId}`);
        router.refresh();
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isCompleted) {
    return (
      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
        <div className="flex items-center gap-2">
          <span className="text-base">✅</span>
          <div>
            <p className="font-medium">Modul telah ditandai selesai.</p>
            <p className="mt-0.5 text-[11px] text-emerald-700">
              Anda akan diarahkan kembali ke daftar modul sebentar lagi.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading}
        className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-200 border-t-transparent" />
            Menyimpan progres...
          </span>
        ) : (
          "Tandai modul ini selesai"
        )}
      </button>

      <p className="text-[11px] text-slate-500">
        Tombol ini hanya menandai bahwa Anda telah selesai membaca materi pada
        modul ini.
      </p>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
