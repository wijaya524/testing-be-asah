"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function ProjectSubmissionForm({
  moduleId,
  courseId,
}: {
  moduleId: string;
  courseId: string;
}) {
  const [appLink, setAppLink] = useState("");
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/project/modules/${moduleId}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            appLink,
            comment,
          }),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Gagal mengirim proyek");
      }

      setIsSubmitted(true);

      setTimeout(() => {
        router.push(`/courses/${courseId}`);
        router.refresh();
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
        <div className="flex items-center gap-2">
          <span className="text-base">🚀</span>
          <div>
            <p className="font-medium">Proyek berhasil dikirim!</p>
            <p className="mt-0.5 text-[11px] text-emerald-700">
              Anda akan diarahkan kembali ke halaman kelas untuk melihat status
              submission.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-900">
          Formulir Submission Proyek
        </h3>
        <p className="text-xs text-slate-500">
          Kirimkan link aplikasi dan catatan tambahan untuk mentor. Pastikan
          proyek sudah dapat diakses.
        </p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="appLink"
          className="block text-xs font-medium text-slate-700"
        >
          Link Aplikasi (GitHub / Vercel / Deploy URL)
        </label>
        <input
          id="appLink"
          type="url"
          value={appLink}
          onChange={(e) => setAppLink(e.target.value)}
          required
          placeholder="https://github.com/username/repo atau link deployment"
          className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="comment"
          className="block text-xs font-medium text-slate-700"
        >
          Catatan untuk mentor (opsional)
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
          placeholder="Tambahkan konteks, fitur utama, kendala, atau hal yang ingin diperhatikan oleh mentor..."
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? "Mengirim..." : "Kumpulkan Proyek"}
        </button>
      </div>
    </form>
  );
}
