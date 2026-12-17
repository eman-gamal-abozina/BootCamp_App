import Enrollment from "../../DB/model/enrollment.model.js";
import Student from "../../DB/model/student.model.js";
import User from "../../DB/model/user.model.js";
import {badRequest, conflict, notFound} from "../../utils/response/error.response.js";
//come back here later if we have time
export const enrollFirstWeek = async (data, createdBy) => {
  const { studentId, name, firstTrack } = data;
  const email = data.email?.trim().toLowerCase();

  let student;

  if (studentId) {
    student = await Student.findOne({_id: studentId,isDeleted: false});

    if (!student) {
      throw notFound("Student not found");
    }
  } else {
    student = await Student.findOne({email,isDeleted: false});

    if (!student) {
      const user = await User.findOne({email,isDeleted: false});

      student = await Student.create({name,email,track: firstTrack, userId: user?._id ?? null,});
    }
  }

  const alreadyEnrolled = await Enrollment.exists({
    studentId: student._id,
    enrollmentType: "first_week",
    status: "active",
  });

  if (alreadyEnrolled) {
    throw conflict("Student is already enrolled in the first week");
  }

  try {
    return await Enrollment.create({
      studentId: student._id,
      userId: student.userId,
      email: student.email,
      enrollmentType: "first_week",
      firstTrack,
      secondTrack: null,
      status: "active",
      createdBy,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw conflict("Student is already enrolled in the first week");
    }

    throw error;
  }
}


export const enrollSecondWeek = async (data, createdBy) => {
  const { studentId, name, secondTrack } = data;
  const email = data.email?.trim().toLowerCase();

  let student;

  if (studentId) {
    student = await Student.findOne({
      _id: studentId,
      isDeleted: false,
    });

    if (!student) {
      throw notFound("Student not found");
    }
  } else {
    student = await Student.findOne({
      email,
      isDeleted: false,
    });

    if (!student) {
      const user = await User.findOne({
        email,
        isDeleted: false,
      });

      student = await Student.create({
        name,
        email,
        track: secondTrack,
        userId: user?._id ?? null,
      });
    }
  }

  const alreadyEnrolled = await Enrollment.exists({
    studentId: student._id,
    enrollmentType: "second_week",
    status: "active",
  });

  if (alreadyEnrolled) {
    throw conflict("Student is already enrolled in the second week");
  }

  try {
    return await Enrollment.create({
      studentId: student._id,
      userId: student.userId,
      email: student.email,
      enrollmentType: "second_week",
      firstTrack: null,
      secondTrack,
      status: "active",
      createdBy,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw conflict("Student is already enrolled in the second week");
    }

    throw error;
  }
};



export const enrollBothWeeks = async (data, createdBy) => {
  const { studentId, name, firstTrack, secondTrack } = data;
  const email = data.email?.trim().toLowerCase();

  let student;

  if (studentId) {
    student = await Student.findOne({
      _id: studentId,
      isDeleted: false,
    });

    if (!student) {
      throw notFound("Student not found");
    }
  } else {
    student = await Student.findOne({
      email,
      isDeleted: false,
    });

    if (!student) {
      const user = await User.findOne({
        email,
        isDeleted: false,
      });

      student = await Student.create({
        name,
        email,
        track: firstTrack,
        userId: user?._id ?? null,
      });
    }
  }

  const alreadyEnrolled = await Enrollment.exists({
    studentId: student._id,
    enrollmentType: "both_weeks",
    status: "active",
  });

  if (alreadyEnrolled) {
    throw conflict("Student is already enrolled in both weeks");
  }

  try {
    return await Enrollment.create({
      studentId: student._id,
      userId: student.userId,
      email: student.email,
      enrollmentType: "both_weeks",
      firstTrack,
      secondTrack,
      status: "active",
      createdBy,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw conflict("Student is already enrolled in both weeks");
    }

    throw error;
  }
};
export const getEnrollments = async (filters) => {
  const {
    page = 1,
    limit = 20,
    enrollmentType,
    track,
    status,
  } = filters;

  const query = {};

  if (enrollmentType) {
    query.enrollmentType = enrollmentType;
  }

  if (status) {
    query.status = status;
  }

  if (track) {
    query.$or = [
      { firstTrack: track },
      { secondTrack: track },
    ];
  }

  const skip = (page - 1) * limit;

  const [enrollments, total] = await Promise.all([
    Enrollment.find(query)
      .populate("studentId", "name email phone track")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Enrollment.countDocuments(query),
  ]);

  return {
    enrollments,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}



export const getStudentEnrollments = async (studentId) => {
  const student = await Student.findOne({
    _id: studentId,
    isDeleted: false,
  });

  if (!student) {
    throw notFound("Student not found");
  }

  return Enrollment.find({ studentId })
    .sort({ createdAt: -1 });
};

export const getMyEnrollments = async (userId) => {
  return Enrollment.find({ userId })
    .sort({ createdAt: -1 });
};


export const updateEnrollment = async (id, updateData) => {
  const enrollment = await Enrollment.findById(id);

  if (!enrollment) {
    throw notFound("Enrollment not found");
  }

  if (Object.keys(updateData).length === 0) {
    throw badRequest("Provide at least one field to update");
  }

  const enrollmentType =
    updateData.enrollmentType ?? enrollment.enrollmentType;
  let firstTrack = updateData.firstTrack ?? enrollment.firstTrack;
  let secondTrack = updateData.secondTrack ?? enrollment.secondTrack;
  const status = updateData.status ?? enrollment.status;

  if (enrollmentType === "first_week") {
    if (!firstTrack) {
      throw badRequest("firstTrack is required for first_week");
    }
    if (updateData.secondTrack !== undefined) {
      throw badRequest("secondTrack is not used for first_week");
    }
    secondTrack = null;
  }

  if (enrollmentType === "second_week") {
    if (!secondTrack) {
      throw badRequest("secondTrack is required for second_week");
    }
    if (updateData.firstTrack !== undefined) {
      throw badRequest("firstTrack is not used for second_week");
    }
    firstTrack = null;
  }

  if (enrollmentType === "both_weeks" && (!firstTrack || !secondTrack)) {
    throw badRequest("Both tracks are required for both_weeks");
  }

  if (status === "active") {
    const duplicate = await Enrollment.exists({
      _id: { $ne: enrollment._id },
      studentId: enrollment.studentId,
      enrollmentType,
      status: "active",
    });

    if (duplicate) {
      throw conflict("Student already has an active enrollment of this type");
    }
  }

  enrollment.enrollmentType = enrollmentType;
  enrollment.firstTrack = firstTrack;
  enrollment.secondTrack = secondTrack;
  enrollment.status = status;

  try {
    return await enrollment.save();
  } catch (error) {
    if (error.code === 11000) {
      throw conflict("Student already has an active enrollment of this type");
    }
    throw error;
  }
};


export const cancelEnrollment = async (id) => {
  const enrollment = await Enrollment.findById(id);

  if (!enrollment) {
    throw notFound("Enrollment not found");
  }

  enrollment.status = "cancelled";

  await enrollment.save();

  return enrollment;
};