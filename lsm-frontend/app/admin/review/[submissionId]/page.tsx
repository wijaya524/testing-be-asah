import { cookies } from "next/headers";
import Link from "next/link";
import ReviewForm from "@/app/components/admin/ReviewForm";

// --- Definisikan Tipe Data ---
interface SubmissionDetails {
  id: string;
  appLink: string;
  comment: string | null;
  user: { name: string };
  module: { title: string };
}

/**
 * Fungsi Data Fetching (RSC)
 * Mengambil detail satu submission
 */
async function getSubmissionDetails(submissionId: string) {
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/admin/review/${submissionId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) throw new Error("Gagal mengambil data submission");
  return (await res.json()) as SubmissionDetails;
}

/**
 * Halaman Admin untuk Review Detail (Server Component)
 */
export default async function ReviewDetailPage({
  params,
}: {
  params: { submissionId: string };
}) {
  const { submissionId } = params;
  const submission = await getSubmissionDetails(submissionId);

  return (
    <div className="space-y-6">
      {/* Back nav + header */}
      <header className="space-y-3">
        <nav className="text-xs text-slate-500">
          <Link
            href="/admin/review"
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <span aria-hidden>←</span>
            <span>Kembali ke daftar pending</span>
          </Link>
        </nav>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Admin · Review proyek
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
            {submission.module.title}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Review submission proyek dari{" "}
            <span className="font-medium text-slate-900">
              {submission.user.name}
            </span>
            . Berikan penilaian dan catatan yang membantu untuk perkembangan
            siswa.
          </p>
        </div>
      </header>

      {/* Dua kolom: info submission + form review */}
      <section className="grid gap-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.1fr)]">
        {/* Kolom kiri: Info submission */}
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 text-xs shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Detail submission
          </h2>

          <dl className="mt-3 space-y-3">
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Siswa
              </dt>
              <dd className="mt-0.5 text-sm font-medium text-slate-900">
                {submission.user.name}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Link aplikasi
              </dt>
              <dd className="mt-1">
                <a
                  href={submission.appLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full items-center gap-2 truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-100"
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] text-slate-50">
                    ↗
                  </span>
                  <span className="truncate">{submission.appLink}</span>
                </a>
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Komentar siswa
              </dt>
              <dd className="mt-1">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                  {submission.comment && submission.comment.trim().length > 0
                    ? submission.comment
                    : "(Tidak ada komentar dari siswa)"}
                </div>
              </dd>
            </div>
          </dl>
        </div>

        {/* Kolom kanan: Form review */}
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Formulir penilaian
          </h2>
          <p className="mt-1 text-[11px] text-slate-500">
            Tentukan status, rating, dan catatan yang akan dikirim ke siswa.
          </p>

          <div className="mt-4">
            <ReviewForm submissionId={submission.id} />
          </div>
        </div>
      </section>
    </div>
  );
}
