"use strict";

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
  log: ["query", "info", "warn", "error"],
});

const prismaPlugin = {
  name: "prisma", // Nama plugin
  register: async (server) => {
    // Buat server.app.prisma & request.server.prisma
    // agar bisa diakses dari semua handler
    server.decorate("server", "prisma", prisma);
    server.decorate("request", "prisma", prisma);

    // Pastikan koneksi ditutup saat server stop
    server.events.on("stop", async () => {
      await prisma.$disconnect();
    });
  },
};

module.exports = prismaPlugin;
