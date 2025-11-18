"use strict";

const routes = require("./routes");
const EnrollmentHandler = require("./handler");

const enrollmentPlugin = {
  name: "app/enrollment", // Nama unik
  register: async (server) => {
    const handler = new EnrollmentHandler(server);
    server.route(routes(handler));
  },
};

module.exports = enrollmentPlugin;
