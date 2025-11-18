"use strict";

const { postActivityPayloadSchema } = require("./schema");

const routes = (handler) => [
  {
    method: "POST",
    path: "/activity", // Akan menjadi /api/v1/learning/activity
    handler: handler.postActivityHandler,
    options: {
      auth: "jwt", // KUNCI: User harus login untuk mencatat progres
      validate: {
        payload: postActivityPayloadSchema, // Validasi data masuk
      },
      tags: ["api", "learning"],
      description: "Log a learning activity event",
    },
  },
];

module.exports = routes;
