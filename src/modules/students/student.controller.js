
import { successResponse } from "../../utils/response/success.response.js";
import * as studentService from "./student.service.js";

export const createStudent = async (req, res, next) => {
    try {
        const student = await studentService.createStudent(req.body);

        return successResponse(res, 201, "Student created successfully", student);
    } catch (error) {
        next(error);
    }
};

export const getStudents = async (req, res, next) => {
    try {
        const result = await studentService.getStudents(req.queryValidated);

        return successResponse(
            res,
            200,
            "Students retrieved successfully",
            result.students,
            result.meta
        );
    } catch (error) {
        next(error);
    }
};

export const getStudent = async (req, res, next) => {
    try {
        const student = await studentService.getStudent(req.params.id);

        return successResponse(
            res,
            200,
            "Student retrieved successfully",
            student
        );
    } catch (error) {
        next(error);
    }
};

export const searchStudent = async (req, res, next) => {
    try {
        const students = await studentService.searchStudent(req.queryValidated.q);

        return successResponse(
            res,
            200,
            "Students search completed successfully",
            students
        );
    } catch (error) {
        next(error);
    }
};

export const updateStudent = async (req, res, next) => {
    try {
        const student = await studentService.updateStudent(
            req.params.id,
            req.body
        );

        return successResponse(
            res,
            200,
            "Student updated successfully",
            student
        );
    } catch (error) {
        next(error);
    }
};

export const deleteStudent = async (req, res, next) => {
    try {
        await studentService.deleteStudent(req.params.id,res.user);

        return successResponse(
            res,
            200,
            "Student deleted successfully"
        );
    } catch (error) {
        next(error);
    }
};


/*
TODO: Complete Students Service
1. Add pagination and track filtering to getStudents.
2. Include active enrollments and ticket status in getStudent.
3. Add ticketCode search to searchStudent.
4. Revoke active tickets when deleting a student.
5. Create an audit log entry (delete_student) when deleting a student.
*/