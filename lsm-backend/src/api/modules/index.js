"use strict";

const routes = require("./routes");
const ModulesHandler = require("./handler");

const modulesPlugin = {
  name: "app/modules", // Nama unik
  register: async (server) => {
    const handler = new ModulesHandler(server);
    server.route(routes(handler));
  },
};

module.exports = modulesPlugin;
