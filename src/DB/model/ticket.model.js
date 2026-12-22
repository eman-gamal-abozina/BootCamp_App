import mongoose from "mongoose";
import { trackEnum } from "../../utils/enums/enrollment.enum.js";
import { enrollment_type_enum } from "../../utils/enums/user.enum.js";

const ticketSchema = new mongoose.Schema(
  {
    ticketCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    qrToken: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enrollment",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
track: {
  type: [String],
  enum: {
    values: Object.values(trackEnum),
    message: "{VALUE} is not a valid track",
  },
  required: true,
},
    enrollmentType: {
      type: String,
      enum: Object.values(enrollment_type_enum),
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "revoked", "expired"],
      default: "active",
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    regeneratedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

ticketSchema.index({ userId: 1, status: 1 });

ticketSchema.index(
  { enrollmentId: 1 },
  { unique: true, partialFilterExpression: { status: "active" } }
);

const Ticket = mongoose.models.Ticket || mongoose.model("Ticket", ticketSchema);

export default Ticket;