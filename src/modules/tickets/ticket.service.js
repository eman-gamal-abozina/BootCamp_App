import Enrollment from "../../DB/model/enrollment.model.js";
import Student from "../../DB/model/student.model.js";
import Ticket from "../../DB/model/ticket.model.js";
import { audit_action_enum, audit_target_enum } from "../../utils/enums/auditLogs.enum.js";
import { enrollment_status } from "../../utils/enums/enrollment.enum.js";
import { role_enum } from "../../utils/enums/user.enum.js";
import { badRequest, conflict, forbidden, notFound } from "../../utils/response/error.response.js";
import { logAudit } from "../auditLogs/audit.helper.js";
import { generateQrToken, generateTicketCode } from "../../utils/QR_Token/qr.utils.js";

export const TicketCore = async ({studentId,enrollmentId,generatedBy = null,force = false,auditUser = null}) => {
  const [student, enrollment] = await Promise.all([
    Student.findOne({ _id: studentId, isDeleted: false }),
    Enrollment.findOne({ _id: enrollmentId, studentId }),
  ]);

  if (!student) throw notFound("Student not found");
  if (!enrollment) throw notFound("Enrollment not found for this student");
  if (enrollment.status !== enrollment_status.ACTIVE) {
    throw badRequest("Cannot issue a ticket for a cancelled enrollment");
  }

  const existingActive = await Ticket.findOne({
    enrollmentId: enrollment._id,
    status: "active",
  });

  if (existingActive) {
    if (!force) {
      throw conflict("An active ticket already exists for this enrollment");
    }
    existingActive.status = "revoked";
    await existingActive.save();
  }

  const ticket = await Ticket.create({
    ticketCode: generateTicketCode(),
    qrToken: generateQrToken(),
    studentId: student._id,
    enrollmentId: enrollment._id,
    userId: student.userId ?? null,
    email: student.email,
    enrollmentType: enrollment.enrollmentType,
    track:
  enrollment.enrollmentType === "both_weeks"
    ? [enrollment.firstTrack, enrollment.secondTrack].filter(Boolean)
    : [enrollment.firstTrack || enrollment.secondTrack || student.track],
    generatedBy,
  });

  if (auditUser) {
    await logAudit({
      action: audit_action_enum.GENERATE_TICKET,
      targetType: audit_target_enum.TICKET,
      targetId: String(ticket._id),
      targetEmail: student.email,
      targetName: student.name,
      details: { ticketCode: ticket.ticketCode, enrollmentId: String(enrollment._id), force },
      performedBy: auditUser._id,
      performedByEmail: auditUser.email,
    });
  }

  return ticket;
};

export const generateTicket = ({ studentId, enrollmentId, force }, performedBy) =>TicketCore({studentId,enrollmentId,generatedBy: performedBy._id,force,auditUser: performedBy});
export const getMyTickets = async (userId) => {
  const tickets= Ticket.find({ userId })
    .populate("enrollmentId", "enrollmentType firstTrack secondTrack status")
    .sort({ issuedAt: -1 })
    .lean();
    return tickets
};
export const getTicketById = async (ticketId, currentUser) => {
  const ticket = await Ticket.findById(ticketId)
    .populate("studentId", "name email phone track")
    .populate("enrollmentId", "enrollmentType firstTrack secondTrack status")
    .lean();

  if (!ticket) throw notFound("Ticket not found");
  if ( currentUser.role === role_enum.USER && String(ticket.userId) !== String(currentUser._id)) {
    throw forbidden("You can only view your own ticket");
  }

  return ticket;
};


export const regenerateQR = async (ticketId, performedBy) => {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw notFound("Ticket not found");

  if (ticket.status !== "active") {
    throw badRequest(`Cannot regenerate QR for a ${ticket.status} ticket`);
  }

  ticket.qrToken = generateQrToken();
  ticket.regeneratedCount += 1;
  await ticket.save();

  await logAudit({
    action: audit_action_enum.REGENERATE_QR,
    targetType: audit_target_enum.TICKET,
    targetId: String(ticket._id),
    targetEmail: ticket.email,
    details: {
      ticketCode: ticket.ticketCode,
      regeneratedCount: ticket.regeneratedCount,
    },
    performedBy: performedBy._id,
    performedByEmail: performedBy.email,
  });

  return ticket;
};