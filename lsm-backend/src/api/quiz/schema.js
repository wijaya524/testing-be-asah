"use strict";

const Joi = require("joi");

// Skema untuk memvalidasi parameter URL
const moduleParamsSchema = Joi.object({
  moduleId: Joi.string().required().description("The ID of the quiz module"),
});

// Skema untuk satu jawaban
const answerSchema = Joi.object({
  questionId: Joi.string().required(),
  selectedOptionId: Joi.string().required(),
});

// Skema untuk payload submit kuis
const submitQuizPayloadSchema = Joi.object({
  answers: Joi.array().items(answerSchema).min(1).required(),
});

const optionPayloadSchema = Joi.object({
  text: Joi.string().required(),
  isCorrect: Joi.boolean().required(),
});

const createQuestionPayloadSchema = Joi.object({
  // Teks pertanyaan, minimal 5 karakter
  text: Joi.string().min(5).required(),

  // Harus berupa array dari 'optionPayloadSchema'
  // dan minimal harus ada 2 pilihan jawaban
  options: Joi.array().items(optionPayloadSchema).min(2).required(),
});

module.exports = {
  moduleParamsSchema,
  submitQuizPayloadSchema,
  createQuestionPayloadSchema,
};
