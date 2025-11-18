import { cookies } from "next/headers";
import Link from "next/link";

interface Enrollment {
  id: string;
  status: string;
  course: {
    id: string;
    title: string;
    description: string;
  };
}

async function getMyCourses() {
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/enroll/my-courses`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );
  if (!res.ok) throw new Error("Gagal mengambil data kelas");
  return (await res.json()) as Enrollment[];
}

function getStatusBadge(status: string) {
  const normalized = status.toUpperCase();

  if (normalized === "COMPLETED") {
    return {
      label: "Lulus",
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }

  if (normalized === "IN_PROGRESS") {
    return {
      label: "Sedang berjalan",
      className: "border-sky-200 bg-sky-50 text-sky-800",
    };
  }

  if (normalized === "NOT_STARTED") {
    return {
      label: "Belum dimulai",
      className: "border-slate-200 bg-slate-50 text-slate-700",
    };
  }

  return {
    label: status,
    className: "border-slate-200 bg-slate-50 text-slate-700",
  };
}

/**
 * Halaman Kelas Saya (Server Component)
 */
export default async function MyCoursesPage() {
  const myCourses = await getMyCourses();

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Kelas Saya
        </h1>
        <p className="max-w-2xl text-sm text-slate-500">
          Ini adalah semua kelas yang sedang atau telah Anda ikuti. Lanjutkan
          belajar atau lihat kembali materi yang sudah diselesaikan.
        </p>
      </header>

      {/* Empty state */}
      {myCourses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            📚
          </div>
          <h2 className="mt-4 text-sm font-semibold text-slate-900">
            Belum ada kelas yang diikuti
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Mulailah perjalanan belajar Anda dengan mendaftar ke salah satu
            kelas yang tersedia.
          </p>
          <div className="mt-5">
            <Link
              href="/browse"
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              Cari kelas baru
            </Link>
          </div>
        </div>
      ) : (
        <section className="space-y-4">
          <p className="text-xs text-slate-500">
            Total kelas:{" "}
            <span className="font-semibold text-slate-900">
              {myCourses.length}
            </span>
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {myCourses.map((enrollment) => {
              const { label, className } = getStatusBadge(enrollment.status);

              const shortDesc =
                enrollment.course.description.length > 140
                  ? `${enrollment.course.description.substring(0, 140)}...`
                  : enrollment.course.description;

              const isCompleted =
                enrollment.status.toUpperCase() === "COMPLETED";

              return (
                <div
                  key={enrollment.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        {enrollment.course.title}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">{shortDesc}</p>
                    </div>

                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${className}`}
                    >
                      {label}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Status: {enrollment.status}</span>
                    <Link
                      href={`/app/courses/${enrollment.course.id}`}
                      className="inline-flex items-center rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-white shadow-sm transition hover:bg-slate-800"
                    >
                      {isCompleted ? "Lihat materi" : "Lanjutkan belajar"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
