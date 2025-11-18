"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CreateCoursePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!difficulty) return;

    setIsSubmitting(true);
    setError(null);

    try {
      // ⬇️ GANTI endpoint & payload ini sesuai Hapi API-mu
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/courses`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            title,
            description,
            difficulty: Number(difficulty),
          }),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Gagal membuat kelas baru");
      }

      // Sukses → kembali ke daftar kelas admin
      router.push("/admin/courses");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Admin · Kelas
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
            Buat Kelas Baru
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Lengkapi detail kelas di bawah ini. Modul dan materi bisa diatur
            setelah kelas berhasil dibuat.
          </p>
        </div>

        <Link
          href="/admin/courses"
          className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          ← Kembali ke daftar kelas
        </Link>
      </header>

      {/* Form Card */}
      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nama Kelas */}
          <div className="space-y-1.5">
            <label
              htmlFor="title"
              className="block text-xs font-medium text-slate-700"
            >
              Nama kelas
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Contoh: Dasar-dasar JavaScript untuk Pemula"
              className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
            <p className="text-[11px] text-slate-400">
              Nama ini akan terlihat oleh siswa di halaman katalog & dashboard.
            </p>
          </div>

          {/* Tingkat Kesulitan */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="difficulty"
                className="block text-xs font-medium text-slate-700"
              >
                Tingkat kesulitan
              </label>
              <select
                id="difficulty"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                required
                className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
              >
                <option value="">Pilih tingkat...</option>
                <option value={1}>1 - Sangat Mudah</option>
                <option value={2}>2 - Mudah</option>
                <option value={3}>3 - Menengah</option>
                <option value={4}>4 - Sulit</option>
                <option value={5}>5 - Sangat Sulit</option>
              </select>
              <p className="text-[11px] text-slate-400">
                Digunakan untuk menampilkan badge level di katalog & detail
                kelas.
              </p>
            </div>
          </div>

          {/* Deskripsi */}
          <div className="space-y-1.5">
            <label
              htmlFor="description"
              className="block text-xs font-medium text-slate-700"
            >
              Deskripsi kelas
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              required
              placeholder="Jelaskan apa yang akan dipelajari siswa, prasyarat, dan manfaat setelah menyelesaikan kelas ini."
              className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
            <p className="text-[11px] text-slate-400">
              Deskripsi ini akan muncul di halaman detail kelas dan katalog.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/admin/courses"
              className="text-xs text-slate-500 underline-offset-2 hover:underline"
            >
              Batalkan
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan & buat kelas"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
