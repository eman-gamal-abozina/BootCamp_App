import mongoose from "mongoose";
import { enrollment_type_enum, track_enum } from "../../utils/enums/user.enum.js";

const hrPaidMemberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    track: {
      type: String,
      required: true,
      enum: Object.values(track_enum),
    },
    defaultEnrollmentType: {
      type: String,
      enum: Object.values(enrollment_type_enum),
      default: enrollment_type_enum.both_weeks,
    },
    importedBy: { 
        type: mongoose.Schema.Types.ObjectId,
         ref: "User" 
    },
    claimedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    claimedAt: { 
        type: Date,
         default: null
    },
  },
  { timestamps: true },
);

hrPaidMemberSchema.index({ track: 1 });
hrPaidMemberSchema.index({ claimedByUserId: 1 });

export default mongoose.models.HrPaidMember ||
mongoose.model("HrPaidMember", hrPaidMemberSchema);
