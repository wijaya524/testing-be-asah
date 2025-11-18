"use strict";

const routes = require("./routes");
const PublicHandler = require("./handler");

const quizPlugin = {
  name: "app/public/courses",
  register: async (server) => {
    const handler = new PublicHandler(server);
    server.route(routes(handler));
  },
};

module.exports = quizPlugin;
