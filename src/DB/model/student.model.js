import mongoose from "mongoose";
import { trackEnum } from "../../utils/enums/enrollment.enum.js";

const studentSchema = new mongoose.Schema(
  {
userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  default: null,
},

    hrPaidMemberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HrPaidMember",
      default: null,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name must not exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[\w.-]+@([\w-]+\.)+[\w-]{2,4}$/,
        "Please provide a valid email address",
      ],
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      match: [
        /^$|^(\+201|01)[0125][0-9]{8}$/,
        "Please provide a valid Egyptian phone number",
      ],
    },
    track: {
      type: String,
      required: [true, "track is required"],
      enum: {
        values: [...Object.values(trackEnum)],
        message: "{VALUE} is not a valid track",
      },
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);
studentSchema.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      userId: { $type: "objectId" },
    },
  },
);
// دي بتعالج حته اني عاملاه يونيك ونفس الوقت بيقبل نال ف انا بقوله اه فعلا هو يبقلا يونيك بس لو انا حاطه فيه  اي دي فعلا

const studentModel = mongoose.model("Student", studentSchema);

export default studentModel;
