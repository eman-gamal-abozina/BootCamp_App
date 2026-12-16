import Joi from "joi";
import enums from "../../utils/enums/user.enum.js";

export const signUpSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200).required().messages({
    "string.min": "Name must be at least 3 characters",
  }),
  email: Joi.string().trim().lowercase().email().max(20).required(),
  password: Joi.string().min(8).max(72).required().messages({
    "string.min": "Password must be at least 8 characters",
  }),
  phone: Joi.string().allow(""),
  fieldOfStudy: Joi.string().allow(""),
  gender: Joi.string().valid(...Object.values(enums.gender_enum)),
});
