"use strict";

const routes = require("./routes");
const ProjectHandler = require("./handler");

const projectPlugin = {
  name: "app/project-student", // Nama unik
  register: async (server) => {
    const handler = new ProjectHandler(server);
    server.route(routes(handler));
  },
};

module.exports = projectPlugin;
