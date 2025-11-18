import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// Nama cookie (HARUS SAMA dengan di Hapi & Middleware)
const AUTH_COOKIE_NAME = "token";

export async function POST() {
  try {
    (await cookies()).set(AUTH_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(0), // Set kedaluwarsa ke masa lalu
    });

    return NextResponse.json({ message: "Logout successful" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Error logging out" }, { status: 500 });
  }
}
