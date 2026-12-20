import Joi from "joi";
import { trackEnum } from "../../utils/enums/enrollment.enum.js";
import { enrollment_type_enum } from "../../utils/enums/user.enum.js";

const trackRule = Joi.string().valid(...Object.values(trackEnum)).required();

const buildEnrollSchema = (trackFields) =>Joi.object({
    studentId: Joi.string().hex().length(24),
    email: Joi.string().trim().lowercase().email().max(254),
    name: Joi.string().trim().min(2).max(80),
    ...trackFields,
  })
    .xor("studentId", "email")
    .with("email", "name")
    .without("studentId", ["email", "name"]);

export const enrollFirstWeekSchema = buildEnrollSchema({
  firstTrack: trackRule,
});

export const enrollSecondWeekSchema = buildEnrollSchema({
  secondTrack: trackRule,
});

export const enrollBothWeeksSchema = buildEnrollSchema({
  firstTrack: trackRule,
  secondTrack: trackRule,
});






export const getEnrollmentsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  enrollmentType: Joi.string().valid(...Object.values(enrollment_type_enum)),
  track: Joi.string().valid(...Object.values(trackEnum)),
  status: Joi.string().valid("active", "cancelled"),
});

export const studentIdParamSchema = Joi.object({
  studentId: Joi.string().hex().length(24).required(),
});




export const enrollmentIdParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

export const updateEnrollmentSchema = Joi.object({
  enrollmentType: Joi.string().valid(...Object.values(enrollment_type_enum)),
  firstTrack: Joi.string().valid(...Object.values(trackEnum)).allow(null),
  secondTrack: Joi.string().valid(...Object.values(trackEnum)).allow(null),
  status: Joi.string().valid("active", "cancelled")}).min(1)