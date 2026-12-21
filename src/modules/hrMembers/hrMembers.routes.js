import { Router } from "express";
import { role_enum } from "../../utils/enums/user.enum.js";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { upload_sheet } from "../../middleware/upload.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import * as c from "./hrMembers.controller.js";
import * as v from "./hrMembers.validation.js";

const router = Router();
// ...
router.use(authenticationMiddleware, requireRole(role_enum.HEAD));
router.post("/import", upload_sheet.single("file"), c.import_sheet);
router.post("/sync", c.sync_members);
router.post("/", validate(v.create_schema), c.create_member);
router.get("/", validate(v.list_schema, "query"), c.list_members);
router.patch("/:id", validate(v.update_schema), c.update_member);
router.delete("/:id", c.delete_member);

export default router;