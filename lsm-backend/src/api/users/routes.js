// src/api/users/routes.js
const { registerHandler, loginHandler } = require("./handler");
const { registerPayloadSchema, loginPayloadSchema } = require("./schema");

const routes = [
  {
    method: "POST",
    path: "/register",
    handler: registerHandler,
    options: {
      auth: false,
      validate: {
        payload: registerPayloadSchema,
      },
      tags: ["api", "users"],
      description: "Register a new user (no password)",
    },
  },
  {
    method: "POST",
    path: "/login",
    handler: loginHandler,
    options: {
      auth: false,
      validate: {
        payload: loginPayloadSchema,
      },
      tags: ["api", "users"],
      description: "Login using email only",
    },
  },
];

module.exports = routes;
