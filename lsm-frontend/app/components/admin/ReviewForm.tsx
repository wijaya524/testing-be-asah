"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

type ReviewStatus = "APPROVED" | "REJECTED";

export default function ReviewForm({ submissionId }: { submissionId: string }) {
  const [status, setStatus] = useState<ReviewStatus>("APPROVED");
  const [rating, setRating] = useState(5);
  const [reviewerNote, setReviewerNote] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (reviewerNote.trim().length < 10) {
      setError("Catatan review terlalu singkat. Minimal 10 karakter.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/review/${submissionId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            status,
            rating,
            reviewerNote,
          }),
        }
      );

      if (!res.ok) throw new Error("Gagal mengirim review");

      // Di kemudian hari bisa diganti toast
      alert("Review berhasil dikirim!");
      router.push("/admin/review");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const statusButtonBase =
    "inline-flex flex-1 items-center justify-center rounded-md px-2.5 py-1.5 text-[11px] font-medium transition";
  const statusActiveApproved =
    "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700";
  const statusActiveRejected =
    "bg-rose-600 text-white shadow-sm hover:bg-rose-700";
  const statusInactive =
    "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200";

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {/* Status */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-slate-700">
          Status penilaian
        </label>
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setStatus("APPROVED")}
            className={`${statusButtonBase} ${
              status === "APPROVED" ? statusActiveApproved : statusInactive
            }`}
          >
            Lulus (Approved)
          </button>
          <button
            type="button"
            onClick={() => setStatus("REJECTED")}
            className={`${statusButtonBase} ${
              status === "REJECTED" ? statusActiveRejected : statusInactive
            }`}
          >
            Ditolak (Rejected)
          </button>
        </div>
        <p className="text-[11px] text-slate-400">
          Status ini akan menentukan apakah proyek dianggap lulus atau perlu
          revisi.
        </p>
      </div>

      {/* Rating */}
      <div className="space-y-1.5">
        <label
          htmlFor="rating"
          className="block text-xs font-medium text-slate-700"
        >
          Rating (1–5)
        </label>
        <input
          id="rating"
          type="number"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value) || 1)}
          min={1}
          max={5}
          className="
            w-24 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 
            text-xs text-slate-900 outline-none transition
            focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10
          "
        />
        <p className="text-[11px] text-slate-400">
          Gunakan rating untuk mengukur kualitas implementasi (kode, UI, dan
          pemahaman requirement).
        </p>
      </div>

      {/* Catatan untuk siswa */}
      <div className="space-y-1.5">
        <label
          htmlFor="reviewer-note"
          className="block text-xs font-medium text-slate-700"
        >
          Catatan untuk siswa
        </label>
        <textarea
          id="reviewer-note"
          value={reviewerNote}
          onChange={(e) => setReviewerNote(e.target.value)}
          required
          rows={8}
          className="
            w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 
            text-xs text-slate-900 outline-none transition
            focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10
          "
          placeholder="Berikan feedback yang spesifik dan membangun, misalnya: apa yang sudah bagus, apa yang perlu diperbaiki, dan saran langkah berikutnya."
        />
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Submit */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={isLoading}
          className="
            inline-flex items-center justify-center rounded-lg 
            bg-slate-900 px-4 py-2 text-xs font-medium text-white 
            shadow-sm transition hover:bg-slate-800
            disabled:cursor-not-allowed disabled:opacity-70
          "
        >
          {isLoading ? "Mengirim..." : "Kirim review"}
        </button>
      </div>
    </form>
  );
}
