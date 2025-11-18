"use strict";

const routes = require("./routes");
const StatsHandler = require("./handler");

const statsPlugin = {
  name: "app/stats",
  register: async (server) => {
    const handler = new StatsHandler(server);
    server.route(routes(handler));
  },
};

module.exports = statsPlugin;
