import Link from "next/link";

// Map kesulitan menjadi teks
interface Course {
  id: string;
  title: string;
  description: string;
  difficulty: number;
}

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

async function getAllCourses() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/courses`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Gagal mengambil daftar kelas");
    }

    const data = await res.json();
    return data.courses as Course[];
  } catch (err) {
    console.error(err);
    return [];
  }
}

export default async function BrowsePage() {
  const allCourses = await getAllCourses();

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Semua Kelas
        </h1>
        <p className="text-sm text-slate-500 max-w-2xl">
          Temukan kelas yang sesuai dengan kebutuhan dan level kamu. Klik salah
          satu kelas untuk melihat detail dan mulai belajar.
        </p>
      </header>

      {/* Jika tidak ada kelas */}
      {allCourses.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm">
          Saat ini belum ada kelas yang tersedia. Silakan cek kembali beberapa
          saat lagi.
        </div>
      )}

      {/* Grid daftar kelas */}
      {allCourses.length > 0 && (
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {allCourses.map((course) => {
            const difficultyLabel = getDifficultyLabel(course.difficulty);
            const difficultyColor = getDifficultyBadgeColor(course.difficulty);

            const shortDesc =
              course.description.length > 140
                ? `${course.description.substring(0, 140)}...`
                : course.description;

            return (
              <Link
                key={course.id}
                href={`/course/${course.id}`} // pastikan route ini sesuai dengan struktur routing kamu
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 group-hover:text-slate-950">
                    {course.title}
                  </h2>

                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${difficultyColor}`}
                  >
                    {difficultyLabel}
                  </span>
                </div>

                <p className="mt-2 line-clamp-3 text-xs text-slate-500">
                  {shortDesc}
                </p>

                <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Level: {course.difficulty}/5</span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-500 group-hover:text-slate-900">
                    Lihat detail
                    <span aria-hidden>↗</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </div>
  );
}
