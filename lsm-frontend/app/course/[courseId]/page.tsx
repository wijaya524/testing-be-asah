import { cookies } from "next/headers";
import Link from "next/link";
import EnrollButton from "@/app/components/EnrollButton";

// --- Definisikan Tipe Data ---
interface PublicModule {
  title: string;
  position: number;
}

interface PublicCourse {
  id: string;
  title: string;
  description: string;
  difficulty: number;
  modules: PublicModule[];
}

interface Enrollment {
  course: { id: string };
}

// Helper label kesulitan
function getDifficultyLabel(level: number) {
  const map: Record<number, string> = {
    1: "Sangat Mudah",
    2: "Mudah",
    3: "Menengah",
    4: "Sulit",
    5: "Sangat Sulit",
  };
  return map[level] ?? "Tidak Diketahui";
}

// Warna badge sesuai tingkat kesulitan
function getDifficultyBadgeColor(level: number) {
  const map: Record<number, string> = {
    1: "bg-emerald-50 text-emerald-700 border-emerald-200",
    2: "bg-green-50 text-green-700 border-green-200",
    3: "bg-amber-50 text-amber-700 border-amber-200",
    4: "bg-orange-50 text-orange-700 border-orange-200",
    5: "bg-red-50 text-red-700 border-red-200",
  };
  return map[level] ?? "bg-slate-50 text-slate-600 border-slate-200";
}

// --- Fungsi Fetch Data ---
async function getPublicCourse(courseId: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/public/courses/${courseId}`
  );
  if (!res.ok) throw new Error("Course not found");
  return (await res.json()) as PublicCourse;
}

// Fungsi untuk cek status pendaftaran (privat)
async function getEnrollmentStatus() {
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  if (!token) return [];

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/enroll/my-courses`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );
  if (!res.ok) return [];
  return (await res.json()) as Enrollment[];
}

// --- Halaman RSC (Server Component) ---
export default async function CourseDetailPage({
  params,
}: {
  params: { courseId: string };
}) {
  const { courseId } = params;

  const [course, enrollments] = await Promise.all([
    getPublicCourse(courseId),
    getEnrollmentStatus(),
  ]);

  const isEnrolled = enrollments.some((e) => e.course.id === courseId);

  const difficultyLabel = getDifficultyLabel(course.difficulty);
  const difficultyColor = getDifficultyBadgeColor(course.difficulty);

  const sortedModules = [...course.modules].sort(
    (a, b) => a.position - b.position
  );

  return (
    <div className="space-y-6">
      {/* Back nav */}
      <nav className="text-xs text-slate-500">
        <Link
          href="/browse"
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <span aria-hidden>←</span>
          <span>Kembali ke daftar kelas</span>
        </Link>
      </nav>

      {/* Header Course */}
      <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Kelas
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
              {course.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
              {course.description}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            {/* Difficulty badge */}
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium ${difficultyColor}`}
            >
              Level: {difficultyLabel} ({course.difficulty}/5)
            </span>

            {/* CTA: Enroll / Lanjutkan */}
            <div className="flex flex-wrap gap-2 text-xs">
              {isEnrolled ? (
                <Link
                  href={`/app/courses/${courseId}`}
                  className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
                >
                  Lanjutkan belajar di kelas ini
                </Link>
              ) : (
                <EnrollButton courseId={courseId} />
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Konten: Deskripsi & Kurikulum */}
      <section className="grid gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)]">
        {/* Deskripsi / Tentang kelas */}
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Tentang kelas ini
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            {course.description}
          </p>
          <p className="mt-3 text-[11px] text-slate-400">
            Kelas ini dirancang untuk membantu Anda belajar secara bertahap
            melalui modul-materi yang terstruktur.
          </p>
        </div>

        {/* Kurikulum / daftar modul */}
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Kurikulum kelas
            </h2>
            <span className="text-[11px] text-slate-500">
              {sortedModules.length} modul
            </span>
          </div>

          {sortedModules.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              Kurikulum belum tersedia untuk kelas ini.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {sortedModules.map((module) => (
                <li
                  key={module.position}
                  className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
                >
                  <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-slate-500">
                    {module.position}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-900">
                      {module.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Modul ke-{module.position} dalam alur pembelajaran.
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
