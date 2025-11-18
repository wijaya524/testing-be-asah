"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import LessonEditor from "./LessonEditor";

export default function CreateModuleForm({ courseId }: { courseId: string }) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"LESSON" | "QUIZ" | "PROJECT">("LESSON");
  const [content, setContent] = useState("");
  const [position, setPosition] = useState(1);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  const handleEditorChange = (html: string) => {
    setContent(html);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/courses/${courseId}/modules`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            title,
            type,
            content,
            position,
          }),
        }
      );

      if (res.status === 403) throw new Error("Akses ditolak (bukan admin).");
      if (res.status === 409) throw new Error("Posisi modul sudah digunakan.");
      if (!res.ok) throw new Error("Gagal membuat modul.");

      // Reset beberapa field
      setTitle("");
      if (type === "LESSON" || type === "PROJECT") {
        setContent("");
      }
      setPosition((pos) => pos + 1);

      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const showContentField = type === "LESSON" || type === "PROJECT";

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {/* Judul Modul */}
      <div className="space-y-1.5">
        <label
          htmlFor="module-title"
          className="block text-xs font-medium text-slate-700"
        >
          Judul modul
        </label>
        <input
          id="module-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="Contoh: Pengenalan JavaScript"
          className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
        />
      </div>

      {/* Tipe & Posisi */}
      <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
        <div className="space-y-1.5">
          <label
            htmlFor="module-type"
            className="block text-xs font-medium text-slate-700"
          >
            Tipe modul
          </label>
          <select
            id="module-type"
            value={type}
            onChange={(e) =>
              setType(e.target.value as "LESSON" | "QUIZ" | "PROJECT")
            }
            className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
          >
            <option value="LESSON">LESSON (Materi)</option>
            <option value="QUIZ">QUIZ (Kuis)</option>
            <option value="PROJECT">PROJECT (Proyek)</option>
          </select>
          <p className="text-[11px] text-slate-400">
            Tipe modul menentukan cara modul ini ditampilkan di sisi siswa.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="module-position"
            className="block text-xs font-medium text-slate-700"
          >
            Urutan (posisi)
          </label>
          <input
            id="module-position"
            type="number"
            value={position}
            min={1}
            onChange={(e) => setPosition(parseInt(e.target.value, 10) || 1)}
            required
            className="block w-24 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
          />
          <p className="text-[11px] text-slate-400">
            Posisi menentukan urutan modul di daftar kurikulum.
          </p>
        </div>
      </div>

      {/* Konten (hanya untuk LESSON & PROJECT) */}
      {showContentField && (
        <div className="space-y-1.5">
          <label
            htmlFor="module-content"
            className="block text-xs font-medium text-slate-700"
          >
            Konten (HTML / Instruksi)
          </label>
          <LessonEditor onChange={handleEditorChange} />
          <p className="text-[11px] text-slate-400">
            Untuk kuis, konten soal & opsi jawaban dikelola di halaman terpisah.
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? "Menyimpan..." : "+ Tambah Modul"}
        </button>
      </div>
    </form>
  );
}
