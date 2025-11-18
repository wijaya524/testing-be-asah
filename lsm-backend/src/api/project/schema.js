"use strict";

const Joi = require("joi");

// Skema untuk parameter URL
const moduleParamsSchema = Joi.object({
  moduleId: Joi.string().required().description("The ID of the project module"),
});

// Skema untuk payload submission
const submitProjectPayloadSchema = Joi.object({
  // Kita validasi bahwa 'appLink' adalah format URI (URL) yang valid
  appLink: Joi.string().uri().required(),
  comment: Joi.string().optional().allow(""), // Komentar opsional
  duration: Joi.number().required(),
});

module.exports = {
  moduleParamsSchema,
  submitProjectPayloadSchema,
};
