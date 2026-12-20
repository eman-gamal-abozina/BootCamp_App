import { Router } from "express";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { role_enum } from "../../utils/enums/user.enum.js";
import { cancelEnrollment, enrollBothWeeks, enrollFirstWeek,enrollSecondWeek, getEnrollments, getMyEnrollments, getStudentEnrollments, updateEnrollment,} from "./enrollment.controller.js";
import {enrollBothWeeksSchema,enrollFirstWeekSchema,enrollmentIdParamSchema,enrollSecondWeekSchema, getEnrollmentsSchema, studentIdParamSchema, updateEnrollmentSchema} from "./enrollment.validation.js";

const router = Router();
router.use(authenticationMiddleware);

router.post("/first-week",requireRole(role_enum.HEAD),validate(enrollFirstWeekSchema),enrollFirstWeek);

router.post( "/second-week",requireRole(role_enum.HEAD),validate(enrollSecondWeekSchema),enrollSecondWeek);

router.post("/both-weeks",requireRole(role_enum.HEAD),validate(enrollBothWeeksSchema),enrollBothWeeks)

router.get("/",requireRole(role_enum.HEAD),validate(getEnrollmentsSchema, "query"),getEnrollments);
router.get( "/student/:studentId", requireRole(role_enum.HEAD, role_enum.CORE),validate(studentIdParamSchema, "params"), getStudentEnrollments);
router.get( "/me", getMyEnrollments);



router.patch( "/:id",requireRole(role_enum.HEAD), validate(enrollmentIdParamSchema, "params"),validate(updateEnrollmentSchema),updateEnrollment);
router.delete("/:id" , requireRole(role_enum.HEAD), validate(enrollmentIdParamSchema, "params") ,cancelEnrollment);
export default router;