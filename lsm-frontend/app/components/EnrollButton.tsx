"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function EnrollButton({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEnroll = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/enroll/${courseId}`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          data?.message || "Gagal mendaftar. Anda mungkin sudah terdaftar."
        );
      }

      // Redirect halus
      router.push(`/app/courses/${courseId}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        onClick={handleEnroll}
        disabled={isLoading}
        className="
          inline-flex w-full items-center justify-center
          rounded-lg bg-slate-900 px-4 py-2
          text-xs font-medium text-white shadow-sm
          transition hover:bg-slate-800
          disabled:cursor-not-allowed disabled:opacity-60
        "
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-transparent" />
            Mendaftar...
          </span>
        ) : (
          "Daftar Kelas Ini"
        )}
      </button>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}
