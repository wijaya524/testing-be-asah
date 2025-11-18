"use strict";

const { courseParamsSchema } = require("./schema");

// Fungsi yang menerima instance handler
const routes = (handler) => [
  {
    method: "GET",
    path: "/", // Akan menjadi /api/v1/courses/
    handler: handler.getAllCoursesHandler,
    options: {
      auth: false, // KUNCI: Rute ini terproteksi. Harus login.
      tags: ["api", "courses"],
      description: "Get all available courses",
    },
  },
  {
    method: "GET",
    path: "/{courseId}", // Akan menjadi /api/v1/courses/{id}
    handler: handler.getCourseByIdHandler,
    options: {
      auth: "jwt", // Terproteksi
      validate: {
        params: courseParamsSchema, // Validasi ID di URL
      },
      tags: ["api", "courses"],
      description: "Get a single course by ID with its modules",
    },
  },
];

module.exports = routes;
