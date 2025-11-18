"use strict";

const { submissionParamsSchema, reviewPayloadSchema } = require("./schema");

const routes = (handler) => [
  {
    method: "GET",
    path: "/review/pending", // Akan menjadi /api/v1/admin/review/pending
    handler: handler.getPendingSubmissionsHandler,
    options: {
      auth: { strategy: "jwt", scope: ["admin"] }, // KUNCI: Hanya Admin
      tags: ["api", "admin", "review"],
      description: "Get all pending project submissions (Admin only)",
    },
  },
  {
    method: "POST",
    path: "/review/{submissionId}", // /api/v1/admin/review/{id}
    handler: handler.submitReviewHandler,
    options: {
      auth: { strategy: "jwt", scope: ["admin"] }, // KUNCI: Hanya Admin
      validate: {
        params: submissionParamsSchema,
        payload: reviewPayloadSchema,
      },
      tags: ["api", "admin", "review"],
      description: "Submit a review for a project (Admin only)",
    },
  },
  {
    method: "GET",
    path: "/review/{submissionId}", // /api/v1/admin/review/{id}
    handler: handler.getSubmissionDetailsHandler,
    options: {
      auth: { strategy: "jwt", scope: ["admin"] }, // KUNCI: Hanya Admin
      validate: {
        params: submissionParamsSchema,
      },
      tags: ["api", "admin", "review"],
      description: "Get details for a single project submission (Admin only)",
    },
  },
];

module.exports = routes;
