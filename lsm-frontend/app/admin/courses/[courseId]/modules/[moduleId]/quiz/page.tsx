import { cookies } from "next/headers";
import Link from "next/link";
import CreateQuestionForm from "@/app/components/admin/CreateQuestionForm";

interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  text: string;
  options: Option[];
}

/**
 * Fungsi Data Fetching (RSC)
 * Mengambil daftar soal kuis (termasuk jawaban)
 */
async function getQuizQuestions(moduleId: string) {
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/admin/modules/${moduleId}/questions`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) throw new Error("Gagal mengambil daftar soal kuis");
  return (await res.json()) as Question[];
}

/**
 * Halaman Admin untuk Kelola Kuis (Server Component)
 */
export default async function ManageQuizPage({
  params,
}: {
  params: { courseId: string; moduleId: string };
}) {
  const { courseId, moduleId } = params;
  const questions = await getQuizQuestions(moduleId);

  return (
    <div className="space-y-6">
      {/* Back nav + header */}
      <header className="space-y-3">
        <nav className="text-xs text-slate-500">
          <Link
            href={`/admin/courses/${courseId}`}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <span aria-hidden>←</span>
            <span>Kembali ke kelas</span>
          </Link>
        </nav>

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Admin · Kelola kuis
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
              Kelola Kuis Modul
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-slate-500">
              Atur daftar soal dan pilihan jawaban untuk kuis pada modul ini.
              Anda dapat menambahkan beberapa pertanyaan dengan satu jawaban
              benar.
            </p>
          </div>

          <div className="hidden text-right text-[11px] text-slate-500 sm:block">
            <p>
              Total soal:{" "}
              <span className="font-semibold text-slate-900">
                {questions.length}
              </span>
            </p>
          </div>
        </div>
      </header>

      {/* Dua kolom: daftar soal + form tambah soal */}
      <section className="grid gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)]">
        {/* Kolom kiri: Daftar Soal */}
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Daftar Soal
            </h3>
            <span className="text-[11px] text-slate-500">
              {questions.length} soal
            </span>
          </div>

          {questions.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">
              Belum ada soal di kuis ini. Tambahkan minimal satu soal di panel
              sebelah kanan.
            </p>
          ) : (
            <ol className="mt-4 space-y-3 text-sm">
              {questions.map((q, index) => (
                <li
                  key={q.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                >
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 text-[11px] font-semibold text-slate-400">
                      {index + 1}.
                    </span>
                    <div className="space-y-2">
                      <p className="font-medium text-slate-900">{q.text}</p>

                      <ul className="space-y-1 text-xs">
                        {q.options.map((opt) => (
                          <li
                            key={opt.id}
                            className={`flex items-start gap-2 rounded-lg px-2 py-1 ${
                              opt.isCorrect
                                ? "bg-emerald-50 text-emerald-800"
                                : "text-slate-600"
                            }`}
                          >
                            <span className="mt-0.5 text-[10px]">
                              {opt.isCorrect ? "●" : "○"}
                            </span>
                            <div className="flex items-center gap-2">
                              <span>{opt.text}</span>
                              {opt.isCorrect && (
                                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                                  Jawaban benar
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Kolom kanan: Form Tambah Soal */}
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Tambah Soal Baru
            </h3>
            <p className="text-[11px] text-slate-500">
              Tentukan teks pertanyaan dan beberapa pilihan jawaban. Pilih satu
              jawaban yang benar dengan radio button.
            </p>
          </div>

          <div className="mt-4">
            <CreateQuestionForm moduleId={moduleId} />
          </div>
        </div>
      </section>
    </div>
  );
}
