import Joi from "joi";
import { trackEnum } from "../../utils/enums/student.enum.js";
import { enrollment_type_enum } from "../../utils/enums/user.enum.js";

export const enrollFirstWeekSchema = Joi.object({
  studentId: Joi.string().hex().length(24),

  email: Joi.string().trim().lowercase().email(),

  name: Joi.string().trim().min(2).max(80),

  firstTrack: Joi.string()
    .valid(...Object.values(trackEnum))
    .required(),
})
  .xor("studentId", "email")
  .with("email", "name")
  .without("studentId", ["email", "name"]);

  export const enrollSecondWeekSchema = Joi.object({
  studentId: Joi.string().hex().length(24),

  email: Joi.string().trim().lowercase().email(),

  name: Joi.string().trim().min(2).max(80),

  secondTrack: Joi.string()
    .valid(...Object.values(trackEnum))
    .required(),
})
  .xor("studentId", "email")
  .with("email", "name")
  .without("studentId", ["email", "name"]);


  export const enrollBothWeeksSchema = Joi.object({
  studentId: Joi.string().hex().length(24),

  email: Joi.string().trim().lowercase().email(),

  name: Joi.string().trim().min(2).max(80),

  firstTrack: Joi.string()
    .valid(...Object.values(trackEnum))
    .required(),

  secondTrack: Joi.string()
    .valid(...Object.values(trackEnum))
    .required(),
})
  .xor("studentId", "email")
  .with("email", "name")
  .without("studentId", ["email", "name"]);


  export const getEnrollmentsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  enrollmentType: Joi.string().valid(
    ...Object.values(enrollment_type_enum)),
  track: Joi.string().valid(
    ...Object.values(trackEnum)),
  status: Joi.string().valid("active", "cancelled"),
});



export const updateEnrollmentSchema = Joi.object({
  enrollmentType: Joi.string().valid(
    ...Object.values(enrollment_type_enum)
  ),

  firstTrack: Joi.string().valid(
    ...Object.values(trackEnum)
  ),

  secondTrack: Joi.string().valid(
    ...Object.values(trackEnum)
  ),

  status: Joi.string().valid("active", "cancelled"),
}).min(1);

export const enrollmentIdParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});