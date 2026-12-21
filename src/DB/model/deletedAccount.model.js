import mongoose from "mongoose";
import { role_enum } from "../../utils/enums/user.enum.js";

const deletedAccountSchema = new mongoose.Schema(
  {
    originalUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      default: "",
    },
    role: {
      type: String,
      enum: Object.values(role_enum),
      required: true,
    },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    deletionSource: {
      type: String,
      enum: ["self", "admin"],
      required: true,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: [300, "Reason must not exceed 300 characters"],
      default: "",
    },
    deletedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const DeletedAccount =
  mongoose.models.DeletedAccount ||
  mongoose.model("DeletedAccount", deletedAccountSchema);

export default DeletedAccount;
