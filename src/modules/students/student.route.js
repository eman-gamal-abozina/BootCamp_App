
import { Router } from "express";

import {
    createStudent,
    deleteStudent,
    getStudent,
    getStudents,
    searchStudent,
    updateStudent
} from "./student.controller.js";

import { authorization } from "../../middleware/authorization.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";

import {
    createStudentSchema,
    getStudentsSchema,
    studentIdSchema,
    searchStudentSchema,
    updateStudentSchema
} from "./student.validation.js";

const router = Router();


router.post(
    "/",
    authorization("head"),
    validate(createStudentSchema),
    createStudent
);


router.get(
    "/",
    authorization("head", "core"),
    validate(getStudentsSchema, "query"),
    getStudents
);


router.get(
    "/search",
    authorization("head", "core"),
    validate(searchStudentSchema, "query"),
    searchStudent
);


router.get(
    "/:id",
    authorization("head", "core"),
    validate(studentIdSchema, "params"),
    getStudent
);


router.patch(
    "/:id",
    authorization("head"),
    validate(studentIdSchema, "params"),
    validate(updateStudentSchema),
    updateStudent
);


router.delete(
    "/:id",
    authorization("head"),
    validate(studentIdSchema, "params"),
    deleteStudent
);

export default router;
