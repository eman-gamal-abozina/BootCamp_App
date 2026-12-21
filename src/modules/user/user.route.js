import { Router } from "express";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { changeUserRole, deleteMyAvatar, deleteUserByHead, disableUser, enableUser, getMe, getUserById, getUsers, restoreDeletedUser, updateMe, updateUserByHead, uploadMyAvatar } from "./user.controller.js";
import { validate } from "../../middleware/validate.middleware.js";
import { changeUserRoleSchema, deleteUserByHeadSchema, getUsersQuerySchema, updateMeSchema, userIdParamSchema } from "./user.validation.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { role_enum } from "../../utils/enums/user.enum.js";
import { upload_image } from "../../middleware/upload.middleware.js";
const router=Router()
router.use(authenticationMiddleware)
router.get('/me',getMe)
router.patch('/me',validate(updateMeSchema),updateMe)
router.put('/me/avatar',upload_image.single("avatar"),uploadMyAvatar)
router.delete('/me/avatar',deleteMyAvatar)

router.get('/',requireRole(role_enum.HEAD),validate(getUsersQuerySchema,"query"),getUsers)
router.get('/:id',requireRole(role_enum.HEAD),validate(userIdParamSchema,"params"),getUserById)
router.patch('/:id',requireRole(role_enum.HEAD),validate(userIdParamSchema,"params"),validate(updateMeSchema),updateUserByHead)
router.patch("/:id/role",requireRole(role_enum.HEAD),validate(userIdParamSchema, "params"),validate(changeUserRoleSchema),changeUserRole);
router.patch("/:id/disable",requireRole(role_enum.HEAD),validate(userIdParamSchema, "params"),disableUser);
router.patch("/:id/enable",requireRole(role_enum.HEAD),validate(userIdParamSchema, "params"),enableUser);
router.delete("/:id",requireRole(role_enum.HEAD),validate(userIdParamSchema, "params"),validate(deleteUserByHeadSchema),deleteUserByHead);
router.post("/:id/restore",requireRole(role_enum.HEAD),validate(userIdParamSchema, "params"),restoreDeletedUser);

export default router