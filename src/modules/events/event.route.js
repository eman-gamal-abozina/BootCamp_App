import { Router } from "express";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { role_enum } from "../../utils/enums/user.enum.js";
import { validate } from "../../middleware/validate.middleware.js";
import { createEventSchema, eventIdParamSchema, getEventsQuerySchema, rateEventSchema, updateEventSchema } from "./event.validation.js";
import { upload_image } from "../../middleware/upload.middleware.js";
import { createEvent, deleteEvent, getEventById, getEvents, rateEvent, updateEvent } from "./event.controller.js";
const router=Router()

router.post('/',authenticationMiddleware,requireRole(role_enum.HEAD),upload_image.single('banner'),validate(createEventSchema),createEvent)
router.get("/",validate(getEventsQuerySchema, "query"),getEvents);
router.get('/:id',validate(eventIdParamSchema,"params"),getEventById)
router.patch("/:id",authenticationMiddleware,requireRole(role_enum.HEAD),upload_image.single("banner"),validate(eventIdParamSchema, "params"),validate(updateEventSchema),updateEvent);
router.delete("/:id",authenticationMiddleware,requireRole(role_enum.HEAD),validate(eventIdParamSchema, "params"),deleteEvent)
router.post("/:id/ratings",authenticationMiddleware,validate(eventIdParamSchema, "params"),validate(rateEventSchema),rateEvent)

export default router