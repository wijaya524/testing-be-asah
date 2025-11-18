"use strict";

const { checkAndCompleteCourse } = require("../../lib/progress");

class LearningHandler {
  constructor(server) {
    this._prisma = server.prisma; // Ambil dari dekorator server
    this.postActivityHandler = this.postActivityHandler.bind(this);
  }

  /**
   * Handler untuk mencatat aktivitas belajar
   * (POST /api/v1/learning/activity)
   */
  async postActivityHandler(request, h) {
    try {
      // Ambil prisma dari request (sudah didekorasi)
      const { prisma } = request;

      // Ambil ID user yang sedang login dari token
      const userId = request.auth.credentials.id;

      // Ambil data payload (sudah divalidasi oleh Joi)
      const { moduleId, type, durationInSeconds } = request.payload;

      // 1. Verifikasi apakah modul-nya ada (keamanan tambahan)
      const moduleExists = await prisma.module.findFirst({
        where: {
          id: moduleId,
          // Pastikan modul ini ada di course yg user ter-enroll (opsional)
        },
      });

      if (!moduleExists) {
        return h.response({ message: "Module not found" }).code(404);
      }

      // 2. Simpan log aktivitas ke database
      await prisma.learningActivity.create({
        data: {
          userId: userId, // Dari token
          moduleId: moduleId, // Dari payload
          type: type, // Dari payload
          durationInSeconds: durationInSeconds, // Dari payload (bisa null)
        },
      });

      if (type === "MODULE_VIEWED") {
        // User baru saja 'melihat' modul.
        // Cek dulu
        const existingProgress = await prisma.moduleProgress.findUnique({
          where: { userId_moduleId: { userId, moduleId } },
        });
        // Jika tidak ada progres, buat baru sebagai IN_PROGRESS
        if (!existingProgress) {
          await prisma.moduleProgress.create({
            data: {
              userId: userId,
              moduleId: moduleId,
              status: "IN_PROGRESS",
            },
          });
        }
        // Jika sudah ada (IN_PROGRESS atau COMPLETED), biarkan.
      } else if (type === "MODULE_COMPLETED") {
        const progress = await prisma.moduleProgress.upsert({
          where: {
            // Cari progres unik berdasarkan user dan modul
            userId_moduleId: {
              userId: userId,
              moduleId: moduleId,
            },
          },
          update: {
            // Jika sudah ada, update statusnya
            status: "COMPLETED",
            completedAt: new Date(),
          },
          create: {
            // Jika belum ada, buat record baru
            userId: userId,
            moduleId: moduleId,
            status: "COMPLETED",
            completedAt: new Date(),
          },
          include: { module: { select: { courseId: true } } },
        });

        // PANGGIL HELPER (di luar transaksi)
        await checkAndCompleteCourse(userId, progress.module.courseId, prisma);
      }

      return h.response({ message: "Activity logged successfully" }).code(201);
    } catch (err) {
      console.error(err);
      // Cek jika ada error relasi (misal moduleId tidak ada)
      if (err.code === "P2003") {
        // Foreign key constraint failed
        return h.response({ message: "Invalid moduleId" }).code(400);
      }
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = LearningHandler;
