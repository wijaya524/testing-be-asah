import { cookies } from "next/headers";
import Link from "next/link";

interface PendingSubmission {
  id: string;
  appLink: string;
  submittedAt: string;
  user: {
    name: string;
  };
  module: {
    title: string;
  };
}

async function getPendingSubmissions() {
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/admin/review/pending`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (res.status === 403) throw new Error("Akses ditolak");
  if (!res.ok) throw new Error("Gagal mengambil data submission");

  return (await res.json()) as PendingSubmission[];
}

/**
 * Halaman Admin untuk Review Proyek (Server Component)
 */
export default async function ReviewPage() {
  const submissions = await getPendingSubmissions();

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Admin · Review proyek
        </p>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Proyek menunggu review
        </h1>
        <p className="max-w-xl text-xs text-slate-500">
          Lihat dan nilai submission proyek dari siswa. Setelah direview, status
          proyek akan diperbarui dan hilang dari daftar ini.
        </p>
      </header>

      {submissions.length === 0 ? (
        // Empty state
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-6 text-xs text-slate-600 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-lg">
              <span className="text-emerald-500">✅</span>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900">
                Tidak ada proyek yang perlu direview
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Semua submission proyek sudah selesai dinilai. Pantau halaman
                ini secara berkala untuk melihat tugas baru dari siswa.
              </p>
            </div>
          </div>
        </div>
      ) : (
        // Tabel pending submissions
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Daftar proyek menunggu review
            </h2>
            <span className="text-[11px] text-slate-500">
              {submissions.length} proyek pending
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="px-3 py-2 font-medium text-slate-500">
                    Siswa
                  </th>
                  <th className="px-3 py-2 font-medium text-slate-500">
                    Modul
                  </th>
                  <th className="px-3 py-2 font-medium text-slate-500">
                    Dikirim
                  </th>
                  <th className="px-3 py-2 font-medium text-slate-500">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr
                    key={sub.id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60"
                  >
                    <td className="px-3 py-2 align-top text-slate-900">
                      {sub.user.name}
                    </td>
                    <td className="px-3 py-2 align-top text-slate-700">
                      {sub.module.title}
                    </td>
                    <td className="px-3 py-2 align-top text-slate-500">
                      {new Date(sub.submittedAt).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 align-top">
                      <Link
                        href={`/admin/review/${sub.id}`}
                        className="inline-flex items-center rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-white shadow-sm transition hover:bg-slate-800"
                      >
                        Review sekarang →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
