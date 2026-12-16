import { badRequest } from "../utils/response/error.response.js";

export const validate = (schema, source = "body") => {

  const middleware = (req, res, next) => {
    const { error, value } = schema.validate(req[source], { abortEarly: false });
    if (error) {
      const errors = error.details.map((detail) =>({field: detail.path.join("."),message: detail.message}));
      throw badRequest("Validation error", errors);
    }
    //i discover something the req.query  read only so you can not add in it something كانت عامله ايرور ومكنتش عارفه المشكله فيننن so we will create a new thing 
    //req.query = value;
    if (source === "query") req.queryValidated = value;
    else req[source] = value;
    next();
  }
  return middleware 
};