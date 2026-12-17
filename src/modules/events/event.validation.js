import Joi from "joi";

export const createEventSchema = Joi.object({
  title: Joi.string().trim().max(200).required(),
  description: Joi.string().trim().max(2000).required(),
  introMessage: Joi.string().trim().max(500).allow(""),
  locationLink: Joi.string().trim().max(500).allow(""),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().greater(Joi.ref("startDate")).required(),
  //iso means year-month-dayTtimeZ
});



export const getEventsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  upcoming: Joi.boolean().default(false),
});

export const eventIdParamSchema = Joi.object({
  id: Joi.string()
    .hex()
    .length(24)
    .required()
    .messages({
      "string.hex": "Invalid event id",
      "string.length": "Invalid event id",
      "any.required": "Event id is required",
    }),
});

export const updateEventSchema = Joi.object({
  title: Joi.string().trim().max(200),
  description: Joi.string().trim().max(2000),
  introMessage: Joi.string().trim().max(500).allow(""),
  locationLink: Joi.string().trim().max(500).allow(""),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
})




export const rateEventSchema = Joi.object({
  score: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().trim().max(500).allow(""),
});