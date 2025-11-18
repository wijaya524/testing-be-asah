"use strict";
class PublicHandler {
  constructor(server) {
    this._prisma = server.prisma;
    this.getPublicCourseDetails = this.getPublicCourseDetails.bind(this);
  }

  async getPublicCourseDetails(request, h) {
    try {
      const { prisma } = request;
      const { courseId } = request.params;

      const course = await prisma.course.findUnique({
        where: { id: courseId },
        // Kita sertakan hanya data yang aman/publik
        select: {
          id: true,
          title: true,
          description: true,
          difficulty: true,
          modules: {
            // Tampilkan kurikulum
            orderBy: { position: "asc" },
            select: {
              title: true, // HANYA judul & urutan
              position: true,
            },
          },
        },
      });

      if (!course) {
        return h.response({ message: "Course not found" }).code(404);
      }
      return h.response(course).code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}
module.exports = PublicHandler;
