import { badRequest } from "../utils/response/error.response.js";

export const validate = (schema) => {

  const middleware = (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const errors = error.details.map((detail) =>({field: detail.path.join("."),message: detail.message}));
      throw badRequest("Validation error", errors);
    }
    req.body = value;
    next();
  }
  return middleware 
};