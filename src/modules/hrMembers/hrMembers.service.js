import HrPaidMember from "../../DB/model/HrPaidMember.model.js";
import { enrollment_type_enum } from "../../utils/enums/user.enum.js";
import { parse_sheet } from "./hrMembers.parser.js";
import { logAudit } from "../auditLogs/audit.helper.js";
import { audit_action_enum, audit_target_enum } from "../../utils/enums/auditLogs.enum.js";
import { findOrLinkStudent } from "../students/student.service.js";
import { ensureEnrollmentFromHr } from "../enrollment/enrollment.service.js";
import { TicketCore } from "../tickets/ticket.service.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//---"Flutter" / "ui ux" / "UI/UX" / "Data Science"---
const TRACK_ALIAS = {
  frontend: "frontend",
  backend: "backend",
  flutter: "flutter",
  uiux: "UI/UX",
  datascience: "datascience",
  cybersecurity: "cybersecurity",
};
export const clean_track = (t = "") =>
  TRACK_ALIAS[t.toLowerCase().replace(/[^a-z]/g, "")];

//------------enrollment_type-------------
const clean_enrollment = (v = "") => {
  const x = v.toLowerCase().trim().replace(/\s+/g, "_");
  return Object.values(enrollment_type_enum).includes(x) ? x : null;
};

//-------------from csv to rows-----------
export const import_hr_sheet = async (file, performedBy) => {
  const rows = await parse_sheet(file);
  if (!rows.length)
    throw Object.assign(new Error("The sheet is empty"), { status: 400 });

  const first = rows[0];
  for (const col of ["email", "name", "track", "defaultenrollmenttype"]) {
    if (!(col in first))
      throw Object.assign(new Error(`Missing required column: ${col}`), {
        status: 400,
      });
  }

  //------------checking rows---------------
  const valid = new Map();
  const errors = [];
  let duplicatesInFile = 0;

  for (const r of rows) {
    if (!r.email && !r.name && !r.track) continue; // صف فاضي

    const email = (r.email || "").toLowerCase().trim();
    const name = (r.name || "").trim();
    const track = clean_track(r.track);
    const rawEnrollment = r.defaultenrollmenttype;
    const defaultEnrollmentType = clean_enrollment(rawEnrollment);

    if (!EMAIL_RE.test(email)) {
      errors.push({ row: r.__row, email, reason: "Invalid email format" });
      continue;
    }
    if (!name) {
      errors.push({ row: r.__row, email, reason: "Name is required" });
      continue;
    }
    if (!track) {
      errors.push({
        row: r.__row,
        email,
        reason: `Invalid track '${r.track}'`,
      });
      continue;
    }
    if (!defaultEnrollmentType) {
      errors.push({
        row: r.__row,
        email,
        reason: `Invalid or missing defaultEnrollmentType '${rawEnrollment ?? ""}'`,
      });
      continue;
    }

    if (valid.has(email)) duplicatesInFile++;
    //--------save in map----------
    valid.set(email, { email, name, track, defaultEnrollmentType }); 
  }

  //----------save in DB-----------
  let inserted = 0,
    updated = 0,
    unchanged = 0;
  if (valid.size) {
    const ops = [...valid.values()].map((m) => ({
      updateOne: {
        filter: { email: m.email },
        //---------------------??----------------
        update: { $set: { ...m, importedBy: performedBy?._id ?? performedBy } },
        upsert: true,
      },
    }));
    const res = await HrPaidMember.bulkWrite(ops, { ordered: false });
    inserted = res.upsertedCount;
    updated = res.modifiedCount;
    unchanged = res.matchedCount - res.modifiedCount;
  }

    const summary = {
    totalRows: rows.length,
    inserted,
    updated,
    unchanged,
    duplicatesInFile,
    skippedInvalid: errors.length,
    autoProvisionedTickets: 0,
    errors,
  };

  if (performedBy) {
    await logAudit({
      action: audit_action_enum.IMPORT_HR_SHEET,
      targetType: audit_target_enum.HR_MEMBER,
      details: {
        totalRows: summary.totalRows,
        inserted: summary.inserted,
        updated: summary.updated,
        skippedInvalid: summary.skippedInvalid,
      },
      performedBy: performedBy._id,
      performedByEmail: performedBy.email,
    });
  }

  return summary;
};


export const claimHrMember = async (user, hrMember) => {
  if (!hrMember.claimedByUserId) {
    hrMember.claimedByUserId = user._id;
    hrMember.claimedAt = new Date();
    await hrMember.save();
  }

  const student = await findOrLinkStudent(user, hrMember);
  if (!student) return { isPaidMember: false, ticket: null };

  const enrollment = await ensureEnrollmentFromHr(student, hrMember);
  const ticket = await TicketCore({
    studentId: student._id,
    enrollmentId: enrollment._id,
    generatedBy: null,
  }).catch(() => null);

  return { isPaidMember: true, ticket };
};
