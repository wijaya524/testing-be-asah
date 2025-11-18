"use strict";

const { checkAndCompleteCourse } = require("../../lib/progress");

class ProjectHandler {
  constructor(server) {
    this._prisma = server.prisma;
    this.submitProjectHandler = this.submitProjectHandler.bind(this);
    this.getMySubmissionsHandler = this.getMySubmissionsHandler.bind(this);
    this.getMyLatestSubmissionForModuleHandler =
      this.getMyLatestSubmissionForModuleHandler.bind(this);
  }

  /**
   * Handler untuk POST /project/modules/{moduleId}/submit
   * Menerima submission proyek dari siswa.
   */
  async submitProjectHandler(request, h) {
    try {
      const { prisma } = request;
      const { moduleId } = request.params;
      const userId = request.auth.credentials.id; // Ambil ID siswa dari token
      const { appLink, comment, duration } = request.payload;

      // 1. Verifikasi bahwa modul ada dan tipenya 'PROJECT'
      const module = await prisma.module.findFirst({
        where: {
          id: moduleId,
          type: "PROJECT",
        },
      });

      if (!module) {
        return h.response({ message: "Project module not found" }).code(404);
      }

      const durationInSeconds = Math.round(duration * 3600);

      // 2. (Opsional) Cek apakah user sudah pernah submit?
      // Skema kita mengizinkan multiple submission (untuk perbaikan),
      // jadi kita tidak perlu mengecek. Kita langsung 'create'.

      // 3. Simpan submission & update progres dalam satu transaksi
      const [newSubmission] = await prisma.$transaction([
        prisma.projectSubmission.create({
          data: {
            appLink: appLink,
            comment: comment,
            status: "SUBMITTED", // Status awal
            userId: userId,
            moduleId: moduleId,
          },
        }),

        prisma.moduleProgress.upsert({
          where: {
            userId_moduleId: {
              userId: userId,
              moduleId: moduleId,
            },
          },
          create: {
            userId: userId,
            moduleId: moduleId,
            status: "IN_PROGRESS",
          },
          update: {},
          include: { module: { select: { courseId: true } } },
        }),

        // C. Catat di LearningActivity
        prisma.learningActivity.create({
          data: {
            userId: userId,
            moduleId: moduleId,
            type: "PROJECT_SUBMITTED",
            durationInSeconds: durationInSeconds,
          },
        }),
      ]);

      return h
        .response({
          message: "Project submitted successfully",
          submission: newSubmission,
        })
        .code(201); // 201 Created
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }

  async getMySubmissionsHandler(request, h) {
    try {
      const { prisma } = request;
      const userId = request.auth.credentials.id; // Ambil ID siswa

      const submissions = await prisma.projectSubmission.findMany({
        where: {
          userId: userId, // Hanya milik siswa ini
        },
        include: {
          module: {
            // Sertakan data modul
            select: { title: true },
          },
        },
        orderBy: {
          submittedAt: "desc", // Tampilkan yang terbaru dulu
        },
      });

      return h.response(submissions).code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }

  async getMyLatestSubmissionForModuleHandler(request, h) {
    try {
      const { prisma } = request;
      const { moduleId } = request.params;
      const userId = request.auth.credentials.id;

      // Ambil HANYA submission terakhir untuk modul ini
      const latestSubmission = await prisma.projectSubmission.findFirst({
        where: {
          userId: userId,
          moduleId: moduleId,
        },
        orderBy: {
          submittedAt: "desc", // Ambil yang terbaru
        },
      });

      if (!latestSubmission) {
        return h.response({ status: "NOT_SUBMITTED" }).code(404);
      }

      return h.response(latestSubmission).code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = ProjectHandler;
