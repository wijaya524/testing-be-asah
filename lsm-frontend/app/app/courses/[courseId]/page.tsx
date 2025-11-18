import { cookies } from "next/headers";
import Link from "next/link";

interface ModuleProgress {
  id: string;
  status: "COMPLETED" | "NOT_STARTED" | "IN_PROGRESS";
}

interface Module {
  id: string;
  title: string;
  type: "LESSON" | "QUIZ" | "PROJECT";
  moduleProgress: ModuleProgress[];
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

  if (!token) {
    throw new Error("Not authenticated");
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/courses/${courseId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      throw new Error("Gagal mengambil detail kelas");
    }

    const data = await res.json();
    return data.courseDetail as CourseDetails;
  } catch (err: any) {
    console.error(err);
    throw new Error("Gagal memuat kelas. " + err.message);
  }
}

export default async function CourseDetailPage({
  params,
}: {
  params: { courseId: string };
}) {
  const { courseId } = params;
  const course = await getCourseDetails(courseId);

  const sortedModules = [...(course.modules || [])].sort(
    (a, b) => a.position - b.position
  );

  const totalModules = sortedModules.length;
  const totalLesson = sortedModules.filter((m) => m.type === "LESSON").length;
  const totalQuiz = sortedModules.filter((m) => m.type === "QUIZ").length;
  const totalProject = sortedModules.filter((m) => m.type === "PROJECT").length;

  return (
    <div className="space-y-6">
      {/* Header Kelas */}
      <header className="rounded-2xl border border-slate-200 bg-white px-5 py-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              Kelas
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
              {course.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
              {course.description}
            </p>
          </div>

          {/* Small stats */}
          <div className="flex flex-wrap gap-2 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2">
              <p className="text-[11px] uppercase tracking-wide text-slate-400">
                Total Modul
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {totalModules}
              </p>
            </div>
            {totalLesson > 0 && (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-1.5">
                <p className="text-[11px] font-medium text-emerald-700">
                  📖 {totalLesson} Lesson
                </p>
              </div>
            )}
            {totalQuiz > 0 && (
              <div className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-1.5">
                <p className="text-[11px] font-medium text-amber-700">
                  ❓ {totalQuiz} Quiz
                </p>
              </div>
            )}
            {totalProject > 0 && (
              <div className="rounded-xl border border-sky-100 bg-sky-50 px-3 py-1.5">
                <p className="text-[11px] font-medium text-sky-700">
                  🚀 {totalProject} Project
                </p>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Daftar Modul */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Materi Belajar
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Ikuti modul dari atas ke bawah untuk progres belajar yang terarah.
            </p>
          </div>
        </div>

        {sortedModules.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm">
            Belum ada modul yang tersedia untuk kelas ini.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <ul className="divide-y divide-slate-100">
              {sortedModules.map((module, index) => {
                const isLesson = module.type === "LESSON";
                const isQuiz = module.type === "QUIZ";
                const isProject = module.type === "PROJECT";

                const typeBadgeClass = isLesson
                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                  : isQuiz
                  ? "bg-amber-50 text-amber-700 border-amber-100"
                  : "bg-sky-50 text-sky-700 border-sky-100";

                const emoji = isLesson ? "📖" : isQuiz ? "❓" : "🚀";

                return (
                  <li key={module.id}>
                    <Link
                      href={`/app/courses/${courseId}/modules/${module.id}`}
                      className="group flex items-stretch gap-3 px-4 py-3 transition hover:bg-slate-50"
                    >
                      {/* Posisi index */}
                      <div className="flex items-center">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 group-hover:bg-slate-900 group-hover:text-slate-50">
                          {index + 1}
                        </div>
                      </div>

                      {/* Detail Modul */}
                      <div className="flex flex-1 flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-base leading-none">
                              {emoji}
                            </span>
                            <p className="text-sm font-medium text-slate-900 group-hover:text-slate-950">
                              {module.title}
                            </p>
                          </div>

                          {(() => {
                            const progress = module.moduleProgress?.[0];
                            const status = progress?.status ?? "NOT_STARTED";

                            const statusConfigMap = {
                              COMPLETED: {
                                label: "Selesai",
                                color:
                                  "bg-emerald-100 text-emerald-700 border-emerald-200",
                                icon: "✅",
                              },
                              IN_PROGRESS: {
                                label: "Sedang Dikerjakan",
                                color: "bg-sky-100 text-sky-700 border-sky-200",
                                icon: "🔄",
                              },
                              NOT_STARTED: {
                                label: "Belum Dimulai",
                                color:
                                  "bg-slate-100 text-slate-600 border-slate-200",
                                icon: "🕒",
                              },
                            } as const;

                            const statusConfig =
                              statusConfigMap[
                                status as keyof typeof statusConfigMap
                              ] ?? statusConfigMap.NOT_STARTED;

                            const typeLabel = isLesson
                              ? "Lesson"
                              : isQuiz
                              ? "Quiz"
                              : isProject
                              ? "Project"
                              : "";

                            return (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusConfig.color}`}
                              >
                                <span>{statusConfig.icon}</span>
                                <span>{statusConfig.label}</span>

                                {typeLabel && (
                                  <>
                                    <span className="mx-1 h-1 w-1 rounded-full bg-slate-400" />
                                    <span className="uppercase tracking-wide text-[10px] opacity-80">
                                      {typeLabel}
                                    </span>
                                  </>
                                )}
                              </span>
                            );
                          })()}
                        </div>

                        <p className="text-xs text-slate-500">
                          Modul ke-{module.position} dalam alur pembelajaran.
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
