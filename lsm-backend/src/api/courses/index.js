"use strict";

const routes = require("./routes");
const CoursesHandler = require("./handler");

const coursesPlugin = {
  name: "app/courses",
  register: async (server) => {
    // Buat instance handler, lempar 'server' agar bisa akses prisma
    const handler = new CoursesHandler(server);
    server.route(routes(handler));
  },
};

module.exports = coursesPlugin;
