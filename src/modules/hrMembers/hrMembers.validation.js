import Joi from "joi";
import { enrollment_type_enum, track_enum } from "../../utils/enums/user.enum.js";

const tracks = Object.values(track_enum);
const types = Object.values(enrollment_type_enum);

export const create_schema = Joi.object({
  email: Joi.string().email().lowercase().trim().required(),
  name: Joi.string().trim().min(2).required(),
  track: Joi.string().valid(...tracks).required(),
  defaultEnrollmentType: Joi.string().valid(...types),
});

export const update_schema = Joi.object({
  email: Joi.string().email().lowercase().trim(),
  name: Joi.string().trim().min(2),
  track: Joi.string().valid(...tracks),
  defaultEnrollmentType: Joi.string().valid(...types),
}).min(1);

export const list_schema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
  track: Joi.string().valid(...tracks),
  claimed: Joi.string().valid("true", "false"),
  search: Joi.string().allow(""),
});