import { Router } from "express";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { getMe, updateMe } from "./user.controller.js";
import { validate } from "../../middleware/validate.middleware.js";
import { updateMeSchema } from "./user.validation.js";
const router=Router()
router.get('/me',authenticationMiddleware,getMe)
router.patch('/me',authenticationMiddleware,validate(updateMeSchema),updateMe)


export default router