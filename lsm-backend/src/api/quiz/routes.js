"use strict";

const { moduleParamsSchema, submitQuizPayloadSchema } = require("./schema");

const routes = (handler) => [
  {
    method: "GET",
    path: "/modules/{moduleId}", // Akan menjadi /api/v1/quiz/modules/{id}
    handler: handler.getQuizQuestionsHandler,
    options: {
      auth: "jwt", // Siswa harus login untuk melihat kuis
      validate: {
        params: moduleParamsSchema, // Validasi {moduleId}
      },
      tags: ["api", "quiz", "student"],
      description: "Get all questions for a quiz module (Student)",
    },
  },
  {
    method: "POST",
    path: "/modules/{moduleId}/submit", // /api/v1/quiz/modules/{id}/submit
    handler: handler.submitQuizHandler,
    options: {
      auth: "jwt", // Siswa harus login
      validate: {
        params: moduleParamsSchema, // Validasi {moduleId}
        payload: submitQuizPayloadSchema, // Validasi body jawaban
      },
      tags: ["api", "quiz", "student"],
      description: "Submit answers for a quiz module (Student)",
    },
  },
];

module.exports = routes;
