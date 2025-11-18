"use strict";

const Joi = require("joi");

// Skema untuk parameter URL
const moduleParamsSchema = Joi.object({
  moduleId: Joi.string().required(),
});

// Skema untuk SATU pilihan jawaban (Option)
const optionPayloadSchema = Joi.object({
  text: Joi.string().required(),
  isCorrect: Joi.boolean().required(),
});

// Skema untuk membuat Pertanyaan (Question) baru
const createQuestionPayloadSchema = Joi.object({
  text: Joi.string().min(5).required(), // Isi pertanyaannya

  // Harus berupa array, minimal ada 2 pilihan jawaban
  options: Joi.array().items(optionPayloadSchema).min(2).required(),
});

module.exports = {
  moduleParamsSchema,
  createQuestionPayloadSchema,
};
