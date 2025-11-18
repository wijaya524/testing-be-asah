"use strict";

class CoursesHandler {
  constructor(server) {
    // Gunakan dekorator 'request.prisma'
    // Tapi kita juga bisa ambil dari 'server.prisma'
    this._prisma = server.prisma;

    // Binding 'this'
    this.getAllCoursesHandler = this.getAllCoursesHandler.bind(this);
    this.getCourseByIdHandler = this.getCourseByIdHandler.bind(this);
  }

  // Handler untuk GET /courses (Daftar semua course)
  async getAllCoursesHandler(request, h) {
    try {
      // Ambil dari request.prisma (hasil dekorasi di prismaPlugin)
      const { prisma } = request;

      const courses = await prisma.course.findMany({
        // 'select' adalah best practice agar tidak mengirim data
        // yang tidak perlu (seperti createdAt/updatedAt jika tidak dipakai)
        select: {
          id: true,
          title: true,
          description: true,
          difficulty: true,
        },
      });

      return h
        .response({
          message: "Berhasil mengambil kelas!",
          courses,
        })
        .code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }

  // Handler untuk GET /courses/{courseId} (Detail course + modulnya)
  async getCourseByIdHandler(request, h) {
    try {
      const { prisma } = request;
      const { courseId } = request.params; // Diambil dari URL
      const userId = request.auth.credentials.id;

      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: {
          // Sertakan semua modul yang terkait dengan course ini
          modules: {
            // Urutkan berdasarkan 'position' (Modul 1, 2, 3...)
            orderBy: {
              position: "asc",
            },
            include: {
              moduleProgress: {
                where: { userId: userId }, // KUNCI!
              },
            },
          },
        },
      });

      if (!course) {
        return h.response({ message: "Course not found" }).code(404);
      }

      return h
        .response({
          message: "Berhasil mengambil detail dari kelas!",
          courseDetail: course,
        })
        .code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = CoursesHandler;
