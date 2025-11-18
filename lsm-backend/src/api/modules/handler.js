"use strict";

class ModulesHandler {
  constructor(server) {
    this._prisma = server.prisma;
    this.getModuleByIdHandler = this.getModuleByIdHandler.bind(this);
  }

  /**
   * Handler untuk GET /modules/{moduleId}
   * Mengambil detail lengkap satu modul.
   */
  async getModuleByIdHandler(request, h) {
    try {
      const { prisma } = request;
      const { moduleId } = request.params;
      const userId = request.auth.credentials.id; // Ambil ID siswa dari token

      // 1. Ambil detail modul DAN courseId-nya
      const module = await prisma.module.findUnique({
        where: { id: moduleId },
        select: {
          id: true,
          title: true,
          type: true,
          content: true,
          courseId: true, // Kita butuh ini untuk validasi
        },
      });

      if (!module) {
        return h.response({ message: "Module not found" }).code(404);
      }

      // 2. Verifikasi Keamanan: Cek apakah siswa terdaftar (enrolled)
      const enrollment = await prisma.enrollment.findFirst({
        where: {
          userId: userId,
          courseId: module.courseId, // Cek ke course yang benar
        },
      });

      if (!enrollment) {
        return h
          .response({
            message: "You are not enrolled in this course",
          })
          .code(403); // 403 Forbidden
      }

      // 3. Jika terdaftar, kirim data modul
      return h
        .response({
          message: "Berhasil mengambil module yang ada!",
          module,
        })
        .code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = ModulesHandler;
