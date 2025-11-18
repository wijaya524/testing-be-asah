"use strict";

const Joi = require("joi");

// Skema untuk parameter URL
const courseParamsSchema = Joi.object({
  courseId: Joi.string().required(),
});

// Skema untuk membuat Course baru
const createCoursePayloadSchema = Joi.object({
  title: Joi.string().min(5).required(),
  description: Joi.string().min(10).required(),
  difficulty: Joi.number().integer().min(1).max(5).required(), // Misal 1-5
});

// Skema untuk membuat Module baru
const createModulePayloadSchema = Joi.object({
  title: Joi.string().min(3).required(),
  // Validasi berdasarkan Enum di Prisma
  type: Joi.string().valid("LESSON", "QUIZ", "PROJECT").required(),
  // Konten (misal: markdown) untuk tipe LESSON
  content: Joi.string().allow(null, "").optional(),
  // Urutan modul, dikirim oleh admin
  position: Joi.number().integer().min(1).required(),
});

module.exports = {
  courseParamsSchema,
  createCoursePayloadSchema,
  createModulePayloadSchema,
};
