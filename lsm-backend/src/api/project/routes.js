"use strict";

const { moduleParamsSchema, submitProjectPayloadSchema } = require("./schema");

const routes = (handler) => [
  {
    method: "POST",
    path: "/modules/{moduleId}/submit", // /api/v1/project/modules/{id}/submit
    handler: handler.submitProjectHandler,
    options: {
      auth: "jwt", // Siswa harus login
      validate: {
        params: moduleParamsSchema, // Validasi {moduleId}
        payload: submitProjectPayloadSchema, // Validasi body
      },
      tags: ["api", "project", "student"],
      description: "Submit a project for a module (Student)",
    },
  },
  {
    method: "GET",
    path: "/my-submissions",
    handler: handler.getMySubmissionsHandler,
    options: {
      auth: "jwt",
      tags: ["api", "project", "student"],
      description: "Get all project submissions for the logged-in user",
    },
  },
  {
    method: "GET",
    path: "/modules/{moduleId}/my-latest-submission",
    handler: handler.getMyLatestSubmissionForModuleHandler,
    options: {
      auth: "jwt",
      validate: { params: moduleParamsSchema },
      tags: ["api", "project", "student"],
      description: "Get latest submission status for a single module",
    },
  },
];

module.exports = routes;
