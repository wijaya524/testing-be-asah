"use strict";

require("dotenv").config(); // Muat .env di paling atas
const Hapi = require("@hapi/hapi");
const HapiJwt = require("@hapi/jwt");

// Impor plugin kustom kita
const prismaPlugin = require("./plugins/prisma");
const usersPlugin = require("./api/users");
const coursesPlugin = require("./api/courses");
const learningPlugin = require("./api/learning");
const adminPlugin = require("./api/admin");
const adminQuizPlugin = require("./api/admin/quiz");
const quizPlugin = require("./api/quiz");
const projectPlugin = require("./api/project");
const enrollmentPlugin = require("./api/enrollment");
const modulesPlugin = require("./api/modules");
const publicPlugin = require("./api/public");
const adminReviewPlugin = require("./api/admin/review-submission");
const statsPlugin = require("./api/stats");
const activityPlugin = require("./api/activity");
// (Nanti impor plugin courses, learning, dll di sini)

// Fungsi validasi token JWT
const validate = async (artifacts, request, h) => {
  // Fungsi ini dipanggil setiap kali ada request ke rute terproteksi
  // 'artifacts' berisi payload token yang sudah di-decode
  // Kita bisa cek apakah user masih ada di DB, dll.
  // Untuk saat ini, kita anggap token-nya valid jika berhasil decode
  return {
    isValid: true,
    credentials: {
      id: artifacts.decoded.payload.id,
      scope: artifacts.decoded.payload.scope,
    },
  };
};

const init = async () => {
  const server = Hapi.server({
    port: process.env.PORT,
    host: "localhost",
    routes: {
      cors: {
        origin: ["http://localhost:3000"],
        credentials: true,
        additionalHeaders: ["cache-control", "x-requested-with"],
      },
    },
  });

  server.route({
    method: "OPTIONS",
    path: "/{any*}",
    handler: (request, h) => {
      return h
        .response()
        .code(200)
        .header("Access-Control-Allow-Origin", "http://localhost:3000")
        .header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        .header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        .header("Access-Control-Allow-Credentials", "true");
    }
  });


  // 1. Daftarkan plugin @hapi/jwt
  await server.register(HapiJwt);

  // 2. Definisikan strategi autentikasi 'jwt'
  // Pastikan Anda set JWT_SECRET di file .env
  server.auth.strategy("jwt", "jwt", {
    keys: process.env.JWT_SECRET,
    verify: {
      aud: false,
      iss: false,
      sub: false,
      // (Setting verify lainnya)
    },
    validate, // Panggil fungsi validate di atas
  });

  server.ext("onPreAuth", (request, h) => {
    const tokenFromCookie = request.state?.token; // nama cookie: 'token'

    // Kalau cookie ada dan belum ada Authorization header, inject
    if (tokenFromCookie && !request.headers.authorization) {
      request.headers.authorization = `Bearer ${tokenFromCookie}`;
    }

    return h.continue;
  });

  // Set strategi 'jwt' sebagai default untuk semua rute
  // server.auth.default('jwt');
  // (Kita akan set manual per rute agar /login bisa diakses)

  // 3. Daftarkan plugin-plugin kustom kita
  await server.register([
    { plugin: prismaPlugin }, // Sediakan prisma client
    {
      plugin: usersPlugin,
      routes: { prefix: "/api/v1/users" }, // /api/v1/users/register
    },
    {
      plugin: coursesPlugin,
      routes: { prefix: "/api/v1/courses" },
    },
    {
      plugin: learningPlugin,
      routes: { prefix: "/api/v1/learning" },
    },
    {
      plugin: adminPlugin,
      routes: { prefix: "/api/v1/admin" },
    },
    {
      plugin: adminQuizPlugin,
      routes: { prefix: "/api/v1/admin" },
    },
    {
      plugin: quizPlugin,
      routes: { prefix: "/api/v1/quiz" },
    },
    {
      plugin: projectPlugin,
      routes: { prefix: "/api/v1/project" },
    },
    {
      plugin: enrollmentPlugin,
      routes: { prefix: "/api/v1/enroll" },
    },
    {
      plugin: modulesPlugin,
      routes: { prefix: "/api/v1/modules" },
    },
    {
      plugin: publicPlugin,
      routes: { prefix: "/api/v1/public" },
    },
    {
      plugin: adminReviewPlugin,
      routes: { prefix: "/api/v1/admin" },
    },
    {
      plugin: statsPlugin,
      routes: { prefix: "/api/v1/stats" },
    },
    {
      plugin: activityPlugin,
      routes: { prefix: "/api/v1/activity" },
    },
  ]);

  await server.start();
  console.log(`Hapi server running on ${server.info.uri}`);
};

process.on("unhandledRejection", (err) => {
  console.log(err);
  process.exit(1);
});

// Jalankan server
init();
