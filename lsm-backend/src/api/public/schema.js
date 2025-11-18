"use strict";

const Joi = require("joi");

// Skema untuk memvalidasi parameter URL
// Kita asumsikan ID adalah CUID, tapi Joi.string() sudah cukup
const courseParamsSchema = Joi.object({
  courseId: Joi.string().required().description("The ID of the course"),
});

module.exports = {
  courseParamsSchema,
};
