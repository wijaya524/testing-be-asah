"use strict";

class ActivityHandler {
  constructor(server) {
    this._prisma = server.prisma;
    this.getRecentActivityHandler = this.getRecentActivityHandler.bind(this);
  }

  async getRecentActivityHandler(request, h) {
    try {
      const { prisma } = request;
      const userId = request.auth.credentials.id;

      const inProgressModule = await prisma.moduleProgress.findFirst({
        where: {
          userId: userId,
          status: "IN_PROGRESS",
        },
        orderBy: {
          updatedAt: "desc",
        },
        include: {
          module: true,
        },
      });

      if (inProgressModule) {
        return h.response(inProgressModule.module).code(200);
      }

      const lastEnrollment = await prisma.enrollment.findFirst({
        where: {
          userId: userId,
          status: "IN_PROGRESS", // Cari course yang masih aktif
        },
        orderBy: { enrolledAt: "desc" }, // Ambil yang terbaru
      });

      if (!lastEnrollment) {
        // Siswa tidak punya course aktif
        return h.response(null).code(200); // Kembalikan null
      }

      //Di course tersebut, cari modul 'NOT_STARTED' pertama
      const nextModule = await prisma.module.findFirst({
        where: {
          courseId: lastEnrollment.courseId,
          // Cari modul yang TIDAK ADA ('none') record-nya
          // di ModuleProgress untuk siswa ini.
          moduleProgress: {
            none: {
              userId: userId,
            },
          },
        },
        orderBy: {
          position: "asc", // Ambil yang posisinya paling awal
        },
      });

      if (nextModule) {
        // kembalikan hasilnya jika ketemu
        return h.response(nextModule).code(200);
      }

      // Jika tidak ada (mungkin semua course selesai)
      return h.response(null).code(200); // Kembalikan null
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = ActivityHandler;
