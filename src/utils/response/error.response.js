export const createError = (statusCode, message, code, errors = []) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  error.errors = errors;
  return error;
};

export const badRequest = (message = "Bad request",errors=[]) =>
  createError(400, message, "BAD_REQUEST",errors);

export const unauthorized = (message = "Unauthorized") =>
  createError(401, message, "UNAUTHORIZED");

export const notFound = (message = "Not found") =>
  createError(404, message, "NOT_FOUND");

export const conflict = (message = "Conflict") =>
  createError(409, message, "CONFLICT");


export const forbidden  = (message = "forbidden") =>
  createError(403, message, "FORBIDDEN");


