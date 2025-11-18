"use strict";

const Joi = require("joi");

// Skema untuk parameter URL
const courseParamsSchema = Joi.object({
  courseId: Joi.string()
    .required()
    .description("The ID of the course to enroll"),
});

module.exports = {
  courseParamsSchema,
};
