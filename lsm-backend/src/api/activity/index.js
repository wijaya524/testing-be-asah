"use strict";

const routes = require("./routes");
const ActivityHandler = require("./handler");

const activityPlugin = {
  name: "app/activity",
  register: async (server) => {
    const handler = new ActivityHandler(server);
    server.route(routes(handler));
  },
};

module.exports = activityPlugin;
