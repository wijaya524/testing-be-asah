import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose"; // <-- Impor library 'jose'

const AUTH_COOKIE_NAME = "token";
const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Fungsi helper untuk memverifikasi JWT di Edge
 */
async function verifyToken(token: string) {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET tidak diatur di environment");
  }
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    // 'jwtVerify' akan mendekripsi DAN memvalidasi token
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch (err) {
    // Token tidak valid, kedaluwarsa, atau rahasia salah
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const { pathname } = request.nextUrl;

  const isAuthRoute = pathname.startsWith("/auth/login");
  const isAppRoute = pathname.startsWith("/app");
  const isAdminRoute = pathname.startsWith("/admin");
  const isPublicCourseRoute = pathname.startsWith("/course"); // Halaman detail publik

  // 1. Coba verifikasi token jika ada
  let payload = null;
  if (token) {
    payload = await verifyToken(token);
  }

  // --- Logika Inti Keamanan ---

  // 2. Jika user sudah login (payload valid)
  if (payload) {
    const scope = payload.scope as string[]; // Ambil scope [ 'admin' ] atau [ 'student' ]

    // 2a. Jika user login tapi ke halaman login -> redirect
    if (isAuthRoute) {
      return NextResponse.redirect(new URL("/app/dashboard", request.url));
    }

    // 2b. Jika user adalah STUDENT tapi mencoba ke /admin
    if (isAdminRoute && !scope.includes("admin")) {
      // KIRIM MEREKA PERGI! Redirect ke dashboard siswa
      return NextResponse.redirect(new URL("/app/dashboard", request.url));
    }

    // 2c. (Opsional) Jika user adalah ADMIN tapi mencoba ke /app
    // Sebaiknya biarkan saja, admin mungkin perlu melihat UI siswa

    return NextResponse.next(); // Izinkan akses ke /app atau /admin (jika role-nya admin)
  }

  // 3. Jika user TIDAK login (payload null)

  // 3a. Jika tidak login & mencoba ke rute terproteksi
  if (isAppRoute || isAdminRoute) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // 4. Izinkan semua kasus lain (halaman login, halaman publik /course/[id])
  return NextResponse.next();
}

// Perbarui matcher-nya
export const config = {
  matcher: [
    "/app/:path*", // Proteksi semua di bawah /app
    "/admin/:path*", // Proteksi semua di bawah /admin
    "/auth/login",
    "/course/:path*", // Jalankan juga di rute publik (untuk logika redirect jika sudah login)
  ],
};
