"use strict";

const {
  courseParamsSchema,
  createCoursePayloadSchema,
  createModulePayloadSchema,
} = require("./schema");

const routes = (handler) => [
  {
    method: "POST",
    path: "/courses", // Akan menjadi /api/v1/admin/courses
    handler: handler.createCourseHandler,
    options: {
      auth: {
        strategy: "jwt",
        scope: ["admin"], // KUNCI! Hanya user 'admin' yang bisa
      },
      validate: {
        payload: createCoursePayloadSchema,
      },
      tags: ["api", "admin"],
      description: "Create a new course (Admin only)",
    },
  },
  {
    method: "POST",
    path: "/courses/{courseId}/modules", // /api/v1/admin/courses/{id}/modules
    handler: handler.createModuleHandler,
    options: {
      auth: {
        strategy: "jwt",
        scope: ["admin"], // KUNCI! Hanya user 'admin' yang bisa
      },
      validate: {
        params: courseParamsSchema,
        payload: createModulePayloadSchema,
      },
      tags: ["api", "admin"],
      description: "Create a new module for a course (Admin only)",
    },
  },
];

module.exports = routes;
