import { cookies } from "next/headers";
import Link from "next/link";

interface Enrollment {
  id: string;
  status: string;
  enrolledAt: string;
  course: {
    id: string;
    title: string;
    description: string;
  };
}

// --- Tipe Data Statistik Baru ---
interface UserStats {
  totalModulesCompleted: number;
  totalLearningHours: number;
  averageQuizScore: string | number;
  totalProjectsApproved: number;
}

// --- Tipe Data Recent Activity ---
interface RecentModule {
  id: string;
  title: string;
  courseId: string;
}

// --- Fetch "Kelas Saya" ---
async function getMyCourses() {
  const token = (await cookies()).get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/enroll/my-courses`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    console.error("Failed to fetch courses:", await res.text());
    throw new Error("Gagal mengambil data kelas");
  }

  return (await res.json()) as Enrollment[];
}

// --- Fetch Statistik User ---
async function getMyStats() {
  const token = (await cookies()).get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/stats/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Failed to fetch stats:", await res.text());
    throw new Error("Gagal mengambil statistik");
  }

  return (await res.json()) as UserStats;
}

// --- Fetch Recent Activity (modul terakhir) ---
async function getRecentActivity() {
  const token = (await cookies()).get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/activity/recent`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    console.error("Failed to fetch recent activity:", await res.text());
    throw new Error("Gagal mengambil aktivitas terbaru");
  }

  // API bisa mengembalikan null jika semua modul sudah selesai
  return (await res.json()) as RecentModule | null;
}

// Helper kecil untuk format tanggal enroll
function formatDate(dateStr: string) {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

/**
 * Card "Lanjutkan Belajar"
 */
function ContinueLearningCard({ module }: { module: RecentModule | null }) {
  // Jika semua materi selesai
  if (!module) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-linear-to-r from-slate-900 via-slate-800 to-slate-900 px-5 py-5 text-xs text-slate-100 shadow-sm">
        <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Lanjutkan belajar
            </p>
            <h2 className="mt-1 text-base font-semibold text-white">
              🎉 Anda luar biasa!
            </h2>
            <p className="mt-1 text-[11px] text-slate-300">
              Anda telah menyelesaikan semua materi di kelas yang sedang
              diikuti. Coba eksplor kelas baru untuk tantangan berikutnya.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/browse"
              className="inline-flex items-center justify-center rounded-lg bg-white px-4 py-2 text-xs font-medium text-slate-900 shadow-sm transition hover:bg-slate-100"
            >
              Jelajahi kelas baru
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Jika masih ada modul yang bisa dilanjutkan
  return (
    <section className="rounded-2xl border border-slate-200 bg-linear-to-r from-slate-900 via-slate-800 to-slate-900 px-5 py-5 text-xs text-slate-100 shadow-sm">
      <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Lanjutkan belajar
          </p>
          <h2 className="mt-1 text-base font-semibold text-white">
            Modul terakhir yang Anda kerjakan
          </h2>
          <p className="mt-2 text-sm font-medium text-emerald-100">
            {module.title}
          </p>
          <p className="mt-1 text-[11px] text-slate-300">
            Klik tombol di kanan untuk langsung masuk ke modul ini dan lanjutkan
            progres belajar Anda.
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-2 text-[11px] md:items-end">
          <Link
            href={`/app/courses/${module.courseId}/modules/${module.id}`}
            className="inline-flex items-center justify-center rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-emerald-300"
          >
            Lanjut ke modul
            <span aria-hidden className="ml-1">
              ↗
            </span>
          </Link>
          <Link
            href={`/app/courses/${module.courseId}`}
            className="inline-flex items-center justify-center rounded-lg border border-slate-500/60 bg-slate-900/40 px-3 py-1.5 text-[11px] font-medium text-slate-100 transition hover:bg-slate-900/70"
          >
            Lihat semua modul di kelas ini
          </Link>
        </div>
      </div>
    </section>
  );
}

export default async function DashboardPage() {
  // Ambil kelas + statistik + aktivitas terbaru secara paralel
  const [myCourses, stats, recentActivity] = await Promise.all([
    getMyCourses(),
    getMyStats(),
    getRecentActivity(),
  ]);

  const totalCourses = myCourses.length;

  const averageQuizDisplay =
    typeof stats.averageQuizScore === "number"
      ? stats.averageQuizScore.toFixed(1)
      : stats.averageQuizScore || "-";

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Selamat datang kembali! Anda saat ini terdaftar di{" "}
              <span className="font-medium text-slate-900">
                {totalCourses} kelas
              </span>
              . Berikut ringkasan progres belajar Anda.
            </p>
          </div>
        </div>

        {/* CARD LANJUTKAN BELAJAR BARU */}
        <ContinueLearningCard module={recentActivity} />
      </section>

      {/* STAT CARDS */}
      <section className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Waktu Belajar */}
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Total waktu belajar
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {stats.totalLearningHours}
              <span className="ml-1 text-xs font-medium text-slate-400">
                jam
              </span>
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Akumulasi dari semua aktivitas belajar Anda.
            </p>
          </div>

          {/* Rata-rata Skor Kuis */}
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Rata-rata skor kuis
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {averageQuizDisplay}
              {averageQuizDisplay !== "-" && (
                <span className="ml-1 text-xs font-medium text-slate-400">
                  / 100
                </span>
              )}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Gambaran umum performa Anda di semua kuis.
            </p>
          </div>

          {/* Total Modul Selesai */}
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Modul selesai
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {stats.totalModulesCompleted}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Jumlah modul yang sudah Anda tandai sebagai selesai.
            </p>
          </div>

          {/* Proyek Lulus */}
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Proyek lulus
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {stats.totalProjectsApproved}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Proyek yang dinyatakan{" "}
              <span className="font-medium">approved</span> oleh reviewer.
            </p>
          </div>
        </div>
      </section>

      {/* LIST KELAS YANG DIIKUTI */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-slate-900">
            Kelas yang Anda ikuti
          </h2>
          {myCourses.length > 0 && (
            <p className="text-xs text-slate-500">
              Klik salah satu kelas untuk melanjutkan pembelajaran.
            </p>
          )}
        </div>

        {myCourses.length === 0 ? (
          // Empty State
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              📚
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-900">
              Belum ada kelas yang diikuti
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Mulailah perjalanan belajar Anda dengan mendaftar ke salah satu
              kelas yang tersedia.
            </p>
            <div className="mt-5">
              <Link
                href="/browse"
                className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
              >
                Jelajahi semua kelas
              </Link>
            </div>
          </div>
        ) : (
          // List Course
          <div className="grid gap-4 md:grid-cols-2">
            {myCourses.map((enrollment) => {
              const courseUrl = `/app/courses/${enrollment.course.id}`;
              const status = enrollment.status?.toLowerCase() || "unknown";

              const statusClasses =
                status === "active"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : status === "completed"
                  ? "border-sky-200 bg-sky-50 text-sky-700"
                  : "border-slate-200 bg-slate-50 text-slate-700";

              const shortDesc =
                enrollment.course.description.length > 140
                  ? `${enrollment.course.description.substring(0, 140)}...`
                  : enrollment.course.description;

              return (
                <Link
                  key={enrollment.id}
                  href={courseUrl}
                  className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-slate-950">
                      {enrollment.course.title}
                    </h3>

                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusClasses}`}
                    >
                      {status === "active"
                        ? "Sedang berjalan"
                        : status === "completed"
                        ? "Selesai"
                        : enrollment.status}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-3 text-xs text-slate-500">
                    {shortDesc}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Bergabung:&nbsp;
                      <span className="font-medium text-slate-500">
                        {formatDate(enrollment.enrolledAt)}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 group-hover:text-slate-900">
                      Lanjutkan belajar
                      <span aria-hidden>↗</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
