import Joi from "joi";
import { trackEnum } from "../../utils/enums/enrollment.enum.js";

export const createStudentSchema = Joi.object({
    name: Joi.string().trim().min(2).max(80).required(),

    email: Joi.string().trim().lowercase().email().required(),

    phone: Joi.string()
        .trim()
        .pattern(/^$|^(\+201|01)[0125][0-9]{8}$/)
        .allow(""),

    track: Joi.string()
        .valid(...Object.values(trackEnum))
        .required()
});

export const getStudentsSchema = Joi.object({
    track: Joi.string().valid(...Object.values(trackEnum)),

    page: Joi.number().integer().min(1).default(1),

    limit: Joi.number().integer().min(1).max(100).default(20)
});


export const studentIdSchema = Joi.object({
    id: Joi.string().hex().length(24).required()
});


export const searchStudentSchema = Joi.object({
    q: Joi.string().trim().min(1).required()
});

export const updateStudentSchema = Joi.object({
    name: Joi.string().trim().min(2).max(80),

    phone: Joi.string()
        .trim()
        .pattern(/^$|^(\+201|01)[0125][0-9]{8}$/)
        .allow(""),

    track: Joi.string().valid(...Object.values(trackEnum))
}).min(1);
