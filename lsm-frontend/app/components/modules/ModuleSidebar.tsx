import Link from "next/link";
import { cookies } from "next/headers";

interface ModuleProgress {
  status: string;
}
interface Module {
  id: string;
  title: string;
  position: number;
  moduleProgress: ModuleProgress[];
}
interface CourseDetails {
  modules: Module[];
}

async function getCourseDetails(courseId: string) {
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/courses/${courseId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );
  if (!res.ok) throw new Error("Gagal mengambil detail kelas");

  const data = await res.json();
  return data.courseDetail as CourseDetails;
}

export default async function ModuleSidebar({
  courseId,
  currentModuleId,
}: {
  courseId: string;
  currentModuleId: string;
}) {
  const course = await getCourseDetails(courseId);
  const sortedModules = [...course.modules].sort(
    (a, b) => a.position - b.position
  );

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm mt-10">
      <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        Daftar Modul
      </h4>
      <p className="mt-1 text-[11px] text-slate-400">
        Gunakan daftar ini untuk berpindah antar modul di kelas ini.
      </p>

      <ul className="mt-3 space-y-1.5 text-xs">
        {sortedModules.map((module) => {
          const isCompleted =
            module.moduleProgress &&
            module.moduleProgress.length > 0 &&
            module.moduleProgress[0].status === "COMPLETED";

          const isCurrent = module.id === currentModuleId;

          const baseClasses =
            "flex items-center justify-between rounded-lg px-3 py-2 transition";
          const currentClasses = isCurrent
            ? "bg-slate-900 text-slate-50"
            : "bg-slate-50 text-slate-700 hover:bg-slate-100";
          const titleClasses = isCurrent
            ? "font-semibold"
            : "font-medium text-slate-700";

          return (
            <li key={module.id}>
              <Link
                href={`/app/courses/${courseId}/modules/${module.id}`}
                className={`${baseClasses} ${currentClasses}`}
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-semibold text-slate-500">
                    {module.position}
                  </span>
                  <span className={titleClasses}>{module.title}</span>
                </div>

                <div className="flex items-center gap-1 text-[10px]">
                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                      <span>✓</span>
                      <span>Selesai</span>
                    </span>
                  )}
                  {!isCompleted && isCurrent && (
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-medium text-sky-700">
                      Sedang dipelajari
                    </span>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
