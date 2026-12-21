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
})
export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().trim().required(),
});

export const logoutSchema = Joi.object({
  deviceToken: Joi.string().trim().allow("", null),
}).default({});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string()
    .min(8)
    .max(72)
    .disallow(Joi.ref("currentPassword"))
    .required()
    .messages({
      "string.min": "New password must be at least 8 characters",
      "any.invalid": "New password must be different from current password",
    }),
});


export const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(254).required(),
});

export const resetPasswordSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(254).required(),
  otp: Joi.string().length(6).pattern(/^\d+$/).required().messages({
    "string.length": "OTP must be 6 characters long",
    "string.pattern.base": "OTP must contain only digits",
  }),
  newPassword: Joi.string().min(8).max(72).required().messages({
    "string.min": "Password must be at least 8 characters",
  }),
});

export const deleteMyAccountSchema = Joi.object({
  currentPassword: Joi.string().required(),
  reason: Joi.string().trim().max(300).allow("").default(""),
});