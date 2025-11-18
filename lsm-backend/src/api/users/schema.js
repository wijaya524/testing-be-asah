// src/api/users/schema.js
const Joi = require("joi");

// registrasi tanpa password
const registerPayloadSchema = Joi.object({
  name: Joi.string().min(3).required(),
  email: Joi.string().email().required(),
});

// login juga tanpa password
const loginPayloadSchema = Joi.object({
  email: Joi.string().email().required(),
});

module.exports = {
  registerPayloadSchema,
  loginPayloadSchema,
};
