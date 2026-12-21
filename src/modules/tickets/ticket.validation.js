import Joi from "joi";

const objectIdRule = Joi.string().hex().length(24);

export const generateTicketSchema = Joi.object({
  studentId: objectIdRule.required(),
  enrollmentId: objectIdRule.required(),
  force: Joi.boolean().default(false),
});

export const ticketIdParamSchema = Joi.object({
  id: objectIdRule.required(),
});