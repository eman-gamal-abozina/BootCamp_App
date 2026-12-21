import mongoose from "mongoose";
import Student from "../../DB/model/student.model.js";
import Enrollment from "../../DB/model/enrollment.model.js";
import { enrollment_status } from "../../utils/enums/enrollment.enum.js";
import { badRequest, createError, notFound } from "../../utils/response/error.response.js";
// toISOString() بيستخدم توقيت UTC
export const getDateKey = (dateKey) => dateKey || new Date().toISOString().slice(0, 10);
//دي بتاخد البيانات المحتمله عشان اسجل حضور الشخص 
export const resolveAttendanceTarget = async ({ qrToken,ticketCode,studentId,enrollmentId}) => {


//By Using QR Code
    if (qrToken || ticketCode) {
//wating for maraaaaaaaaaaaaaaaaaaaaam
    const Ticket = mongoose.models.Ticket;
    if (!Ticket) {
      throw createError(
        501,
        "Tickets module is not integrated yet. Use studentId for manual attendance.",
        "TICKET_MODULE_PENDING"
      );
    }

    //
    //

    const query = qrToken ? { qrToken } : { ticketCode };
    const ticket = await Ticket.findOne(query);
    if (!ticket) throw notFound("Ticket not found");
    if (ticket.status !== "active") {
      throw badRequest(`Ticket is ${ticket.status}`);
    }

    const [student, enrollment] = await Promise.all([
      Student.findOne({ _id: ticket.studentId, isDeleted: false }),
      Enrollment.findById(ticket.enrollmentId),
    ]);

    if (!student) throw notFound("Student not found or has been deleted");
    if (!enrollment || enrollment.status !== enrollment_status.ACTIVE) {
      throw badRequest("Linked enrollment is not active");
    }

    return { student, enrollment, ticket };
  }






  //by using student_ID
  const student = await Student.findOne({ _id: studentId, isDeleted: false });
  if (!student) throw notFound("Student not found");

  let enrollment;
  if (enrollmentId) {
    enrollment = await Enrollment.findOne({ _id: enrollmentId, studentId: student._id });
    if (!enrollment) throw notFound("Enrollment not found for this student");
    if (enrollment.status !== enrollment_status.ACTIVE) {
      throw badRequest("Enrollment is cancelled");
    }
  } else {
    const activeEnrollments = await Enrollment.find({
      studentId: student._id,
      status: enrollment_status.ACTIVE,
    });

    if (activeEnrollments.length === 0) {
      throw badRequest("Student has no active enrollment");
    }
    //أكنه يعني مسجل مثلا ف الاسبوعين
    if (activeEnrollments.length > 1) {
      throw badRequest("Student has multiple active enrollments; please specify enrollmentId");
    }
    enrollment = activeEnrollments[0];
  }

  return { student, enrollment, ticket: null };
};


// فلتر على كله مهندل كل الحالات ان شاء الله
export const buildAttendanceFilter = async ({
  dateKey,
  dateFrom,
  dateTo,
  track,
  enrollmentType,
  checkedIn,
  checkedOut,
  isExceptional,
}) => {
  const filter = {};

  if (dateKey) {
    filter.dateKey = dateKey;
  } else if (dateFrom || dateTo) {
    filter.dateKey = {};
    if (dateFrom) filter.dateKey.$gte = dateFrom;
    if (dateTo) filter.dateKey.$lte = dateTo;
  }

  if (checkedIn !== undefined) filter.checkIn = checkedIn ? { $ne: null } : null;
  if (checkedOut !== undefined) filter.checkOut = checkedOut ? { $ne: null } : null;
  if (isExceptional !== undefined) filter["checkOut.isExceptional"] = isExceptional;

  if (track || enrollmentType) {
    const enrollFilter = {};
    if (enrollmentType) enrollFilter.enrollmentType = enrollmentType;
    if (track) enrollFilter.$or = [{ firstTrack: track }, { secondTrack: track }];

    const matchingIds = await Enrollment.find(enrollFilter).distinct("_id");
    filter.enrollmentId = { $in: matchingIds };
  }

  return filter;
};