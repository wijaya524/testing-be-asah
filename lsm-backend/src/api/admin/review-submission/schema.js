"use strict";

const Joi = require("joi");

// Skema untuk parameter URL
const submissionParamsSchema = Joi.object({
  submissionId: Joi.string()
    .required()
    .description("The ID of the project submission"),
});

// Skema untuk payload dari form review Admin
const reviewPayloadSchema = Joi.object({
  // Status baru, harus 'APPROVED' atau 'REJECTED'
  status: Joi.string().valid("APPROVED", "REJECTED").required(),

  // Rating (1-5), wajib
  rating: Joi.number().integer().min(1).max(5).required(),

  // Catatan dari reviewer (Admin)
  reviewerNote: Joi.string().min(10).required(), // Buat catatan wajib
});

module.exports = {
  submissionParamsSchema,
  reviewPayloadSchema,
};
