import Router from "express";
import { cancelEnrollment, enrollBothWeeks, enrollFirstWeek, enrollSecondWeek, getEnrollments, getMyEnrollments, getStudentEnrollments, updateEnrollment } from "./enrollment.controller.js";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js"; 
import { validate } from "../../middleware/validate.middleware.js";
import { enrollBothWeeksSchema, enrollFirstWeekSchema, enrollmentIdParamSchema, enrollSecondWeekSchema, getEnrollmentsSchema, updateEnrollmentSchema } from "./enrollment.validate.js";
import { studentIdSchema } from "../students/student.validation.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { role_enum } from "../../utils/enums/user.enum.js";

const router = Router();

router.post("/first-week", authenticationMiddleware,requireRole(role_enum.HEAD),validate(enrollFirstWeekSchema),enrollFirstWeek)
router.post("/second-week", authenticationMiddleware,requireRole(role_enum.HEAD),validate(enrollSecondWeekSchema),enrollSecondWeek)
router.post("/both-weeks",authenticationMiddleware, requireRole(role_enum.HEAD),validate(enrollBothWeeksSchema),enrollBothWeeks);
router.get( "/",authenticationMiddleware,requireRole(role_enum.HEAD),validate(getEnrollmentsSchema, "query"), getEnrollments);
router.get(
  "/student/:studentId",
  authenticationMiddleware,
  requireRole(role_enum.HEAD, role_enum.CORE),
  validate(studentIdSchema, "params"),
  getStudentEnrollments
);

router.get(
  "/me",
  authenticationMiddleware,
  getMyEnrollments
)

router.patch(
  "/:id",
  authenticationMiddleware,
  requireRole(role_enum.HEAD),
  validate(enrollmentIdParamSchema, "params"),
  validate(updateEnrollmentSchema),
  updateEnrollment
);


router.delete(
  "/:id",
  authenticationMiddleware,
  requireRole(role_enum.HEAD),
  validate(enrollmentIdParamSchema, "params"),cancelEnrollment
);
export default router;