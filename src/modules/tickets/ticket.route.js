import { Router } from "express";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { role_enum } from "../../utils/enums/user.enum.js";
import * as ticketController from "./ticket.controller.js";
import { generateTicketSchema, ticketIdParamSchema } from "./ticket.validation.js";
import { scanAttendanceSchema } from "../attendance/attendance.validation.js";

const router = Router();
router.use(authenticationMiddleware);

router.post( "/",requireRole(role_enum.HEAD),validate(generateTicketSchema),ticketController.generateTicket);
router.get("/me", ticketController.getMyTickets);
router.get("/:id",validate(ticketIdParamSchema, "params"),ticketController.getTicketById)
router.post("/scan",requireRole(role_enum.HEAD, role_enum.CORE),validate(scanAttendanceSchema),ticketController.scanTicket);

router.post("/:id/regenerate-qr",requireRole(role_enum.HEAD), validate(ticketIdParamSchema, "params"), ticketController.regenerateQR);
export default router;