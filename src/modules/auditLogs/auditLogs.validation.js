import Joi from "joi";
import {
  audit_action_enum,
  audit_target_enum,
} from "../../utils/enums/auditLogs.enum.js";

export const getAuditLogsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  action: Joi.string().valid(...Object.values(audit_action_enum)),
  targetType: Joi.string().valid(...Object.values(audit_target_enum)),
  performedBy: Joi.string().hex().length(24),
  targetId: Joi.string().trim(),
  dateFrom: Joi.date().iso(),
  dateTo: Joi.date().iso().min(Joi.ref("dateFrom")),
});

// export const createAuditLogSchema = Joi.object({
//   action: Joi.string()
//     .valid(...Object.values(audit_action_enum))
//     .required(),
//   targetType: Joi.string().valid(...Object.values(audit_target_enum)),
//   targetId: Joi.string().trim().default(""),
//   targetEmail: Joi.string().trim().lowercase().email().allow("").default(""),
//   targetName: Joi.string().trim().allow("").default(""),
//   details: Joi.object().default({}),
// });