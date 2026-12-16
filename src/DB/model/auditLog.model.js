import mongoose from "mongoose";
import { audit_action_enum, audit_target_enum } from "../../utils/enums/auditLogs.enum.js";

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, enum: Object.values(audit_action_enum), required: true, index: true },
    targetType: { type: String, enum: Object.values(audit_target_enum) },
    targetId: { type: String, default: "" },
    targetEmail: { type: String, default: "" },
    targetName: { type: String, default: "" },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    performedByEmail: { type: String, required: true },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;