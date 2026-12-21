import { successResponse } from "../../utils/response/success.response.js";
import * as attendanceService from "./attendance.service.js";

export const scanAttendance = async (req, res) => {
  const data = await attendanceService.scanAttendance(req.body);
  return successResponse(res, 200, "Valid ticket verified.", data);
};

export const checkIn = async (req, res) => {
  const data = await attendanceService.checkIn(req.body, res.user);
  return successResponse(res, 200, "Checked in successfully", data);
};

export const checkOut = async (req, res) => {
  const data = await attendanceService.checkOut(req.body, res.user);
  return successResponse(res, 200, "Checked out successfully", data);
}

export const getStudentAttendance = async (req, res) => {
  const records = await attendanceService.getStudentAttendance(req.params.studentId, res.user);
  return successResponse(res, 200, "Student attendance retrieved successfully", records);
};

export const getAttendanceRecords = async (req, res) => {
  const result = await attendanceService.getAttendanceRecords(req.queryValidated);
  return successResponse(res,200,"Attendance records fetched successfully",result.records,result.meta);
};

export const updateAttendance = async (req, res) => {
  const record = await attendanceService.updateAttendance(req.params.id, req.body, res.user);
  return successResponse(res, 200, "Attendance updated successfully", record);
};

export const deleteAttendance = async (req, res) => {
  const result = await attendanceService.deleteAttendance(req.params.id, res.user);
  return successResponse(res, 200, "Attendance deleted successfully", result);
}



export const getAttendanceStats = async (req, res) => {
  const stats = await attendanceService.getAttendanceStats(req.queryValidated);
  return successResponse(res, 200, "Attendance statistics retrieved successfully", stats);
};

export const exportAttendance = async (req, res) => {
  await attendanceService.exportAttendance(req.queryValidated, res);
};