import { forbidden } from "../utils/response/error.response.js";

export const requireRole = (...allowedRoles) => {
    const middleware = (req, res, next) => {
    if (!allowedRoles.includes(res.user.role))
      throw forbidden("You do not have permission to do this action");
    next();
  };
  return middleware;
};