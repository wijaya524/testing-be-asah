"use strict";

const { courseParamsSchema } = require("./schema");

const routes = (handler) => [
  {
    method: "POST",
    path: "/{courseId}", // Akan menjadi /api/v1/enroll/{id}
    handler: handler.enrollCourseHandler,
    options: {
      auth: "jwt", // Siswa harus login
      validate: {
        params: courseParamsSchema, // Validasi {courseId}
      },
      tags: ["api", "enrollment", "student"],
      description: "Enroll in a specific course (Student)",
    },
  },
  {
    method: "GET",
    path: "/my-courses", // Akan menjadi /api/v1/enroll/my-courses
    handler: handler.getMyEnrollmentsHandler,
    options: {
      auth: "jwt", // Siswa harus login
      tags: ["api", "enrollment", "student"],
      description: "Get all courses the user is enrolled in (Student)",
    },
  },
];

module.exports = routes;
