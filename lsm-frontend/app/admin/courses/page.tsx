import Link from "next/link";

// Definisikan Tipe Data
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
  return map[level] ?? "Tidak diketahui";
}

/**
 * Fungsi Data Fetching (Berjalan di Server)
 * Mengambil SEMUA kelas dari Hapi API (endpoint publik)
 */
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
  } catch (err: any) {
    console.error(err);
    return [];
  }
}

/**
 * Halaman Utama Kelola Kelas (Server Component)
 */
export default async function ManageCoursesPage() {
  const allCourses = await getAllCourses();

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Admin · Kelas
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
            Kelola Kelas
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Pilih kelas untuk mengelola modul, konten, dan struktur
            pembelajaran.
          </p>
        </div>

        <Link
          href="/admin/courses/create"
          className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
        >
          + Buat Kelas Baru
        </Link>
      </header>

      {/* Deskripsi singkat */}
      <p className="text-xs text-slate-500">
        Di bawah ini adalah daftar seluruh kelas yang tersedia di platform. Anda
        dapat mengedit detail kelas dan mengatur modul dari masing-masing kelas.
      </p>

      {/* Empty state */}
      {allCourses.length === 0 ? (
        <div className="mt-2 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm">
          Saat ini belum ada kelas yang terdaftar.
          <div className="mt-4">
            <Link
              href="/admin/courses/create"
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              Buat kelas pertama
            </Link>
          </div>
        </div>
      ) : (
        <section className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Judul
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Kesulitan
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {allCourses.map((course, index) => {
                const difficultyLabel = getDifficultyLabel(course.difficulty);
                const isOdd = index % 2 === 1;

                return (
                  <tr
                    key={course.id}
                    className={isOdd ? "bg-slate-50/40" : "bg-white"}
                  >
                    <td className="px-4 py-3 align-top">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-900">
                          {course.title}
                        </p>
                        <p className="text-xs text-slate-500 line-clamp-2">
                          {course.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                        {difficultyLabel} ({course.difficulty}/5)
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <Link
                        href={`/admin/courses/${course.id}`}
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
                      >
                        Kelola modul
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
