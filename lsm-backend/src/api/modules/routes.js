"use strict";

const { moduleParamsSchema } = require("./schema");

const routes = (handler) => [
  {
    method: "GET",
    path: "/{moduleId}", // Akan menjadi /api/v1/modules/{id}
    handler: handler.getModuleByIdHandler,
    options: {
      auth: "jwt", // Siswa harus login
      validate: {
        params: moduleParamsSchema, // Validasi {moduleId}
      },
      tags: ["api", "modules", "student"],
      description: "Get full details for a single module (Student)",
    },
  },
];

module.exports = routes;
