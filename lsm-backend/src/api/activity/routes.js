"use strict";

const routes = (handler) => [
  {
    method: "GET",
    path: "/recent",
    handler: handler.getRecentActivityHandler,
    options: {
      auth: "jwt",
      tags: ["api", "activity", "student"],
      description:
        'Get the next logical module for the "Continue Learning" feature',
    },
  },
];

module.exports = routes;
