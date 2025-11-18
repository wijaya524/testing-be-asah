import { cookies } from "next/headers";
import Link from "next/link";
import MarkAsCompleteButton from "@/app/components/modules/MarkAsCompleteButton";
import ProjectSubmissionForm from "@/app/components/modules/ProjectSubmissionForm";
import ModuleSidebar from "@/app/components/modules/ModuleSidebar";
import ActivityTracker from "@/app/components/modules/ActivityTracker";
import ProjectModuleFlow from "@/app/components/modules/ProjectModuleFlow";

interface ModuleDetails {
  id: string;
  title: string;
  type: "LESSON" | "QUIZ" | "PROJECT";
  content: string | null;
  courseId: string;
}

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

async function getModuleDetails(moduleId: string) {
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/modules/${moduleId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) throw new Error("Gagal mengambil data modul");

  const data = await res.json();
  return data.module as ModuleDetails;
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

/** LESSON */
function LessonContent({
  module,
  isCurrentModuleCompleted,
}: {
  module: ModuleDetails;
  isCurrentModuleCompleted: boolean;
}) {
  return (
    <div className="space-y-6">
      <ActivityTracker moduleId={module.id} />
      <div
        className="prose prose-sm max-w-none text-slate-700 prose-headings:text-slate-900 prose-p:leading-relaxed"
        dangerouslySetInnerHTML={{ __html: module.content || "" }}
      />
      {isCurrentModuleCompleted ? (
        ""
      ) : (
        <MarkAsCompleteButton moduleId={module.id} courseId={module.courseId} />
      )}
    </div>
  );
}

/** QUIZ */
function QuizStart({
  module,
  isCurrentModuleCompleted,
}: {
  module: ModuleDetails;
  isCurrentModuleCompleted: boolean;
}) {
  if (!isCurrentModuleCompleted) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Anda akan memulai kuis untuk modul{" "}
          <span className="font-medium text-slate-900">"{module.title}"</span>.
        </p>
        <p className="text-xs text-slate-500">
          Kuis ini akan menguji pemahaman Anda terhadap materi pada modul ini.
          Pastikan Anda sudah membaca materi dengan baik sebelum memulai.
        </p>

        <Link
          href={`/app/courses/${module.courseId}/modules/${module.id}/quiz`}
          className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.97]"
        >
          Mulai Kuis
        </Link>
      </div>
    );
  }
}

export default async function ModulePage({
  params,
}: {
  params: { courseId: string; moduleId: string };
}) {
  const { courseId, moduleId } = await params;

  const module = await getModuleDetails(moduleId);
  const courseData = await getCourseDetails(courseId);

  const allModules = [...courseData.modules].sort(
    (a, b) => a.position - b.position
  );

  const currentModuleIndex = allModules.findIndex((m) => m.id === moduleId);
  const nextModule =
    currentModuleIndex !== -1 && currentModuleIndex + 1 < allModules.length
      ? allModules[currentModuleIndex + 1]
      : null;

  const currentModuleProgress = allModules[currentModuleIndex]?.moduleProgress;
  const isCurrentModuleCompleted =
    currentModuleProgress &&
    currentModuleProgress.length > 0 &&
    currentModuleProgress[0].status === "COMPLETED";

  const typeLabel =
    module.type === "LESSON"
      ? "Lesson"
      : module.type === "QUIZ"
      ? "Quiz"
      : "Project";

  const typeBadgeClass =
    module.type === "LESSON"
      ? "border-emerald-100 bg-emerald-50 text-emerald-700"
      : module.type === "QUIZ"
      ? "border-amber-100 bg-amber-50 text-amber-700"
      : "border-sky-100 bg-sky-50 text-sky-700";

  const renderModuleContent = () => {
    // Tentukan komponen berdasarkan tipe modul
    let moduleContent: React.ReactNode;

    switch (module.type) {
      case "LESSON":
        moduleContent = (
          <LessonContent
            module={module}
            isCurrentModuleCompleted={isCurrentModuleCompleted}
          />
        );
        break;
      case "QUIZ":
        moduleContent = (
          <QuizStart
            module={module}
            isCurrentModuleCompleted={isCurrentModuleCompleted}
          />
        );
        break;
      case "PROJECT":
        moduleContent = (
          <ProjectModuleFlow module={module} courseId={courseId} />
        );
        break;
      default:
        moduleContent = (
          <p className="text-sm text-slate-500">Tipe modul tidak dikenali.</p>
        );
        break;
    }

    return (
      <>
        {isCurrentModuleCompleted && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-800 mb-6">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 text-base">✅</span>
              <div>
                <p className="font-medium">Modul ini telah Anda selesaikan.</p>
                <p className="mt-1 text-xs text-emerald-700">
                  Anda bisa melanjutkan ke modul berikutnya atau mengulang
                  materi ini kapan saja.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Konten modul utama */}
        {moduleContent}
      </>
    );
  };

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,1.4fr)]">
      {/* Kolom kiri: konten modul */}
      <div className="space-y-5">
        {/* Back nav */}
        <nav className="text-xs text-slate-500">
          <Link
            href={`/app/courses/${courseId}`}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <span aria-hidden>←</span>
            <span>Kembali ke daftar modul</span>
          </Link>
        </nav>

        {/* Header modul */}
        <header className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Modul
            </p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-900 md:text-xl">
              {module.title}
            </h1>
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium ${typeBadgeClass}`}
          >
            {typeLabel}
          </span>
        </header>

        {/* Konten modul */}
        <article className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          {renderModuleContent()}
        </article>

        {/* Tombol Lanjut */}
        {isCurrentModuleCompleted && nextModule && (
          <div className="pt-1">
            <Link
              href={`/app/courses/${courseId}/modules/${nextModule.id}`}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              Lanjut ke modul berikutnya:{" "}
              <span className="ml-1 font-semibold">{nextModule.title}</span>
              <span className="ml-1" aria-hidden>
                →
              </span>
            </Link>
          </div>
        )}
      </div>

      {/* Kolom kanan: sidebar */}
      <div className="md:pl-1">
        <ModuleSidebar courseId={courseId} currentModuleId={moduleId} />
      </div>
    </div>
  );
}
