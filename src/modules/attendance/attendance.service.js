import Attendance from "../../DB/model/attendance.model.js";
import studentModel from "../../DB/model/student.model.js";
import { role_enum } from "../../utils/enums/user.enum.js";
import { badRequest, conflict, forbidden, notFound } from "../../utils/response/error.response.js";
import { buildAttendanceFilter, getDateKey, resolveAttendanceTarget } from "./attendance.helper.js";
import { logAudit } from "../auditLogs/audit.helper.js";
import { audit_action_enum, audit_target_enum } from "../../utils/enums/auditLogs.enum.js";
import ExcelJS from "exceljs";
export const scanAttendance = async (payload) => {
  const { student, enrollment, ticket } = await resolveAttendanceTarget(payload);
  const dateKey = getDateKey();

  const todayRecord = await Attendance.findOne({studentId: student._id, dateKey}).lean();

  return {
    ticket: ticket? {
     id: ticket._id,
     ticketCode: ticket.ticketCode,
     status: ticket.status 
    }: null,
    student: {
      id: student._id,
      name: student.name,
      email: student.email,
      track: student.track,
    },
    enrollment: {
      id: enrollment._id,
      enrollmentType: enrollment.enrollmentType,
      firstTrack: enrollment.firstTrack,
      secondTrack: enrollment.secondTrack,
    },
    todayAttendance: {
      dateKey,
      checkedIn: Boolean(todayRecord?.checkIn),
      checkedOut: Boolean(todayRecord?.checkOut),
    },
  };
}





export const checkIn = async (payload, recordedByUser) => {
  const { student, enrollment, ticket } = await resolveAttendanceTarget(payload);
  const dateKey = getDateKey(payload.dateKey);

  const existing = await Attendance.findOne({ studentId: student._id, dateKey });
  if (existing?.checkIn) {
    throw conflict("Student is already checked in for this date");
  }

  const checkInData = {
    recordedAt: new Date(),
    recordedBy: recordedByUser._id,
    recordedByEmail: recordedByUser.email,
  };

  if (existing) {
    existing.checkIn = checkInData;
    if (!existing.ticketId && ticket) existing.ticketId = ticket._id;
    return await existing.save();
  }

  try {
    return await Attendance.create({
      studentId: student._id,
      enrollmentId: enrollment._id,
      ticketId: ticket?._id ?? null,
      dateKey,
      checkIn: checkInData,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw conflict("Student is already checked in for this date");
    }
    throw error;
  }
};





export const checkOut = async (payload, recordedByUser) => {
  const { student } = await resolveAttendanceTarget(payload);
  const dateKey = getDateKey(payload.dateKey);

  const record = await Attendance.findOne({ studentId: student._id, dateKey });
  if (!record || !record.checkIn) {
    throw badRequest("Cannot check out before checking in for this date");
  }
  if (record.checkOut) {
    throw conflict("Student is already checked out for this date");
  }

  record.checkOut = {
    recordedAt: new Date(),
    isExceptional: Boolean(payload.isExceptional),
    recordedBy: recordedByUser._id,
    recordedByEmail: recordedByUser.email,
  };

  return await record.save();
}




export const getStudentAttendance = async (studentId, currentUser) => {
  const student = await studentModel.findOne({ _id: studentId, isDeleted: false }).lean();
  if (!student) throw notFound("Student not found");

  if (currentUser.role === role_enum.USER &&(!student.userId || String(student.userId) !== String(currentUser._id))) {
    throw forbidden("You can only view your own attendance");
  }

  const attendance= Attendance.find({ studentId })
    .populate("enrollmentId", "enrollmentType firstTrack secondTrack")
    .sort({ dateKey: -1 })
    .lean();
    return attendance
};



export const getAttendanceRecords = async (query) => {
  const { page = 1, limit = 50 } = query;
  const filter = await buildAttendanceFilter(query);
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .populate("studentId", "name email track")
      .populate("enrollmentId", "enrollmentType firstTrack secondTrack")
      .sort({ dateKey: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Attendance.countDocuments(filter),
  ]);

  return {records,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};




export const updateAttendance = async (id, data, performedBy) => {
  const record = await Attendance.findById(id).populate("studentId", "name email");
  if (!record) throw notFound("Attendance record not found");

  const before = {
    dateKey: record.dateKey,
    checkIn: record.checkIn,
    checkOut: record.checkOut,
  };

  if (data.dateKey) record.dateKey = data.dateKey;

  if (data.checkIn === null) {
    record.checkIn = null;
  } else if (data.checkIn) {
    record.checkIn = {
      recordedAt: data.checkIn.recordedAt,
      recordedBy: record.checkIn?.recordedBy ?? performedBy._id,
    };
  }

  if (data.checkOut === null) {
    record.checkOut = null;
  } else if (data.checkOut) {
    record.checkOut = {
      recordedAt: data.checkOut.recordedAt,
      isExceptional:
        data.checkOut.isExceptional ?? record.checkOut?.isExceptional ?? false,
      recordedBy: record.checkOut?.recordedBy ?? performedBy._id,
    };
  }

  if (data.isExceptional !== undefined && data.checkOut !== null) {
    if (!record.checkOut) {
      throw badRequest("Cannot set isExceptional when checkOut is not recorded");
    }
    record.checkOut.isExceptional = data.isExceptional;
  }

  if (!record.checkIn && record.checkOut) {
    throw badRequest("Cannot have checkOut without checkIn");
  }

  if (record.checkIn && record.checkOut && record.checkOut.recordedAt < record.checkIn.recordedAt) {
    throw badRequest("Check-out time cannot be before check-in time");
  }

  try {
    await record.save();
  } catch (error) {
    if (error.code === 11000) {
      throw conflict("An attendance record already exists for this student on that date");
    }
    throw error;
  }

  await logAudit({
    action: audit_action_enum.UPDATE_ATTENDANCE,
    targetType: audit_target_enum.ATTENDANCE,
    targetId: String(record._id),
    targetEmail: record.studentId?.email || "",
    targetName: record.studentId?.name || "",
    details: { before, after: { dateKey: record.dateKey, checkIn: record.checkIn, checkOut: record.checkOut } },
    performedBy: performedBy._id,
    performedByEmail: performedBy.email,
  });

  return record;
};


export const deleteAttendance = async (id, performedBy) => {
  const deleted = await Attendance.findByIdAndDelete(id).populate("studentId", "name email");
  if (!deleted) throw notFound("Attendance record not found");

  await logAudit({
    action: audit_action_enum.DELETE_ATTENDANCE,
    targetType: audit_target_enum.ATTENDANCE,
    targetId: String(deleted._id),
    targetEmail: deleted.studentId?.email || "",
    targetName: deleted.studentId?.name || "",
    details: { dateKey: deleted.dateKey },
    performedBy: performedBy._id,
    performedByEmail: performedBy.email,
  });

  return { id: String(deleted._id) };
}


export const exportAttendance = async (query, res) => {
  const { format = "xlsx" } = query;
  const filter = await buildAttendanceFilter(query);

  const records = await Attendance.find(filter)
    .populate("studentId", "name email track")
    .populate("enrollmentId", "enrollmentType")
    .populate("checkIn.recordedBy", "email")
    .populate("checkOut.recordedBy", "email")
    .sort({ dateKey: 1, createdAt: 1 })
    .lean();

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Attendance");

  sheet.columns = [
    { header: "Date", key: "dateKey", width: 14 },
    { header: "Student Name", key: "name", width: 24 },
    { header: "Email", key: "email", width: 28 },
    { header: "Track", key: "track", width: 16 },
    { header: "Enrollment Type", key: "enrollmentType", width: 18 },
    { header: "Check-In Time", key: "checkIn", width: 24 },
    { header: "Check-In By", key: "checkInBy", width: 26 },
    { header: "Check-Out Time", key: "checkOut", width: 24 },
    { header: "Exceptional", key: "isExceptional", width: 12 },
    { header: "Check-Out By", key: "checkOutBy", width: 26 },
  ];

  for (const rec of records) {
    sheet.addRow({
      dateKey: rec.dateKey,
      name: rec.studentId?.name || "",
      email: rec.studentId?.email || "",
      track: rec.studentId?.track || "",
      enrollmentType: rec.enrollmentId?.enrollmentType || "",
      checkIn: rec.checkIn?.recordedAt ? new Date(rec.checkIn.recordedAt).toISOString() : "",
      checkInBy: rec.checkIn?.recordedBy?.email || "",
      checkOut: rec.checkOut?.recordedAt ? new Date(rec.checkOut.recordedAt).toISOString() : "",
      isExceptional: rec.checkOut ? (rec.checkOut.isExceptional ? "Yes" : "No") : "",
      checkOutBy: rec.checkOut?.recordedBy?.email || "",
    });
  }

  const fileName = `attendance-${new Date().toISOString().slice(0, 10)}.${format}`;
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

  if (format === "csv") {
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    await workbook.csv.write(res);
  } else {
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    await workbook.xlsx.write(res);
  }

  res.end();
}

export const getAttendanceStats = async (query) => {
  const filter = await buildAttendanceFilter(query);

  const records = await Attendance.find(filter)
    .populate("studentId", "track")
    .populate("enrollmentId", "enrollmentType")
    .lean();

  const summary = {
    totalRecords: records.length,
    checkedInCount: 0,
    checkedOutCount: 0,
    exceptionalCheckOuts: 0,
  };
  const byDay = {};
  const byTrack = {};
  const byEnrollmentType = {};

  for (const rec of records) {
    if (rec.checkIn) summary.checkedInCount++;
    if (rec.checkOut) {
      summary.checkedOutCount++;
      if (rec.checkOut.isExceptional) summary.exceptionalCheckOuts++;
    }

    byDay[rec.dateKey] = (byDay[rec.dateKey] || 0) + 1;

    const track = rec.studentId?.track || "unknown";
    byTrack[track] = (byTrack[track] || 0) + 1;

    const type = rec.enrollmentId?.enrollmentType || "unknown";
    byEnrollmentType[type] = (byEnrollmentType[type] || 0) + 1;
  }

  return { summary, byDay, byTrack, byEnrollmentType };
};

