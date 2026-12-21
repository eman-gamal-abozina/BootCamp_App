import Joi from "joi";
import { gender_enum , role_enum} from "../../utils/enums/user.enum.js";

export const updateMeSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200),
  bio: Joi.string().trim().allow(""),
  fieldOfStudy: Joi.string().trim().allow(""),
  phone: Joi.string()
    .trim()
    .pattern(/^(\+201|01)[0125][0-9]{8}$/)
    .allow("")
    .messages({ "string.pattern.base": "Please provide a valid Egyptian phone number" }),
  gender: Joi.string().valid(...Object.values(gender_enum)),
}).min(1);



export const getUsersQuerySchema = Joi.object({
  role: Joi.string().valid(...Object.values(role_enum)),
  search: Joi.string().trim().allow(''),
  isDisabled: Joi.boolean(),
  isDeleted: Joi.boolean(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

export const userIdParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required()
    .messages({"string.hex": "Invalid user id","string.length": "Invalid user id"}),
});

export const changeUserRoleSchema = Joi.object({
  role: Joi.string().valid(...Object.values(role_enum)).required()
});

export const deleteUserByHeadSchema = Joi.object({
  reason: Joi.string().trim().max(300).allow("").default(""),
}).default({});