import Joi from "joi";
import { gender_enum } from "../../utils/enums/user.enum.js";

export const signUpSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200).required().messages({
    "string.min": "Name must be at least 3 characters",
  }),
  email: Joi.string().trim().lowercase().email().max(254).required(),
  password: Joi.string().min(8).max(72).required().messages({
    "string.min": "Password must be at least 8 characters",
  }),
  phone: Joi.string()
    .trim()
    .pattern(/^(\+201|01)[0125][0-9]{8}$/)
    .allow("")
    .messages({ "string.pattern.base": "Please provide a valid Egyptian phone number" }),
  fieldOfStudy: Joi.string().allow(""),
  gender: Joi.string().valid(...Object.values(gender_enum)),
});

export const verifyEmailSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(254).required().messages({
    "string.email": "Please provide a valid email address",
  }),
  otp: Joi.string().length(6).pattern(/^\d+$/).required().messages({
    "string.length": "OTP must be 6 characters long",
    "string.pattern.base": "OTP must contain only digits",
  })
})

export const resendVerificationEmailSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(254).required().messages({
    "string.email": "Please provide a valid email address",
  })
})


export const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required(),
});