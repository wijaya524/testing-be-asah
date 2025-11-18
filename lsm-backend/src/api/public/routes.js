"use strict";
// Asumsikan Anda punya 'courseParamsSchema' di 'schema.js'
const { courseParamsSchema } = require("./schema");

const routes = (handler) => [
  {
    method: "GET",
    path: "/courses/{courseId}", // /api/v1/public/courses/{id}
    handler: handler.getPublicCourseDetails,
    options: {
      auth: false, // KUNCI: Ini adalah rute publik
      validate: {
        params: courseParamsSchema,
      },
      tags: ["api", "public", "courses"],
      description: "Get public details for a single course",
    },
  },
];
module.exports = routes;
