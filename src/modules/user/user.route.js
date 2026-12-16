import { Router } from "express";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { getMe, getUserById, getUsers, updateMe } from "./user.controller.js";
import { validate } from "../../middleware/validate.middleware.js";
import { getUsersQuerySchema, updateMeSchema, userIdParamSchema } from "./user.validation.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { role_enum } from "../../utils/enums/user.enum.js";
const router=Router()
router.get('/me',authenticationMiddleware,getMe)
router.patch('/me',authenticationMiddleware,validate(updateMeSchema),updateMe)
router.get('/',authenticationMiddleware,requireRole(role_enum.HEAD),validate(getUsersQuerySchema,"query"),getUsers)
router.get('/:id',authenticationMiddleware,requireRole(role_enum.HEAD),validate(userIdParamSchema,"params"),getUserById)
export default router