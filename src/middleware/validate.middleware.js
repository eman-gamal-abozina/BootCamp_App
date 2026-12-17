
import { badRequest } from "../utils/response/error.response.js";

export const validate = (schema, source = "body") => {

    const middleware = (req, res, next) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,
            convert: true
        });

        if (error) {
            const errors = error.details.map((detail) => ({
                field: detail.path.join("."),
                message: detail.message
            }));

            throw badRequest("Validation error", errors);
        }
        if (source === "query") 
            req.queryValidated = value;
         else 
            req[source] = value;

        next();
    };

    return middleware;
};
