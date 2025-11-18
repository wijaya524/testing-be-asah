"use strict";

const { moduleParamsSchema, createQuestionPayloadSchema } = require("./schema");

const routes = (handler) => [
  {
    method: "POST",
    // Kita "menempel" ke endpoint modul
    path: "/modules/{moduleId}/questions",
    handler: handler.createQuestionHandler,
    options: {
      auth: {
        strategy: "jwt",
        scope: ["admin"], // KUNCI! Hanya admin
      },
      validate: {
        params: moduleParamsSchema, // Validasi {moduleId}
        payload: createQuestionPayloadSchema, // Validasi body
      },
      tags: ["api", "admin", "quiz"],
      description: "Create a new question for a quiz module (Admin only)",
    },
  },
  {
    method: "GET",
    path: "/modules/{moduleId}/questions",
    handler: handler.getQuizQuestionsHandler,
    options: {
      auth: { strategy: "jwt", scope: ["admin"] }, // Proteksi Admin
      validate: {
        params: moduleParamsSchema, // Validasi {moduleId}
      },
      tags: ["api", "admin", "quiz"],
      description: "Get all questions for a quiz module (Admin only)",
    },
  },
];

module.exports = routes;
