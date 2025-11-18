"use strict";

class EnrollmentHandler {
  constructor(server) {
    this._prisma = server.prisma;
    this.enrollCourseHandler = this.enrollCourseHandler.bind(this);
    this.getMyEnrollmentsHandler = this.getMyEnrollmentsHandler.bind(this);
  }

  /**
   * Handler untuk POST /enroll/{courseId}
   * Mendaftarkan siswa ke sebuah course.
   */
  async enrollCourseHandler(request, h) {
    try {
      const { prisma } = request;
      const { courseId } = request.params;
      const userId = request.auth.credentials.id; // Ambil ID siswa dari token

      // 1. Cek apakah course-nya ada
      const course = await prisma.course.findUnique({
        where: { id: courseId },
      });
      if (!course) {
        return h.response({ message: "Course not found" }).code(404);
      }

      // 2. Cek apakah user sudah ter-enroll (mencegah duplikat)
      const existingEnrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            // Berdasarkan @@unique di skema
            userId: userId,
            courseId: courseId,
          },
        },
      });

      if (existingEnrollment) {
        return h
          .response({
            message: "Already enrolled in this course",
            enrollment: existingEnrollment,
          })
          .code(409); // 409 Conflict
      }

      // 3. Buat record enrollment baru
      const newEnrollment = await prisma.enrollment.create({
        data: {
          userId: userId,
          courseId: courseId,
          status: "IN_PROGRESS", // Status awal
        },
      });

      return h.response(newEnrollment).code(201); // 201 Created
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }

  /**
   * Handler untuk GET /enroll/my-courses
   * Mengambil daftar course yang diikuti siswa.
   */
  async getMyEnrollmentsHandler(request, h) {
    try {
      const { prisma } = request;
      const userId = request.auth.credentials.id;

      const enrollments = await prisma.enrollment.findMany({
        where: {
          userId: userId,
        },
        // Sertakan data course-nya (Judul, deskripsi, dll)
        include: {
          course: {
            select: {
              id: true,
              title: true,
              description: true,
              difficulty: true,
            },
          },
        },
      });

      return h.response(enrollments).code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = EnrollmentHandler;
