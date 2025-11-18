import Link from "next/link";
import LogoutButton from "../components/LogoutButton";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:py-4">
          {/* Brand + Main Nav */}
          <div className="flex items-center gap-8">
            {/* Brand / Logo text */}
            <Link
              href="/app/dashboard"
              className="text-base font-semibold tracking-tight text-slate-900"
            >
              LearnLMS
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden items-center gap-4 text-sm font-medium text-slate-600 md:flex">
              <Link
                href="/app/dashboard"
                className="rounded-md px-3 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Dashboard
              </Link>
              <Link
                href="/browse"
                className="rounded-md px-3 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Cari Kelas
              </Link>
              <Link
                href="/app/my-courses"
                className="rounded-md px-3 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Kelas Saya
              </Link>
              <Link
                href="/app/my-submissions"
                className="rounded-md px-3 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Submissions Saya
              </Link>
            </nav>
          </div>

          {/* Right section (logout, avatar, dll kalau nanti mau) */}
          <div className="flex items-center gap-3">
            <LogoutButton />
          </div>
        </div>

        {/* Mobile Nav */}
        <nav className="border-t border-slate-100 px-4 py-2 text-sm text-slate-600 md:hidden">
          <div className="flex items-center gap-3">
            <Link
              href="/app/dashboard"
              className="flex-1 rounded-md px-3 py-2 text-center transition hover:bg-slate-100 hover:text-slate-900"
            >
              Dashboard
            </Link>
            <Link
              href="/browse"
              className="flex-1 rounded-md px-3 py-2 text-center transition hover:bg-slate-100 hover:text-slate-900"
            >
              Cari Kelas
            </Link>
            <Link
              href="/app/my-courses"
              className="flex-1 rounded-md px-3 py-2 text-center transition hover:bg-slate-100 hover:text-slate-900"
            >
              Kelas Saya
            </Link>
            <Link
              href="/app/my-submissions"
              className="flex-1 rounded-md px-3 py-2 text-center transition hover:bg-slate-100 hover:text-slate-900"
            >
              Submissions Saya
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 md:py-8">{children}</main>
    </div>
  );
};

export default Layout;
