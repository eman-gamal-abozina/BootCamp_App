import { Router } from "express";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { role_enum } from "../../utils/enums/user.enum.js";
import {
  attendanceIdParamSchema,
  attendanceStatsSchema,
  checkInSchema,
  checkOutSchema,
  exportAttendanceSchema,
  getAttendanceSchema,
  scanAttendanceSchema,
  studentIdParamSchema,
  updateAttendanceSchema,
} from "./attendance.validation.js";
import * as attendanceController from "./attendance.controller.js";

const router = Router();
router.use(authenticationMiddleware);

router.post( "/scan",requireRole(role_enum.HEAD, role_enum.CORE), validate(scanAttendanceSchema), attendanceController.scanAttendance);

router.post("/check-in",requireRole(role_enum.HEAD, role_enum.CORE),validate(checkInSchema),attendanceController.checkIn);

router.post( "/check-out",requireRole(role_enum.HEAD, role_enum.CORE),validate(checkOutSchema),attendanceController.checkOut);


router.get("/student/:studentId",validate(studentIdParamSchema, "params"),attendanceController.getStudentAttendance);

router.get( "/", requireRole(role_enum.HEAD), validate(getAttendanceSchema, "query"), attendanceController.getAttendanceRecords);
router.patch("/:id",requireRole(role_enum.HEAD),validate(attendanceIdParamSchema, "params"),validate(updateAttendanceSchema),attendanceController.updateAttendance);

router.delete("/:id",requireRole(role_enum.HEAD), validate(attendanceIdParamSchema, "params"), attendanceController.deleteAttendance);


router.get(
  "/stats",
  requireRole(role_enum.HEAD),
  validate(attendanceStatsSchema, "query"),
  attendanceController.getAttendanceStats
);

router.get(
  "/export",
  requireRole(role_enum.HEAD),
  validate(exportAttendanceSchema, "query"),
  attendanceController.exportAttendance
);
export default router;