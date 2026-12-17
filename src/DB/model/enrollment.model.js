import mongoose from "mongoose";
import { trackEnum } from "../../utils/enums/student.enum.js";
import { enrollment_type_enum } from "../../utils/enums/user.enum.js";

const enrollmentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

email: {
  type: String,
  required: [true, "Email is required"],
  lowercase: true,
  trim: true,
  maxlength: [254, "Email is too long"],
  match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email format"],
},

    enrollmentType: {
      type: String,
      enum: Object.values(enrollment_type_enum),
      required: true,
    },

    firstTrack: {
      type: String,
      enum: [...Object.values(trackEnum), null],
      default: null,
      required() {
        return [
          enrollment_type_enum.first_week,
          enrollment_type_enum.both_weeks,
        ].includes(this.enrollmentType);
      },
      validate: {
  validator(value) {
    const usesFirstTrack = [
      enrollment_type_enum.first_week,
      enrollment_type_enum.both_weeks,
    ].includes(this.enrollmentType);

    return usesFirstTrack || value == null;
  },
  message: "firstTrack is not used for this enrollment type",
},
    },

    secondTrack: {
      type: String,
      enum: [...Object.values(trackEnum), null],
      default: null,
      required() {
        return [
          enrollment_type_enum.second_week,
          enrollment_type_enum.both_weeks,
        ].includes(this.enrollmentType);
      },
validate: {
  validator(value) {
    const usesSecondTrack = [
      enrollment_type_enum.second_week,
      enrollment_type_enum.both_weeks,
    ].includes(this.enrollmentType);

    return usesSecondTrack || value == null;
  },
  message: "secondTrack is not used for this enrollment type",
},
    },

    status: {
      type: String,
      enum: ["active", "cancelled"],
      default: "active",
      index: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

enrollmentSchema.index(
  { studentId: 1, enrollmentType: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "active" },
  }
);

const Enrollment = mongoose.model("Enrollment", enrollmentSchema);

export default Enrollment;