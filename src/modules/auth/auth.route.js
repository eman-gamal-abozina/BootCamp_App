import { Router } from "express";
import { signUp } from "./auth.controller.js";
import {signUpSchema} from "./auth.validation.js";
import { validate } from "../../middleware/validate.middleware.js";
const router=Router()
router.post('/signup',validate(signUpSchema),signUp)

export default router