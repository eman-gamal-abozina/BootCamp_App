import { successResponse } from "../../utils/response/success.response.js";
import * as auditLogService from "./auditLogs.service.js";

export const getAuditLogs = async (req, res) => {
  const result = await auditLogService.getAuditLogs(req.queryValidated);
  return successResponse(res,200,"Audit logs fetched successfully", result.logs,result.meta);
};