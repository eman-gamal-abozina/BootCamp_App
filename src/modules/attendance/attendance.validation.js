import Joi from "joi";
import { trackEnum } from "../../utils/enums/student.enum.js";
import { enrollment_type_enum } from "../../utils/enums/user.enum.js";

const objectIdRule = Joi.string().hex().length(24);

const dateKeyRule = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .custom((value, helpers) => {
    const [y, m, d] = value.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (
      dt.getUTCFullYear() !== y ||
      dt.getUTCMonth() !== m - 1 ||
      dt.getUTCDate() !== d
    ) {
      return helpers.message("Invalid calendar date (expected YYYY-MM-DD)");
    }
    return value;
  });

// POST /attendance/scan
export const scanAttendanceSchema = Joi.object({
  qrToken: Joi.string().trim().min(10),
  ticketCode: Joi.string().trim().min(4),
}).xor("qrToken", "ticketCode");

// POST /attendance/check-in
export const checkInSchema = Joi.object({
  qrToken: Joi.string().trim().min(10),
  studentId: objectIdRule,
  enrollmentId: objectIdRule,
  dateKey: dateKeyRule,
}).xor("qrToken", "studentId")
  .without("qrToken", ["studentId", "enrollmentId"]);
  //this means ya emma the QR scan ya emma studentID,enrollmentID

//  POST /attendance/check-out
export const checkOutSchema = Joi.object({
  qrToken: Joi.string().trim().min(10),
  studentId: objectIdRule,
  dateKey: dateKeyRule,
  isExceptional: Joi.boolean().default(false),
})
  .xor("qrToken", "studentId")
  .without("qrToken", "studentId");

// Params validation
export const attendanceIdParamSchema = Joi.object({
  id: objectIdRule.required(),
});

export const studentIdParamSchema = Joi.object({
  studentId: objectIdRule.required(),
});

// GET /attendance (Paginated + Filters)
export const getAttendanceSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(50),
  dateKey: dateKeyRule,
  dateFrom: dateKeyRule,
  dateTo: dateKeyRule,
  track: Joi.string().valid(...Object.values(trackEnum)),
  enrollmentType: Joi.string().valid(...Object.values(enrollment_type_enum)),
  checkedIn: Joi.boolean(),
  checkedOut: Joi.boolean(),
  isExceptional: Joi.boolean(),
});

// PATCH /attendance/:id (Admin override)
export const updateAttendanceSchema = Joi.object({
  dateKey: dateKeyRule,
  checkIn: Joi.object({
    timestamp: Joi.date().iso().required(),
  }).allow(null),
  checkOut: Joi.object({
    timestamp: Joi.date().iso().required(),
    isExceptional: Joi.boolean(),
  }).allow(null),
  isExceptional: Joi.boolean(),
}).min(1);

// GET /attendance/export
export const exportAttendanceSchema = Joi.object({
  format: Joi.string().valid("xlsx", "csv").default("xlsx"),
  dateFrom: dateKeyRule,
  dateTo: dateKeyRule,
  track: Joi.string().valid(...Object.values(trackEnum)),
});

// POST /attendance/cleanup
export const cleanupAttendanceSchema = Joi.object({
  dateFrom: dateKeyRule,
  dateTo: dateKeyRule,
  dryRun: Joi.boolean().default(false),
}).default({});

// GET /attendance/stats
export const attendanceStatsSchema = Joi.object({
  dateFrom: dateKeyRule,
  dateTo: dateKeyRule,
  track: Joi.string().valid(...Object.values(trackEnum)),
  enrollmentType: Joi.string().valid(...Object.values(enrollment_type_enum)),
});