import { successResponse } from "../../utils/response/success.response.js";
import * as enrollmentService from "./enrollment.service.js";

export const enrollFirstWeek = async (req, res) => {
  const enrollment = await enrollmentService.enrollFirstWeek(req.body,res.user._id);

  return successResponse(res,201,"Student enrolled in first week successfully",enrollment );
}


export const enrollSecondWeek = async (req, res) => {
  const enrollment = await enrollmentService.enrollSecondWeek(req.body,res.user._id);

  return successResponse(res,201,"Student enrolled in second week successfully",enrollment );
};

export const enrollBothWeeks = async (req, res) => {
  const enrollment = await enrollmentService.enrollBothWeeks(
    req.body,
    res.user._id
  );

  return successResponse(
    res,
    201,
    "Student enrolled in both weeks successfully",
    enrollment
  );
};
export const getEnrollments = async (req, res) => {
  const result = await enrollmentService.getEnrollments(req.queryValidated);

  return successResponse(res, 200,"Enrollments retrieved successfully",
    result.enrollments,
    result.meta
  );
}

export const getStudentEnrollments = async (req, res) => {
  const enrollments = await enrollmentService.getStudentEnrollments(
    req.params.studentId
  );

  return successResponse(
    res,
    200,
    "Student enrollments retrieved successfully",
    enrollments
  );
};

export const getMyEnrollments = async (req, res) => {
  const enrollments = await enrollmentService.getMyEnrollments(
    res.user._id
  );

  return successResponse(
    res,
    200,
    "Your enrollments retrieved successfully",
    enrollments
  );
};
export const updateEnrollment = async (req, res) => {
  const enrollment = await enrollmentService.updateEnrollment(
    req.params.id,
    req.body
  );

  return successResponse(
    res,
    200,
    "Enrollment updated successfully",
    enrollment
  );
};


export const cancelEnrollment = async (req, res) => {
  const enrollment = await enrollmentService.cancelEnrollment(
    req.params.id
  );

  return successResponse(
    res,
    200,
    "Enrollment cancelled successfully",
    {
      id: enrollment._id,
      status: enrollment.status,
    }
  );
};