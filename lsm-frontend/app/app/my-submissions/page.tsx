import { cookies } from "next/headers";

// --- Definisikan Tipe Data ---
interface Submission {
  id: string;
  status: "SUBMITTED" | "APPROVED" | "REJECTED";
  rating: number | null;
  reviewerNote: string | null;
  appLink: string;
  submittedAt: string;
  module: {
    title: string;
  };
}

/**
 * Fungsi Data Fetching (RSC)
 * Mengambil semua submission milik siswa
 */
async function getMySubmissions() {
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/project/my-submissions`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) throw new Error("Gagal mengambil data submission");
  return (await res.json()) as Submission[];
}

// Helper komponen badge status
function StatusBadge({ status }: { status: Submission["status"] }) {
  let classes =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium";
  let label = status;

  switch (status) {
    case "APPROVED":
      classes += " bg-emerald-50 text-emerald-700 border border-emerald-100";
      label = "APPROVED";
      break;
    case "REJECTED":
      classes += " bg-rose-50 text-rose-700 border border-rose-100";
      label = "REJECTED";
      break;
    case "SUBMITTED":
    default:
      classes += " bg-amber-50 text-amber-700 border border-amber-100";
      label = "SUBMITTED";
      break;
  }

  return <span className={classes}>{label}</span>;
}

/**
 * Halaman Siswa untuk melihat review (Server Component)
 */
export default async function MySubmissionsPage() {
  const submissions = await getMySubmissions();

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Proyek · Submission saya
        </p>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Riwayat submission proyek
        </h1>
        <p className="max-w-xl text-xs text-slate-500">
          Lihat status penilaian dan feedback untuk setiap proyek yang sudah
          Anda kumpulkan.
        </p>
      </header>

      {submissions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-6 text-xs text-slate-600 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5 text-lg">
              <span className="text-slate-500">📁</span>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900">
                Belum ada submission proyek
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Kerjakan modul proyek di kelas yang Anda ikuti, lalu kumpulkan
                untuk melihat review dari mentor di halaman ini.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((sub) => {
            const submittedAt = new Date(sub.submittedAt).toLocaleString();

            return (
              <article
                key={sub.id}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-4 text-xs text-slate-700 shadow-sm"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      {sub.module.title}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Dikirim pada{" "}
                      <span className="font-medium text-slate-700">
                        {submittedAt}
                      </span>
                    </p>
                  </div>
                  <StatusBadge status={sub.status} />
                </div>

                {/* Link aplikasi */}
                <div className="mt-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    Link aplikasi
                  </p>
                  <a
                    href={sub.appLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex max-w-full items-center gap-2 truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-100"
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] text-slate-50">
                      ↗
                    </span>
                    <span className="truncate">{sub.appLink}</span>
                  </a>
                </div>

                {/* Feedback jika sudah direview */}
                {sub.status !== "SUBMITTED" && (
                  <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 px-3 py-3">
                    <h3 className="text-xs font-semibold text-slate-900">
                      Feedback dari reviewer
                    </h3>
                    <div className="mt-1 space-y-1.5">
                      <p className="text-[11px] text-slate-600">
                        <span className="font-medium text-slate-800">
                          Rating:
                        </span>{" "}
                        {sub.rating ? `${sub.rating} / 5` : "N/A"}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        <span className="font-medium text-slate-800">
                          Catatan:
                        </span>{" "}
                        {sub.reviewerNote && sub.reviewerNote.trim().length > 0
                          ? sub.reviewerNote
                          : "(Tidak ada catatan)"}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
