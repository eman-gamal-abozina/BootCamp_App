
import { Router } from "express";

import {
    createStudent,
    deleteStudent,
    getStudent,
    getStudents,
    searchStudent,
    updateStudent
} from "./student.controller.js";

import { validate } from "../../middleware/validate.middleware.js";

import {
    createStudentSchema,
    getStudentsSchema,
    studentIdSchema,
    searchStudentSchema,
    updateStudentSchema
} from "./student.validation.js";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";

const router = Router();
router.use(authenticationMiddleware)

router.post(
    "/",
    requireRole("head"),
    validate(createStudentSchema),
    createStudent
);


router.get(
    "/",
    requireRole("head", "core"),
    validate(getStudentsSchema, "query"),
    getStudents
);


router.get(
    "/search",
    requireRole("head", "core"),
    validate(searchStudentSchema, "query"),
    searchStudent
);


router.get(
    "/:id",
    requireRole("head", "core"),
    validate(studentIdSchema, "params"),
    getStudent
);


router.patch(
    "/:id",
    requireRole("head"),
    validate(studentIdSchema, "params"),
    validate(updateStudentSchema),
    updateStudent
);


router.delete(
    "/:id",
    requireRole("head"),
    validate(studentIdSchema, "params"),
    deleteStudent
);

export default router;
