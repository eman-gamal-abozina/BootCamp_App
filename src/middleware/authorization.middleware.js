import { forbidden } from "../utils/response/error.response.js";

export const authorization = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            throw forbidden("You are not authenticated");
        }

        if (!allowedRoles.includes(req.user.role)) {
            throw forbidden("You are not allowed to access this resource");
        }

        next();
    };
};
