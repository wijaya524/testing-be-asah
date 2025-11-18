"use strict";

class AdminHandler {
  constructor(server) {
    this._prisma = server.prisma; // Ambil dari dekorator server
    this.createCourseHandler = this.createCourseHandler.bind(this);
    this.createModuleHandler = this.createModuleHandler.bind(this);
  }

  /**
   * Handler untuk POST /admin/courses
   * Membuat Course baru.
   */
  async createCourseHandler(request, h) {
    try {
      const { prisma } = request;
      const { title, description, difficulty } = request.payload;

      const newCourse = await prisma.course.create({
        data: {
          title,
          description,
          difficulty,
        },
      });

      return h.response(newCourse).code(201);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }

  /**
   * Handler untuk POST /admin/courses/{courseId}/modules
   * Membuat Module baru yang terhubung ke Course.
   */
  async createModuleHandler(request, h) {
    try {
      const { prisma } = request;
      const { courseId } = request.params; // Ambil ID dari URL
      const { title, type, content, position } = request.payload;

      // 1. Verifikasi apakah Course-nya ada
      const course = await prisma.course.findUnique({
        where: { id: courseId },
      });

      if (!course) {
        return h.response({ message: "Course not found" }).code(404);
      }

      // 2. Buat Modul
      const newModule = await prisma.module.create({
        data: {
          title,
          type,
          content,
          position,
          courseId: courseId, // Link ke course
        },
      });

      return h.response(newModule).code(201);
    } catch (err) {
      console.error(err);
      // Error jika 'position' duplikat untuk courseId yang sama
      if (err.code === "P2002") {
        return h
          .response({ message: "Position already exists for this course" })
          .code(409);
      }
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = AdminHandler;
