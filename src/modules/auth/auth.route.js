import { Router } from "express";
import { login, resendVerificationEmail, signUp, verifyEmail } from "./auth.controller.js";
import {loginSchema, resendVerificationEmailSchema, signUpSchema, verifyEmailSchema} from "./auth.validation.js";
import { validate } from "../../middleware/validate.middleware.js";
const router=Router()
router.post('/signup',validate(signUpSchema),signUp)
router.post('/verifyEmail',validate(verifyEmailSchema),verifyEmail)
router.post('/resendVerificationEmail',validate(resendVerificationEmailSchema),resendVerificationEmail)
router.post('/login',validate(loginSchema),login)

export default router