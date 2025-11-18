"use client"; // WAJIB Client Component

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";

// Tipe sederhana untuk data submission terakhir
type LatestStatus = "NOT_SUBMITTED" | "SUBMITTED" | "APPROVED" | "REJECTED";

interface LatestSubmissionBase {
  status: LatestStatus;
  rating?: number | null;
  reviewerNote?: string | null;
}

const fetcher = async (url: string): Promise<LatestSubmissionBase> => {
  const res = await fetch(url, { credentials: "include" });

  if (res.status === 404) {
    // Belum pernah submit
    return { status: "NOT_SUBMITTED" };
  }

  if (!res.ok) {
    throw new Error("Gagal mengambil data");
  }

  return res.json();
};

export default function ProjectModuleFlow({
  module,
  courseId,
}: {
  module: any; // bisa kamu perketat: { id: string; content: string | null }
  courseId: string;
}) {
  const { id: moduleId, content } = module;
  const router = useRouter();

  const {
    data: latestSubmission,
    error,
    isLoading,
    mutate,
  } = useSWR<LatestSubmissionBase>(
    `${process.env.NEXT_PUBLIC_API_URL}/project/modules/${moduleId}/my-latest-submission`,
    fetcher
  );

  // State form
  const [appLink, setAppLink] = useState("");
  const [comment, setComment] = useState("");
  const [duration, setDuration] = useState<string>(""); // durasi dalam jam
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const durationNumber = duration ? Number(duration) : null;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/project/modules/${moduleId}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            appLink,
            comment,
            duration: durationNumber, // kirim ke API
          }),
        }
      );

      if (!res.ok) throw new Error("Gagal mengirim submission");

      // Reset form & refresh status
      setAppLink("");
      setComment("");
      setDuration("");
      await mutate();
      router.refresh();
    } catch (err: any) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 text-xs text-slate-600 shadow-sm">
        Loading status proyek…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
        Terjadi kesalahan saat mengambil status proyek: {error.message}
      </div>
    );
  }

  const status: LatestStatus = latestSubmission?.status ?? "NOT_SUBMITTED";

  const rating =
    latestSubmission && "rating" in latestSubmission
      ? latestSubmission.rating
      : null;
  const reviewerNote =
    latestSubmission && "reviewerNote" in latestSubmission
      ? latestSubmission.reviewerNote
      : null;

  return (
    <div className="space-y-5">
      {/* Card Instruksi */}
      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900">
          Instruksi proyek
        </h3>
        <div
          className="
            mt-3 prose prose-sm prose-slate max-w-none
            prose-p:my-1.5 prose-ul:my-1.5 prose-ol:my-1.5
            prose-h2:mt-3 prose-h2:mb-1.5 prose-h3:mt-2.5 prose-h3:mb-1
          "
          dangerouslySetInnerHTML={{ __html: content || "" }}
        />
      </section>

      {/* Card Status + Form */}
      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-5 text-xs text-slate-700 shadow-sm">
        {/* Status */}
        <div className="space-y-2">
          {status === "APPROVED" && (
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-3 text-xs text-emerald-800">
              <h4 className="text-xs font-semibold">✅ Proyek disetujui</h4>
              <p className="mt-1 text-[11px]">
                Proyek Anda sudah dinyatakan <b>lulus</b>. Terima kasih atas
                kerja keras Anda!
              </p>
              <div className="mt-2 space-y-0.5 text-[11px]">
                <p>
                  <span className="font-medium">Rating:</span>{" "}
                  {rating != null ? `${rating} / 5` : "Belum ada rating"}
                </p>
                <p>
                  <span className="font-medium">Feedback:</span>{" "}
                  {reviewerNote && reviewerNote.trim().length > 0
                    ? reviewerNote
                    : "(Belum ada catatan dari reviewer)"}
                </p>
              </div>
            </div>
          )}

          {status === "SUBMITTED" && (
            <div className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-3 text-xs text-amber-800">
              <h4 className="text-xs font-semibold">⏳ Menunggu review</h4>
              <p className="mt-1 text-[11px]">
                Proyek sudah Anda kumpulkan dan sedang menunggu penilaian dari
                admin/mentor. Anda akan melihat feedback di halaman ini setelah
                proses review selesai.
              </p>
            </div>
          )}

          {status === "REJECTED" && (
            <div className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-3 text-xs text-rose-800">
              <h4 className="text-xs font-semibold">❌ Proyek ditolak</h4>
              <p className="mt-1 text-[11px]">
                Proyek ini perlu diperbaiki. Perhatikan catatan dari reviewer di
                bawah, lalu kirim ulang setelah melakukan revisi.
              </p>
              <div className="mt-2 space-y-0.5 text-[11px]">
                <p>
                  <span className="font-medium">Alasan / catatan:</span>{" "}
                  {reviewerNote && reviewerNote.trim().length > 0
                    ? reviewerNote
                    : "(Tidak ada catatan)"}
                </p>
              </div>
            </div>
          )}

          {status === "NOT_SUBMITTED" && (
            <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-3 text-xs text-slate-600">
              <h4 className="text-xs font-semibold text-slate-900">
                Belum ada submission
              </h4>
              <p className="mt-1 text-[11px]">
                Setelah menyelesaikan instruksi di atas, kirim link aplikasi
                Anda menggunakan formulir di bawah ini.
              </p>
            </div>
          )}
        </div>

        {/* Form tampil hanya jika NOT_SUBMITTED atau REJECTED */}
        {(status === "NOT_SUBMITTED" || status === "REJECTED") && (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="app-link"
                className="block text-xs font-medium text-slate-700"
              >
                Link aplikasi (GitHub / Vercel / Netlify)
              </label>
              <input
                id="app-link"
                type="url"
                required
                value={appLink}
                onChange={(e) => setAppLink(e.target.value)}
                placeholder="https://..."
                className="
                  w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 
                  text-xs text-slate-900 outline-none transition
                  focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10
                "
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="project-comment"
                className="block text-xs font-medium text-slate-700"
              >
                Catatan untuk reviewer (opsional)
              </label>
              <textarea
                id="project-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tuliskan konteks, cara menjalankan, atau hal yang ingin disorot dari proyek Anda."
                className="
                  w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 
                  text-xs text-slate-900 outline-none transition
                  focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10
                "
              />
            </div>

            {/* 🔹 Durasi pengerjaan (jam) */}
            <div className="space-y-1.5">
              <label
                htmlFor="project-duration"
                className="block text-xs font-medium text-slate-700"
              >
                Durasi pengerjaan (jam)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="project-duration"
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="2.5"
                  className="
                    w-28 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 
                    text-xs text-slate-900 outline-none transition
                    focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10
                  "
                />
                <span className="text-[11px] text-slate-500">jam</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Contoh: <span className="font-medium text-slate-600">1.5</span>{" "}
                untuk 1 jam 30 menit. Info ini membantu mentor memahami effort
                yang Anda keluarkan.
              </p>
            </div>

            {submitError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                {submitError}
              </div>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="
                  inline-flex items-center justify-center rounded-lg 
                  bg-slate-900 px-4 py-2 text-xs font-medium text-white 
                  shadow-sm transition hover:bg-slate-800
                  disabled:cursor-not-allowed disabled:opacity-70
                "
              >
                {isSubmitting
                  ? "Mengirim..."
                  : status === "REJECTED"
                  ? "Kirim ulang proyek"
                  : "Kirim proyek"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
