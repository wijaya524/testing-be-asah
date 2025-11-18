"use strict";

const routes = require("./routes");
const AdminReviewHandler = require("./handler");

const adminReviewPlugin = {
  name: "app/admin-review",
  register: async (server) => {
    const handler = new AdminReviewHandler(server);
    server.route(routes(handler));
  },
};

module.exports = adminReviewPlugin;
