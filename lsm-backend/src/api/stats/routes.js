"use strict";

// 'schema.js' kita kosong, jadi kita tidak mengimpor apa-apa

const routes = (handler) => [
  {
    method: "GET",
    path: "/me", // Akan menjadi /api/v1/stats/me
    handler: handler.getMyStatsHandler,
    options: {
      auth: "jwt", // KUNCI: Siswa harus login
      tags: ["api", "stats", "student"],
      description: "Get aggregate stats for the logged-in user dashboard",
    },
  },
];

module.exports = routes;
