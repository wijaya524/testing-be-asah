"use strict";

const routes = require("./routes");
const LearningHandler = require("./handler");

const learningPlugin = {
  name: "app/learning",
  register: async (server) => {
    const handler = new LearningHandler(server);
    server.route(routes(handler));
  },
};

module.exports = learningPlugin;
