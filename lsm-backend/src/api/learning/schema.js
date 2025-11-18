"use strict";

const Joi = require("joi");

// Skema untuk payload yang dikirim dari frontend
const postActivityPayloadSchema = Joi.object({
  // ID modul yang sedang diakses
  moduleId: Joi.string().required(),

  // Jenis aktivitas, HARUS salah satu dari nilai ini
  type: Joi.string()
    .valid(
      "MODULE_VIEWED",
      "QUIZ_STARTED",
      "QUIZ_SUBMITTED",
      "MODULE_COMPLETED",
      "PROJECT_SUBMITTED"
    )
    .required(),

  // Durasi (opsional), hanya dikirim saat user meninggalkan modul
  durationInSeconds: Joi.number().integer().min(0).optional(),
});

module.exports = {
  postActivityPayloadSchema,
};
