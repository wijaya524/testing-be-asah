"use strict";

const Joi = require("joi");

// Skema untuk memvalidasi parameter URL
const moduleParamsSchema = Joi.object({
  moduleId: Joi.string().required().description("The ID of the module"),
});

module.exports = {
  moduleParamsSchema,
};
