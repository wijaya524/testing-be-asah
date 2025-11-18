// src/api/users/index.js
const routes = require("./routes");

const usersPlugin = {
  name: "app/users", // Nama unik plugin
  register: async (server) => {
    server.route(routes); // Daftarkan semua rute dari file routes.js
  },
};

module.exports = usersPlugin;
