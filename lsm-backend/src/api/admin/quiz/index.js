"use strict";

const routes = require("./routes");
const AdminQuizHandler = require("./handler");

const adminQuizPlugin = {
  name: "app/admin-quiz",
  register: async (server) => {
    const handler = new AdminQuizHandler(server);
    server.route(routes(handler));
  },
};

module.exports = adminQuizPlugin;
