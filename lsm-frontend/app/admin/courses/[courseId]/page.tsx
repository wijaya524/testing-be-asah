import { cookies } from "next/headers";
import Link from "next/link";
import CreateModuleForm from "@/app/components/admin/CreateModuleForm";

interface Module {
  id: string;
  title: string;
  type: string;
  position: number;
}

interface CourseDetails {
  id: string;
  title: string;
  description: string;
  modules: Module[];
}

async function getCourseDetails(courseId: string) {
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/courses/${courseId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) throw new Error("Gagal mengambil detail kelas");

  const data = await res.json();
  return data.courseDetail as CourseDetails;
}

function getModuleTypeLabel(type: string) {
  switch (type) {
    case "LESSON":
      return "Lesson";
    case "QUIZ":
      return "Quiz";
    case "PROJECT":
      return "Project";
    default:
      return type;
  }
}

function getModuleTypeBadgeClass(type: string) {
  switch (type) {
    case "LESSON":
      return "border-emerald-100 bg-emerald-50 text-emerald-700";
    case "QUIZ":
      return "border-amber-100 bg-amber-50 text-amber-700";
    case "PROJECT":
      return "border-sky-100 bg-sky-50 text-sky-700";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

/**
 * Halaman Admin untuk Kelola Modul (Server Component)
 */
export default async function ManageModulePage({
  params,
}: {
  params: { courseId: string };
}) {
  const { courseId } = params;
  const course = await getCourseDetails(courseId);

  const sortedModules = [...course.modules].sort(
    (a, b) => a.position - b.position
  );

  return (
    <div className="space-y-6">
      {/* Back nav + header */}
      <header className="space-y-3">
        <nav className="text-xs text-slate-500">
          <Link
            href="/admin/courses"
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <span aria-hidden>←</span>
            <span>Kembali ke semua kelas</span>
          </Link>
        </nav>

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Admin · Kelola modul
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
              {course.title}
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-slate-500">
              {course.description}
            </p>
          </div>

          <div className="hidden text-right text-[11px] text-slate-500 sm:block">
            <p>
              Total modul:{" "}
              <span className="font-semibold text-slate-900">
                {sortedModules.length}
              </span>
            </p>
          </div>
        </div>
      </header>

      {/* Dua kolom: daftar modul + form create */}
      <section className="grid gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)]">
        {/* Kolom kiri: daftar modul */}
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Daftar Modul
            </h3>
            <span className="text-[11px] text-slate-500">
              {sortedModules.length} modul
            </span>
          </div>

          {sortedModules.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">
              Belum ada modul di kelas ini. Tambahkan modul pertama di panel
              sebelah kanan.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {sortedModules.map((module) => {
                const typeLabel = getModuleTypeLabel(module.type);
                const typeBadgeClass = getModuleTypeBadgeClass(module.type);

                return (
                  <li
                    key={module.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-slate-500">
                        {module.position}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">
                          {module.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Modul tipe {typeLabel}.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 text-[11px]">
                      {/* Badge tipe modul */}
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-medium ${typeBadgeClass}`}
                      >
                        {typeLabel}
                      </span>

                      {/* Aksi khusus untuk modul QUIZ */}
                      {module.type === "QUIZ" && (
                        <Link
                          href={`/admin/courses/${courseId}/modules/${module.id}/quiz`}
                          className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
                        >
                          Kelola kuis
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Kolom kanan: Form tambah modul */}
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Tambah Modul Baru
            </h3>
            <p className="text-[11px] text-slate-500">
              Modul akan muncul di urutan sesuai posisi yang Anda tentukan. Anda
              dapat menambahkan materi, kuis, atau proyek.
            </p>
          </div>

          <div className="mt-4">
            <CreateModuleForm courseId={courseId} />
          </div>
        </div>
      </section>
    </div>
  );
}
