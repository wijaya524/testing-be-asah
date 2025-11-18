"use strict";

const routes = require("./routes");
const AdminHandler = require("./handler");

const adminPlugin = {
  name: "app/admin",
  register: async (server) => {
    const handler = new AdminHandler(server);
    server.route(routes(handler));
  },
};

module.exports = adminPlugin;
