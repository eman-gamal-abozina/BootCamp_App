import mongoose from "mongoose";
import Enrollment from "../../DB/model/enrollment.model.js";
import Student from "../../DB/model/student.model.js";
import User from "../../DB/model/user.model.js";
import { enrollment_type_enum } from "../../utils/enums/user.enum.js";
import { badRequest, conflict, notFound } from "../../utils/response/error.response.js";


//create enrollment!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
//لو الطالب مسجل ف اول اسبوع مينفعش ييجي تاني يعمل تسجيل بالول اسبوع او بالاسبوعين وهكذا
const CONFLICTING_TYPES = {
  [enrollment_type_enum.first_week]: [enrollment_type_enum.first_week,enrollment_type_enum.both_weeks],
  [enrollment_type_enum.second_week]: [enrollment_type_enum.second_week,enrollment_type_enum.both_weeks],
  [enrollment_type_enum.both_weeks]: Object.values(enrollment_type_enum),
};
// دي الاساس اللي هنمشي بيه بتلم هنا كل حاجه ممكن تتبعت ف البادي سواء السيناريو الاول او التاني 
const createEnrollmentCore = async ({
  enrollmentType,
  studentId,
  email,
  name,
  firstTrack = null,
  secondTrack = null,
  createdBy,
}) => {
  let student;

// if we send the student_ID we have to check
  if (studentId) {
    student = await Student.findOne({ _id: studentId, isDeleted: false });
    if (!student) throw notFound("Student not found");
  } else {
    student = await Student.findOne({ email });

//this email doesn't exist so create a student and link to the user
    if (!student) {
      const user = await User.findOne({ email, isDeleted: false }).select("_id");
      student = await Student.create({
        name,
        email,
        track: firstTrack || secondTrack,
        userId: user?._id ?? null,
      });
    }
  }

// this email is a user and a student link them together
  if (!student.userId) {
    const user = await User.findOne({ email: student.email, isDeleted: false }).select("_id");
    if (user) {
      student.userId = user._id;
      await student.save();
    }
  }

//no conflicts inshaa allah
  const existingActive = await Enrollment.findOne({
    studentId: student._id,
    enrollmentType: { $in: CONFLICTING_TYPES[enrollmentType] },
    status: "active",
  });

  if (existingActive) {
    throw conflict(`Student already has an active ${existingActive.enrollmentType} enrollment`);
  }

  // 3) Race Condition : two core are tring to record the enrollment in MONGOODB IT IS 1100 FOR DUBLICATION
  try {
    return await Enrollment.create({
      studentId: student._id,
      userId: student.userId,
      email: student.email,
      enrollmentType,
      firstTrack,
      secondTrack,
      createdBy,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw conflict("Student already has an active enrollment of this type");
    }
    throw error;
  }
};

export const enrollFirstWeek = (data, createdBy) =>
  createEnrollmentCore({
    ...data,
    enrollmentType: enrollment_type_enum.first_week,
    secondTrack: null,
    createdBy,
  });

export const enrollSecondWeek = (data, createdBy) =>
  createEnrollmentCore({
    ...data,
    enrollmentType: enrollment_type_enum.second_week,
    firstTrack: null,
    createdBy,
  });

export const enrollBothWeeks = (data, createdBy) =>
  createEnrollmentCore({
    ...data,
    enrollmentType: enrollment_type_enum.both_weeks,
    createdBy,
  });





//get enrollment!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
//1.head gets the enrollments for all studends or filter 

  export const getEnrollments = async (query) => {
  const { page = 1, limit = 20, enrollmentType, track, status } = query;
  const filter = {};

  if (enrollmentType) filter.enrollmentType = enrollmentType;
  if (status) filter.status = status;
  if (track)  filter.$or = [{ firstTrack: track }, { secondTrack: track }];
  

  const skip = (page - 1) * limit;

  const [enrollments, total] = await Promise.all(
    [Enrollment.find(filter).populate("studentId", "name email phone track").sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Enrollment.countDocuments(filter),
  ]);

  return {enrollments,meta: {page,limit,total,totalPages: Math.ceil(total / limit)}}
};
//2.head gets enrollments foe a specific student
export const getStudentEnrollments = async (studentId) => {
  const studentExists = await Student.exists({ _id: studentId, isDeleted: false });
  if (!studentExists) throw notFound("Student not found");
  return Enrollment.find({ studentId }).sort({ createdAt: -1 }).lean();
};
//3.student gets his own enrollments
export const getMyEnrollments = async (userId) => {
  return Enrollment.find({ userId }).sort({ createdAt: -1 }).lean();
};



const revokeLinkedTickets = async (enrollmentId) => {
  const Ticket = mongoose.models.Ticket;
//ممكن يبقى تسجيل واحد ليه اكتر من تيكيت ؟؟؟
// اه يعني مثلا تسجيل both  ف كده ليه تيكت للاسبوع الاول وواحده للتاني 
  if (Ticket) {
    await Ticket.updateMany(
      { enrollmentId, status: "active" },
      { $set: { status: "revoked" } }
    );
  }
};


export const cancelEnrollment = async (id) => {
  const enrollment = await Enrollment.findById(id);
  if (!enrollment) throw notFound("Enrollment not found");
  if (enrollment.status === "cancelled") {
    throw conflict("Enrollment is already cancelled");
  }

  enrollment.status = "cancelled";
  await enrollment.save();

  await revokeLinkedTickets(enrollment._id);

  return enrollment;
};

export const ensureEnrollmentFromHr = async (student, hrMember) => {
  const enrollmentType = hrMember.defaultEnrollmentType || enrollment_type_enum.both_weeks;

  let enrollment = await Enrollment.findOne({
    studentId: student._id,
    enrollmentType,
    status: "active",
  });
  if (enrollment) return enrollment;

  const usesFirst = enrollmentType !== enrollment_type_enum.second_week;
  const usesSecond = enrollmentType !== enrollment_type_enum.first_week;

  return Enrollment.create({
    studentId: student._id,
    userId: student.userId,
    email: student.email,
    enrollmentType,
    firstTrack: usesFirst ? hrMember.track : null,
    secondTrack: usesSecond ? hrMember.track : null,
    createdBy: null,
  });
};

//update enrollment very very hard TODO
//!!!!!!!!!!!!!!!!!!!!!!!!!!----------------come back-------------------- !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
export const updateEnrollment = async (id, data) => {
  const enrollment = await Enrollment.findById(id);
  if (!enrollment) throw notFound("Enrollment not found");

  const nextType = data.enrollmentType ?? enrollment.enrollmentType;
  const nextStatus = data.status ?? enrollment.status;

  const usesFirst = [
    enrollment_type_enum.first_week,
    enrollment_type_enum.both_weeks,
  ].includes(nextType);

  const usesSecond = [
    enrollment_type_enum.second_week,
    enrollment_type_enum.both_weeks,
  ].includes(nextType);

  const nextFirstTrack = usesFirst
    ? (data.firstTrack !== undefined ? data.firstTrack : enrollment.firstTrack)
    : null;

  const nextSecondTrack = usesSecond
    ? (data.secondTrack !== undefined ? data.secondTrack : enrollment.secondTrack)
    : null;

  if (usesFirst && !nextFirstTrack) {
    throw badRequest("firstTrack is required for this enrollment type");
  }
  if (usesSecond && !nextSecondTrack) {
    throw badRequest("secondTrack is required for this enrollment type");
  }

  if (
    nextStatus === "active" &&
    (nextType !== enrollment.enrollmentType || enrollment.status !== "active")
  ) {
    const conflicting = await Enrollment.findOne({
      _id: { $ne: enrollment._id },
      studentId: enrollment.studentId,
      enrollmentType: { $in: CONFLICTING_TYPES[nextType] },
      status: "active",
    });

    if (conflicting) {
      throw conflict(`Student already has an active ${conflicting.enrollmentType} enrollment`);
    }
  }

  enrollment.enrollmentType = nextType;
  enrollment.firstTrack = nextFirstTrack;
  enrollment.secondTrack = nextSecondTrack;
  enrollment.status = nextStatus;

  try {
    await enrollment.save();
  } catch (error) {
    if (error.code === 11000) {
      throw conflict("Student already has an active enrollment of this type");
    }
    throw error;
  }

  if (nextStatus === "cancelled") {
    await revokeLinkedTickets(enrollment._id);
  }

  return enrollment;
};