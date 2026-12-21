
import studentModel from "../../DB/model/student.model.js";
import User from "../../DB/model/user.model.js";
import Enrollment from "../../DB/model/enrollment.model.js";
import Ticket from "../../DB/model/ticket.model.js";
import { logAudit } from "../auditLogs/audit.helper.js";
import { audit_action_enum, audit_target_enum } from "../../utils/enums/auditLogs.enum.js";

import {
    conflict,
    notFound
} from "../../utils/response/error.response.js";


export const createStudent = async (studentData) => {
    const { name, email, phone, track } = studentData;

    const alreadyHaveEmail = await studentModel.findOne({ email });

    if (alreadyHaveEmail) {
        throw conflict("Student already exists");
    }

    const existingUser = await User.findOne({ email });

    const student = await studentModel.create({
        name,
        email,
        phone,
        track,
        userId: existingUser ? existingUser._id : null
    });

    return student;
};



export const getStudents = async (filters = {}) => {
    const { track, page = 1, limit = 20 } = filters;

    const query = {
        isDeleted: false
    };

    if (track) {
        query.track = track;
    }

    const students = await studentModel.find(query)
        .skip((page - 1) * limit)
        .limit(limit);

    const totalStudents = await studentModel.countDocuments(query);

    return {
        students,
        meta: {
            totalStudents,
            currentPage: Number(page),
            totalPages: Math.ceil(totalStudents / limit),
            limit: Number(limit)
        }
    };
};



export const getStudent = async (id) => {
    const student = await studentModel.findOne({
        _id: id,
        isDeleted: false
    }).lean();

    if (!student) {
        throw notFound("Student not found");
    }

    const [activeEnrollments, tickets] = await Promise.all([
        Enrollment.find({ studentId: id, status: "active" }).lean(),
        Ticket.find({ studentId: id })
            .select("ticketCode status tracks enrollmentType enrollmentId issuedAt")
            .sort({ issuedAt: -1 })
            .lean(),
    ]);

    return {
        ...student,
        activeEnrollments,
        tickets,
    };
};


// 4. Search Student
export const searchStudent = async (q) => {
    const safeQuery = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchingTicketStudentIds = await Ticket.find({
        ticketCode: { $regex: safeQuery, $options: "i" },
    }).distinct("studentId");

    const students = await studentModel.find({
        isDeleted: false,
        $or: [
            { name: { $regex: safeQuery, $options: "i" } },
            { email: { $regex: safeQuery, $options: "i" } },
            ...(matchingTicketStudentIds.length
                ? [{ _id: { $in: matchingTicketStudentIds } }]
                : []),
        ]
    });

    return students;
};


export const updateStudent = async (id, studentData) => {
    const { name, phone, track } = studentData;

    const updatedStudent = await studentModel.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false
        },
        {
            $set: {
                ...(name !== undefined && { name }),
                ...(phone !== undefined && { phone }),
                ...(track !== undefined && { track })
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedStudent) {
        throw notFound("Student not found");
    }

    return updatedStudent;
};


export const deleteStudent = async (id, performedBy) => {
  const deletedStudent = await studentModel.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { isDeleted: true, deletedAt: new Date() } },
    { new: true }
  );

  if (!deletedStudent) {
    throw notFound("Student not found");
  }

  await Ticket.updateMany(
    { studentId: id, status: "active" },
    { $set: { status: "revoked" } }
  );

  if (performedBy) {
    await logAudit({
      action: audit_action_enum.DELETE_STUDENT,
      targetType: audit_target_enum.STUDENT,
      targetId: String(deletedStudent._id),
      targetEmail: deletedStudent.email,
      targetName: deletedStudent.name,
      performedBy: performedBy._id,
      performedByEmail: performedBy.email,
    });
  }

  return deletedStudent;
};


export const findOrLinkStudent = async (user, hrMember) => {
  let student = await studentModel.findOne({ email: user.email });

  if (!student) {
    return studentModel.create({
      userId: user._id,
      hrPaidMemberId: hrMember._id,
      name: hrMember.name || user.name,
      email: user.email,
      phone: user.profile?.phone || "",
      track: hrMember.track,
    });
  }

  if (student.isDeleted) return null;

  student.userId ??= user._id;
  student.hrPaidMemberId ??= hrMember._id;
  await student.save();
  return student;
}