import mongoose from "mongoose";
import { enrollment_status, trackEnum } from "../../utils/enums/enrollment.enum.js";
import { enrollment_type_enum } from "../../utils/enums/user.enum.js";

const trackField = (allowedTypes, fieldName) => ({
  type: String,
  enum: [...Object.values(trackEnum), null],
  default: null,
  required() {
    return allowedTypes.includes(this.enrollmentType);
  },
  validate: {
    validator(value) {
      return allowedTypes.includes(this.enrollmentType) || value == null;
    },
    message: `${fieldName} is not allowed for this enrollment type`,
  },
});

const enrollmentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student ID is required"],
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
      required: [true, "Enrollment type is required"],
    },
    firstTrack: trackField(
      [enrollment_type_enum.first_week, enrollment_type_enum.both_weeks],
      "firstTrack"
    ),
    secondTrack: trackField(
      [enrollment_type_enum.second_week, enrollment_type_enum.both_weeks],
      "secondTrack"
    ),enum:[...Object.values(trackEnum), null],
    status: {
      type: String,
      enum: [...Object.values(enrollment_status)],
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

const Enrollment = mongoose.models.Enrollment || mongoose.model("Enrollment", enrollmentSchema);

export default Enrollment;