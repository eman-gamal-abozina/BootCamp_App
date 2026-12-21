import { Router } from "express";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { role_enum } from "../../utils/enums/user.enum.js";
import { getAuditLogs } from "./auditLogs.controller.js";
import { getAuditLogsSchema } from "./auditLogs.validation.js";

const router = Router();

router.get( "/", authenticationMiddleware, requireRole(role_enum.HEAD), validate(getAuditLogsSchema, "query"),getAuditLogs);

export default router;