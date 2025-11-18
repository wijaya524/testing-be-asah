"use strict";

const routes = require("./routes");
const QuizHandler = require("./handler");

const quizPlugin = {
  name: "app/quiz-student", // Nama unik (berbeda dari admin-quiz)
  register: async (server) => {
    const handler = new QuizHandler(server);
    server.route(routes(handler));
  },
};

module.exports = quizPlugin;
