// src/api/users/handler.js
const bcrypt = require("bcrypt");
const Hapi = require("@hapi/hapi");
const Jwt = require("@hapi/jwt");

// Handler untuk registrasi user
const registerHandler = async (request, h) => {
  try {
    const { prisma } = request.server;
    const { name, email, phone, display_name, user_role } = request.payload;

    // Cek apakah email sudah ada
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      return h.response({ message: "Email already in use" }).code(409);
    }

    // Default role kalau tidak dikirim
    const role = user_role || "STUDENT";

    // Simpan user baru
    await prisma.user.create({
      data: {
        name,
        display_name,
        email,
        phone,
        user_role: role,
      },
    });

    return h.response({ message: "User registered successfully" }).code(201);
  } catch (err) {
    console.error(err);
    return h.response({ message: "Internal Server Error" }).code(500);
  }
};;

// Handler untuk login user
const loginHandler = async (request, h) => {
  try {
    const { prisma } = request.server;
    const { email } = request.payload;

    // Cek apakah email ada
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return h.response({ message: "Invalid email" }).code(401);
    }

    // Buat token (TANPA PASSWORD)
    const token = Jwt.token.generate(
      {
        id: user.id,
        role: user.user_role,
        email: user.email,
        name: user.name || user.display_name,
      },
      {
        key: process.env.JWT_SECRET,
        algorithm: "HS256",
      },
      {
        ttlSec: 60 * 60 * 24, // 1 hari
      }
    );

    // Kirim token ke cookie
    return h
      .response({
        message: "Login successful",
        token,
      })
      .code(200)
      .state("token", token, {
        isHttpOnly: true,
        isSecure: process.env.NODE_ENV === "production",
        path: "/",
        ttl: 1000 * 60 * 60 * 24,
        isSameSite: "Lax",
      });
  } catch (err) {
    console.error(err);
    return h.response({ message: "Internal Server Error" }).code(500);
  }
};

module.exports = {
  registerHandler,
  loginHandler,
};
