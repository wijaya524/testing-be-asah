import Link from "next/link";
import LogoutButton from "@/app/components/LogoutButton";

// Layout ini akan membungkus SEMUA halaman di /admin/*
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar Admin */}
      <aside className="flex w-60 flex-col border-r border-slate-800 bg-slate-950 px-4 py-5 text-slate-100">
        {/* Brand / Title */}
        <div className="mb-6 px-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            LMS
          </p>
          <h2 className="mt-1 text-sm font-semibold tracking-tight text-slate-50">
            Admin Panel
          </h2>
        </div>

        {/* Nav utama */}
        <nav className="flex-1 space-y-1 text-sm">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-[11px]">
              📊
            </span>
            <span>Dashboard</span>
          </Link>

          <Link
            href="/admin/courses"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-[11px]">
              📚
            </span>
            <span>Kelola Kelas</span>
          </Link>

          <Link
            href="/admin/review"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-[11px]">
              📇
            </span>
            <span>Review Proyek</span>
          </Link>
        </nav>

        {/* Link ke sisi siswa */}
        <div className="mt-4 border-t border-slate-800 pt-4 text-xs">
          <Link
            href="/app/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-[11px]">
              👨‍🎓
            </span>
            <span>Ke App Siswa</span>
          </Link>

          <div className="mt-3">
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* Konten Halaman */}
      <main className="flex-1 px-6 py-6">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
